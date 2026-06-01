import { callOllama } from "../services/aiService.js";

export interface JobRecommendation {
  jobTitle: string;
  matchPercentage: number;
  reasonForMatch: string;
  requiredMissingSkills: string[];
  suggestedNextSteps: string[];
}

export interface JobRecommendations {
  topRecommendations: JobRecommendation[];
  careerPath: string;
  marketDemand: string;
}

export async function recommendJobs(
  resumeText: string,
  targetLevel: string = "Mid-Level"
): Promise<JobRecommendations> {
  const prompt = `Recommend suitable job roles based on this resume. Return ONLY JSON:
{
  "topRecommendations": [
    {
      "jobTitle": "Job title",
      "matchPercentage": number 0-100,
      "reasonForMatch": "Why this role matches",
      "requiredMissingSkills": [skills needed],
      "suggestedNextSteps": [steps to land this role]
    }
  ],
  "careerPath": "Recommended career trajectory",
  "marketDemand": "Current market demand analysis"
}

Current Resume:
${resumeText}

Consider these roles:
- Software Engineer
- Full Stack Engineer
- Backend Engineer
- Frontend Engineer
- Java Developer
- Spring Boot Developer
- Cloud Engineer (AWS/Azure/GCP)
- DevOps Engineer
- AI/ML Engineer
- Security Engineer
- Data Engineer
- Solutions Architect

For ${targetLevel} professionals:
- Match based on experience and skills
- Identify top 5-7 most suitable roles
- Assess skill alignment percentage
- Note missing critical skills
- Provide actionable next steps

Return ONLY the JSON object.`;

  try {
    const response = await callOllama(prompt);
    const recommendationsData = JSON.parse(response.content);
    return recommendationsData;
  } catch (error) {
    console.error("Job recommendations failed:", error);
    throw new Error(`Failed to generate job recommendations: ${error}`);
  }
}
