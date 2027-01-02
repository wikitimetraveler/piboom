/**
 * Development work by David Lane
 */
import { useEffect, useMemo, useRef } from 'react';
import {
  LngLatBounds,
  Map as MapLibreMap,
  NavigationControl,
  setWorkerUrl,
  type GeoJSONSource,
  type MapLayerMouseEvent,
} from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import 'maplibre-gl/dist/maplibre-gl.css';
import type { ActiveCorridor, CameraPresetId, MigrationPlace } from './types';
import { buildCurvedArc, eraColorForYear, sampleArcPoint, type LngLat } from './geoArcs';

setWorkerUrl(workerUrl);

const STYLES = {
  dark: 'https://tiles.openfreemap.org/styles/dark',
  light: 'https://tiles.openfreemap.org/styles/positron',
};

const CAMERA_PRESETS: Record<CameraPresetId, { center: LngLat; zoom: number; pitch: number }> = {
  'new-england': { center: [-71.05, 43.05], zoom: 7.4, pitch: 22 },
  transatlantic: { center: [-36.0, 47.0], zoom: 2.35, pitch: 0 },
  usa: { center: [-93.5, 39.2], zoom: 3.7, pitch: 12 },
};

interface ActiveTownFeatureData {
  place: MigrationPlace;
  visibleBirths: number;
}

interface MigrationMapProps {
  towns: ActiveTownFeatureData[];
  corridors: ActiveCorridor[];
  showArcs: boolean;
  showPulses: boolean;
  showHeatmap: boolean;
  darkMode: boolean;
  selectedTownId: string | null;
  selectedCorridorId: string | null;
  cameraCommand: { id: CameraPresetId; seq: number } | null;
  focusBounds: { coords: [LngLat, LngLat]; seq: number } | null;
  onSelectTown: (id: string) => void;
  onSelectCorridor: (id: string) => void;
}

function emptyFC(): GeoJSON.FeatureCollection {
  return { type: 'FeatureCollection', features: [] };
}

export default function MigrationMap({
  towns,
  corridors,
  showArcs,
  showPulses,
  showHeatmap,
  darkMode,
  selectedTownId,
  selectedCorridorId,
  cameraCommand,
  focusBounds,
  onSelectTown,
  onSelectCorridor,
}: MigrationMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const styleReadyRef = useRef(false);
  const onSelectTownRef = useRef(onSelectTown);
  const onSelectCorridorRef = useRef(onSelectCorridor);
  onSelectTownRef.current = onSelectTown;
  onSelectCorridorRef.current = onSelectCorridor;

  const arcGeomList = useMemo(
    () =>
      corridors.map((c) => {
        const coords = buildCurvedArc(c.fromLng, c.fromLat, c.toLng, c.toLat, 28);
        return {
          corridor: c,
          coords,
          color: eraColorForYear(c.eraYear),
        };
      }),
    [corridors],
  );
  const arcGeomRef = useRef(arcGeomList);
  arcGeomRef.current = arcGeomList;

  const townsGeoJson = useMemo<GeoJSON.FeatureCollection>(
    () => ({
      type: 'FeatureCollection',
      features: towns.map((t) => ({
        type: 'Feature',
        properties: {
          id: t.place.id,
          name: t.place.name.replace(/,\s*[A-Z]{2}$/, ''),
          fullName: t.place.name,
          births: t.visibleBirths,
          selected: t.place.id === selectedTownId ? 1 : 0,
        },
        geometry: {
          type: 'Point',
          coordinates: [t.place.lng, t.place.lat],
        },
      })),
    }),
    [towns, selectedTownId],
  );

  const arcsGeoJson = useMemo<GeoJSON.FeatureCollection>(
    () => ({
      type: 'FeatureCollection',
      features: arcGeomList.map((item) => ({
        type: 'Feature',
        properties: {
          id: item.corridor.id,
          count: item.corridor.count,
          color: item.color,
          selected: item.corridor.id === selectedCorridorId ? 1 : 0,
        },
        geometry: {
          type: 'LineString',
          coordinates: item.coords,
        },
      })),
    }),
    [arcGeomList, selectedCorridorId],
  );

  const dataRef = useRef({ townsGeoJson, arcsGeoJson, showArcs, showHeatmap });
  dataRef.current = { townsGeoJson, arcsGeoJson, showArcs, showHeatmap };

  const syncLayersAndData = () => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) return;

    const ensureSource = (id: string, data: GeoJSON.FeatureCollection) => {
      const existing = map.getSource(id) as GeoJSONSource | undefined;
      if (existing) {
        existing.setData(data);
      } else {
        map.addSource(id, { type: 'geojson', data });
      }
    };

    ensureSource('migration-towns', dataRef.current.townsGeoJson);
    ensureSource('migration-arcs', dataRef.current.arcsGeoJson);
    ensureSource('migration-pulses', emptyFC());

    if (!map.getLayer('migration-heat')) {
      map.addLayer({
        id: 'migration-heat',
        type: 'heatmap',
        source: 'migration-towns',
        layout: { visibility: dataRef.current.showHeatmap ? 'visible' : 'none' },
        paint: {
          'heatmap-weight': ['interpolate', ['linear'], ['get', 'births'], 1, 0.25, 25, 1],
          'heatmap-intensity': 0.95,
          'heatmap-radius': ['interpolate', ['linear'], ['zoom'], 3, 18, 8, 36],
          'heatmap-opacity': 0.55,
          'heatmap-color': [
            'interpolate',
            ['linear'],
            ['heatmap-density'],
            0, 'rgba(15,23,42,0)',
            0.25, 'rgba(86,180,233,0.45)',
            0.55, 'rgba(240,180,84,0.65)',
            1, 'rgba(224,122,95,0.9)',
          ],
        },
      });
    } else {
      map.setLayoutProperty('migration-heat', 'visibility', dataRef.current.showHeatmap ? 'visible' : 'none');
    }

    if (!map.getLayer('migration-arcs-glow')) {
      map.addLayer({
        id: 'migration-arcs-glow',
        type: 'line',
        source: 'migration-arcs',
        layout: {
          'line-cap': 'round',
          'line-join': 'round',
          visibility: dataRef.current.showArcs ? 'visible' : 'none',
        },
        paint: {
          'line-color': ['get', 'color'],
          'line-width': ['interpolate', ['linear'], ['get', 'count'], 1, 3.5, 15, 10],
          'line-opacity': ['case', ['==', ['get', 'selected'], 1], 0.55, 0.22],
          'line-blur': 3,
        },
      });
    } else {
      map.setLayoutProperty('migration-arcs-glow', 'visibility', dataRef.current.showArcs ? 'visible' : 'none');
    }

    if (!map.getLayer('migration-arcs-line')) {
      map.addLayer({
        id: 'migration-arcs-line',
        type: 'line',
        source: 'migration-arcs',
        layout: {
          'line-cap': 'round',
          'line-join': 'round',
          visibility: dataRef.current.showArcs ? 'visible' : 'none',
        },
        paint: {
          'line-color': ['case', ['==', ['get', 'selected'], 1], '#ffffff', ['get', 'color']],
          'line-width': ['interpolate', ['linear'], ['get', 'count'], 1, 1.3, 6, 2.8, 15, 4.8],
          'line-opacity': ['case', ['==', ['get', 'selected'], 1], 1, 0.72],
        },
      });
    } else {
      map.setLayoutProperty('migration-arcs-line', 'visibility', dataRef.current.showArcs ? 'visible' : 'none');
    }

    if (!map.getLayer('migration-pulses-layer')) {
      map.addLayer({
        id: 'migration-pulses-layer',
        type: 'circle',
        source: 'migration-pulses',
        paint: {
          'circle-radius': ['interpolate', ['linear'], ['get', 'count'], 1, 3, 12, 5.2],
          'circle-color': '#fff6da',
          'circle-stroke-color': ['get', 'color'],
          'circle-stroke-width': 2,
          'circle-opacity': 0.95,
        },
      });
    }

    if (!map.getLayer('migration-towns-circle')) {
      map.addLayer({
        id: 'migration-towns-circle',
        type: 'circle',
        source: 'migration-towns',
        paint: {
          'circle-radius': ['interpolate', ['linear'], ['get', 'births'], 1, 4.5, 10, 8.5, 40, 14.5],
          'circle-color': ['case', ['==', ['get', 'selected'], 1], '#ffffff', '#caa56c'],
          'circle-stroke-color': ['case', ['==', ['get', 'selected'], 1], '#56b4e9', '#0f141b'],
          'circle-stroke-width': ['case', ['==', ['get', 'selected'], 1], 3, 1.5],
          'circle-opacity': 0.92,
        },
      });
    }

    if (!map.getLayer('migration-towns-label')) {
      map.addLayer({
        id: 'migration-towns-label',
        type: 'symbol',
        source: 'migration-towns',
        minzoom: 5.2,
        filter: ['any', ['>=', ['get', 'births'], 3], ['==', ['get', 'selected'], 1]],
        layout: {
          'text-field': ['get', 'name'],
          'text-size': 11,
          'text-offset': [0, 1.35],
          'text-anchor': 'top',
          'text-optional': true,
        },
        paint: {
          'text-color': darkMode ? '#f2ebdf' : '#1e293b',
          'text-halo-color': darkMode ? 'rgba(15,20,27,0.9)' : 'rgba(255,255,255,0.92)',
          'text-halo-width': 1.4,
        },
      });
    }
  };

  // Initialize MapLibre once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new MapLibreMap({
      container: containerRef.current,
      style: darkMode ? STYLES.dark : STYLES.light,
      center: CAMERA_PRESETS['new-england'].center,
      zoom: CAMERA_PRESETS['new-england'].zoom,
      pitch: CAMERA_PRESETS['new-england'].pitch,
      attributionControl: {
        compact: true,
        customAttribution: 'Lane Genealogies (1891–1902) · OpenStreetMap',
      },
    });
    map.addControl(new NavigationControl({ visualizePitch: true }), 'top-left');

    map.on('style.load', () => {
      styleReadyRef.current = true;
      syncLayersAndData();
    });

    map.on('click', 'migration-towns-circle', (e: MapLayerMouseEvent) => {
      const id = e.features?.[0]?.properties?.id;
      if (typeof id === 'string') onSelectTownRef.current(id);
    });

    map.on('click', 'migration-arcs-line', (e: MapLayerMouseEvent) => {
      const id = e.features?.[0]?.properties?.id;
      if (typeof id === 'string') onSelectCorridorRef.current(id);
    });

    ['migration-towns-circle', 'migration-arcs-line'].forEach((layerId) => {
      map.on('mouseenter', layerId, () => {
        map.getCanvas().style.cursor = 'pointer';
      });
      map.on('mouseleave', layerId, () => {
        map.getCanvas().style.cursor = '';
      });
    });

    mapRef.current = map;

    return () => {
      styleReadyRef.current = false;
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Switch light/dark basemap
  const prevDarkRef = useRef(darkMode);
  useEffect(() => {
    const map = mapRef.current;
    if (!map || prevDarkRef.current === darkMode) return;
    prevDarkRef.current = darkMode;
    styleReadyRef.current = false;
    map.setStyle(darkMode ? STYLES.dark : STYLES.light);
  }, [darkMode]);

  // Update GeoJSON sources & visibility whenever data changes
  useEffect(() => {
    if (!styleReadyRef.current) return;
    syncLayersAndData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [townsGeoJson, arcsGeoJson, showArcs, showHeatmap, darkMode]);

  // Camera presets
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !cameraCommand) return;
    const preset = CAMERA_PRESETS[cameraCommand.id];
    if (!preset) return;
    map.flyTo({ center: preset.center, zoom: preset.zoom, pitch: preset.pitch, duration: 1100 });
  }, [cameraCommand]);

  // Fit bounds when selecting a corridor or town
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !focusBounds) return;
    const [p1, p2] = focusBounds.coords;
    if (p1[0] === p2[0] && p1[1] === p2[1]) {
      map.flyTo({ center: p1, zoom: Math.max(map.getZoom(), 8.8), duration: 850 });
    } else {
      const bounds = new LngLatBounds(p1, p1);
      bounds.extend(p2);
      map.fitBounds(bounds, { padding: 110, maxZoom: 9.5, duration: 950 });
    }
  }, [focusBounds]);

  // Glowing pulse particles along visible arcs
  useEffect(() => {
    let rafId = 0;
    const start = performance.now();

    const clearPulses = () => {
      const map = mapRef.current;
      if (!map || !styleReadyRef.current) return;
      const src = map.getSource('migration-pulses') as GeoJSONSource | undefined;
      if (src) src.setData(emptyFC());
    };

    if (!showPulses || !showArcs) {
      clearPulses();
      return undefined;
    }

    const tick = (now: number) => {
      const map = mapRef.current;
      if (map && styleReadyRef.current && !document.hidden) {
        const src = map.getSource('migration-pulses') as GeoJSONSource | undefined;
        if (src) {
          const items = arcGeomRef.current.slice(0, 65);
          const elapsed = (now - start) / 3800;
          const features: GeoJSON.Feature[] = items.map((item, idx) => {
            const phase = (elapsed + idx * 0.137) % 1;
            const pt = sampleArcPoint(item.coords, phase);
            return {
              type: 'Feature',
              properties: {
                color: item.color,
                count: item.corridor.count,
              },
              geometry: {
                type: 'Point',
                coordinates: pt,
              },
            };
          });
          src.setData({ type: 'FeatureCollection', features });
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      clearPulses();
    };
  }, [showPulses, showArcs]);

  return <div ref={containerRef} className="lm-map-canvas" />;
}
