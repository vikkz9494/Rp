import { useState } from "react";
import { ChevronDown } from "lucide-react";

export const Panel = ({ title, hint, children, testId, className = "" }) => {
  const [open, setOpen] = useState(false);
  return (
    <section data-testid={testId} className={`self-start rounded-lg border bg-card shadow-sm ${className}`}>
      <button
        type="button"
        data-testid={`${testId}-toggle`}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between gap-2 p-4 text-left transition-colors hover:bg-secondary/50 sm:px-5"
      >
        <h2 className="text-sm font-semibold uppercase tracking-wider text-foreground/80">{title}</h2>
        <span className="flex items-center gap-2">
          {open && hint && <span className="hidden text-[11px] text-muted-foreground sm:inline">{hint}</span>}
          <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
        </span>
      </button>
      {open && <div className="px-4 pb-4 sm:px-5 sm:pb-5">{children}</div>}
    </section>
  );
};
