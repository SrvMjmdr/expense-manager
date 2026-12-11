import {
  TrendingUp,
  TrendingDown,
  ArrowRightLeft,
  ArrowRight,
  Trash2,
} from "lucide-react";
import { BADGE_STYLES, AMOUNT_STYLES, formatCurrency } from "./utils";

export default function MobileTransactionList({ transactions, onDelete }) {
  return (
    <div className="md:hidden flex flex-col gap-3">
      {transactions.map((tx, index) => {
        const type = String(tx.transaction_type || "").toLowerCase();
        const rowNo = transactions.length - index;
        const TypeIcon =
          type === "income"
            ? TrendingUp
            : type === "transfer"
            ? ArrowRightLeft
            : TrendingDown;

        return (
          <div
            key={tx.id}
            className="rounded-2xl bg-white dark:bg-slate-900/95 border border-slate-200/80 dark:border-slate-800 p-4 shadow-xs active:scale-[0.99] transition-all duration-200"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    BADGE_STYLES[type] || ""
                  }`}
                >
                  <TypeIcon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-mono text-slate-400">
                      #{rowNo}
                    </span>
                    <h3 className="text-sm font-bold truncate">
                      {tx.transaction_name}
                    </h3>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 mt-1">
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 capitalize">
                      {tx.category}
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
                      {tx.from_account && <span>{tx.from_account}</span>}
                      {tx.from_account && tx.to_account && (
                        <ArrowRight className="w-3 h-3" />
                      )}
                      {tx.to_account && <span>{tx.to_account}</span>}
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-right shrink-0">
                <p
                  className={`text-base tabular-nums ${
                    AMOUNT_STYLES[type] || ""
                  }`}
                >
                  {type === "income" ? "+" : type === "expense" ? "-" : ""}
                  {formatCurrency(tx.amount)}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">{tx.date}</p>
              </div>
            </div>

            <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
              <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                {tx.transaction_description || "No description"}
              </p>
              <button
                type="button"
                onClick={() => onDelete(tx.id)}
                aria-label="Delete transaction"
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950 transition-colors shrink-0 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}