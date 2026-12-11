import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Undo2, Eraser, RotateCw, Calculator } from "lucide-react";
import { BOX_CONFIG, countLines } from "./constants";
import BoxScanButtons from "./BoxScanButtons";
import FullscreenCalculator from "./FullscreenCalculator";

const TRANSFER_CODES = [
  { code: "pw", label: "pw (PhonePe→Wallet)" },
  { code: "wc", label: "wc (Wallet→Cash)" },
  { code: "cw", label: "cw (Cash→Wallet)" },
  { code: "wp", label: "wp (Wallet→PhonePe)" },
];

export default function FullscreenBoxEditor({
  boxKey,
  value,
  isClosing,
  canUndo,
  canClear,
  scanningBox,
  hasLastScan,
  calcOpen,
  onChange,
  onUndo,
  onClear,
  onClose,
  onPickImage,
  onRedoScan,
  onOpenCalc,
  onCloseCalc,
  onInsertCalcValue,
  onInsertTransferCode,
}) {
  const [viewportMetrics, setViewportMetrics] = useState(null);
  const textareaRef = useRef(null);
  const cfg = BOX_CONFIG[boxKey];
  const Icon = cfg?.Icon;

  // Keep editor & floating calculator button above the mobile virtual keyboard
  useEffect(() => {
    const updateViewport = () => {
      if (window.visualViewport) {
        setViewportMetrics({
          height: Math.round(window.visualViewport.height),
          top: Math.round(window.visualViewport.offsetTop),
        });
      }
    };

    updateViewport();
    window.visualViewport?.addEventListener("resize", updateViewport);
    window.visualViewport?.addEventListener("scroll", updateViewport);
    return () => {
      window.visualViewport?.removeEventListener("resize", updateViewport);
      window.visualViewport?.removeEventListener("scroll", updateViewport);
    };
  }, []);

  // Lock background scroll & auto-focus textarea only when this box opens
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const timer = setTimeout(() => {
      const el = textareaRef.current;
      if (el) {
        el.focus();
        const len = el.value.length;
        el.setSelectionRange(len, len);
      }
    }, 50);

    return () => {
      clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
    };
  }, [boxKey]);

  // Escape closes the box editor when calculator is not open
  useEffect(() => {
    if (calcOpen) return;
    function handleKeyDown(e) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [calcOpen, onClose]);

  if (!cfg) return null;

  function handleOpenCalculator() {
    textareaRef.current?.blur();
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    onOpenCalc();
  }

  return createPortal(
    <>
      <div
        style={
          !calcOpen && viewportMetrics
            ? {
                height: `${viewportMetrics.height}px`,
                top: `${viewportMetrics.top}px`,
              }
            : undefined
        }
        className={`fixed inset-x-0 top-0 h-[100dvh] z-[100] flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 ${
          isClosing ? "animate-backdrop-out" : "animate-backdrop-in"
        }`}
      >
        <div
          className={`flex-1 flex flex-col max-w-4xl w-full mx-auto h-full min-h-0 ${
            isClosing ? "animate-fullscreen-out" : "animate-fullscreen-in"
          }`}
        >
          {/* Row 1: Box Title + Done */}
          <div className="px-3.5 sm:px-6 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${cfg.iconBg}`}
              >
                {Icon && <Icon className="w-4 h-4" />}
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm sm:text-lg font-extrabold truncate">
                    {cfg.title}
                  </h3>
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap shrink-0 ${cfg.badgeBg}`}
                  >
                    {countLines(value)} line(s)
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {cfg.subtitle}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-bold shadow-md shadow-blue-600/25 cursor-pointer transition-all active:scale-95 shrink-0"
            >
              <Check className="w-4 h-4" />
              <span>Done</span>
            </button>
          </div>

          {/* Row 2: Undo, Clear & Scan/Upload/Redo Toolbar */}
          <div className="px-3.5 sm:px-6 py-2 border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/70 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!canUndo}
                onMouseDown={(e) => e.preventDefault()}
                onClick={onUndo}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-blue-400 text-slate-700 dark:text-slate-200 disabled:opacity-40 text-xs font-semibold cursor-pointer transition-all active:scale-95"
              >
                <Undo2 className="w-3.5 h-3.5" />
                <span>Undo</span>
              </button>

              <button
                type="button"
                disabled={!canClear}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  onClear();
                  textareaRef.current?.focus();
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-rose-400 hover:text-rose-600 dark:hover:text-rose-400 text-slate-700 dark:text-slate-200 disabled:opacity-40 text-xs font-semibold cursor-pointer transition-all active:scale-95"
              >
                <Eraser className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              {cfg.canScan && (
                <BoxScanButtons
                  boxKey={boxKey}
                  scanningBox={scanningBox}
                  onPickImage={onPickImage}
                  size="lg"
                />
              )}
              {hasLastScan && cfg.canScan && (
                <button
                  type="button"
                  disabled={Boolean(scanningBox)}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={onRedoScan}
                  title="Redo last AI bill scan"
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 dark:text-blue-400 disabled:opacity-50 text-xs font-semibold cursor-pointer transition-colors"
                >
                  <RotateCw
                    className={`w-3.5 h-3.5 ${scanningBox ? "animate-spin" : ""}`}
                  />
                  <span className="hidden sm:inline">Redo Scan</span>
                </button>
              )}
            </div>
          </div>

          {/* Transfer Shorthand Helper Bar */}
          {boxKey === "transfers" && (
            <div className="px-3.5 sm:px-6 py-2 bg-sky-50/70 dark:bg-sky-950/30 border-b border-sky-200/60 dark:border-sky-900/50 flex items-center gap-2 overflow-x-auto text-xs shrink-0">
              <span className="text-slate-500 dark:text-slate-400 font-medium shrink-0">
                Code:
              </span>
              {TRANSFER_CODES.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    onInsertTransferCode(item.code);
                    textareaRef.current?.focus();
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-800 text-sky-700 dark:text-sky-300 font-semibold whitespace-nowrap hover:bg-sky-100 dark:hover:bg-sky-900/60 cursor-pointer transition-colors"
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}

          {/* Large Fullscreen Writing Area */}
          <div className="relative flex-1 min-h-0 flex flex-col p-3.5 sm:p-6">
            <textarea
              ref={textareaRef}
              value={value}
              onChange={(e) => onChange(boxKey, e.target.value)}
              readOnly={calcOpen}
              tabIndex={calcOpen ? -1 : 0}
              placeholder={cfg.placeholder}
              className="w-full flex-1 min-h-0 p-4 sm:p-5 pb-20 rounded-2xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 text-lg sm:text-2xl leading-relaxed font-mono placeholder:text-slate-400/70 dark:placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/40 resize-none"
            />

            {!calcOpen && (
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={handleOpenCalculator}
                title="Open Fullscreen Calculator"
                aria-label="Open Fullscreen Calculator"
                className="absolute bottom-6 right-6 sm:bottom-8 sm:right-8 z-20 w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-xl shadow-blue-600/40 flex items-center justify-center cursor-pointer transition-all duration-200 hover:scale-105 active:scale-95 touch-manipulation"
              >
                <Calculator className="w-6 h-6" />
              </button>
            )}
          </div>
        </div>
      </div>

      {calcOpen && (
        <FullscreenCalculator
          boxTitle={cfg.title}
          onClose={onCloseCalc}
          onInsert={onInsertCalcValue}
        />
      )}
    </>,
    document.body
  );
}