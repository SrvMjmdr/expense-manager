import { Wallet, Settings, Download } from "lucide-react";
import { TABS } from "./constants";

export default function AppHeader({
  activeTab,
  onNavigate,
  onOpenSettings,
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
            onClick={onOpenSettings}
            title="Settings"
            aria-label="Settings"
            className="p-2 sm:p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer transition-all duration-200 active:scale-95"
          >
            <Settings className="w-4 h-4" />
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