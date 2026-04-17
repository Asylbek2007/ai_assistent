interface MetricCardProps {
  eyebrow: string;
  value: string;
  caption: string;
  tone?: "default" | "accent" | "danger";
}

export function MetricCard({
  eyebrow,
  value,
  caption,
  tone = "default",
}: MetricCardProps) {
  const toneClass =
    tone === "accent"
      ? "border-[color:var(--border-strong)] bg-[color:var(--surface-strong)]"
      : tone === "danger"
        ? "border-amber-500/30 bg-amber-500/8"
        : "border-[color:var(--border-subtle)] bg-[color:var(--surface)]";

  return (
    <article
      className={`animate-rise rounded-[28px] border p-5 shadow-[0_24px_80px_rgba(15,23,42,0.06)] ${toneClass}`}
    >
      <p className="text-[0.72rem] uppercase tracking-[0.18em] text-[color:var(--muted)]">
        {eyebrow}
      </p>
      <p className="mt-5 text-4xl font-semibold tracking-[-0.04em] text-[color:var(--foreground)]">
        {value}
      </p>
      <p className="mt-3 max-w-[18rem] text-sm leading-6 text-[color:var(--muted-strong)]">
        {caption}
      </p>
    </article>
  );
}
