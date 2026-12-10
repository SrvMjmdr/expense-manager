import { useState } from "react";
import {
  TrendingUp,
  TrendingDown,
  Smartphone,
  Wallet,
  Banknote,
  Pencil,
  Check,
  ChevronRight,
  ArrowRightLeft,
} from "lucide-react";

const DEFAULT_OPENING = {
  PhonePe: 170.96,
  Wallet: 66,
  Cash: 100,
};

const ACCOUNT_META = {
  PhonePe: {
    Icon: Smartphone,
    gradient: "from-violet-600 to-purple-600",
    softBg: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
    ring: "hover:border-violet-400/60 dark:hover:border-violet-500/50",
  },
  Wallet: {
    Icon: Wallet,
    gradient: "from-amber-500 to-orange-600",
    softBg: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    ring: "hover:border-amber-400/60 dark:hover:border-amber-500/50",
  },
  Cash: {
    Icon: Banknote,
    gradient: "from-emerald-500 to-teal-600",
    softBg: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    ring: "hover:border-emerald-400/60 dark:hover:border-emerald-500/50",
  },
};

const CATEGORY_COLORS = [
  "from-blue-500 to-indigo-500",
  "from-violet-500 to-purple-500",
  "from-rose-500 to-pink-500",
  "from-amber-500 to-orange-500",
  "from-emerald-500 to-teal-500",
  "from-cyan-500 to-sky-500",
];

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}

export default function DashboardTab({ transactions, onViewHistory }) {
  const [opening, setOpening] = useState(() => {
    try {
      const saved = localStorage.getItem("opening_balances");
      return saved ? JSON.parse(saved) : DEFAULT_OPENING;
    } catch {
      return DEFAULT_OPENING;
    }
  });
  const [editingOpening, setEditingOpening] = useState(false);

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
  const totalCurrent = balances.PhonePe + balances.Wallet + balances.Cash;
  const savingsRate =
    totalIncome > 0 ? Math.max(0, Math.round((netSavings / totalIncome) * 100)) : 0;

  const topCategories = Object.entries(expenseByCategory).sort(
    (a, b) => b[1] - a[1]
  );

  const recentFive = transactions.slice(0, 5);

  function handleOpeningChange(account, val) {
    const updated = { ...opening, [account]: parseFloat(val) || 0 };
    setOpening(updated);
    localStorage.setItem("opening_balances", JSON.stringify(updated));
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Hero Banner + Income/Expense Cards */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Hero Net Balance Card */}
        <div className="lg:col-span-6 relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 text-white p-6 shadow-lg shadow-blue-950/20 hover:shadow-xl transition-all duration-300 group">
          <div className="pointer-events-none absolute -right-12 -top-12 w-48 h-48 rounded-full bg-blue-500/20 blur-2xl group-hover:scale-125 transition-transform duration-500" />
          <div className="pointer-events-none absolute -left-10 -bottom-16 w-40 h-40 rounded-full bg-violet-500/20 blur-2xl" />

          <div className="relative flex flex-col justify-between h-full gap-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-blue-200/80">
                  Total Current Balance
                </p>
                <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-1 tabular-nums">
                  {formatCurrency(totalCurrent)}
                </h2>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white/10 border border-white/15 backdrop-blur-sm">
                {savingsRate}% saved
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-white/10 text-xs text-blue-100/90">
              <span>
                Net Savings:{" "}
                <strong className="text-white tabular-nums">
                  {formatCurrency(netSavings)}
                </strong>
              </span>
              <span className="opacity-40">•</span>
              <span>{transactions.length} total records</span>
            </div>
          </div>
        </div>

        {/* Total Income Card */}
        <div className="lg:col-span-3 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs hover:shadow-lg hover:-translate-y-1 hover:border-emerald-400/50 transition-all duration-300 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total Income
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <strong className="text-2xl sm:text-3xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
              {formatCurrency(totalIncome)}
            </strong>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Inflow across accounts
            </p>
          </div>
        </div>

        {/* Total Expense Card */}
        <div className="lg:col-span-3 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs hover:shadow-lg hover:-translate-y-1 hover:border-rose-400/50 transition-all duration-300 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total Expense
            </span>
            <div className="w-9 h-9 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <TrendingDown className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <strong className="text-2xl sm:text-3xl font-bold text-rose-600 dark:text-rose-400 tabular-nums">
              {formatCurrency(totalExpense)}
            </strong>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Outflow across accounts
            </p>
          </div>
        </div>
      </section>

      {/* Account Wallet Cards */}
      <section>
        <div className="flex items-center justify-between mb-3.5">
          <div>
            <h3 className="text-base font-bold tracking-tight">Accounts</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Live balances calculated from opening balance + transactions
            </p>
          </div>
          <button
            onClick={() => setEditingOpening((prev) => !prev)}
            className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer transition-all duration-200 active:scale-95"
          >
            {editingOpening ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-500" /> Done
              </>
            ) : (
              <>
                <Pencil className="w-3.5 h-3.5" /> Edit Opening
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {["PhonePe", "Wallet", "Cash"].map((acc) => {
            const { Icon, gradient, softBg, ring } = ACCOUNT_META[acc];
            const isNegative = balances[acc] < 0;
            return (
              <div
                key={acc}
                className={`relative overflow-hidden rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-300 ${ring}`}
              >
                {/* Top Accent Strip */}
                <div
                  className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${gradient}`}
                />

                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center ${softBg}`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="font-bold text-sm">{acc}</span>
                  </div>
                  <span className="text-[11px] text-slate-400 font-medium">
                    Live
                  </span>
                </div>

                <div
                  className={`text-2xl font-extrabold tabular-nums ${
                    isNegative
                      ? "text-rose-600 dark:text-rose-400"
                      : "text-slate-900 dark:text-slate-100"
                  }`}
                >
                  {formatCurrency(balances[acc])}
                </div>

                <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>Opening:</span>
                  {editingOpening ? (
                    <input
                      type="number"
                      step="0.01"
                      value={opening[acc]}
                      onChange={(e) => handleOpeningChange(acc, e.target.value)}
                      className="w-24 px-2 py-1 rounded-lg border border-blue-400 bg-slate-50 dark:bg-slate-950 text-right font-semibold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  ) : (
                    <span className="font-semibold tabular-nums">
                      {formatCurrency(opening[acc])}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom 2-Column Analytics + Recent Activity */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Spending by Category */}
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs">
          <h3 className="text-base font-bold mb-4">Spending by Category</h3>

          {topCategories.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              No expenses recorded yet.
            </p>
          ) : (
            <div className="flex flex-col gap-3.5">
              {topCategories.map(([category, amount], i) => {
                const pct =
                  totalExpense > 0
                    ? Math.round((amount / totalExpense) * 100)
                    : 0;
                const barGradient =
                  CATEGORY_COLORS[i % CATEGORY_COLORS.length];

                return (
                  <div
                    key={category}
                    className="group p-2 -mx-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors duration-200"
                  >
                    <div className="flex items-center justify-between text-sm mb-1.5">
                      <span className="font-semibold capitalize text-slate-800 dark:text-slate-200">
                        {category}
                      </span>
                      <div className="flex items-center gap-2 tabular-nums">
                        <span className="font-bold">
                          {formatCurrency(amount)}
                        </span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                          {pct}%
                        </span>
                      </div>
                    </div>
                    <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${barGradient} transition-all duration-700 ease-out group-hover:brightness-110`}
                        style={{ width: `${Math.max(pct, 3)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Activity Mini-Feed */}
        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold">Recent Activity</h3>
              <button
                onClick={onViewHistory}
                className="flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
              >
                View all <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {recentFive.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">
                No transactions yet.
              </p>
            ) : (
              <div className="flex flex-col divide-y divide-slate-100 dark:divide-slate-800">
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
                      className="py-3 flex items-center justify-between gap-3 group hover:translate-x-1 transition-transform duration-200"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">
                          {tx.transaction_name}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate flex items-center gap-1">
                          <span className="capitalize">{tx.category}</span>
                          <span>·</span>
                          <span>
                            {type === "transfer" ? (
                              <span className="inline-flex items-center gap-1">
                                {tx.from_account}
                                <ArrowRightLeft className="w-3 h-3 inline" />
                                {tx.to_account}
                              </span>
                            ) : (
                              tx.from_account || tx.to_account
                            )}
                          </span>
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <p className={`text-sm font-bold tabular-nums ${color}`}>
                          {prefix}
                          {formatCurrency(tx.amount)}
                        </p>
                        <p className="text-[11px] text-slate-400">{tx.date}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}