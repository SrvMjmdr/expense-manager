import { useState } from "react";

const DEFAULT_OPENING = {
  PhonePe: 170.96,
  Wallet: 66,
  Cash: 100,
};

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(Number(value) || 0);
}

export default function DashboardTab({ transactions }) {
  const [opening, setOpening] = useState(() => {
    try {
      const saved = localStorage.getItem("opening_balances");
      return saved ? JSON.parse(saved) : DEFAULT_OPENING;
    } catch {
      return DEFAULT_OPENING;
    }
  });
  const [editingOpening, setEditingOpening] = useState(false);

  // Totals & Account Balances
  let totalIncome = 0;
  let totalExpense = 0;

  const balances = {
    PhonePe: Number(opening.PhonePe) || 0,
    Wallet: Number(opening.Wallet) || 0,
    Cash: Number(opening.Cash) || 0,
  };

  const expenseByCategory = {};

  for (const tx of transactions) {
    const amt = Number(tx.amount) || 0;
    const type = String(tx.transaction_type || "").toLowerCase();

    if (type === "income") {
      totalIncome += amt;
      if (tx.to_account && tx.to_account in balances) {
        balances[tx.to_account] += amt;
      }
    } else if (type === "expense") {
      totalExpense += amt;
      if (tx.from_account && tx.from_account in balances) {
        balances[tx.from_account] -= amt;
      }
      const cat = tx.category || "Other";
      expenseByCategory[cat] = (expenseByCategory[cat] || 0) + amt;
    } else if (type === "transfer") {
      if (tx.from_account && tx.from_account in balances) {
        balances[tx.from_account] -= amt;
      }
      if (tx.to_account && tx.to_account in balances) {
        balances[tx.to_account] += amt;
      }
    }
  }

  const netSavings = totalIncome - totalExpense;
  const totalOpening =
    (Number(opening.PhonePe) || 0) +
    (Number(opening.Wallet) || 0) +
    (Number(opening.Cash) || 0);
  const totalCurrent = balances.PhonePe + balances.Wallet + balances.Cash;

  const topCategories = Object.entries(expenseByCategory).sort(
    (a, b) => b[1] - a[1]
  );

  function handleOpeningChange(account, val) {
    const updated = { ...opening, [account]: parseFloat(val) || 0 };
    setOpening(updated);
    localStorage.setItem("opening_balances", JSON.stringify(updated));
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Top Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 shadow-xs">
          <span className="block text-sm text-slate-500 dark:text-slate-400">
            Total Income
          </span>
          <strong className="text-2xl font-bold text-green-600 dark:text-green-400">
            {formatCurrency(totalIncome)}
          </strong>
        </div>

        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 shadow-xs">
          <span className="block text-sm text-slate-500 dark:text-slate-400">
            Total Expense
          </span>
          <strong className="text-2xl font-bold text-red-600 dark:text-red-400">
            {formatCurrency(totalExpense)}
          </strong>
        </div>

        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 shadow-xs">
          <span className="block text-sm text-slate-500 dark:text-slate-400">
            Net Savings
          </span>
          <strong
            className={`text-2xl font-bold ${
              netSavings >= 0
                ? "text-blue-600 dark:text-blue-400"
                : "text-red-600 dark:text-red-400"
            }`}
          >
            {formatCurrency(netSavings)}
          </strong>
        </div>
      </section>

      {/* Account Balances Panel */}
      <section className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5 shadow-xs">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 className="text-lg font-semibold">Account Balances</h2>
          <button
            onClick={() => setEditingOpening((prev) => !prev)}
            className="text-xs px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
          >
            {editingOpening ? "Done" : "Edit Opening"}
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400 text-xs uppercase text-left">
                <th className="py-2.5 px-3 border-b border-slate-200 dark:border-slate-700">
                  Account
                </th>
                <th className="py-2.5 px-3 border-b border-slate-200 dark:border-slate-700">
                  Opening Balance
                </th>
                <th className="py-2.5 px-3 border-b border-slate-200 dark:border-slate-700">
                  Current Balance
                </th>
              </tr>
            </thead>
            <tbody>
              {["PhonePe", "Wallet", "Cash"].map((acc) => (
                <tr
                  key={acc}
                  className="border-b border-slate-200 dark:border-slate-700"
                >
                  <td className="py-3 px-3 font-semibold">{acc}</td>
                  <td className="py-3 px-3">
                    {editingOpening ? (
                      <input
                        type="number"
                        step="0.01"
                        value={opening[acc]}
                        onChange={(e) => handleOpeningChange(acc, e.target.value)}
                        className="w-28 px-2 py-1 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm"
                      />
                    ) : (
                      formatCurrency(opening[acc])
                    )}
                  </td>
                  <td
                    className={`py-3 px-3 font-bold ${
                      balances[acc] < 0
                        ? "text-red-600 dark:text-red-400"
                        : "text-slate-900 dark:text-slate-100"
                    }`}
                  >
                    {formatCurrency(balances[acc])}
                  </td>
                </tr>
              ))}
              <tr className="bg-slate-50 dark:bg-slate-900/60 font-bold">
                <td className="py-3 px-3">Total</td>
                <td className="py-3 px-3">{formatCurrency(totalOpening)}</td>
                <td className="py-3 px-3 text-blue-600 dark:text-blue-400">
                  {formatCurrency(totalCurrent)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Expense Breakdown by Category */}
      <section className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5 shadow-xs">
        <h2 className="text-lg font-semibold mb-4">Spending by Category</h2>
        {topCategories.length === 0 ? (
          <p className="text-sm text-slate-500">No expenses logged yet.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {topCategories.map(([category, amount]) => {
              const pct =
                totalExpense > 0 ? Math.round((amount / totalExpense) * 100) : 0;
              return (
                <div key={category}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium capitalize">{category}</span>
                    <span className="text-slate-600 dark:text-slate-300">
                      {formatCurrency(amount)} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-600 dark:bg-blue-400 rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}