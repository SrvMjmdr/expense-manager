import { Activity, TrendingUp, TrendingDown } from "lucide-react";
import { formatCurrency } from "./utils";

export default function DailyRatesCard({
  monthTitle,
  isCurrentMonth,
  isFutureMonth,
  rateDays,
  incomePerDay,
  expensePerDay,
  netPerDay,
}) {
  return (
    <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between gap-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Activity className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-bold leading-tight">
              Daily Cashflow Rate
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {isCurrentMonth
                ? `Average over ${rateDays} elapsed day(s) in ${monthTitle}`
                : isFutureMonth
                ? "Upcoming month"
                : `Average across all ${rateDays} days`}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/60 hover:-translate-y-0.5 transition-transform duration-200">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            <TrendingUp className="w-3.5 h-3.5" />
            Income / Day
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums mt-1.5">
            {formatCurrency(incomePerDay)}
          </p>
        </div>

        <div className="p-3.5 rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200/70 dark:border-rose-900/60 hover:-translate-y-0.5 transition-transform duration-200">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-700 dark:text-rose-400">
            <TrendingDown className="w-3.5 h-3.5" />
            Expense / Day
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-rose-600 dark:text-rose-400 tabular-nums mt-1.5">
            {formatCurrency(expensePerDay)}
          </p>
        </div>
      </div>

      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
        <span className="text-slate-500 dark:text-slate-400 font-medium">
          Net Daily Pace
        </span>
        <span
          className={`font-bold tabular-nums ${
            netPerDay >= 0
              ? "text-emerald-600 dark:text-emerald-400"
              : "text-rose-600 dark:text-rose-400"
          }`}
        >
          {netPerDay >= 0 ? "+" : ""}
          {formatCurrency(netPerDay)} / day
        </span>
      </div>
    </div>
  );
}