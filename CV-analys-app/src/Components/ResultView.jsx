import { useState } from "react";

function ScoreRing({ score, label, color = "#7c5cfc" }) {
  const pct = Math.min(100, Math.max(0, Number(score) || 0));
  const r = 40, cx = 48, cy = 48, stroke = 7;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;
  const scoreColor =
    pct >= 75 ? "#34d399" : pct >= 50 ? "#fbbf24" : "#fb7185";
  return (
    <div className="score-ring-wrap">
      <svg width={96} height={96} viewBox="0 0 96 96">
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={stroke} />
        <circle
          cx={cx} cy={cy} r={r} fill="none"
          stroke={scoreColor} strokeWidth={stroke}
          strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
          transform="rotate(-90 48 48)"
          style={{ transition: "stroke-dasharray 0.7s cubic-bezier(.4,0,.2,1)" }}
        />
        <text x={cx} y={cy + 1} textAnchor="middle" dominantBaseline="middle"
          style={{ fontSize: 22, fontWeight: 700, fill: scoreColor, fontFamily: "var(--font-display)" }}>
          {pct}
        </text>
      </svg>
      {label && <p>{label}</p>}
    </div>
  );
}

function Badge({ children, color = "violet" }) {
  const themes = {
    violet: { bg: "rgba(124,92,252,0.15)", text: "#c4b5fd", border: "rgba(124,92,252,0.25)" },
    green:  { bg: "rgba(52,211,153,0.12)", text: "#6ee7b7", border: "rgba(52,211,153,0.25)" },
    red:    { bg: "rgba(251,113,133,0.12)", text: "#fda4af", border: "rgba(251,113,133,0.25)" },
    amber:  { bg: "rgba(251,191,36,0.12)", text: "#fcd34d", border: "rgba(251,191,36,0.25)" },
    sky:    { bg: "rgba(56,189,248,0.12)", text: "#7dd3fc", border: "rgba(56,189,248,0.25)" },
  };
  const t = themes[color] || themes.violet;
  return (
    <span className="badge" style={{ background: t.bg, color: t.text, border: `1px solid ${t.border}` }}>
      {children}
    </span>
  );
}

function SectionCard({ title, children, accent = "#7c5cfc" }) {
  return (
    <div className="section-card">
      <div className="section-card-header" style={{ background: `${accent}22`, borderBottom: `1px solid ${accent}33` }}>
        <span style={{ width: 4, height: 14, borderRadius: 2, background: accent, display: "inline-block" }} />
        {title}
      </div>
      <div className="section-card-body">{children}</div>
    </div>
  );
}

function BulletList({ items }) {
  if (!items?.length) return <p style={{ color: "var(--text-muted)", fontSize: 13 }}>No items found.</p>;
  return (
    <ul className="bullet-list">
      {items.map((item, i) => (
        <li key={i}>{typeof item === "object" ? JSON.stringify(item) : String(item)}</li>
      ))}
    </ul>
  );
}

function KV({ label, value }) {
  if (value === undefined || value === null || value === "") return null;
  return (
    <div className="kv-row">
      <span className="kv-label">{label}</span>
      <span className="kv-value">
        {Array.isArray(value)
          ? value.join(", ")
          : typeof value === "object"
          ? JSON.stringify(value)
          : String(value)}
      </span>
    </div>
  );
}

function QList({ items }) {
  return (
    <div>
      {items?.map((q, i) => (
        <div key={i} className="q-item">
          <span className="q-num">{i + 1}</span>
          <p className="q-text">{typeof q === "object" ? q.question ?? JSON.stringify(q) : q}</p>
        </div>
      ))}
    </div>
  );
}

function FallbackExtra({ result, skip = [] }) {
  const extra = Object.entries(result || {}).filter(([k]) => !skip.includes(k));
  if (!extra.length) return null;
  return (
    <SectionCard title="Additional Info" accent="#5a5673">
      {extra.map(([k, v]) => (
        <KV key={k} label={k} value={Array.isArray(v) ? v : typeof v === "object" ? JSON.stringify(v) : v} />
      ))}
    </SectionCard>
  );
}

function FallbackView({ result }) {
  if (typeof result === "string") return (
    <SectionCard title="Result" accent="#7c5cfc">
      <pre className="rc-pre">{result}</pre>
    </SectionCard>
  );
  return (
    <div>
      {Object.entries(result).map(([k, v]) => (
        <SectionCard key={k} title={k.replace(/_/g, " ").replace(/([A-Z])/g, " $1").trim()} accent="#7c5cfc">
          {typeof v === "string"
            ? <p style={{ fontSize: "0.875rem", color: "var(--text-secondary)", lineHeight: 1.65 }}>{v}</p>
            : Array.isArray(v)
            ? <BulletList items={v} />
            : <pre className="rc-pre">{JSON.stringify(v, null, 2)}</pre>}
        </SectionCard>
      ))}
    </div>
  );
}

export default function ResultView({ tool, result }) {
  if (!result) return null;

  const accents = ["#7c5cfc", "#a78bfa", "#34d399", "#38bdf8", "#fbbf24", "#fb7185"];

  if (tool === "ats_score") {
    const score = result.score ?? result.atsScore ?? result.overall_score ?? result.overallScore;
    const feedback = result.explanation ?? result.feedback ?? result.suggestions ?? result.improvements;
    const keywords = result.keywords ?? result.matchedKeywords ?? result.matched_keywords;
    const missing = result.missingKeywords ?? result.missing_keywords ?? result.missing;
    return (
      <div className="animate-in">
        {score !== undefined && (
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 24 }}>
            <ScoreRing score={score} label="ATS Score" />
          </div>
        )}
        {feedback && (
          <SectionCard title="Feedback" accent="#7c5cfc">
            {Array.isArray(feedback)
              ? <BulletList items={feedback} />
              : <p style={{ fontSize: "0.875rem", color: "var(--text-secondary)", lineHeight: 1.65, margin: 0 }}>{feedback}</p>}
          </SectionCard>
        )}
        {keywords?.length > 0 && (
          <SectionCard title="Matched Keywords" accent="#34d399">
            <div>{keywords.map((k, i) => <Badge key={i} color="green">{k}</Badge>)}</div>
          </SectionCard>
        )}
        {missing?.length > 0 && (
          <SectionCard title="Missing Keywords" accent="#fb7185">
            <div>{missing.map((k, i) => <Badge key={i} color="red">{k}</Badge>)}</div>
          </SectionCard>
        )}
        {result.formattingIssues?.length > 0 && (
          <SectionCard title="Formatting Issues" accent="#fbbf24">
            <BulletList items={result.formattingIssues} />
          </SectionCard>
        )}
        {result.missingSections?.length > 0 && (
          <SectionCard title="Missing Sections" accent="#fb7185">
            <BulletList items={result.missingSections} />
          </SectionCard>
        )}
        <FallbackExtra result={result} skip={["score","atsScore","overall_score","overallScore","feedback","suggestions","improvements","keywords","matchedKeywords","matched_keywords","missingKeywords","missing_keywords","missing","explanation","formattingIssues","missingSections"]} />
      </div>
    );
  }

  if (tool === "analyze_resume") {
    const name = result.fullName ?? result.name ?? result.candidate_name ?? result.candidateName;
    const summary = result.summary ?? result.profile ?? result.objective;
    const skills = result.skills ?? result.technicalSkills ?? result.technical_skills;
    const softSkills = result.softSkills ?? result.soft_skills;
    const experience = result.experience ?? result.workExperience ?? result.work_experience;
    const education = result.education;
    const certs = result.certifications ?? result.certificates;
    const langs = result.languages;
    
    const contact = {
      Email: result.email,
      Phone: result.phone,
      LinkedIn: result.linkedin,
      GitHub: result.github
    };

    return (
      <div className="animate-in">
        {(name || result.email || result.phone || result.linkedin || result.github) && (
          <SectionCard title="Profile" accent="#7c5cfc">
            {name && <p style={{ fontWeight: 700, fontSize: "1rem", color: "var(--text-primary)", marginBottom: 10 }}>{name}</p>}
            {Object.entries(contact).map(([k, v]) => <KV key={k} label={k} value={v} />)}
          </SectionCard>
        )}
        {summary && (
          <SectionCard title="Summary" accent="#a78bfa">
            <p style={{ margin: 0, fontSize: "0.875rem", lineHeight: 1.7, color: "var(--text-secondary)" }}>{summary}</p>
          </SectionCard>
        )}
        {skills && (
          <SectionCard title="Technical Skills" accent="#38bdf8">
            {Array.isArray(skills)
              ? skills.map((s, i) => <Badge key={i} color="sky">{s}</Badge>)
              : typeof skills === "object"
              ? Object.entries(skills).map(([cat, list]) => (
                <div key={cat} style={{ marginBottom: 10 }}>
                  <p style={{ fontSize: "0.7rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 }}>{cat}</p>
                  {Array.isArray(list) ? list.map((s, i) => <Badge key={i} color="sky">{s}</Badge>) : <Badge color="sky">{String(list)}</Badge>}
                </div>
              ))
              : <Badge color="sky">{skills}</Badge>}
          </SectionCard>
        )}
        {softSkills?.length > 0 && (
          <SectionCard title="Soft Skills" accent="#fbbf24">
            <div>{softSkills.map((s, i) => <Badge key={i} color="amber">{s}</Badge>)}</div>
          </SectionCard>
        )}
        {experience?.length > 0 && (
          <SectionCard title="Experience" accent="#34d399">
            {experience.map((exp, i) => (
              <div key={i} className="exp-item">
                <p className="exp-role">{exp.role ?? exp.title ?? exp.position ?? "Role"}</p>
                <p className="exp-company">
                  {exp.company ?? exp.organization}
                  {(exp.duration ?? exp.period ?? exp.dates) ? ` · ${exp.duration ?? exp.period ?? exp.dates}` : ""}
                </p>
                {exp.responsibilities && <BulletList items={exp.responsibilities} />}
                {exp.achievements && <BulletList items={exp.achievements} />}
                {exp.description && <p style={{ margin: 0, fontSize: "0.82rem", color: "var(--text-muted)" }}>{exp.description}</p>}
              </div>
            ))}
          </SectionCard>
        )}
        {education?.length > 0 && (
          <SectionCard title="Education" accent="#fb7185">
            {education.map((edu, i) => (
              <div key={i} style={{ marginBottom: 8 }}>
                <p style={{ fontWeight: 600, fontSize: "0.875rem", color: "var(--text-primary)", marginBottom: 2 }}>{edu.degree ?? edu.qualification}</p>
                <p style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                  {edu.institution ?? edu.university}{(edu.year ?? edu.graduation_year) ? ` · ${edu.year ?? edu.graduation_year}` : ""}
                </p>
              </div>
            ))}
          </SectionCard>
        )}
        {certs?.length > 0 && <SectionCard title="Certifications" accent="#38bdf8"><BulletList items={certs} /></SectionCard>}
        {langs?.length > 0 && (
          <SectionCard title="Languages" accent="#34d399">
            <div>{langs.map((l, i) => <Badge key={i} color="green">{l}</Badge>)}</div>
          </SectionCard>
        )}
        <FallbackExtra result={result} skip={["fullName","name","candidate_name","candidateName","contact","contactInfo","contact_info","summary","profile","objective","skills","technicalSkills","technical_skills","softSkills","soft_skills","experience","workExperience","work_experience","education","certifications","certificates","languages","email","phone","linkedin","github","yearsOfExperience"]} />
      </div>
    );
  }

  if (tool === "job_match") {
    const score = result.matchPercentage ?? result.matchScore ?? result.match_score ?? result.score ?? result.compatibility;
    const strengths = result.strengths ?? result.matchingSkills ?? result.matching_skills;
    const gaps = result.missingSkills ?? result.gaps ?? result.missing_skills;
    const recommendationsList = result.recommendations ?? result.recommendation ?? result.summary ?? result.verdict;
    return (
      <div className="animate-in">
        {score !== undefined && <div style={{ display: "flex", justifyContent: "center", marginBottom: 24 }}><ScoreRing score={score} label="Match Score" /></div>}
        {recommendationsList && (
          <SectionCard title="Recommendations" accent="#7c5cfc">
            {Array.isArray(recommendationsList)
              ? <BulletList items={recommendationsList} />
              : <p style={{ margin: 0, fontSize: "0.875rem", lineHeight: 1.65, color: "var(--text-secondary)" }}>{recommendationsList}</p>}
          </SectionCard>
        )}
        {strengths?.length > 0 && <SectionCard title="Matching Strengths" accent="#34d399"><BulletList items={strengths} /></SectionCard>}
        {gaps?.length > 0 && <SectionCard title="Gaps to Address" accent="#fb7185"><BulletList items={gaps} /></SectionCard>}
        <FallbackExtra result={result} skip={["matchPercentage","matchScore","match_score","score","compatibility","strengths","matchingSkills","matching_skills","gaps","missingSkills","missing_skills","recommendation","recommendations","summary","verdict","jobTitle"]} />
      </div>
    );
  }

  if (tool === "cover_letter") {
    const letter = result.content ?? result.coverLetter ?? result.cover_letter ?? result.letter ?? (typeof result === "string" ? result : null);
    return (
      <div className="animate-in">
        {letter && <SectionCard title="Cover Letter" accent="#7c5cfc"><pre className="cover-letter-pre">{letter}</pre></SectionCard>}
        <FallbackExtra result={result} skip={["coverLetter","cover_letter","letter","content","jobTitle","companyName"]} />
      </div>
    );
  }

  if (tool === "interview_questions") {
    const behavioral = result.hrQuestions ?? result.behavioral ?? result.behavioralQuestions;
    const technical = result.technicalQuestions ?? result.technical;
    const situational = result.systemDesignQuestions ?? result.situational ?? result.situationalQuestions;
    const projectBased = result.projectBasedQuestions;
    return (
      <div className="animate-in">
        {behavioral?.length > 0 && <SectionCard title="HR / Behavioral Questions" accent="#a78bfa"><QList items={behavioral} /></SectionCard>}
        {technical?.length > 0 && <SectionCard title="Technical Questions" accent="#38bdf8"><QList items={technical} /></SectionCard>}
        {projectBased?.length > 0 && <SectionCard title="Project-Based Questions" accent="#34d399"><QList items={projectBased} /></SectionCard>}
        {situational?.length > 0 && <SectionCard title="System Design Questions" accent="#fbbf24"><QList items={situational} /></SectionCard>}
        <FallbackExtra result={result} skip={["questions","interviewQuestions","interview_questions","behavioral","behavioralQuestions","technical","technicalQuestions","situational","situationalQuestions","hrQuestions","projectBasedQuestions","systemDesignQuestions"]} />
      </div>
    );
  }

  if (tool === "roadmap") {
    const phases = result.phases ?? result.steps ?? result.roadmap ?? result.milestones;
    const overview = result.overallGoal ?? result.overview ?? result.summary;
    const metrics = result.successMetrics;
    return (
      <div className="animate-in">
        {overview && <SectionCard title="Overview" accent="#7c5cfc"><p style={{ margin: 0, fontSize: "0.875rem", lineHeight: 1.65, color: "var(--text-secondary)" }}>{overview}</p></SectionCard>}
        {Array.isArray(phases) && (
          <SectionCard title="Roadmap" accent="#34d399">
            {phases.map((phase, i) => (
              <div key={i} className="phase-step">
                <div className="phase-dot-col">
                  <div className="phase-dot" style={{ background: `${accents[i % accents.length]}22`, borderColor: `${accents[i % accents.length]}55`, color: accents[i % accents.length] }}>{i + 1}</div>
                  {i < phases.length - 1 && <div className="phase-line" />}
                </div>
                <div className="phase-content">
                  <p className="phase-title">{phase.month ?? phase.phase ?? phase.title ?? phase.milestone ?? `Step ${i + 1}`}</p>
                  {phase.focus && <p className="phase-desc" style={{ fontWeight: 600, color: "var(--text-primary)" }}>{phase.focus}</p>}
                  {phase.skills?.length > 0 && <div style={{ marginBottom: 6 }}>{phase.skills.map((s, j) => <Badge key={j} color="violet">{s}</Badge>)}</div>}
                  {phase.projects?.length > 0 && (
                    <div style={{ marginTop: 8 }}>
                      <strong style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>Projects:</strong>
                      <BulletList items={phase.projects} />
                    </div>
                  )}
                  {phase.resources?.length > 0 && (
                    <div style={{ marginTop: 8 }}>
                      <strong style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>Resources:</strong>
                      <BulletList items={phase.resources} />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </SectionCard>
        )}
        {metrics?.length > 0 && (
          <SectionCard title="Success Metrics" accent="#38bdf8">
            <BulletList items={metrics} />
          </SectionCard>
        )}
        <FallbackExtra result={result} skip={["phases","steps","roadmap","milestones","overview","summary","overallGoal","duration","successMetrics"]} />
      </div>
    );
  }

  if (tool === "skill_gaps") {
    const currentLevel = result.currentLevel;
    const gaps = result.missingSkills ?? result.gaps ?? result.skillGaps ?? result.skill_gaps ?? result.missing;
    const priority = result.developmentPriority;
    const required = result.marketRequiredSkills;
    return (
      <div className="animate-in">
        {currentLevel && (
          <SectionCard title="Current Level Assessment" accent="#7c5cfc">
            <p style={{ margin: 0, fontSize: "0.875rem", color: "var(--text-secondary)" }}>{currentLevel}</p>
          </SectionCard>
        )}
        {gaps?.length > 0 && (
          <SectionCard title="Missing Skills" accent="#fb7185">
            {gaps.map((g, i) => (
              <div key={i} style={{ marginBottom: 10 }}>
                <p style={{ fontWeight: 600, fontSize: "0.875rem", color: "var(--text-primary)", marginBottom: 3 }}>
                  {g.skill ?? g.name}
                  {g.level && <span style={{ marginLeft: 8, fontSize: "0.75rem", color: "var(--text-muted)" }}>({g.level})</span>}
                </p>
                {g.importance && <Badge color={g.importance === "Critical" ? "red" : "amber"}>{g.importance}</Badge>}
                {g.resources?.length > 0 && (
                  <div style={{ marginTop: 6, paddingLeft: 12, borderLeft: "2px solid var(--border-subtle)" }}>
                    <small style={{ color: "var(--text-muted)" }}>Learning Resources:</small>
                    <BulletList items={g.resources} />
                  </div>
                )}
              </div>
            ))}
          </SectionCard>
        )}
        {priority?.length > 0 && (
          <SectionCard title="Development Priorities" accent="#fbbf24">
            <BulletList items={priority.map((p) => `${p.skill} (${p.importance} importance)`)} />
          </SectionCard>
        )}
        {required?.length > 0 && (
          <SectionCard title="Market Required Skills" accent="#38bdf8">
            <BulletList items={required.map((r) => `${r.skill} (${r.level})`)} />
          </SectionCard>
        )}
        <FallbackExtra result={result} skip={["currentSkills","current_skills","existing_skills","gaps","skillGaps","skill_gaps","missing","recommendations","learning_resources","resources","currentLevel","missingSkills","developmentPriority","marketRequiredSkills","topMissingSkills"]} />
      </div>
    );
  }

  if (tool === "improve_resume") {
    const suggestions = result.suggestions ?? result.improvements ?? result.recommendations;
    const improvedBullets = result.improvedBulletPoints;
    const rewritten = result.weakSectionsRewritten ?? result.rewritten ?? result.improved ?? result.revisedBullets ?? result.revised_bullets;
    const summary = result.professionalSummary ?? result.summary ?? result.overview;
    return (
      <div className="animate-in">
        {summary && (
          <SectionCard title="Improved Professional Summary" accent="#7c5cfc">
            <p style={{ margin: 0, fontSize: "0.875rem", lineHeight: 1.7, color: "var(--text-secondary)" }}>{summary}</p>
          </SectionCard>
        )}
        {suggestions?.length > 0 && (
          <SectionCard title="Suggestions" accent="#a78bfa">
            <BulletList items={suggestions} />
          </SectionCard>
        )}
        {improvedBullets?.length > 0 && (
          <SectionCard title="Improved Bullet Points" accent="#34d399">
            <BulletList items={improvedBullets} />
          </SectionCard>
        )}
        {rewritten?.length > 0 && (
          <SectionCard title="Weak Sections Rewritten" accent="#fbbf24">
            {rewritten.map((r, i) => (
              <div key={i} style={{ marginBottom: 12 }}>
                <p style={{ fontWeight: 600, fontSize: "0.875rem", color: "var(--text-primary)", marginBottom: 4 }}>{r.section}</p>
                <p style={{ margin: 0, fontSize: "0.82rem", color: "var(--text-muted)", fontStyle: "italic" }}>{r.improvement}</p>
              </div>
            ))}
          </SectionCard>
        )}
        <FallbackExtra result={result} skip={["suggestions","improvements","recommendations","rewritten","improved","revisedBullets","revised_bullets","summary","overview","professionalSummary","improvedBulletPoints","weakSectionsRewritten"]} />
      </div>
    );
  }

  if (tool === "job_recommendations") {
    const jobs = result.topRecommendations ?? result.jobs ?? result.recommendations ?? result.roles ?? result.positions;
    const path = result.careerPath;
    const demand = result.marketDemand;
    return (
      <div className="animate-in">
        {Array.isArray(jobs) && jobs.map((job, i) => (
          <SectionCard key={i} title={job.jobTitle ?? job.title ?? job.role ?? job.position ?? `Job ${i + 1}`} accent={accents[i % accents.length]}>
            {job.matchPercentage && <KV label="Match Score" value={`${job.matchPercentage}%`} />}
            {job.reasonForMatch && <p style={{ fontSize: "0.82rem", color: "var(--text-muted)", marginTop: 6 }}>{job.reasonForMatch}</p>}
            {job.requiredMissingSkills?.length > 0 && (
              <div style={{ marginTop: 8 }}>
                <small style={{ color: "var(--text-muted)" }}>Missing Skills:</small>
                <div>{job.requiredMissingSkills.map((s, j) => <Badge key={j} color="red">{s}</Badge>)}</div>
              </div>
            )}
            {job.suggestedNextSteps?.length > 0 && (
              <div style={{ marginTop: 8 }}>
                <small style={{ color: "var(--text-muted)" }}>Next Steps:</small>
                <BulletList items={job.suggestedNextSteps} />
              </div>
            )}
          </SectionCard>
        ))}
        {path && (
          <SectionCard title="Recommended Trajectory" accent="#7c5cfc">
            <p style={{ margin: 0, fontSize: "0.875rem", color: "var(--text-secondary)" }}>{path}</p>
          </SectionCard>
        )}
        {demand && (
          <SectionCard title="Market Demand Analysis" accent="#38bdf8">
            <p style={{ margin: 0, fontSize: "0.875rem", color: "var(--text-secondary)" }}>{demand}</p>
          </SectionCard>
        )}
        <FallbackExtra result={result} skip={["jobs","recommendations","roles","positions","topRecommendations","careerPath","marketDemand"]} />
      </div>
    );
  }

  if (tool === "comprehensive") {
    return <ComprehensiveResultView result={result} />;
  }

  return <FallbackView result={result} />;
}

function ComprehensiveResultView({ result }) {
  const sections = [
    { key: "resumeAnalysis", label: "Resume", icon: "📄", subtool: "analyze_resume" },
    { key: "atsScore", label: "ATS Score", icon: "🎯", subtool: "ats_score" },
    { key: "skillGaps", label: "Skill Gaps", icon: "📊", subtool: "skill_gaps" },
    { key: "jobRecommendations", label: "Jobs", icon: "💼", subtool: "job_recommendations" },
    { key: "careerRoadmap", label: "Roadmap", icon: "🗺️", subtool: "roadmap" },
    { key: "interviewQuestions", label: "Interview", icon: "🎤", subtool: "interview_questions" },
    { key: "resumeImprovements", label: "Improve", icon: "✏️", subtool: "improve_resume" },
    { key: "coverLetter", label: "Cover Letter", icon: "💌", subtool: "cover_letter" },
    { key: "jobMatch", label: "Job Match", icon: "🔗", subtool: "job_match" },
    { key: "finalSummary", label: "Summary", icon: "✦", subtool: null },
  ];
  const available = sections.filter((s) => result[s.key]);
  const [active, setActive] = useState(available[0]?.key ?? "");
  const activeSection = sections.find((s) => s.key === active);

  return (
    <div>
      <div className="comp-tabs">
        {available.map((s) => (
          <button key={s.key} className={`comp-tab ${active === s.key ? "active" : ""}`} onClick={() => setActive(s.key)}>
            {s.icon} {s.label}
          </button>
        ))}
      </div>
      {activeSection?.subtool
        ? <ResultView tool={activeSection.subtool} result={result[active]} />
        : result[active] && (
          <SectionCard title={activeSection?.label ?? active} accent="#7c5cfc">
            {typeof result[active] === "string"
              ? <p style={{ margin: 0, fontSize: "0.875rem", lineHeight: 1.65, color: "var(--text-secondary)" }}>{result[active]}</p>
              : <pre className="rc-pre">{JSON.stringify(result[active], null, 2)}</pre>}
          </SectionCard>
        )}
    </div>
  );
}
