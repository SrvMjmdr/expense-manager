import { useMemo, useState } from "react";
import { DEFAULT_OPENING } from "./utils";
import BalanceSummarySection from "./BalanceSummarySection";
import AccountsSection from "./AccountsSection";
import QuickActionsSection from "./QuickActionsSection";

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

  const summary = useMemo(() => {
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

    return {
      totalIncome,
      totalExpense,
      balances,
      netSavings,
      totalCurrent,
      savingsRate,
    };
  }, [transactions, opening]);

  function handleOpeningChange(account, val) {
    const updated = { ...opening, [account]: parseFloat(val) || 0 };
    setOpening(updated);
    localStorage.setItem("opening_balances", JSON.stringify(updated));
  }

  return (
    <div className="flex flex-col gap-6">
      <BalanceSummarySection
        totalCurrent={summary.totalCurrent}
        totalIncome={summary.totalIncome}
        totalExpense={summary.totalExpense}
        netSavings={summary.netSavings}
        savingsRate={summary.savingsRate}
        totalCount={transactions.length}
      />

      <AccountsSection
        balances={summary.balances}
        opening={opening}
        editingOpening={editingOpening}
        onToggleEdit={() => setEditingOpening((prev) => !prev)}
        onOpeningChange={handleOpeningChange}
      />

      <QuickActionsSection
        totalCount={transactions.length}
        onNavigate={onNavigate}
      />
    </div>
  );
}