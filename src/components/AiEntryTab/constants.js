import { Smartphone, Wallet, ArrowRightLeft } from "lucide-react";

export const BOX_KEYS = [
  "expensePhonePe",
  "expenseWallet",
  "incomePhonePe",
  "incomeWallet",
  "transfers",
];

export const BOX_CONFIG = {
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

export const EMPTY_UNDO_STACKS = {
  expensePhonePe: [],
  expenseWallet: [],
  incomePhonePe: [],
  incomeWallet: [],
  transfers: [],
};

export function getTodayDate() {
  return new Date().toLocaleDateString("en-CA");
}

export function countLines(text) {
  return String(text || "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean).length;
}

// Safe arithmetic evaluator (no eval) for the Fullscreen Calculator
export function evaluateExpression(rawExpr) {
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