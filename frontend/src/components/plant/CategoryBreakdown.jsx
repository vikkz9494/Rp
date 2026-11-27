import { CATEGORIES } from "@/lib/plant";
import { Panel } from "./Panel";

export const CategoryBreakdown = ({ jobs, active, onPick }) => (
  <Panel title="Jobs by type of work" hint="Tap to filter" testId="category-breakdown-panel">
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2 2xl:grid-cols-4">
      {CATEGORIES.map((c) => {
        const n = jobs.filter((j) => j.category === c.name).length;
        const on = active === c.name;
        const Icon = c.icon;
        return (
          <button
            key={c.name}
            type="button"
            data-testid={`category-tile-${c.short.toLowerCase()}`}
            onClick={() => onPick(on ? "all" : c.name)}
            className={`flex items-center gap-2.5 rounded-md border p-2.5 text-left transition-colors hover:border-primary/50 ${on ? "border-primary bg-[hsl(var(--primary)/0.06)]" : "bg-card"}`}
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded" style={{ background: `${c.color}14`, color: c.color }}>
              <Icon className="h-4 w-4" />
            </span>
            <span className="min-w-0">
              <span className="block text-lg font-semibold leading-none tabular-nums">{n}</span>
              <span className="block truncate text-[11px] text-muted-foreground">{c.name}</span>
            </span>
          </button>
        );
      })}
    </div>
  </Panel>
);
