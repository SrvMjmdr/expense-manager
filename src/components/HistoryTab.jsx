import { useState } from "react";
import {
  Search,
  X,
  Trash2,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  ArrowRightLeft,
  Clock,
} from "lucide-react";

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}

const TYPE_PILLS = [
  { id: "all", label: "All" },
  { id: "expense", label: "Expense" },
  { id: "income", label: "Income" },
  { id: "transfer", label: "Transfer" },
];

const badgeStyles = {
  income:
    "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20",
  expense:
    "bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/20",
  transfer:
    "bg-sky-500/10 text-sky-700 dark:text-sky-300 border border-sky-500/20",
};

const amountStyles = {
  income: "text-emerald-600 dark:text-emerald-400 font-bold",
  expense: "text-rose-600 dark:text-rose-400 font-bold",
  transfer: "text-sky-600 dark:text-sky-400 font-bold",
};

export default function HistoryTab({ transactions, loading, error, onDelete }) {
  const [filterType, setFilterType] = useState("all");
  const [filterAccount, setFilterAccount] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const recentFive = transactions.slice(0, 5);

  const filtered = transactions.filter((tx) => {
    const type = String(tx.transaction_type || "").toLowerCase();
    const matchesType = filterType === "all" || type === filterType;
    const matchesAccount =
      filterAccount === "all" ||
      tx.from_account === filterAccount ||
      tx.to_account === filterAccount;

    const searchable = [
      tx.date,
      tx.category,
      tx.transaction_name,
      tx.from_account,
      tx.to_account,
      tx.transaction_description,
    ]
      .join(" ")
      .toLowerCase();

    return (
      matchesType &&
      matchesAccount &&
      searchable.includes(searchQuery.trim().toLowerCase())
    );
  });

  return (
    <div className="flex flex-col gap-5">
      {/* Recent Activity Spotlight (Latest 5 Entries) */}
      {!loading && !error && recentFive.length > 0 && (
        <section className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs">
          <div className="flex items-center gap-2 mb-3.5">
            <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold leading-tight">
                Recent Activity
              </h2>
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
      )}

      {/* Filter & Search Toolbar */}
      <section className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-4 shadow-xs flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold tracking-tight">
              All Transactions
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Showing {filtered.length} of {transactions.length} records (latest
              first)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search item, category, notes..."
                className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white dark:focus:bg-slate-900 transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <select
              value={filterAccount}
              onChange={(e) => setFilterAccount(e.target.value)}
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
                onClick={() => setFilterType(pill.id)}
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

      {/* Loading / Error / Empty / Data */}
      {loading ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 text-center text-sm text-slate-500">
          Loading transactions...
        </div>
      ) : error ? (
        <div className="rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 p-8 text-center text-sm text-rose-600 dark:text-rose-400">
          Error: {error}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 text-center text-sm text-slate-500">
          No matching transactions found.
        </div>
      ) : (
        <>
          {/* MOBILE VIEW: Stacked Touch-Friendly Cards */}
          <div className="md:hidden flex flex-col gap-3">
            {filtered.map((tx, index) => {
              const type = String(tx.transaction_type || "").toLowerCase();
              const rowNo = filtered.length - index;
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
                          badgeStyles[type] || ""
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
                          amountStyles[type] || ""
                        }`}
                      >
                        {type === "income"
                          ? "+"
                          : type === "expense"
                          ? "-"
                          : ""}
                        {formatCurrency(tx.amount)}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {tx.date}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                      {tx.transaction_description || "No description"}
                    </p>
                    <button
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

          {/* PC VIEW: Full Data Table */}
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
                  {filtered.map((tx, index) => {
                    const type = String(tx.transaction_type || "").toLowerCase();
                    return (
                      <tr
                        key={tx.id}
                        className="group hover:bg-blue-50/40 dark:hover:bg-slate-800/50 transition-colors duration-150"
                      >
                        <td className="py-3.5 px-3.5 whitespace-nowrap font-mono text-xs text-slate-400">
                          {filtered.length - index}
                        </td>
                        <td className="py-3.5 px-3.5 whitespace-nowrap text-slate-600 dark:text-slate-300 tabular-nums">
                          {tx.date}
                        </td>
                        <td className="py-3.5 px-3.5 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${
                              badgeStyles[type] || ""
                            }`}
                          >
                            {type}
                          </span>
                        </td>
                        <td
                          className={`py-3.5 px-3.5 whitespace-nowrap tabular-nums ${
                            amountStyles[type] || ""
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
        </>
      )}
    </div>
  );
}