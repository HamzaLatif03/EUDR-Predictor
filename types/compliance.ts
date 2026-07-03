export type ComplianceStatus = "MONITORING" | "AT_RISK" | "IMMEDIATE_BREACH";

export type TimeStep =
  | "-730"
  | "-365"
  | "-180"
  | "-90"
  | "-30"
  | "current"
  | "+30"
  | "+90"
  | "+180"
  | "+182"
  | "+365"
  | "+548"
  | "+730";

export type SiteStatusColor = "red" | "yellow" | "green";

export interface ProjectionStep {
  vh_db: number;
  compliance_status: ComplianceStatus;
}

export interface TimeSeries {
  dates: string[];
  vh_linear: number[];
  vh_db: number[];
  vv_linear: number[];
  vv_db: number[];
}

export interface MlInsights {
  canopy_chart: {
    dates: string[];
    observed_vh_db: number[];
    projected_vh_db: number[];
    observed_count?: number;
  };
  risk_forecast: {
    dates: string[];
    risk_probability: number[];
  };
  forest_cover?: {
    dates: string[];
    observed_pct: (number | null)[];
    forecast_pct: (number | null)[];
    today: string;
  };
  breach_date: string | null;
  regression_slope: number | null;
  baseline_vh_db: number | null;
  risk_probability_365d: number;
  model_note: string;
  observation_count: number;
  model_type?: string;
  context_embedding?: number[];
}

export interface ActiveView {
  compliance_status: ComplianceStatus;
  risk_probability: number;
  forest_cover_pct?: number;
  vh_db: number | null;
  estimated_days_to_breach: number | null;
  degradation_strength: number;
  blast_radius_km?: number;
  deforestation_level?: string;
  is_historical?: boolean;
  view_mode?: "historical" | "present" | "forecast";
  selected_site_id?: string | null;
  selected_site_name?: string | null;
  safe_to_source?: boolean | null;
  projected_loss_pct?: number | null;
  observed_loss_pct?: number | null;
  exceeds_threshold?: boolean | null;
  unsuitability_likelihood_pct?: number | null;
  predicted_non_compliance_date?: string | null;
  days_to_non_compliance?: number | null;
}

export interface ModelInfo {
  stage1: string;
  stage2: string;
  stage3: string;
  imagery_baseline: string;
  imagery_projection: string;
}

export interface MapLayersResponse {
  bounds: [[number, number], [number, number]];
  baseline_url: string;
  projection_url: string;
  projection_date: string;
  dataset_reference_date?: string;
  view_mode?: "historical" | "present" | "forecast";
  degradation_strength: number;
  deforestation_levels?: { id: string; label: string; color: string }[];
  model: ModelInfo;
}

export interface ComplianceResponse {
  compliance_status: ComplianceStatus;
  estimated_days_to_breach: number | null;
  breach_source?: string | null;
  data_insufficient: boolean;
  message?: string | null;
  time_series: TimeSeries | null;
  projections: Record<string, ProjectionStep> | null;
  ml_insights?: MlInsights | null;
  time_step?: TimeStep;
  projection_date?: string;
  dataset_reference_date?: string;
  active_view?: ActiveView;
}

export interface SupplyNode {
  id: string;
  name: string;
  lat: number;
  lng: number;
  role: "hub" | "farm";
  is_primary?: boolean;
}

export interface SourcingSite {
  id: string;
  name: string;
  lat: number;
  lng: number;
  radius_km: number;
  assessment_mode: "historical" | "present" | "predictive";
  safe_to_source: boolean;
  verdict: "SAFE" | "NOT SAFE" | "WATCH";
  observed_loss_pct: number;
  projected_loss_pct: number;
  loss_threshold_pct: number;
  exceeds_threshold: boolean;
  unsuitability_likelihood_pct: number;
  view_date: string;
  is_predictive: boolean;
  days_to_non_compliance?: number | null;
  predicted_non_compliance_date?: string | null;
}

/** @deprecated Use SourcingSite */
export type SourcingArea = SourcingSite;

export interface PortfolioSummary {
  monitored_regional_plots: number;
  active_sourcing_sites: number;
  verified_sites: number;
  compliance_safe_pct: number;
  predicted_risk_sites_180d: number;
}

export interface SupplyNetworkResponse {
  nodes: SupplyNode[];
  sourcing_sites: SourcingSite[];
  cyclable_site_ids?: string[];
  recommended_site_id?: string | null;
  network_source?: string;
  portfolio: PortfolioSummary;
  workflow: {
    step1: WorkflowStepInfo;
    step2: WorkflowStepInfo;
    step3: WorkflowStepInfo;
  };
}

export interface WorkflowStepInfo {
  title: string;
  status: string;
  summary: string;
}

export interface SiteAuditResponse {
  site_id: string;
  site_name: string;
  time_step: TimeStep;
  view_date: string;
  unsuitability_likelihood_pct: number;
  projected_loss_pct: number;
  observed_loss_pct: number;
  safe_to_source: boolean;
  view_mode: string;
  explanation: string;
  model: string | null;
  source: "ollama" | "fallback";
}
