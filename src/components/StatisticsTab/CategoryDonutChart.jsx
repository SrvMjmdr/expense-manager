import { useMemo, useState } from "react";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";
import { PieChart as PieChartIcon } from "lucide-react";
import { DONUT_COLORS, formatCurrency } from "./utils";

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

export default function CategoryDonutChart({ transactions }) {
  const [activeSlice, setActiveSlice] = useState(null);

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

  const hoveredItem = activeSlice !== null ? categoryData[activeSlice] : null;

  return (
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

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 truncate max-w-full">
                {hoveredItem ? hoveredItem.name : "Total Spent"}
              </span>
              <strong className="text-base font-extrabold tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
                {formatCurrency(hoveredItem ? hoveredItem.value : totalExpense)}
              </strong>
              {hoveredItem && totalExpense > 0 && (
                <span className="text-[11px] font-bold text-blue-600 dark:text-blue-400">
                  {Math.round((hoveredItem.value / totalExpense) * 100)}%
                </span>
              )}
            </div>
          </div>

          {/* Interactive Legend */}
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
  );
}