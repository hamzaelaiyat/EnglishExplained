"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  BookmarkIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  MagnifyingGlassIcon,
} from "@heroicons/react/24/solid";
import type {
  BookmarkSet,
  DialogueLine,
  ProgressMap,
  SrsMap,
  VocabItem,
  VocabManifestEntry,
} from "@/lib/types";
import { isWordDue } from "@/lib/srs";
import { AudioButton } from "./AudioButton";
import { DialoguePlayer } from "./DialoguePlayer";

function highlightWord(text: string, target: string) {
  const lower = text.toLowerCase();
  const wordLower = target.toLowerCase();
  const idx = lower.indexOf(wordLower);
  if (idx === -1) return text;
  const before = text.slice(0, idx);
  const match = text.slice(idx, idx + target.length);
  const after = text.slice(idx + target.length);
  return (
    <>
      {before}
      <mark className="ctx-mark">{match}</mark>
      {after}
    </>
  );
}

function dialogueToSpeech(lines: DialogueLine[]) {
  return lines.map((l) => `${l.speaker}: ${l.text}`).join(" ");
}

/** Build 5 deterministic meaning choices (1 correct + 4 distractors) per word. */
function buildFiveOptions(item: VocabItem, pool: VocabItem[]): { text: string; correct: boolean }[] {
  const others = pool.filter((p) => p.id !== item.id);
  const start = item.id.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const distractors: string[] = [];
  for (let i = 0; i < others.length && distractors.length < 4; i++) {
    const candidate = others[(start + i * 5) % others.length].meaning;
    if (!distractors.includes(candidate) && candidate !== item.meaning) {
      distractors.push(candidate);
    }
  }
  const all = [
    { text: item.meaning, correct: true },
    ...distractors.map((text) => ({ text, correct: false })),
  ];
  const insertAt = start % all.length;
  const [correctItem] = all.splice(0, 1);
  all.splice(insertAt, 0, correctItem);
  return all;
}

interface VocabCardProps {
  item: VocabItem;
  pool: VocabItem[];
  status?: "learned" | "weak";
  bookmarked: boolean;
  onStatusChange: (id: string, status: "learned" | "weak") => void;
  onToggleBookmark: (id: string) => void;
}

function VocabCard({
  item,
  pool,
  status,
  bookmarked,
  onStatusChange,
  onToggleBookmark,
}: VocabCardProps) {
  const cardRef = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(false);
  const [step, setStep] = useState<"check" | "verify1" | "b2" | "verify2" | "b1" | "done">("check");
  const [feedback, setFeedback] = useState<{ tone: "ok" | "warn" | "bad"; text: string } | null>(null);
  const options = useMemo(() => buildFiveOptions(item, pool), [item, pool]);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        setInView(entries[0].isIntersecting);
      },
      { threshold: 0.14, rootMargin: "-6% 0px -10% 0px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  function handleSelectOption(correct: boolean, stage: "step1" | "step2" | "step3") {
    if (correct) {
      onStatusChange(item.id, "learned");
      setFeedback({
        tone: "ok",
        text: `Correct. "${item.word}" means: ${item.meaning}.`,
      });
      setStep("done");
      return;
    }

    if (stage === "step1") {
      setFeedback({
        tone: "warn",
        text: "Not quite. Read this B2 conversation and try again.",
      });
      setStep("b2");
    } else if (stage === "step2") {
      setFeedback({
        tone: "warn",
        text: "Still unclear. Here is a simpler B1 conversation.",
      });
      setStep("b1");
    } else {
      onStatusChange(item.id, "weak");
      setFeedback({
        tone: "bad",
        text: `Meaning: ${item.meaning}. Saved under Weak Words for extra practice.`,
      });
      setStep("done");
    }
  }

  function renderMcqChoices(stage: "step1" | "step2" | "step3") {
    return (
      <div className="mt-3 grid gap-2.5">
        {options.map((opt, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => handleSelectOption(opt.correct, stage)}
            className="cursor-pointer rounded-2xl border border-[var(--hairline)] bg-[var(--card-bg)] px-4 py-3 text-left text-sm text-[var(--ink)] transition hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)]"
          >
            {opt.text}
          </button>
        ))}
      </div>
    );
  }

  return (
    <article
      ref={cardRef}
      className="border-b border-[var(--hairline)] py-20 last:border-b-0"
    >
      {/* Target word fades in FIRST */}
      <div
        className={`transition-all duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          inView ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
        }`}
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--ink-faint)]">
          <div className="flex items-center gap-2.5">
            <span className="text-[var(--accent-deep)]">{item.unit}</span>
          </div>

          <div className="flex items-center gap-2">
            {status === "learned" && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--sage-soft)] px-2.5 py-0.5 text-[11px] font-medium normal-case tracking-normal text-[var(--sage)]">
                <CheckCircleIcon className="h-3.5 w-3.5" /> Learned
              </span>
            )}
            {status === "weak" && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--rose-soft)] px-2.5 py-0.5 text-[11px] font-medium normal-case tracking-normal text-[var(--rose)]">
                <ExclamationCircleIcon className="h-3.5 w-3.5" /> Weak Word
              </span>
            )}
            <button
              type="button"
              onClick={() => onToggleBookmark(item.id)}
              className={`cursor-pointer rounded-full p-1 transition ${
                bookmarked ? "text-[var(--accent)]" : "text-[var(--ink-faint)] hover:text-[var(--ink)]"
              }`}
              aria-label={bookmarked ? "Remove bookmark" : "Bookmark word"}
            >
              <BookmarkIcon className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h3 className="font-serif-editorial m-0 flex flex-wrap items-baseline gap-3 text-[2.6rem] font-normal leading-none text-[var(--ink)]">
            <span>{item.word}</span>
            <span className="text-[1.2rem] italic text-[var(--ink-faint)]">{item.pos}</span>
          </h3>
          <AudioButton text={item.word} label="Listen" />
        </div>
      </div>

      {/* Interactive UI content fades in AFTER the word */}
      <div
        className={`transition-all delay-[260ms] duration-[950ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          inView ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
        }`}
      >

      {step === "check" && (
        <div>
          <p className="font-serif-editorial mb-4 text-[1.45rem] text-[var(--ink)]">
            Do you know what this word means?
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setStep("verify1")}
              className="cursor-pointer rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-5 py-2 text-sm font-medium text-[var(--accent-deep)] transition hover:opacity-90"
            >
              Yes
            </button>
            <button
              type="button"
              onClick={() => setStep("b2")}
              className="cursor-pointer rounded-full border border-[var(--hairline)] bg-[var(--card-bg)] px-5 py-2 text-sm font-medium text-[var(--ink)] transition hover:bg-[var(--surface-bg)]"
            >
              No
            </button>
          </div>
        </div>
      )}

      {(step === "verify1" || step === "verify2") && (
        <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface-bg)] p-5">
          <p className="mb-1 text-sm font-medium text-[var(--ink)]">
            Choose the correct meaning:
          </p>
          {renderMcqChoices(step === "verify1" ? "step1" : "step2")}
          <button
            type="button"
            onClick={() => {
              setFeedback({
                tone: "warn",
                text:
                  step === "verify1"
                    ? "No worries. Read this B2 conversation and see if it clicks."
                    : "No worries. Here is a simpler B1 conversation.",
              });
              setStep(step === "verify1" ? "b2" : "b1");
            }}
            className="mt-3 cursor-pointer rounded-full border border-[var(--hairline)] bg-[var(--card-bg)] px-4 py-2 text-xs font-medium text-[var(--ink-soft)] transition hover:border-[var(--accent-border)] hover:text-[var(--ink)]"
          >
            I&apos;m not sure, I think I don&apos;t know it
          </button>
        </div>
      )}

      {step === "b2" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[var(--accent-border)] bg-[var(--surface-bg)] p-6">
            <DialoguePlayer
              lines={item.b2Dialogue}
              label="B2 Dialogue"
              highlights={[item.word]}
              compact
            />
          </div>

          <p className="font-serif-editorial m-0 text-[1.35rem] text-[var(--ink)]">
            Got it now?
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setStep("verify2")}
              className="cursor-pointer rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-5 py-2 text-sm font-medium text-[var(--accent-deep)] transition hover:opacity-90"
            >
              Yes
            </button>
            <button
              type="button"
              onClick={() => {
                setFeedback(null);
                setStep("b1");
              }}
              className="cursor-pointer rounded-full border border-[var(--hairline)] bg-[var(--card-bg)] px-5 py-2 text-sm font-medium text-[var(--ink)] transition hover:bg-[var(--surface-bg)]"
            >
              No
            </button>
          </div>
        </div>
      )}

      {step === "b1" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface-bg)] p-6">
            <DialoguePlayer
              lines={item.b1Dialogue}
              label="B1 Dialogue"
              highlights={[item.word]}
              compact
            />
          </div>

          <p className="mb-1 text-sm text-[var(--ink-soft)]">
            Choose the correct meaning:
          </p>
          {renderMcqChoices("step3")}
        </div>
      )}

      {feedback && (
        <p
          className={`mt-4 text-sm font-medium ${
            feedback.tone === "ok"
              ? "text-[var(--sage)]"
              : feedback.tone === "warn"
              ? "text-[var(--amber)]"
              : "text-[var(--rose)]"
          }`}
        >
          {feedback.text}
        </p>
      )}

      {step === "done" && (
        <button
          type="button"
          onClick={() => {
            setFeedback(null);
            setStep("check");
          }}
          className="mt-3 cursor-pointer border-0 bg-transparent p-0 text-xs font-medium text-[var(--ink-faint)] underline underline-offset-4 hover:text-[var(--ink)]"
        >
          Practice this word again
        </button>
      )}
        <p className="mt-5 mb-0 text-right text-[11px] italic tracking-wide text-[var(--ink-faint)]">
          {item.source}
        </p>
      </div>
    </article>
  );
}

interface VocabSectionProps {
  items: VocabItem[];
  progress: ProgressMap;
  bookmarks: BookmarkSet;
  srs?: SrsMap;
  onStatusChange: (id: string, status: "learned" | "weak") => void;
  onToggleBookmark: (id: string) => void;
  onSrsReview?: (id: string, quality: 1 | 3 | 5) => void;
}

export function VocabSection({
  items: initialItems,
  progress,
  bookmarks,
  srs = {},
  onStatusChange,
  onToggleBookmark,
  onSrsReview,
}: VocabSectionProps) {
  const [loadedItems, setLoadedItems] = useState<VocabItem[]>(initialItems);
  const [manifest, setManifest] = useState<VocabManifestEntry[]>([]);
  const loadedFilesRef = useRef<Set<string>>(new Set());
  const [mode, setMode] = useState<"feed" | "due">("feed");
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/data/vocab/manifest.json")
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data: VocabManifestEntry[]) => {
        if (Array.isArray(data)) {
          setManifest(data);
          void loadUnitFiles("All", data);
        }
      })
      .catch(() => {
        setLoadError("Could not load unit index. Showing built-in vocabulary.");
      });
  }, []);

  const loadUnitFiles = async (targetUnit: string, manifestOverride?: VocabManifestEntry[]) => {
    setLoadError(null);
    const sourceManifest = manifestOverride ?? manifest;
    const entries =
      targetUnit === "All"
        ? sourceManifest
        : sourceManifest.filter((m) => m.unit === targetUnit);
    const toFetch = entries.filter((e) => !loadedFilesRef.current.has(e.file));
    if (toFetch.length === 0) return;

    let hadError = false;
    const results = await Promise.all(
      toFetch.map(async (entry) => {
        try {
          const res = await fetch(entry.file);
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          loadedFilesRef.current.add(entry.file);
          return (await res.json()) as VocabItem[];
        } catch {
          hadError = true;
          return [];
        }
      })
    );

    if (hadError) {
      setLoadError(`Some ${targetUnit} entries could not be loaded.`);
    }

    const incoming = results.flat();
    if (incoming.length > 0) {
      setLoadedItems((prev) => {
        const map = new Map<string, VocabItem>();
        for (const it of prev) map.set(it.id, it);
        for (const it of incoming) map.set(it.id, it);
        return Array.from(map.values());
      });
    }
  };

  const units = useMemo(() => {
    const fromManifest = manifest.map((m) => m.unit);
    const fromItems = loadedItems.map((i) => i.unit);
    return ["All", ...Array.from(new Set([...fromItems, ...fromManifest]))];
  }, [loadedItems, manifest]);

  const [unit, setUnit] = useState("All");
  const [query, setQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(24);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const dueItems = useMemo(
    () => loadedItems.filter((item) => isWordDue(srs[item.id])),
    [loadedItems, srs]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = mode === "due" ? dueItems : loadedItems;
    return base.filter((item) => {
      const okUnit = unit === "All" || item.unit === unit;
      const okQuery =
        !q ||
        item.word.toLowerCase().includes(q) ||
        item.unit.toLowerCase().includes(q) ||
        item.source.toLowerCase().includes(q);
      return okUnit && okQuery;
    });
  }, [loadedItems, dueItems, mode, unit, query]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisibleCount((prev) => Math.min(prev + 12, filtered.length));
        }
      },
      { rootMargin: "120px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [filtered.length]);

  return (
    <section>
      <div className="sticky top-[97px] z-[44] -mx-5 mb-4 flex flex-col gap-3 border-b border-[var(--hairline)] bg-[var(--header-bg)] px-5 py-3 backdrop-blur-md sm:-mx-6 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        {/* Smooth horizontal scrollable unit strip (mobile & desktop) */}
        <div
          data-hscroll="true"
          className="no-scrollbar flex flex-nowrap gap-2 overflow-x-auto scroll-smooth touch-pan-x overscroll-x-contain pb-1 sm:max-w-[68%]"
        >
          {units.map((u) => (
            <button
              key={u}
              type="button"
              onClick={(e) => {
                setUnit(u);
                setVisibleCount(24);
                void loadUnitFiles(u);
                e.currentTarget.scrollIntoView({
                  behavior: "smooth",
                  inline: "center",
                  block: "nearest",
                });
              }}
              className={`shrink-0 cursor-pointer whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                unit === u
                  ? "bg-[var(--ink)] text-[var(--page-bg)]"
                  : "border border-[var(--hairline)] bg-[var(--card-bg)] text-[var(--ink-soft)] hover:text-[var(--ink)]"
              }`}
            >
              {u}
            </button>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setMode((m) => (m === "feed" ? "due" : "feed"));
              setVisibleCount(24);
            }}
            className={`cursor-pointer whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              mode === "due"
                ? "bg-[var(--accent-deep)] text-white"
                : "border border-[var(--hairline)] bg-[var(--card-bg)] text-[var(--ink-soft)] hover:text-[var(--ink)]"
            }`}
          >
            Review Due ({dueItems.length})
          </button>
          <label className="relative flex shrink-0 items-center">
            <MagnifyingGlassIcon className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--ink-faint)]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search word or unit..."
              className="w-full rounded-full border border-[var(--hairline)] bg-[var(--card-bg)] py-2 pl-9 pr-4 text-sm text-[var(--ink)] outline-none focus:border-[var(--accent)] sm:w-48 sm:py-1.5"
            />
          </label>
        </div>
      </div>

      <div>
        {filtered.slice(0, visibleCount).map((item) => (
          <div key={item.id}>
            <VocabCard
              item={item}
              pool={loadedItems}
              status={progress[item.id]}
              bookmarked={bookmarks.includes(item.id)}
              onStatusChange={onStatusChange}
              onToggleBookmark={onToggleBookmark}
            />
            {mode === "due" && onSrsReview && (
              <div className="-mt-4 mb-6 flex flex-wrap items-center justify-end gap-2 px-2">
                <span className="text-xs text-[var(--ink-faint)]">
                  Next interval:
                </span>
                <button
                  type="button"
                  onClick={() => onSrsReview(item.id, 1)}
                  className="cursor-pointer rounded-full border border-[var(--hairline)] bg-[var(--card-bg)] px-3 py-1 text-xs font-medium text-[var(--ink-soft)] hover:text-[var(--ink)]"
                >
                  Again (1d)
                </button>
                <button
                  type="button"
                  onClick={() => onSrsReview(item.id, 3)}
                  className="cursor-pointer rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 py-1 text-xs font-medium text-[var(--accent-deep)] hover:opacity-90"
                >
                  Good (3d–14d)
                </button>
                <button
                  type="button"
                  onClick={() => onSrsReview(item.id, 5)}
                  className="cursor-pointer rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-100"
                >
                  Easy
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      <div
        ref={sentinelRef}
        className="font-serif-editorial py-12 text-center text-base italic text-[var(--ink-faint)]"
      >
        {visibleCount < filtered.length
          ? "More words appear as you scroll…"
          : `Showing ${filtered.length} words from your curriculum.`}
      </div>
    </section>
  );
}
