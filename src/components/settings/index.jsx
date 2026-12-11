import { useEffect } from "react";
import { createPortal } from "react-dom";
import {
  Settings,
  X,
  Sun,
  Moon,
  RotateCcw,
  Trash2,
  RefreshCw,
  Loader2,
} from "lucide-react";

export default function SettingsModal({
  darkMode,
  onToggleTheme,
  resettingDemo,
  onResetDemo,
  clearingAll,
  onClearAll,
  refreshing,
  onRefresh,
  onClose,
}) {
  const isMutatingData = resettingDemo || clearingAll;

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(e) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 h-[100dvh] z-[120] bg-slate-950/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-backdrop-in"
    >
      <div className="w-full sm:max-w-lg max-h-[92dvh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-fullscreen-in">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-blue-600/25 shrink-0">
              <Settings className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h2
                id="settings-modal-title"
                className="text-base font-extrabold leading-tight truncate"
              >
                Settings
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                Appearance, data reset &amp; sync controls
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-5">
          {/* Appearance Section */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
              Appearance
            </p>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    darkMode
                      ? "bg-indigo-500/15 text-indigo-400"
                      : "bg-amber-500/15 text-amber-500"
                  }`}
                >
                  {darkMode ? (
                    <Moon className="w-5 h-5" />
                  ) : (
                    <Sun className="w-5 h-5" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold leading-tight">
                    Dark / Light Mode
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {darkMode ? "Dark mode is active" : "Light mode is active"}
                  </p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={darkMode}
                aria-label="Toggle dark or light mode"
                onClick={onToggleTheme}
                className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full p-1 cursor-pointer transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${
                  darkMode ? "bg-indigo-600" : "bg-slate-300"
                }`}
              >
                <span
                  className={`inline-flex h-6 w-6 transform items-center justify-center rounded-full bg-white shadow-md transition-transform duration-200 ${
                    darkMode ? "translate-x-6" : "translate-x-0"
                  }`}
                >
                  {darkMode ? (
                    <Moon className="w-3.5 h-3.5 text-indigo-600" />
                  ) : (
                    <Sun className="w-3.5 h-3.5 text-amber-500" />
                  )}
                </span>
              </button>
            </div>
          </div>

          {/* Data Management Section */}
          <div className="flex flex-col gap-2.5">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Data Management
            </p>

            {/* Reset Demo with Demo Values */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                  <RotateCcw className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold leading-tight">
                    Reset Demo (With Demo Values)
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Clears history, loads 500 demo entries (5 months), and
                    restores default opening balances.
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={isMutatingData}
                onClick={onResetDemo}
                className="shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs font-bold cursor-pointer transition-all active:scale-95 disabled:opacity-50"
              >
                {resettingDemo ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Resetting...</span>
                  </>
                ) : (
                  <>
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Demo</span>
                  </>
                )}
              </button>
            </div>

            {/* Reset / Clear Everything without Demo Values */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold leading-tight">
                    Reset &amp; Clear Everything
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Deletes all transactions and resets opening balances to ₹0
                    without demo values.
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={isMutatingData}
                onClick={onClearAll}
                className="shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-bold cursor-pointer transition-all active:scale-95 disabled:opacity-50"
              >
                {clearingAll ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Clearing...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear All</span>
                  </>
                )}
              </button>
            </div>

            {/* Sync with Supabase */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                  <RefreshCw
                    className={`w-5 h-5 ${refreshing ? "animate-spin" : ""}`}
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold leading-tight">
                    Sync with Supabase
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Reload latest transactions from the database.
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={refreshing || isMutatingData}
                onClick={onRefresh}
                className="shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-500/15 hover:bg-blue-500/25 border border-blue-500/30 text-blue-600 dark:text-blue-400 text-xs font-bold cursor-pointer transition-all active:scale-95 disabled:opacity-50"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`}
                />
                <span>{refreshing ? "Syncing..." : "Sync Now"}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 flex justify-end pb-[max(1rem,env(safe-area-inset-bottom))] shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs sm:text-sm font-bold hover:opacity-90 cursor-pointer transition-all active:scale-95"
          >
            Done
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
