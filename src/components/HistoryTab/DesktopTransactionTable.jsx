import { Trash2 } from "lucide-react";
import { BADGE_STYLES, AMOUNT_STYLES, formatCurrency } from "./utils";

export default function DesktopTransactionTable({ transactions, onDelete }) {
  return (
    <div className="hidden md:block rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm min-w-[920px]">
          <thead>
            <tr className="bg-slate-50/90 dark:bg-slate-950/90 text-slate-500 dark:text-slate-400 text-[11px] uppercase tracking-wider text-left">
              <th className="py-3.5 px-3.5 border-b border-slate-200 dark:border-slate-800">No.</th>
              <th className="py-3.5 px-3.5 border-b border-slate-200 dark:border-slate-800">Date</th>
              <th className="py-3.5 px-3.5 border-b border-slate-200 dark:border-slate-800">Transaction</th>
              <th className="py-3.5 px-3.5 border-b border-slate-200 dark:border-slate-800">Amount</th>
              <th className="py-3.5 px-3.5 border-b border-slate-200 dark:border-slate-800">Category</th>
              <th className="py-3.5 px-3.5 border-b border-slate-200 dark:border-slate-800">TransactionName</th>
              <th className="py-3.5 px-3.5 border-b border-slate-200 dark:border-slate-800">FromAccount</th>
              <th className="py-3.5 px-3.5 border-b border-slate-200 dark:border-slate-800">ToAccount</th>
              <th className="py-3.5 px-3.5 border-b border-slate-200 dark:border-slate-800">TransactionDescription</th>
              <th className="py-3.5 px-3.5 border-b border-slate-200 dark:border-slate-800 text-right">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {transactions.map((tx, index) => {
              const type = String(tx.transaction_type || "").toLowerCase();
              return (
                <tr
                  key={tx.id}
                  className="group hover:bg-blue-50/40 dark:hover:bg-slate-800/50 transition-colors duration-150"
                >
                  <td className="py-3.5 px-3.5 whitespace-nowrap font-mono text-xs text-slate-400">
                    {transactions.length - index}
                  </td>
                  <td className="py-3.5 px-3.5 whitespace-nowrap text-slate-600 dark:text-slate-300 tabular-nums">
                    {tx.date}
                  </td>
                  <td className="py-3.5 px-3.5 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${
                        BADGE_STYLES[type] || ""
                      }`}
                    >
                      {type}
                    </span>
                  </td>
                  <td
                    className={`py-3.5 px-3.5 whitespace-nowrap tabular-nums ${
                      AMOUNT_STYLES[type] || ""
                    }`}
                  >
                    {formatCurrency(tx.amount)}
                  </td>
                  <td className="py-3.5 px-3.5 whitespace-nowrap">
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-xs font-medium capitalize">
                      {tx.category}
                    </span>
                  </td>
                  <td className="py-3.5 px-3.5 whitespace-nowrap font-semibold text-slate-900 dark:text-slate-100">
                    {tx.transaction_name}
                  </td>
                  <td className="py-3.5 px-3.5 whitespace-nowrap text-slate-600 dark:text-slate-300">
                    {tx.from_account || "—"}
                  </td>
                  <td className="py-3.5 px-3.5 whitespace-nowrap text-slate-600 dark:text-slate-300">
                    {tx.to_account || "—"}
                  </td>
                  <td
                    className="py-3.5 px-3.5 text-slate-500 dark:text-slate-400 max-w-xs truncate"
                    title={tx.transaction_description}
                  >
                    {tx.transaction_description || "—"}
                  </td>
                  <td className="py-3.5 px-3.5 whitespace-nowrap text-right">
                    <button
                      type="button"
                      onClick={() => onDelete(tx.id)}
                      title="Delete transaction"
                      className="p-1.5 rounded-lg text-slate-400 opacity-70 group-hover:opacity-100 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950 cursor-pointer transition-all duration-150"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}