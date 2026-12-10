import { useState } from "react";
import { db } from "../supabaseClient";

function getTodayDate() {
  return new Date().toLocaleDateString("en-CA");
}

export default function AiEntryTab({ onSaved }) {
  const [date, setDate] = useState(getTodayDate());
  const [expensePhonePe, setExpensePhonePe] = useState("");
  const [expenseWallet, setExpenseWallet] = useState("");
  const [incomePhonePe, setIncomePhonePe] = useState("");
  const [incomeWallet, setIncomeWallet] = useState("");
  const [transfers, setTransfers] = useState("");

  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [previewRows, setPreviewRows] = useState([]);

  async function handleAnalyze(e) {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    setAnalyzing(true);

    try {
      const res = await fetch("/api/parse-transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date,
          expensePhonePe,
          expenseWallet,
          incomePhonePe,
          incomeWallet,
          transfers,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "AI parsing failed.");
      }

      if (!data.transactions || data.transactions.length === 0) {
        setErrorMsg("Gemini did not find any valid transactions to add.");
      } else {
        setPreviewRows(data.transactions);
      }
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setAnalyzing(false);
    }
  }

  function updatePreviewRow(index, field, value) {
    setPreviewRows((prev) =>
      prev.map((row, i) =>
        i === index
          ? { ...row, [field]: field === "amount" ? parseFloat(value) || 0 : value }
          : row
      )
    );
  }

  function removePreviewRow(index) {
    setPreviewRows((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSaveAll() {
    if (previewRows.length === 0) return;
    setSaving(true);
    setErrorMsg("");

    const { error } = await db.from("transactions").insert(previewRows);

    if (error) {
      setErrorMsg(`Supabase error: ${error.message}`);
    } else {
      const count = previewRows.length;
      setPreviewRows([]);
      setExpensePhonePe("");
      setExpenseWallet("");
      setIncomePhonePe("");
      setIncomeWallet("");
      setTransfers("");
      setSuccessMsg(`Saved ${count} transaction(s) to database!`);
      await onSaved();
      setTimeout(() => setSuccessMsg(""), 3500);
    }
    setSaving(false);
  }

  const textareaClass =
    "w-full min-h-[115px] p-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y";

  return (
    <div className="flex flex-col gap-5">
      <form
        onSubmit={handleAnalyze}
        className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5 shadow-xs flex flex-col gap-5"
      >
        {/* Header + Default Date */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">AI Quick Entry</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Write one entry per line. Gemini decides Category, Name, and Description.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="entryDate" className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Date:
            </label>
            <input
              id="entryDate"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm"
              required
            />
          </div>
        </div>

        {/* 2 Expense Boxes */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-red-600 dark:text-red-400 mb-2">
            Expense (amount + short note)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1.5">
                PhonePe Expense
              </label>
              <textarea
                value={expensePhonePe}
                onChange={(e) => setExpensePhonePe(e.target.value)}
                placeholder={"500 mobile recharge\n150 sensodyne"}
                className={textareaClass}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1.5">
                Wallet Expense
              </label>
              <textarea
                value={expenseWallet}
                onChange={(e) => setExpenseWallet(e.target.value)}
                placeholder={"30 rail\n80 maggie"}
                className={textareaClass}
              />
            </div>
          </div>
        </div>

        {/* 2 Income Boxes */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-green-600 dark:text-green-400 mb-2">
            Income (amount + short note)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1.5">
                PhonePe Income
              </label>
              <textarea
                value={incomePhonePe}
                onChange={(e) => setIncomePhonePe(e.target.value)}
                placeholder={"5000 allowance to pay rent\n1500 freelance payment"}
                className={textareaClass}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1.5">
                Wallet Income
              </label>
              <textarea
                value={incomeWallet}
                onChange={(e) => setIncomeWallet(e.target.value)}
                placeholder={"300 allowance to buy groceries\n800 bonus"}
                className={textareaClass}
              />
            </div>
          </div>
        </div>

        {/* 1 Transfer Box */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
              Transfer (amount + code + note)
            </h3>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-sky-100 dark:bg-sky-950 text-sky-800 dark:text-sky-300 font-medium">
              p = PhonePe · w = Wallet · c = Cash (e.g. pw = PhonePe → Wallet)
            </span>
          </div>
          <textarea
            value={transfers}
            onChange={(e) => setTransfers(e.target.value)}
            placeholder={"8000 pw travel kolkata\n300 wc shopping"}
            className={textareaClass}
          />
        </div>

        {/* Submit / Status */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={analyzing}
            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold px-5 py-2.5 rounded-lg text-sm cursor-pointer transition-colors"
          >
            {analyzing ? "Analyzing with Gemini AI..." : "Analyze with Gemini AI"}
          </button>

          {errorMsg && (
            <span className="text-sm text-red-600 dark:text-red-400 font-medium">
              {errorMsg}
            </span>
          )}
          {successMsg && (
            <span className="text-sm text-green-600 dark:text-green-400 font-medium">
              {successMsg}
            </span>
          )}
        </div>
      </form>

      {/* AI Parsed Preview & Confirm Section */}
      {previewRows.length > 0 && (
        <section className="bg-white dark:bg-slate-800 border-2 border-blue-500/60 rounded-xl p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-base font-bold">
                Review AI-Parsed Entries ({previewRows.length})
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Edit any cell if needed, then click Save to insert into Supabase.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setPreviewRows([])}
                className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-sm cursor-pointer"
              >
                Discard
              </button>
              <button
                onClick={handleSaveAll}
                disabled={saving}
                className="bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white font-semibold px-4 py-2 rounded-lg text-sm cursor-pointer"
              >
                {saving ? "Saving..." : `Confirm & Save All (${previewRows.length})`}
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse min-w-[850px]">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-900 text-slate-500 uppercase text-left">
                  <th className="p-2 border-b border-slate-200 dark:border-slate-700">Date</th>
                  <th className="p-2 border-b border-slate-200 dark:border-slate-700">Type</th>
                  <th className="p-2 border-b border-slate-200 dark:border-slate-700">Amount</th>
                  <th className="p-2 border-b border-slate-200 dark:border-slate-700">Category</th>
                  <th className="p-2 border-b border-slate-200 dark:border-slate-700">Name</th>
                  <th className="p-2 border-b border-slate-200 dark:border-slate-700">From</th>
                  <th className="p-2 border-b border-slate-200 dark:border-slate-700">To</th>
                  <th className="p-2 border-b border-slate-200 dark:border-slate-700">Description</th>
                  <th className="p-2 border-b border-slate-200 dark:border-slate-700"></th>
                </tr>
              </thead>
              <tbody>
                {previewRows.map((row, i) => (
                  <tr key={i} className="border-b border-slate-200 dark:border-slate-700">
                    <td className="p-1.5">
                      <input
                        type="date"
                        value={row.date}
                        onChange={(e) => updatePreviewRow(i, "date", e.target.value)}
                        className="px-2 py-1 rounded border border-slate-300 dark:border-slate-600 bg-transparent"
                      />
                    </td>
                    <td className="p-1.5 capitalize font-semibold">{row.transaction_type}</td>
                    <td className="p-1.5">
                      <input
                        type="number"
                        step="0.01"
                        value={row.amount}
                        onChange={(e) => updatePreviewRow(i, "amount", e.target.value)}
                        className="w-20 px-2 py-1 rounded border border-slate-300 dark:border-slate-600 bg-transparent"
                      />
                    </td>
                    <td className="p-1.5">
                      <input
                        type="text"
                        value={row.category}
                        onChange={(e) => updatePreviewRow(i, "category", e.target.value)}
                        className="w-28 px-2 py-1 rounded border border-slate-300 dark:border-slate-600 bg-transparent"
                      />
                    </td>
                    <td className="p-1.5">
                      <input
                        type="text"
                        value={row.transaction_name}
                        onChange={(e) =>
                          updatePreviewRow(i, "transaction_name", e.target.value)
                        }
                        className="w-32 px-2 py-1 rounded border border-slate-300 dark:border-slate-600 bg-transparent"
                      />
                    </td>
                    <td className="p-1.5">
                      <input
                        type="text"
                        value={row.from_account}
                        onChange={(e) => updatePreviewRow(i, "from_account", e.target.value)}
                        className="w-20 px-2 py-1 rounded border border-slate-300 dark:border-slate-600 bg-transparent"
                      />
                    </td>
                    <td className="p-1.5">
                      <input
                        type="text"
                        value={row.to_account}
                        onChange={(e) => updatePreviewRow(i, "to_account", e.target.value)}
                        className="w-20 px-2 py-1 rounded border border-slate-300 dark:border-slate-600 bg-transparent"
                      />
                    </td>
                    <td className="p-1.5">
                      <input
                        type="text"
                        value={row.transaction_description}
                        onChange={(e) =>
                          updatePreviewRow(i, "transaction_description", e.target.value)
                        }
                        className="w-48 px-2 py-1 rounded border border-slate-300 dark:border-slate-600 bg-transparent"
                      />
                    </td>
                    <td className="p-1.5">
                      <button
                        onClick={() => removePreviewRow(i)}
                        className="text-red-500 hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}