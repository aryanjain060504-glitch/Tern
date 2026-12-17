export const API_URL =
  (process.env.NEXT_PUBLIC_API_URL || "https://agent-backend-66db.onrender.com").replace(/\/+$/, "");

export function safeHref(url: string | null | undefined): string | null {
  if (!url) return null;
  return url.startsWith("https://") || url.startsWith("http://") ? url : null;
}

const TOKEN_KEY = "tern_token";
const TASK_IDS_KEY = "tern_task_ids";
const RESEARCH_IDS_KEY = "tern_research_ids";

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.sessionStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null): void {
  if (typeof window === "undefined") return;
  if (token) window.sessionStorage.setItem(TOKEN_KEY, token);
  else window.sessionStorage.removeItem(TOKEN_KEY);
}

function readIdList(key: string): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.sessionStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function pushIdList(key: string, id: string): void {
  if (typeof window === "undefined" || !id) return;
  const next = [id, ...readIdList(key).filter((x) => x !== id)].slice(0, 50);
  window.sessionStorage.setItem(key, JSON.stringify(next));
}

export const getSavedTaskIds = () => readIdList(TASK_IDS_KEY);
export const addSavedTaskId = (id: string) => pushIdList(TASK_IDS_KEY, id);
export const getSavedResearchIds = () => readIdList(RESEARCH_IDS_KEY);
export const addSavedResearchId = (id: string) => pushIdList(RESEARCH_IDS_KEY, id);

// Listeners for waking-server banner & 401 redirect.
const wakingListeners = new Set<(waking: boolean) => void>();
let unauthorizedHandler: (() => void) | null = null;

export function onWakingChange(cb: (waking: boolean) => void): () => void {
  wakingListeners.add(cb);
  return () => wakingListeners.delete(cb);
}

export function setUnauthorizedHandler(cb: () => void): void {
  unauthorizedHandler = cb;
}

function notifyWaking(waking: boolean): void {
  wakingListeners.forEach((cb) => cb(waking));
}

function friendlyErrorMessage(status: number, detail?: unknown): string {
  if (status === 401) {
    return typeof detail === "string" && detail ? detail : "Your session has expired. Please sign in again.";
  }
  if (status === 404) return "Item not found.";
  if (status === 409) return typeof detail === "string" ? detail : "This item already exists or was already handled.";
  if (status === 410) return "This action has expired.";
  if (status === 413) return "Request is too large (max 100 KB).";
  if (status === 422) return "Please check your input and try again.";
  if (status === 429) {
    return typeof detail === "string" ? detail : "Rate limit or daily limit reached. Please try again later.";
  }
  if (status >= 500) return "The server encountered an error. Please try again.";
  return typeof detail === "string" ? detail : "Request failed. Please try again.";
}

const RETRY_DELAYS_MS = [1500, 3000, 6000];

async function requestRaw(
  path: string,
  options: RequestInit = {},
  { auth = true }: { auth?: boolean } = {}
): Promise<Response> {
  const headers = new Headers(options.headers);
  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }
  if (auth) {
    const token = getToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);
  }

  let slowTimer: ReturnType<typeof setTimeout> | null = setTimeout(() => notifyWaking(true), 2500);
  try {
    for (let attempt = 0; attempt <= RETRY_DELAYS_MS.length; attempt++) {
      try {
        const res = await fetch(`${API_URL}${path}`, { ...options, headers });
        if ((res.status === 502 || res.status === 503 || res.status === 504) && attempt < RETRY_DELAYS_MS.length) {
          notifyWaking(true);
          await new Promise((r) => setTimeout(r, RETRY_DELAYS_MS[attempt]));
          continue;
        }
        return res;
      } catch {
        if (attempt < RETRY_DELAYS_MS.length) {
          notifyWaking(true);
          await new Promise((r) => setTimeout(r, RETRY_DELAYS_MS[attempt]));
          continue;
        }
        throw new ApiError(0, "Unable to reach the server. Please try again in a moment.");
      }
    }
    throw new ApiError(0, "Unable to reach the server.");
  } finally {
    if (slowTimer) clearTimeout(slowTimer);
    notifyWaking(false);
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  opts?: { auth?: boolean }
): Promise<T> {
  const res = await requestRaw(path, options, opts);
  const text = await res.text();
  let data: Record<string, unknown> | null = null;
  try {
    data = text ? (JSON.parse(text) as Record<string, unknown>) : null;
  } catch {
    data = null;
  }

  if (!res.ok) {
    if (res.status === 401 && opts?.auth !== false) {
      setToken(null);
      unauthorizedHandler?.();
    }
    throw new ApiError(res.status, friendlyErrorMessage(res.status, data?.detail));
  }
  return data as T;
}

// --- Types matching backend/main.py ---

export interface HealthResponse {
  status: string;
  database: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
}

export interface RegisterResponse {
  id: string;
  email: string;
  access_token: string;
  token_type: string;
}

export interface Task {
  id: string;
  goal: string;
  status: string;
  user_id: string;
  created_at: string;
}

export interface ActionItem {
  id: string;
  user_id: string;
  type: string;
  summary: string;
  screenshot_path: string | null;
  result_screenshot_path: string | null;
  status: "pending" | "approved" | "rejected" | "expired" | string;
  created_at: string;
  expires_at: string;
}

export interface WatchCreateInput {
  url: string;
  target_type: "selector" | "instruction";
  check_target: string;
  condition: "price_below" | "text_changed" | "text_appears";
  threshold?: number;
  match_text?: string;
  interval_minutes: number;
}

export interface Watch {
  id: string;
  user_id: string;
  url: string;
  target_type: "selector" | "instruction";
  check_target: string;
  condition: "price_below" | "text_changed" | "text_appears";
  threshold: number | null;
  match_text: string | null;
  interval_minutes: number;
  last_value: string | null;
  status: string;
  created_at: string;
}

export interface BriefCreateInput {
  urls: string[];
  run_time: string;
  timezone: string;
}

export interface Brief {
  id: string;
  user_id: string;
  urls: string[];
  run_time: string;
  timezone: string;
  last_summary: string | null;
  next_run_at: string;
  created_at: string;
}

export interface ResearchSource {
  id: string;
  research_id: string;
  url: string;
  text: string;
  screenshot_path: string;
  created_at: string;
}

export interface Research {
  id: string;
  user_id: string;
  question: string;
  status: string;
  answer: string | null;
  created_at: string;
  sources?: ResearchSource[];
}

export interface TelegramLinkCode {
  code: string;
  expires_at: string;
}

export interface SavedSession {
  id: string;
  user_id: string;
  domain: string;
  created_at: string;
  expires_at: string;
}

// --- Typed API Client ---

export const apiClient = {
  health: () => request<HealthResponse>("/health", { method: "GET" }, { auth: false }),

  register: (email: string, password: string) =>
    request<RegisterResponse>(
      "/auth/register",
      { method: "POST", body: JSON.stringify({ email, password }) },
      { auth: false }
    ),

  login: (email: string, password: string) =>
    request<LoginResponse>(
      "/auth/login",
      { method: "POST", body: JSON.stringify({ email, password }) },
      { auth: false }
    ),

  createTask: (goal: string) =>
    request<Task>("/tasks", { method: "POST", body: JSON.stringify({ goal }) }),

  getTask: (taskId: string) =>
    request<Task>(`/tasks/${encodeURIComponent(taskId)}`, { method: "GET" }),

  listActions: () => request<ActionItem[]>("/actions", { method: "GET" }),

  approveAction: (actionId: string) =>
    request<ActionItem>(`/actions/${encodeURIComponent(actionId)}/approve`, { method: "POST" }),

  rejectAction: (actionId: string) =>
    request<ActionItem>(`/actions/${encodeURIComponent(actionId)}/reject`, { method: "POST" }),

  createWatch: (body: WatchCreateInput) =>
    request<Watch>("/watches", { method: "POST", body: JSON.stringify(body) }),

  listWatches: () => request<Watch[]>("/watches", { method: "GET" }),

  pauseWatch: (watchId: string) =>
    request<Watch>(`/watches/${encodeURIComponent(watchId)}/pause`, { method: "POST" }),

  deleteWatch: (watchId: string) =>
    request<{ deleted: boolean }>(`/watches/${encodeURIComponent(watchId)}`, { method: "DELETE" }),

  createBrief: (body: BriefCreateInput) =>
    request<Brief>("/briefs", { method: "POST", body: JSON.stringify(body) }),

  listBriefs: () => request<Brief[]>("/briefs", { method: "GET" }),

  deleteBrief: (briefId: string) =>
    request<{ deleted: boolean }>(`/briefs/${encodeURIComponent(briefId)}`, { method: "DELETE" }),

  createResearch: (question: string) =>
    request<Research>("/research", { method: "POST", body: JSON.stringify({ question }) }),

  getResearch: (researchId: string) =>
    request<Research>(`/research/${encodeURIComponent(researchId)}`, { method: "GET" }),

  exportResearchCsv: async (researchId: string): Promise<Blob> => {
    const res = await requestRaw(`/research/${encodeURIComponent(researchId)}/export`, { method: "GET" });
    if (!res.ok) {
      if (res.status === 401) {
        setToken(null);
        unauthorizedHandler?.();
      }
      throw new ApiError(res.status, friendlyErrorMessage(res.status));
    }
    return res.blob();
  },

  createTelegramLinkCode: () =>
    request<TelegramLinkCode>("/telegram/link-code", { method: "POST" }),

  listSessions: () => request<SavedSession[]>("/sessions", { method: "GET" }),

  deleteSession: (sessionId: string) =>
    request<{ deleted: boolean }>(`/sessions/${encodeURIComponent(sessionId)}`, { method: "DELETE" }),
};
