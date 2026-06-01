import { callOllama } from "../services/aiService.js";

export interface ResumeSuggestions {
  professionalSummary: string;
  improvedBulletPoints: string[];
  weakSectionsRewritten: {
    section: string;
    improvement: string;
  }[];
  suggestions: string[];
}

export async function improveResume(
  resumeText: string
): Promise<ResumeSuggestions> {
  const prompt = `Analyze this resume and suggest improvements. Return ONLY JSON:
{
  "professionalSummary": "A stronger professional summary",
  "improvedBulletPoints": [list of achievement-based bullet points],
  "weakSectionsRewritten": [
    {
      "section": "Section name",
      "improvement": "Improved version"
    }
  ],
  "suggestions": [list of specific suggestions]
}

Resume:
${resumeText}

Focus on:
- Making it ATS-friendly
- Adding quantifiable results
- Highlighting achievements not just duties
- Strong action verbs
- Relevant keywords

Return ONLY the JSON object.`;

  try {
    const response = await callOllama(prompt);
    const suggestionsData = JSON.parse(response.content);
    return suggestionsData;
  } catch (error) {
    console.error("Resume improvement failed:", error);
    throw new Error(`Failed to improve resume: ${error}`);
  }
}