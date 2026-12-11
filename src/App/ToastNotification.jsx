import { CheckCircle2 } from "lucide-react";

export default function ToastNotification({ message }) {
  if (!message) return null;

  return (
    <div className="fixed top-20 right-4 left-4 sm:left-auto z-[140] animate-pop">
      <div className="flex items-center gap-2.5 px-4 py-3 rounded-2xl backdrop-blur-xl bg-emerald-600 text-white text-xs sm:text-sm font-semibold shadow-xl shadow-emerald-600/30">
        <CheckCircle2 className="w-4 h-4 shrink-0" />
        <span>{message}</span>
      </div>
    </div>
  );
}