import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Sparkles,
  History,
  Sun,
  Moon,
  Download,
  RefreshCw,
  Wallet,
} from "lucide-react";
import { db } from "./supabaseClient";
import DashboardTab from "./components/DashboardTab";
import AiEntryTab from "./components/AiEntryTab";
import HistoryTab from "./components/HistoryTab";

const TABS = [
  { id: "dashboard", label: "Dashboard", Icon: LayoutDashboard },
  { id: "entry", label: "AI Entry", Icon: Sparkles },
  { id: "history", label: "History", Icon: History },
];

export default function App() {
  const [activeTab, setActiveTab] = useState("entry");
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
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
    <div className="min-h-screen relative overflow-x-hidden bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-28 md:pb-14 transition-colors duration-300">
      {/* Subtle Ambient Background Glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden -z-10">
        <div className="absolute -top-32 -left-24 w-96 h-96 rounded-full bg-blue-500/10 dark:bg-blue-500/15 blur-3xl" />
        <div className="absolute top-1/3 -right-24 w-96 h-96 rounded-full bg-violet-500/10 dark:bg-violet-500/15 blur-3xl" />
      </div>

      {/* Sticky Glass Header */}
      <header className="sticky top-0 z-30 backdrop-blur-xl bg-white/80 dark:bg-slate-900/80 border-b border-slate-200/80 dark:border-slate-800/80 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Brand Logo */}
          <div className="flex items-center gap-2.5 group cursor-default">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-600/25 group-hover:scale-105 transition-transform duration-200">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold tracking-tight leading-tight">
                Expense<span className="text-blue-600 dark:text-blue-400">AI</span>
              </h1>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight hidden sm:block">
                PhonePe · Wallet · Cash
              </p>
            </div>
          </div>

          {/* Desktop Pill Navigation */}
          <nav className="hidden md:flex items-center gap-1 p-1 rounded-2xl bg-slate-100/90 dark:bg-slate-800/90 border border-slate-200/70 dark:border-slate-700/70">
            {TABS.map(({ id, label, Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer transition-all duration-200 ${
                    active
                      ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm scale-[1.01]"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-white/50 dark:hover:bg-slate-700/50"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => loadTransactions(true)}
              title="Sync with Supabase"
              aria-label="Sync with Supabase"
              className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer transition-all duration-200 active:scale-95"
            >
              <RefreshCw
                className={`w-4 h-4 ${refreshing ? "animate-spin text-blue-500" : ""}`}
              />
            </button>

            <button
              onClick={() => setDarkMode((prev) => !prev)}
              aria-label="Toggle dark theme"
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-medium cursor-pointer transition-all duration-200 active:scale-95"
            >
              {darkMode ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400" />
                  <span className="hidden sm:inline">Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-indigo-500" />
                  <span className="hidden sm:inline">Dark</span>
                </>
              )}
            </button>

            {deferredPrompt && (
              <button
                onClick={handleInstall}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs sm:text-sm font-semibold shadow-md shadow-blue-600/25 cursor-pointer transition-all duration-200 hover:-translate-y-0.5 active:scale-95"
              >
                <Download className="w-4 h-4" />
                <span>Install</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Active Tab Content (key triggers smooth entrance animation on tab switch) */}
      <main
        key={activeTab}
        className="max-w-7xl mx-auto mt-6 px-4 sm:px-6 animate-fade-up"
      >
        {activeTab === "dashboard" && (
          <DashboardTab
            transactions={transactions}
            onViewHistory={() => setActiveTab("history")}
          />
        )}
        {activeTab === "entry" && <AiEntryTab onSaved={() => loadTransactions()} />}
        {activeTab === "history" && (
          <HistoryTab
            transactions={transactions}
            loading={loading}
            error={error}
            onDelete={handleDelete}
          />
        )}
      </main>

      {/* Mobile Floating Glass Bottom Dock */}
      <nav className="md:hidden fixed bottom-3 left-3 right-3 z-30">
        <div className="backdrop-blur-xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-700/80 rounded-2xl shadow-xl shadow-slate-900/10 dark:shadow-black/40 p-1.5 grid grid-cols-3 gap-1">
          {TABS.map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`py-2 rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-semibold cursor-pointer transition-all duration-200 active:scale-95 ${
                  active
                    ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                    : "text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                <Icon
                  className={`w-4 h-4 transition-transform duration-200 ${
                    active ? "scale-110" : ""
                  }`}
                />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}