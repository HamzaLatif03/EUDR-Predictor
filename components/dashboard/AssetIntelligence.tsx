"use client";

import { useEffect, useState } from "react";
import CanopyTrajectoryChart, { ForestCoverChart } from "@/components/dashboard/MlCharts";
import { API_BASE } from "@/lib/config";
import type {
  ComplianceResponse,
  ComplianceStatus,
  MapLayersResponse,
  SiteAuditResponse,
  SourcingSite,
  TimeStep,
} from "@/types/compliance";

interface AssetIntelligenceProps {
  complianceData: ComplianceResponse | null;
  mapLayers: MapLayersResponse | null;
  status: ComplianceStatus;
  vhDb: number | null;
  activeLikelihood: number;
  activeForestPct?: number;
  isPredictive?: boolean;
  isForesightActive: boolean;
  sourcingSites: SourcingSite[];
  cyclableSites: SourcingSite[];
  selectedSiteId: string | null;
  selectedSiteName?: string | null;
  timeStep: TimeStep;
  onCycleSite: () => void;
  onSitePick: (siteId: string) => void;
}

function riskBadge(status: ComplianceStatus): { label: string; className: string } {
  switch (status) {
    case "IMMEDIATE_BREACH":
      return {
        label: "NOT SAFE TO SOURCE",
        className: "border-red-500/50 bg-red-500/15 text-red-400 badge-glow-red",
      };
    case "AT_RISK":
      return {
        label: "WATCH — RISING RISK",
        className: "border-amber-500/50 bg-amber-500/15 text-amber-300 badge-glow-amber",
      };
    default:
      return {
        label: "VERIFIED STABLE",
        className: "border-emerald-500/50 bg-emerald-500/15 text-emerald-300 badge-glow-emerald",
      };
  }
}

function siteBorderClass(site: SourcingSite, selected: boolean): string {
  if (!selected) return "border-slate-700 text-slate-300 hover:border-slate-500";
  if (!site.is_predictive) {
    return site.safe_to_source
      ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-100"
      : "border-red-500/50 bg-red-500/10 text-red-100";
  }
  if (site.exceeds_threshold) return "border-red-500/50 bg-red-500/10 text-red-100";
  if (site.unsuitability_likelihood_pct >= 25) {
    return "border-amber-500/50 bg-amber-500/10 text-amber-100";
  }
  return "border-emerald-500/50 bg-emerald-500/10 text-emerald-100";
}

function siteDotColor(site: SourcingSite): string {
  if (!site.is_predictive) return site.safe_to_source ? "#22c55e" : "#ef4444";
  if (site.exceeds_threshold) return "#ef4444";
  if (site.unsuitability_likelihood_pct >= 25) return "#f59e0b";
  return "#22c55e";
}

export default function AssetIntelligence({
  complianceData,
  mapLayers,
  status,
  activeLikelihood,
  activeForestPct,
  isPredictive,
  isForesightActive,
  sourcingSites,
  cyclableSites,
  selectedSiteId,
  selectedSiteName,
  timeStep,
  onCycleSite,
  onSitePick,
}: AssetIntelligenceProps) {
  const insights = complianceData?.ml_insights;
  const badge = riskBadge(status);
  const selectedSite = sourcingSites.find((s) => s.id === selectedSiteId);
  const view = complianceData?.active_view;

  const [audit, setAudit] = useState<SiteAuditResponse | null>(null);
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditError, setAuditError] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedSiteId) {
      setAudit(null);
      setAuditError(null);
      return;
    }

    const controller = new AbortController();
    setAuditLoading(true);
    setAuditError(null);

    fetch(
      `${API_BASE}/api/site-audit?site_id=${encodeURIComponent(selectedSiteId)}&time_step=${encodeURIComponent(timeStep)}`,
      { signal: controller.signal },
    )
      .then(async (res) => {
        if (!res.ok) {
          const body = await res.json();
          throw new Error(body.detail ?? "Audit request failed");
        }
        return res.json() as Promise<SiteAuditResponse>;
      })
      .then((data) => setAudit(data))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setAuditError(String(err));
      })
      .finally(() => {
        if (!controller.signal.aborted) setAuditLoading(false);
      });

    return () => controller.abort();
  }, [selectedSiteId, timeStep]);

  return (
    <div className="flex h-full min-h-0 flex-col gap-3 overflow-y-auto rounded-xl border border-slate-800 bg-slate-900/80 p-3.5 panel-glow-slate lg:max-h-full">
      <div className="border-b border-slate-800 pb-3">
        <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
          Site intelligence
        </p>
        <div className="mt-2 flex items-start justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-100">
              {selectedSiteName ?? selectedSite?.name ?? "Select a sourcing site"}
            </h2>
            <p className="font-mono text-[11px] text-slate-500">
              {selectedSite ? `${selectedSite.radius_km}km assessment radius` : "G_SAR_BORNEO_034"}
            </p>
          </div>
          <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${badge.className}`}>
            {badge.label}
          </span>
        </div>
        {selectedSite && (
          <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
            <div>
              <dt className="text-slate-500">Observed loss</dt>
              <dd className="font-mono text-slate-100">{selectedSite.observed_loss_pct.toFixed(1)}%</dd>
            </div>
            <div>
              <dt className="text-slate-500">
                {isPredictive ? "Projected Δ loss" : "Verdict"}
              </dt>
              <dd className="font-mono text-slate-100">
                {isPredictive
                  ? `${selectedSite.projected_loss_pct.toFixed(1)}%`
                  : selectedSite.verdict}
              </dd>
            </div>
          </dl>
        )}
      </div>

      <div className="space-y-4">
        {insights?.canopy_chart?.observed_vh_db?.length ? (
          <div>
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
              Canopy Integrity (Sentinel-1 SAR) Trajectory
            </p>
            <CanopyTrajectoryChart insights={insights} />
          </div>
        ) : null}

        <div>
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
            {timeStep.startsWith("-")
              ? "Historical forest cover (Hansen)"
              : timeStep.startsWith("+")
                ? "Predictive forest cover"
                : "AOI forest cover"}
          </p>
          <ForestCoverChart
            insights={insights}
            activeForestPct={activeForestPct}
            projectionDate={complianceData?.projection_date}
            isPredictive={isPredictive}
          />
          <p className="mt-2 text-right font-mono text-xs text-amber-400">
            {isPredictive
              ? `${activeLikelihood.toFixed(0)}% unsuitability likelihood`
              : timeStep.startsWith("-") || timeStep === "current"
                ? "Forward check from dataset end: sites SAFE"
                : view?.safe_to_source
                  ? "Observed: safe to source"
                  : "Observed: not safe"}{" "}
            @ {complianceData?.projection_date ?? "horizon"}
          </p>
        </div>

        {mapLayers?.model && (
          <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3 text-xs text-slate-400">
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-300">
              Model stack
            </p>
            <p className="text-slate-200">
              {insights?.model_type ?? "Hansen site-radius gate + spatial loss forecast"}
            </p>
            <p className="mt-2">
              <span className="text-slate-500">Threshold:</span> {">"}
              {selectedSite?.loss_threshold_pct ?? 5}% forest loss in {selectedSite?.radius_km ?? 1.25}km
            </p>
            <p className="mt-1"><span className="text-slate-500">Gate:</span> {mapLayers.model.stage1}</p>
            <p className="mt-1"><span className="text-slate-500">Forecast:</span> {mapLayers.model.stage2}</p>
          </div>
        )}
      </div>

      <div className="mt-auto space-y-3">
        {cyclableSites.length > 0 && (
          <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3">
            <p className="mb-2 text-[10px] font-medium uppercase tracking-wider text-slate-500">
              Sourcing sites ({cyclableSites.length}) — click map or list
            </p>
            <div className="space-y-1.5">
              {cyclableSites.map((site) => (
                <button
                  key={site.id}
                  type="button"
                  onClick={() => onSitePick(site.id)}
                  className={`flex w-full items-center justify-between gap-2 rounded-md border px-2.5 py-2 text-left text-xs transition ${siteBorderClass(
                    site,
                    selectedSiteId === site.id,
                  )}`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: siteDotColor(site) }}
                    />
                    <span className="truncate">{site.name}</span>
                  </span>
                  <span className="shrink-0 font-mono text-[10px] opacity-80">
                    {site.is_predictive
                      ? `${site.unsuitability_likelihood_pct.toFixed(0)}%`
                      : site.safe_to_source
                        ? "SAFE"
                        : "NO"}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={onCycleSite}
          disabled={!cyclableSites.length}
          className="w-full rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
        >
          Cycle sourcing sites
        </button>

        <div className="rounded-lg border border-slate-700 bg-slate-950/80 p-3 text-xs leading-relaxed text-slate-400">
          <div className="flex items-center justify-between gap-2">
            <p className="font-semibold text-slate-200">Site Explained</p>
            {audit?.source === "ollama" && audit.model && (
              <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-400">
                Ollama · {audit.model}
              </span>
            )}
          </div>
          {auditLoading && (
            <p className="mt-3 animate-pulse text-slate-500">Summarising site…</p>
          )}
          {auditError && <p className="mt-3 text-red-300">{auditError}</p>}
          {audit && !auditLoading && (
            <div className="mt-3 whitespace-pre-wrap text-slate-300">{audit.explanation}</div>
          )}
        </div>

        {isForesightActive && (
          <div className="rounded-lg border border-amber-500/30 border-l-4 border-l-amber-500 bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-100/90">
            <p className="font-semibold text-amber-300">Policy Foresight</p>
            <p className="mt-1">
              Wholesale sourcing withdrawal risks green-squeezing smallholders out of
              the regulated economy and into illegal logging traps.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
