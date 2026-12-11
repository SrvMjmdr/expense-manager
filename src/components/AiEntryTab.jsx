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
  Undo2,
  Eraser,
  RotateCw,
  PlusCircle,
} from "lucide-react";
import { db } from "../supabaseClient";
import { compressImageFile } from "../utils/imageUtils";

const BOX_KEYS = [
  "expensePhonePe",
  "expenseWallet",
  "incomePhonePe",
  "incomeWallet",
  "transfers",
];

const BOX_CONFIG = {
  expensePhonePe: {
    title: "PhonePe Expense",
    subtitle: "amount + short detail",
    placeholder: "500 mobile recharge\n150 sensodyne",
    Icon: Smartphone,
    iconBg: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
    badgeBg: "bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300",
    selectedBorder:
      "border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300 ring-2 ring-rose-500/25",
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
    selectedBorder:
      "border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300 ring-2 ring-rose-500/25",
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
    selectedBorder:
      "border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 ring-2 ring-emerald-500/25",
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
    selectedBorder:
      "border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 ring-2 ring-emerald-500/25",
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
    selectedBorder:
      "border-sky-500 bg-sky-500/10 text-sky-700 dark:text-sky-300 ring-2 ring-sky-500/25",
    ringClass:
      "hover:border-sky-400/70 dark:hover:border-sky-500/60 focus-within:border-sky-400 focus-within:ring-4 focus-within:ring-sky-500/10",
    canScan: false,
  },
};

const EMPTY_UNDO_STACKS = {
  expensePhonePe: [],
  expenseWallet: [],
  incomePhonePe: [],
  incomeWallet: [],
  transfers: [],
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

// Safe arithmetic evaluator (no eval) for the Fullscreen Calculator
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

export default function AiEntryTab({
  onSaved,
  pendingSharedFile = null,
  onSharedFileHandled,
  shareError = "",
  onClearShareError,
}) {
  const [date, setDate] = useState(getTodayDate());
  const [expensePhonePe, setExpensePhonePe] = useState("");
  const [expenseWallet, setExpenseWallet] = useState("");
  const [incomePhonePe, setIncomePhonePe] = useState("");
  const [incomeWallet, setIncomeWallet] = useState("");
  const [transfers, setTransfers] = useState("");

  // Per-box Undo history stacks
  const [undoStacks, setUndoStacks] = useState(EMPTY_UNDO_STACKS);
  const lastTypingSnapshotRef = useRef({});

  // Fullscreen box editor state
  const [expandedBox, setExpandedBox] = useState(null);
  const [isClosingFullscreen, setIsClosingFullscreen] = useState(false);
  const [viewportMetrics, setViewportMetrics] = useState(null);
  const fullscreenTextareaRef = useRef(null);

  // Fullscreen Calculator state
  const [calcOpen, setCalcOpen] = useState(false);
  const [calcExpr, setCalcExpr] = useState("");

  // Shared / Smart Scan Box-Picker Modal state
  const [scanModal, setScanModal] = useState(null);
  // scanModal = { loading, previewUrl, base64, mimeType, text, selectedBox, suggestedBox, detectedDate, summary, error }

  // Refs for popstate back-gesture handler
  const expandedBoxRef = useRef(null);
  const calcOpenRef = useRef(false);
  const scanModalOpenRef = useRef(false);
  expandedBoxRef.current = expandedBox;
  calcOpenRef.current = calcOpen;
  scanModalOpenRef.current = Boolean(scanModal);

  // Scan & Redo Scan state
  const [splitItems, setSplitItems] = useState(true);
  const [scanningBox, setScanningBox] = useState(null);
  const [scanBanner, setScanBanner] = useState(null);
  const [lastScanPayload, setLastScanPayload] = useState(null);

  // Analyze & Save state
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

  // Display any share error forwarded from App.jsx
  useEffect(() => {
    if (shareError) {
      setErrorMsg(shareError);
      onClearShareError?.();
    }
  }, [shareError]);

  function pushUndoSnapshot(boxKey, valueToSave) {
    setUndoStacks((prev) => {
      const stack = prev[boxKey] || [];
      if (stack.length > 0 && stack[stack.length - 1] === valueToSave) {
        return prev;
      }
      return {
        ...prev,
        [boxKey]: [...stack.slice(-29), valueToSave],
      };
    });
  }

  function handleBoxTextChange(boxKey, nextVal) {
    const currentVal = boxValues[boxKey];
    const now = Date.now();
    const lastSnap = lastTypingSnapshotRef.current[boxKey] || 0;
    const isMajorBreak =
      nextVal.endsWith("\n") ||
      Math.abs(nextVal.length - currentVal.length) > 1 ||
      now - lastSnap > 700;

    if (isMajorBreak) {
      pushUndoSnapshot(boxKey, currentVal);
      lastTypingSnapshotRef.current[boxKey] = now;
    }

    boxSetters[boxKey](nextVal);
  }

  function handleUndoBox(boxKey) {
    const stack = undoStacks[boxKey] || [];
    if (stack.length === 0) return;

    const previousValue = stack[stack.length - 1];
    setUndoStacks((prev) => ({
      ...prev,
      [boxKey]: prev[boxKey].slice(0, -1),
    }));
    lastTypingSnapshotRef.current[boxKey] = 0;
    boxSetters[boxKey](previousValue);
  }

  function handleClearBox(boxKey) {
    const currentVal = boxValues[boxKey];
    if (!currentVal) return;

    pushUndoSnapshot(boxKey, currentVal);
    lastTypingSnapshotRef.current[boxKey] = 0;
    boxSetters[boxKey]("");
    fullscreenTextareaRef.current?.focus();
  }

  function triggerCloseFullscreenVisual() {
    setCalcOpen(false);
    setCalcExpr("");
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
    setCalcExpr("");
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
    fullscreenTextareaRef.current?.blur();
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setCalcExpr("");
    window.history.pushState({ view: "calc", box: expandedBox }, "");
    setCalcOpen(true);
  }

  function closeCalculator() {
    setCalcExpr("");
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

  // Intercept Android Edge-Swipe Back Gesture for Calculator, Scan Modal & Box Editor
  useEffect(() => {
    function handlePopState(e) {
      const state = e.state;

      if (calcOpenRef.current && state?.view !== "calc") {
        setCalcExpr("");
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

  // Keep fullscreen editor locked cleanly above the mobile virtual keyboard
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

  // Focus textarea ONLY when a box first opens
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

    return () => {
      clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
    };
  }, [expandedBox]);

  // Lock background scroll while Scan Modal is open
  useEffect(() => {
    if (!scanModal) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [Boolean(scanModal)]);

  // Keyboard shortcuts (Escape + PC numpad while calculator is open)
  useEffect(() => {
    if (!expandedBox && !scanModal) return;

    function handleKeyDown(e) {
      if (e.key === "Escape") {
        if (calcOpen) {
          closeCalculator();
        } else if (scanModal) {
          closeScanModal();
        } else if (expandedBox) {
          closeFullscreenBox();
        }
        return;
      }

      if (calcOpen) {
        if (/^[0-9+\-*/().]$/.test(e.key)) {
          e.preventDefault();
          setCalcExpr((prev) => prev + e.key);
        } else if (e.key === "Backspace") {
          e.preventDefault();
          setCalcExpr((prev) => prev.slice(0, -1));
        } else if (e.key === "Delete" || e.key.toLowerCase() === "c") {
          e.preventDefault();
          setCalcExpr("");
        } else if (e.key === "Enter" || e.key === "=") {
          e.preventDefault();
          const res = evaluateExpression(calcExpr);
          if (res !== null) setCalcExpr(res);
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [expandedBox, scanModal, calcOpen, calcExpr]);

  function appendLinesToBox(boxKey, lines, stripPreviousBlock = "") {
    const setter = boxSetters[boxKey] || setExpensePhonePe;
    const currentVal = boxValues[boxKey] || "";
    pushUndoSnapshot(boxKey, currentVal);

    let baseText = currentVal;
    if (stripPreviousBlock && baseText.endsWith(stripPreviousBlock)) {
      baseText = baseText
        .slice(0, baseText.length - stripPreviousBlock.length)
        .trimEnd();
    }

    const block = lines.join("\n");
    setter(baseText.trim() ? `${baseText.trimEnd()}\n${block}` : block);
    return block;
  }

  // Call Gemini Vision endpoint for an already-compressed image inside the Box-Picker Modal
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
      if (!res.ok) {
        throw new Error(data.error || "Receipt scanning failed.");
      }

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

  // Open the Scan & Box-Picker Modal (used by Android Share, Smart Scan Bill, and Ctrl+V)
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

  // Confirm adding the scanned result from the modal into the user's chosen box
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

  // Direct scan into a specific box (when tapping Camera/Upload inside a box's header)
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
      if (!res.ok) {
        throw new Error(data.error || "Receipt scanning failed.");
      }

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

  // Pick up shared screenshot forwarded from App.jsx -> opens Box-Picker Modal
  useEffect(() => {
    if (!pendingSharedFile?.file) return;
    const { file } = pendingSharedFile;
    onSharedFileHandled?.();
    startModalScanRef.current?.(file);
  }, [pendingSharedFile]);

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

  function fillDemo() {
    pushUndoSnapshot("expensePhonePe", expensePhonePe);
    pushUndoSnapshot("expenseWallet", expenseWallet);
    pushUndoSnapshot("incomePhonePe", incomePhonePe);
    pushUndoSnapshot("incomeWallet", incomeWallet);
    pushUndoSnapshot("transfers", transfers);

    setExpensePhonePe("500 mobile recharge\n150 sensodyne");
    setExpenseWallet("30 rail\n80 maggie");
    setIncomePhonePe("1500 freelance payment");
    setIncomeWallet("300 allowance to buy groceries");
    setTransfers("8000 pw travel kolkata\n300 wc shopping");
    setErrorMsg("");
    setLastFailedAction(null);
  }

  async function runAnalyze() {
    setErrorMsg("");
    setLastFailedAction(null);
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

  function handleAnalyze(e) {
    e.preventDefault();
    runAnalyze();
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
      setLastScanPayload(null);
      setUndoStacks(EMPTY_UNDO_STACKS);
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

  // Calculator actions
  const calcLiveResult = evaluateExpression(calcExpr);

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

    const currentVal = boxValues[expandedBox] || "";
    pushUndoSnapshot(expandedBox, currentVal);

    boxSetters[expandedBox](() => {
      if (!currentVal.trim()) return `${val} `;
      if (currentVal.endsWith("\n") || currentVal.endsWith(" ")) {
        return `${currentVal}${val} `;
      }
      return `${currentVal}\n${val} `;
    });

    closeCalculator();
  }

  function BoxScanButtons({ boxKey, size = "sm" }) {
    const isBusy = scanningBox === boxKey;
    const pad = size === "lg" ? "px-2.5 py-1.5" : "p-1.5";
    const iconSize = size === "lg" ? "w-4 h-4" : "w-3.5 h-3.5";

    return (
      <div
        className="flex items-center gap-1.5"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          disabled={Boolean(scanningBox)}
          onClick={() => triggerPicker(boxKey, true)}
          title="Scan bill with camera"
          className={`${pad} rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-blue-500/15 hover:text-blue-600 dark:hover:text-blue-400 text-slate-600 dark:text-slate-300 disabled:opacity-50 cursor-pointer transition-colors flex items-center gap-1 text-xs font-semibold`}
        >
          {isBusy ? (
            <Loader2 className={`${iconSize} animate-spin text-blue-500`} />
          ) : (
            <Camera className={iconSize} />
          )}
          {size === "lg" && <span className="hidden sm:inline">Scan</span>}
        </button>
        <button
          type="button"
          disabled={Boolean(scanningBox)}
          onClick={() => triggerPicker(boxKey, false)}
          title="Upload bill or screenshot"
          className={`${pad} rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-blue-500/15 hover:text-blue-600 dark:hover:text-blue-400 text-slate-600 dark:text-slate-300 disabled:opacity-50 cursor-pointer transition-colors flex items-center gap-1 text-xs font-semibold`}
        >
          <Upload className={iconSize} />
          {size === "lg" && <span className="hidden sm:inline">Upload</span>}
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
          onChange={(e) => handleBoxTextChange(boxKey, e.target.value)}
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
  const canUndoActiveBox = expandedBox
    ? (undoStacks[expandedBox]?.length || 0) > 0
    : false;
  const canClearActiveBox = expandedBox
    ? Boolean(boxValues[expandedBox]?.length)
    : false;

  // Shared / Smart Receipt Scan Modal (lets user pick which box to add results to)
  const scanModalOverlay = scanModal
    ? createPortal(
        <div className="fixed inset-0 h-[100dvh] z-[120] bg-slate-950/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-backdrop-in">
          <div className="w-full sm:max-w-xl max-h-[94dvh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-fullscreen-in">
            {/* Modal Header */}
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
                onClick={closeScanModal}
                aria-label="Close scan modal"
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4">
              {/* Preview Strip + Redo Scan / Split Toggle */}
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
                        onChange={(e) => {
                          const nextSplit = e.target.checked;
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
                    onClick={() =>
                      executeModalScan({
                        base64: scanModal.base64,
                        mimeType: scanModal.mimeType,
                        previewUrl: scanModal.previewUrl,
                        useSplit: splitItems,
                      })
                    }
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

              {/* Scanning Loading State */}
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
                      onChange={(e) =>
                        setScanModal((prev) => ({
                          ...prev,
                          text: e.target.value,
                        }))
                      }
                      placeholder="Scanned transaction lines will appear here..."
                      className="w-full min-h-[135px] p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-500/40 resize-y"
                    />
                  </div>

                  {/* Destination Box Picker Options */}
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
                            onClick={() =>
                              setScanModal((prev) => ({
                                ...prev,
                                selectedBox: key,
                              }))
                            }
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

            {/* Modal Footer Actions */}
            <div className="px-5 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 flex items-center gap-2.5 pb-[max(1rem,env(safe-area-inset-bottom))] shrink-0">
              <button
                type="button"
                onClick={closeScanModal}
                className="px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-bold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
              >
                Discard
              </button>
              <button
                type="button"
                disabled={scanModal.loading || countLines(scanModal.text) === 0}
                onClick={confirmAddFromScanModal}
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
      )
    : null;

  // Fullscreen Note Editor + Fullscreen Calculator rendered via Portal into document.body
  const fullscreenOverlay =
    expandedBox && activeFullCfg
      ? createPortal(
          <>
            {/* FULLSCREEN BOX EDITOR */}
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
                {/* Row 1: Box Title + Done Button */}
                <div className="px-3.5 sm:px-6 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shrink-0">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${activeFullCfg.iconBg}`}
                    >
                      {ActiveFullIcon && <ActiveFullIcon className="w-4 h-4" />}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm sm:text-lg font-extrabold truncate">
                          {activeFullCfg.title}
                        </h3>
                        <span
                          className={`text-[11px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap shrink-0 ${activeFullCfg.badgeBg}`}
                        >
                          {countLines(boxValues[expandedBox])} line(s)
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {activeFullCfg.subtitle}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={closeFullscreenBox}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-bold shadow-md shadow-blue-600/25 cursor-pointer transition-all active:scale-95 shrink-0"
                  >
                    <Check className="w-4 h-4" />
                    <span>Done</span>
                  </button>
                </div>

                {/* Row 2: Undo, Clear & Scan/Upload Action Bar */}
                <div className="px-3.5 sm:px-6 py-2 border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/70 flex items-center justify-between gap-2 shrink-0">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={!canUndoActiveBox}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleUndoBox(expandedBox)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-blue-400 text-slate-700 dark:text-slate-200 disabled:opacity-40 text-xs font-semibold cursor-pointer transition-all active:scale-95"
                    >
                      <Undo2 className="w-3.5 h-3.5" />
                      <span>Undo</span>
                    </button>

                    <button
                      type="button"
                      disabled={!canClearActiveBox}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleClearBox(expandedBox)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-rose-400 hover:text-rose-600 dark:hover:text-rose-400 text-slate-700 dark:text-slate-200 disabled:opacity-40 text-xs font-semibold cursor-pointer transition-all active:scale-95"
                    >
                      <Eraser className="w-3.5 h-3.5" />
                      <span>Clear</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {activeFullCfg.canScan && (
                      <BoxScanButtons boxKey={expandedBox} size="lg" />
                    )}
                    {lastScanPayload && activeFullCfg.canScan && (
                      <button
                        type="button"
                        disabled={Boolean(scanningBox)}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={handleRedoScan}
                        title="Redo last AI bill scan"
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 dark:text-blue-400 disabled:opacity-50 text-xs font-semibold cursor-pointer transition-colors"
                      >
                        <RotateCw
                          className={`w-3.5 h-3.5 ${
                            scanningBox ? "animate-spin" : ""
                          }`}
                        />
                        <span className="hidden sm:inline">Redo Scan</span>
                      </button>
                    )}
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
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => {
                          pushUndoSnapshot("transfers", boxValues.transfers);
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
                    onChange={(e) =>
                      handleBoxTextChange(expandedBox, e.target.value)
                    }
                    readOnly={calcOpen}
                    tabIndex={calcOpen ? -1 : 0}
                    placeholder={activeFullCfg.placeholder}
                    className="w-full flex-1 min-h-0 p-4 sm:p-5 pb-20 rounded-2xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 text-lg sm:text-2xl leading-relaxed font-mono placeholder:text-slate-400/70 dark:placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/40 resize-none"
                  />

                  {!calcOpen && (
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={openCalculator}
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

            {/* FULLSCREEN CALCULATOR OVERLAY */}
            {calcOpen && (
              <div className="fixed inset-0 h-[100dvh] z-[110] bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col animate-fullscreen-in select-none">
                <div className="flex-1 flex flex-col max-w-lg w-full mx-auto h-full min-h-0 p-4 sm:p-6 pb-[max(1rem,env(safe-area-inset-bottom))]">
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
                          For {activeFullCfg.title}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={closeCalculator}
                      aria-label="Close calculator and clear"
                      className="w-11 h-11 rounded-xl bg-slate-200/80 dark:bg-slate-800 hover:bg-rose-500/15 hover:text-rose-600 dark:hover:text-rose-400 flex items-center justify-center cursor-pointer transition-colors active:scale-95 touch-manipulation"
                    >
                      <X className="w-6 h-6" />
                    </button>
                  </div>

                  <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 mb-4 shadow-xs flex flex-col justify-end items-end min-h-[135px] sm:min-h-[160px] font-mono shrink-0">
                    <div className="w-full text-right text-xl sm:text-2xl text-slate-500 dark:text-slate-400 break-all leading-snug min-h-[32px]">
                      {calcExpr
                        ? calcExpr.replace(/\*/g, "×").replace(/\//g, "÷")
                        : "0"}
                    </div>
                    <div className="w-full text-right text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-slate-100 tabular-nums truncate mt-2">
                      {calcLiveResult !== null ? `= ${calcLiveResult}` : "0"}
                    </div>
                  </div>

                  <div className="flex-1 min-h-0 grid grid-cols-4 grid-rows-5 gap-2.5 sm:gap-3">
                    {[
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
                    ].map((btn) => (
                      <button
                        key={btn.label}
                        type="button"
                        onClick={() => handleCalcPress(btn.val)}
                        className={`rounded-2xl text-2xl sm:text-3xl font-bold flex items-center justify-center cursor-pointer transition-transform active:scale-95 touch-manipulation ${
                          btn.style ||
                          "bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs"
                        }`}
                      >
                        {btn.isBackspace ? (
                          <Delete className="w-7 h-7" />
                        ) : (
                          btn.label
                        )}
                      </button>
                    ))}
                  </div>

                  <div className="mt-4 flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={closeCalculator}
                      className="px-5 py-4 rounded-2xl bg-slate-200/80 dark:bg-slate-800 hover:bg-slate-300/70 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm sm:text-base font-bold cursor-pointer transition-all active:scale-95 touch-manipulation"
                    >
                      Close
                    </button>
                    <button
                      type="button"
                      disabled={!calcLiveResult && !calcExpr.trim()}
                      onClick={insertCalcResultIntoBox}
                      className="flex-1 py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-sm sm:text-base font-bold shadow-lg shadow-emerald-600/25 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95 touch-manipulation"
                    >
                      <CornerDownLeft className="w-5 h-5" />
                      <span>
                        Insert {calcLiveResult ? calcLiveResult : "Result"} into
                        Box
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>,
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

        {/* Scanned Receipt Confirmation Banner (with Redo Scan) */}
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

      {fullscreenOverlay}
      {scanModalOverlay}

      {/* AI Parsed Preview & Confirm Section (with Redo Analyze) */}
      {previewRows.length > 0 && (
        <section className="rounded-2xl bg-white dark:bg-slate-900 border-2 border-blue-500/60 p-5 shadow-xl shadow-blue-600/10 animate-fade-up">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-base font-bold flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-blue-500" />
                Review AI Entries ({previewRows.length})
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Tweak any field, redo AI analysis, or save everything in one tap.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                disabled={analyzing || saving || totalLines === 0}
                onClick={runAnalyze}
                className="flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 text-blue-600 dark:text-blue-400 disabled:opacity-50 text-xs sm:text-sm font-semibold cursor-pointer transition-all active:scale-95"
              >
                <RotateCw
                  className={`w-3.5 h-3.5 ${analyzing ? "animate-spin" : ""}`}
                />
                <span>{analyzing ? "Analyzing..." : "Redo Analyze"}</span>
              </button>

              <button
                type="button"
                onClick={() => setPreviewRows([])}
                className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
              >
                Discard
              </button>

              <button
                type="button"
                onClick={handleSaveAll}
                disabled={saving || analyzing}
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