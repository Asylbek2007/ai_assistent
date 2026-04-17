from __future__ import annotations

from collections import defaultdict
from datetime import date, timedelta
from statistics import mean

from app.schemas import (
    DuplicateCluster,
    SubscriptionAnalysisResponse,
    SubscriptionInsight,
    Transaction,
)


def _days_between(transactions: list[Transaction]) -> list[int]:
    ordered = sorted(transactions, key=lambda item: item.transaction_date)
    return [
        (ordered[index].transaction_date - ordered[index - 1].transaction_date).days
        for index in range(1, len(ordered))
    ]


def _detect_cadence(intervals: list[int]) -> str:
    if not intervals:
        return "irregular"

    average_days = mean(intervals)
    if 25 <= average_days <= 35:
        return "monthly"
    if 340 <= average_days <= 390:
        return "yearly"
    if 6 <= average_days <= 8:
        return "weekly"
    return "irregular"


def _monthly_equivalent(cadence: str, average_amount: float) -> float:
    if cadence == "monthly":
        return average_amount
    if cadence == "yearly":
        return average_amount / 12
    if cadence == "weekly":
        return average_amount * 4.33
    return average_amount


def _next_charge(last_date: date, cadence: str, intervals: list[int]) -> date | None:
    if cadence == "monthly":
        return last_date + timedelta(days=30)
    if cadence == "yearly":
        return last_date + timedelta(days=365)
    if cadence == "weekly":
        return last_date + timedelta(days=7)
    if intervals:
        return last_date + timedelta(days=round(mean(intervals)))
    return None


def analyze_subscriptions(transactions: list[Transaction]) -> SubscriptionAnalysisResponse:
    grouped: dict[str, list[Transaction]] = defaultdict(list)
    for transaction in transactions:
        grouped[transaction.merchant].append(transaction)

    category_to_merchants: dict[str, list[str]] = defaultdict(list)
    insights: list[SubscriptionInsight] = []

    for merchant, merchant_transactions in grouped.items():
        if len(merchant_transactions) < 2:
            continue

        ordered = sorted(merchant_transactions, key=lambda item: item.transaction_date)
        intervals = _days_between(ordered)
        cadence = _detect_cadence(intervals)
        average_amount = round(mean(item.amount for item in ordered), 2)
        monthly_equivalent = round(_monthly_equivalent(cadence, average_amount), 2)
        annual_cost = round(monthly_equivalent * 12, 2)
        category = ordered[-1].category
        category_to_merchants[category].append(merchant)

        risk_level = "low"
        risk_reason = "Регулярная подписка без явных признаков перерасхода."

        if monthly_equivalent >= 7000:
            risk_level = "medium"
            risk_reason = "Высокая ежемесячная нагрузка, стоит проверить реальную ценность."

        insights.append(
            SubscriptionInsight(
                merchant=merchant,
                category=category,
                cadence=cadence,
                average_amount=average_amount,
                monthly_equivalent=monthly_equivalent,
                annual_cost=annual_cost,
                next_estimated_charge=_next_charge(
                    ordered[-1].transaction_date,
                    cadence,
                    intervals,
                ),
                risk_level=risk_level,
                risk_reason=risk_reason,
                occurrences=len(ordered),
            )
        )

    duplicates: list[DuplicateCluster] = []
    for category, merchants in category_to_merchants.items():
        if len(merchants) < 2:
            continue
        duplicate_cost = round(
            sum(
                insight.monthly_equivalent
                for insight in insights
                if insight.category == category
            ),
            2,
        )
        duplicates.append(
            DuplicateCluster(
                category=category,
                merchants=sorted(merchants),
                monthly_cost=duplicate_cost,
                reason="Несколько активных сервисов закрывают одну и ту же задачу.",
            )
        )
        for insight in insights:
            if insight.category == category:
                insight.risk_level = "high" if insight.monthly_equivalent >= 2000 else "medium"
                insight.risk_reason = (
                    "Есть дубли в категории: подписку стоит пересмотреть или объединить."
                )

    insights.sort(
        key=lambda item: (
            {"high": 0, "medium": 1, "low": 2}[item.risk_level],
            -item.monthly_equivalent,
        )
    )

    monthly_burn = round(sum(item.monthly_equivalent for item in insights), 2)
    annual_burn = round(monthly_burn * 12, 2)
    potential_savings = round(
        sum(
            item.monthly_equivalent
            for item in insights
            if item.risk_level == "high"
        )
        + sum(
            item.monthly_equivalent * 0.4
            for item in insights
            if item.risk_level == "medium"
        ),
        2,
    )

    high_risk_count = len([item for item in insights if item.risk_level == "high"])
    highlights = [
        f"Обнаружено {len(insights)} регулярных сервисов на {monthly_burn:,.0f} KZT в месяц.",
        f"{high_risk_count} сервис(а) помечены как высокий риск экономии.",
        (
            f"Потенциальная экономия оценивается в {potential_savings:,.0f} KZT/мес."
            if potential_savings
            else "Явных зон экономии не найдено."
        ),
    ]

    return SubscriptionAnalysisResponse(
        monthly_burn=monthly_burn,
        annual_burn=annual_burn,
        potential_savings=potential_savings,
        subscriptions=insights,
        duplicate_clusters=duplicates,
        highlights=highlights,
    )
