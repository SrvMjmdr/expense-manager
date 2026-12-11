import { ArrowRight, Trash2, X } from "lucide-react";
import {
  BADGE_STYLES,
  AMOUNT_STYLES,
  formatCurrency,
  formatReadableDate,
} from "./utils";

export default function DayTransactionsPanel({
  panelRef,
  selectedDate,
  dayData,
  onClose,
  onDelete,
}) {
  if (!selectedDate) return null;

  return (
    <div
      ref={panelRef}
      className="mt-5 pt-5 border-t border-slate-200 dark:border-slate-800 animate-fade-up"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h4 className="text-sm sm:text-base font-bold">
            {formatReadableDate(selectedDate)}
          </h4>
          <div className="flex flex-wrap items-center gap-3 text-xs mt-1 tabular-nums">
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
              Income: +{formatCurrency(dayData?.income || 0)}
            </span>
            <span className="text-rose-600 dark:text-rose-400 font-semibold">
              Expense: -{formatCurrency(dayData?.expense || 0)}
            </span>
            <span
              className={`font-bold ${
                (dayData?.net || 0) >= 0
                  ? "text-blue-600 dark:text-blue-400"
                  : "text-rose-600 dark:text-rose-400"
              }`}
            >
              Net: {(dayData?.net || 0) >= 0 ? "+" : ""}
              {formatCurrency(dayData?.net || 0)}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close day details"
          className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {!dayData || dayData.items.length === 0 ? (
        <div className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800 p-6 text-center text-xs sm:text-sm text-slate-500">
          No transactions recorded on this day.
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {dayData.items.map((tx) => {
            const type = String(tx.transaction_type || "").toLowerCase();
            return (
              <div
                key={tx.id}
                className="p-3.5 rounded-xl bg-slate-50/90 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800 hover:border-blue-400/50 transition-all flex items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        BADGE_STYLES[type] || ""
                      }`}
                    >
                      {type}
                    </span>
                    <span className="text-sm font-bold truncate">
                      {tx.transaction_name}
                    </span>
                    <span className="text-[11px] px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 capitalize">
                      {tx.category}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1 font-medium text-slate-600 dark:text-slate-300">
                      {tx.from_account && <span>{tx.from_account}</span>}
                      {tx.from_account && tx.to_account && (
                        <ArrowRight className="w-3 h-3" />
                      )}
                      {tx.to_account && <span>{tx.to_account}</span>}
                    </span>
                    {tx.transaction_description && (
                      <>
                        <span>·</span>
                        <span className="truncate">
                          {tx.transaction_description}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`text-sm sm:text-base tabular-nums ${
                      AMOUNT_STYLES[type] || ""
                    }`}
                  >
                    {type === "income" ? "+" : type === "expense" ? "-" : ""}
                    {formatCurrency(tx.amount)}
                  </span>
                  {onDelete && (
                    <button
                      type="button"
                      onClick={() => onDelete(tx.id)}
                      title="Delete transaction"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950 cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}