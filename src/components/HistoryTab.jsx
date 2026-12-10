import { useState } from "react";

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(Number(value) || 0);
}

const badgeStyles = {
  income: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
  expense: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
  transfer: "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300",
};

const amountStyles = {
  income: "text-green-600 dark:text-green-400 font-semibold",
  expense: "text-red-600 dark:text-red-400 font-semibold",
  transfer: "text-sky-600 dark:text-sky-400 font-semibold",
};

export default function HistoryTab({ transactions, loading, error, onDelete }) {
  const [filterType, setFilterType] = useState("all");
  const [filterAccount, setFilterAccount] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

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
    <section className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h2 className="text-lg font-semibold">
          Transaction History ({filtered.length})
        </h2>

        <div className="flex flex-wrap gap-2">
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm"
          >
            <option value="all">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
            <option value="transfer">Transfer</option>
          </select>

          <select
            value={filterAccount}
            onChange={(e) => setFilterAccount(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm"
          >
            <option value="all">All Accounts</option>
            <option value="PhonePe">PhonePe</option>
            <option value="Wallet">Wallet</option>
            <option value="Cash">Cash</option>
          </select>

          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search name, category, notes..."
            className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm w-56 max-w-full"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm min-w-[920px]">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider text-left">
              <th className="py-3 px-3 border-b border-slate-200 dark:border-slate-700">No.</th>
              <th className="py-3 px-3 border-b border-slate-200 dark:border-slate-700">Date</th>
              <th className="py-3 px-3 border-b border-slate-200 dark:border-slate-700">Transaction</th>
              <th className="py-3 px-3 border-b border-slate-200 dark:border-slate-700">Amount</th>
              <th className="py-3 px-3 border-b border-slate-200 dark:border-slate-700">Category</th>
              <th className="py-3 px-3 border-b border-slate-200 dark:border-slate-700">TransactionName</th>
              <th className="py-3 px-3 border-b border-slate-200 dark:border-slate-700">FromAccount</th>
              <th className="py-3 px-3 border-b border-slate-200 dark:border-slate-700">ToAccount</th>
              <th className="py-3 px-3 border-b border-slate-200 dark:border-slate-700">TransactionDescription</th>
              <th className="py-3 px-3 border-b border-slate-200 dark:border-slate-700">Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="10" className="text-center py-8 text-slate-500">
                  Loading transactions...
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td colSpan="10" className="text-center py-8 text-red-500">
                  Error: {error}
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan="10" className="text-center py-8 text-slate-500">
                  No transactions found.
                </td>
              </tr>
            ) : (
              filtered.map((tx, index) => {
                const type = String(tx.transaction_type || "").toLowerCase();
                return (
                  <tr
                    key={tx.id}
                    className="border-b border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/40"
                  >
                    <td className="py-3 px-3 whitespace-nowrap font-mono text-slate-500">
                      {filtered.length - index}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">{tx.date}</td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${
                          badgeStyles[type] || ""
                        }`}
                      >
                        {type}
                      </span>
                    </td>
                    <td
                      className={`py-3 px-3 whitespace-nowrap ${
                        amountStyles[type] || ""
                      }`}
                    >
                      {formatCurrency(tx.amount)}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap capitalize">
                      {tx.category}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap font-semibold">
                      {tx.transaction_name}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      {tx.from_account || "-"}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      {tx.to_account || "-"}
                    </td>
                    <td className="py-3 px-3 text-slate-500 dark:text-slate-400 min-w-[200px]">
                      {tx.transaction_description || "-"}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <button
                        onClick={() => onDelete(tx.id)}
                        className="text-xs px-2.5 py-1 rounded-md border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950 cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}