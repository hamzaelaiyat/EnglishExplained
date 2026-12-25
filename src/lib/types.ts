export interface DialogueLine {
  speaker: string;
  text: string;
}

export interface VocabItem {
  id: string;
  word: string;
  pos: string;
  unit: string;
  source: string;
  meaning: string;
  keywords: string[];
  b2Dialogue: DialogueLine[];
  b1Dialogue: DialogueLine[];
}

export interface GrammarComparisonRow {
  meaning: string;
  form: string;
  example: string;
}

export interface GrammarMiniMcq {
  question: string;
  options: string[];
  answer: number;
  explanation: string;
}

export interface GrammarSpotError {
  sentence: string;
  errorToken: string;
  correction: string;
  explanation: string;
}

export interface GrammarItem {
  id: string;
  title: string;
  unit: string;
  source: string;
  dialogue: DialogueLine[];
  highlights: string[];
  explanation: string;
  comparison: GrammarComparisonRow[];
  commonErrors: string[];
  miniCheck?: {
    mcqs: GrammarMiniMcq[];
    spotError: GrammarSpotError;
  };
}

export interface PracticeItem {
  id: string;
  unit: string;
  question: string;
  options: string[];
  answer: number;
  explanation: string;
}

export interface WritingItem {
  id: string;
  title: string;
  unit: string;
  summary: string;
  structure: string[];
}

export interface LiteratureTheme {
  name: string;
  note: string;
}

export interface LiteratureQuestion {
  q: string;
  a: string;
}

export interface LiteratureQuoteCard {
  quote: string;
  speaker: string;
  theme: string;
  note: string;
}

export interface LiteratureQuizItem {
  q: string;
  options: string[];
  answer: number;
  explanation: string;
}

export interface LiteratureItem {
  id: string;
  title: string;
  author: string;
  source: string;
  quote: string;
  summary: string;
  themes: LiteratureTheme[];
  questions: LiteratureQuestion[];
  quoteCards?: LiteratureQuoteCard[];
  quiz?: LiteratureQuizItem[];
}

export interface VocabManifestEntry {
  id: string;
  label: string;
  unit: string;
  source: string;
  count: number;
  file: string;
}

export interface SrsRecord {
  intervalDays: number;
  repetitions: number;
  easeFactor: number;
  dueAt: number;
  lastReviewedAt: number;
}

export type SrsMap = Record<string, SrsRecord>;

export type WordStatus = "learned" | "weak";
export type ProgressMap = Record<string, WordStatus>;
export type BookmarkSet = string[];
