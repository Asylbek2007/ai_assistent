from __future__ import annotations

from datetime import date
from typing import Literal

from pydantic import BaseModel, Field


CurrencyCode = Literal["KZT", "USD", "EUR"]
Cadence = Literal["monthly", "yearly", "weekly", "irregular"]
RiskLevel = Literal["low", "medium", "high"]


class Transaction(BaseModel):
    id: str
    merchant: str
    category: str
    amount: float = Field(gt=0)
    currency: CurrencyCode = "KZT"
    transaction_date: date
    note: str | None = None


class AnalyzeSubscriptionsRequest(BaseModel):
    transactions: list[Transaction]


class DuplicateCluster(BaseModel):
    category: str
    merchants: list[str]
    monthly_cost: float
    reason: str


class SubscriptionInsight(BaseModel):
    merchant: str
    category: str
    cadence: Cadence
    average_amount: float
    monthly_equivalent: float
    annual_cost: float
    next_estimated_charge: date | None
    risk_level: RiskLevel
    risk_reason: str
    occurrences: int


class SubscriptionAnalysisResponse(BaseModel):
    monthly_burn: float
    annual_burn: float
    potential_savings: float
    subscriptions: list[SubscriptionInsight]
    duplicate_clusters: list[DuplicateCluster]
    highlights: list[str]


class ReceiptAnalyzeRequest(BaseModel):
    merchant: str
    raw_text: str = Field(min_length=1)
    purchase_date: date | None = None
    declared_total: float | None = None


class ReceiptItem(BaseModel):
    name: str
    quantity: float = 1
    unit_price: float
    total_price: float
    category: str
    impulse_flag: bool = False


class ReceiptCategoryTotal(BaseModel):
    category: str
    total: float


class ReceiptSummary(BaseModel):
    merchant: str
    purchase_date: date | None
    total: float
    item_count: int
    impulse_total: float
    top_category: str | None
    category_totals: list[ReceiptCategoryTotal]
    narrative: str


class ReceiptAnalysisResponse(BaseModel):
    items: list[ReceiptItem]
    summary: ReceiptSummary
    insights: list[str]


class AssistantContext(BaseModel):
    monthly_burn: float | None = None
    potential_savings: float | None = None
    high_risk_merchants: list[str] = Field(default_factory=list)
    duplicate_categories: list[str] = Field(default_factory=list)
    latest_receipt_total: float | None = None
    latest_receipt_impulse_total: float | None = None
    latest_receipt_top_category: str | None = None


class AssistantChatRequest(BaseModel):
    question: str = Field(min_length=2)
    context: AssistantContext | None = None


class AssistantChatResponse(BaseModel):
    answer: str
    recommendations: list[str]
    confidence: float = Field(ge=0, le=1)


class DashboardResponse(BaseModel):
    generated_at: date
    summary: SubscriptionAnalysisResponse
    latest_receipt: ReceiptAnalysisResponse
    assistant_brief: AssistantChatResponse
