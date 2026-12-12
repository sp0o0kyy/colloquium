import { useState } from "react";
import { Check, RotateCcw, X } from "lucide-react";
import type { Quiz } from "@/data/quizzes";

const OPTION_LABELS = ["А", "Б", "В"];

export default function SelfCheck({
  quiz,
  topicNumber,
}: {
  quiz: Quiz;
  topicNumber: number;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const answeredCorrectly = selected === quiz.answer;

  return (
    <section className="self-check" aria-labelledby={`quiz-title-${topicNumber}`}>
      <div className="quiz-heading">
        <span className="quiz-icon"><Check size={15} /></span>
        <div>
          <span className="quiz-kicker">ЗАКРЕПИ ИДЕЮ</span>
          <h2 id={`quiz-title-${topicNumber}`}>Проверь себя</h2>
        </div>
        <span className="quiz-question-count">1 вопрос</span>
      </div>

      <p className="quiz-question">{quiz.question}</p>
      <div className="quiz-options" role="group" aria-label="Варианты ответа">
        {quiz.options.map((option, index) => {
          const isSelected = selected === index;
          const isCorrect = selected !== null && index === quiz.answer;
          const isWrongSelection = isSelected && index !== quiz.answer;
          return (
            <button
              type="button"
              key={option}
              className={`quiz-option${isSelected ? " is-selected" : ""}${isCorrect ? " is-correct" : ""}${isWrongSelection ? " is-wrong" : ""}`}
              onClick={() => setSelected(index)}
              aria-pressed={isSelected}
            >
              <span className="option-letter">{OPTION_LABELS[index]}</span>
              <span className="option-text">{option}</span>
              {isCorrect && <Check size={17} className="option-result-icon" aria-label="Правильный ответ" />}
              {isWrongSelection && <X size={17} className="option-result-icon" aria-label="Неверный ответ" />}
            </button>
          );
        })}
      </div>

      {selected !== null && (
        <div className={`quiz-feedback${answeredCorrectly ? " is-success" : " is-retry"}`} role="status">
          <div className="feedback-title">
            {answeredCorrectly ? "Верно — хорошая работа." : "Не совсем. Вот ключевая мысль:"}
          </div>
          <p>{quiz.explanation}</p>
          {!answeredCorrectly && (
            <p className="correct-answer">Правильный ответ: {quiz.options[quiz.answer]}</p>
          )}
          <button type="button" className="retry-button" onClick={() => setSelected(null)}>
            <RotateCcw size={14} /> Попробовать ещё раз
          </button>
        </div>
      )}
    </section>
  );
}
