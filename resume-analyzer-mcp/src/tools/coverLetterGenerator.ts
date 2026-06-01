import { callOllama } from "../services/aiService.js";

export interface CoverLetter {
  content: string;
  jobTitle?: string;
  companyName?: string;
}

export async function generateCoverLetter(
  resumeText: string,
  jobDescription?: string,
  companyName: string = "the Company"
): Promise<CoverLetter> {
  const prompt = `Generate a professional ATS-friendly cover letter based on this resume for a Software Engineer position at ${companyName}.

Resume:
${resumeText}

${jobDescription ? `Job Description:\n${jobDescription}` : ""}

The cover letter should:
- Be professional and concise (3-4 paragraphs)
- Highlight relevant skills and projects
- Be ATS-friendly (plain text, no special formatting)
- Show enthusiasm for the role
- Include specific achievements with quantifiable results
- Have a strong opening and closing

Return ONLY the cover letter text, no additional commentary.`;

  try {
    const response = await callOllama(prompt);
    return {
      content: response.content,
      jobTitle: "Software Engineer",
      companyName: companyName,
    };
  } catch (error) {
    console.error("Cover letter generation failed:", error);
    throw new Error(`Failed to generate cover letter: ${error}`);
  }
}
