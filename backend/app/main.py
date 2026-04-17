from __future__ import annotations

from datetime import date

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.schemas import (
    AnalyzeSubscriptionsRequest,
    AssistantChatRequest,
    AssistantContext,
    DashboardResponse,
    ReceiptAnalyzeRequest,
    Transaction,
)
from app.services.assistant import build_assistant_reply
from app.services.demo_data import get_demo_receipt, get_demo_transactions
from app.services.receipt_analysis import analyze_receipt
from app.services.subscription_analysis import analyze_subscriptions


app = FastAPI(
    title="Orderly AI API",
    version="1.0.0",
    description="API для AI-ассистента по подпискам и чекам.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/v1/health")
def healthcheck() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/api/v1/demo/transactions", response_model=list[Transaction])
def demo_transactions() -> list[Transaction]:
    return get_demo_transactions()


@app.get("/api/v1/dashboard", response_model=DashboardResponse)
def dashboard() -> DashboardResponse:
    summary = analyze_subscriptions(get_demo_transactions())
    latest_receipt = analyze_receipt(get_demo_receipt())
    assistant_brief = build_assistant_reply(
        "На чем я могу сэкономить?",
        context=AssistantContext(
            monthly_burn=summary.monthly_burn,
            potential_savings=summary.potential_savings,
            high_risk_merchants=[
                item.merchant for item in summary.subscriptions if item.risk_level == "high"
            ],
            duplicate_categories=[cluster.category for cluster in summary.duplicate_clusters],
            latest_receipt_total=latest_receipt.summary.total,
            latest_receipt_impulse_total=latest_receipt.summary.impulse_total,
            latest_receipt_top_category=latest_receipt.summary.top_category,
        ),
    )

    return DashboardResponse(
        generated_at=date.today(),
        summary=summary,
        latest_receipt=latest_receipt,
        assistant_brief=assistant_brief,
    )


@app.post("/api/v1/subscriptions/analyze")
def analyze_subscriptions_route(
    payload: AnalyzeSubscriptionsRequest,
):
    return analyze_subscriptions(payload.transactions)


@app.post("/api/v1/receipts/analyze")
def analyze_receipts_route(payload: ReceiptAnalyzeRequest):
    return analyze_receipt(payload)


@app.post("/api/v1/assistant/chat")
def assistant_chat(payload: AssistantChatRequest):
    return build_assistant_reply(payload.question, payload.context)
