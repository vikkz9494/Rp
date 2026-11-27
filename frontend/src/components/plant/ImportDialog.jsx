import { useEffect, useRef, useState } from "react";
import { FileSpreadsheet, Loader2, Download, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { http, errMsg, API } from "@/lib/api";
import { fmtDate } from "@/lib/plant";
import { ImportPreview } from "./ImportPreview";

export const ImportDialog = ({ open, onClose, onDone, onAuthLost }) => {
  const ref = useRef(null);
  const [preview, setPreview] = useState(null);
  const [mode, setMode] = useState("skip");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  useEffect(() => {
    if (open) { setPreview(null); setResult(null); setMode("skip"); }
  }, [open]);

  const fail = (e) => {
    if (e?.response?.status === 401) onAuthLost();
    toast.error(errMsg(e));
  };

  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const { data } = await http.post("/import/preview", fd);
      setPreview({ ...data, name: file.name });
    } catch (err) { fail(err); } finally { setBusy(false); }
  };

  const commit = async () => {
    const rows = preview.rows.filter((r) => r.status === "new" || (mode === "update" && r.status === "existing"));
    setBusy(true);
    try {
      const { data } = await http.post("/import/commit", { rows, mode });
      setResult(data);
      onDone();
    } catch (err) { fail(err); } finally { setBusy(false); }
  };

  const dates = preview?.rows.filter((r) => r.date).map((r) => r.date).sort() || [];
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent data-testid="import-dialog" className="max-h-[95vh] w-[calc(100%-1rem)] max-w-3xl overflow-y-auto p-4 sm:p-6">
        <DialogHeader className="text-left">
          <DialogTitle>Import jobs from Excel</DialogTitle>
          <DialogDescription>Upload an .xlsx sheet with columns like Date, Plant Area, Unit, Job Description, Remarks. Jobs are added by their date and duplicates are detected.</DialogDescription>
        </DialogHeader>
        {result ? (
          <div data-testid="import-result" className="rounded-lg border bg-[hsl(var(--planned-soft))] p-6 text-center">
            <CheckCircle2 className="mx-auto h-8 w-8 text-[hsl(var(--planned))]" />
            <p className="mt-2 font-semibold">Import complete</p>
            <p className="mt-1 text-sm">{result.added} added · {result.updated} updated · {result.skipped} skipped</p>
            <Button data-testid="import-close-button" className="mt-4" onClick={onClose}>View dashboard</Button>
          </div>
        ) : !preview ? (
          <div className="space-y-3">
            <button data-testid="import-pick-file" type="button" disabled={busy} onClick={() => ref.current?.click()}
              className="flex h-40 w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed bg-secondary/40 text-sm transition-colors hover:border-primary">
              {busy ? <Loader2 className="h-7 w-7 animate-spin text-primary" /> : <FileSpreadsheet className="h-7 w-7 text-primary" />}
              <span className="font-semibold">{busy ? "Reading sheet..." : "Choose Excel file (.xlsx)"}</span>
              <span className="text-xs text-muted-foreground">You will see a preview before anything is saved</span>
            </button>
            <input ref={ref} data-testid="import-file-input" type="file" accept=".xlsx,.xlsm" className="hidden" onChange={pick} />
            <a data-testid="import-template-link" href={`${API}/import/template`} className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
              <Download className="h-4 w-4" /> Download blank template
            </a>
          </div>
        ) : (
          <ImportPreview preview={preview} mode={mode} setMode={setMode} busy={busy}
            range={dates.length ? `${fmtDate(dates[0])} – ${fmtDate(dates[dates.length - 1])}` : "—"}
            onBack={() => setPreview(null)} onCommit={commit} />
        )}
      </DialogContent>
    </Dialog>
  );
};
