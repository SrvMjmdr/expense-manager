import { Camera, Upload, Loader2 } from "lucide-react";

export default function BoxScanButtons({
  boxKey,
  scanningBox,
  onPickImage,
  size = "sm",
}) {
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
        onClick={() => onPickImage(boxKey, true)}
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
        onClick={() => onPickImage(boxKey, false)}
        title="Upload bill or screenshot"
        className={`${pad} rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-blue-500/15 hover:text-blue-600 dark:hover:text-blue-400 text-slate-600 dark:text-slate-300 disabled:opacity-50 cursor-pointer transition-colors flex items-center gap-1 text-xs font-semibold`}
      >
        <Upload className={iconSize} />
        {size === "lg" && <span className="hidden sm:inline">Upload</span>}
      </button>
    </div>
  );
}