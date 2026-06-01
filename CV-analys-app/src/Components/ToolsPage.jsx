import { useMemo } from "react";
import "../App.css";

const TOOLS = [
  { key: "analyze_resume", label: "Analyze Resume", icon: "📄", description: "Extract structured resume details." },
  { key: "ats_score", label: "ATS Score", icon: "🎯", description: "Evaluate ATS compatibility." },
  { key: "job_match", label: "Job Match", icon: "🔗", description: "Compare against a job description." },
  { key: "improve_resume", label: "Improve", icon: "✏️", description: "Stronger language & suggestions." },
  { key: "cover_letter", label: "Cover Letter", icon: "💌", description: "Generate a professional letter." },
  { key: "interview_questions", label: "Interview Prep", icon: "🎤", description: "AI-generated prep questions." },
  { key: "roadmap", label: "Career Roadmap", icon: "🗺️", description: "Build your development plan." },
  { key: "skill_gaps", label: "Skill Gaps", icon: "📊", description: "Identify missing skills." },
  { key: "job_recommendations", label: "Jobs for You", icon: "💼", description: "Roles matching your experience." },
  { key: "comprehensive", label: "Full Report", icon: "🚀", description: "All tools in one deep analysis." },
];

function Field({ label, value, onChange, placeholder }) {
  return (
    <div className="field-group">
      <label className="field-label">{label}</label>
      <input
        type="text"
        className="rc-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </div>
  );
}

export default function ToolsPage({
  resumeText,
  tool, setTool,
  jobDescription, setJobDescription,
  jobTitle, setJobTitle,
  companyName, setCompanyName,
  targetRole, setTargetRole,
  industry, setIndustry,
  targetLevel, setTargetLevel,
  loading, loadingStage, error,
  onAnalyze, onReset,
}) {
  const canAnalyze = resumeText.trim().length > 0;
  const selectedTool = TOOLS.find((t) => t.key === tool);

  const needsJobDesc     = useMemo(() => ["job_match", "cover_letter", "comprehensive"].includes(tool), [tool]);
  const needsCompany     = useMemo(() => ["cover_letter", "comprehensive"].includes(tool), [tool]);
  const needsTargetRole  = useMemo(() => ["interview_questions", "roadmap", "comprehensive"].includes(tool), [tool]);
  const needsIndustry    = useMemo(() => tool === "skill_gaps", [tool]);
  const needsTargetLevel = useMemo(() => tool === "job_recommendations", [tool]);
  const needsJobTitle    = useMemo(() => tool === "job_match", [tool]);

  const hasContext = needsJobDesc || needsJobTitle || needsCompany || needsTargetRole || needsIndustry || needsTargetLevel;

  return (
    <div style={{ display: "grid", gap: 18 }}>
      {!canAnalyze && (
        <div className="no-resume-banner">
          ⚠ No resume loaded — go back to the Resume tab to upload or paste your CV.
        </div>
      )}

      <div className="card animate-in">
        <h2>
          <span className="icon-wrap">⚡</span>
          Select Analysis Tool
        </h2>

        {/* Tool description */}
        {selectedTool && (
          <div className="summary-block" style={{ marginBottom: 18 }}>
            <p className="tool-description">
              <strong style={{ color: "var(--text-primary)" }}>{selectedTool.icon} {selectedTool.label}</strong>
              {" — "}{selectedTool.description}
            </p>
          </div>
        )}

        {/* Tool grid */}
        <div className="tool-grid">
          {TOOLS.map((t) => (
            <button
              key={t.key}
              className={`tool-btn ${tool === t.key ? "active" : ""}`}
              onClick={() => setTool(t.key)}
            >
              <span className="tool-icon">{t.icon}</span>
              <span className="tool-name">{t.label}</span>
              <span className="tool-desc">{t.description}</span>
            </button>
          ))}
        </div>

        {/* Contextual inputs */}
        {hasContext && (
          <div className="context-divider">
            <p className="context-title">Additional Details</p>

            {needsJobDesc && (
              <div className="field-group">
                <label className="field-label">Job Description</label>
                <textarea
                  className="rc-textarea"
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste the full job posting here..."
                  style={{ minHeight: 110 }}
                />
              </div>
            )}
            {needsJobTitle && <Field label="Job Title" value={jobTitle} onChange={setJobTitle} placeholder="e.g. Senior Software Engineer" />}
            {needsCompany && <Field label="Company Name" value={companyName} onChange={setCompanyName} placeholder="e.g. Google, Stripe" />}
            {needsTargetRole && <Field label="Target Role" value={targetRole} onChange={setTargetRole} placeholder="e.g. Engineering Manager" />}
            {needsIndustry && <Field label="Industry" value={industry} onChange={setIndustry} placeholder="e.g. Fintech, Healthcare" />}
            {needsTargetLevel && <Field label="Target Level" value={targetLevel} onChange={setTargetLevel} placeholder="e.g. Senior, Mid-Level" />}
          </div>
        )}

        {error && <div className="alert error-alert">⚠ {error}</div>}

        <div className="button-row" style={{ marginTop: hasContext ? 8 : 16 }}>
          <button
            className="btn btn-primary"
            onClick={onAnalyze}
            disabled={!canAnalyze || loading}
          >
            {loading
              ? (loadingStage || "Analyzing…")
              : `Run ${selectedTool?.label ?? "Analysis"}`}
          </button>
          <button className="btn btn-ghost" onClick={onReset}>Reset</button>
        </div>
      </div>
    </div>
  );
}
