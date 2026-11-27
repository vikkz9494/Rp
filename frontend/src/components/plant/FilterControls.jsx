import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CATEGORIES, SORTS, monthLabel } from "@/lib/plant";

const Field = ({ label, children }) => (
  <div className="min-w-0 space-y-1">
    <Label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</Label>
    {children}
  </div>
);

const Pick = ({ testId, value, onChange, all, options }) => (
  <Select value={value} onValueChange={onChange}>
    <SelectTrigger data-testid={testId} className="h-9 bg-card">
      <SelectValue />
    </SelectTrigger>
    <SelectContent className="max-h-72">
      {all && <SelectItem value="all">{all}</SelectItem>}
      {options.map((o) => (
        <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
      ))}
    </SelectContent>
  </Select>
);

export const FilterControls = ({ f, setF, opts }) => (
  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-8">
    <Field label="Plant area">
      <Pick testId="filter-area" value={f.area} onChange={(v) => setF({ area: v, unit: "all" })} all="All areas"
        options={opts.areas.map(([a, n]) => ({ value: a, label: `${a} (${n})` }))} />
    </Field>
    <Field label="Unit / subarea">
      <Pick testId="filter-unit" value={f.unit} onChange={(v) => setF({ unit: v })} all="All units"
        options={opts.units.map(([u, n]) => ({ value: u, label: `${u} (${n})` }))} />
    </Field>
    <Field label="Type of work">
      <Pick testId="filter-category" value={f.category} onChange={(v) => setF({ category: v })} all="All types"
        options={CATEGORIES.map((c) => ({ value: c.name, label: c.name }))} />
    </Field>
    <Field label="Month">
      <Pick testId="filter-month" value={f.month} onChange={(v) => setF({ month: v })} all="All months"
        options={opts.months.map(([m, n]) => ({ value: m, label: `${monthLabel(m)} (${n})` }))} />
    </Field>
    <Field label="From date">
      <Input data-testid="filter-from-date" type="date" value={f.from} onChange={(e) => setF({ from: e.target.value })} className="h-9 bg-card" />
    </Field>
    <Field label="To date">
      <Input data-testid="filter-to-date" type="date" value={f.to} onChange={(e) => setF({ to: e.target.value })} className="h-9 bg-card" />
    </Field>
    <Field label="Remarks">
      <Pick testId="filter-remarks" value={f.remarks} onChange={(v) => setF({ remarks: v })} all="All jobs"
        options={[{ value: "with", label: "With remarks" }, { value: "without", label: "Without remarks" }]} />
    </Field>
    <Field label="Sort by">
      <Pick testId="filter-sort" value={f.sort} onChange={(v) => setF({ sort: v })} options={SORTS} />
    </Field>
  </div>
);
