import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Menu,
  Search,
  X,
} from "lucide-react";
import { topics } from "@/data/topics";
import { quizzes } from "@/data/quizzes";
import SelfCheck from "@/components/SelfCheck";
import TopicContent from "@/components/TopicContent";

const PROGRESS_KEY = "algostudy.progress.v1";
type Topic = (typeof topics)[number];

function getInitialTopicId() {
  if (typeof window === "undefined") return 1;
  const match = window.location.hash.match(/^#topic-(\d+)$/);
  const id = match ? Number(match[1]) : 1;
  return topics.some((topic) => topic.id === id) ? id : 1;
}

function getStoredProgress(): number[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(PROGRESS_KEY) ?? "[]");
    if (!Array.isArray(parsed)) return [];
    const validIds = parsed.filter(
      (id): id is number => Number.isInteger(id) && id >= 1 && id <= topics.length,
    );
    return Array.from(new Set(validIds));
  } catch {
    return [];
  }
}

function SearchBox({
  value,
  onChange,
  id,
}: {
  value: string;
  onChange: (value: string) => void;
  id: string;
}) {
  return (
    <div className="search-box" role="search">
      <Search size={17} aria-hidden="true" />
      <input
        id={id}
        type="search"
        aria-label="Найти тему или понятие"
        placeholder="Найти тему или понятие"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete="off"
      />
      {value && (
        <button
          type="button"
          className="search-clear"
          aria-label="Очистить поиск"
          onClick={() => onChange("")}
        >
          <X size={15} />
        </button>
      )}
    </div>
  );
}

function TopicNavigation({
  filteredTopics,
  selectedId,
  completed,
  onSelect,
}: {
  filteredTopics: readonly Topic[];
  selectedId: number;
  completed: number[];
  onSelect: (id: number) => void;
}) {
  const categories = Array.from(new Set(filteredTopics.map((topic) => topic.category)));

  if (filteredTopics.length === 0) {
    return (
      <p className="no-results">
        Ничего не найдено. Попробуйте другое слово или очистите поиск.
      </p>
    );
  }

  return (
    <nav className="topic-navigation" aria-label="Темы конспекта">
      {categories.map((category) => {
        const categoryTopics = filteredTopics.filter((topic) => topic.category === category);
        return (
          <section className="topic-group" key={category}>
            <div className="topic-group-heading">
              <h2>{category}</h2>
              <span>{String(categoryTopics.length).padStart(2, "0")}</span>
            </div>
            <ul>
              {categoryTopics.map((topic) => {
                const isSelected = topic.id === selectedId;
                const isCompleted = completed.includes(topic.id);
                return (
                  <li key={topic.id}>
                    <button
                      type="button"
                      className={`topic-link${isSelected ? " is-active" : ""}`}
                      aria-current={isSelected ? "page" : undefined}
                      onClick={() => onSelect(topic.id)}
                    >
                      <span className="topic-link-number">
                        {String(topic.id).padStart(2, "0")}
                      </span>
                      <span className="topic-link-title">{topic.title}</span>
                      {isCompleted && <Check size={14} className="topic-link-check" aria-label="Изучено" />}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </nav>
  );
}

export default function Home() {
  const [selectedId, setSelectedId] = useState(getInitialTopicId);
  const [completed, setCompleted] = useState(getStoredProgress);
  const [search, setSearch] = useState("");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(completed));
    } catch {
      // Сайт продолжает работать, даже если браузер запрещает локальное сохранение.
    }
  }, [completed]);

  useEffect(() => {
    window.history.replaceState(null, "", `#topic-${selectedId}`);
  }, [selectedId]);

  const activeTopic = topics.find((topic) => topic.id === selectedId) ?? topics[0];
  const currentIndex = topics.findIndex((topic) => topic.id === activeTopic.id);
  const previousTopic = topics[currentIndex - 1];
  const nextTopic = topics[currentIndex + 1];
  const completedCount = completed.length;
  const progressPercent = Math.round((completedCount / topics.length) * 100);
  const nextUncompleted = topics.find((topic) => !completed.includes(topic.id)) ?? topics[0];

  const filteredTopics = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("ru");
    if (!query) return topics;
    return topics.filter((topic) =>
      `${topic.title} ${topic.category} ${topic.content}`
        .toLocaleLowerCase("ru")
        .includes(query),
    );
  }, [search]);

  const selectTopic = (id: number) => {
    setSelectedId(id);
    setMobileNavOpen(false);
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    window.scrollTo({ top: 0, behavior });
  };

  const toggleCompleted = () => {
    setCompleted((current) =>
      current.includes(activeTopic.id)
        ? current.filter((id) => id !== activeTopic.id)
        : [...current, activeTopic.id].sort((a, b) => a - b),
    );
  };

  const isCompleted = completed.includes(activeTopic.id);
  const quiz = quizzes[activeTopic.id];

  return (
    <div className="study-shell" id="top">
      <aside className="desktop-sidebar">
        <a className="brand" href="#top" aria-label="Алгоритмы, главная">
          <span className="brand-mark">A/</span>
          <span className="brand-copy">
            <strong>алгоритмы</strong>
            <small>10 класс · коллоквиум</small>
          </span>
        </a>

        <div className="sidebar-progress">
          <div className="sidebar-progress-line">
            <span>Твой маршрут</span>
            <strong>{completedCount} / {topics.length}</strong>
          </div>
          <div
            className="progress-track"
            role="progressbar"
            aria-label="Прогресс изучения тем"
            aria-valuemin={0}
            aria-valuemax={topics.length}
            aria-valuenow={completedCount}
          >
            <span style={{ width: `${progressPercent}%` }} />
          </div>
          <p>{progressPercent}% пройдено — сохранено на этом устройстве</p>
        </div>

        <SearchBox value={search} onChange={setSearch} id="desktop-topic-search" />
        <TopicNavigation
          filteredTopics={filteredTopics}
          selectedId={activeTopic.id}
          completed={completed}
          onSelect={selectTopic}
        />

        <div className="sidebar-note">
          <span className="sidebar-note-rule" />
          <p>Не зубри формулы. Сначала пойми, почему они работают.</p>
        </div>
      </aside>

      <div className="study-main">
        <header className="mobile-header">
          <a className="brand" href="#top" aria-label="Алгоритмы, главная">
            <span className="brand-mark">A/</span>
            <span className="brand-copy">
              <strong>алгоритмы</strong>
              <small>10 класс</small>
            </span>
          </a>
          <button
            type="button"
            className="mobile-menu-button"
            aria-expanded={mobileNavOpen}
            aria-controls="mobile-topic-panel"
            onClick={() => setMobileNavOpen((open) => !open)}
          >
            {mobileNavOpen ? <X size={18} /> : <Menu size={18} />}
            {mobileNavOpen ? "Скрыть темы" : "Темы курса"}
          </button>
        </header>

        {mobileNavOpen && (
          <div className="mobile-topic-panel" id="mobile-topic-panel">
            <SearchBox value={search} onChange={setSearch} id="mobile-topic-search" />
            <TopicNavigation
              filteredTopics={filteredTopics}
              selectedId={activeTopic.id}
              completed={completed}
              onSelect={selectTopic}
            />
          </div>
        )}

        <main className="main-column">
          <section className="hero-panel" aria-labelledby="hero-title">
            <div className="hero-copy">
              <div className="eyebrow"><span /> КОЛЛОКВИУМ · ПЕРВОЕ ПОЛУГОДИЕ</div>
              <h1 id="hero-title">Алгоритмы,<br /><em>которые становятся понятными.</em></h1>
              <p>
                21 тема из конспекта — в одном спокойном маршруте. Читай объяснения,
                разбирай примеры на C++ и отмечай то, что уже освоил.
              </p>
              <button type="button" className="continue-button" onClick={() => selectTopic(nextUncompleted.id)}>
                {completedCount === topics.length ? "Повторить сначала" : "Продолжить повторение"}
                <ArrowRight size={17} />
              </button>
            </div>
            <div className="hero-visual" aria-label="Прогресс по маршруту">
              <div className="hero-visual-top">
                <span>МАРШРУТ</span>
                <span>{String(completedCount).padStart(2, "0")} / 21</span>
              </div>
              <svg className="growth-chart" viewBox="0 0 300 138" role="img" aria-label="Схематичный график роста сложности алгоритмов">
                <path className="chart-grid" d="M8 20H292 M8 60H292 M8 100H292 M8 130H292" />
                <path className="chart-line-soft" d="M12 116 C65 112 90 107 126 96 S181 70 207 52 S252 23 288 12" />
                <path className="chart-line" d="M12 116 C65 112 90 107 126 96 S181 70 207 52 S252 23 288 12" />
                <circle cx="126" cy="96" r="4" />
                <circle cx="207" cy="52" r="4" />
                <circle cx="288" cy="12" r="4" />
                <text x="10" y="135">O(1)</text>
                <text x="231" y="135">O(n²)</text>
              </svg>
              <div className="hero-visual-bottom">
                <span>от идеи</span><span className="visual-dash" /><span>до алгоритма</span>
              </div>
            </div>
          </section>

          <div className="section-strip">
            <div>
              <span className="section-strip-kicker">СЕЙЧАС ЧИТАЕШЬ</span>
              <span className="section-strip-label">{activeTopic.category}</span>
            </div>
            <span className="reading-counter">ТЕМА {String(activeTopic.id).padStart(2, "0")} <i>/</i> 21</span>
          </div>

          <article className="lesson" id={`topic-${activeTopic.id}`}>
            <header className="lesson-heading">
              <div className="lesson-number" aria-hidden="true">{String(activeTopic.id).padStart(2, "0")}</div>
              <div className="lesson-title-wrap">
                <span className="lesson-kicker">ТЕМА {String(activeTopic.id).padStart(2, "0")}</span>
                <h2>{activeTopic.title}</h2>
              </div>
              <button
                type="button"
                className={`mark-button${isCompleted ? " is-done" : ""}`}
                onClick={toggleCompleted}
                aria-pressed={isCompleted}
              >
                {isCompleted ? <CheckCircle2 size={17} /> : <span className="empty-check" />}
                {isCompleted ? "Изучено" : "Отметить изученным"}
              </button>
            </header>

            <div className="lesson-body">
              <TopicContent content={activeTopic.content} />
            </div>
          </article>

          <SelfCheck key={activeTopic.id} quiz={quiz} topicNumber={activeTopic.id} />

          <nav className="lesson-pagination" aria-label="Переход между темами">
            {previousTopic ? (
              <button type="button" className="page-turn previous" onClick={() => selectTopic(previousTopic.id)}>
                <ChevronLeft size={17} />
                <span><small>ПРЕДЫДУЩАЯ</small>{previousTopic.title}</span>
              </button>
            ) : <span />}
            {nextTopic ? (
              <button type="button" className="page-turn next" onClick={() => selectTopic(nextTopic.id)}>
                <span><small>СЛЕДУЮЩАЯ</small>{nextTopic.title}</span>
                <ChevronRight size={17} />
              </button>
            ) : (
              <button type="button" className="page-turn next" onClick={() => selectTopic(topics[0].id)}>
                <span><small>МАРШРУТ ЗАВЕРШЁН</small>Вернуться к началу</span>
                <ArrowRight size={17} />
              </button>
            )}
          </nav>

          <footer className="site-footer">
            <span>КОНСПЕКТ К КОЛЛОКВИУМУ · 10 КЛАСС</span>
            <span>Учись в своём темпе</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
