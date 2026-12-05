import axios from "axios";

// Normalize NEXT_PUBLIC_API_URL so both "http://localhost:5000" and
// "http://localhost:5000/api" (or empty -> "/api") resolve cleanly to "<origin>/api".
function resolveApiBaseUrl() {
  const raw = (process.env.NEXT_PUBLIC_API_URL || "").trim().replace(/\/+$/, "");
  if (!raw) return "/api";
  return raw.endsWith("/api") ? raw : `${raw}/api`;
}

// Note: Do NOT hardcode Content-Type here so Axios automatically sets
// application/json for plain objects and multipart/form-data (with boundary) for FormData.
export const api = axios.create({
  baseURL: resolveApiBaseUrl(),
  timeout: 60000, // 60s to accommodate AI generation and Gemini 429 5s retry
});

export const MAX_CHAT_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

export function extractApiError(err, fallback = "Something went wrong. Check that the backend server is running and try again.") {
  if (err?.response?.data?.error) {
    return err.response.data.error;
  }
  if (err?.response?.data?.message) {
    return err.response.data.message;
  }
  if (err?.response?.status === 429) {
    return "The AI service is rate-limited right now. Wait a few seconds and try again.";
  }
  if (err?.code === "ECONNABORTED") {
    return "The request timed out while waiting for the AI. Try again.";
  }
  if (err?.request && !err?.response) {
    return `Cannot reach the backend API (${api.defaults.baseURL}). Make sure the backend server is running and NEXT_PUBLIC_API_URL is set.`;
  }
  return err?.message || fallback;
}

// =====================================================================
// PHASE 4: QUIZ
// =====================================================================

/**
 * POST /api/quiz/generate
 * Body: { sessionId }
 * Returns: { questions: [{ topic, question, options }] }
 */
export async function generateQuiz(sessionId) {
  const { data } = await api.post("/quiz/generate", { sessionId });
  return data;
}

/**
 * POST /api/quiz/submit
 * Body: { sessionId, answers: number[] }
 * Returns: { topics: [{ topic, percent }], weak: string[], strong: string[], score: string }
 */
export async function submitQuiz(sessionId, answers) {
  const { data } = await api.post("/quiz/submit", { sessionId, answers });
  return data;
}

// =====================================================================
// PHASE 5: RECOMMENDATIONS
// =====================================================================

/**
 * POST /api/recommendations
 * Body: { sessionId }
 * Returns: { recommendations: [{ topic, advice, exercise, searchKeywords }], message?: string }
 */
export async function getRecommendations(sessionId) {
  const { data } = await api.post("/recommendations", { sessionId });
  return data;
}

// =====================================================================
// CHAT (separate in-memory store from quiz/evaluation sessions)
// =====================================================================

/**
 * POST /api/chat
 * Sends multipart/form-data when a file is attached, or application/json for text only.
 * Returns: { sessionId, reply, uploaded, documents }
 */
export async function sendChatMessage({ message, sessionId, document }) {
  const trimmed = (message || "").trim();

  if (document) {
    const formData = new FormData();
    formData.append("document", document);
    if (trimmed) formData.append("message", trimmed);
    if (sessionId) formData.append("sessionId", sessionId);
    const { data } = await api.post("/chat", formData);
    return data;
  }

  const payload = { message: trimmed };
  if (sessionId) payload.sessionId = sessionId;
  const { data } = await api.post("/chat", payload);
  return data;
}

/**
 * GET /api/chat/:sessionId/history
 * Returns: { documents: string[], messages: [{ role, text }] }
 */
export async function getChatHistory(sessionId) {
  const { data } = await api.get(`/chat/${encodeURIComponent(sessionId)}/history`);
  return data;
}
