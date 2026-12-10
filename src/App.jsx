import { useEffect, useState } from "react";
import { db } from "./supabaseClient";
import DashboardTab from "./components/DashboardTab";
import AiEntryTab from "./components/AiEntryTab";
import HistoryTab from "./components/HistoryTab";

const TABS = [
  { id: "dashboard", label: "Dashboard", icon: "📊" },
  { id: "entry", label: "AI Entry", icon: "✨" },
  { id: "history", label: "History", icon: "📜" },
];

export default function App() {
  const [activeTab, setActiveTab] = useState("entry");
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deferredPrompt, setDeferredPrompt] = useState(null);

  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem("theme");
    if (saved) return saved === "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    localStorage.setItem("theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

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

  useEffect(() => {
    loadTransactions();
  }, []);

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

  async function handleInstall() {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
  }

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-24 md:pb-12 transition-colors">
      {/* Header */}
      <header className="bg-slate-900 text-white px-5 py-3.5 sticky top-0 z-20 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold">Expense Manager AI</h1>
            <p className="text-xs text-slate-400">PhonePe · Wallet · Cash</p>
          </div>

          {/* Desktop Tabs */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-800 p-1 rounded-lg">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-1.5 rounded-md text-sm font-medium cursor-pointer transition-colors ${
                  activeTab === tab.id
                    ? "bg-blue-600 text-white"
                    : "text-slate-300 hover:text-white hover:bg-slate-700"
                }`}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </nav>

          {/* Header Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setDarkMode((prev) => !prev)}
              className="bg-slate-700 hover:bg-slate-600 text-white text-xs sm:text-sm px-3 py-1.5 rounded-lg cursor-pointer"
            >
              {darkMode ? "☀️ Light" : "🌙 Dark"}
            </button>

            {deferredPrompt && (
              <button
                onClick={handleInstall}
                className="bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm px-3 py-1.5 rounded-lg cursor-pointer"
              >
                Install
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Active Tab Content */}
      <main className="max-w-7xl mx-auto mt-5 px-4">
        {activeTab === "dashboard" && (
          <DashboardTab transactions={transactions} />
        )}
        {activeTab === "entry" && <AiEntryTab onSaved={loadTransactions} />}
        {activeTab === "history" && (
          <HistoryTab
            transactions={transactions}
            loading={loading}
            error={error}
            onDelete={handleDelete}
          />
        )}
      </main>

      {/* Mobile Bottom Tab Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 grid grid-cols-3 z-20">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`py-2.5 flex flex-col items-center gap-0.5 text-xs font-semibold cursor-pointer ${
              activeTab === tab.id
                ? "text-blue-600 dark:text-blue-400"
                : "text-slate-500 dark:text-slate-400"
            }`}
          >
            <span className="text-base">{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}