"use client";

import { useState } from "react";
import { SpeakerWaveIcon } from "@heroicons/react/24/solid";
import { playTextAudio } from "@/lib/tts";

interface AudioButtonProps {
  text: string;
  label?: string;
  compact?: boolean;
}

export function AudioButton({ text, label = "Listen", compact = false }: AudioButtonProps) {
  const [loading, setLoading] = useState(false);

  async function handlePlay() {
    if (loading) return;
    setLoading(true);
    try {
      await playTextAudio(text);
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handlePlay}
      className={`inline-flex items-center gap-1.5 rounded-full border border-[var(--hairline)] bg-[var(--card-bg)] text-[var(--ink-soft)] transition hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent-deep)] cursor-pointer ${
        compact ? "px-3 py-1 text-[11px] font-medium" : "px-3.5 py-1.5 text-xs font-medium"
      }`}
      aria-label={label}
    >
      <SpeakerWaveIcon className={compact ? "h-3.5 w-3.5" : "h-4 w-4"} />
      <span>{loading ? "Playing..." : label}</span>
    </button>
  );
}
