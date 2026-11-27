export const Panel = ({ title, hint, children, testId, className = "" }) => (
  <section data-testid={testId} className={`rounded-lg border bg-card p-4 shadow-sm sm:p-5 ${className}`}>
    <div className="mb-3 flex items-baseline justify-between gap-2">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-foreground/80">{title}</h2>
      {hint && <span className="text-[11px] text-muted-foreground">{hint}</span>}
    </div>
    {children}
  </section>
);
