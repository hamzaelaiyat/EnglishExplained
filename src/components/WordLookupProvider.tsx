"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowUpIcon, SpeakerWaveIcon, XMarkIcon } from "@heroicons/react/24/solid";

interface LookupResult {
  word: string;
  phonetic?: string;
  audioUrl?: string;
  meanings: { pos: string; definitions: string[] }[];
  source: string;
}

function extractWordAtPoint(x: number, y: number): string | null {
  if (typeof document === "undefined") return null;
  const el = document.elementFromPoint(x, y);
  if (!el) return null;
  const allowOverride = Boolean(el.closest("[data-allow-lookup='true']"));
  if (
    !allowOverride &&
    el.closest("h1, h2, h3, h4, h5, h6, header, nav, button, a, input, textarea, [data-no-lookup]")
  ) {
    return null;
  }
  if (!el.closest("p, li, td, blockquote, span")) return null;

  let range: Range | null = null;
  if (document.caretRangeFromPoint) {
    range = document.caretRangeFromPoint(x, y);
  } else if ("caretPositionFromPoint" in document) {
    const pos = (document as Document & { caretPositionFromPoint: (x: number, y: number) => { offsetNode: Node; offset: number } | null }).caretPositionFromPoint(x, y);
    if (pos) {
      range = document.createRange();
      range.setStart(pos.offsetNode, pos.offset);
      range.collapse(true);
    }
  }
  if (!range || range.startContainer.nodeType !== Node.TEXT_NODE) return null;

  const text = range.startContainer.textContent ?? "";
  const offset = range.startOffset;
  let start = offset;
  let end = offset;
  while (start > 0 && /[a-zA-Z'-]/.test(text[start - 1])) start--;
  while (end < text.length && /[a-zA-Z'-]/.test(text[end])) end++;

  const raw = text.slice(start, end).replace(/^['-]+|['-]+$/g, "");
  if (raw.length < 2 || raw.length > 32) return null;
  return raw.toLowerCase();
}

async function fetchDictionaryMeaning(word: string): Promise<LookupResult | null> {
  try {
    const res = await fetch(`/api/lookup?word=${encodeURIComponent(word)}`);
    if (!res.ok) return null;
    return (await res.json()) as LookupResult;
  } catch {
    return null;
  }
}

export function WordLookupProvider({ children }: { children: ReactNode }) {
  const [hoverBox, setHoverBox] = useState<{ word: string; x: number; y: number } | null>(null);
  const [pinned, setPinned] = useState(false);
  const [progress, setProgress] = useState(0);
  const [modalWord, setModalWord] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<LookupResult | null>(null);
  const hideTimer = useRef<number | null>(null);
  const pinnedRef = useRef(false);
  pinnedRef.current = pinned;

  useEffect(() => {
    const onMouseUp = (e: MouseEvent) => {
      if (modalWord) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("[data-lookup-pill]")) return;
      if (target?.closest("h1, h2, h3, h4, h5, h6, header, nav, button, a, input, textarea, [data-no-lookup]") && !target?.closest("[data-allow-lookup='true']")) {
        return;
      }

      const sel = window.getSelection();
      const raw = sel && !sel.isCollapsed ? sel.toString().trim().replace(/^[^a-zA-Z]+|[^a-zA-Z]+$/g, "") : "";
      if (raw && !raw.includes(" ") && raw.length >= 2 && raw.length <= 32) {
        const range = sel!.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        setPinned(false);
        setHoverBox({ word: raw.toLowerCase(), x: rect.left, y: rect.top });
      } else if (!pinnedRef.current) {
        setHoverBox(null);
        setProgress(0);
      }
    };

    window.addEventListener("mouseup", onMouseUp);
    return () => {
      window.removeEventListener("mouseup", onMouseUp);
      if (hideTimer.current) window.clearTimeout(hideTimer.current);
    };
  }, [modalWord]);

  useEffect(() => {
    if (!hoverBox || pinned || modalWord) return;
    setProgress(0);
    const start = performance.now();
    const duration = 1500;
    let rafId = 0;

    const tick = (now: number) => {
      const pct = Math.min(100, ((now - start) / duration) * 100);
      setProgress(pct);
      if (pct >= 100) {
        setPinned(true);
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [hoverBox?.word, pinned, modalWord]);

  const openLookup = async (word: string) => {
    setHoverBox(null);
    setPinned(false);
    setProgress(0);
    setModalWord(word);
    setLoading(true);
    setResult(null);
    const res = await fetchDictionaryMeaning(word);
    setResult(res);
    setLoading(false);
  };

  return (
    <>
      {children}

      {hoverBox && !modalWord && (
        <div
          data-lookup-pill="true"
          style={{
            left: `${Math.max(12, Math.min(window.innerWidth - 160, hoverBox.x - 16))}px`,
            top: `${Math.max(12, hoverBox.y - 44)}px`,
          }}
          className={`fixed z-[90] overflow-hidden rounded-lg border bg-[var(--card-bg)] shadow-md transition ${
            pinned
              ? "border-[var(--accent-deep)] ring-2 ring-[var(--accent-soft)]"
              : "border-[var(--accent-border)]"
          }`}
        >
          <div className="flex items-center">
            <button
              type="button"
              onClick={() => void openLookup(hoverBox.word)}
              className="inline-flex cursor-pointer items-center gap-1 px-2.5 py-1 text-xs font-medium text-[var(--accent-deep)] hover:bg-[var(--accent-soft)]"
              title={`Look up "${hoverBox.word}"`}
            >
              <ArrowUpIcon className="h-3 w-3" />
              <span>{hoverBox.word}</span>
            </button>
            {pinned && (
              <button
                type="button"
                onClick={() => {
                  setPinned(false);
                  setHoverBox(null);
                  setProgress(0);
                }}
                className="cursor-pointer px-1.5 py-1 text-[var(--ink-faint)] hover:text-[var(--ink)]"
                aria-label="Dismiss pinned lookup"
              >
                <XMarkIcon className="h-3 w-3" />
              </button>
            )}
          </div>
          <div className="h-0.5 w-full bg-[var(--surface-bg)]">
            <div
              className="h-full bg-[var(--accent-deep)] transition-none"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {modalWord && (
        <div
          data-no-lookup="true"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs"
          onClick={() => setModalWord(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[var(--hairline)] bg-[var(--card-bg)] p-6 text-[var(--ink)] shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h3 className="font-serif-editorial text-2xl font-semibold capitalize">
                  {modalWord}
                </h3>
                {result?.phonetic && (
                  <p className="text-xs text-[var(--ink-faint)]">{result.phonetic}</p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const raw = result?.audioUrl?.trim();
                    const normalized = raw
                      ? raw.startsWith("//")
                        ? `https:${raw}`
                        : raw
                      : "";
                    if (normalized) {
                      const audio = new Audio(normalized);
                      void audio.play().catch(() => {
                        if ("speechSynthesis" in window) {
                          window.speechSynthesis.cancel();
                          const u = new SpeechSynthesisUtterance(modalWord);
                          u.lang = "en-GB";
                          window.speechSynthesis.speak(u);
                        }
                      });
                    } else if ("speechSynthesis" in window) {
                      window.speechSynthesis.cancel();
                      const u = new SpeechSynthesisUtterance(modalWord);
                      u.lang = "en-GB";
                      window.speechSynthesis.speak(u);
                    }
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 py-1 text-xs font-medium text-[var(--accent-deep)] hover:opacity-90"
                  aria-label="Play word pronunciation"
                >
                  <SpeakerWaveIcon className="h-3.5 w-3.5" />
                  Listen
                </button>
                <button
                  type="button"
                  onClick={() => setModalWord(null)}
                  className="cursor-pointer rounded-full p-1.5 text-[var(--ink-faint)] hover:bg-[var(--surface-bg)] hover:text-[var(--ink)]"
                  aria-label="Close dictionary popup"
                >
                  <XMarkIcon className="h-5 w-5" />
                </button>
              </div>
            </div>

            {loading ? (
              <p className="py-6 text-sm text-[var(--ink-soft)]">Looking up definition…</p>
            ) : result ? (
              <div className="space-y-4">
                {result.meanings.map((m, i) => (
                  <div key={i}>
                    <span className="mb-1 inline-block rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-deep)]">
                      {m.pos}
                    </span>
                    <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm text-[var(--ink-soft)]">
                      {m.definitions.map((d, j) => (
                        <li key={j}>{d}</li>
                      ))}
                    </ul>
                  </div>
                ))}
                <p className="pt-2 text-right text-[11px] italic text-[var(--ink-faint)]">
                  Source: {result.source}
                </p>
              </div>
            ) : (
              <p className="py-4 text-sm text-[var(--ink-soft)]">
                No definition found for &ldquo;{modalWord}&rdquo; across the dictionary APIs.
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
}
