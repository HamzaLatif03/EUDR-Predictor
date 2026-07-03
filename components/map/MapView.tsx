"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Circle,
  CircleMarker,
  GeoJSON,
  ImageOverlay,
  MapContainer,
  TileLayer,
  Tooltip,
} from "react-leaflet";
import type { FeatureCollection } from "geojson";
import AoiViewportLock from "@/components/map/AoiViewportLock";
import MapOverlayPanel from "@/components/map/MapOverlayPanel";
import {
  AOI_BOUNDS,
  computeBoundsFromGeojson,
} from "@/components/map/bounds";
import { API_BASE } from "@/lib/config";
import type { MapLayersResponse, SourcingSite, TimeStep } from "@/types/compliance";

function siteColor(site: SourcingSite): string {
  if (!site.is_predictive) {
    return site.safe_to_source ? "#22c55e" : "#ef4444";
  }
  if (site.exceeds_threshold) return "#ef4444";
  if (site.unsuitability_likelihood_pct >= 25) return "#f59e0b";
  return "#22c55e";
}

interface MapViewProps {
  geoJsonUrl: string;
  timeStep: TimeStep;
  sourcingSites: SourcingSite[];
  selectedSiteId: string | null;
  onSiteSelect: (siteId: string) => void;
  mapLayers: MapLayersResponse | null;
}

export default function MapView({
  geoJsonUrl,
  timeStep,
  sourcingSites,
  selectedSiteId,
  onSiteSelect,
  mapLayers,
}: MapViewProps) {
  const [geojson, setGeojson] = useState<FeatureCollection | null>(null);

  useEffect(() => {
    fetch(geoJsonUrl)
      .then((res) => res.json())
      .then(setGeojson)
      .catch(() => setGeojson(null));
  }, [geoJsonUrl]);

  const aoiBounds = useMemo(() => {
    if (mapLayers?.bounds) return mapLayers.bounds;
    if (geojson) return computeBoundsFromGeojson(geojson);
    return AOI_BOUNDS;
  }, [geojson, mapLayers?.bounds]);

  const selectedSite = sourcingSites.find((s) => s.id === selectedSiteId);

  const viewMode =
    mapLayers?.view_mode ??
    (timeStep.startsWith("-") ? "historical" : timeStep.startsWith("+") ? "forecast" : "present");
  const isHistorical = viewMode === "historical";
  const isForecast = viewMode === "forecast";
  const isPresent = viewMode === "present";
  const baselineOpacity = 0.95;
  const projectionOpacity = isForecast ? 0.92 : 0;

  return (
    <div className="flex h-full min-h-0 w-full items-center justify-center p-3">
      <div className="map-viewport relative aspect-square h-full max-h-full w-full max-w-full">
        <MapContainer
          center={[-1.0, 113.5]}
          zoom={12}
          className="static-aoi-map absolute inset-0 rounded-lg"
          scrollWheelZoom={false}
          doubleClickZoom={false}
          touchZoom={false}
          boxZoom={false}
          keyboard={false}
          dragging={false}
          zoomControl={false}
          attributionControl={false}
        >
          <AoiViewportLock bounds={aoiBounds} />

          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}{r}.png"
            opacity={0.25}
          />

          {mapLayers && (
            <>
              <ImageOverlay
                key={`baseline-${timeStep}`}
                url={`${API_BASE}${mapLayers.baseline_url}`}
                bounds={mapLayers.bounds}
                opacity={baselineOpacity}
              />
              {!isHistorical && !isPresent && projectionOpacity > 0 && (
                <ImageOverlay
                  key={`projection-${timeStep}-${mapLayers.degradation_strength}`}
                  url={`${API_BASE}${mapLayers.projection_url}`}
                  bounds={mapLayers.bounds}
                  opacity={projectionOpacity}
                />
              )}
            </>
          )}

          {geojson && (
            <GeoJSON
              key={`aoi-${timeStep}`}
              data={geojson}
              style={{
                color: "#f8fafc",
                weight: 2,
                dashArray: "5 4",
                fillOpacity: 0,
              }}
            />
          )}

          {sourcingSites.map((site) => {
            const color = siteColor(site);
            const selected = site.id === selectedSiteId;
            return (
              <CircleMarker
                key={`${site.id}-${timeStep}`}
                center={[site.lat, site.lng]}
                radius={selected ? 11 : 8}
                pathOptions={{
                  color: selected ? "#f8fafc" : color,
                  fillColor: color,
                  fillOpacity: selected ? 1 : 0.88,
                  weight: selected ? 3 : 2,
                }}
                eventHandlers={{ click: () => onSiteSelect(site.id) }}
              >
                <Tooltip direction="top" offset={[0, -8]}>
                  <div className="text-xs">
                    <strong>{site.name}</strong>
                    <div>{site.verdict}</div>
                    <div>
                      {site.is_predictive
                        ? `${site.unsuitability_likelihood_pct.toFixed(0)}% unsuitability`
                        : site.safe_to_source
                          ? "Safe to source"
                          : "Not safe"}
                    </div>
                  </div>
                </Tooltip>
              </CircleMarker>
            );
          })}

          {selectedSite && (
            <Circle
              key={`radius-${selectedSite.id}-${timeStep}`}
              center={[selectedSite.lat, selectedSite.lng]}
              radius={selectedSite.radius_km * 1000}
              pathOptions={{
                color: siteColor(selectedSite),
                fillColor: siteColor(selectedSite),
                fillOpacity: 0.07,
                weight: 1.5,
                dashArray: "4 5",
              }}
            />
          )}
        </MapContainer>

        <MapOverlayPanel
          projectionDate={mapLayers?.projection_date}
          deforestationLevels={mapLayers?.deforestation_levels}
          activeLevel={selectedSite?.exceeds_threshold ? "severe" : undefined}
        />
      </div>
    </div>
  );
}
