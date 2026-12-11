import {
  CheckCircle2,
  RotateCw,
  Loader2,
  Trash2,
  ArrowRight,
} from "lucide-react";

export default function AiReviewSection({
  rows,
  analyzing,
  saving,
  canRedo,
  onRedoAnalyze,
  onDiscard,
  onSaveAll,
  onUpdateRow,
  onRemoveRow,
}) {
  if (!rows || rows.length === 0) return null;

  return (
    <section className="rounded-2xl bg-white dark:bg-slate-900 border-2 border-blue-500/60 p-5 shadow-xl shadow-blue-600/10 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-base font-bold flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-blue-500" />
            Review AI Entries ({rows.length})
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Tweak any field, redo AI analysis, or save everything in one tap.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <button
            type="button"
            disabled={analyzing || saving || !canRedo}
            onClick={onRedoAnalyze}
            className="flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 text-blue-600 dark:text-blue-400 disabled:opacity-50 text-xs sm:text-sm font-semibold cursor-pointer transition-all active:scale-95"
          >
            <RotateCw
              className={`w-3.5 h-3.5 ${analyzing ? "animate-spin" : ""}`}
            />
            <span>{analyzing ? "Analyzing..." : "Redo Analyze"}</span>
          </button>

          <button
            type="button"
            onClick={onDiscard}
            className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
          >
            Discard
          </button>

          <button
            type="button"
            onClick={onSaveAll}
            disabled={saving || analyzing}
            className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold shadow-md shadow-emerald-600/25 cursor-pointer transition-all active:scale-95"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Saving...
              </>
            ) : (
              `Confirm & Save (${rows.length})`
            )}
          </button>
        </div>
      </div>

      {/* Mobile Editable Cards */}
      <div className="md:hidden flex flex-col gap-3">
        {rows.map((row, i) => (
          <div
            key={i}
            className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex flex-col gap-2.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
                {row.transaction_type}
              </span>
              <button
                type="button"
                onClick={() => onRemoveRow(i)}
                className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-100 dark:hover:bg-rose-950"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={row.transaction_name}
                onChange={(e) =>
                  onUpdateRow(i, "transaction_name", e.target.value)
                }
                placeholder="Name"
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold"
              />
              <input
                type="number"
                step="0.01"
                value={row.amount}
                onChange={(e) => onUpdateRow(i, "amount", e.target.value)}
                placeholder="Amount"
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-bold text-right tabular-nums"
              />
              <input
                type="text"
                value={row.category}
                onChange={(e) => onUpdateRow(i, "category", e.target.value)}
                placeholder="Category"
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
              />
              <input
                type="date"
                value={row.date}
                onChange={(e) => onUpdateRow(i, "date", e.target.value)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
              />
            </div>

            <div className="flex items-center gap-2 text-xs">
              <input
                type="text"
                value={row.from_account}
                onChange={(e) => onUpdateRow(i, "from_account", e.target.value)}
                placeholder="From"
                className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
              <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <input
                type="text"
                value={row.to_account}
                onChange={(e) => onUpdateRow(i, "to_account", e.target.value)}
                placeholder="To"
                className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>

            <input
              type="text"
              value={row.transaction_description}
              onChange={(e) =>
                onUpdateRow(i, "transaction_description", e.target.value)
              }
              placeholder="Description"
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-600 dark:text-slate-300"
            />
          </div>
        ))}
      </div>

      {/* Desktop Editable Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-xs border-collapse min-w-[850px]">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-950 text-slate-500 uppercase text-left">
              <th className="p-2.5 border-b border-slate-200 dark:border-slate-800">Date</th>
              <th className="p-2.5 border-b border-slate-200 dark:border-slate-800">Type</th>
              <th className="p-2.5 border-b border-slate-200 dark:border-slate-800">Amount</th>
              <th className="p-2.5 border-b border-slate-200 dark:border-slate-800">Category</th>
              <th className="p-2.5 border-b border-slate-200 dark:border-slate-800">Name</th>
              <th className="p-2.5 border-b border-slate-200 dark:border-slate-800">From</th>
              <th className="p-2.5 border-b border-slate-200 dark:border-slate-800">To</th>
              <th className="p-2.5 border-b border-slate-200 dark:border-slate-800">Description</th>
              <th className="p-2.5 border-b border-slate-200 dark:border-slate-800"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {rows.map((row, i) => (
              <tr
                key={i}
                className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
              >
                <td className="p-1.5">
                  <input
                    type="date"
                    value={row.date}
                    onChange={(e) => onUpdateRow(i, "date", e.target.value)}
                    className="px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent"
                  />
                </td>
                <td className="p-1.5 capitalize font-bold text-blue-600 dark:text-blue-400">
                  {row.transaction_type}
                </td>
                <td className="p-1.5">
                  <input
                    type="number"
                    step="0.01"
                    value={row.amount}
                    onChange={(e) => onUpdateRow(i, "amount", e.target.value)}
                    className="w-20 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent font-semibold tabular-nums"
                  />
                </td>
                <td className="p-1.5">
                  <input
                    type="text"
                    value={row.category}
                    onChange={(e) => onUpdateRow(i, "category", e.target.value)}
                    className="w-28 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent"
                  />
                </td>
                <td className="p-1.5">
                  <input
                    type="text"
                    value={row.transaction_name}
                    onChange={(e) =>
                      onUpdateRow(i, "transaction_name", e.target.value)
                    }
                    className="w-32 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent font-semibold"
                  />
                </td>
                <td className="p-1.5">
                  <input
                    type="text"
                    value={row.from_account}
                    onChange={(e) =>
                      onUpdateRow(i, "from_account", e.target.value)
                    }
                    className="w-20 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent"
                  />
                </td>
                <td className="p-1.5">
                  <input
                    type="text"
                    value={row.to_account}
                    onChange={(e) => onUpdateRow(i, "to_account", e.target.value)}
                    className="w-20 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent"
                  />
                </td>
                <td className="p-1.5">
                  <input
                    type="text"
                    value={row.transaction_description}
                    onChange={(e) =>
                      onUpdateRow(i, "transaction_description", e.target.value)
                    }
                    className="w-52 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent"
                  />
                </td>
                <td className="p-1.5 text-right">
                  <button
                    type="button"
                    onClick={() => onRemoveRow(i)}
                    title="Remove row"
                    className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950 cursor-pointer transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}