import { useEffect, useState } from "react";
import { db } from "../supabaseClient";
import { resetToDemoData } from "../utils/demoData";

export function useTransactions(onToast) {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [resettingDemo, setResettingDemo] = useState(false);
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

  async function handleResetDemo() {
    const ok = window.confirm(
      "Clear ALL existing transaction history and load 300 fresh demo entries covering the last 3 months?"
    );
    if (!ok) return;

    setResettingDemo(true);
    setError("");

    try {
      const insertedCount = await resetToDemoData(db);
      setDemoVersion((v) => v + 1);
      await loadTransactions();
      onToast?.(
        `History cleared! Loaded ${insertedCount} demo entries (3 months).`
      );
    } catch (err) {
      alert(err.message || "Failed to reset demo data.");
    } finally {
      setResettingDemo(false);
    }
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
    demoVersion,
    error,
    loadTransactions,
    handleResetDemo,
    handleDelete,
  };
}