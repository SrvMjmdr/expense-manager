import { useMemo, useState } from "react";
import { Calendar } from "lucide-react";
import { formatMonthName } from "./utils";
import StatsKpiCards from "./StatsKpiCards";
import CashflowBarChart from "./CashflowBarChart";
import CategoryDonutChart from "./CategoryDonutChart";
import AccountSpendingCard from "./AccountSpendingCard";
import TopExpensesCard from "./TopExpensesCard";

export default function StatisticsTab({ transactions }) {
  const [selectedMonth, setSelectedMonth] = useState("all");

  const months = useMemo(() => {
    const set = new Set();
    for (const tx of transactions) {
      if (tx.date && tx.date.length >= 7) {
        set.add(tx.date.slice(0, 7));
      }
    }
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [transactions]);

  const scopedTx = useMemo(() => {
    if (selectedMonth === "all") return transactions;
    return transactions.filter((tx) => tx.date?.startsWith(selectedMonth));
  }, [transactions, selectedMonth]);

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
            Financial Statistics &amp; Analytics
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
      <StatsKpiCards stats={stats} totalCount={scopedTx.length} />

      {/* Interactive Recharts Analytics */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <CashflowBarChart transactions={scopedTx} />
        <CategoryDonutChart transactions={scopedTx} />
      </section>

      {/* Deep Dive: Spending by Account + Top 5 Biggest Expenses */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <AccountSpendingCard
          byAccount={stats.byAccount}
          totalExpense={stats.totalExpense}
        />
        <TopExpensesCard topFiveExpenses={stats.topFiveExpenses} />
      </section>
    </div>
  );
}