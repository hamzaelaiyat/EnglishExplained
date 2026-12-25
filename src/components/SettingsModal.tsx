"use client";

import { useEffect, useState } from "react";
import { KeyIcon, ShieldCheckIcon, XMarkIcon } from "@heroicons/react/24/solid";
import { loadApiKeys, saveApiKeys } from "@/lib/tts";

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
}

export function SettingsModal({ open, onClose }: SettingsModalProps) {
  const [slots, setSlots] = useState<string[]>(Array(10).fill(""));
  const [savedNotice, setSavedNotice] = useState("");

  useEffect(() => {
    if (!open) return;
    const loaded = loadApiKeys();
    const padded = Array.from({ length: 10 }, (_, i) => loaded[i] || "");
    setSlots(padded);
    setSavedNotice("");
  }, [open]);

  if (!open) return null;

  function handleSave() {
    const kept = saveApiKeys(slots);
    setSavedNotice(`Saved ${kept.length}/10 keys locally in your browser.`);
  }

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/25 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="keys-modal-title"
    >
      <div className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[rgba(17,19,24,0.08)] bg-white p-6 shadow-2xl sm:p-8">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <div className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#7856e8]">
              <KeyIcon className="h-4 w-4" />
              <span>Google AI Studio TTS • BYOK</span>
            </div>
            <h2
              id="keys-modal-title"
              className="font-serif-editorial m-0 text-[2rem] font-semibold leading-tight text-[#111318]"
            >
              Manage up to 10 Audio Keys
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full p-1.5 text-[#8791a4] transition hover:bg-[#f2f4f8] hover:text-[#111318]"
            aria-label="Close settings"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        <div className="mb-5 flex items-start gap-2.5 rounded-2xl border border-[#a7f3d0] bg-[#ecfdf5] px-4 py-3 text-xs text-[#065f46]">
          <ShieldCheckIcon className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Keys are stored <strong>only in this browser&apos;s localStorage</strong>. They are never
            committed to GitHub or sent to any third-party server. Audio requests go straight to
            Google and rotate automatically when a key hits quota.
          </span>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2">
          {slots.map((value, idx) => (
            <label
              key={idx}
              className="flex items-center gap-2.5 rounded-xl border border-[rgba(17,19,24,0.1)] bg-[#fafbfe] px-3 py-2"
            >
              <span className="min-w-[46px] text-xs font-semibold text-[#8791a4]">
                Key {idx + 1}
              </span>
              <input
                type="password"
                value={value}
                onChange={(e) => {
                  const next = [...slots];
                  next[idx] = e.target.value;
                  setSlots(next);
                }}
                placeholder="AIza..."
                autoComplete="off"
                className="w-full border-0 bg-transparent text-xs text-[#111318] outline-none"
              />
            </label>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-medium text-[#0f766e]">{savedNotice}</span>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-full border border-[rgba(17,19,24,0.12)] px-4 py-2 text-sm font-medium text-[#4a5264] hover:text-[#111318]"
            >
              Close
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="cursor-pointer rounded-full bg-[#111318] px-5 py-2 text-sm font-medium text-white hover:bg-[#2a2f3a]"
            >
              Save keys locally
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
