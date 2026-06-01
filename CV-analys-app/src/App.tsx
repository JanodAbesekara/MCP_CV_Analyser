import { useMemo, useState } from "react";
import "./App.css";
import Navbar from "./Components/Navbar";
import UploadPage from "./Components/UploadPage";
import ToolsPage from "./Components/ToolsPage";
import ResultsPage from "./components/ResultsPage";

const API_BASE =
  typeof import.meta !== "undefined" && import.meta.env?.VITE_API_BASE
    ? import.meta.env.VITE_API_BASE
    : "http://localhost:3001";

export default function App() {
  /* ── Resume state ── */
  const [resumeFile, setResumeFile]   = useState(null);
  const [resumeText, setResumeText]   = useState("");
  const [uploadInfo, setUploadInfo]   = useState(null);

  /* ── Tool / context state ── */
  const [tool, setTool]               = useState("analyze_resume");
  const [jobDescription, setJobDescription] = useState("");
  const [jobTitle, setJobTitle]       = useState("");
  const [companyName, setCompanyName] = useState("");
  const [targetRole, setTargetRole]   = useState("");
  const [industry, setIndustry]       = useState("");
  const [targetLevel, setTargetLevel] = useState("");

  /* ── UI state ── */
  const [result, setResult]           = useState(null);
  const [loading, setLoading]         = useState(false);
  const [loadingStage, setLoadingStage] = useState("");
  const [error, setError]             = useState(null);
  const [tab, setTab]                 = useState("upload");

  const clearResult = () => { setResult(null); setError(null); };

  /* ── Upload handler ── */
  const handleUpload = async () => {
    if (!resumeFile) { setError("Please select a PDF file."); return; }
    setLoading(true); setError(null); setLoadingStage("Parsing PDF…");
    try {
      const fd = new FormData();
      fd.append("resume", resumeFile);
      const res = await fetch(`${API_BASE}/api/upload`, { method: "POST", body: fd });
      const body = await res.json();
      if (!res.ok) throw new Error(body?.error || "Upload failed");
      setResumeText(body.text ?? "");
      setUploadInfo({ filename: body.filename, pageCount: body.pageCount });
      setTab("tools");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false); setLoadingStage("");
    }
  };

  /* ── Analyze handler ── */
  const handleAnalyze = async () => {
    if (!resumeText.trim()) { setError("Please upload or paste a resume first."); return; }
    setLoading(true); setError(null); setResult(null);
    setLoadingStage(
      tool === "comprehensive"
        ? "Running full analysis — this may take a moment…"
        : "Analyzing…"
    );
    try {
      const res = await fetch(`${API_BASE}/api/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tool, resumeText, jobDescription, jobTitle, companyName, targetRole, industry, targetLevel }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Analysis failed");
      setResult(json.result ?? json);
      setTab("result");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false); setLoadingStage("");
    }
  };

  /* ── Render ── */
  return (
    <div className="app-shell">
      <Navbar tab={tab} setTab={setTab} hasResult={!!result} />

      <main className="app-main">
        {/* Hero */}
        <div className="hero-panel">
          <div className="hero-text">
            <h1>
              Land your{" "}
              <span className="gradient-word">dream role</span>
              <br />with AI guidance
            </h1>
            <p>
              Upload your resume and let our AI coach analyze, score, and
              transform your career materials in seconds.
            </p>
          </div>
          <div className="status-chip">
            <span className="dot" />
            AI Coach Active
          </div>
        </div>

        {/* Page content */}
        <div className="workspace-grid">
          <div>
            {tab === "upload" && (
              <UploadPage
                resumeFile={resumeFile}
                setResumeFile={setResumeFile}
                resumeText={resumeText}
                setResumeText={setResumeText}
                uploadInfo={uploadInfo}
                loading={loading}
                loadingStage={loadingStage}
                error={error}
                onUpload={handleUpload}
                onClear={clearResult}
                onContinue={() => setTab("tools")}
              />
            )}
            {tab === "tools" && (
              <ToolsPage
                resumeText={resumeText}
                tool={tool} setTool={setTool}
                jobDescription={jobDescription} setJobDescription={setJobDescription}
                jobTitle={jobTitle} setJobTitle={setJobTitle}
                companyName={companyName} setCompanyName={setCompanyName}
                targetRole={targetRole} setTargetRole={setTargetRole}
                industry={industry} setIndustry={setIndustry}
                targetLevel={targetLevel} setTargetLevel={setTargetLevel}
                loading={loading} loadingStage={loadingStage} error={error}
                onAnalyze={handleAnalyze}
                onReset={clearResult}
              />
            )}
            {tab === "result" && (
              <ResultsPage
                tool={tool}
                result={result}
                loading={loading}
                loadingStage={loadingStage}
                error={error}
                onNewAnalysis={() => setTab("tools")}
              />
            )}
          </div>

          {/* Right panel — quick tips sidebar */}
          <div>
            <div className="card animate-in" style={{ animationDelay: "0.1s" }}>
              <h2>
                <span className="icon-wrap">💡</span>
                Quick Tips
              </h2>
              <div style={{ display: "grid", gap: 14 }}>
                {[
                  { icon: "🎯", tip: "Run ATS Score first to see how well your resume passes automated filters." },
                  { icon: "🔗", tip: "Paste a job description for Job Match to get a tailored compatibility score." },
                  { icon: "🚀", tip: "Use Full Report for a comprehensive analysis across all 9 dimensions at once." },
                  { icon: "✏️", tip: "Run Improve Resume to get stronger action verbs and measurable impact statements." },
                ].map((item, i) => (
                  <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                    <span style={{ fontSize: 18, flexShrink: 0, marginTop: 1 }}>{item.icon}</span>
                    <p style={{ margin: 0, fontSize: "0.82rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>{item.tip}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Stats card */}
            <div className="card animate-in" style={{ marginTop: 18, animationDelay: "0.15s" }}>
              <h2>
                <span className="icon-wrap">✦</span>
                At a Glance
              </h2>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                {[
                  { value: "10", label: "AI tools" },
                  { value: "ATS", label: "optimised" },
                  { value: "∞", label: "analyses" },
                  { value: "AI", label: "powered" },
                ].map((s, i) => (
                  <div key={i} style={{
                    background: "var(--bg-surface)",
                    border: "1px solid var(--border-subtle)",
                    borderRadius: "var(--radius-md)",
                    padding: "14px 12px",
                    textAlign: "center",
                  }}>
                    <p style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem", fontWeight: 800, color: "var(--accent-violet)", margin: 0, lineHeight: 1.1 }}>{s.value}</p>
                    <p style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginTop: 4, textTransform: "uppercase", letterSpacing: "0.06em" }}>{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
