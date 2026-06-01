import { callOllama } from "../services/aiService.js";

export interface JobMatch {
  jobTitle: string;
  matchPercentage: number;
  strengths: string[];
  missingSkills: string[];
  recommendations: string[];
}

export async function matchJob(
  resumeText: string,
  jobDescription: string,
  jobTitle: string
): Promise<JobMatch> {
  const prompt = `Analyze how well the resume matches the job description and return ONLY JSON:
{
  "jobTitle": "${jobTitle}",
  "matchPercentage": number between 0-100,
  "strengths": [relevant skills and experience that match],
  "missingSkills": [important skills needed not found in resume],
  "recommendations": [suggestions to improve candidacy for this role]
}

Resume:
${resumeText}

Job Description:
${jobDescription}

Return ONLY the JSON object.`;

  try {
    const response = await callOllama(prompt);
    const matchData = JSON.parse(response.content);
    return matchData;
  } catch (error) {
    console.error("Job matching failed:", error);
    throw new Error(`Failed to match job: ${error}`);
  }
}