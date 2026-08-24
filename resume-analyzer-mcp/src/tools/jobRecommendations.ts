import { callAI } from "../services/aiService.js";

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
- MERN Stack Developer
- PHP Developer
- Laravel Developer
- Python Developer
- .NET Developer
- WordPress Developer
- Ruby on Rails Developer
- Django Developer
- Flask Developer
- Express.js Developer
- Software Engineer
- QA Engineer
- Angular Developer
- AI Engineer
- React Developer
- Node.js Developer
- Next.js Developer
- Nuxt.js Developer
- Vue.js Developer
- Svelte.js Developer
- Solutions Architect
- Machine Learning Engineer
- AI Engineer
- Data Scientist
- Mobile Developer (Android/iOS/React Native/Flutter)
- UI/UX Designer
- Product Manager
- DevOps Engineer
- Solutions Architect
- Cybersecurity Analyst
- QA Engineer
- Big Data Engineer
- Cloud Engineer (AWS/Azure/GCP)
- Blockchain Developer
- Game Developer
- Embedded Systems Engineer
- Robotics Engineer
- Machine Learning Engineer
- AI Engineer
- Data Scientist
- Mobile Developer (Android/iOS/React Native/Flutter)
- UI/UX Designer
- Product Manager
- DevOps Engineer
- Solutions Architect
- Cybersecurity Analyst
- QA Engineer
- Big Data Engineer
- Cloud Engineer (AWS/Azure/GCP)
- Blockchain Developer
- Game Developer
- Embedded Systems Engineer
- Robotics Engineer
- AI Engineer
- Data Scientist
- Mobile Developer (Android/iOS/React Native/Flutter)
- UI/UX Designer
- Product Manager
- DevOps Engineer
- Solutions Architect
- Cybersecurity Analyst
- QA Engineer
- Big Data Engineer
- Cloud Engineer (AWS/Azure/GCP)
- Blockchain Developer
- Game Developer
- Embedded Systems Engineer
- Robotics Engineer
- Machine Learning Engineer
- AI Engineer
- Data Scientist
- Mobile Developer (Android/iOS/React Native/Flutter)
- UI/UX Designer
- Product Manager
- DevOps Engineer
- Solutions Architect
- Cybersecurity Analyst
- QA Engineer
- Big Data Engineer
- Cloud Engineer (AWS/Azure/GCP)
- Blockchain Developer
- Game Developer
- Embedded Systems Engineer
- Robotics Engineer



For ${targetLevel} professionals:
- Match based on experience and skills
- Identify top 5-7 most suitable roles
- Assess skill alignment percentage
- Note missing critical skills
- Provide actionable next steps

Return ONLY the JSON object.`;

  try {
    const response = await callAI(prompt);
    const recommendationsData = JSON.parse(response.content);
    return recommendationsData;
  } catch (error) {
    console.error("Job recommendations failed:", error);
    throw new Error(`Failed to generate job recommendations: ${error}`);
  }
}


