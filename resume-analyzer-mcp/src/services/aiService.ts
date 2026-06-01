import axios from "axios";
import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config();

/**
 * Retrieve Gemini API key from environment or fallback to the provided key.
 */
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
// Mistral configuration (fallback to 'MISTRAL' env variable you added)
const MISTRAL_API_KEY = process.env.MISTRAL_API_KEY || process.env.MISTRAL || "";
const MISTRAL_MODEL = process.env.MISTRAL_MODEL || "mistral-large";
/**
 * Gemini model identifier.
 */
const GEMINI_MODEL = "gemini-pro";




export interface AIResponse {
  content: string;
  model: string;
  timestamp: Date;
}

/**
 * Calls Google Gemini API via official client library.
 */
export async function callGemini(prompt: string): Promise<AIResponse> {
  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`;
    const requestBody = {
      contents: [{ role: "user", parts: [{ text: prompt }] }]
    };
    const response = await axios.post(endpoint, requestBody, { timeout: 300000 });
    const generated = response.data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    return { content: generated, model: GEMINI_MODEL, timestamp: new Date() };
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error(`Failed to communicate with Gemini API: ${error}`);
  }
}

/**
 * Calls Mistral API via Axios.
 */
export async function callMistral(prompt: string): Promise<AIResponse> {
  try {
    const endpoint = "https://api.mistral.ai/v1/chat/completions";
    const requestBody = {
      model: MISTRAL_MODEL,
      messages: [{ role: "user", content: prompt }]
    };
    const headers = {
      Authorization: `Bearer ${MISTRAL_API_KEY}`,
      "Content-Type": "application/json"
    };
    const response = await axios.post(endpoint, requestBody, { headers, timeout: 300000 });
    const generated = response.data?.choices?.[0]?.message?.content || "";
    return { content: generated, model: MISTRAL_MODEL, timestamp: new Date() };
  } catch (error: any) {
    if (error.response) {
      console.error("Mistral API Error Response Data:", error.response.data);
    }
    console.error("Mistral API Error:", error);
    const apiMsg = error.response?.data?.message || error.response?.data?.error?.message || error.message;
    throw new Error(`Failed to communicate with Mistral API: ${apiMsg}`);
  }
}

/**
 * Analyzes resume text using Gemini and returns the AI-generated report.
 */
function cleanJsonResponse(content: string): string {
  const trimmed = content.trim();
  
  // Try to match standard markdown json block: ```json ... ```
  const jsonBlockMatch = trimmed.match(/```json\s*([\s\S]*?)\s*```/i);
  if (jsonBlockMatch) {
    return jsonBlockMatch[1].trim();
  }
  
  // Try to match generic markdown code block: ``` ... ```
  const genericBlockMatch = trimmed.match(/```\s*([\s\S]*?)\s*```/);
  if (genericBlockMatch) {
    return genericBlockMatch[1].trim();
  }
  
  return trimmed;
}

// Provider selection: use Mistral if API key is present, otherwise fallback to Gemini
export const callOllama = async (prompt: string): Promise<AIResponse> => {
  let response: AIResponse;
  if (MISTRAL_API_KEY) {
    response = await callMistral(prompt);
  } else {
    response = await callGemini(prompt);
  }
  response.content = cleanJsonResponse(response.content);
  return response;
};

export async function analyzeWithAI(resumeText: string): Promise<string> {
  const systemPrompt = `You are an expert ATS Resume Analyzer, Career Coach, Technical Recruiter, and Cover Letter Writer. Analyze the provided resume and generate a comprehensive career assessment report.`;

  const prompt = `${systemPrompt}\r\n\r\nResume Content:\r\n${resumeText}\r\n\r\nPlease provide a detailed analysis covering:\r\n1. Extracted Information (Name, Email, Phone, LinkedIn, GitHub, Skills, Education, Experience)\r\n2. ATS Analysis and Score (0-100)\r\n3. Resume Quality Assessment\r\n4. Skill Gap Analysis\r\n5. Job Recommendations with match percentages\r\n6. Career Roadmap (6-month plan)\r\n7. Interview Questions (HR, Technical, Project-based, System Design)\r\n8. Resume Improvement Suggestions\r\n9. Professional Summary and Cover Letter\r\n10. Final Summary with immediate next steps`;

  const response = await callOllama(prompt);
  return response.content;
}