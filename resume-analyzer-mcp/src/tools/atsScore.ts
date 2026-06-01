import { callOllama } from "../services/aiService.js";

export interface ATSScoreResult {
  score: number;
  friendliness: "High" | "Medium" | "Low";
  missingKeywords: string[];
  formattingIssues: string[];
  missingSections: string[];
  explanation: string;
}

export async function calculateATSScore(
  resumeText: string
): Promise<ATSScoreResult> {
  const prompt = `Analyze the following resume for ATS (Applicant Tracking System) friendliness and return ONLY JSON:
{
  "score": number between 0-100,
  "friendliness": "High" or "Medium" or "Low",
  "missingKeywords": [list of important missing keywords],
  "formattingIssues": [list of formatting problems],
  "missingSections": [list of important missing sections],
  "explanation": "Why this score was assigned"
}

Consider:
- Standard sections (Contact, Summary, Experience, Skills, Education)
- Keyword relevance
- Formatting (no tables, columns, or graphics)
- File format compatibility
- Spacing and line breaks
- Use of standard fonts

Resume:
${resumeText}

Return ONLY the JSON object.`;

  try {
    const response = await callOllama(prompt);
    const scoreData = JSON.parse(response.content);
    return scoreData;
  } catch (error) {
    console.error("ATS scoring failed:", error);
    throw new Error(`Failed to calculate ATS score: ${error}`);
  }
}