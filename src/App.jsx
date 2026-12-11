import { useEffect, useRef, useState } from "react";
import {
  LayoutDashboard,
  CalendarDays,
  Sparkles,
  BarChart3,
  History,
  Sun,
  Moon,
  Download,
  RefreshCw,
  Wallet,
  RotateCcw,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { db } from "./supabaseClient";
import { resetToDemoData } from "./utils/demoData";
import DashboardTab from "./components/DashboardTab";
import ReportsTab from "./components/ReportsTab";
import AiEntryTab from "./components/AiEntryTab";
import StatisticsTab from "./components/StatisticsTab";
import HistoryTab from "./components/HistoryTab";

const SHARE_CACHE = "expense-ai-share-cache";
const SHARED_IMAGE_KEY = "/shared-receipt-image";

const TABS = [
  { id: "dashboard", label: "Dashboard", shortLabel: "Dash", Icon: LayoutDashboard },
  { id: "reports", label: "Reports", shortLabel: "Reports", Icon: CalendarDays },
  { id: "entry", label: "AI Entry", shortLabel: "AI Entry", Icon: Sparkles },
  { id: "statistics", label: "Statistics", shortLabel: "Stats", Icon: BarChart3 },
  { id: "history", label: "History", shortLabel: "History", Icon: History },
];

export default function App() {
  // Always open on Dashboard first, UNLESS launched via Android Share Target
  const [activeTab, setActiveTab] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    if (
      params.get("shared") === "1" ||
      params.get("share_error") === "1" ||
      params.get("tab") === "entry"
    ) {
      return "entry";
    }
    return "dashboard";
  });

  const [pendingSharedFile, setPendingSharedFile] = useState(null);
  const [shareError, setShareError] = useState("");
  const readingShareRef = useRef(false);

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [resettingDemo, setResettingDemo] = useState(false);
  const [demoVersion, setDemoVersion] = useState(0);
  const [toastMsg, setToastMsg] = useState("");
  const [error, setError] = useState("");
  const [deferredPrompt, setDeferredPrompt] = useState(null);

  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem("theme");
    if (saved) return saved === "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  // Check Cache Storage for any screenshot shared from Android Share Sheet
  async function checkPendingSharedImage() {
    if (readingShareRef.current || !("caches" in window)) return;
    readingShareRef.current = true;

    try {
      const cache = await caches.open(SHARE_CACHE);
      const cacheUrl = new URL(SHARED_IMAGE_KEY, window.location.origin).href;
      const cachedRes =
        (await cache.match(cacheUrl)) || (await cache.match(SHARED_IMAGE_KEY));

      if (cachedRes) {
        const blob = await cachedRes.blob();
        await cache.delete(cacheUrl);
        await cache.delete(SHARED_IMAGE_KEY);

        if (blob.size > 0) {
          const mimeType =
            blob.type && blob.type.startsWith("image/")
              ? blob.type
              : "image/jpeg";
          const file = new File([blob], "shared-receipt.jpg", {
            type: mimeType,
          });
          setShareError("");
          setActiveTab("entry");
          setPendingSharedFile({ file, id: Date.now() });
        } else {
          setShareError(
            "Shared screenshot was empty. Try uploading via Smart Scan Bill."
          );
        }
      }
    } catch (err) {
      console.error("Failed to read shared cache:", err);
      setShareError("Could not read shared screenshot. Try Smart Scan Bill.");
    } finally {
      const params = new URLSearchParams(window.location.search);
      if (
        params.has("shared") ||
        params.has("tab") ||
        params.has("share_error")
      ) {
        if (params.get("share_error") === "1") {
          setShareError(
            "Could not capture the shared image. Try uploading via Smart Scan Bill."
          );
        }
        window.history.replaceState({ view: "tab", tab: "entry" }, "", "/");
      }
      readingShareRef.current = false;
    }
  }

  // Run share check on initial launch AND whenever app comes back to foreground
  useEffect(() => {
    checkPendingSharedImage();

    function handleVisibility() {
      if (document.visibilityState === "visible") {
        checkPendingSharedImage();
      }
    }

    document.addEventListener("visibilitychange", handleVisibility);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  // Sync base history state & handle Android back gesture across tabs
  useEffect(() => {
    if (!window.history.state?.view) {
      window.history.replaceState({ view: "tab", tab: activeTab }, "");
    }

    function handlePopState(e) {
      const state = e.state;
      // Ignore pops handled by AiEntryTab overlays (box / calculator / scanModal)
      if (
        state?.view === "box" ||
        state?.view === "calc" ||
        state?.view === "scanModal"
      ) {
        return;
      }

      if (state?.view === "tab" && state.tab) {
        setActiveTab(state.tab);
      } else {
        setActiveTab("dashboard");
      }
    }

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  function navigateToTab(nextTab) {
    if (nextTab === activeTab) return;

    if (nextTab === "dashboard") {
      if (window.history.state?.pushedFromDashboard) {
        window.history.back();
        return;
      }
      window.history.replaceState({ view: "tab", tab: "dashboard" }, "");
      setActiveTab("dashboard");
      return;
    }

    if (activeTab === "dashboard") {
      window.history.pushState(
        { view: "tab", tab: nextTab, pushedFromDashboard: true },
        ""
      );
    } else {
      window.history.replaceState(
        {
          view: "tab",
          tab: nextTab,
          pushedFromDashboard: Boolean(
            window.history.state?.pushedFromDashboard
          ),
        },
        ""
      );
    }
    setActiveTab(nextTab);
  }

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

  function showToast(msg) {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 4000);
  }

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
      showToast(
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

  async function handleInstall() {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
  }

  return (
    <div className="min-h-screen relative overflow-x-hidden bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-20 md:pb-14 transition-colors duration-300">
      {/* Subtle Ambient Background Glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden -z-10">
        <div className="absolute -top-32 -left-24 w-96 h-96 rounded-full bg-blue-500/10 dark:bg-blue-500/15 blur-3xl" />
        <div className="absolute top-1/3 -right-24 w-96 h-96 rounded-full bg-violet-500/10 dark:bg-violet-500/15 blur-3xl" />
      </div>

      {/* Sticky Glass Header */}
      <header className="sticky top-0 z-30 backdrop-blur-xl bg-white/80 dark:bg-slate-900/80 border-b border-slate-200/80 dark:border-slate-800/80 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
          {/* Brand Logo */}
          <button
            onClick={() => navigateToTab("dashboard")}
            className="flex items-center gap-2.5 group cursor-pointer shrink-0 text-left"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-600/25 group-hover:scale-105 transition-transform duration-200">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold tracking-tight leading-tight">
                Expense<span className="text-blue-600 dark:text-blue-400">AI</span>
              </h1>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight hidden lg:block">
                PhonePe · Wallet · Cash
              </p>
            </div>
          </button>

          {/* Desktop 5-Tab Pill Navigation */}
          <nav className="hidden md:flex items-center gap-1 p-1 rounded-2xl bg-slate-100/90 dark:bg-slate-800/90 border border-slate-200/70 dark:border-slate-700/70">
            {TABS.map(({ id, label, Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  onClick={() => navigateToTab(id)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs lg:text-sm font-semibold cursor-pointer transition-all duration-200 ${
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
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              onClick={handleResetDemo}
              disabled={resettingDemo}
              title="Clear history & load 300 demo entries (3 months)"
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs font-semibold cursor-pointer transition-all duration-200 active:scale-95 disabled:opacity-60"
            >
              {resettingDemo ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <RotateCcw className="w-3.5 h-3.5" />
              )}
              <span className="hidden sm:inline">
                {resettingDemo ? "Resetting..." : "Reset Demo"}
              </span>
              <span className="sm:hidden">Demo</span>
            </button>

            <button
              onClick={() => loadTransactions(true)}
              title="Sync with Supabase"
              aria-label="Sync with Supabase"
              className="p-2 sm:p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer transition-all duration-200 active:scale-95"
            >
              <RefreshCw
                className={`w-4 h-4 ${
                  refreshing ? "animate-spin text-blue-500" : ""
                }`}
              />
            </button>

            <button
              onClick={() => setDarkMode((prev) => !prev)}
              aria-label="Toggle dark theme"
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-medium cursor-pointer transition-all duration-200 active:scale-95"
            >
              {darkMode ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400" />
                  <span className="hidden xl:inline">Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-indigo-500" />
                  <span className="hidden xl:inline">Dark</span>
                </>
              )}
            </button>

            {deferredPrompt && (
              <button
                onClick={handleInstall}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs sm:text-sm font-semibold shadow-md shadow-blue-600/25 cursor-pointer transition-all duration-200 hover:-translate-y-0.5 active:scale-95"
              >
                <Download className="w-4 h-4" />
                <span className="hidden lg:inline">Install</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Success Toast Notification */}
      {toastMsg && (
        <div className="fixed top-20 right-4 left-4 sm:left-auto z-40 animate-pop">
          <div className="flex items-center gap-2.5 px-4 py-3 rounded-2xl backdrop-blur-xl bg-emerald-600 text-white text-xs sm:text-sm font-semibold shadow-xl shadow-emerald-600/30">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{toastMsg}</span>
          </div>
        </div>
      )}

      {/* Active Tab Content */}
      <main
        key={activeTab}
        className="max-w-7xl mx-auto mt-6 px-4 sm:px-6 animate-fade-up"
      >
        {activeTab === "dashboard" && (
          <DashboardTab
            key={demoVersion}
            transactions={transactions}
            onNavigate={navigateToTab}
          />
        )}
        {activeTab === "reports" && (
          <ReportsTab
            key={demoVersion}
            transactions={transactions}
            onDelete={handleDelete}
          />
        )}
        {activeTab === "entry" && (
          <AiEntryTab
            onSaved={() => loadTransactions()}
            pendingSharedFile={pendingSharedFile}
            onSharedFileHandled={() => setPendingSharedFile(null)}
            shareError={shareError}
            onClearShareError={() => setShareError("")}
          />
        )}
        {activeTab === "statistics" && (
          <StatisticsTab transactions={transactions} />
        )}
        {activeTab === "history" && (
          <HistoryTab
            transactions={transactions}
            loading={loading}
            error={error}
            onDelete={handleDelete}
          />
        )}
      </main>

      {/* Mobile Flush Bottom Navigation Bar (Zero Gap) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 backdrop-blur-xl bg-white/95 dark:bg-slate-900/95 border-t border-slate-200/80 dark:border-slate-800 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] dark:shadow-[0_-4px_20px_rgba(0,0,0,0.45)] pb-[env(safe-area-inset-bottom)]">
        <div className="px-1.5 py-1.5 grid grid-cols-5 gap-1">
          {TABS.map(({ id, shortLabel, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => navigateToTab(id)}
                className={`py-2 px-0.5 rounded-xl flex flex-col items-center justify-center gap-1 text-[10px] font-semibold cursor-pointer transition-all duration-200 active:scale-95 ${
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
                <span className="truncate max-w-full">{shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}