import { NextResponse } from "next/server";

const rateMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT = 60;
const WINDOW_MS = 60_000;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateMap.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_LIMIT;
}

export async function GET(req: Request) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";
  if (isRateLimited(ip)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const { searchParams } = new URL(req.url);
  const word = (searchParams.get("word") || "").trim().toLowerCase();
  if (!/^[a-zA-Z'-]{2,32}$/.test(word)) {
    return NextResponse.json({ error: "Invalid word" }, { status: 400 });
  }

  const encoded = encodeURIComponent(word);

  // 1. dictionaryapi.dev
  try {
    const r1 = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encoded}`, {
      cache: "force-cache",
    });
    if (r1.ok) {
      const data = await r1.json();
      const entry = Array.isArray(data) ? data[0] : null;
      if (entry?.meanings?.length) {
        const audioUrl = (entry.phonetics || [])
          .map((p: { audio?: string }) => p.audio)
          .find((a: string | undefined) => Boolean(a && a.trim()));
        return NextResponse.json({
          word: entry.word || word,
          phonetic: entry.phonetic,
          audioUrl,
          meanings: entry.meanings.slice(0, 3).map((m: { partOfSpeech?: string; definitions?: { definition?: string }[] }) => ({
            pos: m.partOfSpeech || "word",
            definitions: (m.definitions || []).slice(0, 2).map((d) => d.definition || "").filter(Boolean),
          })),
          source: "dictionaryapi.dev",
        });
      }
    }
  } catch {
    // fallback
  }

  // 2. freedictionaryapi.com
  try {
    const r2 = await fetch(`https://freedictionaryapi.com/api/v1/entries/en/${encoded}`, {
      cache: "force-cache",
    });
    if (r2.ok) {
      const data = await r2.json();
      const entries = Array.isArray(data?.entries) ? data.entries : Array.isArray(data) ? data : [data];
      const first = entries[0];
      if (first?.senses?.length || first?.meanings?.length) {
        const defs = (first.senses || first.meanings || [])
          .slice(0, 3)
          .map((s: { definition?: string; glosses?: string[] }) => s.definition || s.glosses?.[0] || "")
          .filter(Boolean);
        if (defs.length > 0) {
          return NextResponse.json({
            word,
            meanings: [{ pos: first.partOfSpeech || "entry", definitions: defs }],
            source: "freedictionaryapi.com",
          });
        }
      }
    }
  } catch {
    // fallback
  }

  // 3. Merriam-Webster API (optional, requires MERRIAM_WEBSTER_API_KEY in .env.local)
  const mwKey = process.env.MERRIAM_WEBSTER_API_KEY;
  if (mwKey) {
    try {
      const r3 = await fetch(
        `https://www.dictionaryapi.com/api/v3/references/collegiate/json/${encoded}?key=${encodeURIComponent(mwKey)}`,
        { cache: "force-cache" }
      );
      if (r3.ok) {
        const data = await r3.json();
        const entry = Array.isArray(data)
          ? data.find((d) => typeof d === "object" && d !== null && Array.isArray(d.shortdef) && d.shortdef.length > 0)
          : null;
        if (entry) {
          return NextResponse.json({
            word: entry.meta?.id?.split(":")[0] || word,
            meanings: [
              {
                pos: entry.fl || "entry",
                definitions: entry.shortdef.slice(0, 3),
              },
            ],
            source: "Merriam-Webster",
          });
        }
      }
    } catch {
      // none found
    }
  }

  return NextResponse.json({ error: "Not found" }, { status: 404 });
}
