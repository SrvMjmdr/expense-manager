import { Smartphone, Wallet, Banknote } from "lucide-react";

export const DEFAULT_OPENING = {
  PhonePe: 170.96,
  Wallet: 66,
  Cash: 100,
};

export const ACCOUNT_META = {
  PhonePe: {
    Icon: Smartphone,
    gradient: "from-violet-600 to-purple-600",
    softBg: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
    ring: "hover:border-violet-400/60 dark:hover:border-violet-500/50",
  },
  Wallet: {
    Icon: Wallet,
    gradient: "from-amber-500 to-orange-600",
    softBg: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    ring: "hover:border-amber-400/60 dark:hover:border-amber-500/50",
  },
  Cash: {
    Icon: Banknote,
    gradient: "from-emerald-500 to-teal-600",
    softBg: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    ring: "hover:border-emerald-400/60 dark:hover:border-emerald-500/50",
  },
};

export function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}