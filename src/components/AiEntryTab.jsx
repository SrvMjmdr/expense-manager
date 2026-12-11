import { useEffect, useRef, useState } from "react";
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
} from "lucide-react";
import { db } from "../supabaseClient";
import { compressImageFile } from "../utils/imageUtils";

const SHARE_CACHE = "expense-ai-share-cache";
const SHARED_IMAGE_KEY = "/shared-receipt-image";

const BOX_LABELS = {
  expensePhonePe: "PhonePe Expense",
  expenseWallet: "Wallet Expense",
  incomePhonePe: "PhonePe Income",
  incomeWallet: "Wallet Income",
  transfers: "Account Transfer",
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

export default function AiEntryTab({ onSaved }) {
  const [date, setDate] = useState(getTodayDate());
  const [expensePhonePe, setExpensePhonePe] = useState("");
  const [expenseWallet, setExpenseWallet] = useState("");
  const [incomePhonePe, setIncomePhonePe] = useState("");
  const [incomeWallet, setIncomeWallet] = useState("");
  const [transfers, setTransfers] = useState("");

  const [splitItems, setSplitItems] = useState(true);
  const [scanningBox, setScanningBox] = useState(null); // "auto" | boxKey | null
  const [scanBanner, setScanBanner] = useState(null); // { previewUrl, summary, boxLabel, count }

  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [previewRows, setPreviewRows] = useState([]);

  // Hidden file inputs for Camera & Gallery upload
  const uploadInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const activeTargetRef = useRef("auto");
  const scanReceiptRef = useRef(null);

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

  // Append newly scanned lines into the chosen textarea
  function appendLinesToBox(boxKey, lines) {
    const setter = boxSetters[boxKey] || setExpensePhonePe;
    const block = lines.join("\n");
    setter((prev) => (prev.trim() ? `${prev.trimEnd()}\n${block}` : block));
  }

  // Core image scan handler (used by Camera, Upload, Ctrl+V Paste, and Android Share)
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

        // If all boxes were empty before this scan and bill had a clear date, set it
        if (totalLines === 0 && /^\d{4}-\d{2}-\d{2}$/.test(data.detectedDate)) {
          setDate(data.detectedDate);
        }

        setScanBanner({
          previewUrl,
          summary: data.summary,
          boxLabel: BOX_LABELS[chosenBox] || chosenBox,
          count: data.lines.length,
        });
      }
    } catch (err) {
      setErrorMsg(err.message || "Failed to scan receipt.");
    } finally {
      setScanningBox(null);
    }
  }

  // Keep latest scanReceiptFile accessible to window paste & share listeners
  scanReceiptRef.current = scanReceiptFile;

  // Trigger hidden file input for a specific box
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

    // Clean the URL immediately so refreshing doesn't re-trigger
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

  // PC Convenience: Paste screenshot anywhere on the tab with Ctrl+V
  useEffect(() => {
    function handlePaste(e) {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith("image/")) {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            scanReceiptRef.current?.(file, "auto");
            break;
          }
        }
      }
    }
    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, []);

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

  const textareaBase =
    "w-full min-h-[110px] p-3 rounded-xl bg-slate-50/80 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 text-sm font-mono placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:bg-white dark:focus:bg-slate-950 transition-all duration-200 resize-y";

  function BoxScanButtons({ boxKey }) {
    const isBusy = scanningBox === boxKey;
    return (
      <div className="flex items-center gap-1">
        <button
          type="button"
          disabled={Boolean(scanningBox)}
          onClick={() => triggerPicker(boxKey, true)}
          title="Scan bill with camera"
          className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-blue-500/15 hover:text-blue-600 dark:hover:text-blue-400 text-slate-500 dark:text-slate-400 disabled:opacity-50 cursor-pointer transition-colors"
        >
          {isBusy ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-500" />
          ) : (
            <Camera className="w-3.5 h-3.5" />
          )}
        </button>
        <button
          type="button"
          disabled={Boolean(scanningBox)}
          onClick={() => triggerPicker(boxKey, false)}
          title="Upload bill or screenshot"
          className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-blue-500/15 hover:text-blue-600 dark:hover:text-blue-400 text-slate-500 dark:text-slate-400 disabled:opacity-50 cursor-pointer transition-colors"
        >
          <Upload className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Hidden File Inputs shared across all boxes */}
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
                  Type notes, scan receipts, paste screenshots (Ctrl+V), or share
                  from PhonePe / Blinkit / Zepto / Flipkart.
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

        {/* Section 1: 2 Expense Boxes (with Camera + Upload icons) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-4 shadow-xs hover:shadow-md focus-within:border-rose-400 dark:focus-within:border-rose-500/70 focus-within:ring-4 focus-within:ring-rose-500/10 transition-all duration-200">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                  <Smartphone className="w-4 h-4" />
                </span>
                <div>
                  <span className="text-sm font-bold block leading-tight">
                    PhonePe Expense
                  </span>
                  <span className="text-[11px] text-slate-400">
                    amount + short detail
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {countLines(expensePhonePe) > 0 && (
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 animate-pop">
                    {countLines(expensePhonePe)}
                  </span>
                )}
                <BoxScanButtons boxKey="expensePhonePe" />
              </div>
            </div>
            <textarea
              value={expensePhonePe}
              onChange={(e) => setExpensePhonePe(e.target.value)}
              placeholder={"500 mobile recharge\n150 sensodyne"}
              className={textareaBase}
            />
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-4 shadow-xs hover:shadow-md focus-within:border-rose-400 dark:focus-within:border-rose-500/70 focus-within:ring-4 focus-within:ring-rose-500/10 transition-all duration-200">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                  <Wallet className="w-4 h-4" />
                </span>
                <div>
                  <span className="text-sm font-bold block leading-tight">
                    Wallet Expense
                  </span>
                  <span className="text-[11px] text-slate-400">
                    amount + short detail
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {countLines(expenseWallet) > 0 && (
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 animate-pop">
                    {countLines(expenseWallet)}
                  </span>
                )}
                <BoxScanButtons boxKey="expenseWallet" />
              </div>
            </div>
            <textarea
              value={expenseWallet}
              onChange={(e) => setExpenseWallet(e.target.value)}
              placeholder={"30 rail\n80 maggie"}
              className={textareaBase}
            />
          </div>
        </div>

        {/* Section 2: 2 Income Boxes (with Camera + Upload icons) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-4 shadow-xs hover:shadow-md focus-within:border-emerald-400 dark:focus-within:border-emerald-500/70 focus-within:ring-4 focus-within:ring-emerald-500/10 transition-all duration-200">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <Smartphone className="w-4 h-4" />
                </span>
                <div>
                  <span className="text-sm font-bold block leading-tight">
                    PhonePe Income
                  </span>
                  <span className="text-[11px] text-slate-400">
                    amount + source/note
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {countLines(incomePhonePe) > 0 && (
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 animate-pop">
                    {countLines(incomePhonePe)}
                  </span>
                )}
                <BoxScanButtons boxKey="incomePhonePe" />
              </div>
            </div>
            <textarea
              value={incomePhonePe}
              onChange={(e) => setIncomePhonePe(e.target.value)}
              placeholder={"5000 allowance to pay rent\n1500 freelance payment"}
              className={textareaBase}
            />
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-4 shadow-xs hover:shadow-md focus-within:border-emerald-400 dark:focus-within:border-emerald-500/70 focus-within:ring-4 focus-within:ring-emerald-500/10 transition-all duration-200">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <Wallet className="w-4 h-4" />
                </span>
                <div>
                  <span className="text-sm font-bold block leading-tight">
                    Wallet Income
                  </span>
                  <span className="text-[11px] text-slate-400">
                    amount + source/note
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {countLines(incomeWallet) > 0 && (
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 animate-pop">
                    {countLines(incomeWallet)}
                  </span>
                )}
                <BoxScanButtons boxKey="incomeWallet" />
              </div>
            </div>
            <textarea
              value={incomeWallet}
              onChange={(e) => setIncomeWallet(e.target.value)}
              placeholder={"300 allowance to buy groceries\n800 bonus"}
              className={textareaBase}
            />
          </div>
        </div>

        {/* Section 3: 1 Transfer Box */}
        <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-4 shadow-xs hover:shadow-md focus-within:border-sky-400 dark:focus-within:border-sky-500/70 focus-within:ring-4 focus-within:ring-sky-500/10 transition-all duration-200">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                <ArrowRightLeft className="w-4 h-4" />
              </span>
              <div>
                <span className="text-sm font-bold block leading-tight">
                  Account Transfer
                </span>
                <span className="text-[11px] text-slate-400">
                  amount + 2-letter code + reason
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
              <span className="px-2 py-0.5 rounded-md bg-violet-100 dark:bg-violet-950 text-violet-700 dark:text-violet-300">
                p = PhonePe
              </span>
              <span className="px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300">
                w = Wallet
              </span>
              <span className="px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                c = Cash
              </span>
              {countLines(transfers) > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300 animate-pop">
                  {countLines(transfers)}
                </span>
              )}
            </div>
          </div>

          <textarea
            value={transfers}
            onChange={(e) => setTransfers(e.target.value)}
            placeholder={"8000 pw travel kolkata\n300 wc shopping"}
            className={`${textareaBase} min-h-[90px]`}
          />
        </div>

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
                onClick={() => setPreviewRows([])}
                className="flex-1 sm:flex-none px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
              >
                Discard
              </button>
              <button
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