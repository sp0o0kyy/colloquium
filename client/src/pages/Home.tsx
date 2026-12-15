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
import Preparation from "@/components/Preparation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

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
  const [activeView, setActiveView] = useState<"topics" | "preparation">("topics");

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
    setActiveView("topics");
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
            <div
              className="hero-visual"
              role="img"
              aria-label={`На маршруте изучено ${completedCount} из ${topics.length} тем`}
            >
              <div className="hero-visual-top">
                <span>ТВОЙ МАРШРУТ</span>
                <span>{String(completedCount).padStart(2, "0")} / {topics.length}</span>
              </div>
              <div className="journey-scene" aria-hidden="true">
                <svg className="journey-road" viewBox="0 0 340 120" preserveAspectRatio="none">
                  <path className="journey-path-underlay" d="M25 82 H315" />
                  <path className="journey-path" d="M25 82 H315" />
                  <path className="journey-flag-pole" d="M25 82 V52 M315 82 V52" />
                  <path className="journey-flag journey-flag-start" d="M25 52 L39 57 L25 63 Z" />
                  <path className="journey-flag journey-flag-end" d="M315 52 L329 57 L315 63 Z" />
                  {topics.map((topic, index) => {
                    const x = 25 + (index / (topics.length - 1)) * 290;
                    const isDone = completed.includes(topic.id);
                    return (
                      <circle
                        key={topic.id}
                        className={`journey-stop${isDone ? " is-done" : ""}`}
                        cx={x}
                        cy="82"
                        r="2.5"
                      />
                    );
                  })}
                </svg>
                <div
                  className="journey-traveler"
                  style={{ left: `${7.35 + (completedCount / topics.length) * 85.3}%` }}
                >
                  <svg className="traveler-svg" viewBox="0 0 34 46">
                    <g className="traveler-figure">
                      <circle className="traveler-head" cx="17" cy="6.5" r="5" />
                      <path d="M17 13 L17 27 M17 17 L8 23 M17 17 L25 22 M17 27 L10 40 M17 27 L25 39" />
                      <path className="traveler-backpack" d="M21 14 Q27 14 27 20 L25 25" />
                      <path d="M7 23 L5 25 M24 39 L28 40 M10 40 L7 41" />
                    </g>
                  </svg>
                </div>
              </div>
              <div className="hero-visual-bottom">
                <span>СТАРТ</span><span className="visual-dash" /><span>ФИНИШ</span>
              </div>
            </div>
          </section>

          <Tabs
            value={activeView}
            onValueChange={(value) => {
              if (value === "topics" || value === "preparation") {
                setActiveView(value);
              }
            }}
            className="study-mode-tabs"
          >
            <TabsList className="study-mode-list" aria-label="Режим подготовки">
              <TabsTrigger value="topics" className="study-mode-trigger">Конспект</TabsTrigger>
              <TabsTrigger value="preparation" className="study-mode-trigger">Подготовка</TabsTrigger>
            </TabsList>

            <TabsContent value="topics" className="study-mode-content">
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

            </TabsContent>
            <TabsContent value="preparation" className="study-mode-content">
              <Preparation />
            </TabsContent>
          </Tabs>

          <footer className="site-footer">
            <span>КОНСПЕКТ К КОЛЛОКВИУМУ · 10 КЛАСС</span>
            <span>Учись в своём темпе</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
