import { callOllama } from "../services/aiService.js";

export interface ResumeAnalysis {
  fullName: string;
  email: string;
  phone: string;
  linkedin: string;
  github: string;
  technicalSkills: string[];
  softSkills: string[];
  education: string[];
  certifications: string[];
  experience: string[];
  yearsOfExperience: number;
  summary: string;
}

export async function analyzeResume(
  resumeText: string
): Promise<ResumeAnalysis> {
  const prompt = `Extract the following information from the resume and return as JSON:
{
  "fullName": "Full name",
  "email": "Email",
  "phone": "Phone",
  "linkedin": "LinkedIn URL or name",
  "github": "GitHub URL or username",
  "technicalSkills": [list of technical skills],
  "softSkills": [list of soft skills],
  "education": [list of education entries],
  "certifications": [list of certifications],
  "experience": [list of work experience],
  "yearsOfExperience": number,
  "summary": "Brief professional summary"
}

Resume:
${resumeText}

Return ONLY the JSON object.`;

  try {
    const response = await callOllama(prompt);
    const analysisData = JSON.parse(response.content);
    return analysisData;
  } catch (error) {
    console.error("Resume analysis failed:", error);
    throw new Error(`Failed to analyze resume: ${error}`);
  }
}