"use client";

import { useState } from "react";
import type { LiteratureItem, LiteratureQuestion, LiteratureQuoteCard, LiteratureQuizItem } from "@/lib/types";
import { AudioButton } from "./AudioButton";
import { RevealOnScroll } from "./RevealOnScroll";

function getQuoteCards(novel: LiteratureItem): LiteratureQuoteCard[] {
  if (novel.quoteCards && novel.quoteCards.length > 0) return novel.quoteCards;
  const isOldMan = novel.title.toLowerCase().includes("old man");
  if (isOldMan) {
    return [
      {
        quote: "A man can be destroyed but not defeated.",
        speaker: "Santiago",
        theme: "Perseverance & Dignity",
        note: "Physical loss to the sharks cannot erase Santiago's moral victory.",
      },
      {
        quote: "You are my brother, marlin, but I must kill you.",
        speaker: "Santiago",
        theme: "Man vs. Nature",
        note: "Shows respect and admiration for the marlin even in struggle.",
      },
    ];
  }
  return [
    {
      quote: "Fifteen men on the dead man's chest.",
      speaker: "Captain Billy Bones",
      theme: "Piracy & Danger",
      note: "Foreshadows the greed and conflict surrounding Flint's treasure map.",
    },
    {
      quote: "If you find it, you'll all be rich!",
      speaker: "Pew (the blind man)",
      theme: "Greed & Betrayal",
      note: "Motivates the pirates to search the Admiral Benbow Inn.",
    },
  ];
}

function getQuiz(novel: LiteratureItem): LiteratureQuizItem[] {
  if (novel.quiz && novel.quiz.length > 0) return novel.quiz;
  return novel.questions.slice(0, 2).map((qa: LiteratureQuestion, idx: number) => ({
    q: qa.q,
    options: [
      qa.a,
      idx === 0 ? "He gave up immediately and returned to port." : "They ignored the warning and left.",
      "It was purely a coincidence with no deeper meaning.",
    ],
    answer: 0,
    explanation: qa.a,
  }));
}

function LiteratureHubCard({ novel }: { novel: LiteratureItem }) {
  const quoteCards = getQuoteCards(novel);
  const quiz = getQuiz(novel);
  const [flipped, setFlipped] = useState<Record<number, boolean>>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});

  return (
    <article className="border-b border-[var(--hairline)] py-14 last:border-b-0">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--ink-faint)]">
        <span className="text-[var(--accent-deep)]">{novel.author}</span>
        <span className="font-medium normal-case tracking-normal">{novel.source}</span>
      </div>

      <h3 className="font-serif-editorial mb-3 text-[2.2rem] font-semibold leading-tight text-[var(--ink)]">
        {novel.title}
      </h3>

      <blockquote className="font-serif-editorial my-4 text-[1.5rem] italic leading-snug text-[var(--accent-deep)]">
        “{novel.quote}”
      </blockquote>

      <p className="mb-4 text-[0.96rem] text-[var(--ink-soft)]">{novel.summary}</p>
      <AudioButton text={`${novel.title}. ${novel.summary}`} label="Listen to summary" />

      {/* Interactive Quote Cards */}
      <div className="mt-7">
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--ink-faint)]">
          Interactive Quote Cards · Tap to reveal note
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          {quoteCards.map((qc, i) => {
            const isFlipped = Boolean(flipped[i]);
            return (
              <button
                key={i}
                type="button"
                onClick={() => setFlipped((prev) => ({ ...prev, [i]: !prev[i] }))}
                className="cursor-pointer rounded-2xl border border-[var(--accent-border)] bg-[var(--surface-bg)] p-4 text-left transition hover:opacity-95"
              >
                <p className="font-serif-editorial mb-2 text-base italic text-[var(--ink)]">
                  “{qc.quote}”
                </p>
                {isFlipped ? (
                  <div className="mt-2 border-t border-[var(--hairline)] pt-2 text-xs text-[var(--ink-soft)]">
                    <p className="font-semibold text-[var(--accent-deep)]">
                      {qc.speaker} · {qc.theme}
                    </p>
                    <p className="mt-1">{qc.note}</p>
                  </div>
                ) : (
                  <p className="text-xs font-medium text-[var(--accent-deep)]">
                    Tap to reveal speaker &amp; theme →
                  </p>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-7 grid gap-4 sm:grid-cols-2">
        {novel.themes.map((t, i) => (
          <div
            key={i}
            className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface-bg)] p-4"
          >
            <p className="mb-1 text-sm font-semibold text-[var(--ink)]">{t.name}</p>
            <p className="m-0 text-sm text-[var(--ink-soft)]">{t.note}</p>
          </div>
        ))}
      </div>

      {/* Quick Comprehension Quiz */}
      {quiz.length > 0 && (
        <div className="mt-7 rounded-2xl border border-[var(--hairline)] bg-[var(--surface-bg)] p-5 space-y-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-deep)]">
            Quick Comprehension Quiz
          </p>
          {quiz.map((item, qIdx) => {
            const picked = quizAnswers[qIdx];
            return (
              <div key={qIdx} className="rounded-xl border border-[var(--hairline)] bg-[var(--card-bg)] p-4">
                <p className="mb-2.5 text-sm font-semibold text-[var(--ink)]">
                  {qIdx + 1}. {item.q}
                </p>
                <div className="space-y-1.5">
                  {item.options.map((opt, oIdx) => {
                    const isCorrect = oIdx === item.answer;
                    const isPicked = picked === oIdx;
                    let cls = "border-[var(--hairline)] bg-[var(--surface-bg)] text-[var(--ink-soft)]";
                    if (picked !== undefined) {
                      if (isCorrect) cls = "border-emerald-300 bg-emerald-50 text-emerald-800";
                      else if (isPicked) cls = "border-rose-300 bg-rose-50 text-rose-800";
                    }
                    return (
                      <button
                        key={oIdx}
                        type="button"
                        onClick={() => setQuizAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                        className={`block w-full cursor-pointer rounded-lg border px-3 py-1.5 text-left text-xs transition ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-7 space-y-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--ink-faint)]">
          Exam Q&amp;A
        </p>
        {novel.questions.map((qa, i) => (
          <div key={i} className="border-l-2 border-[var(--accent-border)] pl-4">
            <p className="mb-1 text-sm font-semibold text-[var(--ink)]">{qa.q}</p>
            <p className="m-0 text-sm text-[var(--ink-soft)]">{qa.a}</p>
          </div>
        ))}
      </div>
    </article>
  );
}

export function LiteratureSection({ items }: { items: LiteratureItem[] }) {
  return (
    <section>
      {items.map((novel) => (
        <RevealOnScroll key={novel.id}>
          <LiteratureHubCard novel={novel} />
        </RevealOnScroll>
      ))}
    </section>
  );
}
