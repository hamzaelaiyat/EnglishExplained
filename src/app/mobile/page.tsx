import Link from "next/link";
import { readFile } from "node:fs/promises";
import path from "node:path";
import vocabManifest from "../../../public/data/vocab/manifest.json";
import starterVocabData from "../../../data/vocab.json";
import grammarData from "../../../data/grammar.json";
import practiceData from "../../../data/practice.json";
import writingData from "../../../data/writing.json";
import literatureData from "../../../data/literature.json";
import type {
  GrammarItem,
  GrammarMiniMcq,
  GrammarSpotError,
  LiteratureItem,
  LiteratureQuoteCard,
  LiteratureQuizItem,
  PracticeItem,
  VocabItem,
  VocabManifestEntry,
  WritingItem,
} from "@/lib/types";

const grammar = grammarData as GrammarItem[];
const practice = practiceData as PracticeItem[];
const writing = writingData as WritingItem[];
const literature = literatureData as LiteratureItem[];
const manifest = vocabManifest as VocabManifestEntry[];
const starterVocab = starterVocabData as VocabItem[];

async function loadAllVocabulary(): Promise<VocabItem[]> {
  const sets = await Promise.all(
    manifest.map(async (entry) => {
      const relativeFile = entry.file.replace(/^[/\\]+/, "");
      const contents = await readFile(path.join(process.cwd(), "public", relativeFile), "utf8");
      return JSON.parse(contents) as VocabItem[];
    })
  );
  const unique = new Map<string, VocabItem>();
  for (const item of starterVocab) unique.set(item.id, item);
  for (const item of sets.flat()) unique.set(item.id, item);
  return Array.from(unique.values());
}

function getMiniCheck(item: GrammarItem): { mcqs: GrammarMiniMcq[]; spotError: GrammarSpotError } {
  if (item.miniCheck) return item.miniCheck;
  const row0 = item.comparison[0];
  const row1 = item.comparison[1] ?? row0;
  const mcqs: GrammarMiniMcq[] = [
    {
      question: `Which form expresses "${row0?.meaning ?? item.title}"?`,
      options: [row0?.form ?? "Base form", row1?.form !== row0?.form ? (row1?.form ?? "will + base verb") : "will + base verb", "had + been + -ing"],
      answer: 0,
      explanation: row0 ? `${row0.form} — e.g. "${row0.example}"` : item.explanation,
    },
    {
      question: `Choose the accurate example for ${item.title}:`,
      options: [row1?.example ?? row0?.example ?? "She checks the source.", "She are checking the source.", "Did she checked the source?"],
      answer: 0,
      explanation: row1 ? `Correct pattern: ${row1.form}.` : item.explanation,
    },
  ];
  const errorText = item.commonErrors[0] ?? "Does she lives here? → Does she live here?";
  const parts = errorText.split("→").map((text) => text.trim());
  const sentence = parts[0] || "Does she lives here?";
  const correctionSentence = parts[1] || "Does she live here?";
  const wrongWords = sentence.split(/\s+/);
  const rightWords = correctionSentence.split(/\s+/);
  let errorToken = wrongWords[0] ?? "";
  let correction = rightWords[0] ?? correctionSentence;
  for (let index = 0; index < wrongWords.length; index += 1) {
    if (wrongWords[index] !== rightWords[index]) {
      errorToken = wrongWords[index];
      correction = rightWords[index] ?? correctionSentence;
      break;
    }
  }
  return {
    mcqs,
    spotError: { sentence, errorToken, correction, explanation: correctionSentence },
  };
}

function getQuoteCards(item: LiteratureItem): LiteratureQuoteCard[] {
  if (item.quoteCards?.length) return item.quoteCards;
  const oldMan = item.title.toLowerCase().includes("old man");
  return oldMan
    ? [
        { quote: "A man can be destroyed but not defeated.", speaker: "Santiago", theme: "Perseverance & Dignity", note: "Physical loss to the sharks cannot erase Santiago's moral victory." },
        { quote: "You are my brother, marlin, but I must kill you.", speaker: "Santiago", theme: "Man vs. Nature", note: "Shows respect and admiration for the marlin even in struggle." },
      ]
    : [
        { quote: "Fifteen men on the dead man's chest.", speaker: "Captain Billy Bones", theme: "Piracy & Danger", note: "Foreshadows the greed and conflict surrounding Flint's treasure map." },
        { quote: "If you find it, you'll all be rich!", speaker: "Pew (the blind man)", theme: "Greed & Betrayal", note: "Motivates the pirates to search the Admiral Benbow Inn." },
      ];
}

function getLiteratureQuiz(item: LiteratureItem): LiteratureQuizItem[] {
  if (item.quiz?.length) return item.quiz;
  return item.questions.slice(0, 2).map((qa, index) => ({
    q: qa.q,
    options: [qa.a, index === 0 ? "He gave up immediately and returned to port." : "They ignored the warning and left.", "It was purely a coincidence with no deeper meaning."],
    answer: 0,
    explanation: qa.a,
  }));
}

const card = "rounded-2xl border border-[var(--hairline)] bg-[var(--card-bg)] p-5 shadow-sm sm:p-6";
const heading = "font-serif-editorial text-xl font-semibold text-[var(--ink)]";

function Dialogue({ lines }: { lines: { speaker: string; text: string }[] }) {
  return <div className="mt-2 space-y-2">{lines.map((line, index) => <p key={index} className="text-sm leading-6"><strong>{line.speaker}:</strong> {line.text}</p>)}</div>;
}

export default async function MobileStudyPage() {
  const vocab = await loadAllVocabulary();
  return (
    <main className="min-h-screen bg-[var(--page-bg)] px-4 pb-12 pt-5 text-[var(--ink)] sm:px-8">
      <div className="mx-auto max-w-3xl space-y-8">
        <header className={`${card} text-center`}>
          <img src="/b2-logo.png" alt="B2" className="mx-auto mb-3 h-10 w-auto" />
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent-deep)]">Static phone edition</p>
          <h1 className="font-serif-editorial text-3xl font-semibold">The English, Explained</h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-[var(--ink-soft)]">Read the complete study guide on your phone. This version includes the full vocabulary library and all reading content. Quizzes, saved progress, and other interactive tools are available on a computer.</p>
          <p className="mt-2 text-xs text-[var(--ink-faint)]">{vocab.length} vocabulary entries · {grammar.length} grammar topics · {practice.length} practice questions</p>
          <Link href="/" className="mt-5 inline-flex min-h-11 items-center rounded-full border border-[var(--accent-border)] px-4 text-sm font-semibold text-[var(--accent-deep)] no-underline">Back to computer version</Link>
        </header>

        <section className="space-y-4" aria-labelledby="vocabulary-heading">
          <h2 id="vocabulary-heading" className={heading}>Vocabulary ({vocab.length})</h2>
          {vocab.map((item) => <article key={item.id} className={card}>
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent-deep)]">{item.unit}</p>
            <h3 className="mt-2 text-xl font-semibold">{item.word} <span className="text-sm font-normal text-[var(--ink-soft)]">({item.pos})</span></h3>
            <p className="mt-2 leading-6">{item.meaning}</p>
            <p className="mt-2 text-xs text-[var(--ink-faint)]">{item.source}</p>
            {item.keywords.length > 0 && <p className="mt-3 text-sm leading-6"><strong>Related words:</strong> {item.keywords.join(" · ")}</p>}
            <h4 className="mt-4 text-sm font-semibold">B2 dialogue</h4><Dialogue lines={item.b2Dialogue} />
            <h4 className="mt-4 text-sm font-semibold">B1 dialogue</h4><Dialogue lines={item.b1Dialogue} />
          </article>)}
        </section>

        <section className="space-y-4" aria-labelledby="grammar-heading">
          <h2 id="grammar-heading" className={heading}>Grammar ({grammar.length} topics)</h2>
          {grammar.map((item) => {
            const mini = getMiniCheck(item);
            return <article key={item.id} className={card}>
              <h3 className="text-lg font-semibold">{item.title}</h3>
              <p className="mt-1 text-xs text-[var(--ink-faint)]">{item.unit} · {item.source}</p>
              <h4 className="mt-4 text-sm font-semibold">Dialogue</h4><Dialogue lines={item.dialogue} />
              {item.highlights.length > 0 && <p className="mt-3 text-sm leading-6"><strong>Target forms:</strong> {item.highlights.join(" · ")}</p>}
              <h4 className="mt-4 text-sm font-semibold">How it works</h4><p className="mt-2 leading-6">{item.explanation}</p>
              <div className="mt-4 space-y-3">{item.comparison.map((row, index) => <p key={index} className="rounded-xl bg-[var(--page-bg)] p-3 text-sm leading-6"><strong>{row.meaning} — {row.form}:</strong> {row.example}</p>)}</div>
              {item.commonErrors.length > 0 && <><h4 className="mt-4 text-sm font-semibold">Common errors</h4><ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-6">{item.commonErrors.map((error, index) => <li key={index}>{error}</li>)}</ul></>}
              <h4 className="mt-5 text-sm font-semibold">Inline mini-check · answer key</h4>
              <div className="mt-2 space-y-3">{mini.mcqs.slice(0, 2).map((question, index) => <div key={index} className="rounded-xl bg-[var(--page-bg)] p-3 text-sm leading-6"><p><strong>{index + 1}. {question.question}</strong></p><ol className="mt-2 list-[upper-alpha] space-y-1 pl-5">{question.options.map((option, optionIndex) => <li key={optionIndex} className={optionIndex === question.answer ? "font-semibold text-[var(--accent-deep)]" : ""}>{option}{optionIndex === question.answer ? " — answer" : ""}</li>)}</ol><p className="mt-2 text-[var(--ink-soft)]">{question.explanation}</p></div>)}</div>
              <div className="mt-3 rounded-xl bg-[var(--page-bg)] p-3 text-sm leading-6"><strong>Spot the error:</strong> {mini.spotError.sentence}<p className="mt-1"><strong>Correction:</strong> {mini.spotError.errorToken} → {mini.spotError.correction}. {mini.spotError.explanation}</p></div>
            </article>;
          })}
        </section>

        <section className="space-y-4" aria-labelledby="practice-heading">
          <h2 id="practice-heading" className={heading}>Practice questions ({practice.length})</h2>
          {practice.map((item, index) => <article key={item.id} className={card}>
            <p className="text-xs text-[var(--ink-faint)]">{item.unit} · Question {index + 1}</p>
            <h3 className="mt-2 font-semibold leading-6">{item.question}</h3>
            <ol className="mt-3 list-[upper-alpha] space-y-1 pl-5 text-sm leading-6">{item.options.map((option, optionIndex) => <li key={optionIndex} className={optionIndex === item.answer ? "font-semibold text-[var(--accent-deep)]" : ""}>{option}{optionIndex === item.answer ? " — answer" : ""}</li>)}</ol>
            <p className="mt-3 text-sm leading-6 text-[var(--ink-soft)]">{item.explanation}</p>
          </article>)}
        </section>

        <section className="space-y-4" aria-labelledby="writing-heading">
          <h2 id="writing-heading" className={heading}>Writing</h2>
          {writing.map((item) => <article key={item.id} className={card}>
            <h3 className="text-lg font-semibold">{item.title}</h3><p className="mt-1 text-xs text-[var(--ink-faint)]">{item.unit}</p>
            <p className="mt-3 leading-6">{item.summary}</p>
            <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-6">{item.structure.map((step, index) => <li key={index}>{step}</li>)}</ol>
          </article>)}
        </section>

        <section className="space-y-4" aria-labelledby="literature-heading">
          <h2 id="literature-heading" className={heading}>Literature</h2>
          {literature.map((item) => {
            const quoteCards = getQuoteCards(item);
            const quiz = getLiteratureQuiz(item);
            return <article key={item.id} className={card}>
              <h3 className="text-lg font-semibold">{item.title}</h3><p className="mt-1 text-sm text-[var(--ink-soft)]">{item.author} · {item.source}</p>
              <blockquote className="my-4 border-l-2 border-[var(--accent-border)] pl-4 font-serif-editorial italic">“{item.quote}”</blockquote>
              <p className="leading-6">{item.summary}</p>
              <h4 className="mt-5 text-sm font-semibold">Quote cards</h4>
              <div className="mt-2 space-y-3">{quoteCards.map((quote, index) => <div key={index} className="rounded-xl bg-[var(--page-bg)] p-3 text-sm leading-6"><p className="font-serif-editorial italic">“{quote.quote}”</p><p className="mt-1"><strong>{quote.speaker} · {quote.theme}:</strong> {quote.note}</p></div>)}</div>
              <h4 className="mt-5 text-sm font-semibold">Themes</h4>
              <ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-6">{item.themes.map((theme) => <li key={theme.name}><strong>{theme.name}:</strong> {theme.note}</li>)}</ul>
              <h4 className="mt-5 text-sm font-semibold">Quick comprehension quiz · answer key</h4>
              <div className="mt-2 space-y-3">{quiz.map((question, index) => <div key={index} className="rounded-xl bg-[var(--page-bg)] p-3 text-sm leading-6"><p><strong>{index + 1}. {question.q}</strong></p><ol className="mt-2 list-[upper-alpha] space-y-1 pl-5">{question.options.map((option, optionIndex) => <li key={optionIndex} className={optionIndex === question.answer ? "font-semibold text-[var(--accent-deep)]" : ""}>{option}{optionIndex === question.answer ? " — answer" : ""}</li>)}</ol><p className="mt-2 text-[var(--ink-soft)]">{question.explanation}</p></div>)}</div>
              <h4 className="mt-5 text-sm font-semibold">Exam Q&amp;A</h4>
              <div className="mt-2 space-y-3">{item.questions.map((qa, index) => <p key={index} className="text-sm leading-6"><strong>{qa.q}</strong><br />{qa.a}</p>)}</div>
            </article>;
          })}
        </section>
      </div>
    </main>
  );
}
