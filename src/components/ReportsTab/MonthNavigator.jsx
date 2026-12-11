import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";

export default function MonthNavigator({
  monthTitle,
  isCurrentMonth,
  onPrevMonth,
  onNextMonth,
  onJumpToCurrent,
}) {
  return (
    <section className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-xs flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-blue-600/25 shrink-0">
          <CalendarDays className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg font-bold tracking-tight">Monthly Report</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Daily cashflow rates, balances &amp; interactive day calendar
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
        {!isCurrentMonth && (
          <button
            type="button"
            onClick={onJumpToCurrent}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-500/20 cursor-pointer transition-colors"
          >
            Current Month
          </button>
        )}

        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
          <button
            type="button"
            onClick={onPrevMonth}
            aria-label="Previous month"
            className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="px-3 text-xs sm:text-sm font-bold min-w-[125px] text-center">
            {monthTitle}
          </span>
          <button
            type="button"
            onClick={onNextMonth}
            aria-label="Next month"
            className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}