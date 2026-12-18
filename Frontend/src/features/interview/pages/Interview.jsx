import { useState, useEffect } from "react";
import { useParams, Link } from "react-router";
import { useInterview } from "../hooks/useInterview.js";
import Navbar from "../../../components/common/Navbar";
import Loader from "../../../components/common/Loader";
import {
  DownloadIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  CopyIcon,
  CheckIcon,
  SearchIcon,
} from "../../../components/common/Icons";
import "../style/interview.scss";

const NAV_ITEMS = [
  { id: "technical", label: "Technical" },
  { id: "behavioral", label: "Behavioral" },
  { id: "roadmap", label: "Prep Roadmap" },
];

// ── Question Card ─────────────────────────────────────────────────────────────
const QuestionCard = ({ item, index, isForceOpen }) => {
  const [userToggled, setUserToggled] = useState(null);
  const [copied, setCopied] = useState(false);

  const open = isForceOpen !== null ? isForceOpen : (userToggled ?? false);

  const handleCopy = (e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(
      `Question: ${item.question}\n\nModel Answer:\n${item.answer}`,
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`q-card ${open ? "q-card--expanded" : ""}`}>
      <button
        type="button"
        className="q-card__header"
        onClick={() => setUserToggled(!open)}
        aria-expanded={open}
      >
        <div className="q-card__title-group">
          <span className="q-badge">Q{String(index + 1).padStart(2, "0")}</span>
          <span className="q-text">{item.question}</span>
        </div>
        <span className={`q-card__chevron ${open ? "q-card__chevron--open" : ""}`}>
          <ChevronDownIcon size={15} />
        </span>
      </button>

      {open && (
        <div className="q-card__body">
          {item.intention && (
            <div className="q-card__section">
              <span className="section-label">Evaluation Objective</span>
              <div className="section-content-box">{item.intention}</div>
            </div>
          )}

          {item.answer && (
            <div className="q-card__section">
              <div className="section-header-line">
                <span className="section-label">Model Answer</span>
                <button
                  type="button"
                  className={`copy-btn ${copied ? "copy-btn--copied" : ""}`}
                  onClick={handleCopy}
                >
                  {copied ? <CheckIcon size={12} /> : <CopyIcon size={12} />}
                  <span>{copied ? "Copied" : "Copy"}</span>
                </button>
              </div>
              <div className="section-content-box">{item.answer}</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ── Radial Match Score Gauge ──────────────────────────────────────────────────
const RadialScoreGauge = ({ score }) => {
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const safeScore = Math.max(0, Math.min(100, score || 0));
  const strokeDashoffset = circumference - (safeScore / 100) * circumference;

  let strokeColor = "#10b981";
  let tier = "high";
  let label = "Strong alignment";
  let note = "Profile aligns well with core role requirements.";

  if (safeScore < 60) {
    strokeColor = "#ef4444";
    tier = "low";
    label = "Needs preparation";
    note = "Key skill gaps detected. Prioritize the roadmap below.";
  } else if (safeScore < 80) {
    strokeColor = "#f59e0b";
    tier = "mid";
    label = "Moderate alignment";
    note = "Solid baseline. Focus on the targeted technical areas.";
  }

  return (
    <div className="match-gauge">
      <div className="match-gauge__circle-wrapper">
        <svg width="112" height="112" viewBox="0 0 112 112">
          <circle
            cx="56"
            cy="56"
            r={radius}
            stroke="rgba(255, 255, 255, 0.08)"
            strokeWidth="6"
            fill="none"
          />
          <circle
            cx="56"
            cy="56"
            r={radius}
            stroke={strokeColor}
            strokeWidth="6"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{ transition: "stroke-dashoffset 0.6s ease" }}
          />
        </svg>
        <div className="match-gauge__score-content">
          <span className="score-number">{safeScore}</span>
          <span className="score-pct">/ 100</span>
        </div>
      </div>

      <div className="match-gauge__assessment">
        <span className={`assessment-status assessment-status--${tier}`}>
          <span className="status-dot" aria-hidden="true" />
          {label}
        </span>
        <p className="assessment-note">{note}</p>
      </div>
    </div>
  );
};

// ── Roadmap Day Card ──────────────────────────────────────────────────────────
const RoadMapDay = ({ day, completedTasks, onToggleTask }) => {
  return (
    <div className="roadmap-card">
      <div className="roadmap-card__header">
        <span className="day-pill">DAY {String(day.day).padStart(2, "0")}</span>
        <h3>{day.focus}</h3>
      </div>
      <div className="roadmap-card__tasks">
        {day.tasks.map((task, idx) => {
          const taskId = `${day.day}_${idx}`;
          const isDone = !!completedTasks[taskId];

          return (
            <button
              type="button"
              key={idx}
              className={`task-item ${isDone ? "task-item--completed" : ""}`}
              onClick={() => onToggleTask(taskId)}
              aria-pressed={isDone}
            >
              <span className="task-checkbox" aria-hidden="true">
                {isDone && <CheckIcon size={11} />}
              </span>
              <span className="task-label">{task}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

// ── Main Interview Workspace ──────────────────────────────────────────────────
const Interview = () => {
  const [activeNav, setActiveNav] = useState("technical");
  const [searchQuery, setSearchQuery] = useState("");
  const [isForceOpen, setIsForceOpen] = useState(null);
  const [isDownloadingResume, setIsDownloadingResume] = useState(false);

  const { report, getReportById, loading, getResumePdf } = useInterview();
  const { interviewId } = useParams();

  const [completedTasks, setCompletedTasks] = useState(() => {
    if (typeof window === "undefined") return {};
    try {
      const saved = localStorage.getItem(`skillens_tasks_${interviewId}`);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    if (interviewId) {
      getReportById(interviewId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [interviewId]);

  const handleToggleTask = (taskId) => {
    const updated = {
      ...completedTasks,
      [taskId]: !completedTasks[taskId],
    };
    setCompletedTasks(updated);
    try {
      localStorage.setItem(`skillens_tasks_${interviewId}`, JSON.stringify(updated));
    } catch (e) {
      console.error("Failed to save task progress:", e);
    }
  };

  const handleDownloadResume = async () => {
    setIsDownloadingResume(true);
    try {
      await getResumePdf(interviewId);
    } catch (err) {
      console.error("Failed to download resume:", err);
    } finally {
      setIsDownloadingResume(false);
    }
  };

  if (loading || !report) {
    return (
      <div className="interview-page">
        <Navbar />
        <Loader
          title="Loading interview plan"
          subtitle="Retrieving questions, skill gaps, and preparation schedule."
        />
      </div>
    );
  }

  const filterQuestions = (questions = []) => {
    if (!searchQuery.trim()) return questions;
    const q = searchQuery.toLowerCase();
    return questions.filter(
      (item) =>
        item.question?.toLowerCase().includes(q) ||
        item.intention?.toLowerCase().includes(q) ||
        item.answer?.toLowerCase().includes(q),
    );
  };

  const technicalFiltered = filterQuestions(report.technicalQuestions || []);
  const behavioralFiltered = filterQuestions(report.behavioralQuestions || []);

  const totalTasks = (report.preparationPlan || []).reduce(
    (acc, day) => acc + (day.tasks?.length || 0),
    0,
  );
  const finishedTasksCount = Object.values(completedTasks).filter(Boolean).length;
  const progressPct = totalTasks > 0 ? Math.round((finishedTasksCount / totalTasks) * 100) : 0;

  const skillGaps = report.skillGaps || [];
  const highGaps = skillGaps.filter((g) => g.severity === "high");
  const medGaps = skillGaps.filter((g) => g.severity === "medium");
  const lowGaps = skillGaps.filter((g) => g.severity === "low");

  const formattedDate = report.createdAt
    ? new Date(report.createdAt).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "Recent";

  return (
    <div className="interview-page">
      <Navbar />

      {/* Sub-header */}
      <div className="interview-page__sub-header">
        <div className="sub-header-inner">
          <div className="breadcrumb-group">
            <div className="breadcrumbs">
              <Link to="/">Workspace</Link>
              <ChevronRightIcon size={12} />
              <span className="current">{report.title || "Interview Plan"}</span>
            </div>
            <div className="title-row">
              <h1 className="role-title">{report.title || "Interview Strategy"}</h1>
              <span className="date-badge">{formattedDate}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDownloadResume}
            className="btn btn--primary"
            disabled={isDownloadingResume}
          >
            {isDownloadingResume ? (
              <>
                <span className="ui-spinner" aria-hidden="true" />
                <span>Generating PDF...</span>
              </>
            ) : (
              <>
                <DownloadIcon size={15} />
                <span>Export resume PDF</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main 3-Column Workspace */}
      <div className="interview-page__workspace">
        {/* Mobile Tabs */}
        <div className="mobile-nav-tabs">
          {NAV_ITEMS.map((item) => {
            const count =
              item.id === "technical"
                ? report.technicalQuestions?.length || 0
                : item.id === "behavioral"
                  ? report.behavioralQuestions?.length || 0
                  : `${report.preparationPlan?.length || 0}d`;

            return (
              <button
                type="button"
                key={item.id}
                className={`tab-btn ${activeNav === item.id ? "tab-btn--active" : ""}`}
                onClick={() => {
                  setActiveNav(item.id);
                  setSearchQuery("");
                }}
              >
                <span>{item.label}</span>
                <span className="tab-count">{count}</span>
              </button>
            );
          })}
        </div>

        {/* Desktop Left Rail */}
        <aside className="interview-nav">
          <span className="interview-nav__section-title">Sections</span>
          <div className="interview-nav__items">
            {NAV_ITEMS.map((item) => {
              const count =
                item.id === "technical"
                  ? report.technicalQuestions?.length || 0
                  : item.id === "behavioral"
                    ? report.behavioralQuestions?.length || 0
                    : `${report.preparationPlan?.length || 0}d`;

              return (
                <button
                  type="button"
                  key={item.id}
                  className={`interview-nav__item ${activeNav === item.id ? "interview-nav__item--active" : ""}`}
                  onClick={() => {
                    setActiveNav(item.id);
                    setSearchQuery("");
                  }}
                >
                  <span>{item.label}</span>
                  <span className="item-count">{count}</span>
                </button>
              );
            })}
          </div>

          <div className="interview-nav__resume-box">
            <span className="resume-box-title">Tailored resume</span>
            <p className="resume-box-text">
              Generate a PDF resume aligned to this role specification.
            </p>
            <button
              type="button"
              onClick={handleDownloadResume}
              className="btn btn--outline btn--sm"
              disabled={isDownloadingResume}
              style={{ width: "100%" }}
            >
              <DownloadIcon size={13} />
              <span>Export PDF</span>
            </button>
          </div>
        </aside>

        {/* Center Content */}
        <main className="interview-content">
          {activeNav !== "roadmap" && (
            <div className="interview-content__controls">
              <div className="search-box">
                <span className="search-icon" aria-hidden="true">
                  <SearchIcon size={14} />
                </span>
                <input
                  type="text"
                  placeholder="Filter questions or keywords..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="toggle-group">
                <button
                  type="button"
                  className="btn btn--outline btn--sm"
                  onClick={() => setIsForceOpen(true)}
                >
                  Expand all
                </button>
                <button
                  type="button"
                  className="btn btn--outline btn--sm"
                  onClick={() => setIsForceOpen(false)}
                >
                  Collapse all
                </button>
              </div>
            </div>
          )}

          {activeNav === "technical" && (
            <section className="q-list">
              {technicalFiltered.length > 0 ? (
                technicalFiltered.map((q, i) => (
                  <QuestionCard
                    key={i}
                    item={q}
                    index={i}
                    isForceOpen={isForceOpen}
                  />
                ))
              ) : (
                <div className="empty-search">
                  No technical questions match &ldquo;{searchQuery}&rdquo;
                </div>
              )}
            </section>
          )}

          {activeNav === "behavioral" && (
            <section className="q-list">
              {behavioralFiltered.length > 0 ? (
                behavioralFiltered.map((q, i) => (
                  <QuestionCard
                    key={i}
                    item={q}
                    index={i}
                    isForceOpen={isForceOpen}
                  />
                ))
              ) : (
                <div className="empty-search">
                  No behavioral questions match &ldquo;{searchQuery}&rdquo;
                </div>
              )}
            </section>
          )}

          {activeNav === "roadmap" && (
            <div className="roadmap-container">
              <div className="roadmap-container__progress">
                <div className="progress-header">
                  <strong>Preparation progress</strong>
                  <span>
                    {finishedTasksCount} / {totalTasks} tasks ({progressPct}%)
                  </span>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              <div className="roadmap-container__timeline">
                {(report.preparationPlan || []).map((day) => (
                  <RoadMapDay
                    key={day.day}
                    day={day}
                    completedTasks={completedTasks}
                    onToggleTask={handleToggleTask}
                  />
                ))}
              </div>
            </div>
          )}
        </main>

        {/* Right Sidebar */}
        <aside className="interview-sidebar">
          <div className="interview-sidebar__card">
            <span className="interview-sidebar__title">Role match score</span>
            <RadialScoreGauge score={report.matchScore} />
          </div>

          <div className="interview-sidebar__card">
            <span className="interview-sidebar__title">Skill gaps</span>
            <div className="skill-gaps-container">
              {skillGaps.length === 0 ? (
                <div className="empty-gaps">
                  No major skill gaps detected.
                </div>
              ) : (
                <>
                  {highGaps.length > 0 && (
                    <div className="gap-category">
                      <span className="category-label">
                        <span className="dot dot--high" aria-hidden="true" />
                        High priority
                      </span>
                      <div className="tags-wrap">
                        {highGaps.map((gap, i) => (
                          <span key={i} className="gap-tag gap-tag--high">
                            {gap.skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {medGaps.length > 0 && (
                    <div className="gap-category">
                      <span className="category-label">
                        <span className="dot dot--medium" aria-hidden="true" />
                        Moderate priority
                      </span>
                      <div className="tags-wrap">
                        {medGaps.map((gap, i) => (
                          <span key={i} className="gap-tag gap-tag--medium">
                            {gap.skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {lowGaps.length > 0 && (
                    <div className="gap-category">
                      <span className="category-label">
                        <span className="dot dot--low" aria-hidden="true" />
                        Foundational
                      </span>
                      <div className="tags-wrap">
                        {lowGaps.map((gap, i) => (
                          <span key={i} className="gap-tag gap-tag--low">
                            {gap.skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Interview;
