import { useEffect, useState } from "react";
import DashboardTab from "../components/DashboardTab";
import ReportsTab from "../components/ReportsTab";
import AiEntryTab from "../components/AiEntryTab";
import StatisticsTab from "../components/StatisticsTab";
import HistoryTab from "../components/HistoryTab";
import { useTabNavigation } from "./useTabNavigation";
import { useShareTarget } from "./useShareTarget";
import { useTransactions } from "./useTransactions";
import AppHeader from "./AppHeader";
import MobileBottomNav from "./MobileBottomNav";
import ToastNotification from "./ToastNotification";

export default function App() {
  const [toastMsg, setToastMsg] = useState("");
  const [deferredPrompt, setDeferredPrompt] = useState(null);

  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem("theme");
    if (saved) return saved === "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  function showToast(msg) {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 4000);
  }

  const { activeTab, setActiveTab, navigateToTab } = useTabNavigation();

  const {
    pendingSharedFile,
    clearPendingSharedFile,
    shareError,
    clearShareError,
  } = useShareTarget(() => setActiveTab("entry"));

  const {
    transactions,
    loading,
    refreshing,
    resettingDemo,
    demoVersion,
    error,
    loadTransactions,
    handleResetDemo,
    handleDelete,
  } = useTransactions(showToast);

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

      <AppHeader
        activeTab={activeTab}
        onNavigate={navigateToTab}
        resettingDemo={resettingDemo}
        onResetDemo={handleResetDemo}
        refreshing={refreshing}
        onRefresh={() => loadTransactions(true)}
        darkMode={darkMode}
        onToggleTheme={() => setDarkMode((prev) => !prev)}
        canInstall={Boolean(deferredPrompt)}
        onInstall={handleInstall}
      />

      <ToastNotification message={toastMsg} />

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
            onSharedFileHandled={clearPendingSharedFile}
            shareError={shareError}
            onClearShareError={clearShareError}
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

      <MobileBottomNav activeTab={activeTab} onNavigate={navigateToTab} />
    </div>
  );
}