function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(Number(value) || 0);
}

export default function SummaryCards({ transactions }) {
  let income = 0;
  let expense = 0;

  for (const row of transactions) {
    const amt = Number(row.amount) || 0;
    if (row.transaction_type === "income") income += amt;
    if (row.transaction_type === "expense") expense += amt;
  }

  const netBalance = income - expense;

  return (
    <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 shadow-xs">
        <span className="block text-sm text-slate-500 dark:text-slate-400">
          Total Income
        </span>
        <strong className="text-2xl font-bold text-green-600 dark:text-green-400">
          {formatCurrency(income)}
        </strong>
      </div>

      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 shadow-xs">
        <span className="block text-sm text-slate-500 dark:text-slate-400">
          Total Expense
        </span>
        <strong className="text-2xl font-bold text-red-600 dark:text-red-400">
          {formatCurrency(expense)}
        </strong>
      </div>

      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 shadow-xs">
        <span className="block text-sm text-slate-500 dark:text-slate-400">
          Net Balance
        </span>
        <strong className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          {formatCurrency(netBalance)}
        </strong>
      </div>
    </section>
  );
}