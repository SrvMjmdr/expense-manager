import { useEffect, useState } from "react";
import { db } from "../supabaseClient";
import { clearAllData, resetToDemoData } from "../utils/demoData";

export function useTransactions(onToast) {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [resettingDemo, setResettingDemo] = useState(false);
  const [clearingAll, setClearingAll] = useState(false);
  const [demoVersion, setDemoVersion] = useState(0);
  const [error, setError] = useState("");

  async function loadTransactions(isManual = false) {
    if (isManual) setRefreshing(true);
    setError("");

    const { data, error: fetchError } = await db
      .from("transactions")
      .select("*")
      .order("date", { ascending: false })
      .order("id", { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
    } else {
      setTransactions(data || []);
    }

    setLoading(false);
    setRefreshing(false);
  }

  useEffect(() => {
    loadTransactions();
  }, []);

  async function runDatabaseReset({
    confirmMessage,
    setBusy,
    action,
    getToastMessage,
    fallbackError,
  }) {
    if (!window.confirm(confirmMessage)) return;

    setBusy(true);
    setError("");

    try {
      const result = await action();
      setDemoVersion((v) => v + 1);
      await loadTransactions();
      onToast?.(getToastMessage(result));
    } catch (err) {
      alert(err.message || fallbackError);
    } finally {
      setBusy(false);
    }
  }

  function handleResetDemo() {
    return runDatabaseReset({
      confirmMessage:
        "Clear ALL existing transaction history and load 300 fresh demo entries covering the last 3 months?",
      setBusy: setResettingDemo,
      action: () => resetToDemoData(db),
      getToastMessage: (insertedCount) =>
        `History cleared! Loaded ${insertedCount} demo entries (3 months).`,
      fallbackError: "Failed to reset demo data.",
    });
  }

  function handleClearAll() {
    return runDatabaseReset({
      confirmMessage:
        "Delete ALL transaction history and reset all opening balances (PhonePe, Wallet, Cash) to ₹0 without loading demo values?",
      setBusy: setClearingAll,
      action: () => clearAllData(db),
      getToastMessage: () =>
        "All transactions cleared and opening balances reset to ₹0.",
      fallbackError: "Failed to clear data.",
    });
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this transaction?")) return;
    const { error: deleteError } = await db
      .from("transactions")
      .delete()
      .eq("id", id);

    if (deleteError) {
      alert(`Failed to delete: ${deleteError.message}`);
      return;
    }
    await loadTransactions();
  }

  return {
    transactions,
    loading,
    refreshing,
    resettingDemo,
    clearingAll,
    demoVersion,
    error,
    loadTransactions,
    handleResetDemo,
    handleClearAll,
    handleDelete,
  };
}