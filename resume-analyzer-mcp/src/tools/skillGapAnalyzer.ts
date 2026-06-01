import { callOllama } from "../services/aiService.js";

export interface SkillGap {
  skill: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  importance: "Critical" | "High" | "Medium" | "Low";
  resources: string[];
}

export interface SkillGapAnalysis {
  currentLevel: string;
  marketRequiredSkills: SkillGap[];
  missingSkills: SkillGap[];
  developmentPriority: SkillGap[];
  topMissingSkills: string[];
}

export async function analyzeSkillGaps(
  resumeText: string,
  industry: string = "Software Engineering"
): Promise<SkillGapAnalysis> {
  const prompt = `Analyze skill gaps for a ${industry} professional. Return ONLY JSON:
{
  "currentLevel": "Assessment of current skill level",
  "marketRequiredSkills": [
    {
      "skill": "skill name",
      "level": "Beginner|Intermediate|Advanced",
      "importance": "Critical|High|Medium|Low",
      "resources": [learning resources]
    }
  ],
  "missingSkills": [same structure as above],
  "developmentPriority": [skills to prioritize, sorted by importance],
  "topMissingSkills": [top 10 missing skills]
}

Current Resume:
${resumeText}

Analyze against modern ${industry} market requirements:
- Compare with current job market trends
- Identify missing technical skills
- Identify missing soft skills
- Assess skill levels realistically
- Prioritize by importance in job market
- Suggest learning resources

Return ONLY the JSON object.`;

  try {
    const response = await callOllama(prompt);
    const gapAnalysisData = JSON.parse(response.content);
    return gapAnalysisData;
  } catch (error) {
    console.error("Skill gap analysis failed:", error);
    throw new Error(`Failed to analyze skill gaps: ${error}`);
  }
}
