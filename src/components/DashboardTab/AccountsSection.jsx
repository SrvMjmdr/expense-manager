import { Pencil, Check } from "lucide-react";
import { ACCOUNT_META, formatCurrency } from "./utils";

export default function AccountsSection({
  balances,
  opening,
  editingOpening,
  onToggleEdit,
  onOpeningChange,
}) {
  return (
    <section>
      <div className="flex items-center justify-between mb-3.5">
        <div>
          <h3 className="text-base font-bold tracking-tight">Accounts</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Live balances calculated from opening balance + transactions
          </p>
        </div>
        <button
          type="button"
          onClick={onToggleEdit}
          className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer transition-all duration-200 active:scale-95"
        >
          {editingOpening ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-500" /> Done
            </>
          ) : (
            <>
              <Pencil className="w-3.5 h-3.5" /> Edit Opening
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {["PhonePe", "Wallet", "Cash"].map((acc) => {
          const { Icon, gradient, softBg, ring } = ACCOUNT_META[acc];
          const isNegative = balances[acc] < 0;

          return (
            <div
              key={acc}
              className={`relative overflow-hidden rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-300 ${ring}`}
            >
              <div
                className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${gradient}`}
              />

              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center ${softBg}`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="font-bold text-sm">{acc}</span>
                </div>
                <span className="text-[11px] text-slate-400 font-medium">
                  Live
                </span>
              </div>

              <div
                className={`text-2xl font-extrabold tabular-nums ${
                  isNegative
                    ? "text-rose-600 dark:text-rose-400"
                    : "text-slate-900 dark:text-slate-100"
                }`}
              >
                {formatCurrency(balances[acc])}
              </div>

              <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>Opening:</span>
                {editingOpening ? (
                  <input
                    type="number"
                    step="0.01"
                    value={opening[acc]}
                    onChange={(e) => onOpeningChange(acc, e.target.value)}
                    className="w-24 px-2 py-1 rounded-lg border border-blue-400 bg-slate-50 dark:bg-slate-950 text-right font-semibold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                ) : (
                  <span className="font-semibold tabular-nums">
                    {formatCurrency(opening[acc])}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}