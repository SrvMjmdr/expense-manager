import { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { BarChart3 } from "lucide-react";
import {
  formatCurrency,
  formatCompact,
  formatMonthLabel,
  formatDayLabel,
} from "./utils";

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

export default function CashflowBarChart({ transactions }) {
  const [periodMode, setPeriodMode] = useState("monthly");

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

  return (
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

      <div className="flex items-center justify-center gap-6 mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs font-medium text-slate-600 dark:text-slate-300">
        <span className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-sm bg-emerald-500" /> Income
        </span>
        <span className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-sm bg-rose-500" /> Expense
        </span>
      </div>
    </div>
  );
}