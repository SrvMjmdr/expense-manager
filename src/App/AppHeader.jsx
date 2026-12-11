import {
  Wallet,
  RotateCcw,
  Loader2,
  RefreshCw,
  Sun,
  Moon,
  Download,
} from "lucide-react";
import { TABS } from "./constants";

export default function AppHeader({
  activeTab,
  onNavigate,
  resettingDemo,
  onResetDemo,
  refreshing,
  onRefresh,
  darkMode,
  onToggleTheme,
  canInstall,
  onInstall,
}) {
  return (
    <header className="sticky top-0 z-30 backdrop-blur-xl bg-white/80 dark:bg-slate-900/80 border-b border-slate-200/80 dark:border-slate-800/80 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
        {/* Brand Logo */}
        <button
          type="button"
          onClick={() => onNavigate("dashboard")}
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
                type="button"
                onClick={() => onNavigate(id)}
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
            type="button"
            onClick={onResetDemo}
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
            type="button"
            onClick={onRefresh}
            title="Sync with Supabase"
            aria-label="Sync with Supabase"
            className="p-2 sm:p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer transition-all duration-200 active:scale-95"
          >
            <RefreshCw
              className={`w-4 h-4 ${refreshing ? "animate-spin text-blue-500" : ""}`}
            />
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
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

          {canInstall && (
            <button
              type="button"
              onClick={onInstall}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs sm:text-sm font-semibold shadow-md shadow-blue-600/25 cursor-pointer transition-all duration-200 hover:-translate-y-0.5 active:scale-95"
            >
              <Download className="w-4 h-4" />
              <span className="hidden lg:inline">Install</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}