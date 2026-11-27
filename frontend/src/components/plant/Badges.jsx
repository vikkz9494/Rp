import { AlertTriangle, CheckCircle2, CircleDashed } from "lucide-react";
import { catMeta } from "@/lib/plant";

const TYPE_STYLE = {
  Breakdown: { cls: "bg-[hsl(var(--breakdown-soft))] text-[hsl(var(--breakdown))] border-[hsl(var(--breakdown)/0.3)]", icon: AlertTriangle },
  Planned: { cls: "bg-[hsl(var(--planned-soft))] text-[hsl(var(--planned))] border-[hsl(var(--planned)/0.3)]", icon: CheckCircle2 },
  "": { cls: "bg-secondary text-muted-foreground border-border", icon: CircleDashed },
};

export const WorkTypeBadge = ({ type, testId }) => {
  const s = TYPE_STYLE[type || ""];
  const Icon = s.icon;
  return (
    <span data-testid={testId} className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${s.cls}`}>
      <Icon className="h-3 w-3" />
      {type || "Not marked"}
    </span>
  );
};

export const CategoryBadge = ({ name }) => {
  const m = catMeta(name);
  const Icon = m.icon;
  return (
    <span className="inline-flex items-center gap-1 rounded bg-secondary px-1.5 py-0.5 text-[11px] font-medium text-foreground/80 whitespace-nowrap">
      <Icon className="h-3 w-3" style={{ color: m.color }} />
      {name}
    </span>
  );
};

export const JobNo = ({ no }) => (
  <span className="font-mono text-xs font-semibold text-muted-foreground">#{no}</span>
);
