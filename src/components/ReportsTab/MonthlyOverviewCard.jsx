import { PiggyBank, Wallet } from "lucide-react";
import { formatCurrency } from "./utils";

export default function MonthlyOverviewCard({
  monthTitle,
  openingBalance,
  endingBalance,
  monthIncome,
  monthExpense,
  netSavings,
}) {
  return (
    <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between gap-4">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
          <PiggyBank className="w-4 h-4" />
        </div>
        <div>
          <h3 className="text-base font-bold leading-tight">
            Monthly Overview
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Opening balance through ending balance for {monthTitle}
          </p>
        </div>
      </div>

      {/* Opening -> Ending Balance */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/70 dark:border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Opening Balance
            </span>
            <p className="text-lg sm:text-xl font-extrabold tabular-nums mt-0.5">
              {formatCurrency(openingBalance)}
            </p>
          </div>
          <Wallet className="w-5 h-5 text-slate-400" />
        </div>

        <div className="p-3.5 rounded-xl bg-gradient-to-br from-slate-900 to-blue-950 text-white border border-blue-900/60 flex items-center justify-between shadow-sm">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-200/80">
              Ending Balance
            </span>
            <p className="text-lg sm:text-xl font-extrabold tabular-nums mt-0.5">
              {formatCurrency(endingBalance)}
            </p>
          </div>
          <Wallet className="w-5 h-5 text-blue-300" />
        </div>
      </div>

      {/* Income / Expense / Net Savings Row */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800">
          <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Income
          </span>
          <strong className="text-sm sm:text-base font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
            +{formatCurrency(monthIncome)}
          </strong>
        </div>

        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800">
          <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Expense
          </span>
          <strong className="text-sm sm:text-base font-bold text-rose-600 dark:text-rose-400 tabular-nums">
            -{formatCurrency(monthExpense)}
          </strong>
        </div>

        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800">
          <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Net Savings
          </span>
          <strong
            className={`text-sm sm:text-base font-bold tabular-nums ${
              netSavings >= 0
                ? "text-blue-600 dark:text-blue-400"
                : "text-rose-600 dark:text-rose-400"
            }`}
          >
            {netSavings >= 0 ? "+" : ""}
            {formatCurrency(netSavings)}
          </strong>
        </div>
      </div>
    </div>
  );
}