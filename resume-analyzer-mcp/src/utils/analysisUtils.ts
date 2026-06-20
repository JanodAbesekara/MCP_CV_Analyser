export interface ComprehensiveAnalysis {
  resumeAnalysis: any;
  atsScore: any;
  skillGaps: any;
  jobRecommendations: any;
  careerRoadmap: any;
  interviewQuestions: any;
  resumeImprovements: any;
  coverLetter: any;
  finalSummary: FinalSummary;
}

export interface FinalSummary {
  atsScore: number;
  employabilityScore: number;
  topFiveSuitableRoles: string[];
  topTenMissingSkills: string[];
  immediateNextSteps: string[];
}

export async function generateFinalSummary(
  analysis: Partial<ComprehensiveAnalysis>
): Promise<FinalSummary> {
  const atsScore = analysis.atsScore?.score || 0;
  
  const topRoles =
    analysis.jobRecommendations?.topRecommendations
      ?.slice(0, 5)
      .map((r: any) => `${r.jobTitle} (${r.matchPercentage}%)`) || [];

  const topSkills =
    analysis.skillGaps?.topMissingSkills?.slice(0, 10) || [];

  const nextSteps = [
    analysis.atsScore?.score < 70
      ? "Improve ATS score by adding missing keywords and standard sections"
      : "ATS score is good, focus on skill development",
    analysis.skillGaps?.missingSkills?.length > 5
      ? `Start learning top priority skills: ${analysis.skillGaps?.developmentPriority?.[0]?.skill}`
      : "Skills are aligned with market requirements",
    "Practice interview questions and prepare responses",
    "Update resume with improvement suggestions",
    "Build projects to close skill gaps",
  ];

  const employabilityScore = Math.round(
    (atsScore * 0.4 +
      (analysis.jobRecommendations?.topRecommendations?.[0]?.matchPercentage ||
        0) * 0.3 +
      Math.min((100 - (analysis.skillGaps?.missingSkills?.length || 0) * 5), 100) * 0.3)
  );

  return {
    atsScore,
    employabilityScore,
    topFiveSuitableRoles: topRoles,
    topTenMissingSkills: topSkills,
    immediateNextSteps: nextSteps,
  };
}

export function formatAnalysisReport(analysis: ComprehensiveAnalysis): string {
  let report = `# COMPREHENSIVE RESUME ANALYSIS REPORT\n\n`;

  report += `## Executive Summary\n`;
  report += `- **ATS Score**: ${analysis.finalSummary.atsScore}/100\n`;
  report += `- **Employability Score**: ${analysis.finalSummary.employabilityScore}%\n`;
  report += `- **Top Suitable Roles**: ${analysis.finalSummary.topFiveSuitableRoles.join(", ")}\n\n`;

  report += `## ATS Analysis\n`;
  report += `**Score**: ${analysis.atsScore.score}/100 (${analysis.atsScore.friendliness})\n`;
  report += `**Explanation**: ${analysis.atsScore.explanation}\n`;
  report += `**Missing Sections**: ${analysis.atsScore.missingSections.join(", ")}\n`;
  report += `**Formatting Issues**: ${analysis.atsScore.formattingIssues.join(", ")}\n\n`;

  report += `## Resume Information Extracted\n`;
  report += `- **Name**: ${analysis.resumeAnalysis.fullName}\n`;
  report += `- **Email**: ${analysis.resumeAnalysis.email}\n`;
  report += `- **Years of Experience**: ${analysis.resumeAnalysis.yearsOfExperience}\n`;
  report += `- **Technical Skills**: ${analysis.resumeAnalysis.technicalSkills.join(", ")}\n\n`;

  report += `## Skill Gap Analysis\n`;
  report += `**Top 10 Missing Skills**:\n`;
  analysis.finalSummary.topTenMissingSkills.forEach((skill: string) => {
    report += `- ${skill}\n`;
  });
  report += `\n`;

  report += `## Job Recommendations\n`;
  analysis.jobRecommendations.topRecommendations.slice(0, 5).forEach((job: any) => {
    report += `- **${job.jobTitle}** (${job.matchPercentage}%)\n`;
    report += `  - ${job.reasonForMatch}\n`;
  });
  report += `\n`;

  report += `## Immediate Next Steps\n`;
  analysis.finalSummary.immediateNextSteps.forEach((step: string) => {
    report += `- ${step}\n`;
  });
  report += `\n`;

  return report;
}

