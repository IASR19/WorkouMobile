import { Platform } from "react-native";

// EXPO_PUBLIC_ variables are inlined at build time by Expo SDK 49+
// Falls back to platform-appropriate localhost if not set
const ENV_URL = process.env.EXPO_PUBLIC_API_URL;
const API_BASE_URL =
  ENV_URL ??
  (Platform.OS === "android"
    ? "http://10.0.2.2:3001/api"
    : "http://localhost:3001/api");

let currentToken = "";
let currentUser: any = null;

export function setAuthToken(token: string, user: any) {
  currentToken = token;
  currentUser = user;
}

export function clearAuth() {
  currentToken = "";
  currentUser = null;
}

export function getCurrentUser() {
  return currentUser;
}

async function request(path: string, options?: RequestInit) {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(currentToken ? { Authorization: `Bearer ${currentToken}` } : {}),
      ...(options?.headers ?? {}),
    },
  });
  const data = await res.json();
  if (!res.ok) throw { status: res.status, response: { data } };
  return data;
}

const get = (path: string) => request(path);
const post = (path: string, body: object) =>
  request(path, { method: "POST", body: JSON.stringify(body) });
const patch = (path: string, body: object) =>
  request(path, { method: "PATCH", body: JSON.stringify(body) });
const del = (path: string) => request(path, { method: "DELETE" });

export const api = {
  async login(email: string, password: string, role: string) {
    return post("/auth/login", { email, password, role });
  },

  async register(
    name: string,
    email: string,
    password: string,
    role: string,
    companyData?: {
      companyName?: string;
      companyCNPJ?: string;
      companyWebsite?: string;
      companyIndustry?: string;
      plan?: string;
    },
  ) {
    return post("/auth/register", {
      name,
      email,
      password,
      role,
      ...companyData,
    });
  },

  async getCandidateProfile() {
    return get("/candidates/me");
  },

  async getCandidateQueue() {
    return get("/matches/candidate");
  },

  async getRecruiterQueue(jobId: string) {
    return get(`/matches/recruiter/${jobId}`);
  },

  async swipeJob(matchId: string, decision: "approved" | "skipped") {
    return patch(`/matches/${matchId}/candidate-decision`, { decision });
  },

  async swipeCandidate(matchId: string, decision: "approved" | "skipped") {
    return patch(`/matches/${matchId}/recruiter-decision`, { decision });
  },

  async undoSwipe(matchId: string, role: "recruiter" | "candidate") {
    return post(`/matches/${matchId}/undo`, { role });
  },

  async getJobs() {
    return get("/jobs");
  },

  async getConversations() {
    return get("/conversations");
  },

  async getMessages(convId: string) {
    return get(`/conversations/${convId}/messages`);
  },

  async sendMessage(convId: string, body: string) {
    return post(`/conversations/${convId}/messages`, { body });
  },

  // Company / Recruiter management
  async getMyCompany() {
    return get("/companies/me");
  },

  async getMyRecruiterProfile() {
    return get("/companies/me/profile");
  },

  async getSeats() {
    return get("/companies/me/seats");
  },

  async addSeat(dto: { name: string; email: string; password: string }) {
    return post("/companies/me/seats", dto);
  },

  async removeSeat(profileId: string) {
    return del(`/companies/me/seats/${profileId}`);
  },

  async subscribeToPlan(dto: {
    plan: string;
    cardNumber: string;
    cardName: string;
    cardExpiry: string;
    cardCvv: string;
  }) {
    return post("/companies/me/subscribe", dto);
  },

  async buyExtraJob(profileId: string, cardLast4?: string) {
    return post(`/companies/me/seats/${profileId}/extra-job`, { cardLast4 });
  },

  async getBillingRecords() {
    return get("/companies/me/billing");
  },
};
