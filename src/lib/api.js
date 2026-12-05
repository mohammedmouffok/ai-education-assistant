import axios from "axios";

// Normalize NEXT_PUBLIC_API_URL (defaults to local Express backend on port 5000):
// - Phases 1-5 live under /api/...
// - Chat lives at /chat and /chat/:sessionId/history (without /api)
const rawBase = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").trim().replace(/\/+$/, "");
export const SERVER_BASE_URL = rawBase.replace(/\/api$/, "");
export const API_BASE_URL = `${SERVER_BASE_URL}/api`;

export const MAX_CHAT_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

// Do NOT hardcode Content-Type: application/json here so FormData uploads
// automatically get multipart/form-data with the proper boundary.
export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000, // AI endpoints may retry once after 5s on Gemini 429
});

export const chatApi = axios.create({
  baseURL: SERVER_BASE_URL,
  timeout: 60000,
});

export function getApiErrorMessage(err, fallback = "Something went wrong. Please try again.") {
  const serverMsg = err?.response?.data?.error || err?.response?.data?.message;
  if (typeof serverMsg === "string" && serverMsg.trim()) return serverMsg;
  if (err?.code === "ECONNABORTED") return "The request timed out. The AI service may be busy — try again.";
  if (err?.response?.status === 429) return "The AI service is temporarily rate-limited. Wait a moment and retry.";
  if (!err?.response) return `Could not reach the backend server (${SERVER_BASE_URL}). Make sure it is running.`;
  return fallback;
}

export function validateChatFile(file) {
  if (!file) return null;
  const isPdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
  const isText =
    file.type.startsWith("text/") ||
    /\.(txt|md|csv|json|js|ts|py|html|css|xml|log|yaml|yml)$/i.test(file.name);
  if (!isPdf && !isText) {
    return "Only PDF or text files are supported";
  }
  if (file.size === 0) {
    return "File is empty or unreadable";
  }
  if (file.size > MAX_CHAT_FILE_BYTES) {
    return "File exceeds the 10 MB limit";
  }
  return null;
}

// =====================================================================
// HEALTH
// =====================================================================

export async function checkBackendHealth() {
  const { data } = await api.get("/health");
  return data;
}

// =====================================================================
// PHASE 1: UPLOAD DOCUMENT (starts an evaluation/quiz session)
// =====================================================================

export async function uploadStudyDocument(file) {
  const formData = new FormData();
  formData.append("document", file);
  const { data } = await api.post("/upload", formData);
  return data; // { sessionId, characters, filename }
}

// =====================================================================
// PHASE 2: EVALUATION
// =====================================================================

export async function startEvaluation(sessionId) {
  const { data } = await api.post("/evaluation/start", { sessionId });
  return data; // { title, topics, questions }
}

export async function submitEvaluation(sessionId, answers) {
  const { data } = await api.post("/evaluation/submit", { sessionId, answers });
  return data; // { topics, weak, strong, score, review }
}

// =====================================================================
// PHASE 3: LEARNING ROADMAP
// =====================================================================

export async function getRoadmap(sessionId) {
  const { data } = await api.post("/learning/roadmap", { sessionId });
  return data; // { roadmap }
}

export async function explainStep(sessionId, stepIndex) {
  const { data } = await api.post("/learning/explain", { sessionId, stepIndex });
  return data; // { step, explanation }
}

// =====================================================================
// PHASE 4: QUIZ
// =====================================================================

export async function generateQuiz(sessionId) {
  const { data } = await api.post("/quiz/generate", { sessionId });
  return data; // { questions }
}

export async function submitQuiz(sessionId, answers) {
  const { data } = await api.post("/quiz/submit", { sessionId, answers });
  return data; // { topics, weak, strong, score }
}

// =====================================================================
// PHASE 5: RECOMMENDATIONS
// =====================================================================

export async function fetchRecommendations(sessionId) {
  const { data } = await api.post("/recommendations", { sessionId });
  return data; // { message?, recommendations }
}

// =====================================================================
// CHAT (POST /chat and GET /chat/:sessionId/history — separate store)
// =====================================================================

export async function sendChatMessage({ message = "", sessionId = null, document = null }) {
  const trimmed = message.trim();

  if (document) {
    const formData = new FormData();
    if (trimmed) formData.append("message", trimmed);
    if (sessionId) formData.append("sessionId", sessionId);
    formData.append("document", document);
    const { data } = await chatApi.post("/chat", formData);
    return data;
  }

  const payload = { message: trimmed };
  if (sessionId) payload.sessionId = sessionId;
  const { data } = await chatApi.post("/chat", payload);
  return data;
}

export async function getChatHistory(sessionId) {
  const { data } = await chatApi.get(`/chat/${encodeURIComponent(sessionId)}/history`);
  return data;
}
