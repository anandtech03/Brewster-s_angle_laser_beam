import pretestJson from '../../experiment/pretest.json';
import posttestJson from '../../experiment/posttest.json';
import { QuizQuestion } from './educationalContent';

interface RawJsonQuestion {
  question: string;
  answers: Record<string, string>;
  explanations: Record<string, string>;
  correctAnswer: string;
  difficulty?: string;
}

const KEYS = ['a', 'b', 'c', 'd'] as const;

function mapJsonBank(rawList: RawJsonQuestion[]): QuizQuestion[] {
  return rawList.map((item, idx) => {
    const correctIndex = Math.max(0, KEYS.indexOf(item.correctAnswer as (typeof KEYS)[number]));
    const correctKey = KEYS[correctIndex];
    const explanation = item.explanations?.[correctKey] ?? '';
    return {
      id: idx + 1,
      question: item.question,
      options: KEYS.map((k) => item.answers[k] ?? ''),
      correctIndex,
      explanation: explanation.replace(/^Correct!\s*/i, ''),
    };
  });
}

export const PRETEST_BANK: QuizQuestion[] = mapJsonBank(
  pretestJson.questions as RawJsonQuestion[]
);

export const POSTTEST_BANK: QuizQuestion[] = mapJsonBank(
  posttestJson.questions as RawJsonQuestion[]
);

/**
 * Selects `count` unique random questions from `bank` via Fisher-Yates shuffle.
 */
export function pickRandomQuestions(bank: QuizQuestion[], count = 12): QuizQuestion[] {
  const copy = [...bank];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, Math.min(count, copy.length));
}
