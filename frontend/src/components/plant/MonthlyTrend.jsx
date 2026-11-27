import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from "recharts";
import { monthKey, monthLabel } from "@/lib/plant";
import { Panel } from "./Panel";

const build = (jobs) => {
  const m = {};
  jobs.forEach((j) => {
    const k = monthKey(j.date);
    m[k] = m[k] || { key: k, name: monthLabel(k), Breakdown: 0, Planned: 0, "Not marked": 0 };
    m[k][j.work_type || "Not marked"] += 1;
  });
  return Object.values(m).sort((a, b) => a.key.localeCompare(b.key)).slice(-12);
};

export const MonthlyTrend = ({ jobs, active, onPick }) => {
  const data = build(jobs);
  const click = (d) => {
    const row = data[Number(d?.activeIndex)] || data.find((x) => x.name === d?.activeLabel);
    if (row) onPick(active === row.key ? "all" : row.key);
  };
  return (
    <Panel title="Jobs per month" hint="Tap a month to filter" testId="monthly-trend-panel">
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} onClick={click} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
            <XAxis dataKey="name" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
            <YAxis allowDecimals={false} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
            <Tooltip cursor={{ fill: "hsl(var(--secondary))" }} contentStyle={{ fontSize: 12, borderRadius: 6 }} />
            <Legend iconType="square" wrapperStyle={{ fontSize: 11 }} />
            <Bar dataKey="Breakdown" stackId="a" fill="hsl(var(--breakdown))" className="cursor-pointer" />
            <Bar dataKey="Planned" stackId="a" fill="hsl(var(--planned))" className="cursor-pointer" />
            <Bar dataKey="Not marked" stackId="a" fill="hsl(var(--steel) / 0.55)" radius={[3, 3, 0, 0]} className="cursor-pointer" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Panel>
  );
};
