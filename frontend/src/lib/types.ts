export type RiskLevel = "low" | "medium" | "high";

export interface SubscriptionInsight {
  merchant: string;
  category: string;
  cadence: "monthly" | "yearly" | "weekly" | "irregular";
  average_amount: number;
  monthly_equivalent: number;
  annual_cost: number;
  next_estimated_charge: string | null;
  risk_level: RiskLevel;
  risk_reason: string;
  occurrences: number;
}

export interface DuplicateCluster {
  category: string;
  merchants: string[];
  monthly_cost: number;
  reason: string;
}

export interface SubscriptionAnalysisResponse {
  monthly_burn: number;
  annual_burn: number;
  potential_savings: number;
  subscriptions: SubscriptionInsight[];
  duplicate_clusters: DuplicateCluster[];
  highlights: string[];
}

export interface ReceiptItem {
  name: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  category: string;
  impulse_flag: boolean;
}

export interface ReceiptCategoryTotal {
  category: string;
  total: number;
}

export interface ReceiptSummary {
  merchant: string;
  purchase_date: string | null;
  total: number;
  item_count: number;
  impulse_total: number;
  top_category: string | null;
  category_totals: ReceiptCategoryTotal[];
  narrative: string;
}

export interface ReceiptAnalysisResponse {
  items: ReceiptItem[];
  summary: ReceiptSummary;
  insights: string[];
}

export interface AssistantChatResponse {
  answer: string;
  recommendations: string[];
  confidence: number;
}

export interface DashboardResponse {
  generated_at: string;
  summary: SubscriptionAnalysisResponse;
  latest_receipt: ReceiptAnalysisResponse;
  assistant_brief: AssistantChatResponse;
}

export interface AssistantContext {
  monthly_burn?: number;
  potential_savings?: number;
  high_risk_merchants?: string[];
  duplicate_categories?: string[];
  latest_receipt_total?: number;
  latest_receipt_impulse_total?: number;
  latest_receipt_top_category?: string | null;
}
