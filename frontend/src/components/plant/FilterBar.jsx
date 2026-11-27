import { useState } from "react";
import { Search, SlidersHorizontal, RotateCcw, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { WORK_TYPES, activeFilterCount } from "@/lib/plant";
import { FilterControls } from "./FilterControls";

const TypeSegments = ({ value, onChange }) => (
  <div data-testid="filter-work-type" className="flex shrink-0 rounded-md border bg-secondary p-0.5">
    {WORK_TYPES.map((t) => (
      <button
        key={t.value}
        type="button"
        data-testid={`work-type-${t.value.toLowerCase()}`}
        onClick={() => onChange(t.value)}
        className={`rounded px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${value === t.value ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
      >
        {t.label}
      </button>
    ))}
  </div>
);

export const FilterBar = ({ f, setF, reset, opts, shown, total }) => {
  const [open, setOpen] = useState(false);
  const [more, setMore] = useState(true);
  const n = activeFilterCount(f);
  return (
    <div className="sticky top-[61px] z-20 -mx-4 border-b bg-background/90 px-4 py-3 backdrop-blur-md lg:-mx-8 lg:px-8">
      <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input data-testid="search-input" value={f.q} onChange={(e) => setF({ q: e.target.value })}
            placeholder="Search equipment, job, bearing no, spares..." className="h-10 bg-card pl-9 pr-8" />
          {f.q && (
            <button data-testid="search-clear" type="button" onClick={() => setF({ q: "" })} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="flex items-center gap-2 overflow-x-auto">
          <Button data-testid="open-filters-button" variant="outline" size="sm" className={`h-9 shrink-0 lg:hidden ${n ? "border-primary text-primary" : ""}`} onClick={() => setOpen(true)}>
            <SlidersHorizontal className="h-4 w-4" /> Filters{n ? ` (${n})` : ""}
          </Button>
          <TypeSegments value={f.workType} onChange={(v) => setF({ workType: v })} />
          <Button data-testid="toggle-more-filters" variant="outline" size="sm" className="hidden h-9 lg:inline-flex" onClick={() => setMore(!more)}>
            <SlidersHorizontal className="h-4 w-4" /> {more ? "Hide filters" : "More filters"}
          </Button>
          {n > 0 && (
            <Button data-testid="reset-filters-button" variant="ghost" size="sm" className="h-9 shrink-0 text-primary" onClick={reset}>
              <RotateCcw className="h-4 w-4" /> Reset
            </Button>
          )}
        </div>
      </div>
      {more && <div className="mt-3 hidden lg:block"><FilterControls f={f} setF={setF} opts={opts} /></div>}
      <p data-testid="results-count" className="mt-2 text-xs text-muted-foreground">
        Showing <b className="text-foreground">{shown}</b> of {total} jobs
      </p>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="bottom" className="max-h-[88vh] overflow-y-auto rounded-t-xl">
          <SheetHeader><SheetTitle>Filter jobs</SheetTitle></SheetHeader>
          <div className="py-4"><FilterControls f={f} setF={setF} opts={opts} /></div>
          <div className="sticky bottom-0 flex gap-2 bg-background pt-2">
            <Button data-testid="mobile-reset-filters" variant="outline" className="flex-1" onClick={reset}>Reset all</Button>
            <Button data-testid="mobile-apply-filters" className="flex-1" onClick={() => setOpen(false)}>Show {shown} jobs</Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
};
