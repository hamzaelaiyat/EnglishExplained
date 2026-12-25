"use client";

import { useState } from "react";
import type { GrammarItem, GrammarMiniMcq, GrammarSpotError } from "@/lib/types";
import { AudioButton } from "./AudioButton";
import { DialoguePlayer } from "./DialoguePlayer";
import { RevealOnScroll } from "./RevealOnScroll";

function getMiniCheck(g: GrammarItem): { mcqs: GrammarMiniMcq[]; spotError: GrammarSpotError } {
  if (g.miniCheck) return g.miniCheck;

  const row0 = g.comparison[0];
  const row1 = g.comparison[1] ?? g.comparison[0];
  const mcqs: GrammarMiniMcq[] = [
    {
      question: `Which form expresses "${row0?.meaning ?? g.title}"?`,
      options: [
        row0?.form ?? "Base form",
        row1?.form !== row0?.form ? row1.form : "will + base verb",
        "had + been + -ing",
      ],
      answer: 0,
      explanation: row0 ? `${row0.form} — e.g. "${row0.example}"` : g.explanation,
    },
    {
      question: `Choose the accurate example for ${g.title}:`,
      options: [
        row1?.example ?? row0?.example ?? "She checks the source.",
        "She are checking the source.",
        "Did she checked the source?",
      ],
      answer: 0,
      explanation: row1 ? `Correct pattern: ${row1.form}.` : g.explanation,
    },
  ];

  const errText = g.commonErrors[0] ?? "Does she lives here? → Does she live here?";
  const parts = errText.split("→").map((s) => s.trim());
  const wrongSentence = parts[0] || "Does she lives here?";
  const rightSentence = parts[1] || "Does she live here?";
  const wrongWords = wrongSentence.split(/\s+/);
  const rightWords = rightSentence.split(/\s+/);
  let errorToken = wrongWords[0] ?? "";
  let correction = rightWords[0] ?? "";
  for (let i = 0; i < wrongWords.length; i++) {
    if (wrongWords[i] !== rightWords[i]) {
      errorToken = wrongWords[i];
      correction = rightWords[i] ?? rightSentence;
      break;
    }
  }

  return {
    mcqs,
    spotError: {
      sentence: wrongSentence,
      errorToken,
      correction,
      explanation: rightSentence,
    },
  };
}

function GrammarMiniCheck({ item }: { item: GrammarItem }) {
  const { mcqs, spotError } = getMiniCheck(item);
  const [mcqAnswers, setMcqAnswers] = useState<Record<number, number>>({});
  const [spotFixed, setSpotFixed] = useState(false);
  const [spotFeedback, setSpotFeedback] = useState<string | null>(null);

  const tokens = spotError.sentence.split(/\s+/);

  return (
    <div className="mt-6 rounded-2xl border border-[var(--hairline)] bg-[var(--surface-bg)] p-5 space-y-5">
      <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--accent-deep)]">
        Inline Mini-Check · 2 MCQs + 1 Spot the Error
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {mcqs.slice(0, 2).map((mcq, qIdx) => {
          const picked = mcqAnswers[qIdx];
          return (
            <div key={qIdx} className="rounded-xl border border-[var(--hairline)] bg-[var(--card-bg)] p-4">
              <p className="mb-2.5 text-sm font-medium text-[var(--ink)]">
                {qIdx + 1}. {mcq.question}
              </p>
              <div className="space-y-1.5">
                {mcq.options.map((opt, oIdx) => {
                  const isPicked = picked === oIdx;
                  const isCorrect = oIdx === mcq.answer;
                  let cls = "border-[var(--hairline)] bg-[var(--surface-bg)] text-[var(--ink-soft)] hover:text-[var(--ink)]";
                  if (picked !== undefined) {
                    if (isCorrect) cls = "border-emerald-300 bg-emerald-50 text-emerald-800";
                    else if (isPicked) cls = "border-rose-300 bg-rose-50 text-rose-800";
                  }
                  return (
                    <button
                      key={oIdx}
                      type="button"
                      onClick={() => setMcqAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                      className={`block w-full cursor-pointer rounded-lg border px-3 py-1.5 text-left text-xs transition ${cls}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {picked !== undefined && (
                <p className="mt-2 text-xs text-[var(--ink-soft)]">{mcq.explanation}</p>
              )}
            </div>
          );
        })}
      </div>

      <div className="rounded-xl border border-[var(--hairline)] bg-[var(--card-bg)] p-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--ink-faint)]">
          3. Spot the Error — tap the incorrect word to fix it
        </p>
        <div className="flex flex-wrap items-center gap-1.5">
          {tokens.map((tok, i) => {
            const isTarget = tok === spotError.errorToken;
            return (
              <button
                key={i}
                type="button"
                onClick={() => {
                  if (isTarget) {
                    setSpotFixed(true);
                    setSpotFeedback(`Fixed: "${spotError.errorToken}" → "${spotError.correction}". (${spotError.explanation})`);
                  } else {
                    setSpotFeedback(`"${tok}" is fine here — try another word.`);
                  }
                }}
                className={`cursor-pointer rounded-md px-2 py-1 text-sm transition ${
                  spotFixed && isTarget
                    ? "bg-emerald-100 font-semibold text-emerald-800 ring-1 ring-emerald-300"
                    : "bg-[var(--surface-bg)] text-[var(--ink)] hover:bg-[var(--accent-soft)]"
                }`}
              >
                {spotFixed && isTarget ? spotError.correction : tok}
              </button>
            );
          })}
        </div>
        {spotFeedback && (
          <p className={`mt-2 text-xs ${spotFixed ? "text-emerald-700" : "text-[var(--ink-soft)]"}`}>
            {spotFeedback}
          </p>
        )}
      </div>
    </div>
  );
}

export function GrammarSection({ items }: { items: GrammarItem[] }) {
  return (
    <section>
      {items.map((g) => (
        <RevealOnScroll key={g.id}>
          <article className="border-b border-[var(--hairline)] py-14 last:border-b-0">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--ink-faint)]">
            <span className="text-[var(--accent-deep)]">{g.unit}</span>
            <span className="font-medium normal-case tracking-normal">{g.source}</span>
          </div>

          <h3 className="font-serif-editorial mb-5 text-[2rem] font-semibold leading-tight text-[var(--ink)]">
            {g.title}
          </h3>

          {/* Conversation FIRST */}
          <div className="mb-6 rounded-2xl border border-[var(--accent-border)] bg-[var(--surface-bg)] p-6">
            <DialoguePlayer
              lines={g.dialogue}
              label="Dialogue"
              highlights={g.highlights}
              compact
            />
          </div>

          {/* Rule explanation AFTER dialogue */}
          <div className="border-l-2 border-[var(--accent-border)] pl-5 text-[0.95rem] text-[var(--ink-soft)]">
            <div className="mb-2 flex items-center justify-between gap-3">
              <strong className="text-[var(--ink)]">How it works</strong>
              <AudioButton text={g.explanation} label="Listen" compact />
            </div>
            <p className="m-0 leading-relaxed">{g.explanation}</p>
            {g.highlights.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs">
                <span className="font-semibold text-[var(--ink)]">Target forms:</span>
                {g.highlights.map((h, i) => (
                  <mark key={i} className="ctx-mark">
                    {h}
                  </mark>
                ))}
              </div>
            )}
            <div className="mt-3">
              <a
                href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${g.title} English grammar explanation`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--hairline)] bg-[var(--card-bg)] px-3.5 py-1.5 text-xs font-medium text-[var(--ink)] transition hover:border-[var(--accent-border)] hover:text-[var(--accent-deep)]"
              >
                Watch English YouTube explanation →
              </a>
            </div>
          </div>

          {/* Compact comparison table */}
          <div
            data-hscroll="true"
            className="no-scrollbar mt-6 overflow-x-auto scroll-smooth touch-pan-x overscroll-x-contain"
          >
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--hairline)] text-[11px] uppercase tracking-[0.1em] text-[var(--ink-faint)]">
                  <th className="py-2 pr-4 font-semibold">Meaning</th>
                  <th className="py-2 pr-4 font-semibold">Form</th>
                  <th className="py-2 font-semibold">Example</th>
                </tr>
              </thead>
              <tbody>
                {g.comparison.map((row, idx) => (
                  <tr key={idx} className="border-b border-[var(--hairline)] last:border-b-0">
                    <td className="py-2.5 pr-4 text-[var(--ink-soft)]">{row.meaning}</td>
                    <td className="py-2.5 pr-4 font-medium text-[var(--ink)]">{row.form}</td>
                    <td className="py-2.5 font-serif-editorial text-[1.02rem] italic text-[var(--ink-soft)]">
                      {row.example}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Common errors */}
          <ul className="mt-5 space-y-1 pl-4 text-sm text-[var(--rose)]">
            {g.commonErrors.map((err, idx) => (
              <li key={idx}>{err}</li>
            ))}
          </ul>

          {/* Inline Mini-Check */}
          <GrammarMiniCheck item={g} />
          </article>
        </RevealOnScroll>
      ))}
    </section>
  );
}
