from __future__ import annotations

import re
from collections import defaultdict

from app.schemas import (
    ReceiptAnalysisResponse,
    ReceiptAnalyzeRequest,
    ReceiptCategoryTotal,
    ReceiptItem,
    ReceiptSummary,
)


CATEGORY_KEYWORDS = {
    "groceries": ("молоко", "яйц", "хлеб", "авокадо", "кофе", "сыр", "курица", "рис"),
    "household": ("салфет", "порошок", "губка", "мыло", "бумага"),
    "impulse": ("шоколад", "чипс", "газиров", "батончик", "морожен"),
    "health": ("витамин", "таблет", "маск", "аптек"),
    "cafe": ("латте", "капучино", "кофе с собой", "бургер"),
}


def _detect_category(name: str) -> str:
    lowered = name.lower()
    for category, keywords in CATEGORY_KEYWORDS.items():
        if any(keyword in lowered for keyword in keywords):
            return category
    return "other"


def _parse_line(line: str) -> tuple[str, float] | None:
    cleaned = " ".join(line.strip().split())
    if not cleaned:
        return None

    match = re.match(r"(.+?)\s+(\d+[.,]?\d*)$", cleaned)
    if not match:
        return None

    name = match.group(1).strip()
    price = float(match.group(2).replace(",", "."))
    return name, price


def analyze_receipt(payload: ReceiptAnalyzeRequest) -> ReceiptAnalysisResponse:
    items: list[ReceiptItem] = []
    category_totals: dict[str, float] = defaultdict(float)

    for raw_line in payload.raw_text.splitlines():
        parsed = _parse_line(raw_line)
        if not parsed:
            continue

        name, total_price = parsed
        if name.lower().startswith("итого"):
            continue

        category = _detect_category(name)
        impulse_flag = category == "impulse"
        item = ReceiptItem(
            name=name,
            unit_price=total_price,
            total_price=total_price,
            category=category,
            impulse_flag=impulse_flag,
        )
        items.append(item)
        category_totals[category] += total_price

    total = payload.declared_total or round(sum(item.total_price for item in items), 2)
    impulse_total = round(sum(item.total_price for item in items if item.impulse_flag), 2)

    sorted_categories = sorted(
        (
            ReceiptCategoryTotal(category=category, total=round(amount, 2))
            for category, amount in category_totals.items()
        ),
        key=lambda item: item.total,
        reverse=True,
    )
    top_category = sorted_categories[0].category if sorted_categories else None
    narrative = (
        f"Чек из {payload.merchant} на {total:,.0f} KZT. "
        f"Главная категория расходов: {top_category or 'не определена'}."
    )

    insights = [
        f"Всего позиций: {len(items)}.",
        (
            f"Импульсные траты занимают {impulse_total:,.0f} KZT."
            if impulse_total
            else "Импульсные траты почти не выражены."
        ),
    ]
    if top_category:
        insights.append(f"Больше всего денег ушло в категорию {top_category}.")
    if impulse_total >= 2000:
        insights.append("Есть заметная зона быстрой экономии на snack/impulse-покупках.")

    return ReceiptAnalysisResponse(
        items=items,
        summary=ReceiptSummary(
            merchant=payload.merchant,
            purchase_date=payload.purchase_date,
            total=round(total, 2),
            item_count=len(items),
            impulse_total=impulse_total,
            top_category=top_category,
            category_totals=sorted_categories,
            narrative=narrative,
        ),
        insights=insights,
    )
