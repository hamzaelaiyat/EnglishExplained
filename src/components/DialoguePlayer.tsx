"use client";

import { useEffect, useState, type ReactNode } from "react";
import { SpeakerWaveIcon, StopIcon } from "@heroicons/react/24/outline";
import type { DialogueLine } from "@/lib/types";
import {
  getVoiceForSpeaker,
  loadApiKeys,
  playDialogueSequence,
  playTextAudio,
  stopAllAudio,
} from "@/lib/tts";

interface DialoguePlayerProps {
  lines: DialogueLine[];
  label?: string;
  compact?: boolean;
  highlights?: string[];
}

function highlightTargets(text: string, highlights?: string[]): ReactNode {
  if (!highlights || highlights.length === 0) return text;
  const sorted = [...highlights].filter(Boolean).sort((a, b) => b.length - a.length);
  for (const phrase of sorted) {
    const idx = text.toLowerCase().indexOf(phrase.toLowerCase());
    if (idx !== -1) {
      return (
        <>
          {text.slice(0, idx)}
          <mark className="ctx-mark">{text.slice(idx, idx + phrase.length)}</mark>
          {highlightTargets(text.slice(idx + phrase.length), sorted)}
        </>
      );
    }
  }
  return text;
}

const SPEEDS = [0.8, 1, 1.2] as const;

export function DialoguePlayer({
  lines,
  label,
  compact = false,
  highlights,
}: DialoguePlayerProps) {
  const [playing, setPlaying] = useState(false);
  const [activeLine, setActiveLine] = useState<number | null>(null);
  const [rate, setRate] = useState<(typeof SPEEDS)[number]>(1);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [hasApiKey, setHasApiKey] = useState(false);

  useEffect(() => {
    setHasApiKey(loadApiKeys().length > 0);
  }, []);

  if (!lines || lines.length === 0) return null;

  const handlePlayAll = async () => {
    setAudioError(null);
    if (playing) {
      stopAllAudio();
      setPlaying(false);
      setActiveLine(null);
      return;
    }
    setPlaying(true);
    try {
      await playDialogueSequence(lines, {
        rate,
        onLineStart: (idx) => setActiveLine(idx),
        onComplete: () => {
          setPlaying(false);
          setActiveLine(null);
        },
      });
    } catch {
      setPlaying(false);
      setActiveLine(null);
      setAudioError("Audio playback failed. Check your browser sound or API keys.");
    }
  };

  const handlePlayLine = async (idx: number, line: DialogueLine) => {
    setAudioError(null);
    stopAllAudio();
    setPlaying(true);
    setActiveLine(idx);
    try {
      await playTextAudio(line.text, getVoiceForSpeaker(line.speaker), rate);
    } catch {
      setAudioError("Could not play this line.");
    } finally {
      setPlaying(false);
      setActiveLine(null);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {label ? (
          <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
            {label}
          </span>
        ) : (
          <span />
        )}
        {hasApiKey && (
          <div className="flex items-center gap-1.5">
            <div className="inline-flex rounded-full border border-slate-200 bg-white/80 p-0.5 text-[11px] font-medium text-slate-600">
              {SPEEDS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setRate(s)}
                  className={`rounded-full px-2 py-0.5 transition ${
                    rate === s
                      ? "bg-indigo-600 text-white"
                      : "hover:text-slate-900"
                  }`}
                  aria-label={`Set playback speed ${s}x`}
                >
                  {s}x
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handlePlayAll}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition ${
                playing
                  ? "bg-rose-50 text-rose-700 ring-1 ring-rose-200 hover:bg-rose-100"
                  : "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200 hover:bg-indigo-100"
              }`}
            >
              {playing ? (
                <>
                  <StopIcon className="h-3.5 w-3.5" />
                  Stop
                </>
              ) : (
                <>
                  <SpeakerWaveIcon className="h-3.5 w-3.5" />
                  Play Dialogue
                </>
              )}
            </button>
          </div>
        )}
      </div>

      <div className={`space-y-1.5 ${compact ? "text-xs" : "text-sm"}`}>
        {lines.map((line, idx) => {
          const isActive = activeLine === idx;
          return (
            <button
              key={`${line.speaker}-${idx}`}
              type="button"
              onClick={() => handlePlayLine(idx, line)}
              className={`flex w-full items-start gap-2 rounded-xl px-3 py-2 text-left transition ${
                isActive
                  ? "bg-indigo-50/90 ring-1 ring-indigo-300 text-slate-900"
                  : "bg-slate-50/70 hover:bg-slate-100/80 text-slate-700"
              }`}
            >
              <span
                className={`shrink-0 font-semibold ${
                  isActive ? "text-indigo-700" : "text-slate-900"
                }`}
              >
                {line.speaker}:
              </span>
              <span data-allow-lookup="true" className="leading-relaxed">
                {highlightTargets(line.text, highlights)}
              </span>
            </button>
          );
        })}
      </div>
      {audioError && (
        <p className="text-xs text-rose-600">{audioError}</p>
      )}
    </div>
  );
}
