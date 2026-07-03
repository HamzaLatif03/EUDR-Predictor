import type {
  ComplianceResponse,
  ComplianceStatus,
  SiteStatusColor,
  TimeStep,
} from "@/types/compliance";

const FUTURE_PROJECTION_KEYS: Partial<Record<TimeStep, string>> = {
  "+30": "+30_days",
  "+90": "+90_days",
  "+180": "+180_days",
  "+182": "+180_days",
  "+365": "+365_days",
  "+548": "+365_days",
  "+730": "+730_days",
};

export function getActiveVhDb(
  data: ComplianceResponse | null,
  timeStep: TimeStep,
): number | null {
  if (!data) return null;
  if (data.active_view?.vh_db != null) return data.active_view.vh_db;

  if (timeStep === "current") {
    const series = data.time_series?.vh_db;
    return series?.length ? series[series.length - 1] : null;
  }

  const key = FUTURE_PROJECTION_KEYS[timeStep];
  if (!key) return null;
  return data.projections?.[key]?.vh_db ?? null;
}

export function getActiveStatus(
  data: ComplianceResponse | null,
  timeStep: TimeStep,
): ComplianceStatus {
  if (!data) return "MONITORING";
  if (data.active_view?.compliance_status) return data.active_view.compliance_status;

  if (timeStep === "current") return data.compliance_status;

  const key = FUTURE_PROJECTION_KEYS[timeStep];
  if (key) {
    return data.projections?.[key]?.compliance_status ?? data.compliance_status;
  }
  return data.compliance_status;
}

export function getActiveRisk(data: ComplianceResponse | null): number {
  return (
    data?.active_view?.risk_probability ??
    data?.ml_insights?.risk_probability_365d ??
    0
  );
}

export function getActiveDaysToBreach(data: ComplianceResponse | null): number | null {
  if (data?.active_view?.estimated_days_to_breach != null) {
    return data.active_view.estimated_days_to_breach;
  }
  return data?.estimated_days_to_breach ?? null;
}

export function showBlastRadius(
  data: ComplianceResponse | null,
  timeStep: TimeStep,
): boolean {
  const status = getActiveStatus(data, timeStep);
  if (timeStep.startsWith("+")) {
    return status === "IMMEDIATE_BREACH" || status === "AT_RISK";
  }
  if (timeStep === "current") {
    return status === "IMMEDIATE_BREACH";
  }
  return status === "AT_RISK" || status === "IMMEDIATE_BREACH";
}

export function statusColorClass(status: ComplianceStatus): string {
  switch (status) {
    case "MONITORING":
      return "text-emerald-400";
    case "AT_RISK":
      return "text-amber-500 animate-pulse";
    case "IMMEDIATE_BREACH":
      return "text-red-500 animate-pulse";
  }
}

export function statusLabel(status: ComplianceStatus): string {
  switch (status) {
    case "MONITORING":
      return "Verified — stable long-term";
    case "AT_RISK":
      return "Watch site — risk rising";
    case "IMMEDIATE_BREACH":
      return "Illegal — do not source";
  }
}

export function markerColor(status: ComplianceStatus): string {
  switch (status) {
    case "MONITORING":
      return "#10b981";
    case "AT_RISK":
      return "#f59e0b";
    case "IMMEDIATE_BREACH":
      return "#ef4444";
  }
}

export function siteStrokeColor(color: SiteStatusColor): string {
  switch (color) {
    case "red":
      return "#ef4444";
    case "yellow":
      return "#f59e0b";
    case "green":
      return "#22c55e";
  }
}

/** @deprecated Use siteStrokeColor */
export const routeStrokeColor = siteStrokeColor;

export function markerPulse(status: ComplianceStatus): boolean {
  return status === "AT_RISK";
}

export function routeOpacity(
  routeId: string,
  rerouteActive: boolean,
  selectedRouteId: string | null,
): number {
  if (!rerouteActive) return 0.9;
  return routeId === selectedRouteId ? 1 : 0.2;
}

export function routeWeight(
  routeId: string,
  rerouteActive: boolean,
  selectedRouteId: string | null,
): number {
  if (!rerouteActive) return 6;
  return routeId === selectedRouteId ? 8 : 4;
}
