from __future__ import annotations

from app.schemas import AssistantChatResponse, AssistantContext


def build_assistant_reply(question: str, context: AssistantContext | None) -> AssistantChatResponse:
    prompt = question.lower().strip()
    context = context or AssistantContext()

    monthly_burn = context.monthly_burn or 0
    potential_savings = context.potential_savings or 0
    high_risk_merchants = context.high_risk_merchants
    duplicate_categories = context.duplicate_categories
    latest_receipt_total = context.latest_receipt_total or 0
    latest_receipt_impulse_total = context.latest_receipt_impulse_total or 0

    recommendations: list[str] = []

    if "эконом" in prompt or "сниз" in prompt:
        answer = (
            f"Сейчас регулярная нагрузка составляет около {monthly_burn:,.0f} KZT в месяц. "
            f"Быстрый резерв экономии оценивается примерно в {potential_savings:,.0f} KZT."
        )
        if high_risk_merchants:
            recommendations.append(
                "Сначала пересмотрите: " + ", ".join(high_risk_merchants[:3]) + "."
            )
        if duplicate_categories:
            recommendations.append(
                "Проверьте дубли в категориях: " + ", ".join(duplicate_categories) + "."
            )
        recommendations.append("Отключайте по одной подписке за цикл, чтобы не потерять важные сервисы.")
        return AssistantChatResponse(
            answer=answer,
            recommendations=recommendations,
            confidence=0.91,
        )

    if "чек" in prompt or "покуп" in prompt:
        answer = (
            f"Последний чек выглядит как покупка на {latest_receipt_total:,.0f} KZT. "
            f"Из них около {latest_receipt_impulse_total:,.0f} KZT относятся к импульсным позициям."
        )
        recommendations.append("Сравнивайте импульсные покупки по неделям, а не по одному чеку.")
        recommendations.append("Если категория top spend повторяется 3+ раза подряд, задайте ей лимит.")
        return AssistantChatResponse(
            answer=answer,
            recommendations=recommendations,
            confidence=0.88,
        )

    if "дубл" in prompt or "повтор" in prompt:
        answer = (
            "Основная зона дублей находится там, где несколько сервисов закрывают одну и ту же задачу. "
            "Для MVP это чаще всего видео-стриминг и AI/productivity."
        )
        recommendations.append("Оставьте в каждой дублирующей категории один основной сервис.")
        recommendations.append("Второй сервис можно отключить на 30 дней и проверить, заметите ли вы потерю.")
        return AssistantChatResponse(
            answer=answer,
            recommendations=recommendations,
            confidence=0.86,
        )

    answer = (
        "Система уже видит регулярные траты, дубли и структуру последнего чека. "
        "Спросите про экономию, дубли подписок или разбор покупок по чеку."
    )
    recommendations.extend(
        [
            "Спросите: «На чем я могу сэкономить в этом месяце?»",
            "Спросите: «Какие подписки у меня дублируются?»",
            "Спросите: «Что видно по последнему чеку?»",
        ]
    )
    return AssistantChatResponse(answer=answer, recommendations=recommendations, confidence=0.74)
