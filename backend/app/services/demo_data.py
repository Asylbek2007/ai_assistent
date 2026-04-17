from __future__ import annotations

from datetime import date

from app.schemas import ReceiptAnalyzeRequest, Transaction


def get_demo_transactions() -> list[Transaction]:
    return [
        Transaction(
            id="tx-001",
            merchant="Netflix",
            category="video_streaming",
            amount=5990,
            transaction_date=date(2026, 2, 8),
        ),
        Transaction(
            id="tx-002",
            merchant="Netflix",
            category="video_streaming",
            amount=5990,
            transaction_date=date(2026, 3, 8),
        ),
        Transaction(
            id="tx-003",
            merchant="Netflix",
            category="video_streaming",
            amount=5990,
            transaction_date=date(2026, 4, 8),
        ),
        Transaction(
            id="tx-004",
            merchant="Kinopoisk",
            category="video_streaming",
            amount=2490,
            transaction_date=date(2026, 2, 11),
        ),
        Transaction(
            id="tx-005",
            merchant="Kinopoisk",
            category="video_streaming",
            amount=2490,
            transaction_date=date(2026, 3, 11),
        ),
        Transaction(
            id="tx-006",
            merchant="Kinopoisk",
            category="video_streaming",
            amount=2490,
            transaction_date=date(2026, 4, 11),
        ),
        Transaction(
            id="tx-007",
            merchant="Spotify",
            category="music",
            amount=3390,
            transaction_date=date(2026, 2, 4),
        ),
        Transaction(
            id="tx-008",
            merchant="Spotify",
            category="music",
            amount=3390,
            transaction_date=date(2026, 3, 4),
        ),
        Transaction(
            id="tx-009",
            merchant="Spotify",
            category="music",
            amount=3390,
            transaction_date=date(2026, 4, 4),
        ),
        Transaction(
            id="tx-010",
            merchant="ChatGPT Plus",
            category="ai_productivity",
            amount=10400,
            transaction_date=date(2026, 2, 13),
        ),
        Transaction(
            id="tx-011",
            merchant="ChatGPT Plus",
            category="ai_productivity",
            amount=10400,
            transaction_date=date(2026, 3, 13),
        ),
        Transaction(
            id="tx-012",
            merchant="ChatGPT Plus",
            category="ai_productivity",
            amount=10400,
            transaction_date=date(2026, 4, 13),
        ),
        Transaction(
            id="tx-013",
            merchant="Notion AI",
            category="ai_productivity",
            amount=7200,
            transaction_date=date(2026, 2, 16),
        ),
        Transaction(
            id="tx-014",
            merchant="Notion AI",
            category="ai_productivity",
            amount=7200,
            transaction_date=date(2026, 3, 16),
        ),
        Transaction(
            id="tx-015",
            merchant="Notion AI",
            category="ai_productivity",
            amount=7200,
            transaction_date=date(2026, 4, 16),
        ),
        Transaction(
            id="tx-016",
            merchant="iCloud+",
            category="cloud_storage",
            amount=499,
            transaction_date=date(2026, 2, 2),
        ),
        Transaction(
            id="tx-017",
            merchant="iCloud+",
            category="cloud_storage",
            amount=499,
            transaction_date=date(2026, 3, 2),
        ),
        Transaction(
            id="tx-018",
            merchant="iCloud+",
            category="cloud_storage",
            amount=499,
            transaction_date=date(2026, 4, 2),
        ),
        Transaction(
            id="tx-019",
            merchant="Adobe",
            category="creative_tools",
            amount=14990,
            transaction_date=date(2025, 4, 15),
        ),
        Transaction(
            id="tx-020",
            merchant="Adobe",
            category="creative_tools",
            amount=14990,
            transaction_date=date(2026, 4, 15),
        ),
    ]


def get_demo_receipt() -> ReceiptAnalyzeRequest:
    return ReceiptAnalyzeRequest(
        merchant="Magnum",
        purchase_date=date(2026, 4, 16),
        raw_text=(
            "Mолоко 3.2% 689\n"
            "Яйца 10шт 1150\n"
            "Хлеб цельнозерновой 420\n"
            "Авокадо 1290\n"
            "Шоколад премиум 1590\n"
            "Газировка zero 790\n"
            "Кофе зерновой 4890\n"
            "Салфетки влажные 990\n"
            "Итого 11809\n"
        ),
        declared_total=11809,
    )
