import type { ComplianceStatus } from "@/types/compliance";
import { statusColorClass } from "@/lib/compliance";

export function postureLabel(status: ComplianceStatus): string {
  switch (status) {
    case "MONITORING":
      return "Verified Stable";
    case "AT_RISK":
      return "Reroute Required";
    case "IMMEDIATE_BREACH":
      return "Illegal — Blocked";
  }
}

interface ComplianceRibbonProps {
  complianceStatus: ComplianceStatus;
}

export default function ComplianceRibbon({
  complianceStatus,
}: ComplianceRibbonProps) {
  const cards = [
    { label: "Total Monitored Area", value: "20 × 20 km" },
    {
      label: "Selected Asset",
      value: "Central Kalimantan Forest Cooperatives",
    },
    {
      label: "Compliance Posture",
      value: postureLabel(complianceStatus),
      valueClass: statusColorClass(complianceStatus),
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-xl border border-slate-800 bg-slate-900 px-4 py-3"
        >
          <p className="text-[10px] uppercase tracking-wider text-slate-500">
            {card.label}
          </p>
          <p
            className={`mt-1 text-sm font-semibold ${card.valueClass ?? "text-slate-100"}`}
          >
            {card.value}
          </p>
        </div>
      ))}
    </div>
  );
}
