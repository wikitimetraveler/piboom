import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  PIPE_MATERIAL_OPTIONS,
  PIPE_PATTERN_OPTIONS,
  PIPE_PRESETS,
  PIPE_STYLE_OPTIONS,
} from '../data/presets';
import { buildPipe, disposePipeGroup } from '../lib/pipeBuilder';
import { computePipeSpecs } from '../lib/studioSpecs';
import type { CarbSide, PipeConfig, PipeMaterial, PipePattern, PipeStyle } from '../types/studio';

interface PipeStudioProps {
  config: PipeConfig;
  onChange: (next: PipeConfig) => void;
  uvOn: boolean;
  uvIntensity: number;
  onSendToPoster: (snapshotDataUrl: string) => void;
  onSave: (name: string, thumbnail: string, subtitle: string) => void;
  onExportToast: (message: string) => void;
}

const HEADY_COLORS = [
  '#8dff00',
  '#00f5ff',
  '#ff2bd6',
  '#b026ff',
  '#ff6a00',
  '#ffe600',
  '#00ff9c',
  '#ff006e',
];

export const PipeStudio: React.FC<PipeStudioProps> = ({
  config,
  onChange,
  uvOn,
  uvIntensity,
  onSendToPoster,
  onSave,
  onExportToast,
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const pipeRef = useRef<ReturnType<typeof buildPipe> | null>(null);
  const lightsRef = useRef<{
    ambient: THREE.AmbientLight;
    key: THREE.DirectionalLight;
    fill: THREE.DirectionalLight;
    uvSpotA: THREE.PointLight;
    uvSpotB: THREE.PointLight;
    rim: THREE.DirectionalLight;
  } | null>(null);

  const orbitRef = useRef({
    theta: 0.42,
    phi: 1.24,
    radius: 6.4,
    dragging: false,
    lastX: 0,
    lastY: 0,
  });

  const [autoRotate, setAutoRotate] = useState(true);
  const autoRotateRef = useRef(autoRotate);
  autoRotateRef.current = autoRotate;

  const uvRef = useRef({ uvOn, uvIntensity });
  uvRef.current = { uvOn, uvIntensity };

  const [webglError, setWebglError] = useState<string | null>(null);

  const specs = useMemo(() => computePipeSpecs(config), [config]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true,
      });
    } catch {
      setWebglError('WebGL is unavailable in this browser context.');
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    host.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(42, 16 / 10, 0.1, 100);
    cameraRef.current = camera;

    const ambient = new THREE.AmbientLight('#b89eff', 0.45);
    const key = new THREE.DirectionalLight('#fff2dd', 1.4);
    key.position.set(4, 6, 5);
    const fill = new THREE.DirectionalLight('#8ad8ff', 0.7);
    fill.position.set(-5, 2, -4);
    const rim = new THREE.DirectionalLight('#ff7bff', 1.1);
    rim.position.set(0, -3, -5);
    const uvSpotA = new THREE.PointLight('#7b2cff', 14, 24);
    uvSpotA.position.set(-3, 4.2, 3.2);
    const uvSpotB = new THREE.PointLight('#00eaff', 10, 22);
    uvSpotB.position.set(3.6, 2.2, -2.5);

    scene.add(ambient, key, fill, rim, uvSpotA, uvSpotB);
    lightsRef.current = { ambient, key, fill, uvSpotA, uvSpotB, rim };

    // Subtle reflective pedestal disc under the pipe
    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(3.5, 3.7, 0.12, 48),
      new THREE.MeshStandardMaterial({
        color: '#110820',
        roughness: 0.32,
        metalness: 0.65,
      })
    );
    floor.position.y = -1.6;
    floor.name = 'turntable-pedestal';
    scene.add(floor);

    const grid = new THREE.PolarGridHelper(3.4, 8, 4, 48, '#6e2bff', '#26114d');
    grid.position.y = -1.53;
    grid.name = 'turntable-grid';
    scene.add(grid);

    const resize = () => {
      const w = Math.max(260, host.clientWidth);
      const h = Math.max(260, host.clientHeight);
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();

    const observer = new ResizeObserver(resize);
    observer.observe(host);

    let rafId = 0;
    const startMs = performance.now();

    const tick = (nowMs: number) => {
      const t = (nowMs - startMs) * 0.001;
      const o = orbitRef.current;
      if (autoRotateRef.current && !o.dragging) {
        o.theta += 0.0045;
      }
      camera.position.set(
        o.radius * Math.sin(o.phi) * Math.sin(o.theta),
        o.radius * Math.cos(o.phi),
        o.radius * Math.sin(o.phi) * Math.cos(o.theta)
      );
      camera.lookAt(0.05, 0.0, 0);

      if (pipeRef.current) {
        pipeRef.current.updateSmoke(t);
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      if (pipeRef.current) {
        scene.remove(pipeRef.current.group);
        disposePipeGroup(pipeRef.current.group);
        pipeRef.current = null;
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
      rendererRef.current = null;
      sceneRef.current = null;
      cameraRef.current = null;
    };
  }, []);

  // Rebuild pipe when config changes
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    if (pipeRef.current) {
      scene.remove(pipeRef.current.group);
      disposePipeGroup(pipeRef.current.group);
      pipeRef.current = null;
    }

    const built = buildPipe(config);
    built.updateLighting(uvRef.current.uvOn, uvRef.current.uvIntensity);
    scene.add(built.group);
    pipeRef.current = built;
  }, [config]);

  // Update lighting rig when UV toggle / intensity changes
  useEffect(() => {
    const lights = lightsRef.current;
    if (!lights) return;
    const t = uvOn ? Math.max(0, Math.min(1, uvIntensity)) : 0;

    if (uvOn) {
      lights.ambient.color.set('#3f1f72');
      lights.ambient.intensity = 0.52 - 0.16 * t;
      lights.key.color.set('#b892ff');
      lights.key.intensity = 0.65;
      lights.fill.color.set('#44d9ff');
      lights.fill.intensity = 0.45 + 0.35 * t;
      lights.uvSpotA.intensity = 8 + 14 * t;
      lights.uvSpotB.intensity = 6 + 10 * t;
      lights.rim.color.set('#ff36d8');
      lights.rim.intensity = 1.1 + 0.7 * t;
    } else {
      lights.ambient.color.set('#ffffff');
      lights.ambient.intensity = 0.78;
      lights.key.color.set('#fff6e5');
      lights.key.intensity = 2.0;
      lights.fill.color.set('#d8eaff');
      lights.fill.intensity = 1.0;
      lights.uvSpotA.intensity = 0;
      lights.uvSpotB.intensity = 0;
      lights.rim.color.set('#ffe2c2');
      lights.rim.intensity = 0.65;
    }

    if (pipeRef.current) {
      pipeRef.current.updateLighting(uvOn, uvIntensity);
    }
  }, [uvOn, uvIntensity]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    orbitRef.current.dragging = true;
    orbitRef.current.lastX = e.clientX;
    orbitRef.current.lastY = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const o = orbitRef.current;
    if (!o.dragging) return;
    const dx = e.clientX - o.lastX;
    const dy = e.clientY - o.lastY;
    o.lastX = e.clientX;
    o.lastY = e.clientY;
    o.theta -= dx * 0.008;
    o.phi = Math.max(0.35, Math.min(2.25, o.phi - dy * 0.008));
  };

  const handlePointerUp = () => {
    orbitRef.current.dragging = false;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    orbitRef.current.radius = Math.max(3.6, Math.min(10.5, orbitRef.current.radius + e.deltaY * 0.003));
  };

  const resetCamera = () => {
    orbitRef.current.theta = 0.42;
    orbitRef.current.phi = 1.24;
    orbitRef.current.radius = 6.4;
  };

  const captureDataUrl = (hidePedestal: boolean): string | null => {
    const renderer = rendererRef.current;
    const scene = sceneRef.current;
    const camera = cameraRef.current;
    if (!renderer || !scene || !camera) return null;

    const pedestal = scene.getObjectByName('turntable-pedestal');
    const grid = scene.getObjectByName('turntable-grid');
    const smokeGroup = pipeRef.current?.smokeGroup;
    const prevSmokeVisible = smokeGroup?.visible ?? true;
    if (hidePedestal) {
      if (pedestal) pedestal.visible = false;
      if (grid) grid.visible = false;
      if (smokeGroup) smokeGroup.visible = false;
    }

    const prevClearAlpha = renderer.getClearAlpha();
    renderer.setClearAlpha(0);
    renderer.render(scene, camera);
    const url = renderer.domElement.toDataURL('image/png');
    renderer.setClearAlpha(prevClearAlpha);

    if (hidePedestal) {
      if (pedestal) pedestal.visible = true;
      if (grid) grid.visible = true;
      if (smokeGroup) smokeGroup.visible = prevSmokeVisible;
    }
    return url;
  };

  const handleSnapshotPng = () => {
    const url = captureDataUrl(false);
    if (!url) return;
    const a = document.createElement('a');
    a.download = `${config.presetName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-pipe.png`;
    a.href = url;
    a.click();
    onExportToast('Exported 3D pipe snapshot PNG');
  };

  const handleSendToPoster = () => {
    const url = captureDataUrl(true);
    if (!url) return;
    onSendToPoster(url);
  };

  const handleSave = () => {
    const url = captureDataUrl(false);
    if (!url) return;
    onSave(config.presetName, url, specs.summary);
  };

  const handleRandomize = () => {
    const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
    const styles: PipeStyle[] = ['spoon', 'sherlock', 'churchwarden', 'billiard', 'chillum', 'steamroller'];
    const materials: PipeMaterial[] = ['uranium', 'illuminati', 'heady-swirl', 'borosilicate', 'ceramic'];
    const patterns: PipePattern[] = ['spiral', 'wigwag', 'raked', 'dichro', 'dots'];
    const body = pick(HEADY_COLORS);
    const swirl = pick(HEADY_COLORS.filter((c) => c !== body));
    const rim = pick(HEADY_COLORS.filter((c) => c !== body && c !== swirl));
    onChange({
      ...config,
      id: `custom-${Date.now()}`,
      presetName: `Heady ${pick(['Nebula', 'Vortex', 'Krypton', 'Cosmic', 'Acid', 'Solar'])}`,
      style: pick(styles),
      material: pick(materials),
      pattern: pick(patterns),
      bodyColor: body,
      swirlColor: swirl,
      rimColor: rim,
      length: Number((0.88 + Math.random() * 0.42).toFixed(2)),
      bowlSize: Number((0.88 + Math.random() * 0.4).toFixed(2)),
      curve: Number((Math.random() * 0.9).toFixed(2)),
      thickness: Number((0.92 + Math.random() * 0.35).toFixed(2)),
      uvReactive: true,
      mariaRings: Math.random() > 0.3,
      horns: Math.random() > 0.45,
      opalMarble: Math.random() > 0.25,
      smokeWisps: true,
    });
  };

  return (
    <div className="uv-workbench">
      <aside className="uv-panel" aria-label="Pipe forge controls">
        <div className="uv-section">
          <div className="uv-section-title uv-between">
            <span>
              <i className="bi bi-gem" /> Pipe Presets
            </span>
            <button type="button" className="uv-mini-btn" onClick={handleRandomize}>
              <i className="bi bi-shuffle" /> Random Heady
            </button>
          </div>
          <div className="uv-chip-grid">
            {PIPE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                className={`uv-chip ${config.presetName === preset.presetName ? 'active' : ''}`}
                onClick={() => onChange({ ...preset })}
              >
                {preset.presetName}
              </button>
            ))}
          </div>
        </div>

        <div className="uv-section">
          <div className="uv-section-title">
            <i className="bi bi-box" /> Silhouette
          </div>
          <div className="uv-style-grid">
            {PIPE_STYLE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                className={`uv-style-btn ${config.style === opt.value ? 'active' : ''}`}
                onClick={() => onChange({ ...config, style: opt.value })}
              >
                <strong>{opt.label}</strong>
                <small>{opt.desc}</small>
              </button>
            ))}
          </div>
        </div>

        <div className="uv-section">
          <div className="uv-section-title">
            <i className="bi bi-droplet-half" /> Material &amp; Glasswork
          </div>
          <div className="uv-row">
            <label className="uv-field flex-1">
              <span>Material</span>
              <select
                value={config.material}
                onChange={(e) => onChange({ ...config, material: e.target.value as PipeMaterial })}
              >
                {PIPE_MATERIAL_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="uv-field flex-1">
              <span>Pattern</span>
              <select
                value={config.pattern}
                onChange={(e) => onChange({ ...config, pattern: e.target.value as PipePattern })}
              >
                {PIPE_PATTERN_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="uv-color-triple">
            <label>
              <span>Body</span>
              <input
                type="color"
                value={config.bodyColor}
                onChange={(e) => onChange({ ...config, bodyColor: e.target.value })}
              />
            </label>
            <label>
              <span>Swirl</span>
              <input
                type="color"
                value={config.swirlColor}
                onChange={(e) => onChange({ ...config, swirlColor: e.target.value })}
              />
            </label>
            <label>
              <span>Rim</span>
              <input
                type="color"
                value={config.rimColor}
                onChange={(e) => onChange({ ...config, rimColor: e.target.value })}
              />
            </label>
          </div>
        </div>

        <div className="uv-section">
          <div className="uv-section-title">
            <i className="bi bi-sliders" /> Sculpt Proportions
          </div>
          <label className="uv-field">
            <span>Length ({specs.lengthInches}&quot; / {specs.lengthCm} cm)</span>
            <input
              type="range"
              min={0.75}
              max={1.45}
              step={0.01}
              value={config.length}
              onChange={(e) => onChange({ ...config, length: Number(e.target.value) })}
            />
          </label>
          <label className="uv-field">
            <span>Bowl Size ({specs.bowlDiameterMm} mm)</span>
            <input
              type="range"
              min={0.75}
              max={1.4}
              step={0.01}
              value={config.bowlSize}
              onChange={(e) => onChange({ ...config, bowlSize: Number(e.target.value) })}
            />
          </label>
          <label className="uv-field">
            <span>Stem Curve ({Math.round(config.curve * 100)}%)</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={config.curve}
              onChange={(e) => onChange({ ...config, curve: Number(e.target.value) })}
            />
          </label>
          <label className="uv-field">
            <span>Wall Thickness ({config.thickness.toFixed(2)}×)</span>
            <input
              type="range"
              min={0.75}
              max={1.4}
              step={0.02}
              value={config.thickness}
              onChange={(e) => onChange({ ...config, thickness: Number(e.target.value) })}
            />
          </label>
        </div>

        <div className="uv-section">
          <div className="uv-section-title">
            <i className="bi bi-magic" /> Craft Details
          </div>
          <div className="uv-check-grid">
            <label className="uv-toggle-inline">
              <input
                type="checkbox"
                checked={config.uvReactive}
                onChange={(e) => onChange({ ...config, uvReactive: e.target.checked })}
              />
              <span>UV-Reactive</span>
            </label>
            <label className="uv-toggle-inline">
              <input
                type="checkbox"
                checked={config.mariaRings}
                onChange={(e) => onChange({ ...config, mariaRings: e.target.checked })}
              />
              <span>Maria Rings</span>
            </label>
            <label className="uv-toggle-inline">
              <input
                type="checkbox"
                checked={config.horns}
                onChange={(e) => onChange({ ...config, horns: e.target.checked })}
              />
              <span>Glass Horns</span>
            </label>
            <label className="uv-toggle-inline">
              <input
                type="checkbox"
                checked={config.opalMarble}
                onChange={(e) => onChange({ ...config, opalMarble: e.target.checked })}
              />
              <span>Opal Marble</span>
            </label>
            <label className="uv-toggle-inline">
              <input
                type="checkbox"
                checked={config.smokeWisps}
                onChange={(e) => onChange({ ...config, smokeWisps: e.target.checked })}
              />
              <span>Smoke Wisps</span>
            </label>
          </div>

          <label className="uv-field">
            <span>Carb Placement</span>
            <select
              value={config.carbSide}
              onChange={(e) => onChange({ ...config, carbSide: e.target.value as CarbSide })}
            >
              <option value="left">Left Side</option>
              <option value="right">Right Side</option>
              <option value="front">Front</option>
              <option value="none">None (Briar/Chillum)</option>
            </select>
          </label>
        </div>
      </aside>

      <section className="uv-stage-col">
        <div
          className={`uv-pipe-viewport ${uvOn ? 'uv-lit' : 'daylight-lit'}`}
          ref={hostRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          onWheel={handleWheel}
          role="img"
          aria-label="Interactive 3D smoking pipe preview"
        >
          {webglError && <div className="uv-webgl-error">{webglError}</div>}
          <div className="uv-viewport-hud">
            <button
              type="button"
              className={`uv-hud-btn ${autoRotate ? 'active' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                setAutoRotate((v) => !v);
              }}
            >
              <i className="bi bi-arrow-repeat" /> {autoRotate ? 'Spin On' : 'Spin Off'}
            </button>
            <button
              type="button"
              className="uv-hud-btn"
              onClick={(e) => {
                e.stopPropagation();
                resetCamera();
              }}
            >
              <i className="bi bi-crosshair" /> Reset View
            </button>
          </div>
          <div className="uv-viewport-badge">
            {uvOn ? `365nm UV · ${specs.uvLabel}` : 'Studio Daylight'}
          </div>
        </div>

        <div className="uv-specs-card">
          <div>
            <span>Length</span>
            <strong>
              {specs.lengthInches}&quot; <small>({specs.lengthCm} cm)</small>
            </strong>
          </div>
          <div>
            <span>Bowl Bore</span>
            <strong>{specs.bowlDiameterMm} mm</strong>
          </div>
          <div>
            <span>Est. Weight</span>
            <strong>{specs.weightGrams} g</strong>
          </div>
          <div>
            <span>UV Glow Rating</span>
            <strong>
              {specs.uvRating}/5 <small>{specs.uvLabel}</small>
            </strong>
          </div>
        </div>

        <div className="uv-stage-actions">
          <button type="button" className="uv-btn primary" onClick={handleSendToPoster}>
            <i className="bi bi-stars" /> Put Pipe on Blacklight Poster
          </button>
          <button type="button" className="uv-btn secondary" onClick={handleSave}>
            <i className="bi bi-bookmark-plus" /> Save Pipe to Shelf
          </button>
          <button type="button" className="uv-btn ghost" onClick={handleSnapshotPng}>
            <i className="bi bi-camera" /> Snapshot PNG
          </button>
        </div>
        <p className="uv-hint">
          Drag to orbit · Scroll to zoom · Send this piece directly onto a velvet blacklight poster!
        </p>
      </section>
    </div>
  );
};
