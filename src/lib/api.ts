import type {
  Build,
  Builder,
  BuildRequestPayload,
  BuyerDashboardResponse,
  BuilderDashboardResponse,
  AuthResponse,
  BuildRequest,
  Proposal,
  AdminOverview,
} from "@/lib/types";
import { getAccessToken } from "@/lib/auth";
import { toast } from "@/components/ui/sonner";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const getResponseMessage = (payload: unknown): string | undefined => {
  if (!payload || typeof payload !== "object") {
    return undefined;
  }

  const maybeMessage = (payload as { message?: unknown }).message;
  return typeof maybeMessage === "string" ? maybeMessage : undefined;
};

const request = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const accessToken = getAccessToken();

  const headers: Record<string, string> = {
    ...(init?.headers as Record<string, string>),
  };

  // Add Authorization AFTER spreading init.headers
  if (accessToken) {
    headers["Authorization"] = `Bearer ${accessToken}`;
  }

  // Only add content-type if NOT FormData
  if (!(init?.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
  });

  const payload = await response.json().catch(() => ({}));
  const messageFromApi = getResponseMessage(payload);
  if (!response.ok) {
    toast.error(messageFromApi || "Request failed");
    throw new Error(messageFromApi || "Request failed");
  }

  toast.success(messageFromApi || "Request succeeded");
  return payload as T;
};


export const getBuilds = (params: {
  q?: string;
  tag?: string;
  sort?: string;
}) => {
  const searchParams = new URLSearchParams();
  if (params.q) searchParams.set("q", params.q);
  if (params.tag) searchParams.set("tag", params.tag);
  if (params.sort) searchParams.set("sort", params.sort);
  return request<Build[]>(`/builds?${searchParams.toString()}`);
};

export const getBuildById = (id: string) => request<Build>(`/builds/${id}`);

export const getBuilders = (params: { q?: string; sort?: string }) => {
  const searchParams = new URLSearchParams();
  if (params.q) searchParams.set("q", params.q);
  if (params.sort) searchParams.set("sort", params.sort);
  return request<Builder[]>(`/builders?${searchParams.toString()}`);
};

export const getBuilderById = (id: string) => request<Builder>(`/builders/${id}`);

// lib/api.ts
export const createBuildRequest = (payload: BuildRequestPayload | FormData) => {
  // Check if payload is FormData
  const isFormData = payload instanceof FormData;
  
  return request<{ message: string; request: unknown }>("/requests", {
    method: "POST",
    // Don't set Content-Type header for FormData
    headers: isFormData ? {} : { "Content-Type": "application/json" },
    body: isFormData ? payload : JSON.stringify(payload),
  });
};

export const getBuyerDashboard = () =>
  request<BuyerDashboardResponse>("/dashboard/buyer");

export const getBuilderDashboard = () =>
  request<BuilderDashboardResponse>("/dashboard/builder");

export const updateBuilderProfile = (payload: {
  name?: string;
  specialty?: string;
  experienceYears?: number;
  location?: string;
  phone?: string;
  whatsapp?: string;
  languages?: string;
  services?: string;
  bio?: string;
  responseTime?: string;
  startingAt?: number;
  completionRate?: string;
  avgDelivery?: string;
  repeatClients?: string;
} | FormData) => {
  const isFormData = payload instanceof FormData;
  return (
  request<{ message: string; builder: Builder }>("/builders/profile", {
    method: "PATCH",
    headers: isFormData ? {} : { "Content-Type": "application/json" },
    body: isFormData ? payload : JSON.stringify(payload),
  })
  );
};

export const signup = (payload: {
  username: string;
  email: string;
  password: string;
  role: "buyer" | "builder" | "admin";
}) =>
  request<AuthResponse>("/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const signin = (payload: { identifier: string; password: string }) =>
  request<AuthResponse>("/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const signout = (refreshToken: string) =>
  request<{ message: string }>("/logout", {
    method: "POST",
    body: JSON.stringify({ token: refreshToken }),
  });

export const getBuildRequests = (params?: { status?: string; buyerId?: string }) => {
  const searchParams = new URLSearchParams();
  if (params?.status) searchParams.set("status", params.status);
  if (params?.buyerId) searchParams.set("buyerId", params.buyerId);
  return request<BuildRequest[]>(`/requests?${searchParams.toString()}`);
};

export const getProposals = (requestId?: string) => {
  const query = requestId ? `?requestId=${requestId}` : "";
  return request<Proposal[]>(`/proposals${query}`);
};

export const submitProposal = (requestId: string, payload: {
  builderId: string;
  builder: string;
  price: number;
  delivery: string;
  specs: string;
  partsList: string[];
  eta: string;
  message: string;
}) =>
  request<{ message: string; proposal: Proposal }>(`/requests/${requestId}/proposals`, {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const acceptProposal = (proposalId: string) =>
  request<{ message: string }>(`/proposals/${proposalId}/accept`, { method: "POST" });

export const updateOrderStatus = (orderId: string, status: string) =>
  request<{ message: string }>(`/orders/${orderId}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });

export const sendMessage = (payload: {
  fromId: string;
  toId: string;
  fromName: string;
  toName: string;
  text: string;
}) =>
  request<{ message: string }>("/messages", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const getAdminOverview = () => request<AdminOverview>("/admin/overview");

export const adminApproveBuilder = (userId: string) =>
  request<{ message: string }>(`/admin/builders/${userId}/approve`, {
    method: "PATCH",
  });

export const adminUpdateUserStatus = (userId: string, status: "active" | "suspended") =>
  request<{ message: string }>(`/admin/users/${userId}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });

export const adminDeleteUser = (userId: string) =>
  request<{ message: string }>(`/admin/users/${userId}`, { method: "DELETE" });

export const adminModerateRequest = (requestId: string, status: "Open" | "Matched" | "Cancelled" | "Closed") =>
  request<{ message: string }>(`/admin/requests/${requestId}`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });

export const adminModerateOffer = (proposalId: string, status: "Pending" | "Accepted" | "Rejected" | "Withdrawn") =>
  request<{ message: string }>(`/admin/offers/${proposalId}`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
