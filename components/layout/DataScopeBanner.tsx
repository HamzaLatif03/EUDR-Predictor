export default function DataScopeBanner() {
  return (
    <p className="text-xs leading-relaxed text-slate-500">
      <span className="font-medium text-slate-400">Scope:</span> Single{" "}
      <span className="text-slate-300">20 × 20 km</span> AOI in Central Kalimantan (
      <span className="font-mono text-slate-400">G_sar_borneo</span>). Data clipped to
      this footprint; last 12 months of monthly composites used for SAR trend analysis.
    </p>
  );
}
