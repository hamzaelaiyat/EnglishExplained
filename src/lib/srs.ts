import type { SrsMap, SrsRecord } from "./types";

const SRS_STORAGE_KEY = "tee_srs_v1";
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * SM-2 style intervals: 1d -> 3d -> 7d -> 14d (and 14d+ thereafter).
 * Quality: 1 = Again (reset to 1d), 3 = Good (advance), 5 = Easy (advance faster).
 */
export function calculateNextSrs(
  prev: SrsRecord | undefined,
  quality: 1 | 3 | 5,
  now = Date.now()
): SrsRecord {
  if (quality === 1) {
    return {
      intervalDays: 1,
      repetitions: 0,
      easeFactor: Math.max(1.3, (prev?.easeFactor ?? 2.5) - 0.2),
      dueAt: now + 1 * DAY_MS,
      lastReviewedAt: now,
    };
  }

  const reps = (prev?.repetitions ?? 0) + 1;
  const intervals = [1, 3, 7, 14];
  let intervalDays: number;

  if (reps <= intervals.length) {
    intervalDays = intervals[reps - 1];
  } else {
    intervalDays = Math.round((prev?.intervalDays ?? 14) * (prev?.easeFactor ?? 2.5));
  }

  if (quality === 5 && reps === 1) {
    intervalDays = 3;
  }

  const easeFactor = Math.max(
    1.3,
    (prev?.easeFactor ?? 2.5) + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
  );

  return {
    intervalDays,
    repetitions: reps,
    easeFactor,
    dueAt: now + intervalDays * DAY_MS,
    lastReviewedAt: now,
  };
}

export function isWordDue(record: SrsRecord | undefined, now = Date.now()): boolean {
  if (!record) return true;
  return record.dueAt <= now;
}

export function loadLocalSrs(): SrsMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(SRS_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as SrsMap;
  } catch {
    return {};
  }
}

export function saveLocalSrs(srs: SrsMap): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(SRS_STORAGE_KEY, JSON.stringify(srs));
}
