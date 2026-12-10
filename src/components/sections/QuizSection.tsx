import React from 'react';
import { ArrowRight, CheckCircle2, RefreshCw, RotateCcw, XCircle } from 'lucide-react';
import { QuizQuestion } from '../../data/educationalContent';
import { useLab } from '../../context/LabContext';
import { SectionId } from '../../types/lab';

interface QuizSectionProps {
  title: string;
  subtitle: string;
  questions: QuizQuestion[];
  totalBankSize?: number;
  answers: Record<number, number>;
  onSelectAnswer: (qId: number, optIdx: number) => void;
  submitted: boolean;
  onSubmit: (val: boolean) => void;
  onNewRandomSet?: () => void;
  nextSection?: { id: SectionId; label: string };
}

export const QuizSection: React.FC<QuizSectionProps> = ({
  title,
  subtitle,
  questions,
  totalBankSize = questions.length,
  answers,
  onSelectAnswer,
  submitted,
  onSubmit,
  onNewRandomSet,
  nextSection,
}) => {
  const { setActiveSection } = useLab();

  const answeredCount = questions.filter((q) => answers[q.id] !== undefined && answers[q.id] >= 0).length;
  const score = questions.reduce(
    (acc, q) => (answers[q.id] === q.correctIndex ? acc + 1 : acc),
    0
  );

  const handleReset = () => {
    if (onNewRandomSet) {
      onNewRandomSet();
    } else {
      questions.forEach((q) => onSelectAnswer(q.id, -1));
      onSubmit(false);
    }
  };

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 underline underline-offset-4 mb-1 font-sans">
            {title}
          </h2>
          <p className="text-sm text-slate-600">{subtitle}</p>
          <p className="text-xs text-[#1f6ba6] mt-1 font-medium">
            Showing {questions.length} randomly selected questions from {totalBankSize}-question bank (changes on every refresh)
          </p>
        </div>

        <div className="flex items-center gap-2">
          {!submitted ? (
            <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 font-mono-tech">
              Answered {answeredCount} / {questions.length}
            </span>
          ) : (
            <span className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-1.5 text-sm font-bold text-[#1e40af]">
              Score: {score} / {questions.length} ({Math.round((score / questions.length) * 100)}%)
            </span>
          )}

          {onNewRandomSet && (
            <button
              type="button"
              onClick={onNewRandomSet}
              className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white hover:bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 cursor-pointer"
              title="Load 12 different random questions"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#1976d2]" /> New Set
            </button>
          )}
        </div>
      </div>

      <div className="space-y-4">
        {questions.map((q, qIdx) => {
          const userPick = answers[q.id];
          const isCorrect = userPick === q.correctIndex;

          return (
            <div
              key={q.id}
              className="rounded-lg border border-slate-200 bg-white p-4 shadow-2xs space-y-3"
            >
              <div className="font-semibold text-sm text-slate-900 leading-snug">
                <span className="text-[#1976d2] mr-1.5">Q{qIdx + 1}.</span>
                {q.question}
              </div>

              <div className="grid grid-cols-1 gap-2">
                {q.options.map((opt, optIdx) => {
                  const selected = userPick === optIdx;
                  let optStyle =
                    'border-slate-200 bg-slate-50/70 hover:bg-blue-50/50 text-slate-800';

                  if (submitted) {
                    if (optIdx === q.correctIndex) {
                      optStyle = 'border-emerald-400 bg-emerald-50 text-emerald-950 font-medium';
                    } else if (selected && optIdx !== q.correctIndex) {
                      optStyle = 'border-red-300 bg-red-50 text-red-900';
                    }
                  } else if (selected) {
                    optStyle =
                      'border-orange-500 bg-orange-50 text-orange-950 font-medium ring-1 ring-orange-400';
                  }

                  return (
                    <label
                      key={optIdx}
                      className={`flex items-start gap-2.5 rounded-md border px-3 py-2.5 text-xs cursor-pointer transition ${optStyle}`}
                    >
                      <input
                        type="radio"
                        name={`${title}-q-${q.id}`}
                        checked={selected}
                        disabled={submitted}
                        onChange={() => onSelectAnswer(q.id, optIdx)}
                        className="mt-0.5 accent-orange-600 cursor-pointer"
                      />
                      <span className="flex-1 leading-relaxed">{opt}</span>
                      {submitted && optIdx === q.correctIndex && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      )}
                      {submitted && selected && optIdx !== q.correctIndex && (
                        <XCircle className="w-4 h-4 text-red-600 shrink-0" />
                      )}
                    </label>
                  );
                })}
              </div>

              {submitted && (
                <div
                  className={`rounded-md px-3 py-2 text-xs leading-relaxed ${
                    isCorrect
                      ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                      : 'bg-amber-50 border border-amber-200 text-amber-950'
                  }`}
                >
                  <strong>{isCorrect ? 'Correct: ' : 'Explanation: '}</strong>
                  {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-3">
          {!submitted ? (
            <button
              type="button"
              onClick={() => onSubmit(true)}
              disabled={answeredCount === 0}
              className="rounded-md bg-[#1976d2] hover:bg-[#1565c0] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition disabled:opacity-45 cursor-pointer"
            >
              Submit Answers
            </button>
          ) : (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700 transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Retake with 12 New Questions
            </button>
          )}
        </div>

        {nextSection && (
          <button
            type="button"
            onClick={() => setActiveSection(nextSection.id)}
            className="inline-flex items-center gap-1.5 rounded-md bg-orange-600 hover:bg-orange-700 px-4 py-2 text-xs font-semibold text-white transition cursor-pointer"
          >
            Continue to {nextSection.label} <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};
