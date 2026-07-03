import type { FeatureCollection, Geometry } from "geojson";

export type LatLngBounds = [[number, number], [number, number]];

export const AOI_BOUNDS: LatLngBounds = [
  [-1.0733, 113.4292],
  [-0.9267, 113.5708],
];

export function computeBoundsFromGeojson(geojson: FeatureCollection): LatLngBounds {
  let south = Infinity;
  let north = -Infinity;
  let west = Infinity;
  let east = -Infinity;

  const visit = (geometry: Geometry) => {
    if (geometry.type === "Polygon") {
      geometry.coordinates[0].forEach(([lng, lat]) => {
        south = Math.min(south, lat);
        north = Math.max(north, lat);
        west = Math.min(west, lng);
        east = Math.max(east, lng);
      });
    } else if (geometry.type === "MultiPolygon") {
      geometry.coordinates.forEach((polygon) =>
        polygon[0].forEach(([lng, lat]) => {
          south = Math.min(south, lat);
          north = Math.max(north, lat);
          west = Math.min(west, lng);
          east = Math.max(east, lng);
        }),
      );
    }
  };

  geojson.features.forEach((feature) => {
    if (feature.geometry) visit(feature.geometry);
  });

  if (!Number.isFinite(south)) return AOI_BOUNDS;
  return [
    [south, west],
    [north, east],
  ];
}

export function computeCentroid(geojson: FeatureCollection): [number, number] {
  const feature = geojson.features[0];
  if (!feature?.geometry) return [-1.0, 113.5];

  const coords: number[][] = [];
  const collect = (geometry: Geometry) => {
    if (geometry.type === "Polygon") {
      geometry.coordinates[0].forEach(([lng, lat]) => coords.push([lng, lat]));
    } else if (geometry.type === "MultiPolygon") {
      geometry.coordinates.forEach((polygon) =>
        polygon[0].forEach(([lng, lat]) => coords.push([lng, lat])),
      );
    }
  };

  collect(feature.geometry);
  if (!coords.length) return [-1.0, 113.5];

  const lng = coords.reduce((sum, [x]) => sum + x, 0) / coords.length;
  const lat = coords.reduce((sum, [, y]) => sum + y, 0) / coords.length;
  return [lat, lng];
}
