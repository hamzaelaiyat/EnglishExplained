import Link from "next/link";
import vocabData from "../../../data/vocab.json";
import grammarData from "../../../data/grammar.json";
import practiceData from "../../../data/practice.json";
import writingData from "../../../data/writing.json";
import literatureData from "../../../data/literature.json";
import type {
  GrammarItem,
  LiteratureItem,
  PracticeItem,
  VocabItem,
  WritingItem,
} from "@/lib/types";

const vocab = vocabData as VocabItem[];
const grammar = grammarData as GrammarItem[];
const practice = practiceData as PracticeItem[];
const writing = writingData as WritingItem[];
const literature = literatureData as LiteratureItem[];

const card = "rounded-2xl border border-[var(--hairline)] bg-[var(--card-bg)] p-5 shadow-sm sm:p-6";
const heading = "font-serif-editorial text-xl font-semibold text-[var(--ink)]";

export default function MobileStudyPage() {
  return (
    <main className="min-h-screen bg-[var(--page-bg)] px-4 pb-12 pt-5 text-[var(--ink)] sm:px-8">
      <div className="mx-auto max-w-3xl space-y-8">
        <header className={`${card} text-center`}>
          <img src="/b2-logo.png" alt="B2" className="mx-auto mb-3 h-10 w-auto" />
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent-deep)]">
            Static phone edition
          </p>
          <h1 className="font-serif-editorial text-3xl font-semibold">The English, Explained</h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-[var(--ink-soft)]">
            Read the study guide on your phone. This version is for reading only; quizzes,
            saved progress, and other interactive tools are available on a computer.
          </p>
          <Link href="/" className="mt-5 inline-flex min-h-11 items-center rounded-full border border-[var(--accent-border)] px-4 text-sm font-semibold text-[var(--accent-deep)] no-underline">
            Back to computer version
          </Link>
        </header>

        <section className="space-y-4" aria-labelledby="vocabulary-heading">
          <h2 id="vocabulary-heading" className={heading}>Vocabulary</h2>
          {vocab.map((item) => (
            <article key={item.id} className={card}>
              <h3 className="text-lg font-semibold">{item.word} <span className="text-sm font-normal text-[var(--ink-soft)]">({item.pos})</span></h3>
              <p className="mt-2 leading-6">{item.meaning}</p>
              <p className="mt-2 text-xs text-[var(--ink-faint)]">{item.unit} · {item.source}</p>
              <h4 className="mt-4 text-sm font-semibold">Example dialogue</h4>
              <div className="mt-2 space-y-2">
                {item.b2Dialogue.map((line, index) => <p key={index} className="text-sm leading-6"><strong>{line.speaker}:</strong> {line.text}</p>)}
              </div>
            </article>
          ))}
        </section>

        <section className="space-y-4" aria-labelledby="grammar-heading">
          <h2 id="grammar-heading" className={heading}>Grammar</h2>
          {grammar.map((item) => (
            <article key={item.id} className={card}>
              <h3 className="text-lg font-semibold">{item.title}</h3>
              <p className="mt-1 text-xs text-[var(--ink-faint)]">{item.unit} · {item.source}</p>
              <p className="mt-4 leading-6">{item.explanation}</p>
              <div className="mt-4 space-y-3">
                {item.comparison.map((row, index) => <p key={index} className="rounded-xl bg-[var(--page-bg)] p-3 text-sm leading-6"><strong>{row.meaning} — {row.form}:</strong> {row.example}</p>)}
              </div>
              {item.commonErrors.length > 0 && <><h4 className="mt-4 text-sm font-semibold">Common errors</h4><ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-6">{item.commonErrors.map((error, index) => <li key={index}>{error}</li>)}</ul></>}
            </article>
          ))}
        </section>

        <section className="space-y-4" aria-labelledby="practice-heading">
          <h2 id="practice-heading" className={heading}>Practice questions and answers</h2>
          {practice.map((item) => (
            <article key={item.id} className={card}>
              <p className="text-xs text-[var(--ink-faint)]">{item.unit}</p>
              <h3 className="mt-2 font-semibold leading-6">{item.question}</h3>
              <ol className="mt-3 list-[upper-alpha] space-y-1 pl-5 text-sm leading-6">{item.options.map((option, index) => <li key={index} className={index === item.answer ? "font-semibold text-[var(--accent-deep)]" : ""}>{option}{index === item.answer ? " — answer" : ""}</li>)}</ol>
              <p className="mt-3 text-sm leading-6 text-[var(--ink-soft)]">{item.explanation}</p>
            </article>
          ))}
        </section>

        <section className="space-y-4" aria-labelledby="writing-heading">
          <h2 id="writing-heading" className={heading}>Writing</h2>
          {writing.map((item) => (
            <article key={item.id} className={card}>
              <h3 className="text-lg font-semibold">{item.title}</h3>
              <p className="mt-1 text-xs text-[var(--ink-faint)]">{item.unit}</p>
              <p className="mt-3 leading-6">{item.summary}</p>
              <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-6">{item.structure.map((step, index) => <li key={index}>{step}</li>)}</ol>
            </article>
          ))}
        </section>

        <section className="space-y-4" aria-labelledby="literature-heading">
          <h2 id="literature-heading" className={heading}>Literature</h2>
          {literature.map((item) => (
            <article key={item.id} className={card}>
              <h3 className="text-lg font-semibold">{item.title}</h3>
              <p className="mt-1 text-sm text-[var(--ink-soft)]">{item.author} · {item.source}</p>
              <blockquote className="my-4 border-l-2 border-[var(--accent-border)] pl-4 font-serif-editorial italic">“{item.quote}”</blockquote>
              <p className="leading-6">{item.summary}</p>
              <h4 className="mt-4 text-sm font-semibold">Themes</h4>
              <ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-6">{item.themes.map((theme) => <li key={theme.name}><strong>{theme.name}:</strong> {theme.note}</li>)}</ul>
              {item.questions.length > 0 && <><h4 className="mt-4 text-sm font-semibold">Revision questions</h4><div className="mt-2 space-y-3">{item.questions.map((qa, index) => <p key={index} className="text-sm leading-6"><strong>{qa.q}</strong><br />{qa.a}</p>)}</div></>}
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}
