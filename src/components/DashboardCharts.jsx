import { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { BarChart3, PieChart as PieChartIcon } from "lucide-react";

const DONUT_COLORS = [
  "#3b82f6", // blue
  "#8b5cf6", // violet
  "#f43f5e", // rose
  "#f59e0b", // amber
  "#10b981", // emerald
  "#06b6d4", // cyan
  "#ec4899", // pink
  "#6366f1", // indigo
];

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}

function formatCompact(value) {
  const num = Number(value) || 0;
  if (num >= 100000) return `₹${(num / 100000).toFixed(1)}L`;
  if (num >= 1000) return `₹${(num / 1000).toFixed(1)}k`;
  return `₹${num}`;
}

function formatMonthLabel(ym) {
  const [year, month] = ym.split("-");
  const d = new Date(Number(year), Number(month) - 1, 1);
  return d.toLocaleDateString("en-IN", { month: "short", year: "2-digit" });
}

function formatDayLabel(ymd) {
  const [year, month, day] = ymd.split("-");
  const d = new Date(Number(year), Number(month) - 1, Number(day));
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

function CashflowTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;

  const income = payload.find((p) => p.dataKey === "income")?.value || 0;
  const expense = payload.find((p) => p.dataKey === "expense")?.value || 0;
  const net = income - expense;

  return (
    <div className="backdrop-blur-md bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700 rounded-xl p-3 shadow-xl text-xs min-w-[165px]">
      <p className="font-bold text-slate-900 dark:text-slate-100 mb-2">
        {label}
      </p>
      <div className="flex flex-col gap-1 tabular-nums">
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            Income
          </span>
          <span className="font-semibold text-emerald-600 dark:text-emerald-400">
            {formatCurrency(income)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
            <span className="w-2 h-2 rounded-full bg-rose-500" />
            Expense
          </span>
          <span className="font-semibold text-rose-600 dark:text-rose-400">
            {formatCurrency(expense)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4 pt-1.5 mt-1 border-t border-slate-200 dark:border-slate-700">
          <span className="text-slate-500 dark:text-slate-400 font-medium">
            Net
          </span>
          <span
            className={`font-bold ${
              net >= 0
                ? "text-blue-600 dark:text-blue-400"
                : "text-rose-600 dark:text-rose-400"
            }`}
          >
            {net >= 0 ? "+" : ""}
            {formatCurrency(net)}
          </span>
        </div>
      </div>
    </div>
  );
}

function CategoryTooltip({ active, payload, totalExpense }) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0];
  const pct =
    totalExpense > 0 ? ((item.value / totalExpense) * 100).toFixed(1) : 0;

  return (
    <div className="backdrop-blur-md bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 shadow-xl text-xs">
      <div className="flex items-center gap-2 mb-1">
        <span
          className="w-2.5 h-2.5 rounded-full"
          style={{ backgroundColor: item.payload.color }}
        />
        <span className="font-bold capitalize text-slate-900 dark:text-slate-100">
          {item.name}
        </span>
      </div>
      <p className="tabular-nums text-slate-600 dark:text-slate-300 font-semibold">
        {formatCurrency(item.value)}{" "}
        <span className="text-slate-400 font-normal">({pct}%)</span>
      </p>
    </div>
  );
}

export default function DashboardCharts({ transactions }) {
  const [periodMode, setPeriodMode] = useState("monthly");
  const [activeSlice, setActiveSlice] = useState(null);

  // 1. Aggregate Income vs Expense by Month or Day
  const barData = useMemo(() => {
    const map = {};

    for (const tx of transactions) {
      const type = String(tx.transaction_type || "").toLowerCase();
      if (type !== "income" && type !== "expense") continue;
      if (!tx.date) continue;

      const key = periodMode === "monthly" ? tx.date.slice(0, 7) : tx.date;
      if (!map[key]) {
        map[key] = { key, income: 0, expense: 0 };
      }
      map[key][type] += Number(tx.amount) || 0;
    }

    const sorted = Object.values(map).sort((a, b) =>
      a.key.localeCompare(b.key)
    );
    const trimmed = periodMode === "daily" ? sorted.slice(-10) : sorted.slice(-6);

    return trimmed.map((row) => ({
      ...row,
      label:
        periodMode === "monthly"
          ? formatMonthLabel(row.key)
          : formatDayLabel(row.key),
    }));
  }, [transactions, periodMode]);

  // 2. Aggregate Expense by Category for the Donut Chart
  const { categoryData, totalExpense } = useMemo(() => {
    const totals = {};
    let sum = 0;

    for (const tx of transactions) {
      const type = String(tx.transaction_type || "").toLowerCase();
      if (type !== "expense") continue;
      const amt = Number(tx.amount) || 0;
      const cat = (tx.category || "Other").trim();
      totals[cat] = (totals[cat] || 0) + amt;
      sum += amt;
    }

    const list = Object.entries(totals)
      .sort((a, b) => b[1] - a[1])
      .map(([name, value], idx) => ({
        name,
        value: Number(value.toFixed(2)),
        color: DONUT_COLORS[idx % DONUT_COLORS.length],
      }));

    return { categoryData: list, totalExpense: sum };
  }, [transactions]);

  const hoveredItem =
    activeSlice !== null ? categoryData[activeSlice] : null;

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left: Interactive Income vs Expense Bar Chart */}
      <div className="lg:col-span-7 min-w-0 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs hover:shadow-md transition-shadow duration-300 flex flex-col">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold leading-tight">
                Income vs Expense
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Hover or tap bars to inspect cashflow
              </p>
            </div>
          </div>

          {/* Monthly / Daily Switcher */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
            {[
              { id: "monthly", label: "Monthly" },
              { id: "daily", label: "Recent Days" },
            ].map((mode) => (
              <button
                key={mode.id}
                onClick={() => setPeriodMode(mode.id)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-all duration-200 ${
                  periodMode === mode.id
                    ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>

        {/* Chart Area */}
        {barData.length === 0 ? (
          <div className="h-64 flex items-center justify-center text-sm text-slate-500">
            Add income or expense entries to see cashflow trends.
          </div>
        ) : (
          <div className="h-64 w-full text-slate-500 dark:text-slate-400">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={barData}
                margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
                barGap={6}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="currentColor"
                  strokeOpacity={0.15}
                />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "currentColor", fontSize: 12 }}
                  dy={6}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "currentColor", fontSize: 11 }}
                  tickFormatter={formatCompact}
                />
                <Tooltip
                  content={<CashflowTooltip />}
                  cursor={{ fill: "currentColor", opacity: 0.06 }}
                />
                <Bar
                  dataKey="income"
                  name="Income"
                  fill="#10b981"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={36}
                  animationDuration={600}
                />
                <Bar
                  dataKey="expense"
                  name="Expense"
                  fill="#f43f5e"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={36}
                  animationDuration={600}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Inline Legend */}
        <div className="flex items-center justify-center gap-6 mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs font-medium text-slate-600 dark:text-slate-300">
          <span className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-sm bg-emerald-500" /> Income
          </span>
          <span className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-sm bg-rose-500" /> Expense
          </span>
        </div>
      </div>

      {/* Right: Interactive Category Donut Chart */}
      <div className="lg:col-span-5 min-w-0 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs hover:shadow-md transition-shadow duration-300 flex flex-col">
        <div className="flex items-center gap-2.5 mb-3">
          <div className="w-9 h-9 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center">
            <PieChartIcon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold leading-tight">
              Spending by Category
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Hover a slice or category to highlight
            </p>
          </div>
        </div>

        {categoryData.length === 0 ? (
          <div className="h-64 flex items-center justify-center text-sm text-slate-500">
            No expenses recorded yet.
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-4 flex-1">
            {/* Donut Canvas with Live Center Readout */}
            <div className="relative w-52 h-52 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={62}
                    outerRadius={88}
                    paddingAngle={3}
                    cornerRadius={5}
                    stroke="none"
                    onMouseEnter={(_, index) => setActiveSlice(index)}
                    onMouseLeave={() => setActiveSlice(null)}
                    animationDuration={650}
                  >
                    {categoryData.map((entry, idx) => (
                      <Cell
                        key={entry.name}
                        fill={entry.color}
                        fillOpacity={
                          activeSlice === null || activeSlice === idx ? 1 : 0.25
                        }
                        className="cursor-pointer transition-opacity duration-200 outline-none"
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    content={<CategoryTooltip totalExpense={totalExpense} />}
                  />
                </PieChart>
              </ResponsiveContainer>

              {/* Center Dynamic Readout */}
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 truncate max-w-full">
                  {hoveredItem ? hoveredItem.name : "Total Spent"}
                </span>
                <strong className="text-base font-extrabold tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
                  {formatCurrency(
                    hoveredItem ? hoveredItem.value : totalExpense
                  )}
                </strong>
                {hoveredItem && totalExpense > 0 && (
                  <span className="text-[11px] font-bold text-blue-600 dark:text-blue-400">
                    {Math.round((hoveredItem.value / totalExpense) * 100)}%
                  </span>
                )}
              </div>
            </div>

            {/* Interactive Category Breakdown Legend */}
            <div className="w-full flex-1 flex flex-col gap-1.5 max-h-56 overflow-y-auto pr-1">
              {categoryData.map((item, idx) => {
                const pct =
                  totalExpense > 0
                    ? Math.round((item.value / totalExpense) * 100)
                    : 0;
                const isActive = activeSlice === idx;

                return (
                  <div
                    key={item.name}
                    onMouseEnter={() => setActiveSlice(idx)}
                    onMouseLeave={() => setActiveSlice(null)}
                    className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl text-xs cursor-pointer transition-all duration-150 ${
                      isActive
                        ? "bg-slate-100 dark:bg-slate-800 translate-x-1"
                        : "hover:bg-slate-50 dark:hover:bg-slate-800/50"
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="font-semibold capitalize truncate text-slate-700 dark:text-slate-200">
                        {item.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 tabular-nums">
                      <span className="font-bold text-slate-900 dark:text-slate-100">
                        {formatCurrency(item.value)}
                      </span>
                      <span className="w-8 text-right text-slate-400">
                        {pct}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}