"use client";

interface ForesightToggleProps {
  isForesightActive: boolean;
  onToggle: () => void;
}

export default function ForesightToggle({
  isForesightActive,
  onToggle,
}: ForesightToggleProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="flex items-center gap-3 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium tracking-wide"
      aria-pressed={isForesightActive}
    >
      <span className={!isForesightActive ? "text-slate-100" : "text-slate-500"}>
        OPERATIONAL VIEW
      </span>
      <span
        className={`relative h-6 w-11 rounded-full transition-colors ${
          isForesightActive ? "bg-amber-500" : "bg-slate-600"
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
            isForesightActive ? "translate-x-5" : "translate-x-0.5"
          }`}
        />
      </span>
      <span className={isForesightActive ? "text-amber-400" : "text-slate-500"}>
        GYC POLICY FORESIGHT VIEW
      </span>
    </button>
  );
}
