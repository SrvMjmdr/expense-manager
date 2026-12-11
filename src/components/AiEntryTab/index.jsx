import { useEffect, useRef, useState } from "react";
import {
  Sparkles,
  Calendar,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Wand2,
  ScanLine,
  X,
  RotateCw,
} from "lucide-react";
import { db } from "../../supabaseClient";
import { compressImageFile } from "../../utils/imageUtils";
import {
  BOX_KEYS,
  BOX_CONFIG,
  EMPTY_UNDO_STACKS,
  getTodayDate,
  countLines,
} from "./constants";
import EntryBoxCard from "./EntryBoxCard";
import FullscreenBoxEditor from "./FullscreenBoxEditor";
import ScanResultModal from "./ScanResultModal";
import AiReviewSection from "./AiReviewSection";

export default function AiEntryTab({
  onSaved,
  pendingSharedFile = null,
  onSharedFileHandled,
  shareError = "",
  onClearShareError,
}) {
  const [date, setDate] = useState(getTodayDate());
  const [boxes, setBoxes] = useState({
    expensePhonePe: "",
    expenseWallet: "",
    incomePhonePe: "",
    incomeWallet: "",
    transfers: "",
  });

  // Per-box Undo history
  const [undoStacks, setUndoStacks] = useState(EMPTY_UNDO_STACKS);
  const lastTypingSnapRef = useRef({});

  // Overlay states (Fullscreen Editor, Calculator, Scan Box-Picker Modal)
  const [expandedBox, setExpandedBox] = useState(null);
  const [isClosingFullscreen, setIsClosingFullscreen] = useState(false);
  const [calcOpen, setCalcOpen] = useState(false);
  const [scanModal, setScanModal] = useState(null);

  // Refs for popstate & paste handlers
  const expandedBoxRef = useRef(null);
  const calcOpenRef = useRef(false);
  const scanModalOpenRef = useRef(false);
  expandedBoxRef.current = expandedBox;
  calcOpenRef.current = calcOpen;
  scanModalOpenRef.current = Boolean(scanModal);

  // Scan & AI Analyze states
  const [splitItems, setSplitItems] = useState(true);
  const [scanningBox, setScanningBox] = useState(null);
  const [scanBanner, setScanBanner] = useState(null);
  const [lastScanPayload, setLastScanPayload] = useState(null);

  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [lastFailedAction, setLastFailedAction] = useState(null);
  const [successMsg, setSuccessMsg] = useState("");
  const [previewRows, setPreviewRows] = useState([]);

  const uploadInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const activeTargetRef = useRef("auto");
  const startModalScanRef = useRef(null);
  const scanDirectRef = useRef(null);

  const totalLines = BOX_KEYS.reduce(
    (sum, key) => sum + countLines(boxes[key]),
    0
  );

  // Forward share errors from App.jsx
  useEffect(() => {
    if (shareError) {
      setErrorMsg(shareError);
      onClearShareError?.();
    }
  }, [shareError]);

  function setBoxValue(boxKey, nextVal) {
    setBoxes((prev) => ({ ...prev, [boxKey]: nextVal }));
  }

  function pushUndoSnapshot(boxKey, valueToSave) {
    setUndoStacks((prev) => {
      const stack = prev[boxKey] || [];
      if (stack.length > 0 && stack[stack.length - 1] === valueToSave) {
        return prev;
      }
      return { ...prev, [boxKey]: [...stack.slice(-29), valueToSave] };
    });
  }

  function handleBoxTextChange(boxKey, nextVal) {
    const currentVal = boxes[boxKey];
    const now = Date.now();
    const lastSnap = lastTypingSnapRef.current[boxKey] || 0;
    const isMajorBreak =
      nextVal.endsWith("\n") ||
      Math.abs(nextVal.length - currentVal.length) > 1 ||
      now - lastSnap > 700;

    if (isMajorBreak) {
      pushUndoSnapshot(boxKey, currentVal);
      lastTypingSnapRef.current[boxKey] = now;
    }
    setBoxValue(boxKey, nextVal);
  }

  function handleUndoBox(boxKey) {
    const stack = undoStacks[boxKey] || [];
    if (stack.length === 0) return;
    const prevVal = stack[stack.length - 1];
    setUndoStacks((prev) => ({ ...prev, [boxKey]: prev[boxKey].slice(0, -1) }));
    lastTypingSnapRef.current[boxKey] = 0;
    setBoxValue(boxKey, prevVal);
  }

  function handleClearBox(boxKey) {
    if (!boxes[boxKey]) return;
    pushUndoSnapshot(boxKey, boxes[boxKey]);
    lastTypingSnapRef.current[boxKey] = 0;
    setBoxValue(boxKey, "");
  }

  function handleInsertTransferCode(code) {
    const current = boxes.transfers;
    pushUndoSnapshot("transfers", current);
    const next =
      current && !current.endsWith(" ") && !current.endsWith("\n")
        ? `${current} ${code} `
        : `${current}${code} `;
    setBoxValue("transfers", next);
  }

  // Overlay transitions + Android Back Gesture history stack
  function triggerCloseFullscreenVisual() {
    setCalcOpen(false);
    setIsClosingFullscreen(true);
    setTimeout(() => {
      setExpandedBox(null);
      setIsClosingFullscreen(false);
    }, 190);
  }

  function openFullscreenBox(boxKey) {
    if (expandedBox === boxKey && !isClosingFullscreen) return;
    setIsClosingFullscreen(false);
    setCalcOpen(false);
    window.history.pushState({ view: "box", box: boxKey }, "");
    setExpandedBox(boxKey);
  }

  function closeFullscreenBox() {
    if (!expandedBox || isClosingFullscreen) return;
    if (window.history.state?.view === "box") {
      window.history.back();
      return;
    }
    triggerCloseFullscreenVisual();
  }

  function openCalculator() {
    window.history.pushState({ view: "calc", box: expandedBox }, "");
    setCalcOpen(true);
  }

  function closeCalculator() {
    if (window.history.state?.view === "calc") {
      window.history.back();
      return;
    }
    setCalcOpen(false);
  }

  function closeScanModal() {
    if (!scanModal) return;
    if (window.history.state?.view === "scanModal") {
      window.history.back();
      return;
    }
    setScanModal(null);
  }

  useEffect(() => {
    function handlePopState(e) {
      const state = e.state;
      if (calcOpenRef.current && state?.view !== "calc") {
        setCalcOpen(false);
        return;
      }
      if (scanModalOpenRef.current && state?.view !== "scanModal") {
        setScanModal(null);
        return;
      }
      if (
        expandedBoxRef.current &&
        state?.view !== "box" &&
        state?.view !== "calc"
      ) {
        triggerCloseFullscreenVisual();
      }
    }

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  function handleInsertCalcValue(val) {
    if (!val || !expandedBox) return;
    const currentVal = boxes[expandedBox] || "";
    pushUndoSnapshot(expandedBox, currentVal);

    const next = !currentVal.trim()
      ? `${val} `
      : currentVal.endsWith("\n") || currentVal.endsWith(" ")
      ? `${currentVal}${val} `
      : `${currentVal}\n${val} `;

    setBoxValue(expandedBox, next);
    closeCalculator();
  }

  function appendLinesToBox(boxKey, lines, stripPreviousBlock = "") {
    const currentVal = boxes[boxKey] || "";
    pushUndoSnapshot(boxKey, currentVal);

    let baseText = currentVal;
    if (stripPreviousBlock && baseText.endsWith(stripPreviousBlock)) {
      baseText = baseText
        .slice(0, baseText.length - stripPreviousBlock.length)
        .trimEnd();
    }

    const block = lines.join("\n");
    setBoxValue(boxKey, baseText.trim() ? `${baseText.trimEnd()}\n${block}` : block);
    return block;
  }

  // Modal Scan (Android Share / Smart Scan Bill / Ctrl+V)
  async function executeModalScan({ base64, mimeType, previewUrl, useSplit }) {
    setScanModal((prev) => ({
      ...(prev || {}),
      loading: true,
      previewUrl,
      base64,
      mimeType,
      error: "",
    }));

    try {
      const res = await fetch("/api/scan-receipt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: base64,
          mimeType,
          targetBox: "auto",
          splitItems: useSplit,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Receipt scanning failed.");

      const lines = (data.lines || []).filter(Boolean);
      const suggested = BOX_KEYS.includes(data.targetBox)
        ? data.targetBox
        : "expensePhonePe";

      setScanModal({
        loading: false,
        previewUrl,
        base64,
        mimeType,
        text: lines.join("\n"),
        selectedBox: suggested,
        suggestedBox: suggested,
        detectedDate: data.detectedDate || "",
        summary: data.summary || "Receipt scanned.",
        error:
          lines.length === 0
            ? data.summary || "No transaction lines detected in this image."
            : "",
      });
    } catch (err) {
      setScanModal((prev) => ({
        ...(prev || {}),
        loading: false,
        previewUrl,
        base64,
        mimeType,
        text: prev?.text || "",
        selectedBox: prev?.selectedBox || "expensePhonePe",
        suggestedBox: prev?.suggestedBox || "expensePhonePe",
        detectedDate: prev?.detectedDate || "",
        summary: "",
        error: err.message || "Failed to scan receipt with Gemini AI.",
      }));
    }
  }

  async function startModalScan(file) {
    if (!file) return;
    setErrorMsg("");
    setSuccessMsg("");

    if (!scanModalOpenRef.current) {
      window.history.pushState({ view: "scanModal" }, "");
    }

    setScanModal({
      loading: true,
      previewUrl: "",
      base64: "",
      mimeType: "image/jpeg",
      text: "",
      selectedBox: "expensePhonePe",
      suggestedBox: "expensePhonePe",
      detectedDate: "",
      summary: "Compressing image & scanning with Gemini AI...",
      error: "",
    });

    try {
      const compressed = await compressImageFile(file);
      await executeModalScan({ ...compressed, useSplit: splitItems });
    } catch (err) {
      setScanModal((prev) => ({
        ...(prev || {}),
        loading: false,
        error:
          err.message ||
          "Could not decode this image. Please try another screenshot.",
      }));
    }
  }

  function confirmAddFromScanModal() {
    if (!scanModal) return;
    const lines = scanModal.text
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;

    const chosenBox = scanModal.selectedBox || "expensePhonePe";
    const addedBlock = appendLinesToBox(chosenBox, lines);

    if (
      totalLines === 0 &&
      /^\d{4}-\d{2}-\d{2}$/.test(scanModal.detectedDate || "")
    ) {
      setDate(scanModal.detectedDate);
    }

    setLastScanPayload({
      base64: scanModal.base64,
      mimeType: scanModal.mimeType,
      previewUrl: scanModal.previewUrl,
      requestedTargetBox: chosenBox,
      appliedBoxKey: chosenBox,
      addedBlock,
    });

    setScanBanner({
      previewUrl: scanModal.previewUrl,
      summary: scanModal.summary || "Receipt lines added.",
      boxLabel: BOX_CONFIG[chosenBox]?.title || chosenBox,
      count: lines.length,
    });

    closeScanModal();
  }

  // Direct Box Scan (Camera/Upload icon on a specific box)
  async function runDirectBoxScan({
    base64,
    mimeType,
    previewUrl,
    targetBox,
    isRedo = false,
  }) {
    setErrorMsg("");
    setLastFailedAction(null);
    setSuccessMsg("");
    setScanningBox(targetBox);

    const prevPayload = lastScanPayload;
    setLastScanPayload({
      base64,
      mimeType,
      previewUrl,
      requestedTargetBox: targetBox,
      appliedBoxKey: isRedo ? prevPayload?.appliedBoxKey : null,
      addedBlock: isRedo ? prevPayload?.addedBlock : "",
    });

    try {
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
      if (!res.ok) throw new Error(data.error || "Receipt scanning failed.");

      if (!data.lines || data.lines.length === 0) {
        setLastFailedAction("scan");
        setErrorMsg(
          data.summary || "Could not detect any transaction in that image."
        );
      } else {
        const chosenBox = data.targetBox || targetBox;
        const stripBlock =
          isRedo &&
          prevPayload?.addedBlock &&
          prevPayload?.appliedBoxKey === chosenBox
            ? prevPayload.addedBlock
            : "";

        const addedBlock = appendLinesToBox(chosenBox, data.lines, stripBlock);

        if (totalLines === 0 && /^\d{4}-\d{2}-\d{2}$/.test(data.detectedDate)) {
          setDate(data.detectedDate);
        }

        setLastScanPayload({
          base64,
          mimeType,
          previewUrl,
          requestedTargetBox: targetBox,
          appliedBoxKey: chosenBox,
          addedBlock,
        });

        setScanBanner({
          previewUrl,
          summary: data.summary,
          boxLabel: BOX_CONFIG[chosenBox]?.title || chosenBox,
          count: data.lines.length,
        });
      }
    } catch (err) {
      setLastFailedAction("scan");
      setErrorMsg(err.message || "Failed to scan receipt.");
    } finally {
      setScanningBox(null);
    }
  }

  async function scanDirectIntoBox(file, targetBox) {
    if (!file) return;
    setScanningBox(targetBox);
    try {
      const compressed = await compressImageFile(file);
      await runDirectBoxScan({ ...compressed, targetBox, isRedo: false });
    } catch (err) {
      setErrorMsg(err.message || "Could not process image.");
      setScanningBox(null);
    }
  }

  async function handleRedoScan() {
    if (!lastScanPayload || scanningBox) return;
    await runDirectBoxScan({
      base64: lastScanPayload.base64,
      mimeType: lastScanPayload.mimeType,
      previewUrl: lastScanPayload.previewUrl,
      targetBox:
        lastScanPayload.appliedBoxKey ||
        lastScanPayload.requestedTargetBox ||
        "expensePhonePe",
      isRedo: true,
    });
  }

  startModalScanRef.current = startModalScan;
  scanDirectRef.current = scanDirectIntoBox;

  // Handle Android Shared Screenshot from App.jsx
  useEffect(() => {
    if (!pendingSharedFile?.file) return;
    const { file } = pendingSharedFile;
    onSharedFileHandled?.();
    startModalScanRef.current?.(file);
  }, [pendingSharedFile]);

  // Handle PC Ctrl+V Screenshot Paste
  useEffect(() => {
    function handlePaste(e) {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith("image/")) {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            if (expandedBoxRef.current) {
              scanDirectRef.current?.(file, expandedBoxRef.current);
            } else {
              startModalScanRef.current?.(file);
            }
            break;
          }
        }
      }
    }
    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, []);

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
    if (!file) return;
    if (activeTargetRef.current === "auto") {
      startModalScan(file);
    } else {
      scanDirectIntoBox(file, activeTargetRef.current);
    }
  }

  function fillDemo() {
    for (const key of BOX_KEYS) {
      pushUndoSnapshot(key, boxes[key]);
    }
    setBoxes({
      expensePhonePe: "500 mobile recharge\n150 sensodyne",
      expenseWallet: "30 rail\n80 maggie",
      incomePhonePe: "1500 freelance payment",
      incomeWallet: "300 allowance to buy groceries",
      transfers: "8000 pw travel kolkata\n300 wc shopping",
    });
    setErrorMsg("");
    setLastFailedAction(null);
  }

  // Gemini Parse & Supabase Save
  async function runAnalyze() {
    setErrorMsg("");
    setLastFailedAction(null);
    setSuccessMsg("");
    setAnalyzing(true);

    try {
      const res = await fetch("/api/parse-transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date, ...boxes }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "AI parsing failed.");

      if (!data.transactions || data.transactions.length === 0) {
        setLastFailedAction("analyze");
        setErrorMsg("Gemini did not find any valid transactions to add.");
      } else {
        setPreviewRows(data.transactions);
      }
    } catch (err) {
      setLastFailedAction("analyze");
      setErrorMsg(err.message);
    } finally {
      setAnalyzing(false);
    }
  }

  function handleUpdatePreviewRow(index, field, value) {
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
      setLastScanPayload(null);
      setUndoStacks(EMPTY_UNDO_STACKS);
      setBoxes({
        expensePhonePe: "",
        expenseWallet: "",
        incomePhonePe: "",
        incomeWallet: "",
        transfers: "",
      });
      setSuccessMsg(`Saved ${count} transaction(s) to Supabase!`);
      await onSaved();
      setTimeout(() => setSuccessMsg(""), 4000);
    }
    setSaving(false);
  }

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

      <form
        onSubmit={(e) => {
          e.preventDefault();
          runAnalyze();
        }}
        className="flex flex-col gap-5"
      >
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
                disabled={Boolean(scanningBox) || Boolean(scanModal?.loading)}
                onClick={() => triggerPicker("auto", false)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white shadow-sm shadow-blue-600/25 cursor-pointer transition-all active:scale-95"
              >
                <ScanLine className="w-3.5 h-3.5" />
                <span>Smart Scan Bill</span>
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

        {/* Scanned Receipt Banner */}
        {scanBanner && (
          <div className="rounded-2xl bg-blue-50/90 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/70 p-3.5 flex flex-wrap items-center justify-between gap-3 animate-pop">
            <div className="flex items-center gap-3 min-w-0 flex-1">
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

            <div className="flex items-center gap-1.5 shrink-0">
              {lastScanPayload && (
                <button
                  type="button"
                  disabled={Boolean(scanningBox)}
                  onClick={handleRedoScan}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-xs font-semibold cursor-pointer transition-all active:scale-95"
                >
                  <RotateCw
                    className={`w-3.5 h-3.5 ${
                      scanningBox ? "animate-spin" : ""
                    }`}
                  />
                  <span>{scanningBox ? "Scanning..." : "Redo Scan"}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setScanBanner(null)}
                aria-label="Dismiss banner"
                className="p-1.5 rounded-lg text-blue-500 hover:bg-blue-100 dark:hover:bg-blue-900 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* 2 Expense Boxes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <EntryBoxCard
            boxKey="expensePhonePe"
            value={boxes.expensePhonePe}
            scanningBox={scanningBox}
            onChange={handleBoxTextChange}
            onOpenFullscreen={openFullscreenBox}
            onPickImage={triggerPicker}
          />
          <EntryBoxCard
            boxKey="expenseWallet"
            value={boxes.expenseWallet}
            scanningBox={scanningBox}
            onChange={handleBoxTextChange}
            onOpenFullscreen={openFullscreenBox}
            onPickImage={triggerPicker}
          />
        </div>

        {/* 2 Income Boxes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <EntryBoxCard
            boxKey="incomePhonePe"
            value={boxes.incomePhonePe}
            scanningBox={scanningBox}
            onChange={handleBoxTextChange}
            onOpenFullscreen={openFullscreenBox}
            onPickImage={triggerPicker}
          />
          <EntryBoxCard
            boxKey="incomeWallet"
            value={boxes.incomeWallet}
            scanningBox={scanningBox}
            onChange={handleBoxTextChange}
            onOpenFullscreen={openFullscreenBox}
            onPickImage={triggerPicker}
          />
        </div>

        {/* 1 Transfer Box */}
        <EntryBoxCard
          boxKey="transfers"
          value={boxes.transfers}
          scanningBox={scanningBox}
          onChange={handleBoxTextChange}
          onOpenFullscreen={openFullscreenBox}
          onPickImage={triggerPicker}
          minHeight="min-h-[95px]"
          extraHeaderContent={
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
            </div>
          }
        />

        {/* Submit Bar & Status Alerts */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <button
              type="submit"
              disabled={analyzing || Boolean(scanningBox) || totalLines === 0}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 hover:brightness-110 disabled:opacity-50 disabled:hover:brightness-100 text-white font-semibold text-sm shadow-lg shadow-blue-600/25 cursor-pointer transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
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

            {lastScanPayload && !scanBanner && (
              <button
                type="button"
                disabled={Boolean(scanningBox)}
                onClick={handleRedoScan}
                className="flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm font-semibold cursor-pointer transition-all active:scale-95 disabled:opacity-50"
              >
                <RotateCw
                  className={`w-4 h-4 ${scanningBox ? "animate-spin" : ""}`}
                />
                <span>Redo Scan</span>
              </button>
            )}
          </div>

          {errorMsg && (
            <div className="flex flex-wrap items-center gap-2.5 text-sm font-medium text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 px-4 py-2 rounded-xl animate-pop">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
              {lastFailedAction === "scan" && lastScanPayload && (
                <button
                  type="button"
                  disabled={Boolean(scanningBox)}
                  onClick={handleRedoScan}
                  className="ml-1 px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1"
                >
                  <RotateCw className="w-3 h-3" /> Redo Scan
                </button>
              )}
              {lastFailedAction === "analyze" && totalLines > 0 && (
                <button
                  type="button"
                  disabled={analyzing}
                  onClick={runAnalyze}
                  className="ml-1 px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1"
                >
                  <RotateCw className="w-3 h-3" /> Redo Analyze
                </button>
              )}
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

      {/* Fullscreen Box Editor + Calculator */}
      {expandedBox && (
        <FullscreenBoxEditor
          boxKey={expandedBox}
          value={boxes[expandedBox]}
          isClosing={isClosingFullscreen}
          canUndo={(undoStacks[expandedBox]?.length || 0) > 0}
          canClear={Boolean(boxes[expandedBox]?.length)}
          scanningBox={scanningBox}
          hasLastScan={Boolean(lastScanPayload)}
          calcOpen={calcOpen}
          onChange={handleBoxTextChange}
          onUndo={() => handleUndoBox(expandedBox)}
          onClear={() => handleClearBox(expandedBox)}
          onClose={closeFullscreenBox}
          onPickImage={triggerPicker}
          onRedoScan={handleRedoScan}
          onOpenCalc={openCalculator}
          onCloseCalc={closeCalculator}
          onInsertCalcValue={handleInsertCalcValue}
          onInsertTransferCode={handleInsertTransferCode}
        />
      )}

      {/* AI Receipt Scan & Box-Picker Modal */}
      {scanModal && (
        <ScanResultModal
          scanModal={scanModal}
          splitItems={splitItems}
          onToggleSplitItems={(nextSplit) => {
            setSplitItems(nextSplit);
            if (scanModal.base64) {
              executeModalScan({
                base64: scanModal.base64,
                mimeType: scanModal.mimeType,
                previewUrl: scanModal.previewUrl,
                useSplit: nextSplit,
              });
            }
          }}
          onRedo={() =>
            executeModalScan({
              base64: scanModal.base64,
              mimeType: scanModal.mimeType,
              previewUrl: scanModal.previewUrl,
              useSplit: splitItems,
            })
          }
          onChangeText={(text) =>
            setScanModal((prev) => ({ ...prev, text }))
          }
          onSelectBox={(selectedBox) =>
            setScanModal((prev) => ({ ...prev, selectedBox }))
          }
          onClose={closeScanModal}
          onConfirm={confirmAddFromScanModal}
        />
      )}

      {/* AI Parsed Preview & Save Table */}
      <AiReviewSection
        rows={previewRows}
        analyzing={analyzing}
        saving={saving}
        canRedo={totalLines > 0}
        onRedoAnalyze={runAnalyze}
        onDiscard={() => setPreviewRows([])}
        onSaveAll={handleSaveAll}
        onUpdateRow={handleUpdatePreviewRow}
        onRemoveRow={(idx) =>
          setPreviewRows((prev) => prev.filter((_, i) => i !== idx))
        }
      />
    </div>
  );
}