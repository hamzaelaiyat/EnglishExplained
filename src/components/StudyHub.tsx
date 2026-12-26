"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AcademicCapIcon,
  BookOpenIcon,
  BookmarkIcon,
  CheckCircleIcon,
  PencilSquareIcon,
  SparklesIcon,
  UserCircleIcon,
} from "@heroicons/react/24/solid";
import type {
  BookmarkSet,
  GrammarItem,
  LiteratureItem,
  PracticeItem,
  ProgressMap,
  SrsMap,
  VocabItem,
  WritingItem,
} from "@/lib/types";
import { loadLocalPreferences } from "@/lib/preferences";
import { calculateNextSrs, loadLocalSrs, saveLocalSrs } from "@/lib/srs";
import { VocabSection } from "./VocabSection";
import { GrammarSection } from "./GrammarSection";
import { PracticeSection } from "./PracticeSection";
import { WritingSection } from "./WritingSection";
import { LiteratureSection } from "./LiteratureSection";

type SkillTab = "vocab" | "grammar" | "practice" | "writing" | "literature";

interface StudyHubProps {
  vocab: VocabItem[];
  grammar: GrammarItem[];
  practice: PracticeItem[];
  writing: WritingItem[];
  literature: LiteratureItem[];
}

const PROGRESS_KEY = "tee_progress_v1";
const BOOKMARK_KEY = "tee_bookmarks_v1";

export function StudyHub({
  vocab,
  grammar,
  practice,
  writing,
  literature,
}: StudyHubProps) {
  const [tab, setTab] = useState<SkillTab>("vocab");
  const [progress, setProgress] = useState<ProgressMap>({});
  const [bookmarks, setBookmarks] = useState<BookmarkSet>([]);
  const [quizScore, setQuizScore] = useState<{ correct: number; total: number }>({
    correct: 0,
    total: 0,
  });
  const [displayName, setDisplayName] = useState("");
  const [topFadeOpacity, setTopFadeOpacity] = useState(0);
  const contentStartRef = useRef<HTMLDivElement | null>(null);
  const scrollTargetRef = useRef<number>(0);

  function switchTab(nextTab: SkillTab) {
    setTab(nextTab);
    requestAnimationFrame(() => {
      const el = contentStartRef.current;
      if (!el) return;
      const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 56);
      scrollTargetRef.current = top;
      window.scrollTo({ top, behavior: "smooth" });
    });
  }

  useEffect(() => {
    try {
      const savedP = window.localStorage.getItem(PROGRESS_KEY);
      if (savedP) setProgress(JSON.parse(savedP));
      const savedB = window.localStorage.getItem(BOOKMARK_KEY);
      if (savedB) setBookmarks(JSON.parse(savedB));
    } catch {
      // Ignore corrupt local storage gracefully
    }
    const syncName = () => setDisplayName(loadLocalPreferences().displayName);
    syncName();
    window.addEventListener("tee-preferences-updated", syncName);
    return () => window.removeEventListener("tee-preferences-updated", syncName);
  }, []);

  const [srs, setSrs] = useState<SrsMap>(() => loadLocalSrs());
  const [avatarUrl, setAvatarUrl] = useState<string>("");

  useEffect(() => {
    try {
      const savedAvatar = window.localStorage.getItem("tee_profile_avatar_v1");
      if (savedAvatar) setAvatarUrl(savedAvatar);
    } catch {}
  }, []);

  function exportProgressImage() {
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 540;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#faf8f5";
    ctx.fillRect(0, 0, 1080, 540);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(36, 36, 1008, 468);
    ctx.strokeStyle = "#e6e1da";
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 36, 1008, 468);

    ctx.fillStyle = "#5b4bdb";
    ctx.font = "bold 16px system-ui, sans-serif";
    ctx.fillText("THE ENGLISH, EXPLAINED · STUDY PROGRESS", 76, 94);

    ctx.fillStyle = "#1c1917";
    ctx.font = "italic 44px Georgia, serif";
    ctx.fillText(displayName || "Student", 76, 156);

    ctx.fillStyle = "#4d7c6f";
    ctx.font = "bold 64px Georgia, serif";
    ctx.fillText(`${learnedCount}`, 76, 272);
    ctx.fillStyle = "#57534e";
    ctx.font = "20px system-ui, sans-serif";
    ctx.fillText("Learned Words", 76, 308);

    ctx.fillStyle = "#be5b67";
    ctx.font = "bold 64px Georgia, serif";
    ctx.fillText(`${weakCount}`, 360, 272);
    ctx.fillStyle = "#57534e";
    ctx.font = "20px system-ui, sans-serif";
    ctx.fillText("Weak Words", 360, 308);

    ctx.fillStyle = "#78716c";
    ctx.font = "16px system-ui, sans-serif";
    ctx.fillText(`the-english-explained.vercel.app · ${new Date().toLocaleDateString()}`, 76, 454);

    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = "english-explained-progress.png";
    a.click();
  }

  function handleSrsReview(id: string, quality: 1 | 3 | 5) {
    setSrs((prev) => {
      const next = { ...prev, [id]: calculateNextSrs(prev[id], quality) };
      saveLocalSrs(next);
      return next;
    });
    updateStatus(id, quality === 1 ? "weak" : "learned");
  }

  // Show top cloud-fade only as you scroll down into the content, and gently damp wheel scroll
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const ratio = Math.min(1, Math.max(0, (y - 50) / 170));
      setTopFadeOpacity(ratio);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      const [srs, setSrs] = useState<SrsMap>(() => loadLocalSrs());
  const [avatarUrl, setAvatarUrl] = useState<string>("");

  useEffect(() => {
    try {
      const savedAvatar = window.localStorage.getItem("tee_profile_avatar_v1");
      if (savedAvatar) setAvatarUrl(savedAvatar);
    } catch {}
  }, []);

  function exportProgressImage() {
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 540;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#faf8f5";
    ctx.fillRect(0, 0, 1080, 540);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(36, 36, 1008, 468);
    ctx.strokeStyle = "#e6e1da";
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 36, 1008, 468);

    ctx.fillStyle = "#5b4bdb";
    ctx.font = "bold 16px system-ui, sans-serif";
    ctx.fillText("THE ENGLISH, EXPLAINED · STUDY PROGRESS", 76, 94);

    ctx.fillStyle = "#1c1917";
    ctx.font = "italic 44px Georgia, serif";
    ctx.fillText(displayName || "Student", 76, 156);

    ctx.fillStyle = "#4d7c6f";
    ctx.font = "bold 64px Georgia, serif";
    ctx.fillText(`${learnedCount}`, 76, 272);
    ctx.fillStyle = "#57534e";
    ctx.font = "20px system-ui, sans-serif";
    ctx.fillText("Learned Words", 76, 308);

    ctx.fillStyle = "#be5b67";
    ctx.font = "bold 64px Georgia, serif";
    ctx.fillText(`${weakCount}`, 360, 272);
    ctx.fillStyle = "#57534e";
    ctx.font = "20px system-ui, sans-serif";
    ctx.fillText("Weak Words", 360, 308);

    ctx.fillStyle = "#78716c";
    ctx.font = "16px system-ui, sans-serif";
    ctx.fillText(`the-english-explained.vercel.app · ${new Date().toLocaleDateString()}`, 76, 454);

    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = "english-explained-progress.png";
    a.click();
  }

  function handleSrsReview(id: string, quality: 1 | 3 | 5) {
    setSrs((prev) => {
      const next = { ...prev, [id]: calculateNextSrs(prev[id], quality) };
      saveLocalSrs(next);
      return next;
    });
    updateStatus(id, quality === 1 ? "weak" : "learned");
  }

  return () => window.removeEventListener("scroll", onScroll);
    }

    scrollTargetRef.current = window.scrollY;
    let currentY = window.scrollY;
    let rafId: number | null = null;

    const animate = () => {
      const targetY = scrollTargetRef.current;
      currentY += (targetY - currentY) * 0.085;
      if (Math.abs(targetY - currentY) < 0.4) {
        currentY = targetY;
        window.scrollTo({ top: currentY, behavior: "instant" as ScrollBehavior });
        rafId = null;
        return;
      }
      window.scrollTo({ top: currentY, behavior: "instant" as ScrollBehavior });
      rafId = window.requestAnimationFrame(animate);
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-hscroll="true"]')) return;
      e.preventDefault();
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (rafId === null) {
        currentY = window.scrollY;
        scrollTargetRef.current = window.scrollY;
      }
      scrollTargetRef.current = Math.min(
        maxScroll,
        Math.max(0, scrollTargetRef.current + e.deltaY * 0.72)
      );
      if (rafId === null) {
        rafId = window.requestAnimationFrame(animate);
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  function updateStatus(id: string, status: "learned" | "weak") {
    setProgress((prev) => {
      const next = { ...prev, [id]: status };
      window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
      return next;
    });
  }

  function toggleBookmark(id: string) {
    setBookmarks((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      window.localStorage.setItem(BOOKMARK_KEY, JSON.stringify(next));
      return next;
    });
  }

  const learnedCount = Object.values(progress).filter((s) => s === "learned").length;
  const weakCount = Object.values(progress).filter((s) => s === "weak").length;

  const navItems: { id: SkillTab; label: string; icon: typeof BookOpenIcon }[] = [
    { id: "vocab", label: "Vocabulary", icon: BookOpenIcon },
    { id: "grammar", label: "Grammar", icon: AcademicCapIcon },
    { id: "practice", label: "Practice", icon: SparklesIcon },
    { id: "writing", label: "Writing", icon: PencilSquareIcon },
    { id: "literature", label: "Literature", icon: BookmarkIcon },
  ];

  return (
    <div className="min-h-screen bg-[var(--page-bg)] text-[var(--ink)]">
      {/* Fixed Clean Top Bar with B2 logo */}
      <header className="fixed top-0 left-0 right-0 z-50 flex h-[56px] items-center justify-between border-b border-[var(--hairline)] bg-[var(--header-bg)] px-5 backdrop-blur-md sm:px-8">
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="flex cursor-pointer items-center gap-2 border-0 bg-transparent p-0"
          aria-label="Back to top"
        >
          <img src="/b2-logo.png" alt="B2" className="brand-logo-img h-[30px] w-auto" />
        </button>

        <nav className="hidden items-center gap-5 md:flex">
          {navItems.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => switchTab(n.id)}
              className={`cursor-pointer border-0 bg-transparent text-[0.84rem] font-medium transition ${
                tab === n.id ? "text-[var(--ink)]" : "text-[var(--ink-soft)] hover:text-[var(--ink)]"
              }`}
            >
              {n.label}
            </button>
          ))}
        </nav>

        <Link
          href="/account"
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-deep)] no-underline transition hover:opacity-90"
        >
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt=""
              className="h-4 w-4 rounded-full object-cover"
            />
          ) : (
            <UserCircleIcon className="h-3.5 w-3.5" />
          )}
          <span>{displayName ? displayName : "Account"}</span>
        </Link>
      </header>

      {/* Fixed Top & Bottom Cloud-Fade Scroll Overlays (BELOW sticky nav bars so nav stays crisp) */}
      <div
        style={{ opacity: topFadeOpacity }}
        className="scroll-fade-top pointer-events-none fixed top-[56px] left-0 right-0 z-30 h-[195px] overflow-hidden transition-opacity duration-500 ease-out"
      >
        <img
          src="/cloud.png"
          alt=""
          aria-hidden="true"
          style={{ opacity: "calc(0.95 * var(--cloud-opacity-mul))" }}
          className="cloud-mask-top cloud-drift-left pointer-events-none absolute -top-[68px] -left-16 w-[600px] max-w-none select-none"
        />
        <img
          src="/cloud.png"
          alt=""
          aria-hidden="true"
          style={{ opacity: "calc(0.9 * var(--cloud-opacity-mul))" }}
          className="cloud-mask-top cloud-drift-center pointer-events-none absolute -top-[74px] left-1/2 w-[560px] max-w-none select-none"
        />
        <img
          src="/cloud.png"
          alt=""
          aria-hidden="true"
          style={{ opacity: "calc(0.95 * var(--cloud-opacity-mul))" }}
          className="cloud-mask-top cloud-drift-right pointer-events-none absolute -top-[68px] -right-16 w-[600px] max-w-none select-none"
        />
      </div>
      <div className="scroll-fade-bottom pointer-events-none fixed bottom-0 left-0 right-0 z-30 h-[180px] overflow-hidden">
        <img
          src="/cloud.png"
          alt=""
          aria-hidden="true"
          style={{ opacity: "calc(0.95 * var(--cloud-opacity-mul))" }}
          className="cloud-mask-bottom cloud-drift-left pointer-events-none absolute -bottom-[68px] -left-16 w-[660px] max-w-none select-none"
        />
        <img
          src="/cloud.png"
          alt=""
          aria-hidden="true"
          style={{ opacity: "calc(0.9 * var(--cloud-opacity-mul))" }}
          className="cloud-mask-bottom cloud-drift-center pointer-events-none absolute -bottom-[72px] left-1/2 w-[580px] max-w-none select-none"
        />
        <img
          src="/cloud.png"
          alt=""
          aria-hidden="true"
          style={{ opacity: "calc(0.95 * var(--cloud-opacity-mul))" }}
          className="cloud-mask-bottom cloud-drift-right pointer-events-none absolute -bottom-[68px] -right-16 w-[660px] max-w-none select-none"
        />
      </div>

      {/* Sky-to-Clouds Hero: clear sky behind header text, drifting clouds below */}
      <section className="hero-sky relative overflow-hidden px-6 pt-[124px] pb-[210px] text-center">
        <div className="relative z-10 mx-auto max-w-[700px] pb-12">
          <h1 className="font-serif-editorial m-0 mb-3 text-[clamp(2.5rem,5.4vw,3.75rem)] font-bold leading-[1.08] tracking-[-0.02em] text-[var(--ink)]">
            The English, <em className="font-semibold italic">Explained</em>
          </h1>
          <p className="font-serif-editorial m-0 text-[clamp(1.15rem,2.3vw,1.45rem)] text-[var(--ink-soft)]">
            Experience the real English,{" "}
            <em className="italic text-[var(--accent-deep)]">where every word lives in context.</em>
          </p>
        </div>

        <img
          src="/cloud.png"
          alt=""
          aria-hidden="true"
          style={{ opacity: "calc(0.95 * var(--cloud-opacity-mul))" }}
          className="cloud-drift-left pointer-events-none absolute -bottom-[42px] -left-[90px] w-[780px] max-w-[95vw] select-none"
        />
        <img
          src="/cloud.png"
          alt=""
          aria-hidden="true"
          style={{ opacity: "calc(0.95 * var(--cloud-opacity-mul))" }}
          className="cloud-drift-right pointer-events-none absolute -bottom-[48px] -right-[90px] w-[820px] max-w-[95vw] select-none"
        />
        <img
          src="/cloud.png"
          alt=""
          aria-hidden="true"
          style={{ opacity: "calc(0.98 * var(--cloud-opacity-mul))" }}
          className="cloud-drift-center pointer-events-none absolute -bottom-[64px] left-1/2 w-[760px] max-w-[100vw] select-none"
        />
      </section>

      {/* Main Content Stream (no z-index stacking trap so sticky bars stay ABOVE cloud fade) */}
      <div ref={contentStartRef} className="scroll-mt-[56px]" />
      <main className="relative mx-auto max-w-[740px] px-5 pt-2 pb-[190px] sm:px-6">
        {/* Sticky progress bar sits cleanly ABOVE the top cloud fade */}
        <div className="sticky top-[56px] z-[45] -mx-5 border-b border-[var(--hairline)] bg-[var(--header-bg)] px-5 py-3 backdrop-blur-md sm:-mx-6 sm:px-6">
          <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--ink-soft)]">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircleIcon className="h-4 w-4 text-[var(--sage)]" />
              <strong>{learnedCount}</strong> learned
            </span>
            <button
              type="button"
              onClick={exportProgressImage}
              className="ml-auto cursor-pointer rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 py-1 text-[11px] font-medium text-[var(--accent-deep)] hover:opacity-90"
            >
              Share Progress Image
            </button>
            <span>
              <strong>{weakCount}</strong> weak
            </span>
            <span>
              <strong>{bookmarks.length}</strong> saved
            </span>
            {quizScore.total > 0 && (
              <span>
                Quiz: <strong>{quizScore.correct}/{quizScore.total}</strong>
              </span>
            )}
          </div>
        </div>

        {/* Mobile skill tabs: single smooth horizontal scrollable bar */}
        <div
          data-hscroll="true"
          className="no-scrollbar relative z-[43] mt-4 mb-2 flex flex-nowrap gap-5 overflow-x-auto scroll-smooth touch-pan-x overscroll-x-contain border-b border-[var(--hairline)] pr-6 md:hidden"
        >
          {navItems.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={(e) => {
                switchTab(n.id);
                e.currentTarget.scrollIntoView({
                  behavior: "smooth",
                  inline: "center",
                  block: "nearest",
                });
              }}
              className={`shrink-0 cursor-pointer border-0 border-b-2 bg-transparent pb-2.5 text-sm font-medium whitespace-nowrap transition ${
                tab === n.id
                  ? "border-[var(--accent)] text-[var(--ink)]"
                  : "border-transparent text-[var(--ink-faint)] hover:text-[var(--ink)]"
              }`}
            >
              {n.label}
            </button>
          ))}
        </div>

        {tab === "vocab" && (
          <VocabSection
            items={vocab}
            progress={progress}
            bookmarks={bookmarks}
            srs={srs}
            onStatusChange={updateStatus}
            onToggleBookmark={toggleBookmark}
            onSrsReview={handleSrsReview}
          />
        )}
        {tab === "grammar" && <GrammarSection items={grammar} />}
        {tab === "practice" && (
          <PracticeSection
            items={practice}
            onRecordScore={(correct, total) => setQuizScore({ correct, total })}
          />
        )}
        {tab === "writing" && <WritingSection items={writing} />}
        {tab === "literature" && <LiteratureSection items={literature} />}
      </main>
    </div>
  );
}
