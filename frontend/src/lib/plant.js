import { Wrench, Droplet, Cog, Waves, Gauge, Cylinder, Fan, Anchor } from "lucide-react";

export const CATEGORIES = [
  { name: "Overhauling", short: "Overhauling", icon: Wrench, color: "#2f3b4c" },
  { name: "Greasing / Lube", short: "Greasing", icon: Droplet, color: "#b7791f" },
  { name: "Bearing / Chock", short: "Bearing", icon: Cog, color: "#5a6b82" },
  { name: "PHE / Flushing", short: "PHE", icon: Waves, color: "#2b6cb0" },
  { name: "Pump / Hydraulic", short: "Pump", icon: Gauge, color: "#0f766e" },
  { name: "Cylinder / Seal", short: "Seal", icon: Cylinder, color: "#7c5c3b" },
  { name: "Fan / Blower / Belt", short: "Fan", icon: Fan, color: "#4c51bf" },
  { name: "Crane / Brake / Rope", short: "Crane", icon: Anchor, color: "#9b2c2c" },
];
export const catMeta = (name) => CATEGORIES.find((c) => c.name === name) || CATEGORIES[0];

export const WORK_TYPES = [
  { value: "all", label: "All work" },
  { value: "Breakdown", label: "Breakdown" },
  { value: "Planned", label: "Planned" },
  { value: "unmarked", label: "Not marked" },
];

export const SORTS = [
  { value: "date_desc", label: "Date: latest first" },
  { value: "date_asc", label: "Date: oldest first" },
  { value: "no_desc", label: "Job #: high to low" },
  { value: "no_asc", label: "Job #: low to high" },
  { value: "cost_desc", label: "Spares cost: high to low" },
  { value: "area_asc", label: "Plant area: A to Z" },
];

export const DEFAULT_FILTERS = {
  q: "", workType: "all", area: "all", unit: "all", category: "all",
  month: "all", from: "", to: "", remarks: "all", sort: "date_desc",
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const fmtDate = (iso) => (iso ? iso.split("-").reverse().join(".") : "");
export const monthKey = (iso) => iso.slice(0, 7);
export const monthLabel = (key) => `${MONTHS[Number(key.slice(5, 7)) - 1]} ${key.slice(0, 4)}`;
export const fmtINR = (n) => `₹${Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
export const unitOf = (j) => j.unit || "(Unspecified)";

export const applyFilters = (jobs, f) => {
  const q = f.q.trim().toLowerCase();
  return jobs.filter((j) => {
    if (f.workType === "unmarked" ? j.work_type : f.workType !== "all" && j.work_type !== f.workType) return false;
    if (f.area !== "all" && j.area !== f.area) return false;
    if (f.unit !== "all" && unitOf(j) !== f.unit) return false;
    if (f.category !== "all" && j.category !== f.category) return false;
    if (f.month !== "all" && monthKey(j.date) !== f.month) return false;
    if (f.from && j.date < f.from) return false;
    if (f.to && j.date > f.to) return false;
    if (f.remarks === "with" && !j.remarks) return false;
    if (f.remarks === "without" && j.remarks) return false;
    if (q) {
      const hay = `${j.job_no} ${j.area} ${j.unit} ${j.category} ${j.description} ${j.remarks} ${j.spares}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
};

const SORT_FN = {
  date_desc: (a, b) => b.date.localeCompare(a.date) || b.job_no - a.job_no,
  date_asc: (a, b) => a.date.localeCompare(b.date) || a.job_no - b.job_no,
  no_desc: (a, b) => b.job_no - a.job_no,
  no_asc: (a, b) => a.job_no - b.job_no,
  cost_desc: (a, b) => (b.cost || 0) - (a.cost || 0) || b.job_no - a.job_no,
  area_asc: (a, b) => a.area.localeCompare(b.area) || b.date.localeCompare(a.date),
};
export const sortJobs = (jobs, sort) => [...jobs].sort(SORT_FN[sort] || SORT_FN.date_desc);

export const activeFilterCount = (f) =>
  ["workType", "area", "unit", "category", "month", "remarks"].filter((k) => f[k] !== "all").length +
  (f.from ? 1 : 0) + (f.to ? 1 : 0) + (f.q ? 1 : 0);

export const countBy = (jobs, fn) => {
  const m = {};
  jobs.forEach((j) => {
    const k = fn(j);
    m[k] = (m[k] || 0) + 1;
  });
  return Object.entries(m).sort((a, b) => b[1] - a[1]);
};

export const exportCsv = (jobs) => {
  const head = ["Job #", "Date", "Work Type", "Plant Area", "Unit / Subarea", "Category", "Job Description", "Technical Remarks", "Spares Used", "Spares Cost"];
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const lines = jobs.map((j) => [j.job_no, fmtDate(j.date), j.work_type || "Not marked", j.area, j.unit, j.category, j.description, j.remarks, j.spares, j.cost || 0].map(esc).join(","));
  const blob = new Blob(["\ufeff" + [head.map(esc).join(","), ...lines].join("\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `equipment_history_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
};
