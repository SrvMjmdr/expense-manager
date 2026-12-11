import { Clock, ArrowRightLeft } from "lucide-react";
import { formatCurrency } from "./utils";

export default function RecentActivityCard({ recentFive }) {
  if (!recentFive || recentFive.length === 0) return null;

  return (
    <section className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs">
      <div className="flex items-center gap-2 mb-3.5">
        <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
          <Clock className="w-4 h-4" />
        </div>
        <div>
          <h2 className="text-base font-bold leading-tight">Recent Activity</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Your 5 most recent transactions
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {recentFive.map((tx) => {
          const type = String(tx.transaction_type || "").toLowerCase();
          const color =
            type === "income"
              ? "text-emerald-600 dark:text-emerald-400"
              : type === "transfer"
              ? "text-sky-600 dark:text-sky-400"
              : "text-rose-600 dark:text-rose-400";
          const prefix =
            type === "income" ? "+" : type === "expense" ? "-" : "";

          return (
            <div
              key={tx.id}
              className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-950/70 border border-slate-200/70 dark:border-slate-800 hover:border-blue-400/60 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between gap-2"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-bold truncate">
                  {tx.transaction_name}
                </p>
                <p
                  className={`text-sm font-extrabold tabular-nums shrink-0 ${color}`}
                >
                  {prefix}
                  {formatCurrency(tx.amount)}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                <span className="truncate capitalize">
                  {tx.category} ·{" "}
                  {type === "transfer" ? (
                    <span className="inline-flex items-center gap-0.5">
                      {tx.from_account}
                      <ArrowRightLeft className="w-2.5 h-2.5 inline" />
                      {tx.to_account}
                    </span>
                  ) : (
                    tx.from_account || tx.to_account
                  )}
                </span>
                <span className="shrink-0">{tx.date}</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}