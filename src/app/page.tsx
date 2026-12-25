import vocabData from "../../data/vocab.json";
import grammarData from "../../data/grammar.json";
import practiceData from "../../data/practice.json";
import writingData from "../../data/writing.json";
import literatureData from "../../data/literature.json";
import { StudyHub } from "@/components/StudyHub";
import { ErrorBoundary } from "@/components/ErrorBoundary";

export default function HomePage() {
  return (
    <ErrorBoundary>
      <StudyHub
        vocab={vocabData}
        grammar={grammarData}
        practice={practiceData}
        writing={writingData}
        literature={literatureData}
      />
    </ErrorBoundary>
  );
}
