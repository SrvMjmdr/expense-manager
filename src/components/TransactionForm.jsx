import { useState } from "react";
import { db } from "../supabaseClient";

function getTodayDate() {
  return new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD in local timezone
}

const initialForm = {
  date: getTodayDate(),
  transaction_type: "expense",
  amount: "",
  category: "",
  transaction_name: "",
  from_account: "",
  to_account: "",
  transaction_description: "",
};

export default function TransactionForm({ onTransactionAdded }) {
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setStatusMsg("Saving...");

    const payload = {
      date: form.date,
      transaction_type: form.transaction_type,
      amount: parseFloat(form.amount),
      category: form.category.trim(),
      transaction_name: form.transaction_name.trim(),
      from_account: form.from_account.trim(),
      to_account: form.to_account.trim(),
      transaction_description: form.transaction_description.trim(),
    };

    const { error } = await db.from("transactions").insert([payload]);

    if (error) {
      setStatusMsg(`Error: ${error.message}`);
    } else {
      setStatusMsg("Saved!");
      setForm({ ...initialForm, date: getTodayDate() });
      await onTransactionAdded();
      setTimeout(() => setStatusMsg(""), 2500);
    }

    setSaving(false);
  }

  const inputClass =
    "w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500";
  const labelClass =
    "block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1";

  return (
    <section className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5 shadow-xs">
      <h2 className="text-lg font-semibold mb-4">Add Transaction</h2>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <div>
          <label className={labelClass} htmlFor="date">Date</label>
          <input
            id="date"
            name="date"
            type="date"
            value={form.date}
            onChange={handleChange}
            className={inputClass}
            required
          />
        </div>

        <div>
          <label className={labelClass} htmlFor="transaction_type">Transaction</label>
          <select
            id="transaction_type"
            name="transaction_type"
            value={form.transaction_type}
            onChange={handleChange}
            className={inputClass}
            required
          >
            <option value="expense">Expense</option>
            <option value="income">Income</option>
            <option value="transfer">Transfer</option>
          </select>
        </div>

        <div>
          <label className={labelClass} htmlFor="amount">Amount</label>
          <input
            id="amount"
            name="amount"
            type="number"
            step="0.01"
            min="0"
            placeholder="0.00"
            value={form.amount}
            onChange={handleChange}
            className={inputClass}
            required
          />
        </div>

        <div>
          <label className={labelClass} htmlFor="category">Category</label>
          <input
            id="category"
            name="category"
            type="text"
            placeholder="Food, Salary, Savings..."
            value={form.category}
            onChange={handleChange}
            className={inputClass}
            required
          />
        </div>

        <div>
          <label className={labelClass} htmlFor="transaction_name">Transaction Name</label>
          <input
            id="transaction_name"
            name="transaction_name"
            type="text"
            placeholder="Weekly Groceries"
            value={form.transaction_name}
            onChange={handleChange}
            className={inputClass}
            required
          />
        </div>

        <div>
          <label className={labelClass} htmlFor="from_account">From Account</label>
          <input
            id="from_account"
            name="from_account"
            type="text"
            placeholder="HDFC Bank / Cash / UPI"
            value={form.from_account}
            onChange={handleChange}
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass} htmlFor="to_account">To Account</label>
          <input
            id="to_account"
            name="to_account"
            type="text"
            placeholder="Merchant / Savings Bank"
            value={form.to_account}
            onChange={handleChange}
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass} htmlFor="transaction_description">
            Transaction Description
          </label>
          <input
            id="transaction_description"
            name="transaction_description"
            type="text"
            placeholder="Optional notes..."
            value={form.transaction_description}
            onChange={handleChange}
            className={inputClass}
          />
        </div>

        <div className="col-span-full flex items-center gap-4 pt-1">
          <button
            type="submit"
            disabled={saving}
            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold px-5 py-2.5 rounded-lg text-sm cursor-pointer transition-colors"
          >
            {saving ? "Saving..." : "Save Transaction"}
          </button>
          {statusMsg && (
            <span className="text-sm text-slate-500 dark:text-slate-400">
              {statusMsg}
            </span>
          )}
        </div>
      </form>
    </section>
  );
}