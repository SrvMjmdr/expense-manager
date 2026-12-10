import { useMemo, useState } from "react";
import {
  Calendar,
  Flame,
  TrendingDown,
  Award,
  Layers,
  Smartphone,
  Wallet,
  Banknote,
} from "lucide-react";
import DashboardCharts from "./DashboardCharts";

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}

function formatMonthName(ym) {
  const [year, month] = ym.split("-");
  const d = new Date(Number(year), Number(month) - 1, 1);
  return d.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
}

const ACCOUNT_BARS = {
  PhonePe: { Icon: Smartphone, bar: "from-violet-500 to-purple-500", text: "text-violet-600 dark:text-violet-400" },
  Wallet: { Icon: Wallet, bar: "from-amber-500 to-orange-500", text: "text-amber-600 dark:text-amber-400" },
  Cash: { Icon: Banknote, bar: "from-emerald-500 to-teal-500", text: "text-emerald-600 dark:text-emerald-400" },
};

export default function StatisticsTab({ transactions }) {
  const [selectedMonth, setSelectedMonth] = useState("all");

  // Available months sorted newest first
  const months = useMemo(() => {
    const set = new Set();
    for (const tx of transactions) {
      if (tx.date && tx.date.length >= 7) {
        set.add(tx.date.slice(0, 7));
      }
    }
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [transactions]);

  // Filter transactions by selected month
  const scopedTx = useMemo(() => {
    if (selectedMonth === "all") return transactions;
    return transactions.filter((tx) => tx.date?.startsWith(selectedMonth));
  }, [transactions, selectedMonth]);

  // Calculate deep statistics
  const stats = useMemo(() => {
    let totalIncome = 0;
    let totalExpense = 0;
    let incomeCount = 0;
    let expenseCount = 0;
    let transferCount = 0;

    const byCategory = {};
    const byAccount = { PhonePe: 0, Wallet: 0, Cash: 0 };
    const expenses = [];
    const dates = [];

    for (const tx of scopedTx) {
      const amt = Number(tx.amount) || 0;
      const type = String(tx.transaction_type || "").toLowerCase();
      if (tx.date) dates.push(tx.date);

      if (type === "income") {
        totalIncome += amt;
        incomeCount++;
      } else if (type === "expense") {
        totalExpense += amt;
        expenseCount++;
        expenses.push(tx);

        const cat = (tx.category || "Other").trim();
        byCategory[cat] = (byCategory[cat] || 0) + amt;

        if (tx.from_account && tx.from_account in byAccount) {
          byAccount[tx.from_account] += amt;
        }
      } else if (type === "transfer") {
        transferCount++;
      }
    }

    // Span of days in the scoped dataset for average daily spend
    let daySpan = 1;
    if (dates.length > 1) {
      dates.sort();
      const first = new Date(dates[0]);
      const last = new Date(dates[dates.length - 1]);
      daySpan = Math.max(1, Math.round((last - first) / 86400000) + 1);
    }

    const avgDailySpend = totalExpense / daySpan;

    const topCategoryEntry = Object.entries(byCategory).sort(
      (a, b) => b[1] - a[1]
    )[0];

    const topFiveExpenses = [...expenses]
      .sort((a, b) => (Number(b.amount) || 0) - (Number(a.amount) || 0))
      .slice(0, 5);

    return {
      totalIncome,
      totalExpense,
      incomeCount,
      expenseCount,
      transferCount,
      avgDailySpend,
      daySpan,
      topCategory: topCategoryEntry
        ? { name: topCategoryEntry[0], amount: topCategoryEntry[1] }
        : null,
      largestExpense: topFiveExpenses[0] || null,
      topFiveExpenses,
      byAccount,
    };
  }, [scopedTx]);

  return (
    <div className="flex flex-col gap-6">
      {/* Header + Month Filter */}
      <section className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold tracking-tight">
            Financial Statistics & Analytics
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Visual cashflow trends, category distribution, and spending habits
          </p>
        </div>

        <label className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 cursor-pointer">
          <Calendar className="w-4 h-4 text-blue-500 shrink-0" />
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="bg-transparent text-xs sm:text-sm font-semibold focus:outline-none cursor-pointer"
          >
            <option value="all" className="dark:bg-slate-900">
              All Time ({transactions.length})
            </option>
            {months.map((m) => (
              <option key={m} value={m} className="dark:bg-slate-900">
                {formatMonthName(m)}
              </option>
            ))}
          </select>
        </label>
      </section>

      {/* 4 Insight KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-4 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Avg Daily Spend
            </span>
            <span className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <TrendingDown className="w-4 h-4" />
            </span>
          </div>
          <p className="text-xl font-extrabold tabular-nums">
            {formatCurrency(stats.avgDailySpend)}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            Across {stats.daySpan} day(s)
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-4 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Top Category
            </span>
            <span className="w-8 h-8 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center">
              <Award className="w-4 h-4" />
            </span>
          </div>
          <p className="text-xl font-extrabold capitalize truncate">
            {stats.topCategory ? stats.topCategory.name : "—"}
          </p>
          <p className="text-[11px] text-slate-400 mt-1 tabular-nums">
            {stats.topCategory
              ? `${formatCurrency(stats.topCategory.amount)} spent`
              : "No expenses yet"}
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-4 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Largest Expense
            </span>
            <span className="w-8 h-8 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <Flame className="w-4 h-4" />
            </span>
          </div>
          <p className="text-xl font-extrabold text-rose-600 dark:text-rose-400 tabular-nums">
            {stats.largestExpense
              ? formatCurrency(stats.largestExpense.amount)
              : "—"}
          </p>
          <p className="text-[11px] text-slate-400 mt-1 truncate">
            {stats.largestExpense
              ? `${stats.largestExpense.transaction_name} · ${stats.largestExpense.date}`
              : "No expenses yet"}
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-4 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Entries Breakdown
            </span>
            <span className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </span>
          </div>
          <p className="text-xl font-extrabold tabular-nums">
            {scopedTx.length} total
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            {stats.expenseCount} exp · {stats.incomeCount} inc ·{" "}
            {stats.transferCount} trf
          </p>
        </div>
      </section>

      {/* Interactive Recharts Bar & Donut Charts */}
      <DashboardCharts transactions={scopedTx} />

      {/* Bottom 2-Column Deep Dive: Spending by Account + Top 5 Biggest Expenses */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Spending by Account */}
        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs">
          <h3 className="text-base font-bold mb-1">Spending by Account</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
            Where your expenses are paid from
          </p>

          <div className="flex flex-col gap-4">
            {["PhonePe", "Wallet", "Cash"].map((acc) => {
              const { Icon, bar, text } = ACCOUNT_BARS[acc];
              const amount = stats.byAccount[acc] || 0;
              const pct =
                stats.totalExpense > 0
                  ? Math.round((amount / stats.totalExpense) * 100)
                  : 0;

              return (
                <div key={acc} className="group">
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="flex items-center gap-2 font-semibold">
                      <Icon className={`w-4 h-4 ${text}`} />
                      {acc}
                    </span>
                    <div className="flex items-center gap-2 tabular-nums">
                      <span className="font-bold">{formatCurrency(amount)}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500">
                        {pct}%
                      </span>
                    </div>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${bar} transition-all duration-700 ease-out group-hover:brightness-110`}
                      style={{ width: `${Math.max(pct, amount > 0 ? 3 : 0)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top 5 Biggest Expenses */}
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs">
          <h3 className="text-base font-bold mb-1">Top 5 Largest Expenses</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Highest single outflows in this timeframe
          </p>

          {stats.topFiveExpenses.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">
              No expenses recorded in this period.
            </p>
          ) : (
            <div className="flex flex-col divide-y divide-slate-100 dark:divide-slate-800">
              {stats.topFiveExpenses.map((tx, idx) => (
                <div
                  key={tx.id}
                  className="py-3 flex items-center justify-between gap-3 hover:translate-x-1 transition-transform duration-200"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-7 h-7 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-bold flex items-center justify-center shrink-0">
                      #{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold truncate">
                        {tx.transaction_name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        <span className="capitalize">{tx.category}</span> ·{" "}
                        {tx.from_account} · {tx.date}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm sm:text-base font-extrabold text-rose-600 dark:text-rose-400 tabular-nums shrink-0">
                    -{formatCurrency(tx.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}