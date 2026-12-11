import { formatCurrency } from "./utils";

export default function TopExpensesCard({ topFiveExpenses }) {
  return (
    <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs">
      <h3 className="text-base font-bold mb-1">Top 5 Largest Expenses</h3>
      <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
        Highest single outflows in this timeframe
      </p>

      {topFiveExpenses.length === 0 ? (
        <p className="text-sm text-slate-500 py-8 text-center">
          No expenses recorded in this period.
        </p>
      ) : (
        <div className="flex flex-col divide-y divide-slate-100 dark:divide-slate-800">
          {topFiveExpenses.map((tx, idx) => (
            <div
              key={tx.id}
              className="py-3 flex items-center justify-between gap-3 hover:translate-x-1 transition-transform duration-200"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-7 h-7 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-bold flex items-center justify-center shrink-0">
                  #{idx + 1}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold truncate">
                    {tx.transaction_name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    <span className="capitalize">{tx.category}</span> ·{" "}
                    {tx.from_account} · {tx.date}
                  </p>
                </div>
              </div>
              <span className="text-sm sm:text-base font-extrabold text-rose-600 dark:text-rose-400 tabular-nums shrink-0">
                -{formatCurrency(tx.amount)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}