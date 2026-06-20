import { callAI } from "../services/aiService.js";
import { analyzeResume } from "../tools/analyzeResume.js";
import { calculateATSScore } from "../tools/atsScore.js";
import { matchJob } from "../tools/jobMatch.js";
import { improveResume } from "../tools/improveResume.js";
import { generateCoverLetter } from "../tools/coverLetterGenerator.js";
import { generateInterviewQuestions } from "../tools/interviewQuestions.js";
import { generateCareerRoadmap } from "../tools/careerRoadmap.js";
import { analyzeSkillGaps } from "../tools/skillGapAnalyzer.js";
import { recommendJobs } from "../tools/jobRecommendations.js";
import { generateFinalSummary } from "../utils/analysisUtils.js";
import memoryStore from "./memoryStore.js";

export interface AgentOptions {
  jobDescription?: string;
  jobTitle?: string;
  companyName?: string;
  targetRole?: string;
  industry?: string;
  targetLevel?: string;
}

export async function runAgent(
  resumeText: string,
  goal: string,
  options: AgentOptions = {},
  sessionId?: string
): Promise<any> {
  // load or create session state
  const sid = sessionId || `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
  let state: Record<string, any> = memoryStore.getSession(sid) || {
    resumeText,
    goal,
    history: [],
    results: {},
    sessionId: sid,
  };
  // ensure resumeText/goal are present
  state.resumeText = state.resumeText || resumeText;
  state.goal = state.goal || goal;

  const toolsInfo = [
    "analyze_resume",
    "calculate_ats_score",
    "analyze_skill_gaps",
    "recommend_jobs",
    "match_job",
    "improve_resume",
    "generate_cover_letter",
    "generate_interview_questions",
    "generate_career_roadmap",
  ];

  const plannerPrompt = (stateSnapshot: Record<string, any>) => {
    // few-shot examples to encourage strict JSON-only responses
    const examples = [
      {
        desc: "Initial analysis",
        response: { action: "call_tool", tool: "analyze_resume", args: {} },
      },
      {
        desc: "After analysis, ask for ATS score",
        response: { action: "call_tool", tool: "calculate_ats_score", args: {} },
      },
      {
        desc: "Finish with summary",
        response: { action: "done", summary: "Collected analysis and ATS score; ready to produce improvements." },
      },
    ];

    return `You are an agent planner that must return STRICT JSON (no explanations). Choose one action: either {"action":"call_tool","tool":"tool_name","args":{...}} or {"action":"done","summary":"..."}.

Available tools: ${JSON.stringify(toolsInfo)}

EXAMPLES:
${examples.map((e) => JSON.stringify(e.response)).join("\n")}

Context:
${JSON.stringify(stateSnapshot, null, 2)}

User goal: ${goal}

Rules:
- Return ONLY valid JSON matching one of the two action shapes.
- Do not include markdown fences or extra text.
- Use simple args objects when needed.
`;
  };

  const safeParse = (text: string): any => {
    try {
      return JSON.parse(text);
    } catch (e) {
      const match = text.match(/```json\s*([\s\S]*?)\s*```/i) || text.match(/```\s*([\s\S]*?)\s*```/);
      const candidate = match ? match[1] : text;
      try {
        return JSON.parse(candidate);
      } catch (e2) {
        return null;
      }
    }
  };

  const validatePlan = (p: any) => {
    if (!p || typeof p !== "object") return false;
    if (p.action === "done") return typeof p.summary === "string";
    if (p.action === "call_tool") {
      if (typeof p.tool !== "string") return false;
      if (!toolsInfo.includes(p.tool)) return false;
      if (p.args && typeof p.args !== "object") return false;
      return true;
    }
    return false;
  };

  const maxSteps = 10;
  for (let step = 0; step < maxSteps; step++) {
    // persist state before planning
    memoryStore.saveSession(sid, state);

    const prompt = plannerPrompt({ ...state, options });
    const planResp = await callAI(prompt);
    const plan = safeParse(planResp.content);

    if (!validatePlan(plan)) {
      // if invalid, try a simple fallback sequence and then stop
      if (!state.results.resumeAnalysis) {
        state.results.resumeAnalysis = await analyzeResume(state.resumeText);
        state.history.push({ tool: "analyze_resume", result: state.results.resumeAnalysis });
        memoryStore.saveSession(sid, state);
        continue;
      }
      if (!state.results.atsScore) {
        state.results.atsScore = await calculateATSScore(state.resumeText);
        state.history.push({ tool: "calculate_ats_score", result: state.results.atsScore });
        memoryStore.saveSession(sid, state);
        continue;
      }
      break;
    }

    if (plan.action === "done") {
      state.history.push({ planner: plan });
      state.results.finalSummary = plan.summary || "";
      memoryStore.saveSession(sid, state);
      break;
    }

    if (plan.action === "call_tool" && plan.tool) {
      const toolName: string = plan.tool;
      const args = plan.args || {};
      let output: any = null;

      const callWithRetry = async (fn: () => Promise<any>, retries = 2) => {
        let lastErr: any;
        for (let i = 0; i <= retries; i++) {
          try {
            return await fn();
          } catch (e) {
            lastErr = e;
            // small backoff
            await new Promise((r) => setTimeout(r, 200 * (i + 1)));
          }
        }
        throw lastErr;
      };

      try {
        switch (toolName) {
          case "analyze_resume":
            output = await callWithRetry(() => analyzeResume(state.resumeText));
            state.results.resumeAnalysis = output;
            break;
          case "calculate_ats_score":
            output = await callWithRetry(() => calculateATSScore(state.resumeText));
            state.results.atsScore = output;
            break;
          case "analyze_skill_gaps":
            output = await callWithRetry(() => analyzeSkillGaps(state.resumeText, args.industry || options.industry));
            state.results.skillGaps = output;
            break;
          case "recommend_jobs":
            output = await callWithRetry(() => recommendJobs(state.resumeText, args.targetLevel || options.targetLevel));
            state.results.jobRecommendations = output;
            break;
          case "match_job":
            output = await callWithRetry(() => matchJob(state.resumeText, args.jobDescription || options.jobDescription || "", args.jobTitle || options.jobTitle || ""));
            state.results.jobMatch = output;
            break;
          case "improve_resume":
            output = await callWithRetry(() => improveResume(state.resumeText));
            state.results.resumeImprovements = output;
            break;
          case "generate_cover_letter":
            output = await callWithRetry(() => generateCoverLetter(state.resumeText, args.jobDescription || options.jobDescription || "", args.companyName || options.companyName || ""));
            state.results.coverLetter = output;
            break;
          case "generate_interview_questions":
            output = await callWithRetry(() => generateInterviewQuestions(state.resumeText, args.targetRole || options.targetRole));
            state.results.interviewQuestions = output;
            break;
          case "generate_career_roadmap":
            output = await callWithRetry(() => generateCareerRoadmap(state.resumeText, args.targetRole || options.targetRole));
            state.results.careerRoadmap = output;
            break;
          default:
            output = { error: `Unknown tool: ${toolName}` };
        }
      } catch (err: any) {
        output = { error: err?.message || String(err) };
      }

      state.history.push({ tool: toolName, args, result: output });
      // persist after tool call
      memoryStore.saveSession(sid, state);
      continue;
    }

    // unknown response -> stop
    break;
  }

  // If finalSummary not set, create one from utilities
  if (!state.results.finalSummary) {
    state.results.finalSummary = await generateFinalSummary({
      resumeAnalysis: state.results.resumeAnalysis,
      atsScore: state.results.atsScore,
      skillGaps: state.results.skillGaps,
      jobRecommendations: state.results.jobRecommendations,
      careerRoadmap: state.results.careerRoadmap,
      interviewQuestions: state.results.interviewQuestions,
      resumeImprovements: state.results.resumeImprovements,
      coverLetter: state.results.coverLetter,
      finalSummary: undefined,
    } as any);
    // save final
    memoryStore.saveSession(sid, state);
  }

  return { sessionId: sid, results: state.results, history: state.history };
}

export default { runAgent };


