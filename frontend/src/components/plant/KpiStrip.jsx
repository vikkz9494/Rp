import { ClipboardList, AlertTriangle, CheckCircle2, IndianRupee, CalendarDays } from "lucide-react";
import { fmtINR, fmtDate } from "@/lib/plant";

const Tile = ({ testId, icon: Icon, label, value, sub, tone, onClick }) => (
  <button
    type="button"
    data-testid={testId}
    onClick={onClick}
    disabled={!onClick}
    className="kpi-tile group min-w-[160px] snap-start rounded-lg border bg-card p-4 text-left shadow-sm transition-colors enabled:hover:border-primary/50 enabled:cursor-pointer"
  >
    <div className="flex items-center justify-between">
      <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</span>
      <Icon className="h-4 w-4" style={{ color: tone }} />
    </div>
    <div className="mt-2 text-2xl font-semibold tabular-nums sm:text-[28px]">{value}</div>
    <div className="mt-1 truncate text-xs text-muted-foreground">{sub}</div>
  </button>
);

export const KpiStrip = ({ jobs, onType }) => {
  const bd = jobs.filter((j) => j.work_type === "Breakdown").length;
  const pl = jobs.filter((j) => j.work_type === "Planned").length;
  const cost = jobs.reduce((s, j) => s + (j.cost || 0), 0);
  const pct = (n) => (jobs.length ? Math.round((n / jobs.length) * 100) : 0);
  const thisMonth = new Date().toISOString().slice(0, 7);
  const monthCount = jobs.filter((j) => j.date.startsWith(thisMonth)).length;
  const latest = jobs.reduce((m, j) => (j.date > m ? j.date : m), "");
  return (
    <div data-testid="kpi-strip" className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0 xl:grid-cols-5">
      <Tile testId="kpi-total-jobs" icon={ClipboardList} label="Jobs shown" value={jobs.length} sub={latest ? `Latest ${fmtDate(latest)}` : "No jobs"} tone="hsl(var(--steel))" onClick={() => onType("all")} />
      <Tile testId="kpi-breakdowns" icon={AlertTriangle} label="Breakdowns" value={bd} sub={`${pct(bd)}% of jobs · tap to filter`} tone="hsl(var(--breakdown))" onClick={() => onType("Breakdown")} />
      <Tile testId="kpi-planned" icon={CheckCircle2} label="Planned" value={pl} sub={`${pct(pl)}% of jobs · tap to filter`} tone="hsl(var(--planned))" onClick={() => onType("Planned")} />
      <Tile testId="kpi-spares-cost" icon={IndianRupee} label="Spares cost" value={fmtINR(cost)} sub={`${jobs.filter((j) => j.cost > 0).length} jobs with cost`} tone="hsl(var(--primary))" />
      <Tile testId="kpi-this-month" icon={CalendarDays} label="This month" value={monthCount} sub="jobs in current month" tone="hsl(var(--steel))" />
    </div>
  );
};
