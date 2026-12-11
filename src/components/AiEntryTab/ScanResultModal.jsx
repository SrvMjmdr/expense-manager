import { useEffect } from "react";
import { createPortal } from "react-dom";
import {
  ScanLine,
  X,
  Loader2,
  RotateCw,
  AlertCircle,
  PlusCircle,
} from "lucide-react";
import { BOX_KEYS, BOX_CONFIG, countLines } from "./constants";

export default function ScanResultModal({
  scanModal,
  splitItems,
  onToggleSplitItems,
  onRedo,
  onChangeText,
  onSelectBox,
  onClose,
  onConfirm,
}) {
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
    <div className="fixed inset-0 h-[100dvh] z-[120] bg-slate-950/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-backdrop-in">
      <div className="w-full sm:max-w-xl max-h-[94dvh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-fullscreen-in">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 text-white flex items-center justify-center shadow-md shadow-blue-600/25 shrink-0">
              <ScanLine className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h3 className="text-base font-extrabold leading-tight truncate">
                AI Receipt Scan Result
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {scanModal.loading
                  ? "Reading bill with Gemini AI..."
                  : scanModal.summary || "Choose a box to add these lines"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close scan modal"
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4">
          {/* Preview Strip + Split Toggle + Redo */}
          <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-3 min-w-0">
              {scanModal.previewUrl ? (
                <img
                  src={scanModal.previewUrl}
                  alt="Receipt preview"
                  className="w-14 h-14 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                />
              ) : (
                <div className="w-14 h-14 rounded-xl bg-slate-200 dark:bg-slate-800 flex items-center justify-center shrink-0">
                  <Loader2 className="w-5 h-5 animate-spin text-blue-500" />
                </div>
              )}
              <div className="min-w-0">
                <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={splitItems}
                    disabled={scanModal.loading}
                    onChange={(e) => onToggleSplitItems(e.target.checked)}
                    className="rounded accent-blue-600 w-3.5 h-3.5 cursor-pointer"
                  />
                  <span>Itemized products + charges</span>
                </label>
                {scanModal.detectedDate && (
                  <p className="text-[11px] text-slate-400 mt-1">
                    Bill date: {scanModal.detectedDate}
                  </p>
                )}
              </div>
            </div>

            {scanModal.base64 && (
              <button
                type="button"
                disabled={scanModal.loading}
                onClick={onRedo}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 dark:text-blue-400 disabled:opacity-50 text-xs font-bold cursor-pointer shrink-0 transition-colors"
              >
                <RotateCw
                  className={`w-3.5 h-3.5 ${
                    scanModal.loading ? "animate-spin" : ""
                  }`}
                />
                <span>Redo</span>
              </button>
            )}
          </div>

          {scanModal.loading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-3 text-center">
              <Loader2 className="w-9 h-9 animate-spin text-blue-600" />
              <div>
                <p className="text-sm font-bold">
                  Extracting items &amp; amounts...
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Reading product names, pack sizes, and extra charges
                </p>
              </div>
            </div>
          ) : (
            <>
              {scanModal.error && (
                <div className="flex items-center gap-2 text-xs font-medium text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 px-3.5 py-2.5 rounded-xl">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{scanModal.error}</span>
                </div>
              )}

              {/* Editable Extracted Lines */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Extracted Entries ({countLines(scanModal.text)})
                  </label>
                  <span className="text-[11px] text-slate-400">
                    Editable before adding
                  </span>
                </div>
                <textarea
                  value={scanModal.text}
                  onChange={(e) => onChangeText(e.target.value)}
                  placeholder="Scanned transaction lines will appear here..."
                  className="w-full min-h-[135px] p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-500/40 resize-y"
                />
              </div>

              {/* Box Picker */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  Add scan result to which box?
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {BOX_KEYS.map((key) => {
                    const cfg = BOX_CONFIG[key];
                    const Icon = cfg.Icon;
                    const isSelected = scanModal.selectedBox === key;
                    const isAiPick = scanModal.suggestedBox === key;

                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => onSelectBox(key)}
                        className={`p-3 rounded-xl border text-left flex items-center justify-between gap-2 cursor-pointer transition-all active:scale-[0.98] ${
                          key === "transfers" ? "col-span-2" : ""
                        } ${
                          isSelected
                            ? cfg.selectedBorder
                            : "border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 hover:border-slate-300 dark:hover:border-slate-700"
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${cfg.iconBg}`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                          </span>
                          <span className="text-xs sm:text-sm font-bold truncate">
                            {cfg.title}
                          </span>
                        </div>

                        {isAiPick && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-blue-600/15 text-blue-600 dark:text-blue-400 shrink-0">
                            AI Pick
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 flex items-center gap-2.5 pb-[max(1rem,env(safe-area-inset-bottom))] shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-bold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
          >
            Discard
          </button>
          <button
            type="button"
            disabled={scanModal.loading || countLines(scanModal.text) === 0}
            onClick={onConfirm}
            className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:brightness-110 disabled:opacity-45 text-white text-xs sm:text-sm font-bold shadow-lg shadow-blue-600/25 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95"
          >
            <PlusCircle className="w-4 h-4 shrink-0" />
            <span className="truncate">
              Add to{" "}
              {BOX_CONFIG[scanModal.selectedBox]?.title || "Selected Box"}
            </span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}