'use client';

import { useState } from 'react';

type Question = {
  question: string;
  options: string[];
  answer: number;
  explanation: string;
};

type HarryPotterQuestProps = {
  title: string;
  subtitle: string;
  questions: Question[];
  correct: string;
  tryAgain: string;
  result: (score: number, total: number) => string;
};

export default function HarryPotterQuest({
  title,
  subtitle,
  questions,
  correct,
  tryAgain,
  result,
}: HarryPotterQuestProps) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const completed = Object.keys(answers).length === questions.length;
  const score = questions.reduce(
    (total, question, index) => total + Number(answers[index] === question.answer),
    0,
  );

  return (
    <section id="interactive-quest" className="rounded-2xl bg-black p-6 text-white shadow-[8px_8px_0_0_#C1FF00] sm:p-8">
      <div className="flex items-start gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#C1FF00] text-2xl" aria-hidden="true">⚡</span>
        <div>
          <h2 className="text-2xl font-black tracking-tight">{title}</h2>
          <p className="mt-1 text-sm font-medium text-white/70">{subtitle}</p>
        </div>
      </div>

      <div className="mt-7 space-y-5">
        {questions.map((question, questionIndex) => {
          const selected = answers[questionIndex];
          const isAnswered = selected !== undefined;

          return (
            <fieldset key={question.question} className="rounded-xl border border-white/20 bg-white/5 p-4">
              <legend className="px-1 text-sm font-black">
                {questionIndex + 1}. {question.question}
              </legend>
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                {question.options.map((option, optionIndex) => {
                  const isCorrect = optionIndex === question.answer;
                  const isSelected = selected === optionIndex;
                  const stateClass = isAnswered
                    ? isCorrect
                      ? 'border-[#C1FF00] bg-[#C1FF00] text-black'
                      : isSelected
                        ? 'border-red-400 bg-red-500/20 text-white'
                        : 'border-white/20 bg-white/5 text-white/60'
                    : 'border-white/30 bg-white/5 text-white hover:border-[#C1FF00] hover:bg-white/10';

                  return (
                    <button
                      key={option}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => setAnswers((current) => ({ ...current, [questionIndex]: optionIndex }))}
                      className={`rounded-lg border px-3 py-2 text-left text-sm font-bold transition-colors disabled:cursor-default ${stateClass}`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
              {isAnswered && (
                <p className="mt-3 text-sm font-medium text-white/80">
                  {selected === question.answer ? `${correct} ` : ''}{question.explanation}
                </p>
              )}
            </fieldset>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-5" aria-live="polite">
        <p className="font-black">{completed ? result(score, questions.length) : `${Object.keys(answers).length}/${questions.length}`}</p>
        <button
          type="button"
          onClick={() => setAnswers({})}
          className="rounded-full border border-white/40 px-4 py-2 text-xs font-black uppercase tracking-wide hover:bg-white hover:text-black"
        >
          {tryAgain}
        </button>
      </div>
    </section>
  );
}
