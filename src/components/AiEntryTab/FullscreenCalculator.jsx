import { useEffect, useState } from "react";
import { Calculator, X, Delete, CornerDownLeft } from "lucide-react";
import { evaluateExpression } from "./constants";

const KEYS = [
  {
    label: "C",
    val: "C",
    style:
      "bg-rose-500/15 hover:bg-rose-500/25 text-rose-600 dark:text-rose-400",
  },
  {
    label: "(",
    val: "(",
    style:
      "bg-slate-200/75 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200",
  },
  {
    label: ")",
    val: ")",
    style:
      "bg-slate-200/75 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200",
  },
  {
    label: "÷",
    val: "/",
    style:
      "bg-blue-500/15 hover:bg-blue-500/25 text-blue-600 dark:text-blue-400 text-3xl",
  },
  { label: "7", val: "7" },
  { label: "8", val: "8" },
  { label: "9", val: "9" },
  {
    label: "×",
    val: "*",
    style:
      "bg-blue-500/15 hover:bg-blue-500/25 text-blue-600 dark:text-blue-400 text-3xl",
  },
  { label: "4", val: "4" },
  { label: "5", val: "5" },
  { label: "6", val: "6" },
  {
    label: "−",
    val: "-",
    style:
      "bg-blue-500/15 hover:bg-blue-500/25 text-blue-600 dark:text-blue-400 text-3xl",
  },
  { label: "1", val: "1" },
  { label: "2", val: "2" },
  { label: "3", val: "3" },
  {
    label: "+",
    val: "+",
    style:
      "bg-blue-500/15 hover:bg-blue-500/25 text-blue-600 dark:text-blue-400 text-3xl",
  },
  { label: "0", val: "0" },
  { label: ".", val: "." },
  {
    label: "BACK",
    val: "BACK",
    isBackspace: true,
    style:
      "bg-slate-200/75 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200",
  },
  {
    label: "=",
    val: "=",
    style:
      "bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/30 text-3xl",
  },
];

export default function FullscreenCalculator({ boxTitle, onClose, onInsert }) {
  const [expr, setExpr] = useState("");
  const liveResult = evaluateExpression(expr);

  function handlePress(token) {
    if (token === "C") {
      setExpr("");
      return;
    }
    if (token === "BACK") {
      setExpr((prev) => prev.slice(0, -1));
      return;
    }
    if (token === "=") {
      if (liveResult !== null) setExpr(liveResult);
      return;
    }
    setExpr((prev) => prev + token);
  }

  function handleInsert() {
    const value = liveResult ?? expr.trim();
    if (!value) return;
    onInsert(value);
  }

  // PC keyboard & Escape support (without triggering mobile virtual keyboard)
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (/^[0-9+\-*/().]$/.test(e.key)) {
        e.preventDefault();
        setExpr((prev) => prev + e.key);
      } else if (e.key === "Backspace") {
        e.preventDefault();
        setExpr((prev) => prev.slice(0, -1));
      } else if (e.key === "Delete" || e.key.toLowerCase() === "c") {
        e.preventDefault();
        setExpr("");
      } else if (e.key === "Enter" || e.key === "=") {
        e.preventDefault();
        const res = evaluateExpression(expr);
        if (res !== null) setExpr(res);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [expr, onClose]);

  return (
    <div className="fixed inset-0 h-[100dvh] z-[110] bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col animate-fullscreen-in select-none">
      <div className="flex-1 flex flex-col max-w-lg w-full mx-auto h-full min-h-0 p-4 sm:p-6 pb-[max(1rem,env(safe-area-inset-bottom))]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 pb-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-blue-600/25 shrink-0">
              <Calculator className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-extrabold leading-tight">
                Calculator
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                For {boxTitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close calculator and clear"
            className="w-11 h-11 rounded-xl bg-slate-200/80 dark:bg-slate-800 hover:bg-rose-500/15 hover:text-rose-600 dark:hover:text-rose-400 flex items-center justify-center cursor-pointer transition-colors active:scale-95 touch-manipulation"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Display Screen */}
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 mb-4 shadow-xs flex flex-col justify-end items-end min-h-[135px] sm:min-h-[160px] font-mono shrink-0">
          <div className="w-full text-right text-xl sm:text-2xl text-slate-500 dark:text-slate-400 break-all leading-snug min-h-[32px]">
            {expr ? expr.replace(/\*/g, "×").replace(/\//g, "÷") : "0"}
          </div>
          <div className="w-full text-right text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-slate-100 tabular-nums truncate mt-2">
            {liveResult !== null ? `= ${liveResult}` : "0"}
          </div>
        </div>

        {/* Big Keypad */}
        <div className="flex-1 min-h-0 grid grid-cols-4 grid-rows-5 gap-2.5 sm:gap-3">
          {KEYS.map((btn) => (
            <button
              key={btn.label}
              type="button"
              onClick={() => handlePress(btn.val)}
              className={`rounded-2xl text-2xl sm:text-3xl font-bold flex items-center justify-center cursor-pointer transition-transform active:scale-95 touch-manipulation ${
                btn.style ||
                "bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs"
              }`}
            >
              {btn.isBackspace ? <Delete className="w-7 h-7" /> : btn.label}
            </button>
          ))}
        </div>

        {/* Footer Actions */}
        <div className="mt-4 flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-4 rounded-2xl bg-slate-200/80 dark:bg-slate-800 hover:bg-slate-300/70 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm sm:text-base font-bold cursor-pointer transition-all active:scale-95 touch-manipulation"
          >
            Close
          </button>
          <button
            type="button"
            disabled={!liveResult && !expr.trim()}
            onClick={handleInsert}
            className="flex-1 py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-sm sm:text-base font-bold shadow-lg shadow-emerald-600/25 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95 touch-manipulation"
          >
            <CornerDownLeft className="w-5 h-5" />
            <span>Insert {liveResult ? liveResult : "Result"} into Box</span>
          </button>
        </div>
      </div>
    </div>
  );
}