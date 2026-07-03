import type { SupplyNetworkResponse } from "@/types/compliance";

interface WorkflowPanelProps {
  workflow: SupplyNetworkResponse["workflow"] | null;
  timeStepLabel: string;
}

const STEPS = ["step1", "step2", "step3"] as const;

function stepBadge(status: string): string {
  switch (status) {
    case "complete":
    case "passed":
      return "bg-emerald-500/20 text-emerald-300 border-emerald-500/40";
    case "active":
    case "ready":
      return "bg-amber-500/20 text-amber-300 border-amber-500/40";
    case "blocked":
      return "bg-red-500/20 text-red-300 border-red-500/40";
    default:
      return "bg-slate-800 text-slate-400 border-slate-700";
  }
}

export default function WorkflowPanel({ workflow, timeStepLabel }: WorkflowPanelProps) {
  if (!workflow) return null;

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/80 px-4 py-3">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
          Decision Workflow
        </h2>
        <span className="rounded-full border border-slate-700 px-2 py-0.5 text-[10px] text-slate-400">
          Horizon: {timeStepLabel}
        </span>
      </div>
      <div className="grid gap-2 md:grid-cols-3">
        {STEPS.map((key, index) => {
          const step = workflow[key];
          return (
            <div
              key={key}
              className="rounded-lg border border-slate-800 bg-slate-950/50 p-3"
            >
              <div className="mb-2 flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-800 text-xs font-bold text-slate-200">
                  {index + 1}
                </span>
                <span
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase ${stepBadge(step.status)}`}
                >
                  {step.status}
                </span>
              </div>
              <p className="text-sm font-semibold text-slate-100">{step.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                {step.summary}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
