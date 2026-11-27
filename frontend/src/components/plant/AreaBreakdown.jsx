import { Panel } from "./Panel";

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export const BarList = ({ rows, active, onPick, testPrefix, total }) => {
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <ul className="space-y-1.5">
      {rows.map((r) => (
        <li key={r.label}>
          <button
            type="button"
            data-testid={`${testPrefix}-${slug(r.label)}`}
            onClick={() => onPick(active === r.label ? "all" : r.label)}
            className={`group w-full rounded-md px-2 py-1.5 text-left transition-colors hover:bg-secondary ${active === r.label ? "bg-[hsl(var(--primary)/0.08)] ring-1 ring-primary/40" : ""}`}
          >
            <div className="flex items-center justify-between gap-2 text-sm">
              <span className="truncate font-medium">{r.label}</span>
              <span className="shrink-0 tabular-nums text-muted-foreground">
                <b className="text-foreground">{r.count}</b>
                {total ? ` · ${Math.round((r.count / total) * 100)}%` : ""}
                {r.bd ? <span className="ml-1 text-[hsl(var(--breakdown))]">({r.bd} BD)</span> : null}
              </span>
            </div>
            <div className="mt-1 flex h-2 overflow-hidden rounded-full bg-secondary">
              <div className="h-full bg-[hsl(var(--breakdown))] transition-[width] duration-500" style={{ width: `${(r.bd / max) * 100}%` }} />
              <div className="h-full bg-[hsl(var(--steel)/0.75)] transition-[width] duration-500 group-hover:bg-primary" style={{ width: `${((r.count - r.bd) / max) * 100}%` }} />
            </div>
          </button>
        </li>
      ))}
    </ul>
  );
};

const group = (jobs, key) => {
  const m = {};
  jobs.forEach((j) => {
    const k = key(j);
    m[k] = m[k] || { label: k, count: 0, bd: 0 };
    m[k].count += 1;
    if (j.work_type === "Breakdown") m[k].bd += 1;
  });
  return Object.values(m).sort((a, b) => b.count - a.count);
};

export const AreaBreakdown = ({ jobs, active, onPick }) => (
  <Panel title="Jobs by plant area" hint="Tap a bar to filter" testId="area-breakdown-panel">
    {jobs.length ? <BarList rows={group(jobs, (j) => j.area)} active={active} onPick={onPick} testPrefix="area-bar" total={jobs.length} /> : <p className="text-sm text-muted-foreground">No data</p>}
  </Panel>
);

export const TopEquipment = ({ jobs, active, onPick }) => (
  <Panel title="Most worked equipment" hint="Repeat jobs per unit" testId="top-equipment-panel">
    {jobs.length ? <BarList rows={group(jobs.filter((j) => j.unit), (j) => j.unit).slice(0, 8)} active={active} onPick={onPick} testPrefix="unit-bar" /> : <p className="text-sm text-muted-foreground">No data</p>}
  </Panel>
);
