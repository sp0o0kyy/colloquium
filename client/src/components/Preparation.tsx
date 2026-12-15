import { useState } from "react";
import { Dices, RefreshCw } from "lucide-react";
import { generateExamTicket, type ExamTicket } from "@/data/examTicket";

export default function Preparation() {
  const [ticket, setTicket] = useState<ExamTicket | null>(null);

  const generateTicket = () => {
    setTicket(generateExamTicket());
  };

  return (
    <section className="preparation-panel" aria-labelledby="preparation-title">
      <div className="preparation-intro">
        <div className="preparation-copy">
          <span className="preparation-kicker">ТРЕНИРОВКА К КОЛЛОКВИУМУ</span>
          <h2 id="preparation-title">Подготовка по билетам</h2>
          <p>
            В билете два номера из разных разделов. В каждом номере — два пункта из
            официального списка вопросов.
          </p>
        </div>
        <button
          type="button"
          className="ticket-generate-button"
          onClick={generateTicket}
        >
          {ticket ? <RefreshCw size={16} aria-hidden="true" /> : <Dices size={17} aria-hidden="true" />}
          {ticket ? "Сгенерировать другой билет" : "Сгенерировать билет"}
        </button>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {ticket ? "Сформирован новый билет." : ""}
      </p>

      {ticket ? (
        <section className="ticket-result" aria-labelledby="ticket-result-title">
          <div className="ticket-result-heading">
            <div>
              <span className="ticket-result-kicker">ТВОЙ СЛУЧАЙНЫЙ ВАРИАНТ</span>
              <h3 id="ticket-result-title">Билет</h3>
            </div>
            <span className="ticket-result-count">2 номера · 4 пункта</span>
          </div>

          <div className="ticket-questions">
            {ticket.questions.map((question, index) => (
              <article className="ticket-question" key={question.category}>
                <div className="ticket-question-index" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </div>
                <div className="ticket-question-content">
                  <span className="ticket-category">{question.category}</span>
                  <h4>Номер {index + 1}</h4>
                  <ol>
                    {question.subtopics.map((subtopic) => (
                      <li key={subtopic}>{subtopic}</li>
                    ))}
                  </ol>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : (
        <div className="ticket-empty-state">
          <span className="ticket-empty-icon" aria-hidden="true"><Dices size={19} /></span>
          <p>Нажми «Сгенерировать билет», чтобы получить случайный вариант для тренировки.</p>
        </div>
      )}
    </section>
  );
}
