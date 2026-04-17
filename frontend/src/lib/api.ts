import type {
  AssistantChatResponse,
  DashboardResponse,
  ReceiptAnalysisResponse,
} from "@/lib/types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000/api/v1";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`API request failed with status ${response.status}`);
  }

  return (await response.json()) as T;
}

export async function fetchDashboard(): Promise<DashboardResponse> {
  return request<DashboardResponse>("/dashboard");
}

export async function askAssistant(payload: {
  question: string;
  context: {
    monthly_burn?: number;
    potential_savings?: number;
    high_risk_merchants?: string[];
    duplicate_categories?: string[];
    latest_receipt_total?: number;
    latest_receipt_impulse_total?: number;
    latest_receipt_top_category?: string | null;
  };
}): Promise<AssistantChatResponse> {
  return request<AssistantChatResponse>("/assistant/chat", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function analyzeReceipt(payload: {
  merchant: string;
  raw_text: string;
}): Promise<ReceiptAnalysisResponse> {
  return request<ReceiptAnalysisResponse>("/receipts/analyze", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
