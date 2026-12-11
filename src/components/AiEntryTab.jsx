import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Sparkles,
  Calendar,
  Smartphone,
  Wallet,
  ArrowRightLeft,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Wand2,
  ArrowRight,
  Camera,
  Upload,
  ScanLine,
  X,
  Maximize2,
  Check,
  Calculator,
  Delete,
  CornerDownLeft,
} from "lucide-react";
import { db } from "../supabaseClient";
import { compressImageFile } from "../utils/imageUtils";

const SHARE_CACHE = "expense-ai-share-cache";
const SHARED_IMAGE_KEY = "/shared-receipt-image";

const BOX_CONFIG = {
  expensePhonePe: {
    title: "PhonePe Expense",
    subtitle: "amount + short detail",
    placeholder: "500 mobile recharge\n150 sensodyne",
    Icon: Smartphone,
    iconBg: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
    badgeBg: "bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300",
    ringClass:
      "hover:border-rose-400/70 dark:hover:border-rose-500/60 focus-within:border-rose-400 focus-within:ring-4 focus-within:ring-rose-500/10",
    canScan: true,
  },
  expenseWallet: {
    title: "Wallet Expense",
    subtitle: "amount + short detail",
    placeholder: "30 rail\n80 maggie",
    Icon: Wallet,
    iconBg: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
    badgeBg: "bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300",
    ringClass:
      "hover:border-rose-400/70 dark:hover:border-rose-500/60 focus-within:border-rose-400 focus-within:ring-4 focus-within:ring-rose-500/10",
    canScan: true,
  },
  incomePhonePe: {
    title: "PhonePe Income",
    subtitle: "amount + source/note",
    placeholder: "5000 allowance to pay rent\n1500 freelance payment",
    Icon: Smartphone,
    iconBg: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    badgeBg:
      "bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300",
    ringClass:
      "hover:border-emerald-400/70 dark:hover:border-emerald-500/60 focus-within:border-emerald-400 focus-within:ring-4 focus-within:ring-emerald-500/10",
    canScan: true,
  },
  incomeWallet: {
    title: "Wallet Income",
    subtitle: "amount + source/note",
    placeholder: "300 allowance to buy groceries\n800 bonus",
    Icon: Wallet,
    iconBg: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    badgeBg:
      "bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300",
    ringClass:
      "hover:border-emerald-400/70 dark:hover:border-emerald-500/60 focus-within:border-emerald-400 focus-within:ring-4 focus-within:ring-emerald-500/10",
    canScan: true,
  },
  transfers: {
    title: "Account Transfer",
    subtitle: "amount + 2-letter code + reason",
    placeholder: "8000 pw travel kolkata\n300 wc shopping",
    Icon: ArrowRightLeft,
    iconBg: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
    badgeBg: "bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300",
    ringClass:
      "hover:border-sky-400/70 dark:hover:border-sky-500/60 focus-within:border-sky-400 focus-within:ring-4 focus-within:ring-sky-500/10",
    canScan: false,
  },
};

function getTodayDate() {
  return new Date().toLocaleDateString("en-CA");
}

function countLines(text) {
  return text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean).length;
}

// Safe arithmetic evaluator (no eval) for the Quick Calculator
function evaluateExpression(rawExpr) {
  if (!rawExpr) return null;
  const cleaned = rawExpr
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/\s+/g, "")
    .replace(/[+\-*/.]+$/, "");

  if (!cleaned || !/^[0-9+\-*/().]+$/.test(cleaned)) return null;

  try {
    const tokens = [];
    let i = 0;
    while (i < cleaned.length) {
      const ch = cleaned[i];
      if (/[0-9.]/.test(ch)) {
        let num = ch;
        i++;
        while (i < cleaned.length && /[0-9.]/.test(cleaned[i])) {
          num += cleaned[i++];
        }
        if (num.split(".").length > 2) return null;
        tokens.push(parseFloat(num));
      } else if (
        ch === "-" &&
        (tokens.length === 0 ||
          (typeof tokens[tokens.length - 1] === "string" &&
            tokens[tokens.length - 1] !== ")"))
      ) {
        let num = "-";
        i++;
        while (i < cleaned.length && /[0-9.]/.test(cleaned[i])) {
          num += cleaned[i++];
        }
        if (num === "-" || num.split(".").length > 2) return null;
        tokens.push(parseFloat(num));
      } else if ("+-*/()".includes(ch)) {
        tokens.push(ch);
        i++;
      } else {
        return null;
      }
    }

    const output = [];
    const ops = [];
    const prec = { "+": 1, "-": 1, "*": 2, "/": 2 };

    for (const tok of tokens) {
      if (typeof tok === "number") {
        output.push(tok);
      } else if (tok === "(") {
        ops.push(tok);
      } else if (tok === ")") {
        while (ops.length && ops[ops.length - 1] !== "(") {
          output.push(ops.pop());
        }
        if (!ops.length) return null;
        ops.pop();
      } else {
        while (
          ops.length &&
          ops[ops.length - 1] !== "(" &&
          prec[ops[ops.length - 1]] >= prec[tok]
        ) {
          output.push(ops.pop());
        }
        ops.push(tok);
      }
    }
    while (ops.length) {
      const op = ops.pop();
      if (op === "(") return null;
      output.push(op);
    }

    const stack = [];
    for (const tok of output) {
      if (typeof tok === "number") {
        stack.push(tok);
      } else {
        if (stack.length < 2) return null;
        const b = stack.pop();
        const a = stack.pop();
        if (tok === "+") stack.push(a + b);
        else if (tok === "-") stack.push(a - b);
        else if (tok === "*") stack.push(a * b);
        else if (tok === "/") {
          if (b === 0) return null;
          stack.push(a / b);
        }
      }
    }

    if (stack.length !== 1 || !Number.isFinite(stack[0])) return null;
    const rounded = Number(stack[0].toFixed(2));
    return Number.isInteger(rounded) ? String(rounded) : String(rounded);
  } catch {
    return null;
  }
}

export default function AiEntryTab({ onSaved }) {
  const [date, setDate] = useState(getTodayDate());
  const [expensePhonePe, setExpensePhonePe] = useState("");
  const [expenseWallet, setExpenseWallet] = useState("");
  const [incomePhonePe, setIncomePhonePe] = useState("");
  const [incomeWallet, setIncomeWallet] = useState("");
  const [transfers, setTransfers] = useState("");

  // Fullscreen editor state
  const [expandedBox, setExpandedBox] = useState(null);
  const [isClosingFullscreen, setIsClosingFullscreen] = useState(false);
  const [viewportMetrics, setViewportMetrics] = useState(null); // { height, top }
  const fullscreenTextareaRef = useRef(null);

  // Floating Quick Calculator state (inside fullscreen)
  const [calcOpen, setCalcOpen] = useState(false);
  const [calcExpr, setCalcExpr] = useState("");

  const [splitItems, setSplitItems] = useState(true);
  const [scanningBox, setScanningBox] = useState(null);
  const [scanBanner, setScanBanner] = useState(null);

  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [previewRows, setPreviewRows] = useState([]);

  const uploadInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const activeTargetRef = useRef("auto");
  const scanReceiptRef = useRef(null);

  const boxValues = {
    expensePhonePe,
    expenseWallet,
    incomePhonePe,
    incomeWallet,
    transfers,
  };

  const boxSetters = {
    expensePhonePe: setExpensePhonePe,
    expenseWallet: setExpenseWallet,
    incomePhonePe: setIncomePhonePe,
    incomeWallet: setIncomeWallet,
    transfers: setTransfers,
  };

  const totalLines =
    countLines(expensePhonePe) +
    countLines(expenseWallet) +
    countLines(incomePhonePe) +
    countLines(incomeWallet) +
    countLines(transfers);

  function openFullscreenBox(boxKey) {
    if (expandedBox === boxKey && !isClosingFullscreen) return;
    setIsClosingFullscreen(false);
    setExpandedBox(boxKey);
  }

  function closeFullscreenBox() {
    if (!expandedBox || isClosingFullscreen) return;
    setIsClosingFullscreen(true);
    setCalcOpen(false);
    setTimeout(() => {
      setExpandedBox(null);
      setIsClosingFullscreen(false);
    }, 190);
  }

  // Keep fullscreen editor & floating calculator locked above the mobile virtual keyboard
  useEffect(() => {
    if (!expandedBox) {
      setViewportMetrics(null);
      return;
    }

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
  }, [expandedBox]);

  // Auto-focus textarea & lock background scroll when fullscreen opens
  useEffect(() => {
    if (!expandedBox) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const timer = setTimeout(() => {
      const el = fullscreenTextareaRef.current;
      if (el) {
        el.focus();
        const len = el.value.length;
        el.setSelectionRange(len, len);
      }
    }, 50);

    function handleKeyDown(e) {
      if (e.key === "Escape") {
        if (calcOpen) {
          setCalcOpen(false);
        } else {
          closeFullscreenBox();
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [expandedBox, calcOpen]);

  function appendLinesToBox(boxKey, lines) {
    const setter = boxSetters[boxKey] || setExpensePhonePe;
    const block = lines.join("\n");
    setter((prev) => (prev.trim() ? `${prev.trimEnd()}\n${block}` : block));
  }

  async function scanReceiptFile(file, targetBox = "auto") {
    if (!file || !file.type.startsWith("image/")) {
      setErrorMsg("Please select a valid image file.");
      return;
    }

    setErrorMsg("");
    setSuccessMsg("");
    setScanningBox(targetBox);

    try {
      const { base64, mimeType, previewUrl } = await compressImageFile(file);

      const res = await fetch("/api/scan-receipt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: base64,
          mimeType,
          targetBox,
          splitItems,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Receipt scanning failed.");
      }

      if (!data.lines || data.lines.length === 0) {
        setErrorMsg(
          data.summary || "Could not detect any transaction in that image."
        );
      } else {
        const chosenBox = data.targetBox || "expensePhonePe";
        appendLinesToBox(chosenBox, data.lines);

        if (totalLines === 0 && /^\d{4}-\d{2}-\d{2}$/.test(data.detectedDate)) {
          setDate(data.detectedDate);
        }

        setScanBanner({
          previewUrl,
          summary: data.summary,
          boxLabel: BOX_CONFIG[chosenBox]?.title || chosenBox,
          count: data.lines.length,
        });
      }
    } catch (err) {
      setErrorMsg(err.message || "Failed to scan receipt.");
    } finally {
      setScanningBox(null);
    }
  }

  scanReceiptRef.current = scanReceiptFile;

  function triggerPicker(boxKey, useCamera = false) {
    activeTargetRef.current = boxKey;
    const input = useCamera ? cameraInputRef.current : uploadInputRef.current;
    if (input) {
      input.value = "";
      input.click();
    }
  }

  function handleFilePicked(e) {
    const file = e.target.files?.[0];
    if (file) {
      scanReceiptFile(file, activeTargetRef.current);
    }
  }

  // Auto-read shared screenshot when launched via Android Share Sheet
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("shared") !== "1") return;

    window.history.replaceState({}, "", "/");

    (async () => {
      if (!("caches" in window)) return;
      try {
        const cache = await caches.open(SHARE_CACHE);
        const cachedRes = await cache.match(SHARED_IMAGE_KEY);
        if (!cachedRes) return;

        const blob = await cachedRes.blob();
        await cache.delete(SHARED_IMAGE_KEY);

        const sharedFile = new File([blob], "shared-receipt.jpg", {
          type: blob.type || "image/jpeg",
        });
        await scanReceiptRef.current?.(sharedFile, "auto");
      } catch (err) {
        setErrorMsg(`Could not load shared image: ${err.message}`);
      }
    })();
  }, []);

  // PC Convenience: Paste screenshot anywhere with Ctrl+V
  useEffect(() => {
    function handlePaste(e) {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith("image/")) {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            scanReceiptRef.current?.(file, expandedBox || "auto");
            break;
          }
        }
      }
    }
    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [expandedBox]);

  function fillDemo() {
    setExpensePhonePe("500 mobile recharge\n150 sensodyne");
    setExpenseWallet("30 rail\n80 maggie");
    setIncomePhonePe("1500 freelance payment");
    setIncomeWallet("300 allowance to buy groceries");
    setTransfers("8000 pw travel kolkata\n300 wc shopping");
    setErrorMsg("");
  }

  async function handleAnalyze(e) {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    setAnalyzing(true);

    try {
      const res = await fetch("/api/parse-transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date,
          expensePhonePe,
          expenseWallet,
          incomePhonePe,
          incomeWallet,
          transfers,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "AI parsing failed.");
      }

      if (!data.transactions || data.transactions.length === 0) {
        setErrorMsg("Gemini did not find any valid transactions to add.");
      } else {
        setPreviewRows(data.transactions);
      }
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setAnalyzing(false);
    }
  }

  function updatePreviewRow(index, field, value) {
    setPreviewRows((prev) =>
      prev.map((row, i) =>
        i === index
          ? {
              ...row,
              [field]: field === "amount" ? parseFloat(value) || 0 : value,
            }
          : row
      )
    );
  }

  function removePreviewRow(index) {
    setPreviewRows((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSaveAll() {
    if (previewRows.length === 0) return;
    setSaving(true);
    setErrorMsg("");

    const { error } = await db.from("transactions").insert(previewRows);

    if (error) {
      setErrorMsg(`Supabase error: ${error.message}`);
    } else {
      const count = previewRows.length;
      setPreviewRows([]);
      setScanBanner(null);
      setExpensePhonePe("");
      setExpenseWallet("");
      setIncomePhonePe("");
      setIncomeWallet("");
      setTransfers("");
      setSuccessMsg(`Saved ${count} transaction(s) to Supabase!`);
      await onSaved();
      setTimeout(() => setSuccessMsg(""), 4000);
    }
    setSaving(false);
  }

  // Quick Calculator controls
  const calcLiveResult = evaluateExpression(calcExpr);

  function toggleCalculator() {
    setCalcOpen((prev) => {
      const next = !prev;
      if (next) {
        // Hide mobile keyboard so the calculator has full room
        fullscreenTextareaRef.current?.blur();
      }
      return next;
    });
  }

  function handleCalcPress(token) {
    if (token === "C") {
      setCalcExpr("");
      return;
    }
    if (token === "BACK") {
      setCalcExpr((prev) => prev.slice(0, -1));
      return;
    }
    if (token === "=") {
      if (calcLiveResult !== null) {
        setCalcExpr(calcLiveResult);
      }
      return;
    }
    setCalcExpr((prev) => prev + token);
  }

  function insertCalcResultIntoBox() {
    const val = calcLiveResult ?? (calcExpr.trim() || "");
    if (!val || !expandedBox) return;
    const setter = boxSetters[expandedBox];

    setter((prev) => {
      if (!prev.trim()) return `${val} `;
      if (prev.endsWith("\n") || prev.endsWith(" ")) return `${prev}${val} `;
      return `${prev}\n${val} `;
    });

    setCalcOpen(false);
    setTimeout(() => {
      const el = fullscreenTextareaRef.current;
      if (el) {
        el.focus();
        const len = el.value.length;
        el.setSelectionRange(len, len);
      }
    }, 40);
  }

  function BoxScanButtons({ boxKey, size = "sm" }) {
    const isBusy = scanningBox === boxKey;
    const pad = size === "lg" ? "p-2" : "p-1.5";
    const iconSize = size === "lg" ? "w-4 h-4" : "w-3.5 h-3.5";

    return (
      <div
        className="flex items-center gap-1"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          disabled={Boolean(scanningBox)}
          onClick={() => triggerPicker(boxKey, true)}
          title="Scan bill with camera"
          className={`${pad} rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-blue-500/15 hover:text-blue-600 dark:hover:text-blue-400 text-slate-500 dark:text-slate-400 disabled:opacity-50 cursor-pointer transition-colors`}
        >
          {isBusy ? (
            <Loader2 className={`${iconSize} animate-spin text-blue-500`} />
          ) : (
            <Camera className={iconSize} />
          )}
        </button>
        <button
          type="button"
          disabled={Boolean(scanningBox)}
          onClick={() => triggerPicker(boxKey, false)}
          title="Upload bill or screenshot"
          className={`${pad} rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-blue-500/15 hover:text-blue-600 dark:hover:text-blue-400 text-slate-500 dark:text-slate-400 disabled:opacity-50 cursor-pointer transition-colors`}
        >
          <Upload className={iconSize} />
        </button>
      </div>
    );
  }

  function renderEntryCard(
    boxKey,
    extraHeaderContent = null,
    minHeight = "min-h-[115px]"
  ) {
    const cfg = BOX_CONFIG[boxKey];
    const { Icon } = cfg;
    const val = boxValues[boxKey];
    const lines = countLines(val);

    return (
      <div
        onClick={() => openFullscreenBox(boxKey)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" && e.target === e.currentTarget) {
            openFullscreenBox(boxKey);
          }
        }}
        className={`group rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-4 shadow-xs hover:shadow-md transition-all duration-200 cursor-text flex flex-col ${cfg.ringClass}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2">
            <span
              className={`w-7 h-7 rounded-lg flex items-center justify-center ${cfg.iconBg}`}
            >
              <Icon className="w-4 h-4" />
            </span>
            <div>
              <span className="text-sm font-bold block leading-tight">
                {cfg.title}
              </span>
              <span className="text-[11px] text-slate-400">{cfg.subtitle}</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {extraHeaderContent}
            {lines > 0 && (
              <span
                className={`text-[11px] font-bold px-2 py-0.5 rounded-full animate-pop ${cfg.badgeBg}`}
              >
                {lines}
              </span>
            )}
            {cfg.canScan && <BoxScanButtons boxKey={boxKey} />}
            <span
              title="Tap box to write in full screen"
              className="p-1.5 rounded-lg text-slate-400 group-hover:text-blue-500 group-hover:bg-blue-500/10 transition-colors"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>

        <textarea
          value={val}
          onChange={(e) => boxSetters[boxKey](e.target.value)}
          onClick={(e) => {
            e.stopPropagation();
            openFullscreenBox(boxKey);
          }}
          placeholder={cfg.placeholder}
          className={`w-full ${minHeight} flex-1 p-3 rounded-xl bg-slate-50/80 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 text-sm font-mono placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none cursor-text transition-all duration-200 resize-none`}
        />
      </div>
    );
  }

  const activeFullCfg = expandedBox ? BOX_CONFIG[expandedBox] : null;
  const ActiveFullIcon = activeFullCfg?.Icon;

  // Rendered into document.body via Portal so it always sits above header & bottom nav
  const fullscreenOverlay =
    expandedBox && activeFullCfg
      ? createPortal(
          <div
            style={
              viewportMetrics
                ? {
                    height: `${viewportMetrics.height}px`,
                    top: `${viewportMetrics.top}px`,
                  }
                : undefined
            }
            className={`fixed inset-x-0 top-0 h-[100dvh] z-[100] flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 ${
              isClosingFullscreen
                ? "animate-backdrop-out"
                : "animate-backdrop-in"
            }`}
          >
            <div
              className={`flex-1 flex flex-col max-w-4xl w-full mx-auto h-full min-h-0 ${
                isClosingFullscreen
                  ? "animate-fullscreen-out"
                  : "animate-fullscreen-in"
              }`}
            >
              {/* Fullscreen Top Bar */}
              <div className="px-3.5 sm:px-6 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shrink-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${activeFullCfg.iconBg}`}
                  >
                    {ActiveFullIcon && <ActiveFullIcon className="w-4 h-4" />}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h3 className="text-sm sm:text-lg font-extrabold truncate">
                        {activeFullCfg.title}
                      </h3>
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap shrink-0 ${activeFullCfg.badgeBg}`}
                      >
                        {countLines(boxValues[expandedBox])}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {activeFullCfg.subtitle}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {activeFullCfg.canScan && (
                    <BoxScanButtons boxKey={expandedBox} size="lg" />
                  )}
                  <button
                    type="button"
                    onClick={closeFullscreenBox}
                    className="flex items-center gap-1 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-bold shadow-md shadow-blue-600/25 cursor-pointer transition-all active:scale-95"
                  >
                    <Check className="w-4 h-4" />
                    <span>Done</span>
                  </button>
                </div>
              </div>

              {/* Transfer Shorthand Helper Bar */}
              {expandedBox === "transfers" && (
                <div className="px-3.5 sm:px-6 py-2 bg-sky-50/70 dark:bg-sky-950/30 border-b border-sky-200/60 dark:border-sky-900/50 flex items-center gap-2 overflow-x-auto text-xs shrink-0">
                  <span className="text-slate-500 dark:text-slate-400 font-medium shrink-0">
                    Code:
                  </span>
                  {[
                    { code: "pw", label: "pw (PhonePe→Wallet)" },
                    { code: "wc", label: "wc (Wallet→Cash)" },
                    { code: "cw", label: "cw (Cash→Wallet)" },
                    { code: "wp", label: "wp (Wallet→PhonePe)" },
                  ].map((item) => (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => {
                        boxSetters.transfers((prev) =>
                          prev && !prev.endsWith(" ") && !prev.endsWith("\n")
                            ? `${prev} ${item.code} `
                            : `${prev}${item.code} `
                        );
                        fullscreenTextareaRef.current?.focus();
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
                  ref={fullscreenTextareaRef}
                  value={boxValues[expandedBox]}
                  onChange={(e) => boxSetters[expandedBox](e.target.value)}
                  placeholder={activeFullCfg.placeholder}
                  className="w-full flex-1 min-h-0 p-4 sm:p-5 pb-20 rounded-2xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 text-lg sm:text-2xl leading-relaxed font-mono placeholder:text-slate-400/70 dark:placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/40 resize-none"
                />

                {/* FLOATING QUICK CALCULATOR POPOVER */}
                {calcOpen && (
                  <div className="absolute bottom-20 right-4 sm:right-6 z-20 w-[min(18.5rem,calc(100vw-2rem))] rounded-2xl backdrop-blur-xl bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700 shadow-2xl shadow-slate-950/40 p-3.5 animate-pop">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                        <Calculator className="w-3.5 h-3.5 text-blue-500" />
                        Quick Calculator
                      </span>
                      <button
                        type="button"
                        onClick={() => setCalcOpen(false)}
                        aria-label="Close calculator"
                        className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Display Screen */}
                    <div className="p-2.5 mb-2.5 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-right font-mono">
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate min-h-[16px]">
                        {calcExpr || "0"}
                      </div>
                      <div className="text-xl font-extrabold text-slate-900 dark:text-slate-100 tabular-nums truncate">
                        {calcLiveResult !== null ? `= ${calcLiveResult}` : "—"}
                      </div>
                    </div>

                    {/* Keypad */}
                    <div className="grid grid-cols-4 gap-1.5 text-sm font-bold">
                      {[
                        {
                          label: "C",
                          val: "C",
                          style:
                            "bg-rose-500/15 text-rose-600 dark:text-rose-400",
                        },
                        { label: "(", val: "(", style: "bg-slate-100 dark:bg-slate-800" },
                        { label: ")", val: ")", style: "bg-slate-100 dark:bg-slate-800" },
                        {
                          label: "÷",
                          val: "/",
                          style:
                            "bg-blue-500/15 text-blue-600 dark:text-blue-400",
                        },
                        { label: "7", val: "7" },
                        { label: "8", val: "8" },
                        { label: "9", val: "9" },
                        {
                          label: "×",
                          val: "*",
                          style:
                            "bg-blue-500/15 text-blue-600 dark:text-blue-400",
                        },
                        { label: "4", val: "4" },
                        { label: "5", val: "5" },
                        { label: "6", val: "6" },
                        {
                          label: "−",
                          val: "-",
                          style:
                            "bg-blue-500/15 text-blue-600 dark:text-blue-400",
                        },
                        { label: "1", val: "1" },
                        { label: "2", val: "2" },
                        { label: "3", val: "3" },
                        {
                          label: "+",
                          val: "+",
                          style:
                            "bg-blue-500/15 text-blue-600 dark:text-blue-400",
                        },
                        { label: "0", val: "0" },
                        { label: ".", val: "." },
                        { label: "BACK", val: "BACK", isBackspace: true },
                        { label: "=", val: "=", style: "bg-blue-600 text-white" },
                      ].map((btn) => (
                        <button
                          key={btn.label}
                          type="button"
                          onClick={() => handleCalcPress(btn.val)}
                          className={`h-10 rounded-xl flex items-center justify-center cursor-pointer transition-transform active:scale-90 ${
                            btn.style ||
                            "bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-200/70 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100"
                          }`}
                        >
                          {btn.isBackspace ? (
                            <Delete className="w-4 h-4" />
                          ) : (
                            btn.label
                          )}
                        </button>
                      ))}
                    </div>

                    {/* Insert Result Button */}
                    <button
                      type="button"
                      disabled={!calcLiveResult && !calcExpr.trim()}
                      onClick={insertCalcResultIntoBox}
                      className="mt-2.5 w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95"
                    >
                      <CornerDownLeft className="w-3.5 h-3.5" />
                      Insert {calcLiveResult ? calcLiveResult : "Number"} into
                      Box
                    </button>
                  </div>
                )}

                {/* FLOATING CALCULATOR ICON (Always visible above keyboard) */}
                <button
                  type="button"
                  onClick={toggleCalculator}
                  title="Quick Calculator"
                  aria-label="Quick Calculator"
                  className={`absolute bottom-6 right-6 sm:bottom-8 sm:right-8 z-20 w-14 h-14 rounded-2xl flex items-center justify-center shadow-xl cursor-pointer transition-all duration-200 hover:scale-105 active:scale-95 ${
                    calcOpen
                      ? "bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-900"
                      : "bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-blue-600/40"
                  }`}
                >
                  {calcOpen ? (
                    <X className="w-6 h-6" />
                  ) : (
                    <Calculator className="w-6 h-6" />
                  )}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <div className="flex flex-col gap-6">
      <input
        ref={uploadInputRef}
        type="file"
        accept="image/*"
        onChange={handleFilePicked}
        className="hidden"
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFilePicked}
        className="hidden"
      />

      <form onSubmit={handleAnalyze} className="flex flex-col gap-5">
        {/* Top Action Header Card */}
        <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 text-white flex items-center justify-center shadow-md shadow-blue-600/25 shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold tracking-tight">
                  AI Smart Quick Entry
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Tap any box to write in full screen, scan receipts, paste
                  (Ctrl+V), or share bills directly.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={Boolean(scanningBox)}
                onClick={() => triggerPicker("auto", false)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white shadow-sm shadow-blue-600/25 cursor-pointer transition-all active:scale-95"
              >
                {scanningBox === "auto" ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <ScanLine className="w-3.5 h-3.5" />
                )}
                {scanningBox === "auto" ? "Scanning..." : "Smart Scan Bill"}
              </button>

              <button
                type="button"
                onClick={fillDemo}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer transition-all active:scale-95"
              >
                <Wand2 className="w-3.5 h-3.5 text-violet-500" />
                Fill Demo
              </button>

              <label className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <Calendar className="w-4 h-4 text-slate-500" />
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="bg-transparent text-xs sm:text-sm font-semibold focus:outline-none"
                  required
                />
              </label>
            </div>
          </div>

          {/* Bill Itemization Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
            <label className="inline-flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={splitItems}
                onChange={(e) => setSplitItems(e.target.checked)}
                className="rounded accent-blue-600 w-3.5 h-3.5 cursor-pointer"
              />
              <span>
                Extract every product with pack size, qty &amp; extra
                handling/delivery charges
              </span>
            </label>
            <span className="text-[11px] text-slate-400">
              Unchecked = 1 total line per bill
            </span>
          </div>
        </div>

        {/* Scanned Receipt Confirmation Banner */}
        {scanBanner && (
          <div className="rounded-2xl bg-blue-50/90 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/70 p-3.5 flex items-center justify-between gap-3 animate-pop">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={scanBanner.previewUrl}
                alt="Scanned receipt thumbnail"
                className="w-12 h-12 rounded-xl object-cover border border-blue-200 dark:border-blue-700 shrink-0"
              />
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-bold text-blue-900 dark:text-blue-200 truncate">
                  Added {scanBanner.count} line(s) to {scanBanner.boxLabel}
                </p>
                <p className="text-xs text-blue-700/80 dark:text-blue-300/80 truncate">
                  {scanBanner.summary}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setScanBanner(null)}
              aria-label="Dismiss banner"
              className="p-1.5 rounded-lg text-blue-500 hover:bg-blue-100 dark:hover:bg-blue-900 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Section 1: 2 Expense Boxes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {renderEntryCard("expensePhonePe")}
          {renderEntryCard("expenseWallet")}
        </div>

        {/* Section 2: 2 Income Boxes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {renderEntryCard("incomePhonePe")}
          {renderEntryCard("incomeWallet")}
        </div>

        {/* Section 3: 1 Transfer Box */}
        {renderEntryCard(
          "transfers",
          <div
            className="hidden sm:flex items-center gap-1 text-[11px] font-semibold"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="px-2 py-0.5 rounded-md bg-violet-100 dark:bg-violet-950 text-violet-700 dark:text-violet-300">
              p = PhonePe
            </span>
            <span className="px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300">
              w = Wallet
            </span>
            <span className="px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
              c = Cash
            </span>
          </div>,
          "min-h-[95px]"
        )}

        {/* Submit Bar & Status Alerts */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="submit"
            disabled={analyzing || Boolean(scanningBox) || totalLines === 0}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 hover:brightness-110 disabled:opacity-50 disabled:hover:brightness-100 text-white font-semibold text-sm shadow-lg shadow-blue-600/25 cursor-pointer transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
          >
            {analyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Analyzing {totalLines} line(s)...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Analyze with Gemini AI {totalLines > 0 ? `(${totalLines})` : ""}
              </>
            )}
          </button>

          {errorMsg && (
            <div className="flex items-center gap-2 text-sm font-medium text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 px-4 py-2 rounded-xl animate-pop">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="flex items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900 px-4 py-2 rounded-xl animate-pop">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}
        </div>
      </form>

      {fullscreenOverlay}

      {/* AI Parsed Preview & Confirm Section */}
      {previewRows.length > 0 && (
        <section className="rounded-2xl bg-white dark:bg-slate-900 border-2 border-blue-500/60 p-5 shadow-xl shadow-blue-600/10 animate-fade-up">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-base font-bold flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-blue-500" />
                Review AI Entries ({previewRows.length})
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Tweak any field if needed, then save everything in one tap.
              </p>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setPreviewRows([])}
                className="flex-1 sm:flex-none px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
              >
                Discard
              </button>
              <button
                type="button"
                onClick={handleSaveAll}
                disabled={saving}
                className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold shadow-md shadow-emerald-600/25 cursor-pointer transition-all active:scale-95"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Saving...
                  </>
                ) : (
                  `Confirm & Save (${previewRows.length})`
                )}
              </button>
            </div>
          </div>

          {/* Mobile Editable Cards */}
          <div className="md:hidden flex flex-col gap-3">
            {previewRows.map((row, i) => (
              <div
                key={i}
                className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex flex-col gap-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
                    {row.transaction_type}
                  </span>
                  <button
                    type="button"
                    onClick={() => removePreviewRow(i)}
                    className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-100 dark:hover:bg-rose-950"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={row.transaction_name}
                    onChange={(e) =>
                      updatePreviewRow(i, "transaction_name", e.target.value)
                    }
                    placeholder="Name"
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold"
                  />
                  <input
                    type="number"
                    step="0.01"
                    value={row.amount}
                    onChange={(e) => updatePreviewRow(i, "amount", e.target.value)}
                    placeholder="Amount"
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-bold text-right tabular-nums"
                  />
                  <input
                    type="text"
                    value={row.category}
                    onChange={(e) =>
                      updatePreviewRow(i, "category", e.target.value)
                    }
                    placeholder="Category"
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                  />
                  <input
                    type="date"
                    value={row.date}
                    onChange={(e) => updatePreviewRow(i, "date", e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                  />
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <input
                    type="text"
                    value={row.from_account}
                    onChange={(e) =>
                      updatePreviewRow(i, "from_account", e.target.value)
                    }
                    placeholder="From"
                    className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={row.to_account}
                    onChange={(e) =>
                      updatePreviewRow(i, "to_account", e.target.value)
                    }
                    placeholder="To"
                    className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                </div>

                <input
                  type="text"
                  value={row.transaction_description}
                  onChange={(e) =>
                    updatePreviewRow(i, "transaction_description", e.target.value)
                  }
                  placeholder="Description"
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-600 dark:text-slate-300"
                />
              </div>
            ))}
          </div>

          {/* Desktop Editable Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-xs border-collapse min-w-[850px]">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-950 text-slate-500 uppercase text-left">
                  <th className="p-2.5 border-b border-slate-200 dark:border-slate-800">Date</th>
                  <th className="p-2.5 border-b border-slate-200 dark:border-slate-800">Type</th>
                  <th className="p-2.5 border-b border-slate-200 dark:border-slate-800">Amount</th>
                  <th className="p-2.5 border-b border-slate-200 dark:border-slate-800">Category</th>
                  <th className="p-2.5 border-b border-slate-200 dark:border-slate-800">Name</th>
                  <th className="p-2.5 border-b border-slate-200 dark:border-slate-800">From</th>
                  <th className="p-2.5 border-b border-slate-200 dark:border-slate-800">To</th>
                  <th className="p-2.5 border-b border-slate-200 dark:border-slate-800">Description</th>
                  <th className="p-2.5 border-b border-slate-200 dark:border-slate-800"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {previewRows.map((row, i) => (
                  <tr
                    key={i}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="p-1.5">
                      <input
                        type="date"
                        value={row.date}
                        onChange={(e) => updatePreviewRow(i, "date", e.target.value)}
                        className="px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent"
                      />
                    </td>
                    <td className="p-1.5 capitalize font-bold text-blue-600 dark:text-blue-400">
                      {row.transaction_type}
                    </td>
                    <td className="p-1.5">
                      <input
                        type="number"
                        step="0.01"
                        value={row.amount}
                        onChange={(e) => updatePreviewRow(i, "amount", e.target.value)}
                        className="w-20 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent font-semibold tabular-nums"
                      />
                    </td>
                    <td className="p-1.5">
                      <input
                        type="text"
                        value={row.category}
                        onChange={(e) => updatePreviewRow(i, "category", e.target.value)}
                        className="w-28 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent"
                      />
                    </td>
                    <td className="p-1.5">
                      <input
                        type="text"
                        value={row.transaction_name}
                        onChange={(e) =>
                          updatePreviewRow(i, "transaction_name", e.target.value)
                        }
                        className="w-32 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent font-semibold"
                      />
                    </td>
                    <td className="p-1.5">
                      <input
                        type="text"
                        value={row.from_account}
                        onChange={(e) =>
                          updatePreviewRow(i, "from_account", e.target.value)
                        }
                        className="w-20 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent"
                      />
                    </td>
                    <td className="p-1.5">
                      <input
                        type="text"
                        value={row.to_account}
                        onChange={(e) =>
                          updatePreviewRow(i, "to_account", e.target.value)
                        }
                        className="w-20 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent"
                      />
                    </td>
                    <td className="p-1.5">
                      <input
                        type="text"
                        value={row.transaction_description}
                        onChange={(e) =>
                          updatePreviewRow(
                            i,
                            "transaction_description",
                            e.target.value
                          )
                        }
                        className="w-52 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent"
                      />
                    </td>
                    <td className="p-1.5 text-right">
                      <button
                        type="button"
                        onClick={() => removePreviewRow(i)}
                        title="Remove row"
                        className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950 cursor-pointer transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}