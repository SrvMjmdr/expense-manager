import { TrendingDown, Award, Flame, Layers } from "lucide-react";
import { formatCurrency } from "./utils";

export default function StatsKpiCards({ stats, totalCount }) {
  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-4 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Avg Daily Spend
          </span>
          <span className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <TrendingDown className="w-4 h-4" />
          </span>
        </div>
        <p className="text-xl font-extrabold tabular-nums">
          {formatCurrency(stats.avgDailySpend)}
        </p>
        <p className="text-[11px] text-slate-400 mt-1">
          Across {stats.daySpan} day(s)
        </p>
      </div>

      <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-4 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Top Category
          </span>
          <span className="w-8 h-8 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center">
            <Award className="w-4 h-4" />
          </span>
        </div>
        <p className="text-xl font-extrabold capitalize truncate">
          {stats.topCategory ? stats.topCategory.name : "—"}
        </p>
        <p className="text-[11px] text-slate-400 mt-1 tabular-nums">
          {stats.topCategory
            ? `${formatCurrency(stats.topCategory.amount)} spent`
            : "No expenses yet"}
        </p>
      </div>

      <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-4 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Largest Expense
          </span>
          <span className="w-8 h-8 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center">
            <Flame className="w-4 h-4" />
          </span>
        </div>
        <p className="text-xl font-extrabold text-rose-600 dark:text-rose-400 tabular-nums">
          {stats.largestExpense
            ? formatCurrency(stats.largestExpense.amount)
            : "—"}
        </p>
        <p className="text-[11px] text-slate-400 mt-1 truncate">
          {stats.largestExpense
            ? `${stats.largestExpense.transaction_name} · ${stats.largestExpense.date}`
            : "No expenses yet"}
        </p>
      </div>

      <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-4 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Entries Breakdown
          </span>
          <span className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <Layers className="w-4 h-4" />
          </span>
        </div>
        <p className="text-xl font-extrabold tabular-nums">
          {totalCount} total
        </p>
        <p className="text-[11px] text-slate-400 mt-1">
          {stats.expenseCount} exp · {stats.incomeCount} inc ·{" "}
          {stats.transferCount} trf
        </p>
      </div>
    </section>
  );
}