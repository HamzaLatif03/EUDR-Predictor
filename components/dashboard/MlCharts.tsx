"use client";

import { useEffect, useMemo, useRef } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { MlInsights } from "@/types/compliance";

const PIXELS_PER_POINT = 26;
const MIN_CHART_WIDTH = 420;
const POINTS_PER_YEAR = 52;

function formatMonthLabel(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
}

function formatFullDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

interface CanopyTrajectoryChartProps {
  insights: MlInsights | null | undefined;
}

export default function CanopyTrajectoryChart({ insights }: CanopyTrajectoryChartProps) {
  if (!insights?.canopy_chart.observed_vh_db.length) {
    return null;
  }

  const observedCount = insights.canopy_chart.observed_count ?? insights.canopy_chart.observed_vh_db.length;
  const observed = insights.canopy_chart.observed_vh_db.map((value, index) => ({
    label: formatMonthLabel(insights.canopy_chart.dates[index]),
    observed: value,
    projected: null as number | null,
  }));

  const projected = insights.canopy_chart.projected_vh_db.map((value, index) => {
    const dateIndex = observedCount + index;
    const dateStr = insights.canopy_chart.dates[dateIndex] ?? insights.canopy_chart.dates.at(-1)!;
    return {
      label: formatMonthLabel(dateStr),
      observed: null as number | null,
      projected: value,
    };
  });

  const bridgePoint = observed.at(-1);
  const data = bridgePoint
    ? [...observed.slice(0, -1), { ...bridgePoint, projected: bridgePoint.observed }, ...projected.slice(1)]
    : [...observed, ...projected];

  return (
    <div className="h-36 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
          <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="label" tick={{ fill: "#64748b", fontSize: 10 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: "#64748b", fontSize: 10 }} axisLine={false} tickLine={false} />
          <Tooltip
            contentStyle={{
              background: "#020617",
              border: "1px solid #334155",
              borderRadius: 8,
              fontSize: 12,
            }}
          />
          <Line
            type="monotone"
            dataKey="observed"
            stroke="#34d399"
            strokeWidth={2}
            dot={false}
            connectNulls={false}
            name="Observed VH (dB)"
          />
          <Line
            type="monotone"
            dataKey="projected"
            stroke="#f59e0b"
            strokeWidth={2}
            strokeDasharray="5 5"
            dot={false}
            connectNulls
            name="ML Projection (dB)"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

function nearestForestValue(
  data: { date: string; observed: number | null; forecast: number | null }[],
  targetDate: string,
  prefer: "observed" | "forecast",
): number | null {
  if (!data.length || !targetDate) return null;
  const targetMs = new Date(targetDate).getTime();
  let best: (typeof data)[0] | null = null;
  let bestDiff = Infinity;
  for (const point of data) {
    const diff = Math.abs(new Date(point.date).getTime() - targetMs);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = point;
    }
  }
  if (!best) return null;
  const value = prefer === "forecast" ? best.forecast ?? best.observed : best.observed ?? best.forecast;
  return value ?? null;
}

interface ForestCoverChartProps {
  insights: MlInsights | null | undefined;
  activeForestPct?: number;
  projectionDate?: string;
  isPredictive?: boolean;
}

export function ForestCoverChart({
  insights,
  activeForestPct,
  projectionDate,
  isPredictive,
}: ForestCoverChartProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const forest = insights?.forest_cover;

  const data = useMemo(() => {
    if (!forest?.dates.length) return [];
    return forest.dates.map((dateStr, index) => ({
      date: dateStr,
      label: formatMonthLabel(dateStr),
      observed: forest.observed_pct[index],
      forecast: forest.forecast_pct[index],
    }));
  }, [forest]);

  const todayStr = forest?.today ?? new Date().toISOString().slice(0, 10);
  const todayLabel = useMemo(() => {
    const match = data.find((point) => point.date === todayStr);
    if (match) return match.label;
    let best = data[0];
    let bestDiff = Infinity;
    const todayMs = new Date(todayStr).getTime();
    for (const point of data) {
      const diff = Math.abs(new Date(point.date).getTime() - todayMs);
      if (diff < bestDiff) {
        bestDiff = diff;
        best = point;
      }
    }
    return best?.label;
  }, [data, todayStr]);

  const yearViewportWidth = POINTS_PER_YEAR * PIXELS_PER_POINT;
  const chartWidth = Math.max(MIN_CHART_WIDTH, data.length * PIXELS_PER_POINT);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || !data.length) return;
    const todayIdx = data.findIndex((point) => point.date >= todayStr);
    const centerIdx = todayIdx >= 0 ? todayIdx : Math.floor(data.length / 2);
    const targetLeft = Math.max(
      0,
      centerIdx * PIXELS_PER_POINT - yearViewportWidth / 2 + PIXELS_PER_POINT,
    );
    el.scrollLeft = targetLeft;
  }, [data, todayStr, yearViewportWidth]);

  const yDomain = useMemo(() => {
    const values = data.flatMap((point) =>
      [point.observed, point.forecast].filter((v): v is number => v != null),
    );
    if (!values.length) return [50, 100] as [number, number];
    const min = Math.min(...values);
    const max = Math.max(...values);
    return [Math.max(0, Math.floor(min - 4)), Math.min(100, Math.ceil(max + 4))] as [number, number];
  }, [data]);

  if (!data.length) return null;

  const displayPct =
    (typeof activeForestPct === "number" ? activeForestPct : null) ??
    nearestForestValue(data, projectionDate ?? todayStr, isPredictive ? "forecast" : "observed") ??
    nearestForestValue(data, todayStr, "observed") ??
    0;

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[10px] text-slate-500">
        <span>1-year viewport · scroll for full timeline</span>
        <span>{data.length} points · monthly · Hansen-accurate through dataset end</span>
      </div>
      <div
        ref={scrollRef}
        className="h-40 w-full overflow-x-auto overflow-y-hidden rounded-lg border border-slate-800/80 bg-slate-950/40 pb-1 scrollbar-thin"
      >
        <div style={{ width: chartWidth, height: "100%", minHeight: 152 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 8, right: 12, left: -8, bottom: 0 }}>
              <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: "#64748b", fontSize: 9 }}
                axisLine={false}
                tickLine={false}
                interval="preserveStartEnd"
                minTickGap={20}
              />
              <YAxis
                domain={yDomain}
                tick={{ fill: "#64748b", fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                width={36}
                tickFormatter={(v) => `${v}%`}
              />
              {todayLabel && (
                <ReferenceLine
                  x={todayLabel}
                  stroke="#38bdf8"
                  strokeDasharray="3 3"
                  label={{ value: "Today", fill: "#38bdf8", fontSize: 9, position: "insideTopLeft" }}
                />
              )}
              <Tooltip
                contentStyle={{
                  background: "#020617",
                  border: "1px solid #334155",
                  borderRadius: 8,
                  fontSize: 12,
                }}
                labelFormatter={(_, payload) => {
                  const row = payload?.[0]?.payload as { date?: string } | undefined;
                  return row?.date ? formatFullDate(row.date) : "";
                }}
                formatter={(value, name) => [
                  `${Number(value).toFixed(1)}%`,
                  name === "forecast" ? "Predicted forest" : "Observed forest",
                ]}
              />
              <Line
                type="monotone"
                dataKey="observed"
                stroke="#34d399"
                strokeWidth={2.5}
                dot={false}
                connectNulls
                name="observed"
              />
              <Line
                type="monotone"
                dataKey="forecast"
                stroke="#f59e0b"
                strokeWidth={2}
                strokeDasharray="6 4"
                dot={false}
                connectNulls
                name="forecast"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
      <p className="text-right font-mono text-xs text-emerald-400">
        {Number(displayPct).toFixed(1)}% forest cover
        {isPredictive ? " (predictive)" : " (observed)"} @ {projectionDate ?? "horizon"}
      </p>
    </div>
  );
}

interface RiskForecastChartProps {
  insights: MlInsights | null | undefined;
}

/** @deprecated Use ForestCoverChart — kept for compatibility */
export function RiskForecastChart({ insights }: RiskForecastChartProps) {
  const data = useMemo(
    () =>
      insights?.risk_forecast.dates.map((dateStr, index) => ({
        date: dateStr,
        label: formatMonthLabel(dateStr),
        risk: insights.risk_forecast.risk_probability[index],
      })) ?? [],
    [insights],
  );

  const todayLabel = useMemo(() => {
    const today = new Date();
    const todayStr = today.toISOString().slice(0, 10);
    const match = data.find((point) => point.date === todayStr);
    if (match) return match.label;
    let best = data[0];
    let bestDiff = Infinity;
    for (const point of data) {
      const diff = Math.abs(new Date(point.date).getTime() - today.getTime());
      if (diff < bestDiff) {
        bestDiff = diff;
        best = point;
      }
    }
    return best?.label;
  }, [data]);

  const chartWidth = Math.max(MIN_CHART_WIDTH, data.length * PIXELS_PER_POINT);

  if (!data.length) return null;

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[10px] text-slate-500">
        <span>Scroll to inspect peaks &amp; drops</span>
        <span>{data.length} points · 7d resolution</span>
      </div>
      <div className="h-40 w-full overflow-x-auto overflow-y-hidden rounded-lg border border-slate-800/80 bg-slate-950/40 pb-1 scrollbar-thin">
        <div style={{ width: chartWidth, height: "100%", minHeight: 152 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="riskGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.45} />
                  <stop offset="100%" stopColor="#f59e0b" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: "#64748b", fontSize: 9 }}
                axisLine={false}
                tickLine={false}
                interval="preserveStartEnd"
                minTickGap={20}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fill: "#64748b", fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                width={32}
              />
              <ReferenceLine
                y={75}
                stroke="#ef4444"
                strokeDasharray="4 4"
                label={{ value: "Breach", fill: "#ef4444", fontSize: 10 }}
              />
              {todayLabel && (
                <ReferenceLine
                  x={todayLabel}
                  stroke="#38bdf8"
                  strokeDasharray="3 3"
                  label={{ value: "Now", fill: "#38bdf8", fontSize: 9, position: "insideTopLeft" }}
                />
              )}
              <Tooltip
                contentStyle={{
                  background: "#020617",
                  border: "1px solid #334155",
                  borderRadius: 8,
                  fontSize: 12,
                }}
                labelFormatter={(_, payload) => {
                  const row = payload?.[0]?.payload as { date?: string } | undefined;
                  return row?.date ? formatFullDate(row.date) : "";
                }}
                formatter={(value) => [`${Number(value).toFixed(1)}%`, "Risk"]}
              />
              <Area
                type="stepAfter"
                dataKey="risk"
                stroke="#f59e0b"
                strokeWidth={2}
                fill="url(#riskGradient)"
                dot={false}
                activeDot={{ r: 4, fill: "#fbbf24", stroke: "#f59e0b", strokeWidth: 2 }}
                name="Risk Probability"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
