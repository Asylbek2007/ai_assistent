"use client";

import { startTransition, useEffect, useState } from "react";

import { analyzeReceipt, askAssistant, fetchDashboard } from "@/lib/api";
import { fallbackDashboardData } from "@/lib/fallback-data";
import type {
  AssistantChatResponse,
  DashboardResponse,
  ReceiptAnalysisResponse,
} from "@/lib/types";
import { MetricCard } from "@/components/metric-card";

const DEMO_RECEIPT = `Молоко 3.2% 689
Яйца 10шт 1150
Хлеб цельнозерновой 420
Авокадо 1290
Шоколад премиум 1590
Газировка zero 790
Кофе зерновой 4890
Салфетки влажные 990
Итого 11809`;

function formatCurrency(value: number) {
  return new Intl.NumberFormat("ru-RU", {
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDate(value: string | null) {
  if (!value) {
    return "n/a";
  }

  return new Intl.DateTimeFormat("ru-RU", {
    day: "2-digit",
    month: "short",
  }).format(new Date(value));
}

function confidenceLabel(value: number) {
  return `${Math.round(value * 100)}%`;
}

export function DashboardShell() {
  const [dashboard, setDashboard] = useState<DashboardResponse>(fallbackDashboardData);
  const [assistantReply, setAssistantReply] = useState<AssistantChatResponse>(
    fallbackDashboardData.assistant_brief,
  );
  const [assistantQuestion, setAssistantQuestion] = useState(
    "На чем я могу сэкономить в этом месяце?",
  );
  const [receiptText, setReceiptText] = useState(DEMO_RECEIPT);
  const [receiptAnalysis, setReceiptAnalysis] = useState<ReceiptAnalysisResponse>(
    fallbackDashboardData.latest_receipt,
  );
  const [backendConnected, setBackendConnected] = useState(false);
  const [isLoadingDashboard, setIsLoadingDashboard] = useState(true);
  const [isSendingQuestion, setIsSendingQuestion] = useState(false);
  const [isAnalyzingReceipt, setIsAnalyzingReceipt] = useState(false);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      try {
        const payload = await fetchDashboard();
        if (cancelled) {
          return;
        }

        setDashboard(payload);
        setAssistantReply(payload.assistant_brief);
        setReceiptAnalysis(payload.latest_receipt);
        setBackendConnected(true);
      } catch {
        if (!cancelled) {
          setBackendConnected(false);
        }
      } finally {
        if (!cancelled) {
          setIsLoadingDashboard(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const highRiskMerchants = dashboard.summary.subscriptions
    .filter((subscription) => subscription.risk_level === "high")
    .map((subscription) => subscription.merchant);

  const duplicateCategories = dashboard.summary.duplicate_clusters.map(
    (cluster) => cluster.category,
  );

  const handleQuickPrompt = (question: string) => {
    setAssistantQuestion(question);
    void submitAssistantQuestion(question);
  };

  async function submitAssistantQuestion(question: string) {
    setIsSendingQuestion(true);
    startTransition(() => {
      void (async () => {
        try {
          const reply = await askAssistant({
            question,
            context: {
              monthly_burn: dashboard.summary.monthly_burn,
              potential_savings: dashboard.summary.potential_savings,
              high_risk_merchants: highRiskMerchants,
              duplicate_categories: duplicateCategories,
              latest_receipt_total: receiptAnalysis.summary.total,
              latest_receipt_impulse_total: receiptAnalysis.summary.impulse_total,
              latest_receipt_top_category: receiptAnalysis.summary.top_category,
            },
          });
          setAssistantReply(reply);
        } catch {
          setAssistantReply(fallbackDashboardData.assistant_brief);
        } finally {
          setIsSendingQuestion(false);
        }
      })();
    });
  }

  async function handleReceiptAnalyze() {
    setIsAnalyzingReceipt(true);
    startTransition(() => {
      void (async () => {
        try {
          const result = await analyzeReceipt({
            merchant: "Manual input",
            raw_text: receiptText,
          });
          setReceiptAnalysis(result);
        } catch {
          setReceiptAnalysis(fallbackDashboardData.latest_receipt);
        } finally {
          setIsAnalyzingReceipt(false);
        }
      })();
    });
  }

  return (
    <main className="relative overflow-hidden px-4 py-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <section
          data-shot="hero"
          className="animate-rise relative overflow-hidden rounded-[36px] border border-[color:var(--border-subtle)] bg-[color:var(--surface)] px-6 py-8 shadow-[0_30px_120px_rgba(16,24,40,0.08)] sm:px-8 lg:px-10"
        >
          <div className="absolute inset-x-12 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(15,23,42,0.25),transparent)]" />
          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <div className="inline-flex items-center gap-3 rounded-full border border-[color:var(--border-subtle)] bg-white/80 px-4 py-2 text-xs uppercase tracking-[0.18em] text-[color:var(--muted)] backdrop-blur">
                <span
                  className={`inline-block h-2.5 w-2.5 rounded-full ${
                    backendConnected ? "bg-emerald-500" : "bg-amber-500"
                  }`}
                />
                {backendConnected ? "live api mode" : "demo mode"}
              </div>
              <h1 className="mt-8 max-w-4xl text-[2.6rem] leading-[0.94] font-semibold tracking-[-0.08em] text-[color:var(--foreground)] sm:text-6xl sm:leading-[0.92] lg:text-7xl">
                <span className="block">Порядок в подписках</span>
                <span className="block">и чеках.</span>
                <span className="mt-2 block text-[0.78em]">Без Excel и хаоса.</span>
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-8 text-[color:var(--muted-strong)] sm:text-lg">
                AI-ассистент находит повторяющиеся списания, показывает реальную
                цену привычек и раскладывает чеки на понятные решения: что
                отключить, что проверить и где есть быстрая экономия.
              </p>
              <div className="mt-10 flex flex-wrap gap-3">
                <button
                  className="rounded-full bg-[color:var(--foreground)] px-5 py-3 text-sm font-medium text-[color:var(--background)] transition hover:opacity-88"
                  onClick={() => handleQuickPrompt("На чем я могу сэкономить в этом месяце?")}
                  type="button"
                >
                  Получить план экономии
                </button>
                <button
                  className="rounded-full border border-[color:var(--border-strong)] px-5 py-3 text-sm font-medium text-[color:var(--foreground)] transition hover:bg-[color:var(--surface-strong)]"
                  onClick={handleReceiptAnalyze}
                  type="button"
                >
                  Разобрать последний чек
                </button>
              </div>
            </div>

            <aside className="grid gap-4 rounded-[28px] border border-[color:var(--border-subtle)] bg-[linear-gradient(180deg,rgba(245,241,233,0.92),rgba(255,255,255,0.92))] p-5">
              <div className="flex items-center justify-between text-sm text-[color:var(--muted)]">
                <span>Snapshot</span>
                <span>{dashboard.generated_at}</span>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-[color:var(--muted)]">
                  ближайший фокус
                </p>
                <p className="mt-4 text-3xl font-semibold tracking-[-0.06em] text-[color:var(--foreground)]">
                  {formatCurrency(dashboard.summary.potential_savings)} KZT
                </p>
                <p className="mt-3 text-sm leading-6 text-[color:var(--muted-strong)]">
                  Можно высвободить уже в следующем платёжном цикле, если убрать
                  дубли и дорогие low-value сервисы.
                </p>
              </div>
              <div className="grid gap-3 rounded-[24px] border border-[color:var(--border-subtle)] bg-white/80 p-4">
                {dashboard.summary.highlights.map((highlight) => (
                  <div key={highlight} className="flex gap-3 text-sm text-[color:var(--foreground)]">
                    <span className="mt-1 h-2 w-2 rounded-full bg-[color:var(--accent)]" />
                    <span>{highlight}</span>
                  </div>
                ))}
              </div>
            </aside>
          </div>
        </section>

        <section
          data-shot="metrics"
          className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4"
        >
          <MetricCard
            eyebrow="monthly burn"
            value={`${formatCurrency(dashboard.summary.monthly_burn)} KZT`}
            caption="Общая нагрузка по регулярным сервисам в месяц."
            tone="accent"
          />
          <MetricCard
            eyebrow="subscriptions"
            value={String(dashboard.summary.subscriptions.length)}
            caption="Активные сервисы, которые система распознала как регулярные."
          />
          <MetricCard
            eyebrow="duplicates"
            value={String(dashboard.summary.duplicate_clusters.length)}
            caption="Категории, где есть конкурирующие подписки и явный overlap."
          />
          <MetricCard
            eyebrow="receipt impulse"
            value={`${formatCurrency(receiptAnalysis.summary.impulse_total)} KZT`}
            caption="Сумма быстрых и необязательных покупок в последнем чеке."
            tone="danger"
          />
        </section>

        <section
          data-shot="subscription-section"
          className="mt-6 grid gap-6 lg:grid-cols-[1.08fr_0.92fr]"
        >
          <article
            data-shot="subscriptions-radar"
            className="rounded-[32px] border border-[color:var(--border-subtle)] bg-[color:var(--surface)] p-6 shadow-[0_24px_90px_rgba(15,23,42,0.06)]"
          >
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-[color:var(--muted)]">
                  subscriptions radar
                </p>
                <h2 className="mt-3 text-3xl font-semibold tracking-[-0.06em] text-[color:var(--foreground)]">
                  Что съедает ваш бюджет по кругу
                </h2>
              </div>
              <p className="text-sm text-[color:var(--muted-strong)]">
                {isLoadingDashboard ? "Обновляем данные..." : "Обновлено из backend"}
              </p>
            </div>

            <div className="mt-8 grid gap-3">
              {dashboard.summary.subscriptions.map((subscription, index) => (
                <div
                  key={`${subscription.merchant}-${subscription.category}`}
                  className="animate-rise grid gap-3 rounded-[24px] border border-[color:var(--border-subtle)] bg-white/70 p-4 backdrop-blur"
                  style={{ animationDelay: `${index * 70}ms` }}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-lg font-medium text-[color:var(--foreground)]">
                        {subscription.merchant}
                      </p>
                      <p className="mt-1 text-sm text-[color:var(--muted)]">
                        {subscription.category.replaceAll("_", " ")} • {subscription.cadence}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-semibold tracking-[-0.03em] text-[color:var(--foreground)]">
                        {formatCurrency(subscription.monthly_equivalent)} KZT
                      </p>
                      <p className="mt-1 text-xs uppercase tracking-[0.14em] text-[color:var(--muted)]">
                        next {formatDate(subscription.next_estimated_charge)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className={`rounded-full px-3 py-1 text-xs uppercase tracking-[0.14em] ${
                        subscription.risk_level === "high"
                          ? "bg-amber-500/10 text-amber-700"
                          : subscription.risk_level === "medium"
                            ? "bg-slate-900/6 text-slate-700"
                            : "bg-emerald-500/10 text-emerald-700"
                      }`}
                    >
                      risk {subscription.risk_level}
                    </span>
                    <span className="text-sm text-[color:var(--muted-strong)]">
                      {subscription.risk_reason}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </article>

          <div className="grid gap-6">
            <article
              data-shot="duplicate-clusters"
              className="rounded-[32px] border border-[color:var(--border-subtle)] bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(245,241,233,0.9))] p-6"
            >
              <p className="text-xs uppercase tracking-[0.18em] text-[color:var(--muted)]">
                duplicate clusters
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-[-0.06em] text-[color:var(--foreground)]">
                Где подписки дублируют друг друга
              </h2>
              <div className="mt-6 grid gap-3">
                {dashboard.summary.duplicate_clusters.map((cluster) => (
                  <div
                    key={cluster.category}
                    className="rounded-[24px] border border-[color:var(--border-subtle)] bg-white/75 p-4"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <p className="text-sm uppercase tracking-[0.16em] text-[color:var(--muted)]">
                        {cluster.category.replaceAll("_", " ")}
                      </p>
                      <p className="text-sm font-medium text-[color:var(--foreground)]">
                        {formatCurrency(cluster.monthly_cost)} KZT / мес
                      </p>
                    </div>
                    <p className="mt-4 text-lg font-medium text-[color:var(--foreground)]">
                      {cluster.merchants.join(" + ")}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-[color:var(--muted-strong)]">
                      {cluster.reason}
                    </p>
                  </div>
                ))}
              </div>
            </article>

            <article
              data-shot="ai-assistant"
              className="rounded-[32px] border border-[color:var(--border-subtle)] bg-[color:var(--surface)] p-6"
            >
              <p className="text-xs uppercase tracking-[0.18em] text-[color:var(--muted)]">
                ai assistant
              </p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
                <h2 className="text-3xl font-semibold tracking-[-0.06em] text-[color:var(--foreground)]">
                  Совет без лишних слов
                </h2>
                <span className="rounded-full border border-[color:var(--border-subtle)] px-3 py-1 text-xs uppercase tracking-[0.16em] text-[color:var(--muted)]">
                  confidence {confidenceLabel(assistantReply.confidence)}
                </span>
              </div>
              <p className="mt-6 text-base leading-8 text-[color:var(--foreground)]">
                {assistantReply.answer}
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {[
                  "На чем я могу сэкономить в этом месяце?",
                  "Какие подписки у меня дублируются?",
                  "Что видно по последнему чеку?",
                ].map((question) => (
                  <button
                    key={question}
                    className="rounded-full border border-[color:var(--border-subtle)] px-4 py-2 text-sm text-[color:var(--foreground)] transition hover:bg-[color:var(--surface-strong)]"
                    onClick={() => handleQuickPrompt(question)}
                    type="button"
                  >
                    {question}
                  </button>
                ))}
              </div>
              <div className="mt-6 rounded-[24px] border border-[color:var(--border-subtle)] bg-white/80 p-4">
                <label
                  className="text-xs uppercase tracking-[0.16em] text-[color:var(--muted)]"
                  htmlFor="assistant-question"
                >
                  custom question
                </label>
                <textarea
                  id="assistant-question"
                  className="mt-3 h-28 w-full resize-none rounded-[18px] border border-[color:var(--border-subtle)] bg-[color:var(--surface)] px-4 py-3 text-sm text-[color:var(--foreground)] outline-none transition placeholder:text-[color:var(--muted)] focus:border-[color:var(--border-strong)]"
                  onChange={(event) => setAssistantQuestion(event.target.value)}
                  value={assistantQuestion}
                />
                <div className="mt-4 flex items-center justify-between gap-4">
                  <div className="text-sm text-[color:var(--muted-strong)]">
                    {isSendingQuestion ? "AI думает..." : "Ответ строится на данных dashboard и чека."}
                  </div>
                  <button
                    className="rounded-full bg-[color:var(--foreground)] px-4 py-2.5 text-sm font-medium text-[color:var(--background)] transition hover:opacity-88"
                    onClick={() => submitAssistantQuestion(assistantQuestion)}
                    type="button"
                  >
                    Спросить ассистента
                  </button>
                </div>
              </div>
              <div className="mt-6 grid gap-3">
                {assistantReply.recommendations.map((recommendation) => (
                  <div
                    key={recommendation}
                    className="rounded-[20px] border border-[color:var(--border-subtle)] bg-white/65 px-4 py-3 text-sm leading-6 text-[color:var(--foreground)]"
                  >
                    {recommendation}
                  </div>
                ))}
              </div>
            </article>
          </div>
        </section>

        <section
          data-shot="receipt-section"
          className="mt-6 grid gap-6 lg:grid-cols-[0.95fr_1.05fr]"
        >
          <article
            data-shot="receipt-intelligence"
            className="rounded-[32px] border border-[color:var(--border-subtle)] bg-[color:var(--surface)] p-6"
          >
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-[color:var(--muted)]">
                  receipt intelligence
                </p>
                <h2 className="mt-3 text-3xl font-semibold tracking-[-0.06em] text-[color:var(--foreground)]">
                  Чек как мгновенный финансовый разбор
                </h2>
              </div>
              <p className="text-sm text-[color:var(--muted)]">
                total {formatCurrency(receiptAnalysis.summary.total)} KZT
              </p>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {receiptAnalysis.summary.category_totals.map((category) => (
                <div
                  key={category.category}
                  className="rounded-[22px] border border-[color:var(--border-subtle)] bg-white/75 p-4"
                >
                  <p className="text-xs uppercase tracking-[0.16em] text-[color:var(--muted)]">
                    {category.category}
                  </p>
                  <p className="mt-3 text-2xl font-semibold tracking-[-0.05em] text-[color:var(--foreground)]">
                    {formatCurrency(category.total)}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-[24px] border border-[color:var(--border-subtle)] bg-[linear-gradient(180deg,rgba(255,255,255,0.92),rgba(245,241,233,0.82))] p-5">
              <p className="text-sm leading-7 text-[color:var(--foreground)]">
                {receiptAnalysis.summary.narrative}
              </p>
            </div>

            <div className="mt-6 grid gap-3">
              {receiptAnalysis.items.map((item) => (
                <div
                  key={`${item.name}-${item.total_price}`}
                  className="flex items-center justify-between gap-4 rounded-[20px] border border-[color:var(--border-subtle)] bg-white/65 px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-medium text-[color:var(--foreground)]">
                      {item.name}
                    </p>
                    <p className="mt-1 text-xs uppercase tracking-[0.14em] text-[color:var(--muted)]">
                      {item.category}
                      {item.impulse_flag ? " • impulse" : ""}
                    </p>
                  </div>
                  <p className="text-sm font-medium text-[color:var(--foreground)]">
                    {formatCurrency(item.total_price)} KZT
                  </p>
                </div>
              ))}
            </div>
          </article>

          <article
            data-shot="receipt-lab"
            className="rounded-[32px] border border-[color:var(--border-subtle)] bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(244,243,238,0.94))] p-6"
          >
            <p className="text-xs uppercase tracking-[0.18em] text-[color:var(--muted)]">
              receipt lab
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.06em] text-[color:var(--foreground)]">
              Вставьте текст чека и получите разбор
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-[color:var(--muted-strong)]">
              Для MVP используется текстовый сценарий вместо OCR. Этого достаточно,
              чтобы показать структуру расходов и зону быстрых решений.
            </p>
            <textarea
              className="mt-6 h-72 w-full resize-none rounded-[28px] border border-[color:var(--border-subtle)] bg-white/80 px-5 py-4 text-sm leading-7 text-[color:var(--foreground)] outline-none transition placeholder:text-[color:var(--muted)] focus:border-[color:var(--border-strong)]"
              onChange={(event) => setReceiptText(event.target.value)}
              value={receiptText}
            />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-[color:var(--muted-strong)]">
                {isAnalyzingReceipt
                  ? "Пересчитываем категории и инсайты..."
                  : "Поддерживается быстрый разбор по текстовым строкам."}
              </p>
              <button
                className="rounded-full bg-[color:var(--foreground)] px-5 py-3 text-sm font-medium text-[color:var(--background)] transition hover:opacity-88"
                onClick={handleReceiptAnalyze}
                type="button"
              >
                Анализировать чек
              </button>
            </div>
            <div className="mt-6 grid gap-3">
              {receiptAnalysis.insights.map((insight) => (
                <div
                  key={insight}
                  className="rounded-[20px] border border-[color:var(--border-subtle)] bg-white/70 px-4 py-3 text-sm leading-6 text-[color:var(--foreground)]"
                >
                  {insight}
                </div>
              ))}
            </div>
          </article>
        </section>
      </div>
    </main>
  );
}
