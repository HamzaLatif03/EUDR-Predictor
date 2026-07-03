import type { TimeStep } from "@/types/compliance";

interface TimeMachineFooterProps {
  timeStep: TimeStep;
  onTimeStepChange: (step: TimeStep) => void;
  datasetReferenceDate?: string;
}

function formatDatasetLabel(iso?: string): string {
  if (!iso) {
    return new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }
  return new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

const PAST_STEPS: { id: TimeStep; label: string }[] = [
  { id: "-730", label: "−2y" },
  { id: "-365", label: "−1y" },
];

const FUTURE_STEPS = (datasetLabel: string): { id: TimeStep; label: string }[] => [
  { id: "current", label: `Dataset end · ${datasetLabel}` },
  { id: "+182", label: "+0.5y" },
  { id: "+365", label: "+1y" },
  { id: "+548", label: "+1.5y" },
  { id: "+730", label: "+2y" },
];

function StepButton({
  step,
  active,
  onSelect,
  variant,
}: {
  step: { id: TimeStep; label: string };
  active: boolean;
  onSelect: (id: TimeStep) => void;
  variant: "past" | "future";
}) {
  const pastActive = variant === "past" && active;
  const futureActive = variant === "future" && active;

  return (
    <button
      type="button"
      onClick={() => onSelect(step.id)}
      className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
        pastActive
          ? "bg-sky-500/20 text-sky-200 ring-1 ring-sky-500/50"
          : futureActive
            ? "bg-slate-100 text-slate-900"
            : "border border-slate-700 text-slate-400 hover:border-slate-500 hover:text-slate-200"
      }`}
    >
      {step.label}
    </button>
  );
}

export default function TimeMachineFooter({
  timeStep,
  onTimeStepChange,
  datasetReferenceDate,
}: TimeMachineFooterProps) {
  const isHistorical = timeStep.startsWith("-");
  const datasetLabel = formatDatasetLabel(datasetReferenceDate);
  const futureSteps = FUTURE_STEPS(datasetLabel);

  return (
    <footer className="shrink-0 border-t border-slate-800 bg-slate-950 px-4 py-2.5">
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
            Historical replay
          </p>
          <div className="flex flex-wrap gap-1">
            {PAST_STEPS.map((step) => (
              <StepButton
                key={step.id}
                step={step}
                active={timeStep === step.id}
                onSelect={onTimeStepChange}
                variant="past"
              />
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
            Forecast horizon
          </p>
          <div className="flex flex-wrap gap-1">
            {futureSteps.map((step) => (
              <StepButton
                key={step.id}
                step={step}
                active={timeStep === step.id}
                onSelect={onTimeStepChange}
                variant="future"
              />
            ))}
          </div>
        </div>
        {isHistorical && (
          <p className="text-[10px] text-sky-400/80">
            Hansen replay — canopy as observed on that date using the closest dataset snapshot.
          </p>
        )}
        {timeStep.startsWith("+") && (
          <p className="text-[10px] text-amber-400/80">
            Predictive horizon — red specs mark modelled clearing from the dataset end date onward.
          </p>
        )}
      </div>
    </footer>
  );
}
