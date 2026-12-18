import { useState, useRef } from "react";
import { useNavigate } from "react-router";
import { useInterview } from "../hooks/useInterview.js";
import Navbar from "../../../components/common/Navbar";
import Loader from "../../../components/common/Loader";
import {
  BrandMark,
  UploadIcon,
  CloseIcon,
  ChevronRightIcon,
} from "../../../components/common/Icons";
import "../style/home.scss";

const SAMPLE_JD = `Role: Senior Full Stack Engineer
Key Responsibilities:
- Design, build, and maintain scalable web applications using React, TypeScript, and Node.js.
- Architect high-throughput REST and GraphQL APIs backed by PostgreSQL and MongoDB.
- Drive technical direction, lead code reviews, and mentor mid-level software engineers.
- Collaborate with product designers and engineering managers to ship performant user experiences.
Requirements:
- 4+ years of professional full-stack development experience.
- Strong proficiency in modern React, state management, and CSS architecture.
- Hands-on expertise with distributed systems, Docker, and CI/CD deployment pipelines.`;

const Home = () => {
  const { loading, generateReport, reports } = useInterview();
  const navigate = useNavigate();

  const [jobDescription, setJobDescription] = useState("");
  const [selfDescription, setSelfDescription] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [validationError, setValidationError] = useState("");
  const resumeInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setValidationError("");
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      const validTypes = [".pdf", ".docx"];
      const dotIdx = file.name.lastIndexOf(".");
      const fileExt = dotIdx >= 0 ? file.name.substring(dotIdx).toLowerCase() : "";
      if (validTypes.includes(fileExt)) {
        setSelectedFile(file);
        setValidationError("");
      } else {
        setValidationError("Please upload a valid PDF or DOCX file.");
      }
    }
  };

  const handleRemoveFile = (e) => {
    e.stopPropagation();
    setSelectedFile(null);
    if (resumeInputRef.current) {
      resumeInputRef.current.value = "";
    }
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return "0 KB";
    const kb = bytes / 1024;
    if (kb < 1024) return `${Math.round(kb)} KB`;
    return `${(kb / 1024).toFixed(1)} MB`;
  };

  const handleGenerateReport = async () => {
    setValidationError("");

    if (!jobDescription.trim()) {
      setValidationError("Please provide the target job description.");
      return;
    }

    const fileToUpload = selectedFile || resumeInputRef.current?.files?.[0];
    if (!fileToUpload) {
      setValidationError("Please upload your resume (PDF or DOCX) to continue.");
      return;
    }

    try {
      const data = await generateReport({
        jobDescription,
        selfDescription,
        resumeFile: fileToUpload,
      });

      if (data?._id) {
        navigate(`/interview/${data._id}`);
      } else {
        setValidationError(
          "Could not generate interview plan. Please verify the resume format and try again.",
        );
      }
    } catch (err) {
      console.error(err);
      setValidationError(
        "Failed to generate plan. Please ensure the backend service is available.",
      );
    }
  };

  if (loading) {
    return (
      <div className="home-page">
        <Navbar />
        <Loader
          showBar
          title="Analyzing role requirements"
          subtitle="Comparing your resume against the specification and building your preparation plan."
        />
      </div>
    );
  }

  const jdCharCount = jobDescription.length;
  const counterPct = Math.min(100, Math.round((jdCharCount / 5000) * 100));

  return (
    <div className="home-page">
      <Navbar />

      <main className="home-page__main">
        {/* Workspace Header */}
        <section className="home-header">
          <div className="home-header__copy">
            <h1>New interview plan</h1>
            <p>
              Compare your resume against a target role to identify skill gaps, review tailored questions, and build a preparation schedule.
            </p>
          </div>
        </section>

        {validationError && (
          <div className="alert alert--danger" role="alert">
            <span>{validationError}</span>
          </div>
        )}

        {/* Two-Column Builder */}
        <section className="studio-card">
          <div className="studio-card__body">
            {/* Left Panel: Job Description */}
            <div className="studio-card__panel studio-card__panel--left">
              <div className="studio-card__panel-header">
                <div className="panel-title-group">
                  <span className="panel-step">01</span>
                  <h2>Job description</h2>
                  <span className="panel-tag">Required</span>
                </div>
                <button
                  type="button"
                  className="btn btn--outline btn--sm"
                  onClick={() => setJobDescription(SAMPLE_JD)}
                >
                  Load sample
                </button>
              </div>

              <div className="studio-card__textarea-container">
                <textarea
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste the full role specification, responsibilities, and requirements..."
                  maxLength={5000}
                />
                <div className="studio-card__counter-bar">
                  <span className="counter-text">
                    {jdCharCount.toLocaleString()} / 5,000 characters
                  </span>
                  <div className="counter-progress">
                    <div
                      className="counter-fill"
                      style={{ width: `${counterPct}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right Panel: Candidate Profile */}
            <div className="studio-card__panel studio-card__panel--right">
              <div className="studio-card__panel-header">
                <div className="panel-title-group">
                  <span className="panel-step">02</span>
                  <h2>Candidate profile</h2>
                </div>
                <span className="panel-tag">PDF / DOCX</span>
              </div>

              {!selectedFile ? (
                <label
                  className={`studio-card__dropzone ${isDragOver ? "studio-card__dropzone--dragover" : ""}`}
                  htmlFor="resume"
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                >
                  <div className="dropzone-icon">
                    <UploadIcon size={18} />
                  </div>
                  <p className="dropzone-title">Drop resume here or browse</p>
                  <p className="dropzone-subtitle">Supports PDF or DOCX up to 5 MB</p>
                  <input
                    ref={resumeInputRef}
                    hidden
                    type="file"
                    id="resume"
                    name="resume"
                    accept=".pdf,.docx"
                    onChange={handleFileChange}
                  />
                </label>
              ) : (
                <div className="studio-card__file-preview">
                  <div className="file-info">
                    <span className="file-ext">
                      {selectedFile.name.split(".").pop()?.toUpperCase() || "FILE"}
                    </span>
                    <div className="file-details">
                      <span className="file-name" title={selectedFile.name}>
                        {selectedFile.name}
                      </span>
                      <span className="file-meta">
                        {formatFileSize(selectedFile.size)}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="remove-file-btn"
                    onClick={handleRemoveFile}
                    aria-label="Remove uploaded file"
                  >
                    <CloseIcon size={15} />
                  </button>
                </div>
              )}

              <div className="studio-card__self-description">
                <label htmlFor="selfDescription">
                  Additional context <span className="optional-label">(optional)</span>
                </label>
                <textarea
                  id="selfDescription"
                  name="selfDescription"
                  value={selfDescription}
                  onChange={(e) => setSelfDescription(e.target.value)}
                  placeholder="Add notes on recent projects, target level, or areas you want emphasized..."
                />
              </div>
            </div>
          </div>

          <div className="studio-card__footer">
            <span className="footer-note">
              Analysis typically completes in 20–30 seconds.
            </span>

            <button
              type="button"
              onClick={handleGenerateReport}
              className="btn btn--primary btn--lg"
              disabled={loading}
            >
              Generate interview plan
            </button>
          </div>
        </section>

        {/* Saved Plans */}
        <section className="recent-plans">
          <div className="recent-plans__header">
            <h2>Saved plans</h2>
            {reports && reports.length > 0 && (
              <span className="plans-count">
                {reports.length} {reports.length === 1 ? "plan" : "plans"}
              </span>
            )}
          </div>

          {reports && reports.length > 0 ? (
            <div className="recent-plans__grid">
              {reports.map((report) => {
                const score = report.matchScore ?? 0;
                const scoreTier =
                  score >= 80 ? "high" : score >= 60 ? "mid" : "low";

                return (
                  <button
                    type="button"
                    key={report._id}
                    className="recent-plans__card"
                    onClick={() => navigate(`/interview/${report._id}`)}
                  >
                    <div className="card-top">
                      <h3>{report.title || "Untitled Position"}</h3>
                      <span className="card-date">
                        {new Date(report.createdAt).toLocaleDateString(undefined, {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                    </div>

                    <div className="card-bottom">
                      <span className={`score-pill score-pill--${scoreTier}`}>
                        <span className="score-dot" aria-hidden="true" />
                        {score}% match
                      </span>
                      <span className="view-cta">
                        <span>Open</span>
                        <ChevronRightIcon size={13} />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="recent-plans__empty">
              <p className="empty-title">No interview plans yet</p>
              <p className="empty-copy">
                Add a job description and upload your resume above to generate your first preparation plan.
              </p>
            </div>
          )}
        </section>
      </main>

      <footer className="home-footer">
        <div className="home-footer__inner">
          <span className="footer-brand">
            <span className="footer-logo">
              <BrandMark size={16} />
            </span>
            <span>Skillens</span>
          </span>
          <span className="footer-sep">Interview Strategy Workspace</span>
        </div>
      </footer>
    </div>
  );
};

export default Home;
