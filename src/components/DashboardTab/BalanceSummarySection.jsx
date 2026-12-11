import { TrendingUp, TrendingDown } from "lucide-react";
import { formatCurrency } from "./utils";

export default function BalanceSummarySection({
  totalCurrent,
  totalIncome,
  totalExpense,
  netSavings,
  savingsRate,
  totalCount,
}) {
  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* Hero Net Balance Card */}
      <div className="lg:col-span-6 relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 text-white p-6 shadow-lg shadow-blue-950/20 hover:shadow-xl transition-all duration-300 group">
        <div className="pointer-events-none absolute -right-12 -top-12 w-48 h-48 rounded-full bg-blue-500/20 blur-2xl group-hover:scale-125 transition-transform duration-500" />
        <div className="pointer-events-none absolute -left-10 -bottom-16 w-40 h-40 rounded-full bg-violet-500/20 blur-2xl" />

        <div className="relative flex flex-col justify-between h-full gap-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-blue-200/80">
                Total Current Balance
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-1 tabular-nums">
                {formatCurrency(totalCurrent)}
              </h2>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white/10 border border-white/15 backdrop-blur-sm">
              {savingsRate}% saved
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-white/10 text-xs text-blue-100/90">
            <span>
              Net Savings:{" "}
              <strong className="text-white tabular-nums">
                {formatCurrency(netSavings)}
              </strong>
            </span>
            <span className="opacity-40">•</span>
            <span>{totalCount} total records</span>
          </div>
        </div>
      </div>

      {/* Total Income Card */}
      <div className="lg:col-span-3 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs hover:shadow-lg hover:-translate-y-1 hover:border-emerald-400/50 transition-all duration-300 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Total Income
          </span>
          <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-4">
          <strong className="text-2xl sm:text-3xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
            {formatCurrency(totalIncome)}
          </strong>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Inflow across accounts
          </p>
        </div>
      </div>

      {/* Total Expense Card */}
      <div className="lg:col-span-3 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs hover:shadow-lg hover:-translate-y-1 hover:border-rose-400/50 transition-all duration-300 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Total Expense
          </span>
          <div className="w-9 h-9 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center">
            <TrendingDown className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-4">
          <strong className="text-2xl sm:text-3xl font-bold text-rose-600 dark:text-rose-400 tabular-nums">
            {formatCurrency(totalExpense)}
          </strong>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Outflow across accounts
          </p>
        </div>
      </div>
    </section>
  );
}