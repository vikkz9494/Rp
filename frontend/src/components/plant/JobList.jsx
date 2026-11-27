import { Camera, FilterX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fmtDate, fmtINR } from "@/lib/plant";
import { WorkTypeBadge, CategoryBadge, JobNo } from "./Badges";

const TH = "px-3 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground";

export const JobTable = ({ jobs, onOpen }) => (
  <div className="overflow-x-auto rounded-lg border bg-card shadow-sm">
    <table data-testid="jobs-table" className="w-full min-w-[900px] text-sm">
      <thead className="border-b bg-secondary/60">
        <tr>
          <th className={TH}>Job</th><th className={TH}>Date</th><th className={TH}>Type</th>
          <th className={TH}>Area / Unit</th><th className={TH}>Category</th>
          <th className={TH}>Job description &amp; remarks</th><th className={`${TH} text-right`}>Spares</th>
        </tr>
      </thead>
      <tbody>
        {jobs.map((j) => (
          <tr key={j.id} data-testid={`job-row-${j.job_no}`} onClick={() => onOpen(j)}
            className="cursor-pointer border-b last:border-0 transition-colors hover:bg-[hsl(var(--primary)/0.04)]">
            <td className="px-3 py-2.5 align-top"><JobNo no={j.job_no} /></td>
            <td className="px-3 py-2.5 align-top tabular-nums whitespace-nowrap">{fmtDate(j.date)}</td>
            <td className="px-3 py-2.5 align-top"><WorkTypeBadge type={j.work_type} /></td>
            <td className="px-3 py-2.5 align-top">
              <div className="font-medium">{j.area}</div>
              <div className="text-xs text-muted-foreground">{j.unit || "—"}</div>
            </td>
            <td className="px-3 py-2.5 align-top"><CategoryBadge name={j.category} /></td>
            <td className="max-w-[480px] px-3 py-2.5 align-top">
              <div className="flex items-start gap-1.5 font-medium">
                {j.photo_path && <Camera className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />}
                <span>{j.description}</span>
              </div>
              {j.remarks && <div className="mt-0.5 text-xs text-muted-foreground">↳ {j.remarks}</div>}
            </td>
            <td className="px-3 py-2.5 text-right align-top tabular-nums whitespace-nowrap">
              {j.cost ? fmtINR(j.cost) : <span className="text-muted-foreground">—</span>}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export const JobCards = ({ jobs, onOpen }) => (
  <div data-testid="jobs-cards" className="grid grid-cols-1 gap-3 md:grid-cols-2 2xl:grid-cols-3">
    {jobs.map((j) => (
      <button key={j.id} type="button" data-testid={`job-card-${j.job_no}`} onClick={() => onOpen(j)}
        className={`rounded-lg border border-l-4 bg-card p-4 text-left shadow-sm transition-transform active:scale-[0.99] hover:border-primary/40 ${j.work_type === "Breakdown" ? "border-l-[hsl(var(--breakdown))]" : j.work_type === "Planned" ? "border-l-[hsl(var(--planned))]" : "border-l-[hsl(var(--steel)/0.35)]"}`}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2"><JobNo no={j.job_no} /><span className="text-xs tabular-nums text-muted-foreground">{fmtDate(j.date)}</span></div>
          <WorkTypeBadge type={j.work_type} />
        </div>
        <div className="mt-2 text-sm font-semibold">{j.area}{j.unit ? <span className="font-normal text-muted-foreground"> · {j.unit}</span> : null}</div>
        <p className="mt-1 text-[15px] leading-snug">{j.description}</p>
        {j.remarks && <p className="mt-1.5 rounded bg-secondary/70 px-2 py-1 text-xs text-muted-foreground">↳ {j.remarks}</p>}
        <div className="mt-3 flex items-center justify-between gap-2">
          <CategoryBadge name={j.category} />
          <span className="flex items-center gap-2 text-xs tabular-nums">
            {j.photo_path && <Camera className="h-3.5 w-3.5 text-primary" />}
            {j.cost ? <b>{fmtINR(j.cost)}</b> : null}
          </span>
        </div>
      </button>
    ))}
  </div>
);

export const EmptyJobs = ({ onReset }) => (
  <div data-testid="jobs-empty-state" className="rounded-lg border border-dashed bg-card p-10 text-center">
    <FilterX className="mx-auto h-8 w-8 text-muted-foreground" />
    <p className="mt-3 font-semibold">No jobs match these filters</p>
    <p className="mt-1 text-sm text-muted-foreground">Try a wider date range or reset the filters.</p>
    <Button data-testid="empty-reset-filters" variant="outline" className="mt-4" onClick={onReset}>Reset filters</Button>
  </div>
);
