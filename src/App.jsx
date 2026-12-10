import { useEffect, useState } from "react";
import { db } from "./supabaseClient";
import SummaryCards from "./components/SummaryCards";
import TransactionForm from "./components/TransactionForm";
import TransactionTable from "./components/TransactionTable";

export default function App() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deferredPrompt, setDeferredPrompt] = useState(null);

  // Dark Mode state (reads saved preference or device setting)
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem("theme");
    if (saved) return saved === "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  // Apply or remove the "dark" class on <html> whenever darkMode changes
  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    localStorage.setItem("theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  // Listen for the browser's PWA install event
  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  // Load transactions from Supabase
  async function loadTransactions() {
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
  }

  // Run loadTransactions() once when the app opens
  useEffect(() => {
    loadTransactions();
  }, []);

  // Delete a transaction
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

  // Trigger PWA install prompt
  async function handleInstall() {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
  }

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-12 transition-colors">
      {/* Header */}
      <header className="bg-slate-900 text-white px-6 py-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold">Expense Manager</h1>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              React v2
            </span>
          </div>
          <p className="text-xs text-slate-400">Synced across Mobile & PC</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setDarkMode((prev) => !prev)}
            className="bg-slate-700 hover:bg-slate-600 text-white text-sm px-3.5 py-2 rounded-lg cursor-pointer transition-colors"
            aria-label="Toggle dark theme"
          >
            {darkMode ? "☀️ Light" : "🌙 Dark"}
          </button>

          {deferredPrompt && (
            <button
              onClick={handleInstall}
              className="bg-blue-600 hover:bg-blue-500 text-white text-sm px-3.5 py-2 rounded-lg cursor-pointer transition-colors"
            >
              Install App
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto mt-5 px-4 flex flex-col gap-5">
        <SummaryCards transactions={transactions} />
        <TransactionForm onTransactionAdded={loadTransactions} />
        <TransactionTable
          transactions={transactions}
          loading={loading}
          error={error}
          onDelete={handleDelete}
        />
      </main>
    </div>
  );
}