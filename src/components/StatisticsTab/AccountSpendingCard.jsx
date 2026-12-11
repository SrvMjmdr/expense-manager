import { ACCOUNT_BARS, formatCurrency } from "./utils";

export default function AccountSpendingCard({ byAccount, totalExpense }) {
  return (
    <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs">
      <h3 className="text-base font-bold mb-1">Spending by Account</h3>
      <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
        Where your expenses are paid from
      </p>

      <div className="flex flex-col gap-4">
        {["PhonePe", "Wallet", "Cash"].map((acc) => {
          const { Icon, bar, text } = ACCOUNT_BARS[acc];
          const amount = byAccount[acc] || 0;
          const pct =
            totalExpense > 0 ? Math.round((amount / totalExpense) * 100) : 0;

          return (
            <div key={acc} className="group">
              <div className="flex items-center justify-between text-sm mb-1.5">
                <span className="flex items-center gap-2 font-semibold">
                  <Icon className={`w-4 h-4 ${text}`} />
                  {acc}
                </span>
                <div className="flex items-center gap-2 tabular-nums">
                  <span className="font-bold">{formatCurrency(amount)}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500">
                    {pct}%
                  </span>
                </div>
              </div>
              <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${bar} transition-all duration-700 ease-out group-hover:brightness-110`}
                  style={{ width: `${Math.max(pct, amount > 0 ? 3 : 0)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}