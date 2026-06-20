import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

dotenv.config();

import { parsePDF } from "./services/parserService.js";

import { analyzeResume } from "./tools/analyzeResume.js";
import { calculateATSScore } from "./tools/atsScore.js";
import { matchJob } from "./tools/jobMatch.js";
import { improveResume } from "./tools/improveResume.js";
import { generateCoverLetter } from "./tools/coverLetterGenerator.js";
import { generateInterviewQuestions } from "./tools/interviewQuestions.js";
import { generateCareerRoadmap } from "./tools/careerRoadmap.js";
import { analyzeSkillGaps } from "./tools/skillGapAnalyzer.js";
import { recommendJobs } from "./tools/jobRecommendations.js";
import { generateFinalSummary } from "./utils/analysisUtils.js";
import { runAgent } from "./agent/agentService.js";


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");

const app = express();
const PORT = process.env.PORT || 3001;

app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") {
    res.sendStatus(204);
    return;
  }
  next();
});

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

const uploadDir = path.join(projectRoot, "uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadDir),
    filename: (_req, file, cb) => {
      const suffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      cb(null, file.fieldname + "-" + suffix + path.extname(file.originalname));
    },
  }),
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === "application/pdf") cb(null, true);
    else cb(new Error("Only PDF files are allowed."));
  },
  limits: { fileSize: 10 * 1024 * 1024 },
});

const deleteFile = (p: string) => fs.unlink(p, () => {});

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    message: "AI Career Coach API is running",
    aiModel: process.env.MISTRAL_API_KEY ? (process.env.MISTRAL_MODEL || "mistral-large") : "gemini-pro",
  });
});

app.post("/api/upload", upload.single("resume"), async (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: "No resume PDF file uploaded." });
    return;
  }
  const tempPath = req.file.path;
  try {
    const parsed = await parsePDF(tempPath);
    res.json({
      success: true,
      filename: req.file.originalname,
      text: parsed.text,
      pageCount: parsed.pageCount,
      metadata: parsed.metadata,
    });
  } catch (err: any) {
    console.error("PDF parse error:", err);
    res.status(500).json({ error: `Failed to parse PDF: ${err.message}` });
  } finally {
    deleteFile(tempPath);
  }
});

app.post("/api/analyze", async (req, res) => {
  const {
    tool,
    resumeText,
    jobDescription = "",
    jobTitle = "Software Engineer",
    companyName = "the Company",
    targetRole = "Senior Software Engineer",
    industry = "Software Engineering",
    targetLevel = "Mid-Level",
  } = req.body;

  if (!resumeText) {
    res.status(400).json({ error: "resumeText is required." });
    return;
  }

  try {
    let result: unknown;

    switch (tool) {
      case "analyze_resume":
        result = await analyzeResume(resumeText);
        break;

      case "ats_score":
        result = await calculateATSScore(resumeText);
        break;

      case "job_match":
        if (!jobDescription || !jobTitle) {
          res.status(400).json({ error: "jobTitle and jobDescription are required." });
          return;
        }
        result = await matchJob(resumeText, jobDescription, jobTitle);
        break;

      case "improve_resume":
        result = await improveResume(resumeText);
        break;

      case "cover_letter":
        result = await generateCoverLetter(resumeText, jobDescription, companyName);
        break;

      case "interview_questions":
        result = await generateInterviewQuestions(resumeText, targetRole);
        break;

      case "roadmap":
        result = await generateCareerRoadmap(resumeText, targetRole);
        break;

      case "skill_gaps":
        result = await analyzeSkillGaps(resumeText, industry);
        break;

      case "job_recommendations":
        result = await recommendJobs(resumeText, targetLevel);
        break;

      case "comprehensive": {
        const [
          resumeAnalysis,
          atsScore,
          skillGaps,
          jobRecommendations,
          careerRoadmap,
          interviewQuestions,
          resumeImprovements,
          coverLetter,
        ] = await Promise.all([
          analyzeResume(resumeText),
          calculateATSScore(resumeText),
          analyzeSkillGaps(resumeText, industry),
          recommendJobs(resumeText, targetLevel),
          generateCareerRoadmap(resumeText, targetRole),
          generateInterviewQuestions(resumeText, targetRole),
          improveResume(resumeText),
          generateCoverLetter(resumeText, jobDescription, companyName),
        ]);

        const jobMatch = jobDescription
          ? await matchJob(resumeText, jobDescription, jobTitle)
          : null;

        const finalSummary = await generateFinalSummary({
          resumeAnalysis,
          atsScore,
          skillGaps,
          jobRecommendations,
        });

        result = {
          resumeAnalysis,
          atsScore,
          skillGaps,
          jobRecommendations,
          careerRoadmap,
          interviewQuestions,
          resumeImprovements,
          coverLetter,
          jobMatch,
          finalSummary,
        };
        break;
      }

      default:
        res.status(400).json({ error: `Unknown tool: "${tool}"` });
        return;
    }

    res.json({ success: true, result });
  } catch (err: any) {
    console.error(`Tool "${tool}" error:`, err);
    res.status(500).json({ error: `Analysis failed: ${err.message}` });
  }
});

app.post("/api/agent", async (req, res) => {
  const { resumeText, goal, jobDescription, jobTitle, companyName, targetRole, industry, targetLevel, sessionId } = req.body;

  if (!resumeText || !goal) {
    res.status(400).json({ error: "resumeText and goal are required." });
    return;
  }

  try {
    const result = await runAgent(resumeText, goal, {
      jobDescription,
      jobTitle,
      companyName,
      targetRole,
      industry,
      targetLevel,
    }, sessionId);

    res.json({ success: true, ...result });
  } catch (err: any) {
    console.error("Agent execution error:", err);
    res.status(500).json({ error: err?.message || String(err) });
  }
});

app.listen(PORT, () => {
  console.log(`✅ AI Career Coach API running → http://localhost:${PORT}`);
  console.log(`   Gemini Model: gemini-pro`);
});

