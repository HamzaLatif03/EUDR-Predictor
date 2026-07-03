"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useState } from "react";
import AssetIntelligence from "@/components/dashboard/AssetIntelligence";
import SummaryCards from "@/components/dashboard/SummaryCards";
import DataScopeBanner from "@/components/layout/DataScopeBanner";
import HeaderBar from "@/components/layout/HeaderBar";
import TimeMachineFooter from "@/components/layout/TimeMachineFooter";
import { API_BASE, AOI_GEOJSON_URL } from "@/lib/config";
import {
  getActiveRisk,
  getActiveStatus,
  getActiveVhDb,
} from "@/lib/compliance";
import type {
  ComplianceResponse,
  MapLayersResponse,
  SourcingSite,
  SupplyNetworkResponse,
  TimeStep,
} from "@/types/compliance";

const MapView = dynamic(() => import("@/components/map/MapView"), { ssr: false });

export default function Home() {
  const [complianceData, setComplianceData] = useState<ComplianceResponse | null>(null);
  const [supplyNetwork, setSupplyNetwork] = useState<SupplyNetworkResponse | null>(null);
  const [mapLayers, setMapLayers] = useState<MapLayersResponse | null>(null);
  const [timeStep, setTimeStep] = useState<TimeStep>("current");
  const [isForesightActive, setIsForesightActive] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isTimeStepLoading, setIsTimeStepLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedSiteId, setSelectedSiteId] = useState<string | null>(null);

  const sourcingSites = supplyNetwork?.sourcing_sites ?? [];

  const cyclableSites = useMemo(() => {
    if (!sourcingSites.length) return [];
    const ids = supplyNetwork?.cyclable_site_ids;
    if (ids?.length) return sourcingSites.filter((s) => ids.includes(s.id));
    return sourcingSites;
  }, [sourcingSites, supplyNetwork?.cyclable_site_ids]);

  const activeSiteId =
    selectedSiteId ?? cyclableSites[0]?.id ?? sourcingSites[0]?.id ?? null;

  const fetchAll = useCallback(async (step: TimeStep, siteId?: string | null) => {
    const encoded = encodeURIComponent(step);
    const siteParam = siteId ? `&site_id=${encodeURIComponent(siteId)}` : "";
    const [complianceRes, networkRes, layersRes] = await Promise.all([
      fetch(`${API_BASE}/api/check-compliance?time_step=${encoded}${siteParam}`),
      fetch(`${API_BASE}/api/supply-network?time_step=${encoded}`),
      fetch(`${API_BASE}/api/map-layers?time_step=${encoded}${siteParam}`),
    ]);

    for (const [res, label] of [
      [complianceRes, "Compliance"],
      [networkRes, "Supply network"],
      [layersRes, "Map layers"],
    ] as const) {
      if (!res.ok) {
        const body = await res.json();
        throw new Error(body.detail ?? `${label} request failed`);
      }
    }

    const [compliance, network, layers] = await Promise.all([
      complianceRes.json(),
      networkRes.json(),
      layersRes.json(),
    ]);

    setComplianceData(compliance);
    setSupplyNetwork(network);
    setMapLayers(layers);
  }, []);

  useEffect(() => {
    setIsLoading(true);
    setError(null);
    fetchAll("current")
      .catch((err: unknown) => setError(String(err)))
      .finally(() => setIsLoading(false));
  }, [fetchAll]);

  useEffect(() => {
    if (isLoading) return;
    setIsTimeStepLoading(true);
    setError(null);
    fetchAll(timeStep, activeSiteId)
      .catch((err: unknown) => setError(String(err)))
      .finally(() => setIsTimeStepLoading(false));
  }, [timeStep, activeSiteId, fetchAll, isLoading]);

  const activeStatus = getActiveStatus(complianceData, timeStep);
  const activeVhDb = getActiveVhDb(complianceData, timeStep);
  const activeLikelihood = getActiveRisk(complianceData);
  const activeForestPct = complianceData?.active_view?.forest_cover_pct;
  const selectedSiteName = complianceData?.active_view?.selected_site_name;
  const selectedSite = sourcingSites.find((s) => s.id === activeSiteId);

  const handleCycleSite = () => {
    if (!cyclableSites.length) return;
    const ids = cyclableSites.map((s) => s.id);
    if (!selectedSiteId || !ids.includes(selectedSiteId)) {
      setSelectedSiteId(ids[0]);
    } else {
      const idx = ids.indexOf(selectedSiteId);
      setSelectedSiteId(ids[(idx + 1) % ids.length]);
    }
  };

  const handleSitePick = (siteId: string) => {
    setSelectedSiteId(siteId);
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-slate-950 text-slate-100">
      <HeaderBar
        isForesightActive={isForesightActive}
        onToggle={() => setIsForesightActive((prev) => !prev)}
      />

      {isLoading ? (
        <div className="flex flex-1 items-center justify-center text-sm text-slate-400">
          Loading compliance engine…
        </div>
      ) : error ? (
        <div className="flex flex-1 items-center justify-center p-6">
          <div className="max-w-md rounded-xl border border-red-500/30 bg-red-500/10 p-5 text-sm text-red-200">
            <p className="font-medium text-red-300">Engine error</p>
            <p className="mt-2 text-slate-300">{error}</p>
          </div>
        </div>
      ) : (
        <>
          <section className="shrink-0 space-y-3 border-b border-slate-800/80 px-4 py-3">
            <DataScopeBanner />
            <SummaryCards
              portfolio={supplyNetwork?.portfolio ?? null}
              timeStep={timeStep}
              projectionDate={complianceData?.projection_date}
              activeLikelihood={activeLikelihood}
              selectedSite={selectedSite ?? null}
              isPredictive={timeStep.startsWith("+")}
            />
          </section>

          <main className="grid min-h-0 flex-1 grid-cols-1 gap-3 p-3 lg:grid-cols-[1.1fr_0.9fr] lg:gap-4 lg:p-4">
            <div className="relative min-h-[320px] overflow-hidden rounded-xl border border-slate-800 bg-slate-900/50">
              {isTimeStepLoading && (
                <div className="absolute inset-0 z-[1100] flex items-center justify-center bg-slate-950/50 backdrop-blur-[2px]">
                  <p className="text-xs text-slate-400">Updating site assessment…</p>
                </div>
              )}
              <MapView
                geoJsonUrl={AOI_GEOJSON_URL}
                timeStep={timeStep}
                sourcingSites={sourcingSites}
                selectedSiteId={activeSiteId}
                onSiteSelect={handleSitePick}
                mapLayers={mapLayers}
              />
            </div>

            <AssetIntelligence
              complianceData={complianceData}
              mapLayers={mapLayers}
              status={activeStatus}
              vhDb={activeVhDb}
              activeLikelihood={activeLikelihood}
              activeForestPct={activeForestPct}
              isPredictive={timeStep.startsWith("+")}
              isForesightActive={isForesightActive}
              sourcingSites={sourcingSites}
              cyclableSites={cyclableSites}
              selectedSiteId={activeSiteId}
              timeStep={timeStep}
              onCycleSite={handleCycleSite}
              onSitePick={handleSitePick}
              selectedSiteName={selectedSiteName}
            />
          </main>

          <TimeMachineFooter
            timeStep={timeStep}
            onTimeStepChange={setTimeStep}
            datasetReferenceDate={
              complianceData?.dataset_reference_date ??
              mapLayers?.dataset_reference_date
            }
          />
        </>
      )}
    </div>
  );
}
