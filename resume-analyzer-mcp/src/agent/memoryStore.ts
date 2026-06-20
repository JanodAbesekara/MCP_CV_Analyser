import fs from "fs";
import path from "path";

const dataDir = path.join(process.cwd(), "data");
const sessionsFile = path.join(dataDir, "sessions.json");

function ensureStore() {
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  if (!fs.existsSync(sessionsFile)) fs.writeFileSync(sessionsFile, JSON.stringify({}), "utf8");
}

function readAll(): Record<string, any> {
  ensureStore();
  try {
    const raw = fs.readFileSync(sessionsFile, "utf8");
    return JSON.parse(raw || "{}");
  } catch (e) {
    return {};
  }
}

function writeAll(data: Record<string, any>) {
  ensureStore();
  fs.writeFileSync(sessionsFile, JSON.stringify(data, null, 2), "utf8");
}

export function getSession(sessionId: string): any | null {
  const all = readAll();
  return all[sessionId] || null;
}

export function saveSession(sessionId: string, value: any) {
  const all = readAll();
  all[sessionId] = value;
  writeAll(all);
}

export function createSession(sessionId: string, initial: any = {}) {
  const all = readAll();
  all[sessionId] = initial;
  writeAll(all);
  return initial;
}

export default { getSession, saveSession, createSession };


