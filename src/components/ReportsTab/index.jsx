import { useMemo, useRef, useState } from "react";
import { DEFAULT_OPENING, getTodayParts } from "./utils";
import MonthNavigator from "./MonthNavigator";
import DailyRatesCard from "./DailyRatesCard";
import MonthlyOverviewCard from "./MonthlyOverviewCard";
import CashflowCalendar from "./CashflowCalendar";
import DayTransactionsPanel from "./DayTransactionsPanel";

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
      return (
        DEFAULT_OPENING.PhonePe +
        DEFAULT_OPENING.Wallet +
        DEFAULT_OPENING.Cash
      );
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

  const calendarCells = useMemo(() => {
    const cells = [];
    for (let i = 0; i < firstWeekday; i++) {
      cells.push({ empty: true, key: `blank-${i}` });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const ymd = `${monthKey}-${String(d).padStart(2, "0")}`;
      cells.push({
        empty: false,
        day: d,
        ymd,
        data: report.byDay[ymd] || null,
      });
    }
    return cells;
  }, [firstWeekday, daysInMonth, monthKey, report.byDay]);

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

  return (
    <div className="flex flex-col gap-6">
      <MonthNavigator
        monthTitle={monthTitle}
        isCurrentMonth={isCurrentMonth}
        onPrevMonth={() => changeMonth(-1)}
        onNextMonth={() => changeMonth(1)}
        onJumpToCurrent={jumpToCurrentMonth}
      />

      {/* Daily Rates + Monthly Overview */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <DailyRatesCard
          monthTitle={monthTitle}
          isCurrentMonth={isCurrentMonth}
          isFutureMonth={isFutureMonth}
          rateDays={report.rateDays}
          incomePerDay={report.incomePerDay}
          expensePerDay={report.expensePerDay}
          netPerDay={report.netPerDay}
        />

        <MonthlyOverviewCard
          monthTitle={monthTitle}
          openingBalance={report.openingBalance}
          endingBalance={report.endingBalance}
          monthIncome={report.monthIncome}
          monthExpense={report.monthExpense}
          netSavings={report.netSavings}
        />
      </section>

      {/* Interactive Monthly Cashflow Calendar + Selected Day Panel */}
      <section className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-xs">
        <CashflowCalendar
          monthTitle={monthTitle}
          calendarCells={calendarCells}
          todayYmd={today.ymd}
          selectedDate={selectedDate}
          onSelectDay={handleDayClick}
        />

        <DayTransactionsPanel
          panelRef={dayDetailsRef}
          selectedDate={selectedDate}
          dayData={selectedDate ? report.byDay[selectedDate] || null : null}
          onClose={() => setSelectedDate(null)}
          onDelete={onDelete}
        />
      </section>
    </div>
  );
}