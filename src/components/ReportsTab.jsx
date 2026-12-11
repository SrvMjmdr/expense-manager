import { useMemo, useRef, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  Wallet,
  PiggyBank,
  ArrowRightLeft,
  ArrowRight,
  Trash2,
  X,
  Activity,
} from "lucide-react";

const DEFAULT_OPENING = {
  PhonePe: 170.96,
  Wallet: 66,
  Cash: 100,
};

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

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

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}

// Compact number formatter so Income / Expense / Net stay readable inside mobile calendar cells
function formatCompactNum(value) {
  const abs = Math.abs(Number(value) || 0);
  if (abs >= 100000) return `${(abs / 100000).toFixed(1)}L`;
  if (abs >= 1000) {
    const k = abs / 1000;
    return `${k >= 10 ? k.toFixed(0) : k.toFixed(1)}k`;
  }
  return Number.isInteger(abs) ? String(abs) : abs.toFixed(0);
}

function getTodayParts() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth(); // 0-indexed
  const day = now.getDate();
  const ymd = `${year}-${String(month + 1).padStart(2, "0")}-${String(
    day
  ).padStart(2, "0")}`;
  return { year, month, day, ymd };
}

function formatReadableDate(ymd) {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function ReportsTab({ transactions, onDelete }) {
  const today = getTodayParts();
  const [viewYear, setViewYear] = useState(today.year);
  const [viewMonth, setViewMonth] = useState(today.month); // 0-11
  const [selectedDate, setSelectedDate] = useState(today.ymd);

  const dayDetailsRef = useRef(null);

  const monthKey = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}`;
  const monthStartStr = `${monthKey}-01`;
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstWeekday = new Date(viewYear, viewMonth, 1).getDay(); // 0 = Sun

  const isCurrentMonth = viewYear === today.year && viewMonth === today.month;
  const isFutureMonth =
    viewYear > today.year ||
    (viewYear === today.year && viewMonth > today.month);

  const monthTitle = new Date(viewYear, viewMonth, 1).toLocaleDateString(
    "en-IN",
    { month: "long", year: "numeric" }
  );

  // Read base opening balance from localStorage (same source as Dashboard)
  const baseOpeningTotal = useMemo(() => {
    try {
      const saved = localStorage.getItem("opening_balances");
      const obj = saved ? JSON.parse(saved) : DEFAULT_OPENING;
      return (
        (Number(obj.PhonePe) || 0) +
        (Number(obj.Wallet) || 0) +
        (Number(obj.Cash) || 0)
      );
    } catch {
      return DEFAULT_OPENING.PhonePe + DEFAULT_OPENING.Wallet + DEFAULT_OPENING.Cash;
    }
  }, []);

  // Compute monthly overview, daily rates, and day-by-day map
  const report = useMemo(() => {
    let priorNet = 0;
    let monthIncome = 0;
    let monthExpense = 0;
    const byDay = {};

    for (const tx of transactions) {
      if (!tx.date) continue;
      const amt = Number(tx.amount) || 0;
      const type = String(tx.transaction_type || "").toLowerCase();

      if (tx.date < monthStartStr) {
        if (type === "income") priorNet += amt;
        else if (type === "expense") priorNet -= amt;
      } else if (tx.date.startsWith(monthKey)) {
        if (!byDay[tx.date]) {
          byDay[tx.date] = { income: 0, expense: 0, net: 0, items: [] };
        }

        if (type === "income") {
          monthIncome += amt;
          byDay[tx.date].income += amt;
        } else if (type === "expense") {
          monthExpense += amt;
          byDay[tx.date].expense += amt;
        }

        byDay[tx.date].items.push(tx);
      }
    }

    for (const dateKey of Object.keys(byDay)) {
      byDay[dateKey].net = byDay[dateKey].income - byDay[dateKey].expense;
    }

    const openingBalance = baseOpeningTotal + priorNet;
    const netSavings = monthIncome - monthExpense;
    const endingBalance = openingBalance + netSavings;

    // Rate denominator: elapsed days if current month, full days if past month
    const rateDays = isCurrentMonth
      ? today.day
      : isFutureMonth
      ? 1
      : daysInMonth;

    const incomePerDay = isFutureMonth ? 0 : monthIncome / rateDays;
    const expensePerDay = isFutureMonth ? 0 : monthExpense / rateDays;
    const netPerDay = incomePerDay - expensePerDay;

    return {
      openingBalance,
      endingBalance,
      monthIncome,
      monthExpense,
      netSavings,
      rateDays,
      incomePerDay,
      expensePerDay,
      netPerDay,
      byDay,
    };
  }, [
    transactions,
    baseOpeningTotal,
    monthKey,
    monthStartStr,
    daysInMonth,
    isCurrentMonth,
    isFutureMonth,
    today.day,
  ]);

  function changeMonth(delta) {
    const next = new Date(viewYear, viewMonth + delta, 1);
    const ny = next.getFullYear();
    const nm = next.getMonth();
    setViewYear(ny);
    setViewMonth(nm);
    setSelectedDate(ny === today.year && nm === today.month ? today.ymd : null);
  }

  function jumpToCurrentMonth() {
    setViewYear(today.year);
    setViewMonth(today.month);
    setSelectedDate(today.ymd);
  }

  function handleDayClick(ymd) {
    setSelectedDate(ymd);
    setTimeout(() => {
      dayDetailsRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }, 60);
  }

  // Build calendar grid cells (leading blanks + days 1..daysInMonth)
  const calendarCells = [];
  for (let i = 0; i < firstWeekday; i++) {
    calendarCells.push({ empty: true, key: `blank-${i}` });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const ymd = `${monthKey}-${String(d).padStart(2, "0")}`;
    calendarCells.push({
      empty: false,
      day: d,
      ymd,
      data: report.byDay[ymd] || null,
    });
  }

  const selectedDayData = selectedDate ? report.byDay[selectedDate] || null : null;

  return (
    <div className="flex flex-col gap-6">
      {/* Month Navigator Header */}
      <section className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-blue-600/25 shrink-0">
            <CalendarDays className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight">Monthly Report</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Daily cashflow rates, balances & interactive day calendar
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
          {!isCurrentMonth && (
            <button
              onClick={jumpToCurrentMonth}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-500/20 cursor-pointer transition-colors"
            >
              Current Month
            </button>
          )}

          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => changeMonth(-1)}
              aria-label="Previous month"
              className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-3 text-xs sm:text-sm font-bold min-w-[125px] text-center">
              {monthTitle}
            </span>
            <button
              onClick={() => changeMonth(1)}
              aria-label="Next month"
              className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* CARD 1: Daily Rates + Monthly Overview */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Daily Rate Card (Income / Expense per day) */}
        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <Activity className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold leading-tight">
                  Daily Cashflow Rate
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {isCurrentMonth
                    ? `Average over ${report.rateDays} elapsed day(s) in ${monthTitle}`
                    : isFutureMonth
                    ? "Upcoming month"
                    : `Average across all ${report.rateDays} days`}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/60 hover:-translate-y-0.5 transition-transform duration-200">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                <TrendingUp className="w-3.5 h-3.5" />
                Income / Day
              </div>
              <p className="text-xl sm:text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums mt-1.5">
                {formatCurrency(report.incomePerDay)}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200/70 dark:border-rose-900/60 hover:-translate-y-0.5 transition-transform duration-200">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-700 dark:text-rose-400">
                <TrendingDown className="w-3.5 h-3.5" />
                Expense / Day
              </div>
              <p className="text-xl sm:text-2xl font-extrabold text-rose-600 dark:text-rose-400 tabular-nums mt-1.5">
                {formatCurrency(report.expensePerDay)}
              </p>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400 font-medium">
              Net Daily Pace
            </span>
            <span
              className={`font-bold tabular-nums ${
                report.netPerDay >= 0
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-rose-600 dark:text-rose-400"
              }`}
            >
              {report.netPerDay >= 0 ? "+" : ""}
              {formatCurrency(report.netPerDay)} / day
            </span>
          </div>
        </div>

        {/* Monthly Overview Card (Opening, Ending, Income, Expense, Net Savings) */}
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <PiggyBank className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold leading-tight">
                Monthly Overview
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Opening balance through ending balance for {monthTitle}
              </p>
            </div>
          </div>

          {/* Opening -> Ending Balance Banner */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/70 dark:border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Opening Balance
                </span>
                <p className="text-lg sm:text-xl font-extrabold tabular-nums mt-0.5">
                  {formatCurrency(report.openingBalance)}
                </p>
              </div>
              <Wallet className="w-5 h-5 text-slate-400" />
            </div>

            <div className="p-3.5 rounded-xl bg-gradient-to-br from-slate-900 to-blue-950 text-white border border-blue-900/60 flex items-center justify-between shadow-sm">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-200/80">
                  Ending Balance
                </span>
                <p className="text-lg sm:text-xl font-extrabold tabular-nums mt-0.5">
                  {formatCurrency(report.endingBalance)}
                </p>
              </div>
              <Wallet className="w-5 h-5 text-blue-300" />
            </div>
          </div>

          {/* Income / Expense / Net Savings Row */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800">
              <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Income
              </span>
              <strong className="text-sm sm:text-base font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                +{formatCurrency(report.monthIncome)}
              </strong>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800">
              <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Expense
              </span>
              <strong className="text-sm sm:text-base font-bold text-rose-600 dark:text-rose-400 tabular-nums">
                -{formatCurrency(report.monthExpense)}
              </strong>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800">
              <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Net Savings
              </span>
              <strong
                className={`text-sm sm:text-base font-bold tabular-nums ${
                  report.netSavings >= 0
                    ? "text-blue-600 dark:text-blue-400"
                    : "text-rose-600 dark:text-rose-400"
                }`}
              >
                {report.netSavings >= 0 ? "+" : ""}
                {formatCurrency(report.netSavings)}
              </strong>
            </div>
          </div>
        </div>
      </section>

      {/* CARD 2: Interactive Monthly Cashflow Calendar */}
      <section className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-base font-bold">
              Cashflow Calendar — {monthTitle}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tap any date to view all transactions for that day
            </p>
          </div>

          {/* Color Legend */}
          <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-emerald-500/25 border border-emerald-500/60" />
              Net Positive
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-rose-500/25 border border-rose-500/60" />
              Net Negative
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-sky-500/20 border border-sky-500/50" />
              Transfer / Zero
            </span>
          </div>
        </div>

        {/* Weekday Headers */}
        <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-1.5 text-center">
          {WEEKDAYS.map((dayName) => (
            <div
              key={dayName}
              className="text-[11px] font-bold uppercase tracking-wider text-slate-400 py-1"
            >
              {dayName}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-1 sm:gap-2">
          {calendarCells.map((cell) => {
            if (cell.empty) {
              return (
                <div
                  key={cell.key}
                  className="min-h-[76px] sm:min-h-[96px] rounded-xl bg-slate-50/40 dark:bg-slate-950/30"
                />
              );
            }

            const { day, ymd, data } = cell;
            const isToday = ymd === today.ymd;
            const isSelected = ymd === selectedDate;
            const hasActivity = Boolean(data && data.items.length > 0);

            let toneClass =
              "bg-slate-50/70 dark:bg-slate-950/60 border-slate-200/70 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700";

            if (hasActivity) {
              if (data.net > 0) {
                toneClass =
                  "bg-emerald-50/90 dark:bg-emerald-950/40 border-emerald-300/80 dark:border-emerald-800/80 hover:bg-emerald-100/80 dark:hover:bg-emerald-900/40";
              } else if (data.net < 0) {
                toneClass =
                  "bg-rose-50/90 dark:bg-rose-950/40 border-rose-300/80 dark:border-rose-800/80 hover:bg-rose-100/80 dark:hover:bg-rose-900/40";
              } else {
                toneClass =
                  "bg-sky-50/80 dark:bg-sky-950/35 border-sky-300/70 dark:border-sky-800/70 hover:bg-sky-100/70 dark:hover:bg-sky-900/40";
              }
            }

            return (
              <button
                key={ymd}
                type="button"
                onClick={() => handleDayClick(ymd)}
                className={`min-h-[78px] sm:min-h-[98px] p-1.5 sm:p-2 rounded-xl border text-left flex flex-col justify-between cursor-pointer transition-all duration-150 hover:scale-[1.02] active:scale-[0.98] ${toneClass} ${
                  isSelected
                    ? "ring-2 ring-blue-600 dark:ring-blue-400 shadow-md"
                    : ""
                }`}
              >
                {/* Day Number + Today Dot */}
                <div className="flex items-center justify-between w-full">
                  <span
                    className={`text-[11px] sm:text-xs font-bold leading-none ${
                      isToday
                        ? "w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center"
                        : "text-slate-700 dark:text-slate-200"
                    }`}
                  >
                    {day}
                  </span>
                  {hasActivity && (
                    <span className="hidden sm:inline text-[10px] font-semibold text-slate-400">
                      {data.items.length}
                    </span>
                  )}
                </div>

                {/* Income / Expense / Net Values */}
                {hasActivity ? (
                  <div className="w-full flex flex-col gap-0.5 text-[9px] sm:text-[11px] leading-tight tabular-nums mt-1">
                    <span className="text-emerald-700 dark:text-emerald-400 font-semibold truncate">
                      +{formatCompactNum(data.income)}
                    </span>
                    <span className="text-rose-700 dark:text-rose-400 font-semibold truncate">
                      -{formatCompactNum(data.expense)}
                    </span>
                    <span
                      className={`pt-0.5 mt-0.5 border-t border-black/10 dark:border-white/10 font-extrabold truncate ${
                        data.net > 0
                          ? "text-emerald-700 dark:text-emerald-300"
                          : data.net < 0
                          ? "text-rose-700 dark:text-rose-300"
                          : "text-sky-700 dark:text-sky-300"
                      }`}
                    >
                      {data.net > 0 ? "+" : data.net < 0 ? "-" : ""}
                      {formatCompactNum(data.net)}
                    </span>
                  </div>
                ) : (
                  <span className="text-[10px] text-slate-300 dark:text-slate-700">
                    —
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Selected Day Transactions Panel */}
        {selectedDate && (
          <div
            ref={dayDetailsRef}
            className="mt-5 pt-5 border-t border-slate-200 dark:border-slate-800 animate-fade-up"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h4 className="text-sm sm:text-base font-bold">
                  {formatReadableDate(selectedDate)}
                </h4>
                <div className="flex flex-wrap items-center gap-3 text-xs mt-1 tabular-nums">
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                    Income: +{formatCurrency(selectedDayData?.income || 0)}
                  </span>
                  <span className="text-rose-600 dark:text-rose-400 font-semibold">
                    Expense: -{formatCurrency(selectedDayData?.expense || 0)}
                  </span>
                  <span
                    className={`font-bold ${
                      (selectedDayData?.net || 0) >= 0
                        ? "text-blue-600 dark:text-blue-400"
                        : "text-rose-600 dark:text-rose-400"
                    }`}
                  >
                    Net: {(selectedDayData?.net || 0) >= 0 ? "+" : ""}
                    {formatCurrency(selectedDayData?.net || 0)}
                  </span>
                </div>
              </div>

              <button
                onClick={() => setSelectedDate(null)}
                aria-label="Close day details"
                className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {!selectedDayData || selectedDayData.items.length === 0 ? (
              <div className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800 p-6 text-center text-xs sm:text-sm text-slate-500">
                No transactions recorded on this day.
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                {selectedDayData.items.map((tx) => {
                  const type = String(tx.transaction_type || "").toLowerCase();
                  return (
                    <div
                      key={tx.id}
                      className="p-3.5 rounded-xl bg-slate-50/90 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800 hover:border-blue-400/50 transition-all flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              badgeStyles[type] || ""
                            }`}
                          >
                            {type}
                          </span>
                          <span className="text-sm font-bold truncate">
                            {tx.transaction_name}
                          </span>
                          <span className="text-[11px] px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 capitalize">
                            {tx.category}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-slate-500 dark:text-slate-400">
                          <span className="inline-flex items-center gap-1 font-medium text-slate-600 dark:text-slate-300">
                            {tx.from_account && <span>{tx.from_account}</span>}
                            {tx.from_account && tx.to_account && (
                              <ArrowRight className="w-3 h-3" />
                            )}
                            {tx.to_account && <span>{tx.to_account}</span>}
                          </span>
                          {tx.transaction_description && (
                            <>
                              <span>·</span>
                              <span className="truncate">
                                {tx.transaction_description}
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`text-sm sm:text-base tabular-nums ${
                            amountStyles[type] || ""
                          }`}
                        >
                          {type === "income"
                            ? "+"
                            : type === "expense"
                            ? "-"
                            : ""}
                          {formatCurrency(tx.amount)}
                        </span>
                        {onDelete && (
                          <button
                            onClick={() => onDelete(tx.id)}
                            title="Delete transaction"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950 cursor-pointer transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}