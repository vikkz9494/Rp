import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CATEGORIES } from "@/lib/plant";
import { http, errMsg } from "@/lib/api";
import { PhotoField } from "./PhotoField";

const today = () => new Date().toLocaleDateString("en-CA");
const blank = () => ({ date: today(), work_type: "", area: "", unit: "", category: "", description: "", remarks: "", spares: "", cost: "", photo_path: "" });
const NEW_AREA = "__new__";

const F = ({ label, children, req }) => (
  <div className="space-y-1.5">
    <Label className="text-xs font-semibold">{label}{req && <span className="text-primary"> *</span>}</Label>
    {children}
  </div>
);

const TYPES = [["Breakdown", "Breakdown", "breakdown"], ["Planned", "Planned", "planned"], ["", "Not sure", "steel"]];

export const JobFormDialog = ({ job, onClose, onSaved, onAuthLost, areas, units }) => {
  const [v, setV] = useState(blank());
  const [newArea, setNewArea] = useState(false);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    if (job) {
      setV(job.id ? { ...blank(), ...job, cost: job.cost || "" } : blank());
      setNewArea(false);
    }
  }, [job]);
  const set = (p) => setV((s) => ({ ...s, ...p }));

  const save = async (e) => {
    e.preventDefault();
    if (!v.area.trim() || !v.category || v.description.trim().length < 3) {
      toast.error("Please fill date, plant area, type of work and job description");
      return;
    }
    setSaving(true);
    try {
      const body = { ...v, cost: Number(v.cost) || 0 };
      const { data } = job.id ? await http.put(`/jobs/${job.id}`, body) : await http.post("/jobs", body);
      toast.success(job.id ? `Job #${data.job_no} updated` : `Job #${data.job_no} logged`);
      onSaved(data);
    } catch (err) {
      if (err?.response?.status === 401) onAuthLost();
      toast.error(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={!!job} onOpenChange={(o) => !o && onClose()}>
      <DialogContent data-testid="job-form-dialog" className="max-h-[95vh] w-[calc(100%-1rem)] max-w-2xl overflow-y-auto p-4 sm:p-6">
        <DialogHeader className="text-left">
          <DialogTitle>{job?.id ? `Edit job #${job.job_no}` : "Log equipment job"}</DialogTitle>
          <DialogDescription>Fields with * are required.</DialogDescription>
        </DialogHeader>
        <form onSubmit={save} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <F label="Date of work" req>
              <Input data-testid="job-form-date" type="date" required value={v.date} onChange={(e) => set({ date: e.target.value })} />
            </F>
            <F label="Breakdown or planned?">
              <div className="grid grid-cols-3 gap-1.5">
                {TYPES.map(([val, label, tone]) => (
                  <button key={label} type="button" data-testid={`job-form-type-${tone}`} onClick={() => set({ work_type: val })}
                    className={`h-10 rounded-md border text-xs font-semibold transition-colors ${v.work_type === val ? `border-[hsl(var(--${tone}))] bg-[hsl(var(--${tone})/0.1)] text-[hsl(var(--${tone}))]` : "bg-card text-muted-foreground hover:text-foreground"}`}>
                    {label}
                  </button>
                ))}
              </div>
            </F>
            <F label="Plant area" req>
              {newArea ? (
                <div className="flex gap-2">
                  <Input data-testid="job-form-new-area" autoFocus placeholder="New plant area name" value={v.area} onChange={(e) => set({ area: e.target.value })} />
                  <Button type="button" variant="ghost" onClick={() => { setNewArea(false); set({ area: "" }); }}>Cancel</Button>
                </div>
              ) : (
                <Select value={v.area || undefined} onValueChange={(a) => (a === NEW_AREA ? (setNewArea(true), set({ area: "" })) : set({ area: a }))}>
                  <SelectTrigger data-testid="job-form-area"><SelectValue placeholder="Select plant area" /></SelectTrigger>
                  <SelectContent className="max-h-72">
                    {areas.map((a) => <SelectItem key={a} value={a}>{a}</SelectItem>)}
                    <SelectItem value={NEW_AREA} className="font-semibold text-primary">+ Add new plant area</SelectItem>
                  </SelectContent>
                </Select>
              )}
            </F>
            <F label="Unit / equipment tag">
              <Input data-testid="job-form-unit" list="unit-options" placeholder="e.g. Caster 4, AFC 03, Pump 25" value={v.unit} onChange={(e) => set({ unit: e.target.value })} />
              <datalist id="unit-options">{units.map((u) => <option key={u} value={u} />)}</datalist>
            </F>
          </div>
          <F label="Type of work" req>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {CATEGORIES.map((c) => {
                const Icon = c.icon;
                const on = v.category === c.name;
                return (
                  <button key={c.name} type="button" data-testid={`job-form-category-${c.short.toLowerCase()}`} onClick={() => set({ category: c.name })}
                    className={`flex items-center gap-1.5 rounded-md border px-2 py-2 text-left text-xs font-medium transition-colors ${on ? "border-primary bg-[hsl(var(--primary)/0.08)]" : "bg-card hover:border-primary/40"}`}>
                    <Icon className="h-3.5 w-3.5 shrink-0" style={{ color: c.color }} />
                    <span className="truncate">{c.name}</span>
                  </button>
                );
              })}
            </div>
          </F>
          <F label="Job / overhauling description" req>
            <Textarea data-testid="job-form-description" rows={2} placeholder="What work was done?" value={v.description} onChange={(e) => set({ description: e.target.value })} />
          </F>
          <F label="Technical remarks / bearing details">
            <Textarea data-testid="job-form-remarks" rows={2} placeholder="e.g. B11 bearing fitted in T4, leakage observed" value={v.remarks} onChange={(e) => set({ remarks: e.target.value })} />
          </F>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <F label="Spares used">
                <Input data-testid="job-form-spares" placeholder="e.g. Bearing 3307 x2, gland seal" value={v.spares} onChange={(e) => set({ spares: e.target.value })} />
              </F>
            </div>
            <F label="Spares cost (₹)">
              <Input data-testid="job-form-cost" type="number" min="0" step="1" inputMode="numeric" placeholder="0" value={v.cost} onChange={(e) => set({ cost: e.target.value })} />
            </F>
          </div>
          <F label="Photo of the work">
            <PhotoField value={v.photo_path} onChange={(p) => set({ photo_path: p })} />
          </F>
          <div className="sticky bottom-0 -mx-4 flex gap-2 border-t bg-background px-4 pt-3 sm:-mx-6 sm:px-6">
            <Button data-testid="job-form-cancel" type="button" variant="outline" className="flex-1 sm:flex-none" onClick={onClose}>Cancel</Button>
            <Button data-testid="job-form-submit" type="submit" disabled={saving} className="flex-1 font-semibold">
              {saving && <Loader2 className="h-4 w-4 animate-spin" />} {job?.id ? "Save changes" : "Save job"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
