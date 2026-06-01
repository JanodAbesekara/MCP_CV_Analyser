import "../App.css";

export default function Navbar({ tab, setTab, hasResult }) {
  const tabs = [
    { id: "upload", label: "Resume", icon: "📄" },
    { id: "tools", label: "Tools", icon: "⚡" },
    { id: "result", label: "Results", icon: "✦" },
  ];

  return (
    <header className="app-navbar">
      {/* Brand */}
      <div className="navbar-brand">
        <div className="brand-icon">🤖</div>
        <div className="brand-text">
          <h1>Resume Coach</h1>
          <p>AI-powered career guidance</p>
        </div>
      </div>

      {/* Center nav pills */}
      <nav className="navbar-center" aria-label="Main navigation">
        {tabs.map((t) => (
          <button
            key={t.id}
            className={`nav-pill ${tab === t.id ? "active" : ""}`}
            onClick={() => setTab(t.id)}
          >
            <span>{t.icon}</span>
            {t.label}
            {t.id === "result" && hasResult && (
              <span className="pill-badge">✓</span>
            )}
          </button>
        ))}
      </nav>

      {/* Actions */}
      <nav className="navbar-actions">
        <a
          href="#"
          onClick={(e) => e.preventDefault()}
          aria-label="Documentation"
        >
          Docs
        </a>
      </nav>
    </header>
  );
}
