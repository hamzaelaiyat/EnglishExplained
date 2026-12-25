"use client";

const KEYS_STORAGE_KEY = "tee_gemini_tts_keys_v1";
const MAX_KEYS = 10;
let activeKeyIndex = 0;

/**
 * Load up to 10 user-supplied Google AI Studio API keys from browser localStorage.
 * Keys never leave the browser except directly to Google's Generative Language API.
 */
export function loadApiKeys(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEYS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((k) => (typeof k === "string" ? k.trim() : ""))
      .filter(Boolean)
      .slice(0, MAX_KEYS);
  } catch {
    return [];
  }
}

export function saveApiKeys(keys: string[]): string[] {
  const cleaned = keys
    .map((k) => k.trim())
    .filter(Boolean)
    .slice(0, MAX_KEYS);
  if (typeof window !== "undefined") {
    window.localStorage.setItem(KEYS_STORAGE_KEY, JSON.stringify(cleaned));
    activeKeyIndex = 0;
  }
  return cleaned;
}

// Convert base64 PCM (24kHz mono 16-bit LE) from Gemini TTS into a playable WAV Blob URL
function pcmBase64ToWavUrl(base64Pcm: string, sampleRate = 24000): string {
  const binary = atob(base64Pcm);
  const pcmLen = binary.length;
  const buffer = new ArrayBuffer(44 + pcmLen);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, "RIFF");
  view.setUint32(4, 36 + pcmLen, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // byte rate
  view.setUint16(32, 2, true); // block align
  view.setUint16(34, 16, true); // bits per sample
  writeStr(36, "data");
  view.setUint32(40, pcmLen, true);

  const bytes = new Uint8Array(buffer, 44);
  for (let i = 0; i < pcmLen; i++) {
    bytes[i] = binary.charCodeAt(i);
  }

  return URL.createObjectURL(new Blob([buffer], { type: "audio/wav" }));
}

const GEMINI_VOICES = ["Kore", "Puck", "Charon", "Fenrir", "Aoede", "Leda", "Orus", "Zephyr"];

export function getVoiceForSpeaker(speaker: string): string {
  const clean = speaker.trim().toLowerCase();
  if (!clean) return "Kore";
  let hash = 0;
  for (let i = 0; i < clean.length; i++) {
    hash = (hash * 31 + clean.charCodeAt(i)) >>> 0;
  }
  return GEMINI_VOICES[hash % GEMINI_VOICES.length];
}

const audioUrlCache = new Map<string, string>();
let currentAudio: HTMLAudioElement | null = null;
let sequenceCancelled = false;

export function stopAllAudio(): void {
  sequenceCancelled = true;
  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

function fallbackBrowserSpeak(text: string, rate = 1): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      resolve();
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "en-GB";
    utter.rate = Math.max(0.7, Math.min(1.4, rate * 0.96));
    utter.onend = () => resolve();
    utter.onerror = () => resolve();
    window.speechSynthesis.speak(utter);
  });
}

/**
 * Play text using Google AI Studio Gemini TTS with automatic failover across up to 10 BYOK keys.
 * Falls back cleanly to browser Web Speech Synthesis if no key is configured or all keys fail.
 */
export async function playTextAudio(
  text: string,
  voiceName = "Kore",
  playbackRate = 1
): Promise<{ source: "gemini" | "browser"; keySlot?: number }> {
  const cleanText = text.trim();
  if (!cleanText) return { source: "browser" };

  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }

  const cacheKey = `${voiceName}::${cleanText}`;
  const cachedUrl = audioUrlCache.get(cacheKey);
  if (cachedUrl) {
    currentAudio = new Audio(cachedUrl);
    currentAudio.playbackRate = playbackRate;
    await new Promise<void>((resolve) => {
      if (!currentAudio) return resolve();
      currentAudio.onended = () => resolve();
      currentAudio.onerror = () => resolve();
      currentAudio.play().catch(() => resolve());
    });
    return { source: "gemini" };
  }

  const keys = loadApiKeys();
  if (keys.length === 0) {
    await fallbackBrowserSpeak(cleanText, playbackRate);
    return { source: "browser" };
  }

  for (let attempt = 0; attempt < keys.length; attempt++) {
    const idx = (activeKeyIndex + attempt) % keys.length;
    const apiKey = keys[idx];
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${encodeURIComponent(
        apiKey
      )}`;
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: cleanText }] }],
          generationConfig: {
            responseModalities: ["AUDIO"],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName },
              },
            },
          },
        }),
      });

      if (res.status === 429 || res.status === 403 || !res.ok) {
        continue; // rotate to next key
      }

      const data = await res.json();
      const inlineData =
        data?.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!inlineData) continue;

      const wavUrl = pcmBase64ToWavUrl(inlineData);
      audioUrlCache.set(cacheKey, wavUrl);
      activeKeyIndex = idx;
      currentAudio = new Audio(wavUrl);
      currentAudio.playbackRate = playbackRate;
      await new Promise<void>((resolve) => {
        if (!currentAudio) return resolve();
        currentAudio.onended = () => resolve();
        currentAudio.onerror = () => resolve();
        currentAudio.play().catch(() => resolve());
      });
      return { source: "gemini", keySlot: idx + 1 };
    } catch {
      continue;
    }
  }

  await fallbackBrowserSpeak(cleanText, playbackRate);
  return { source: "browser" };
}

export async function playDialogueSequence(
  lines: { speaker: string; text: string }[],
  options: {
    rate?: number;
    onLineStart?: (index: number) => void;
    onComplete?: () => void;
  } = {}
): Promise<void> {
  stopAllAudio();
  sequenceCancelled = false;
  const rate = options.rate ?? 1;

  for (let i = 0; i < lines.length; i++) {
    if (sequenceCancelled) break;
    options.onLineStart?.(i);
    const line = lines[i];
    const voice = getVoiceForSpeaker(line.speaker);
    await playTextAudio(line.text, voice, rate);
  }

  if (!sequenceCancelled) {
    options.onComplete?.();
  }
}
