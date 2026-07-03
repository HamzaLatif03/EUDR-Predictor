interface HeaderBarProps {
  isForesightActive: boolean;
  onToggle: () => void;
}

export default function HeaderBar({ isForesightActive, onToggle }: HeaderBarProps) {
  return (
    <header className="flex shrink-0 items-center justify-between gap-4 border-b border-slate-800 bg-slate-950 px-4 py-2.5">
      <div className="min-w-0">
        <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-slate-500">
          Treefera · EUDR Engine
        </p>
        <h1 className="truncate text-sm font-semibold text-slate-100 md:text-base">
          Predictive Blast Radius Terminal
        </h1>
      </div>

      <div className="hidden text-xs text-slate-500 md:block">
        Kalimantan Tengah · G_sar_borneo
      </div>

      <button
        type="button"
        onClick={onToggle}
        className="shrink-0 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[11px] text-slate-300"
      >
        <span className={!isForesightActive ? "text-emerald-400" : "text-slate-500"}>
          Operational
        </span>
        <span className="text-slate-600"> / </span>
        <span className={isForesightActive ? "text-amber-400" : "text-slate-500"}>
          Foresight
        </span>
      </button>
    </header>
  );
}
