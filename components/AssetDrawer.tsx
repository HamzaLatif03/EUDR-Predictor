import type { SupplyNetworkResponse } from "@/types/compliance";
import { statusLabel } from "@/lib/compliance";

interface AssetDrawerProps {
  vhDb: number | null;
  daysToBreach: number | null;
  isForesightActive: boolean;
  supplyNetwork: SupplyNetworkResponse | null;
  siteSwitchActive: boolean;
  selectedSiteId: string | null;
  onSwitchSite: () => void;
  onContextAudit: () => void;
  showAudit: boolean;
}

export default function AssetDrawer({
  vhDb,
  daysToBreach,
  isForesightActive,
  supplyNetwork,
  siteSwitchActive,
  selectedSiteId,
  onSwitchSite,
  onContextAudit,
  showAudit,
}: AssetDrawerProps) {
  const primarySite = supplyNetwork?.sourcing_sites[0];
  const selectedSite = supplyNetwork?.sourcing_sites.find((s) => s.id === selectedSiteId);

  return (
    <div className="flex h-full flex-col justify-between gap-4 overflow-y-auto rounded-xl border border-slate-800 bg-slate-900 p-5">
      <div className="space-y-4">
        <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-4">
          <h2 className="text-xs uppercase tracking-wider text-slate-500">
            Site Detail
          </h2>
          <dl className="mt-3 space-y-3 text-sm">
            <div>
              <dt className="text-slate-500">Asset ID</dt>
              <dd className="font-semibold text-slate-100">G_sar_borneo_aoi</dd>
            </div>
            <div>
              <dt className="text-slate-500">Commodity</dt>
              <dd className="text-slate-200">
                Tropical Timber / Palm Oil Derivatives
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Canopy Integrity (SAR VH)</dt>
              <dd className="font-mono text-lg font-semibold text-slate-100">
                {vhDb !== null ? `${vhDb.toFixed(1)} dB` : "N/A"}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Days to Legal Breach</dt>
              <dd className="font-mono text-lg font-semibold text-slate-100">
                {daysToBreach === null ? "Safe" : `${daysToBreach} days`}
              </dd>
            </div>
            {primarySite && (
              <div>
                <dt className="text-slate-500">Primary Site Status</dt>
                <dd className="font-medium text-slate-100">
                  {primarySite.safe_to_source ? statusLabel("MONITORING") : statusLabel("IMMEDIATE_BREACH")}
                </dd>
              </div>
            )}
          </dl>
        </div>

        {siteSwitchActive && selectedSite && (
          <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
              Site Switch Active
            </p>
            <p className="mt-2 text-sm font-semibold text-emerald-100">
              {selectedSite.name}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-emerald-100/80">
              Procurement shifted to this Hansen-verified sourcing site.
            </p>
          </div>
        )}

        {showAudit && primarySite && (
          <div className="rounded-lg border border-slate-700 bg-slate-950/80 p-4 text-xs leading-relaxed text-slate-300">
            <p className="mb-2 font-semibold text-slate-100">Context Audit</p>
            <p>
              <strong>Step 1 — Hansen gate:</strong> Per-site radius check for post-2020 clearing.
            </p>
            <p className="mt-2">
              <strong>Step 2 — SAR forecast:</strong> Monthly Sentinel-1 MPC
              radar penetrates cloud cover to track canopy thinning per site.
            </p>
            <p className="mt-2">
              <strong>Step 3 — Operational action:</strong>{" "}
              {supplyNetwork?.recommended_site_id
                ? "Safe alternative sourcing sites are Hansen-verified and available for immediate shift."
                : "No compliant alternative sourcing sites currently available."}
            </p>
          </div>
        )}
      </div>

      <div className="space-y-4">
        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={onSwitchSite}
            disabled={!supplyNetwork?.recommended_site_id}
            className="rounded-lg bg-slate-100 px-4 py-3 text-sm font-bold text-slate-950 transition hover:bg-white disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
          >
            {siteSwitchActive ? "CONFIRM SITE SWITCH" : "SWITCH SOURCING SITE"}
          </button>
          <button
            type="button"
            onClick={onContextAudit}
            className="rounded-lg border border-slate-600 px-4 py-3 text-sm font-semibold text-slate-300 transition hover:border-slate-400"
          >
            CONTEXT AUDIT
          </button>
        </div>

        {isForesightActive && (
          <div className="rounded-lg border border-amber-500/30 border-l-4 border-l-amber-500 bg-amber-500/10 p-4">
            <p className="flex items-start gap-2 text-sm font-semibold text-amber-300">
              <span aria-hidden>⚠️</span>
              <span>GYC LABS POLICY INTERGENERATIONAL FORESIGHT</span>
            </p>
            <p className="mt-2 text-sm leading-relaxed text-amber-100/90">
              Warning: Wholesale corporate sourcing withdrawal from Central
              Kalimantan due to predictive risk alerts will trigger severe
              green-squeezing anomalies, driving local smallholder farmers out
              of the regulated economy and into illegal unmonitored logging
              traps.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
