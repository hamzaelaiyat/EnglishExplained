"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircleIcon, ClockIcon, XCircleIcon } from "@heroicons/react/24/solid";
import type { PracticeItem } from "@/lib/types";
import { AudioButton } from "./AudioButton";
import { RevealOnScroll } from "./RevealOnScroll";

interface PracticeSectionProps {
  items: PracticeItem[];
  onRecordScore: (correct: number, total: number) => void;
}

const EXAM_DURATION_SEC = 5 * 60;

export function PracticeSection({ items, onRecordScore }: PracticeSectionProps) {
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [examMode, setExamMode] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(EXAM_DURATION_SEC);
  const [examSubmitted, setExamSubmitted] = useState(false);

  useEffect(() => {
    if (!examMode || examSubmitted) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setExamSubmitted(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [examMode, examSubmitted]);

  function pickOption(item: PracticeItem, idx: number) {
    if (examMode && examSubmitted) return;
    const next = { ...selected, [item.id]: idx };
    setSelected(next);
    const correctCount = items.filter((q) => next[q.id] === q.answer).length;
    onRecordScore(correctCount, Object.keys(next).length);
  }

  const breakdown = useMemo(() => {
    const byUnit = new Map<string, { correct: number; total: number }>();
    let totalCorrect = 0;
    for (const q of items) {
      const entry = byUnit.get(q.unit) ?? { correct: 0, total: 0 };
      entry.total += 1;
      if (selected[q.id] === q.answer) {
        entry.correct += 1;
        totalCorrect += 1;
      }
      byUnit.set(q.unit, entry);
    }
    return {
      totalCorrect,
      total: items.length,
      percent: items.length > 0 ? Math.round((totalCorrect / items.length) * 100) : 0,
      units: Array.from(byUnit.entries()),
    };
  }, [items, selected]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = String(secondsLeft % 60).padStart(2, "0");

  return (
    <section>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--hairline)] bg-[var(--surface-bg)] px-5 py-3.5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setExamMode(false);
              setExamSubmitted(false);
            }}
            className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              !examMode
                ? "bg-[var(--ink)] text-[var(--page-bg)]"
                : "border border-[var(--hairline)] bg-[var(--card-bg)] text-[var(--ink-soft)]"
            }`}
          >
            Study Mode
          </button>
          <button
            type="button"
            onClick={() => {
              setExamMode(true);
              setExamSubmitted(false);
              setSecondsLeft(EXAM_DURATION_SEC);
              setSelected({});
            }}
            className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              examMode
                ? "bg-[var(--accent-deep)] text-white"
                : "border border-[var(--hairline)] bg-[var(--card-bg)] text-[var(--ink-soft)]"
            }`}
          >
            Timed Exam Mode
          </button>
        </div>

        {examMode && (
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold text-[var(--ink)]">
              <ClockIcon className="h-4 w-4 text-[var(--accent-deep)]" />
              {mins}:{secs}
            </span>
            {!examSubmitted ? (
              <button
                type="button"
                onClick={() => setExamSubmitted(true)}
                className="cursor-pointer rounded-full bg-[var(--ink)] px-4 py-1.5 text-xs font-medium text-[var(--page-bg)]"
              >
                Submit Exam
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setExamSubmitted(false);
                  setSecondsLeft(EXAM_DURATION_SEC);
                  setSelected({});
                }}
                className="cursor-pointer rounded-full border border-[var(--hairline)] bg-[var(--card-bg)] px-4 py-1.5 text-xs font-medium text-[var(--ink)]"
              >
                Retake
              </button>
            )}
          </div>
        )}
      </div>

      {examMode && examSubmitted && (
        <div className="mb-8 rounded-2xl border border-[var(--accent-border)] bg-[var(--surface-bg)] p-6">
          <div className="mb-3 flex items-baseline justify-between">
            <h3 className="font-serif-editorial text-xl font-semibold text-[var(--ink)]">
              Session Score Breakdown
            </h3>
            <span className="text-lg font-bold text-[var(--accent-deep)]">
              {breakdown.totalCorrect} / {breakdown.total} ({breakdown.percent}%)
            </span>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {breakdown.units.map(([u, stats]) => (
              <div
                key={u}
                className="flex items-center justify-between rounded-xl border border-[var(--hairline)] bg-[var(--card-bg)] px-3.5 py-2 text-sm"
              >
                <span className="font-medium text-[var(--ink)]">{u}</span>
                <span className="text-[var(--ink-soft)]">
                  {stats.correct} / {stats.total}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
      {items.map((q, index) => {
        const chosen = selected[q.id];
        const answered = chosen !== undefined;
        const isCorrect = chosen === q.answer;

        return (
          <RevealOnScroll key={q.id}>
            <article className="border-b border-[var(--hairline)] py-12 last:border-b-0">
            <div className="mb-3 flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-deep)]">
              <span>
                {q.unit} • Question {index + 1}
              </span>
              <AudioButton text={q.question.replace(/_+/g, "blank")} label="Read aloud" compact />
            </div>

            <p className="font-serif-editorial mb-4 text-[1.42rem] leading-snug text-[var(--ink)]">
              {q.question}
            </p>

            <div className="flex flex-wrap gap-2.5">
              {q.options.map((opt, idx) => {
                let style =
                  "border-[var(--hairline)] bg-[var(--card-bg)] text-[var(--ink)] hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)]";
                if (answered && idx === q.answer) {
                  style = "border-[var(--sage)] bg-[var(--sage-soft)] text-[var(--sage)]";
                } else if (answered && idx === chosen && idx !== q.answer) {
                  style = "border-[var(--rose)] bg-[var(--rose-soft)] text-[var(--rose)]";
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => pickOption(q, idx)}
                    className={`cursor-pointer rounded-full border px-4 py-2 text-sm font-medium transition ${style}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {answered && (
              <p
                className={`mt-4 flex items-start gap-2 text-sm font-medium ${
                  isCorrect ? "text-[var(--sage)]" : "text-[var(--rose)]"
                }`}
              >
                {isCorrect ? (
                  <CheckCircleIcon className="mt-0.5 h-4 w-4 shrink-0" />
                ) : (
                  <XCircleIcon className="mt-0.5 h-4 w-4 shrink-0" />
                )}
                <span>{q.explanation}</span>
              </p>
            )}
            </article>
          </RevealOnScroll>
        );
      })}
    </section>
  );
}
