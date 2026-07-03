"use client";

import { useEffect } from "react";
import L from "leaflet";
import { useMap } from "react-leaflet";
import type { LatLngBounds } from "@/components/map/bounds";

interface AoiViewportLockProps {
  bounds: LatLngBounds;
}

export default function AoiViewportLock({ bounds }: AoiViewportLockProps) {
  const map = useMap();

  useEffect(() => {
    const fit = () => {
      map.invalidateSize({ animate: false });
      const leafletBounds = L.latLngBounds(bounds);

      map.fitBounds(leafletBounds, {
        paddingTopLeft: L.point(28, 28),
        paddingBottomRight: L.point(28, 28),
        animate: false,
        maxZoom: 12,
      });

      const lockedZoom = map.getZoom();
      map.setMinZoom(lockedZoom);
      map.setMaxZoom(lockedZoom);
      map.setMaxBounds(leafletBounds.pad(0.14));

      map.dragging.disable();
      map.touchZoom.disable();
      map.doubleClickZoom.disable();
      map.scrollWheelZoom.disable();
      map.boxZoom.disable();
      map.keyboard.disable();

      if (map.zoomControl) {
        map.removeControl(map.zoomControl);
      }
    };

    fit();

    const container = map.getContainer().parentElement ?? map.getContainer();
    const observer = new ResizeObserver(() => {
      window.requestAnimationFrame(fit);
    });
    observer.observe(container);

    return () => observer.disconnect();
  }, [map, bounds]);

  return null;
}
