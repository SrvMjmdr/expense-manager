import { useState } from "react";
import {
  TrendingUp,
  TrendingDown,
  Smartphone,
  Wallet,
  Banknote,
  Pencil,
  Check,
  Sparkles,
  BarChart3,
  History,
  ArrowUpRight,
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

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}

export default function DashboardTab({ transactions, onNavigate }) {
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
    totalIncome > 0
      ? Math.max(0, Math.round((netSavings / totalIncome) * 100))
      : 0;

  function handleOpeningChange(account, val) {
    const updated = { ...opening, [account]: parseFloat(val) || 0 };
    setOpening(updated);
    localStorage.setItem("opening_balances", JSON.stringify(updated));
  }

  const quickActions = [
    {
      tab: "entry",
      title: "Log with Gemini AI",
      desc: "Type quick shorthand notes into your 5 smart boxes",
      Icon: Sparkles,
      badge: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    },
    {
      tab: "statistics",
      title: "View Statistics",
      desc: "Explore monthly bar charts, category donut & top spends",
      Icon: BarChart3,
      badge: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
    },
    {
      tab: "history",
      title: "Recent Activity & History",
      desc: `Browse latest activity and all ${transactions.length} records`,
      Icon: History,
      badge: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Hero Banner + Income/Expense Cards */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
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

      {/* Quick Shortcuts to Other Tabs */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {quickActions.map(({ tab, title, desc, Icon, badge }) => (
          <button
            key={tab}
            onClick={() => onNavigate(tab)}
            className="text-left group rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-4 shadow-xs hover:shadow-md hover:-translate-y-1 hover:border-blue-400/60 transition-all duration-200 cursor-pointer flex items-start justify-between gap-3"
          >
            <div className="flex items-start gap-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${badge}`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {title}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {desc}
                </p>
              </div>
            </div>
            <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-blue-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 mt-0.5" />
          </button>
        ))}
      </section>
    </div>
  );
}