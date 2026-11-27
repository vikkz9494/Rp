import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Plus, LayoutGrid, Rows3, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { http, getToken, setToken, errMsg } from "@/lib/api";
import { DEFAULT_FILTERS, applyFilters, sortJobs, countBy, exportCsv, fmtDate, unitOf, monthKey } from "@/lib/plant";
import { AppHeader } from "@/components/plant/AppHeader";
import { KpiStrip } from "@/components/plant/KpiStrip";
import { FilterBar } from "@/components/plant/FilterBar";
import { AreaBreakdown, TopEquipment } from "@/components/plant/AreaBreakdown";
import { CategoryBreakdown } from "@/components/plant/CategoryBreakdown";
import { MonthlyTrend } from "@/components/plant/MonthlyTrend";
import { JobTable, JobCards, EmptyJobs } from "@/components/plant/JobList";
import { JobDetailSheet } from "@/components/plant/JobDetailSheet";
import { JobFormDialog } from "@/components/plant/JobFormDialog";
import { PinDialog } from "@/components/plant/PinDialog";
import { ImportDialog } from "@/components/plant/ImportDialog";

const PAGE = 60;

const ViewToggle = ({ view, setView }) => (
  <div className="flex rounded-md border bg-secondary p-0.5">
    {[["table", Rows3, "Table"], ["cards", LayoutGrid, "Cards"]].map(([v, Icon, l]) => (
      <button key={v} type="button" data-testid={`view-${v}-button`} onClick={() => setView(v)}
        className={`flex items-center gap-1 rounded px-2.5 py-1 text-xs font-semibold transition-colors ${view === v ? "bg-card shadow-sm" : "text-muted-foreground"}`}>
        <Icon className="h-3.5 w-3.5" /> {l}
      </button>
    ))}
  </div>
);

export default function Dashboard() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [view, setView] = useState(() => (window.innerWidth < 1024 ? "cards" : "table"));
  const [limit, setLimit] = useState(PAGE);
  const [unlocked, setUnlocked] = useState(!!getToken());
  const [pinOpen, setPinOpen] = useState(false);
  const pending = useRef(null);
  const [formJob, setFormJob] = useState(null);
  const [detail, setDetail] = useState(null);
  const [importOpen, setImportOpen] = useState(false);
  const listRef = useRef(null);

  const load = useCallback(async () => {
    try {
      const { data } = await http.get("/jobs");
      setJobs(data);
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { setLimit(PAGE); }, [filters]);

  const filtered = useMemo(() => sortJobs(applyFilters(jobs, filters), filters.sort), [jobs, filters]);
  const opts = useMemo(() => ({
    areas: countBy(jobs, (j) => j.area),
    units: countBy(filters.area === "all" ? jobs : jobs.filter((j) => j.area === filters.area), unitOf),
    months: countBy(jobs, (j) => monthKey(j.date)).sort((a, b) => b[0].localeCompare(a[0])),
  }), [jobs, filters.area]);
  const latest = jobs.reduce((m, j) => (j.date > m ? j.date : m), "");

  const setF = (p) => setFilters((f) => ({ ...f, ...p }));
  const reset = () => setFilters(DEFAULT_FILTERS);
  const withEdit = (fn) => {
    if (getToken()) fn();
    else { pending.current = fn; setPinOpen(true); }
  };
  const onUnlocked = (t) => {
    setToken(t); setUnlocked(true); setPinOpen(false);
    toast.success("Editing unlocked");
    const fn = pending.current; pending.current = null;
    if (fn) fn();
  };
  const authLost = () => { setToken(null); setUnlocked(false); };
  const lock = () => { authLost(); toast("Editing locked"); };

  const onSaved = (job) => {
    setJobs((js) => [job, ...js.filter((j) => j.id !== job.id)]);
    setFormJob(null);
    setDetail(null);
  };
  const onDelete = (job) => withEdit(async () => {
    try {
      await http.delete(`/jobs/${job.id}`);
      setJobs((js) => js.filter((j) => j.id !== job.id));
      setDetail(null);
      toast.success(`Job #${job.job_no} deleted`);
    } catch (e) {
      if (e?.response?.status === 401) authLost();
      toast.error(errMsg(e));
    }
  });
  const pickAndScroll = (p) => setF(p);

  return (
    <div className="min-h-screen bg-background">
      <AppHeader total={jobs.length} latest={fmtDate(latest)} unlocked={unlocked} onUnlock={() => setPinOpen(true)} onLock={lock}
        onImport={() => withEdit(() => setImportOpen(true))} onExport={() => exportCsv(filtered)} onNew={() => withEdit(() => setFormJob({}))} />
      <main className="mx-auto max-w-[1600px] px-4 pb-28 lg:px-8">
        <FilterBar f={filters} setF={setF} reset={reset} opts={opts} shown={filtered.length} total={jobs.length} />
        {loading ? (
          <div data-testid="loading-state" className="flex h-64 items-center justify-center text-muted-foreground"><Loader2 className="h-6 w-6 animate-spin" /></div>
        ) : (
          <div className="space-y-5 pt-5">
            <KpiStrip jobs={filtered} onType={(t) => setF({ workType: t })} />
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              <AreaBreakdown jobs={filtered} active={filters.area} onPick={(a) => pickAndScroll({ area: a, unit: "all" })} />
              <CategoryBreakdown jobs={filtered} active={filters.category} onPick={(c) => pickAndScroll({ category: c })} />
              <MonthlyTrend jobs={filtered} active={filters.month} onPick={(m) => pickAndScroll({ month: m })} />
              <TopEquipment jobs={filtered} active={filters.unit} onPick={(u) => pickAndScroll({ unit: u })} />
            </div>
            <section ref={listRef} className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-semibold md:text-lg">Job history <span className="text-sm font-normal text-muted-foreground">({filtered.length})</span></h2>
                <ViewToggle view={view} setView={setView} />
              </div>
              {filtered.length === 0 ? <EmptyJobs onReset={reset} /> : view === "table"
                ? <JobTable jobs={filtered.slice(0, limit)} onOpen={setDetail} />
                : <JobCards jobs={filtered.slice(0, limit)} onOpen={setDetail} />}
              {filtered.length > limit && (
                <div className="text-center">
                  <Button data-testid="show-more-button" variant="outline" onClick={() => setLimit((l) => l + PAGE)}>
                    Show more ({filtered.length - limit} left)
                  </Button>
                </div>
              )}
            </section>
          </div>
        )}
      </main>
      <Button data-testid="fab-log-job" onClick={() => withEdit(() => setFormJob({}))}
        className="fixed bottom-5 right-5 z-30 h-14 rounded-full px-5 font-semibold shadow-lg md:hidden">
        <Plus className="h-5 w-5" /> Log Job
      </Button>
      <JobDetailSheet job={detail} onClose={() => setDetail(null)} onEdit={(j) => withEdit(() => { setDetail(null); setFormJob(j); })} onDelete={onDelete} />
      <JobFormDialog job={formJob} onClose={() => setFormJob(null)} onSaved={onSaved} onAuthLost={authLost}
        areas={opts.areas.map(([a]) => a)} units={countBy(jobs, (j) => j.unit).map(([u]) => u).filter(Boolean)} />
      <PinDialog open={pinOpen} onClose={() => { setPinOpen(false); pending.current = null; }} onUnlocked={onUnlocked} />
      <ImportDialog open={importOpen} onClose={() => setImportOpen(false)} onDone={load} onAuthLost={authLost} />
    </div>
  );
}
