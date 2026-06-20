import "../polyfills.js";
import fs from "fs";
import { PDFParse } from "pdf-parse";

export interface ParsedResume {
  text: string;
  pageCount: number;
  metadata: Record<string, any>;
}

export async function parsePDF(filePath: string): Promise<ParsedResume> {
  const parser = new PDFParse({ data: fs.readFileSync(filePath) });
  try {
    const textResult = await parser.getText();
    const infoResult = await parser.getInfo();

    return {
      text: textResult.text,
      pageCount: infoResult.total,
      metadata: infoResult.info || {},
    };
  } catch (error) {
    throw new Error(`Failed to parse PDF: ${error}`);
  } finally {
    await parser.destroy();
  }
}

export function cleanResumeText(text: string): string {
  // Remove extra whitespace
  let cleaned = text.replace(/\s+/g, " ").trim();

  // Remove special characters but keep important ones
  cleaned = cleaned.replace(/[^\w\s.@/#\-()]/g, "");

  return cleaned;
}
