import { Search, X } from "lucide-react";
import { TYPE_PILLS } from "./utils";

export default function HistoryFilters({
  shownCount,
  totalCount,
  searchQuery,
  filterAccount,
  filterType,
  onSearchChange,
  onAccountChange,
  onTypeChange,
}) {
  return (
    <section className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-4 shadow-xs flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold tracking-tight">All Transactions</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Showing {shownCount} of {totalCount} records (latest first)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search item, category, notes..."
              className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white dark:focus:bg-slate-900 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <select
            value={filterAccount}
            onChange={(e) => onAccountChange(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
          >
            <option value="all">All Accounts</option>
            <option value="PhonePe">PhonePe</option>
            <option value="Wallet">Wallet</option>
            <option value="Cash">Cash</option>
          </select>
        </div>
      </div>

      {/* Segmented Type Filter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
        {TYPE_PILLS.map((pill) => {
          const active = filterType === pill.id;
          return (
            <button
              key={pill.id}
              type="button"
              onClick={() => onTypeChange(pill.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-all duration-200 active:scale-95 ${
                active
                  ? "bg-blue-600 text-white shadow-sm shadow-blue-600/30"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
              }`}
            >
              {pill.label}
            </button>
          );
        })}
      </div>
    </section>
  );
}