import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from "@modelcontextprotocol/sdk/types.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

// Import services
import { parsePDF } from "./services/parserService.js";

// Import tools
import { analyzeResume } from "./tools/analyzeResume.js";
import { calculateATSScore } from "./tools/atsScore.js";
import { matchJob } from "./tools/jobMatch.js";
import { improveResume } from "./tools/improveResume.js";
import { generateCoverLetter } from "./tools/coverLetterGenerator.js";
import { generateInterviewQuestions } from "./tools/interviewQuestions.js";
import { generateCareerRoadmap } from "./tools/careerRoadmap.js";
import { analyzeSkillGaps } from "./tools/skillGapAnalyzer.js";
import { recommendJobs } from "./tools/jobRecommendations.js";
import { generateFinalSummary, formatAnalysisReport } from "./utils/analysisUtils.js";

// Initialize MCP Server
const server = new Server(
  {
    name: "AI-Career-Coach-Agent",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Define all available tools
const tools: Tool[] = [
  {
    name: "parse_resume_pdf",
    description:
      "Parse a PDF resume file and extract text content. Returns the resume text ready for analysis.",
    inputSchema: {
      type: "object",
      properties: {
        filePath: {
          type: "string",
          description: "Absolute path to the PDF file",
        },
      },
      required: ["filePath"],
    },
  },
  {
    name: "analyze_resume",
    description:
      "Extract structured information from resume (name, email, skills, education, experience, etc.)",
    inputSchema: {
      type: "object",
      properties: {
        resumeText: {
          type: "string",
          description: "The resume content to analyze",
        },
      },
      required: ["resumeText"],
    },
  },
  {
    name: "calculate_ats_score",
    description:
      "Calculate ATS (Applicant Tracking System) friendliness score and identify issues",
    inputSchema: {
      type: "object",
      properties: {
        resumeText: {
          type: "string",
          description: "The resume content to evaluate",
        },
      },
      required: ["resumeText"],
    },
  },
  {
    name: "match_job",
    description:
      "Calculate job match percentage and identify gaps for a specific job posting",
    inputSchema: {
      type: "object",
      properties: {
        resumeText: {
          type: "string",
          description: "The resume content",
        },
        jobDescription: {
          type: "string",
          description: "The job description to match against",
        },
        jobTitle: {
          type: "string",
          description: "The title of the job position",
        },
      },
      required: ["resumeText", "jobDescription", "jobTitle"],
    },
  },
  {
    name: "improve_resume",
    description:
      "Generate resume improvement suggestions including stronger professional summary and bullet points",
    inputSchema: {
      type: "object",
      properties: {
        resumeText: {
          type: "string",
          description: "The resume content to improve",
        },
      },
      required: ["resumeText"],
    },
  },
  {
    name: "generate_cover_letter",
    description:
      "Generate a professional, ATS-friendly cover letter based on resume",
    inputSchema: {
      type: "object",
      properties: {
        resumeText: {
          type: "string",
          description: "The resume content",
        },
        jobDescription: {
          type: "string",
          description: "Optional job description for customized cover letter",
        },
        companyName: {
          type: "string",
          description: "Name of the target company",
        },
      },
      required: ["resumeText"],
    },
  },
  {
    name: "generate_interview_questions",
    description:
      "Generate HR, technical, project-based, and system design interview questions based on resume",
    inputSchema: {
      type: "object",
      properties: {
        resumeText: {
          type: "string",
          description: "The resume content",
        },
        targetRole: {
          type: "string",
          description: "Target job role for interview preparation",
        },
      },
      required: ["resumeText"],
    },
  },
  {
    name: "generate_career_roadmap",
    description:
      "Create a 6-month career development roadmap with learning goals and projects",
    inputSchema: {
      type: "object",
      properties: {
        resumeText: {
          type: "string",
          description: "The resume content",
        },
        targetRole: {
          type: "string",
          description: "Target career role (default: Senior Software Engineer)",
        },
      },
      required: ["resumeText"],
    },
  },
  {
    name: "analyze_skill_gaps",
    description:
      "Analyze skill gaps compared to market requirements and categorize by level",
    inputSchema: {
      type: "object",
      properties: {
        resumeText: {
          type: "string",
          description: "The resume content",
        },
        industry: {
          type: "string",
          description: "Target industry (default: Software Engineering)",
        },
      },
      required: ["resumeText"],
    },
  },
  {
    name: "recommend_jobs",
    description:
      "Recommend suitable job roles based on skills and experience in resume",
    inputSchema: {
      type: "object",
      properties: {
        resumeText: {
          type: "string",
          description: "The resume content",
        },
        targetLevel: {
          type: "string",
          description: "Target career level (e.g., Mid-Level, Senior)",
        },
      },
      required: ["resumeText"],
    },
  },
  {
    name: "comprehensive_analysis",
    description:
      "Run comprehensive career analysis including all tools and generate final summary",
    inputSchema: {
      type: "object",
      properties: {
        resumeText: {
          type: "string",
          description: "The resume content",
        },
        jobDescription: {
          type: "string",
          description: "Optional job description for job matching",
        },
        companyName: {
          type: "string",
          description: "Optional company name for cover letter",
        },
      },
      required: ["resumeText"],
    },
  },
];

// Tool execution handler
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  const typedArgs = args as Record<string, unknown>;
  let result: any;

  try {
    switch (name) {
      case "parse_resume_pdf":
        result = await parsePDF(typedArgs.filePath as string);
        return {
          content: [
            {
              type: "text",
              text: typeof result === "string" ? result : JSON.stringify(result),
            },
          ],
        };

      case "analyze_resume":
        result = await analyzeResume(typedArgs.resumeText as string);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };

      case "calculate_ats_score":
        result = await calculateATSScore(typedArgs.resumeText as string);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };

      case "match_job":
        result = await matchJob(
          typedArgs.resumeText as string,
          typedArgs.jobDescription as string,
          typedArgs.jobTitle as string
        );
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };

      case "improve_resume":
        result = await improveResume(typedArgs.resumeText as string);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };

      case "generate_cover_letter":
        result = await generateCoverLetter(
          typedArgs.resumeText as string,
          (typedArgs.jobDescription as string) || "",
          (typedArgs.companyName as string) || "the Company"
        );
        return {
          content: [
            {
              type: "text",
              text: result.content,
            },
          ],
        };

      case "generate_interview_questions":
        result = await generateInterviewQuestions(
          typedArgs.resumeText as string,
          (typedArgs.targetRole as string) || "Software Engineer"
        );
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };

      case "generate_career_roadmap":
        result = await generateCareerRoadmap(
          typedArgs.resumeText as string,
          (typedArgs.targetRole as string) || "Senior Software Engineer"
        );
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };

      case "analyze_skill_gaps":
        result = await analyzeSkillGaps(
          typedArgs.resumeText as string,
          (typedArgs.industry as string) || "Software Engineering"
        );
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };

      case "recommend_jobs":
        result = await recommendJobs(
          typedArgs.resumeText as string,
          (typedArgs.targetLevel as string) || "Mid-Level"
        );
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };

      case "comprehensive_analysis":
        // Run all analyses
        const resumeAnalysis = await analyzeResume(typedArgs.resumeText as string);
        const atsScore = await calculateATSScore(typedArgs.resumeText as string);
        const skillGaps = await analyzeSkillGaps(typedArgs.resumeText as string);
        const jobRecommendations = await recommendJobs(typedArgs.resumeText as string);
        const careerRoadmap = await generateCareerRoadmap(typedArgs.resumeText as string);
        const interviewQuestions = await generateInterviewQuestions(
          typedArgs.resumeText as string
        );
        const resumeImprovements = await improveResume(typedArgs.resumeText as string);
        const coverLetter = await generateCoverLetter(
          typedArgs.resumeText as string,
          (typedArgs.jobDescription as string) || "",
          (typedArgs.companyName as string) || "the Company"
        );

        const analysis = {
          resumeAnalysis,
          atsScore,
          skillGaps,
          jobRecommendations,
          careerRoadmap,
          interviewQuestions,
          resumeImprovements,
          coverLetter,
          finalSummary: await generateFinalSummary({
            resumeAnalysis,
            atsScore,
            skillGaps,
            jobRecommendations,
          }),
        };

        const report = formatAnalysisReport(analysis);

        return {
          content: [
            {
              type: "text",
              text: report,
            },
            {
              type: "text",
              text: `\n\n## Full Analysis Data\n${JSON.stringify(analysis, null, 2)}`,
            },
          ],
        };

      default:
        return {
          content: [
            {
              type: "text",
              text: `Unknown tool: ${name}`,
            },
          ],
        };
    }
  } catch (error: any) {
    return {
      content: [
        {
          type: "text",
          text: `Error executing tool ${name}: ${error.message}`,
        },
      ],
      isError: true,
    };
  }
});

// List available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return { tools };
});

// Start server with stdio transport
async function main(): Promise<void> {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("AI Career Coach Agent MCP Server started");
}

main().catch(console.error);
