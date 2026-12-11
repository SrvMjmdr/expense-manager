import { Maximize2 } from "lucide-react";
import { BOX_CONFIG, countLines } from "./constants";
import BoxScanButtons from "./BoxScanButtons";

export default function EntryBoxCard({
  boxKey,
  value,
  scanningBox,
  onChange,
  onOpenFullscreen,
  onPickImage,
  extraHeaderContent = null,
  minHeight = "min-h-[115px]",
}) {
  const cfg = BOX_CONFIG[boxKey];
  const { Icon } = cfg;
  const lines = countLines(value);

  return (
    <div
      onClick={() => onOpenFullscreen(boxKey)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" && e.target === e.currentTarget) {
          onOpenFullscreen(boxKey);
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
          {cfg.canScan && (
            <BoxScanButtons
              boxKey={boxKey}
              scanningBox={scanningBox}
              onPickImage={onPickImage}
            />
          )}
          <span
            title="Tap box to write in full screen"
            className="p-1.5 rounded-lg text-slate-400 group-hover:text-blue-500 group-hover:bg-blue-500/10 transition-colors"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>

      <textarea
        value={value}
        onChange={(e) => onChange(boxKey, e.target.value)}
        onClick={(e) => {
          e.stopPropagation();
          onOpenFullscreen(boxKey);
        }}
        placeholder={cfg.placeholder}
        className={`w-full ${minHeight} flex-1 p-3 rounded-xl bg-slate-50/80 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 text-sm font-mono placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none cursor-text transition-all duration-200 resize-none`}
      />
    </div>
  );
}