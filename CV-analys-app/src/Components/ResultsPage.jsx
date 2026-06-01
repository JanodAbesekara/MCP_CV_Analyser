import "../App.css";
import ResultView from "../components/ResultView";

export default function ResultsPage({
  tool,
  result,
  loading,
  loadingStage,
  error,
  onNewAnalysis,
}) {
  const TOOL_META = {
    analyze_resume:       { icon: "📄", label: "Resume Analysis" },
    ats_score:            { icon: "🎯", label: "ATS Score" },
    job_match:            { icon: "🔗", label: "Job Match" },
    improve_resume:       { icon: "✏️", label: "Resume Improvements" },
    cover_letter:         { icon: "💌", label: "Cover Letter" },
    interview_questions:  { icon: "🎤", label: "Interview Prep" },
    roadmap:              { icon: "🗺️", label: "Career Roadmap" },
    skill_gaps:           { icon: "📊", label: "Skill Gaps" },
    job_recommendations:  { icon: "💼", label: "Job Recommendations" },
    comprehensive:        { icon: "🚀", label: "Full Report" },
  };

  const meta = TOOL_META[tool] ?? { icon: "✦", label: "Analysis" };

  return (
    <div className="result-card animate-in">
      <div className="result-header">
        <div>
          <div className="result-title">
            <span>{meta.icon}</span>
            {meta.label}
          </div>
          <p className="result-subtitle">AI-generated analysis · Review before acting</p>
        </div>
        <button className="btn btn-ghost" onClick={onNewAnalysis} style={{ flexShrink: 0 }}>
          ← New Analysis
        </button>
      </div>

      {loading && (
        <div className="loading-state">
          <div className="spinner" />
          <p>{loadingStage || "Analyzing your resume…"}</p>
          {tool === "comprehensive" && (
            <small>Running all tools in parallel — this takes a moment</small>
          )}
        </div>
      )}

      {!loading && !result && !error && (
        <div className="empty-state">
          <div className="empty-icon">📊</div>
          <p>Run an analysis from the Tools tab to see results here.</p>
        </div>
      )}

      {error && !loading && (
        <div className="alert error-alert">⚠ {error}</div>
      )}

      {result && !loading && <ResultView tool={tool} result={result} />}
    </div>
  );
}
