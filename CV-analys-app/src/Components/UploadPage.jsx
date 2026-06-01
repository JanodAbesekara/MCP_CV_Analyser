import "../App.css";

export default function UploadPage({
  resumeFile,
  setResumeFile,
  resumeText,
  setResumeText,
  uploadInfo,
  loading,
  loadingStage,
  error,
  onUpload,
  onClear,
  onContinue,
}) {
  const canContinue = resumeText.trim().length > 0;

  return (
    <div style={{ display: "grid", gap: 18 }}>
      {/* PDF Upload card */}
      <div className="card animate-in">
        <h2>
          <span className="icon-wrap">📁</span>
          Upload PDF Resume
        </h2>

        <label className="file-drop-zone">
          <span className="drop-icon">📄</span>
          <span className="drop-title">
            {resumeFile ? resumeFile.name : "Drop your PDF here or click to browse"}
          </span>
          <span className="drop-sub">PDF only · max 10 MB</span>
          <input
            type="file"
            accept="application/pdf"
            onChange={(e) => {
              if (e.target.files?.[0]) {
                setResumeFile(e.target.files[0]);
                onClear();
              }
            }}
          />
        </label>

        <div className="button-row" style={{ marginTop: 16 }}>
          <button
            className="btn btn-primary"
            onClick={onUpload}
            disabled={!resumeFile || loading}
          >
            {loading && loadingStage ? loadingStage : "⚡ Upload & Parse"}
          </button>
          <button
            className="btn btn-ghost"
            onClick={() => {
              setResumeFile(null);
              onClear();
            }}
          >
            Clear
          </button>
        </div>

        {uploadInfo && (
          <div className="parse-success">
            ✅ <strong>{uploadInfo.filename}</strong> — {uploadInfo.pageCount} page
            {uploadInfo.pageCount !== 1 ? "s" : ""} parsed successfully
          </div>
        )}

        {error && <div className="alert error-alert" style={{ marginTop: 12 }}>⚠ {error}</div>}
      </div>

      {/* Paste text card */}
      <div className="card animate-in" style={{ animationDelay: "0.06s" }}>
        <h2>
          <span className="icon-wrap">📝</span>
          Or Paste Resume Text
        </h2>

        <textarea
          className="rc-textarea"
          value={resumeText}
          onChange={(e) => {
            setResumeText(e.target.value);
            onClear();
          }}
          placeholder="Paste your full resume text here..."
        />
        <p className="char-count">{resumeText.length.toLocaleString()} characters</p>

        {canContinue && (
          <div className="button-row" style={{ marginTop: 8 }}>
            <button className="btn btn-primary" onClick={onContinue}>
              Continue to Tools →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
