import { callOllama } from "../services/aiService.js";

export interface InterviewQuestions {
  hrQuestions: string[];
  technicalQuestions: string[];
  projectBasedQuestions: string[];
  systemDesignQuestions: string[];
}

export async function generateInterviewQuestions(
  resumeText: string,
  targetRole: string = "Software Engineer"
): Promise<InterviewQuestions> {
  const prompt = `Based on this resume, generate interview questions for a ${targetRole} position. Return ONLY JSON:
{
  "hrQuestions": [10 HR/soft skills interview questions],
  "technicalQuestions": [15 technical interview questions],
  "projectBasedQuestions": [10 project-based questions from resume experience],
  "systemDesignQuestions": [5 system design questions]
}

Resume:
${resumeText}

Generate questions that:
- Are based on the candidate's experience in the resume
- Range from basic to advanced
- Test real-world problem-solving
- Are typical for the ${targetRole} role
- Include follow-up potential

Return ONLY the JSON object.`;

  try {
    const response = await callOllama(prompt);
    const questionsData = JSON.parse(response.content);
    return questionsData;
  } catch (error) {
    console.error("Interview questions generation failed:", error);
    throw new Error(`Failed to generate interview questions: ${error}`);
  }
}
