/**
 * Development work by David Lane
 */
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  FEATURED_ANCESTORS,
  getNodeColor,
  getNodePosition,
  yearToCylinderY,
  yearToHelixZ,
} from './constellationLayout';
import type { ColorMode, ConstellationGraph, ConstellationNode, LayoutMode } from './types';

interface HoverInfo {
  node: ConstellationNode;
  x: number;
  y: number;
}

interface ConstellationSceneProps {
  graph: ConstellationGraph;
  layoutMode: LayoutMode;
  colorMode: ColorMode;
  showEdges: boolean;
  showPortraits: boolean;
  showRings: boolean;
  autoRotate: boolean;
  selectedId: number | null;
  kinshipPathIds: number[];
  flyTarget: { id: number; seq: number } | null;
  resetSeq: number;
  onSelectNode: (node: ConstellationNode) => void;
}

function createStarTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.28, 'rgba(255, 248, 224, 0.92)');
  grad.addColorStop(0.58, 'rgba(255, 226, 170, 0.25)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createYearLabelSprite(label: string): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 48;
  const ctx = canvas.getContext('2d')!;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillStyle = 'rgba(226, 194, 134, 0.85)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 80, 24);
  const tex = new THREE.CanvasTexture(canvas);
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(16, 4.8, 1);
  return sprite;
}

function createPortraitSprite(
  img: HTMLImageElement,
  label: string,
  year: number,
): THREE.Sprite {
  const w = 160;
  const h = 196;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Circular portrait clip
  ctx.save();
  ctx.beginPath();
  ctx.arc(w / 2, 70, 56, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = '#141d2a';
  ctx.fillRect(0, 0, w, 140);
  const scale = Math.max(112 / img.width, 112 / img.height);
  const dw = img.width * scale;
  const dh = img.height * scale;
  ctx.drawImage(img, w / 2 - dw / 2, 70 - dh / 2, dw, dh);
  ctx.restore();

  // Brass ring
  ctx.beginPath();
  ctx.arc(w / 2, 70, 57, 0, Math.PI * 2);
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#caa56c';
  ctx.stroke();

  // Name pill
  ctx.fillStyle = 'rgba(9, 14, 22, 0.86)';
  ctx.fillRect(8, 134, w - 16, 48);
  ctx.strokeStyle = 'rgba(202, 165, 108, 0.65)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(8, 134, w - 16, 48);

  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillStyle = '#f5ecd4';
  ctx.textAlign = 'center';
  const short = label.length > 18 ? `${label.slice(0, 17)}…` : label;
  ctx.fillText(short, w / 2, 154);

  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = '#caa56c';
  ctx.fillText(String(year), w / 2, 172);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(11.5, 14.1, 1);
  return sprite;
}

const DEFAULT_CAMERA: Record<LayoutMode, { pos: THREE.Vector3; target: THREE.Vector3 }> = {
  helix: { pos: new THREE.Vector3(96, 52, 142), target: new THREE.Vector3(0, 0, 5) },
  cylinder: { pos: new THREE.Vector3(115, 28, 115), target: new THREE.Vector3(0, 0, 0) },
  galaxy: { pos: new THREE.Vector3(78, 66, 86), target: new THREE.Vector3(0, 0, 0) },
};

const RING_YEARS = [1650, 1700, 1750, 1800, 1850, 1900];

export default function ConstellationScene({
  graph,
  layoutMode,
  colorMode,
  showEdges,
  showPortraits,
  showRings,
  autoRotate,
  selectedId,
  kinshipPathIds,
  flyTarget,
  resetSeq,
  onSelectNode,
}: ConstellationSceneProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState<string>('');
  const [hover, setHover] = useState<HoverInfo | null>(null);

  const onSelectRef = useRef(onSelectNode);
  onSelectRef.current = onSelectNode;

  const stateRef = useRef({
    layoutMode,
    colorMode,
    showEdges,
    showPortraits,
    showRings,
    autoRotate,
    selectedId,
    kinshipPathIds,
  });
  stateRef.current = {
    layoutMode,
    colorMode,
    showEdges,
    showPortraits,
    showRings,
    autoRotate,
    selectedId,
    kinshipPathIds,
  };

  const sceneApiRef = useRef<{
    morphToLayout: (mode: LayoutMode) => void;
    applyColors: (mode: ColorMode) => void;
    syncVisibility: () => void;
    rebuildBeam: (ids: number[]) => void;
    flyToNodeId: (id: number) => void;
    resetCamera: (mode: LayoutMode) => void;
    updateSelectedRing: (id: number | null) => void;
  } | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch (err) {
      setWebglError(
        err instanceof Error ? err.message : 'WebGL is unavailable in this browser.',
      );
      return undefined;
    }

    const width = host.clientWidth || 960;
    const height = host.clientHeight || 600;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x070b12, 1);
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x070b12, 0.0029);

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.5, 900);
    camera.position.copy(DEFAULT_CAMERA[stateRef.current.layoutMode].pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 12;
    controls.maxDistance = 310;
    controls.autoRotate = !reducedMotion && stateRef.current.autoRotate;
    controls.autoRotateSpeed = 0.35;
    controls.target.copy(DEFAULT_CAMERA[stateRef.current.layoutMode].target);
    controls.update();

    // Subtle deep-space background dust
    const bgCount = 700;
    const bgPos = new Float32Array(bgCount * 3);
    for (let i = 0; i < bgCount; i += 1) {
      const theta = ((i * 2.399963) % (Math.PI * 2));
      const phi = Math.acos(1 - (2 * ((i + 0.5) / bgCount)));
      const r = 240 + ((i * 73) % 120);
      bgPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      bgPos[i * 3 + 1] = r * Math.cos(phi);
      bgPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const bgGeo = new THREE.BufferGeometry();
    bgGeo.setAttribute('position', new THREE.BufferAttribute(bgPos, 3));
    const bgMat = new THREE.PointsMaterial({
      color: 0x9eb0c4,
      size: 1.0,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    });
    const bgStars = new THREE.Points(bgGeo, bgMat);
    scene.add(bgStars);

    // Primary ancestor starfield (single draw call)
    const nodeCount = graph.nodes.length;
    const positions = new Float32Array(nodeCount * 3);
    const startPositions = new Float32Array(nodeCount * 3);
    const targetPositions = new Float32Array(nodeCount * 3);
    const colors = new Float32Array(nodeCount * 3);

    graph.nodes.forEach((n, i) => {
      const p = getNodePosition(n, stateRef.current.layoutMode);
      positions[i * 3] = p[0];
      positions[i * 3 + 1] = p[1];
      positions[i * 3 + 2] = p[2];
      startPositions[i * 3] = p[0];
      startPositions[i * 3 + 1] = p[1];
      startPositions[i * 3 + 2] = p[2];
      targetPositions[i * 3] = p[0];
      targetPositions[i * 3 + 1] = p[1];
      targetPositions[i * 3 + 2] = p[2];

      const c = getNodeColor(n, stateRef.current.colorMode);
      colors[i * 3] = c[0];
      colors[i * 3 + 1] = c[1];
      colors[i * 3 + 2] = c[2];
    });

    const starGeo = new THREE.BufferGeometry();
    const starPosAttr = new THREE.BufferAttribute(positions, 3);
    const starColAttr = new THREE.BufferAttribute(colors, 3);
    starGeo.setAttribute('position', starPosAttr);
    starGeo.setAttribute('color', starColAttr);

    const starTex = createStarTexture();
    const starMat = new THREE.PointsMaterial({
      size: 2.35,
      map: starTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.94,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });
    const starPoints = new THREE.Points(starGeo, starMat);
    scene.add(starPoints);

    // Relationship web (single draw call)
    const edgeCount = graph.edges.length;
    const edgePositions = new Float32Array(edgeCount * 6);
    const edgeColors = new Float32Array(edgeCount * 6);
    const syncEdgePositions = () => {
      for (let i = 0; i < edgeCount; i += 1) {
        const e = graph.edges[i];
        const s = e.sourceIndex * 3;
        const t = e.targetIndex * 3;
        edgePositions[i * 6] = positions[s];
        edgePositions[i * 6 + 1] = positions[s + 1];
        edgePositions[i * 6 + 2] = positions[s + 2];
        edgePositions[i * 6 + 3] = positions[t];
        edgePositions[i * 6 + 4] = positions[t + 1];
        edgePositions[i * 6 + 5] = positions[t + 2];
      }
      edgePosAttr.needsUpdate = true;
    };
    for (let i = 0; i < edgeCount; i += 1) {
      const c = graph.edges[i].color;
      edgeColors[i * 6] = c[0];
      edgeColors[i * 6 + 1] = c[1];
      edgeColors[i * 6 + 2] = c[2];
      edgeColors[i * 6 + 3] = c[0];
      edgeColors[i * 6 + 4] = c[1];
      edgeColors[i * 6 + 5] = c[2];
    }
    const edgeGeo = new THREE.BufferGeometry();
    const edgePosAttr = new THREE.BufferAttribute(edgePositions, 3);
    edgeGeo.setAttribute('position', edgePosAttr);
    edgeGeo.setAttribute('color', new THREE.BufferAttribute(edgeColors, 3));
    const edgeMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const edgeLines = new THREE.LineSegments(edgeGeo, edgeMat);
    syncEdgePositions();
    scene.add(edgeLines);

    // Selected ancestor glowing beacon
    const selectedRingGeo = new THREE.SphereGeometry(2.1, 16, 16);
    const selectedRingMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.9,
      wireframe: true,
    });
    const selectedMarker = new THREE.Mesh(selectedRingGeo, selectedRingMat);
    selectedMarker.visible = false;
    scene.add(selectedMarker);

    // Century reference rings
    const ringsGroup = new THREE.Group();
    const disposableTextures: THREE.Texture[] = [starTex];
    const disposableGeos: THREE.BufferGeometry[] = [bgGeo, starGeo, edgeGeo, selectedRingGeo];
    const disposableMats: THREE.Material[] = [bgMat, starMat, edgeMat, selectedRingMat];

    const rebuildRings = (mode: LayoutMode) => {
      while (ringsGroup.children.length > 0) {
        const child = ringsGroup.children.pop()!;
        ringsGroup.remove(child);
      }
      if (mode === 'galaxy' || !stateRef.current.showRings) {
        ringsGroup.visible = false;
        return;
      }
      ringsGroup.visible = true;
      const radius = 56;
      const segs = 72;
      RING_YEARS.forEach((yr) => {
        const pts: THREE.Vector3[] = [];
        for (let s = 0; s < segs; s += 1) {
          const a = (s / segs) * Math.PI * 2;
          if (mode === 'helix') {
            pts.push(new THREE.Vector3(Math.cos(a) * radius, Math.sin(a) * radius, yearToHelixZ(yr)));
          } else {
            pts.push(new THREE.Vector3(Math.cos(a) * radius, yearToCylinderY(yr), Math.sin(a) * radius));
          }
        }
        const geo = new THREE.BufferGeometry().setFromPoints(pts);
        const mat = new THREE.LineBasicMaterial({ color: 0xcaa56c, transparent: true, opacity: 0.22 });
        disposableGeos.push(geo);
        disposableMats.push(mat);
        ringsGroup.add(new THREE.LineLoop(geo, mat));

        const lbl = createYearLabelSprite(String(yr));
        if (mode === 'helix') {
          lbl.position.set(radius + 6, 0, yearToHelixZ(yr));
        } else {
          lbl.position.set(radius + 8, yearToCylinderY(yr), 0);
        }
        disposableTextures.push(lbl.material.map!);
        disposableMats.push(lbl.material);
        ringsGroup.add(lbl);
      });
    };
    scene.add(ringsGroup);
    rebuildRings(stateRef.current.layoutMode);

    // Floating portrait billboards
    const portraitsGroup = new THREE.Group();
    const portraitSprites: Array<{ id: number; nodeIndex: number; sprite: THREE.Sprite }> = [];
    const syncPortraitPositions = () => {
      portraitSprites.forEach((entry) => {
        const s = entry.nodeIndex * 3;
        entry.sprite.position.set(positions[s], positions[s + 1] + 9.5, positions[s + 2]);
      });
    };

    let disposed = false;
    FEATURED_ANCESTORS.forEach((anc) => {
      const idx = graph.indexById.get(anc.id);
      if (idx === undefined) return;
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (disposed) return;
        const sprite = createPortraitSprite(img, anc.label, anc.year);
        sprite.userData = { personId: anc.id };
        disposableTextures.push(sprite.material.map!);
        disposableMats.push(sprite.material);
        const s = idx * 3;
        sprite.position.set(positions[s], positions[s + 1] + 9.5, positions[s + 2]);
        portraitsGroup.add(sprite);
        portraitSprites.push({ id: anc.id, nodeIndex: idx, sprite });
      };
      img.src = anc.portraitUrl;
    });
    portraitsGroup.visible = stateRef.current.showPortraits;
    scene.add(portraitsGroup);

    // Kinship path laser beam
    const beamGroup = new THREE.Group();
    let beamCurve: THREE.CatmullRomCurve3 | null = null;
    let beamPulse: THREE.Mesh | null = null;
    const beamDisposables: Array<{ dispose: () => void }> = [];

    const clearBeam = () => {
      while (beamGroup.children.length > 0) {
        beamGroup.remove(beamGroup.children.pop()!);
      }
      beamDisposables.forEach((d) => d.dispose());
      beamDisposables.length = 0;
      beamCurve = null;
      beamPulse = null;
    };

    const rebuildBeam = (ids: number[]) => {
      clearBeam();
      if (!Array.isArray(ids) || ids.length < 2) {
        edgeMat.opacity = stateRef.current.showEdges ? 0.22 : 0;
        return;
      }
      const pts: THREE.Vector3[] = [];
      ids.forEach((id) => {
        const idx = graph.indexById.get(id);
        if (idx === undefined) return;
        const s = idx * 3;
        pts.push(new THREE.Vector3(positions[s], positions[s + 1], positions[s + 2]));
      });
      if (pts.length < 2) return;

      beamCurve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.25);

      const coreGeo = new THREE.TubeGeometry(beamCurve, Math.max(32, pts.length * 14), 0.55, 8, false);
      const coreMat = new THREE.MeshBasicMaterial({
        color: 0xffe49e,
        transparent: true,
        opacity: 0.96,
      });
      const haloGeo = new THREE.TubeGeometry(beamCurve, Math.max(32, pts.length * 14), 1.45, 8, false);
      const haloMat = new THREE.MeshBasicMaterial({
        color: 0xf0b454,
        transparent: true,
        opacity: 0.28,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      beamGroup.add(new THREE.Mesh(haloGeo, haloMat));
      beamGroup.add(new THREE.Mesh(coreGeo, coreMat));
      beamDisposables.push(coreGeo, coreMat, haloGeo, haloMat);

      const hopGeo = new THREE.SphereGeometry(1.65, 14, 14);
      const hopMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      const endMat = new THREE.MeshBasicMaterial({ color: 0x56b4e9 });
      beamDisposables.push(hopGeo, hopMat, endMat);
      pts.forEach((pt, i) => {
        const m = new THREE.Mesh(hopGeo, i === 0 || i === pts.length - 1 ? endMat : hopMat);
        m.position.copy(pt);
        beamGroup.add(m);
      });

      const pulseGeo = new THREE.SphereGeometry(2.1, 14, 14);
      const pulseMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.95,
      });
      beamPulse = new THREE.Mesh(pulseGeo, pulseMat);
      beamPulse.position.copy(pts[0]);
      beamGroup.add(beamPulse);
      beamDisposables.push(pulseGeo, pulseMat);

      // Dim background edges so the laser beam pops
      edgeMat.opacity = stateRef.current.showEdges ? 0.06 : 0;
    };
    scene.add(beamGroup);

    // Morph & camera flight animation state
    let morphProgress = 1;
    let morphStart = 0;
    const MORPH_MS = reducedMotion ? 1 : 750;

    let camAnim: {
      startTime: number;
      dur: number;
      fromPos: THREE.Vector3;
      toPos: THREE.Vector3;
      fromTarget: THREE.Vector3;
      toTarget: THREE.Vector3;
    } | null = null;

    const startCameraFlight = (toPos: THREE.Vector3, toTarget: THREE.Vector3, dur = 900) => {
      if (reducedMotion) {
        camera.position.copy(toPos);
        controls.target.copy(toTarget);
        controls.update();
        camAnim = null;
        return;
      }
      camAnim = {
        startTime: performance.now(),
        dur,
        fromPos: camera.position.clone(),
        toPos: toPos.clone(),
        fromTarget: controls.target.clone(),
        toTarget: toTarget.clone(),
      };
    };

    const updateSelectedRing = (id: number | null) => {
      if (id === null) {
        selectedMarker.visible = false;
        return;
      }
      const idx = graph.indexById.get(id);
      if (idx === undefined) {
        selectedMarker.visible = false;
        return;
      }
      const s = idx * 3;
      selectedMarker.position.set(positions[s], positions[s + 1], positions[s + 2]);
      selectedMarker.visible = true;
    };

    // Imperative bridge for React prop changes
    sceneApiRef.current = {
      morphToLayout: (mode) => {
        startPositions.set(positions);
        graph.nodes.forEach((n, i) => {
          const p = getNodePosition(n, mode);
          targetPositions[i * 3] = p[0];
          targetPositions[i * 3 + 1] = p[1];
          targetPositions[i * 3 + 2] = p[2];
        });
        morphProgress = 0;
        morphStart = performance.now();
        rebuildRings(mode);
        const preset = DEFAULT_CAMERA[mode];
        startCameraFlight(preset.pos, preset.target, 850);
      },
      applyColors: (mode) => {
        graph.nodes.forEach((n, i) => {
          const c = getNodeColor(n, mode);
          colors[i * 3] = c[0];
          colors[i * 3 + 1] = c[1];
          colors[i * 3 + 2] = c[2];
        });
        starColAttr.needsUpdate = true;
      },
      syncVisibility: () => {
        edgeLines.visible = stateRef.current.showEdges;
        edgeMat.opacity =
          stateRef.current.showEdges ? (stateRef.current.kinshipPathIds.length >= 2 ? 0.06 : 0.22) : 0;
        portraitsGroup.visible = stateRef.current.showPortraits;
        ringsGroup.visible = stateRef.current.showRings && stateRef.current.layoutMode !== 'galaxy';
        controls.autoRotate = !reducedMotion && stateRef.current.autoRotate;
      },
      rebuildBeam: (ids) => {
        rebuildBeam(ids);
        if (ids.length >= 2 && beamCurve) {
          const pts = beamCurve.points;
          const box = new THREE.Box3().setFromPoints(pts);
          const center = box.getCenter(new THREE.Vector3());
          const size = box.getSize(new THREE.Vector3());
          const maxDim = Math.max(size.x, size.y, size.z, 26);
          const offset = new THREE.Vector3(maxDim * 0.75, maxDim * 0.48, maxDim * 0.95);
          startCameraFlight(center.clone().add(offset), center, 950);
        }
      },
      flyToNodeId: (id) => {
        const idx = graph.indexById.get(id);
        if (idx === undefined) return;
        const s = idx * 3;
        const target = new THREE.Vector3(positions[s], positions[s + 1], positions[s + 2]);
        const dir = camera.position.clone().sub(controls.target).normalize();
        const toPos = target.clone().add(dir.multiplyScalar(32));
        startCameraFlight(toPos, target, 800);
        updateSelectedRing(id);
      },
      resetCamera: (mode) => {
        const preset = DEFAULT_CAMERA[mode];
        startCameraFlight(preset.pos, preset.target, 750);
      },
      updateSelectedRing,
    };

    // Raycasting for hover & click
    const raycaster = new THREE.Raycaster();
    raycaster.params.Points = { threshold: 2.2 };
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const updatePointer = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      return rect;
    };

    const pickObject = (): ConstellationNode | null => {
      raycaster.setFromCamera(pointer, camera);
      if (portraitsGroup.visible && portraitSprites.length > 0) {
        const spriteHits = raycaster.intersectObjects(
          portraitSprites.map((p) => p.sprite),
          false,
        );
        if (spriteHits.length > 0) {
          const pid = spriteHits[0].object.userData?.personId;
          const idx = typeof pid === 'number' ? graph.indexById.get(pid) : undefined;
          if (idx !== undefined) return graph.nodes[idx];
        }
      }
      const ptHits = raycaster.intersectObject(starPoints, false);
      if (ptHits.length > 0 && ptHits[0].index !== undefined) {
        return graph.nodes[ptHits[0].index] || null;
      }
      return null;
    };

    const onPointerDown = (ev: PointerEvent) => {
      pointerDownPos = { x: ev.clientX, y: ev.clientY };
      camAnim = null;
    };

    const onPointerMove = (ev: PointerEvent) => {
      const rect = updatePointer(ev);
      const picked = pickObject();
      if (picked) {
        renderer.domElement.style.cursor = 'pointer';
        setHover({
          node: picked,
          x: Math.min(rect.width - 240, ev.clientX - rect.left + 14),
          y: Math.max(12, ev.clientY - rect.top - 12),
        });
      } else {
        renderer.domElement.style.cursor = 'grab';
        setHover(null);
      }
    };

    const onPointerUp = (ev: PointerEvent) => {
      const moved = Math.hypot(ev.clientX - pointerDownPos.x, ev.clientY - pointerDownPos.y);
      if (moved > 5) return;
      updatePointer(ev);
      const picked = pickObject();
      if (picked) {
        onSelectRef.current(picked);
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // Resize observer
    const ro = new ResizeObserver(() => {
      const w = host.clientWidth || 640;
      const h = host.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(host);

    // Render loop
    let rafId = 0;
    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      if (document.hidden) return;

      if (morphProgress < 1) {
        const raw = Math.min(1, (now - morphStart) / MORPH_MS);
        const eased = 1 - Math.pow(1 - raw, 3);
        morphProgress = raw;
        for (let i = 0; i < positions.length; i += 1) {
          positions[i] = startPositions[i] + (targetPositions[i] - startPositions[i]) * eased;
        }
        starPosAttr.needsUpdate = true;
        syncEdgePositions();
        syncPortraitPositions();
        if (stateRef.current.selectedId !== null) updateSelectedRing(stateRef.current.selectedId);
        if (raw >= 1 && stateRef.current.kinshipPathIds.length >= 2) {
          rebuildBeam(stateRef.current.kinshipPathIds);
        }
      }

      if (camAnim) {
        const raw = Math.min(1, (now - camAnim.startTime) / camAnim.dur);
        const eased = 1 - Math.pow(1 - raw, 3);
        camera.position.lerpVectors(camAnim.fromPos, camAnim.toPos, eased);
        controls.target.lerpVectors(camAnim.fromTarget, camAnim.toTarget, eased);
        if (raw >= 1) camAnim = null;
      }

      if (selectedMarker.visible && !reducedMotion) {
        const pulse = 1 + Math.sin(now * 0.004) * 0.14;
        selectedMarker.scale.setScalar(pulse);
      }

      if (beamCurve && beamPulse && !reducedMotion) {
        const u = (now * 0.00028) % 1;
        beamPulse.position.copy(beamCurve.getPointAt(u));
      }

      controls.update();
      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      clearBeam();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      disposableGeos.forEach((g) => g.dispose());
      disposableMats.forEach((m) => m.dispose());
      disposableTextures.forEach((t) => t.dispose());
      renderer.dispose();
      sceneApiRef.current = null;
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [graph]);

  // Sync reactive props into Three.js
  const firstLayoutRef = useRef(true);
  useEffect(() => {
    if (firstLayoutRef.current) {
      firstLayoutRef.current = false;
      return;
    }
    sceneApiRef.current?.morphToLayout(layoutMode);
  }, [layoutMode]);

  useEffect(() => {
    sceneApiRef.current?.applyColors(colorMode);
  }, [colorMode]);

  useEffect(() => {
    sceneApiRef.current?.syncVisibility();
  }, [showEdges, showPortraits, showRings, autoRotate, layoutMode, kinshipPathIds]);

  useEffect(() => {
    sceneApiRef.current?.updateSelectedRing(selectedId);
  }, [selectedId]);

  useEffect(() => {
    sceneApiRef.current?.rebuildBeam(kinshipPathIds);
  }, [kinshipPathIds]);

  useEffect(() => {
    if (flyTarget) sceneApiRef.current?.flyToNodeId(flyTarget.id);
  }, [flyTarget]);

  const firstResetRef = useRef(true);
  useEffect(() => {
    if (firstResetRef.current) {
      firstResetRef.current = false;
      return;
    }
    sceneApiRef.current?.resetCamera(layoutMode);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetSeq]);

  if (webglError) {
    return (
      <div className="lc-webgl-fallback">
        <i className="bi bi-stars" aria-hidden="true" />
        <h2>3D WebGL view unavailable</h2>
        <p>{webglError}</p>
        <p className="lc-muted">You can still search ancestors and inspect kinship paths in the panel.</p>
      </div>
    );
  }

  return (
    <div className="lc-canvas-host" ref={hostRef} aria-label="Interactive 3D Lane Family Constellation">
      {hover && (
        <div
          className="lc-hover-tooltip"
          style={{ left: `${hover.x}px`, top: `${hover.y}px` }}
        >
          <div className="lc-tt-name">{hover.node.name}</div>
          <div className="lc-tt-meta">
            {hover.node.birthYearRaw || (hover.node.yearEstimated ? `~${hover.node.year}` : hover.node.year)}
            {hover.node.deathYearRaw ? ` – ${hover.node.deathYearRaw}` : ''}
            {hover.node.generation > 0 ? ` · Gen ${hover.node.generation}` : ''}
          </div>
          {hover.node.born && <div className="lc-tt-place">{hover.node.born}</div>}
        </div>
      )}
    </div>
  );
}
