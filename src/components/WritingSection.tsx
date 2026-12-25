"use client";

import { useEffect, useState } from "react";
import { ArrowDownTrayIcon, CheckIcon } from "@heroicons/react/24/solid";
import type { WritingItem } from "@/lib/types";
import { AudioButton } from "./AudioButton";
import { RevealOnScroll } from "./RevealOnScroll";

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

function countSentences(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter(Boolean).length;
}

function exportTextAsImage(title: string, text: string, words: number, sentences: number) {
  const canvas = document.createElement("canvas");
  const width = 1080;
  const padding = 72;
  const maxWidth = width - padding * 2;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.font = "22px Georgia, serif";
  const paragraphs = text.split(/\n/);
  const lines: string[] = [];
  for (const para of paragraphs) {
    if (!para.trim()) {
      lines.push("");
      continue;
    }
    const wordsArr = para.split(/\s+/);
    let current = "";
    for (const w of wordsArr) {
      const test = current ? `${current} ${w}` : w;
      if (ctx.measureText(test).width > maxWidth) {
        lines.push(current);
        current = w;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
  }

  const lineHeight = 34;
  const height = Math.max(540, 220 + lines.length * lineHeight + padding);
  canvas.width = width;
  canvas.height = height;

  ctx.fillStyle = "#faf9f6";
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, width - 48, height - 48);

  ctx.fillStyle = "#4f46e5";
  ctx.font = "bold 16px system-ui, sans-serif";
  ctx.fillText("WRITING STUDIO EXPORT", padding, 76);

  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 32px Georgia, serif";
  ctx.fillText(title, padding, 120);

  ctx.fillStyle = "#64748b";
  ctx.font = "16px system-ui, sans-serif";
  ctx.fillText(`${words} words · ${sentences} sentences`, padding, 152);

  ctx.fillStyle = "#1e293b";
  ctx.font = "22px Georgia, serif";
  lines.forEach((line, i) => {
    ctx.fillText(line, padding, 206 + i * lineHeight);
  });

  const url = canvas.toDataURL("image/png");
  const a = document.createElement("a");
  a.href = url;
  a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`;
  a.click();
}

function WritingStudioCard({ item }: { item: WritingItem }) {
  const storageKey = `tee_writing_draft_${item.id}`;
  const checksKey = `tee_writing_checks_${item.id}`;

  const [draft, setDraft] = useState("");
  const [checks, setChecks] = useState<boolean[]>(() => item.structure.map(() => false));
  const [savedAt, setSavedAt] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved !== null) setDraft(saved);
      const savedChecks = window.localStorage.getItem(checksKey);
      if (savedChecks) {
        const parsed = JSON.parse(savedChecks);
        if (Array.isArray(parsed)) setChecks(parsed);
      }
    } catch {
      // ignore storage errors
    }
  }, [storageKey, checksKey]);

  const handleDraftChange = (val: string) => {
    setDraft(val);
    try {
      window.localStorage.setItem(storageKey, val);
      setSavedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    } catch {
      // ignore
    }
  };

  const toggleCheck = (idx: number) => {
    setChecks((prev) => {
      const next = prev.map((v, i) => (i === idx ? !v : v));
      try {
        window.localStorage.setItem(checksKey, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const words = countWords(draft);
  const sentences = countSentences(draft);
  const isEssay = item.title.toLowerCase().includes("essay") || item.summary.toLowerCase().includes("18");
  const wordTargetOk = words >= 120 && words <= 150;
  const sentenceTargetOk = sentences >= 18;

  return (
    <article className="border-b border-[var(--hairline)] py-12 last:border-b-0">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-deep)]">
          {item.unit} · Writing Studio
        </span>
        <AudioButton
          text={`${item.title}. ${item.summary}. ${item.structure.join(". ")}`}
          label="Listen"
          compact
        />
      </div>

      <h3 className="font-serif-editorial mb-2 text-[1.95rem] font-semibold leading-tight text-[var(--ink)]">
        {item.title}
      </h3>
      <p className="mb-5 text-[0.95rem] text-[var(--ink-soft)]">{item.summary}</p>

      {/* Interactive Checklist */}
      <div className="mb-6 rounded-2xl border border-[var(--hairline)] bg-[var(--surface-bg)] p-5">
        <div className="mb-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--ink-faint)]">
          Structure Checklist
        </div>
        <ul className="space-y-2">
          {item.structure.map((step, i) => {
            const done = Boolean(checks[i]);
            return (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => toggleCheck(i)}
                  className="flex w-full cursor-pointer items-start gap-2.5 text-left text-sm"
                >
                  <span
                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition ${
                      done
                        ? "border-emerald-500 bg-emerald-500 text-white"
                        : "border-[var(--hairline)] bg-[var(--card-bg)]"
                    }`}
                  >
                    {done && <CheckIcon className="h-3 w-3" />}
                  </span>
                  <span className={done ? "text-[var(--ink-faint)] line-through" : "text-[var(--ink)]"}>
                    {step}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Live Editor */}
      <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--card-bg)] p-4">
        <textarea
          value={draft}
          onChange={(e) => handleDraftChange(e.target.value)}
          rows={7}
          placeholder={
            isEssay
              ? "Write your 18-sentence essay here (auto-saved locally)..."
              : "Write your 120–150 word paragraph here (auto-saved locally)..."
          }
          className="w-full resize-y bg-transparent text-[0.96rem] leading-relaxed text-[var(--ink)] outline-none placeholder:text-[var(--ink-faint)]"
        />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--hairline)] pt-3 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`font-medium ${
                wordTargetOk ? "text-emerald-700" : "text-[var(--ink-soft)]"
              }`}
            >
              {words} words {!isEssay && "(target: 120–150)"}
            </span>
            <span
              className={`font-medium ${
                sentenceTargetOk ? "text-emerald-700" : "text-[var(--ink-soft)]"
              }`}
            >
              {sentences} sentences {isEssay && "(target: 18+)"}
            </span>
            {savedAt && (
              <span className="text-[var(--ink-faint)]">Saved {savedAt}</span>
            )}
          </div>

          <button
            type="button"
            disabled={!draft.trim()}
            onClick={() => exportTextAsImage(item.title, draft, words, sentences)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3.5 py-1.5 text-xs font-medium text-[var(--accent-deep)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowDownTrayIcon className="h-3.5 w-3.5" />
            Export as Image
          </button>
        </div>
      </div>
    </article>
  );
}

export function WritingSection({ items }: { items: WritingItem[] }) {
  return (
    <section>
      {items.map((w) => (
        <RevealOnScroll key={w.id}>
          <WritingStudioCard item={w} />
        </RevealOnScroll>
      ))}
    </section>
  );
}
