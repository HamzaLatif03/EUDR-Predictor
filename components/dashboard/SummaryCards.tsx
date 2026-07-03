import type { PortfolioSummary, SourcingSite, TimeStep } from "@/types/compliance";

interface SummaryCardsProps {
  portfolio: PortfolioSummary | null;
  timeStep: TimeStep;
  projectionDate?: string;
  activeLikelihood: number;
  selectedSite: SourcingSite | null;
  isPredictive: boolean;
}

function formatBreachDate(iso: string): string {
  return new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function breachCardContent(site: SourcingSite | null) {
  if (!site) {
    return {
      label: "Predicted non-compliance",
      value: "—",
      sub: "Select a sourcing site on the map",
      accent: "text-slate-100",
      glow: "panel-glow-slate",
    };
  }

  const days = site.days_to_non_compliance;
  const dateIso = site.predicted_non_compliance_date;

  if (dateIso && days != null) {
    const accent =
      days <= 182 ? "text-red-400" : days <= 365 ? "text-amber-400" : "text-emerald-400";
    const lead =
      days < 60
        ? `~${days} days from dataset end`
        : days < 365
          ? `~${Math.round(days / 30)} months out`
          : `~${(days / 365).toFixed(1)} years out`;

    return {
      label: "Predicted non-compliance",
      value: formatBreachDate(dateIso),
      sub: `${site.name} · ${lead} · >${site.loss_threshold_pct}% in ${site.radius_km}km`,
      accent,
      glow: accent.includes("red") || accent.includes("amber") ? "panel-glow-amber" : "panel-glow-emerald",
    };
  }

  return {
    label: "Predicted non-compliance",
    value: "Beyond 2y",
    sub: `${site.name} · stays within ${site.loss_threshold_pct}% limit through forecast`,
    accent: "text-emerald-400",
    glow: "panel-glow-emerald",
  };
}

function CardIcon({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-700/80 bg-slate-900 text-slate-300">
      {children}
    </div>
  );
}

export default function SummaryCards({
  portfolio,
  timeStep,
  projectionDate,
  activeLikelihood,
  selectedSite,
  isPredictive,
}: SummaryCardsProps) {
  const horizonLabel =
    timeStep === "current"
      ? "now"
      : timeStep.startsWith("-")
        ? projectionDate ?? timeStep
        : projectionDate ?? timeStep;

  const likelihoodLabel = isPredictive ? "Unsuitability likelihood" : "Site verdict";

  const likelihoodValue = isPredictive
    ? `${activeLikelihood.toFixed(0)}%`
    : selectedSite?.safe_to_source
      ? "SAFE"
      : "NOT SAFE";

  const likelihoodSub = selectedSite
    ? `${selectedSite.name} · ${selectedSite.radius_km}km radius · ${isPredictive ? `>${selectedSite.loss_threshold_pct}% loss limit` : "Hansen observed"}`
    : "Select a sourcing site on the map";

  const accent = isPredictive
    ? activeLikelihood >= 55
      ? "text-red-400"
      : activeLikelihood >= 25
        ? "text-amber-400"
        : "text-emerald-400"
    : selectedSite?.safe_to_source
      ? "text-emerald-400"
      : "text-red-400";

  const breachCard = breachCardContent(selectedSite);

  const cards = [
    {
      label: "Monitored Assets",
      value: portfolio ? `${portfolio.monitored_regional_plots.toLocaleString()} (Borneo Plots)` : "—",
      sub: portfolio ? `${portfolio.active_sourcing_sites} sourcing sites in AOI` : "",
      accent: "text-slate-100",
      glow: "panel-glow-slate",
      icon: (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M12 3L3 8.5V16.5L12 22L21 16.5V8.5L12 3Z" />
          <path d="M3 8.5L12 14L21 8.5" />
          <path d="M12 14V22" />
        </svg>
      ),
    },
    {
      label: breachCard.label,
      value: breachCard.value,
      sub: breachCard.sub,
      accent: breachCard.accent,
      glow: breachCard.glow,
      icon: (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <path d="M16 2v4M8 2v4M3 10h18" />
          <path d="M12 14v4" />
          <path d="M10 16h4" />
        </svg>
      ),
    },
    {
      label: `${likelihoodLabel} @ ${horizonLabel}`,
      value: likelihoodValue,
      sub: likelihoodSub,
      accent,
      glow: accent.includes("red") ? "panel-glow-amber" : "panel-glow-emerald",
      icon: (
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-amber-400" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M12 9V13" />
          <path d="M12 17H12.01" />
          <path d="M10.29 3.86L1.82 18A2 2 0 003.64 21H20.36A2 2 0 0022.18 18L13.71 3.86A2 2 0 0010.29 3.86Z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
      {cards.map((card) => (
        <div
          key={card.label}
          className={`rounded-lg border border-slate-800 bg-slate-900/80 px-3.5 py-3 ${card.glow}`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                {card.label}
              </p>
              <p className={`mt-1 text-lg font-semibold ${card.accent}`}>{card.value}</p>
              {card.sub && <p className="mt-0.5 text-[11px] text-slate-500">{card.sub}</p>}
            </div>
            <CardIcon>{card.icon}</CardIcon>
          </div>
        </div>
      ))}
    </div>
  );
}
