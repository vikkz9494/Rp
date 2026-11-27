import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fmtDate } from "@/lib/plant";

const STATUS = {
  new: ["New", "bg-[hsl(var(--planned-soft))] text-[hsl(var(--planned))]"],
  existing: ["Already logged", "bg-secondary text-muted-foreground"],
  error: ["Error", "bg-[hsl(var(--breakdown-soft))] text-[hsl(var(--breakdown))]"],
};

const Chip = ({ label, value, testId }) => (
  <div data-testid={testId} className="rounded-md border bg-card px-3 py-2">
    <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</div>
    <div className="font-semibold tabular-nums">{value}</div>
  </div>
);

export const ImportPreview = ({ preview, mode, setMode, busy, range, onBack, onCommit }) => {
  const { summary, rows } = preview;
  const count = summary.new + (mode === "update" ? summary.existing : 0);
  return (
    <div className="space-y-4">
      <p className="text-sm">File: <b>{preview.name}</b></p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Chip testId="import-summary-new" label="New jobs" value={summary.new} />
        <Chip testId="import-summary-existing" label="Already logged" value={summary.existing} />
        <Chip testId="import-summary-error" label="Rows with errors" value={summary.error} />
        <Chip testId="import-summary-range" label="Date range" value={range} />
      </div>
      {summary.existing > 0 && (
        <div className="flex flex-col gap-2 sm:flex-row">
          {[["skip", "Keep existing, add only new"], ["update", "Update existing with sheet data"]].map(([v, l]) => (
            <label key={v} className={`flex flex-1 cursor-pointer items-center gap-2 rounded-md border p-2.5 text-sm ${mode === v ? "border-primary bg-[hsl(var(--primary)/0.06)]" : ""}`}>
              <input data-testid={`import-mode-${v}`} type="radio" checked={mode === v} onChange={() => setMode(v)} className="accent-[hsl(var(--primary))]" /> {l}
            </label>
          ))}
        </div>
      )}
      <div className="max-h-72 overflow-auto rounded-md border">
        <table data-testid="import-preview-table" className="w-full min-w-[640px] text-xs">
          <thead className="sticky top-0 bg-secondary">
            <tr>{["Row", "Status", "Date", "Area / Unit", "Category", "Description"].map((h) => <th key={h} className="px-2 py-2 text-left font-semibold">{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.row} className="border-t">
                <td className="px-2 py-1.5 tabular-nums text-muted-foreground">{r.row}</td>
                <td className="px-2 py-1.5"><span className={`rounded px-1.5 py-0.5 font-semibold whitespace-nowrap ${STATUS[r.status][1]}`} title={r.error}>{STATUS[r.status][0]}</span></td>
                <td className="px-2 py-1.5 tabular-nums whitespace-nowrap">{fmtDate(r.date) || <span className="text-destructive">{r.error}</span>}</td>
                <td className="px-2 py-1.5">{r.area}{r.unit ? ` · ${r.unit}` : ""}</td>
                <td className="px-2 py-1.5 whitespace-nowrap">{r.category}</td>
                <td className="px-2 py-1.5">{r.description || <span className="text-destructive">{r.error}</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex gap-2">
        <Button data-testid="import-back-button" variant="outline" onClick={onBack}>Choose another file</Button>
        <Button data-testid="import-confirm-button" className="flex-1 font-semibold" disabled={busy || !count} onClick={onCommit}>
          {busy && <Loader2 className="h-4 w-4 animate-spin" />} {count ? `Save ${count} jobs to database` : "Nothing new to import"}
        </Button>
      </div>
    </div>
  );
};
