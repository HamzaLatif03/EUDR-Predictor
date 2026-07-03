interface DeforestationLevel {
  id: string;
  label: string;
  color: string;
}

interface MapOverlayPanelProps {
  projectionDate?: string;
  deforestationLevels?: DeforestationLevel[];
  activeLevel?: string;
}

const DEFAULT_LEVELS: DeforestationLevel[] = [
  { id: "minimal", label: "Stable", color: "#22c55e" },
  { id: "low", label: "Thinning", color: "#84cc16" },
  { id: "moderate", label: "Moderate", color: "#f59e0b" },
  { id: "high", label: "Heavy", color: "#f97316" },
  { id: "severe", label: "Cleared", color: "#dc2626" },
];

const SITE_STATUS = [
  { color: "#22c55e", label: "Safe site" },
  { color: "#f59e0b", label: "Watch" },
  { color: "#ef4444", label: "Not safe" },
];

export default function MapOverlayPanel({
  projectionDate,
  deforestationLevels = DEFAULT_LEVELS,
  activeLevel,
}: MapOverlayPanelProps) {
  return (
    <div className="pointer-events-none absolute inset-x-3 bottom-3 z-[1000]">
      <div className="pointer-events-auto rounded-lg border border-slate-700/60 bg-slate-950/92 px-3 py-2 text-[10px] shadow-lg backdrop-blur-sm">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <span className="shrink-0 text-[10px] font-medium uppercase tracking-wider text-slate-400">
            Key{projectionDate ? ` · ${projectionDate}` : ""}
          </span>
          <span className="hidden h-3 w-px bg-slate-700 sm:inline" />
          {deforestationLevels.map((level) => (
            <span
              key={level.id}
              className={`flex items-center gap-1 ${
                activeLevel === level.id ? "text-slate-100" : "text-slate-400"
              }`}
            >
              <span
                className="h-2 w-3 rounded-sm"
                style={{ backgroundColor: level.color }}
              />
              {level.label}
            </span>
          ))}
          <span className="hidden h-3 w-px bg-slate-700 sm:inline" />
          {SITE_STATUS.map((item) => (
            <span key={item.label} className="flex items-center gap-1 text-slate-400">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              {item.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
