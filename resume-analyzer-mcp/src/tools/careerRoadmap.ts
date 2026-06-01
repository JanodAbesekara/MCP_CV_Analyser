import { callOllama } from "../services/aiService.js";

export interface RoadmapPhase {
  month: string;
  focus: string;
  skills: string[];
  projects: string[];
  resources: string[];
}

export interface CareerRoadmap {
  duration: string;
  phases: RoadmapPhase[];
  overallGoal: string;
  successMetrics: string[];
}

export async function generateCareerRoadmap(
  resumeText: string,
  targetRole: string = "Senior Software Engineer"
): Promise<CareerRoadmap> {
  const prompt = `Create a 6-month career development roadmap for someone to become a ${targetRole}. Return ONLY JSON:
{
  "duration": "6 months",
  "overallGoal": "Clear goal for the 6-month period",
  "phases": [
    {
      "month": "Month 1-2",
      "focus": "Main focus area",
      "skills": [skills to develop],
      "projects": [projects to work on],
      "resources": [courses/resources to use]
    }
  ],
  "successMetrics": [metrics to measure progress]
}

Current Resume:
${resumeText}

Create a practical, achievable roadmap that:
- Builds on existing skills
- Fills skill gaps for the target role
- Includes realistic timelines
- Has concrete projects to build
- Lists learning resources
- Includes success metrics

Return ONLY the JSON object.`;

  try {
    const response = await callOllama(prompt);
    const roadmapData = JSON.parse(response.content);
    return roadmapData;
  } catch (error) {
    console.error("Career roadmap generation failed:", error);
    throw new Error(`Failed to generate career roadmap: ${error}`);
  }
}
