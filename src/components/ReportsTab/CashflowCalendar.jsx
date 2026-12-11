import { WEEKDAYS, formatCompactNum } from "./utils";

export default function CashflowCalendar({
  monthTitle,
  calendarCells,
  todayYmd,
  selectedDate,
  onSelectDay,
}) {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-base font-bold">
            Cashflow Calendar — {monthTitle}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Tap any date to view all transactions for that day
          </p>
        </div>

        {/* Color Legend */}
        <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-emerald-500/25 border border-emerald-500/60" />
            Net Positive
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-rose-500/25 border border-rose-500/60" />
            Net Negative
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-sky-500/20 border border-sky-500/50" />
            Transfer / Zero
          </span>
        </div>
      </div>

      {/* Weekday Headers */}
      <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-1.5 text-center">
        {WEEKDAYS.map((dayName) => (
          <div
            key={dayName}
            className="text-[11px] font-bold uppercase tracking-wider text-slate-400 py-1"
          >
            {dayName}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1 sm:gap-2">
        {calendarCells.map((cell) => {
          if (cell.empty) {
            return (
              <div
                key={cell.key}
                className="min-h-[76px] sm:min-h-[96px] rounded-xl bg-slate-50/40 dark:bg-slate-950/30"
              />
            );
          }

          const { day, ymd, data } = cell;
          const isToday = ymd === todayYmd;
          const isSelected = ymd === selectedDate;
          const hasActivity = Boolean(data && data.items.length > 0);

          let toneClass =
            "bg-slate-50/70 dark:bg-slate-950/60 border-slate-200/70 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700";

          if (hasActivity) {
            if (data.net > 0) {
              toneClass =
                "bg-emerald-50/90 dark:bg-emerald-950/40 border-emerald-300/80 dark:border-emerald-800/80 hover:bg-emerald-100/80 dark:hover:bg-emerald-900/40";
            } else if (data.net < 0) {
              toneClass =
                "bg-rose-50/90 dark:bg-rose-950/40 border-rose-300/80 dark:border-rose-800/80 hover:bg-rose-100/80 dark:hover:bg-rose-900/40";
            } else {
              toneClass =
                "bg-sky-50/80 dark:bg-sky-950/35 border-sky-300/70 dark:border-sky-800/70 hover:bg-sky-100/70 dark:hover:bg-sky-900/40";
            }
          }

          return (
            <button
              key={ymd}
              type="button"
              onClick={() => onSelectDay(ymd)}
              className={`min-h-[78px] sm:min-h-[98px] p-1.5 sm:p-2 rounded-xl border text-left flex flex-col justify-between cursor-pointer transition-all duration-150 hover:scale-[1.02] active:scale-[0.98] ${toneClass} ${
                isSelected
                  ? "ring-2 ring-blue-600 dark:ring-blue-400 shadow-md"
                  : ""
              }`}
            >
              {/* Day Number + Item Count */}
              <div className="flex items-center justify-between w-full">
                <span
                  className={`text-[11px] sm:text-xs font-bold leading-none ${
                    isToday
                      ? "w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center"
                      : "text-slate-700 dark:text-slate-200"
                  }`}
                >
                  {day}
                </span>
                {hasActivity && (
                  <span className="hidden sm:inline text-[10px] font-semibold text-slate-400">
                    {data.items.length}
                  </span>
                )}
              </div>

              {/* Income / Expense / Net Values */}
              {hasActivity ? (
                <div className="w-full flex flex-col gap-0.5 text-[9px] sm:text-[11px] leading-tight tabular-nums mt-1">
                  <span className="text-emerald-700 dark:text-emerald-400 font-semibold truncate">
                    +{formatCompactNum(data.income)}
                  </span>
                  <span className="text-rose-700 dark:text-rose-400 font-semibold truncate">
                    -{formatCompactNum(data.expense)}
                  </span>
                  <span
                    className={`pt-0.5 mt-0.5 border-t border-black/10 dark:border-white/10 font-extrabold truncate ${
                      data.net > 0
                        ? "text-emerald-700 dark:text-emerald-300"
                        : data.net < 0
                        ? "text-rose-700 dark:text-rose-300"
                        : "text-sky-700 dark:text-sky-300"
                    }`}
                  >
                    {data.net > 0 ? "+" : data.net < 0 ? "-" : ""}
                    {formatCompactNum(data.net)}
                  </span>
                </div>
              ) : (
                <span className="text-[10px] text-slate-300 dark:text-slate-700">
                  —
                </span>
              )}
            </button>
          );
        })}
      </div>
    </>
  );
}