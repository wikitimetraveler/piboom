import * as THREE from 'three';
import { uvFluoresceHex } from './studioSpecs';
import type { PipeConfig, PipeMaterial, PipePattern } from '../types/studio';

interface BuiltPipe {
  group: THREE.Group;
  smokeGroup: THREE.Group;
  materials: THREE.MeshPhysicalMaterial[];
  updateLighting: (uvOn: boolean, uvIntensity: number) => void;
  updateSmoke: (timeSec: number) => void;
}

/**
 * Loft a closed circular/elliptical tube along a 3D spline with a variable radius function.
 * Produces clean continuous UVs so swirl/wig-wag/briar textures wrap seamlessly.
 */
function createLoftedTube(
  curve: THREE.Curve<THREE.Vector3>,
  radiusFn: (t: number) => number,
  tubularSegments = 64,
  radialSegments = 28,
  capStart = true,
  capEnd = false
): THREE.BufferGeometry {
  const frames = curve.computeFrenetFrames(tubularSegments, false);
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= tubularSegments; i += 1) {
    const t = i / tubularSegments;
    const p = curve.getPointAt(t);
    const n = frames.normals[i];
    const b = frames.binormals[i];
    const r = Math.max(0.015, radiusFn(t));

    for (let j = 0; j <= radialSegments; j += 1) {
      const v = j / radialSegments;
      const theta = v * Math.PI * 2;
      const cos = Math.cos(theta);
      const sin = Math.sin(theta);

      const nx = cos * n.x + sin * b.x;
      const ny = cos * n.y + sin * b.y;
      const nz = cos * n.z + sin * b.z;

      positions.push(p.x + r * nx, p.y + r * ny, p.z + r * nz);
      normals.push(nx, ny, nz);
      uvs.push(t, v);
    }
  }

  const stride = radialSegments + 1;
  for (let i = 0; i < tubularSegments; i += 1) {
    for (let j = 0; j < radialSegments; j += 1) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  if (capStart) {
    const startP = curve.getPointAt(0);
    const startT = frames.tangents[0].clone().negate();
    const centerIdx = positions.length / 3;
    positions.push(startP.x, startP.y, startP.z);
    normals.push(startT.x, startT.y, startT.z);
    uvs.push(0, 0.5);
    for (let j = 0; j < radialSegments; j += 1) {
      indices.push(centerIdx, j, j + 1);
    }
  }

  if (capEnd) {
    const endP = curve.getPointAt(1);
    const endT = frames.tangents[tubularSegments].clone();
    const centerIdx = positions.length / 3;
    const base = tubularSegments * stride;
    positions.push(endP.x, endP.y, endP.z);
    normals.push(endT.x, endT.y, endT.z);
    uvs.push(1, 0.5);
    for (let j = 0; j < radialSegments; j += 1) {
      indices.push(centerIdx, base + j, base + j + 1);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createPatternTextures(
  pattern: PipePattern,
  bodyColor: string,
  swirlColor: string,
  rimColor: string,
  material: PipeMaterial
): { map: THREE.CanvasTexture; emissiveMap: THREE.CanvasTexture } {
  const size = 512;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const ctx = albedoCanvas.getContext('2d')!;

  const uvCanvas = document.createElement('canvas');
  uvCanvas.width = size;
  uvCanvas.height = size;
  const uctx = uvCanvas.getContext('2d')!;

  const bodyUv = uvFluoresceHex(bodyColor, 1);
  const swirlUv = uvFluoresceHex(swirlColor, 1);
  const rimUv = uvFluoresceHex(rimColor, 1);

  ctx.fillStyle = bodyColor;
  ctx.fillRect(0, 0, size, size);

  uctx.fillStyle = material === 'briar' ? '#140806' : bodyUv;
  uctx.fillRect(0, 0, size, size);

  if (pattern === 'spiral') {
    const bands = 10;
    for (let i = -bands; i < bands * 2; i += 1) {
      const y0 = (i / bands) * size;
      ctx.beginPath();
      ctx.moveTo(0, y0);
      ctx.lineTo(size, y0 + size * 0.65);
      ctx.strokeStyle = i % 2 === 0 ? swirlColor : rimColor;
      ctx.lineWidth = i % 2 === 0 ? 18 : 7;
      ctx.stroke();

      uctx.beginPath();
      uctx.moveTo(0, y0);
      uctx.lineTo(size, y0 + size * 0.65);
      uctx.strokeStyle = i % 2 === 0 ? swirlUv : rimUv;
      uctx.lineWidth = i % 2 === 0 ? 22 : 9;
      uctx.stroke();
    }
  } else if (pattern === 'wigwag') {
    for (let x = 0; x < size; x += 28) {
      ctx.beginPath();
      uctx.beginPath();
      for (let y = 0; y <= size; y += 8) {
        const offset = Math.sin((y / size) * Math.PI * 6) * 26;
        if (y === 0) {
          ctx.moveTo(x + offset, y);
          uctx.moveTo(x + offset, y);
        } else {
          ctx.lineTo(x + offset, y);
          uctx.lineTo(x + offset, y);
        }
      }
      ctx.strokeStyle = (x / 28) % 2 === 0 ? swirlColor : rimColor;
      ctx.lineWidth = 10;
      ctx.stroke();

      uctx.strokeStyle = (x / 28) % 2 === 0 ? swirlUv : rimUv;
      uctx.lineWidth = 12;
      uctx.stroke();
    }
  } else if (pattern === 'raked') {
    for (let row = 0; row < 16; row += 1) {
      const yBase = (row / 16) * size;
      ctx.beginPath();
      uctx.beginPath();
      for (let x = 0; x <= size; x += 8) {
        const wave = Math.cos((x / size) * Math.PI * 8 + row * 0.5) * 18;
        if (x === 0) {
          ctx.moveTo(x, yBase + wave);
          uctx.moveTo(x, yBase + wave);
        } else {
          ctx.lineTo(x, yBase + wave);
          uctx.lineTo(x, yBase + wave);
        }
      }
      ctx.strokeStyle = row % 2 === 0 ? swirlColor : rimColor;
      ctx.lineWidth = 9;
      ctx.stroke();

      uctx.strokeStyle = row % 2 === 0 ? swirlUv : rimUv;
      uctx.lineWidth = 10;
      uctx.stroke();
    }
  } else if (pattern === 'dichro') {
    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, bodyColor);
    grad.addColorStop(0.5, swirlColor);
    grad.addColorStop(1, rimColor);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    const ugrad = ctx.createLinearGradient(0, 0, size, size);
    ugrad.addColorStop(0, bodyUv);
    ugrad.addColorStop(0.5, swirlUv);
    ugrad.addColorStop(1, rimUv);
    uctx.fillStyle = ugrad;
    uctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 160; i += 1) {
      const sx = (i * 197 + 13) % size;
      const sy = (i * 331 + 29) % size;
      const sr = 2 + (i % 4) * 1.6;
      ctx.fillStyle = i % 3 === 0 ? '#ffffff' : rimColor;
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();

      uctx.fillStyle = i % 2 === 0 ? '#ffffff' : rimUv;
      uctx.beginPath();
      uctx.arc(sx, sy, sr * 1.25, 0, Math.PI * 2);
      uctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (pattern === 'dots') {
    for (let r = 0; r < 10; r += 1) {
      for (let c = 0; c < 10; c += 1) {
        const dx = (c + (r % 2) * 0.5) * (size / 10);
        const dy = r * (size / 10) + 20;
        ctx.fillStyle = (r + c) % 2 === 0 ? swirlColor : rimColor;
        ctx.beginPath();
        ctx.arc(dx, dy, 13, 0, Math.PI * 2);
        ctx.fill();

        uctx.fillStyle = (r + c) % 2 === 0 ? swirlUv : rimUv;
        uctx.beginPath();
        uctx.arc(dx, dy, 16, 0, Math.PI * 2);
        uctx.fill();
      }
    }
  } else if (pattern === 'briar-wood') {
    for (let i = 0; i < 72; i += 1) {
      const y = (i / 72) * size;
      ctx.beginPath();
      for (let x = 0; x <= size; x += 12) {
        const grain = Math.sin(x * 0.03 + i * 0.45) * 9 + Math.cos(x * 0.014 - i * 0.2) * 6;
        if (x === 0) ctx.moveTo(x, y + grain);
        else ctx.lineTo(x, y + grain);
      }
      ctx.strokeStyle = i % 3 === 0 ? '#3a1b0d' : '#5e2c14';
      ctx.lineWidth = i % 5 === 0 ? 5 : 2.5;
      ctx.globalAlpha = 0.55;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // Slight warm highlight streaks
    uctx.fillStyle = '#0e0706';
    uctx.fillRect(0, 0, size, size);
  }

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;

  const emissiveMap = new THREE.CanvasTexture(uvCanvas);
  emissiveMap.wrapS = THREE.RepeatWrapping;
  emissiveMap.wrapT = THREE.RepeatWrapping;
  emissiveMap.colorSpace = THREE.SRGBColorSpace;

  return { map, emissiveMap };
}

function makeMaterial(
  config: PipeConfig,
  map: THREE.CanvasTexture,
  emissiveMap: THREE.CanvasTexture
): THREE.MeshPhysicalMaterial {
  const mat = config.material;
  const isWood = mat === 'briar';
  const isCeramic = mat === 'ceramic';
  const isUranium = mat === 'uranium' || mat === 'illuminati';

  return new THREE.MeshPhysicalMaterial({
    map,
    emissive: new THREE.Color(config.uvReactive ? (isWood ? '#ff8a2a' : '#ffffff') : '#000000'),
    emissiveMap: config.uvReactive ? emissiveMap : null,
    emissiveIntensity: config.uvReactive ? (isUranium ? 1.05 : isWood ? 0.14 : 0.75) : 0,
    roughness: isWood ? 0.42 : isCeramic ? 0.24 : 0.08,
    metalness: isWood ? 0.02 : isCeramic ? 0.08 : 0.06,
    clearcoat: isWood ? 0.35 : 1.0,
    clearcoatRoughness: isWood ? 0.35 : 0.05,
    transmission: !isWood && !isCeramic ? (isUranium ? 0.26 : 0.34) : 0,
    thickness: config.thickness * 1.1,
    ior: 1.52,
    reflectivity: 0.9,
  });
}

function addBowlCavity(
  group: THREE.Group,
  pos: THREE.Vector3,
  radius: number,
  rotX = 0,
  rotZ = 0
) {
  const cavityMat = new THREE.MeshStandardMaterial({
    color: '#0e0a12',
    roughness: 0.92,
    metalness: 0.05,
  });
  const cavityGeo = new THREE.CylinderGeometry(radius * 0.62, radius * 0.35, radius * 0.55, 24);
  const cavity = new THREE.Mesh(cavityGeo, cavityMat);
  cavity.position.copy(pos);
  cavity.rotation.set(rotX, 0, rotZ);
  group.add(cavity);
}

function addRimRing(
  group: THREE.Group,
  pos: THREE.Vector3,
  radius: number,
  rimMat: THREE.MeshPhysicalMaterial,
  rotX = Math.PI / 2,
  rotZ = 0
) {
  const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, radius * 0.16, 16, 36), rimMat);
  ring.position.copy(pos);
  ring.rotation.set(rotX, 0, rotZ);
  group.add(ring);
}

function addCarbPort(
  group: THREE.Group,
  bowlCenter: THREE.Vector3,
  bowlRadius: number,
  carbSide: PipeConfig['carbSide'],
  rimMat: THREE.MeshPhysicalMaterial
) {
  if (carbSide === 'none') return;
  const carbGroup = new THREE.Group();
  const hole = new THREE.Mesh(
    new THREE.CircleGeometry(bowlRadius * 0.17, 16),
    new THREE.MeshBasicMaterial({ color: '#050208' })
  );
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(bowlRadius * 0.18, bowlRadius * 0.045, 10, 20),
    rimMat
  );
  carbGroup.add(ring);
  hole.position.z = 0.008;
  carbGroup.add(hole);

  if (carbSide === 'left') {
    carbGroup.position.set(bowlCenter.x, bowlCenter.y - bowlRadius * 0.08, bowlCenter.z + bowlRadius * 0.94);
  } else if (carbSide === 'right') {
    carbGroup.position.set(bowlCenter.x, bowlCenter.y - bowlRadius * 0.08, bowlCenter.z - bowlRadius * 0.94);
    carbGroup.rotation.y = Math.PI;
  } else {
    carbGroup.position.set(bowlCenter.x + bowlRadius * 0.96, bowlCenter.y - bowlRadius * 0.05, bowlCenter.z);
    carbGroup.rotation.y = Math.PI / 2;
  }
  group.add(carbGroup);
}

function addDecorations(
  group: THREE.Group,
  config: PipeConfig,
  bowlCenter: THREE.Vector3,
  bowlRadius: number,
  rimMat: THREE.MeshPhysicalMaterial,
  curve: THREE.Curve<THREE.Vector3> | null
) {
  if (config.mariaRings && curve) {
    for (const t of [0.22, 0.36, 0.52]) {
      const p = curve.getPointAt(t);
      const tangent = curve.getTangentAt(t);
      const torus = new THREE.Mesh(
        new THREE.TorusGeometry(0.2 * config.thickness, 0.055 * config.thickness, 14, 28),
        rimMat
      );
      torus.position.copy(p);
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), tangent);
      torus.quaternion.copy(q);
      group.add(torus);
    }
  }

  if (config.horns) {
    for (const side of [-1, 1]) {
      const hCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(bowlCenter.x + 0.1, bowlCenter.y - 0.1, bowlCenter.z + side * bowlRadius * 0.72),
        new THREE.Vector3(bowlCenter.x - 0.25, bowlCenter.y + 0.35, bowlCenter.z + side * (bowlRadius + 0.38)),
        new THREE.Vector3(bowlCenter.x - 0.6, bowlCenter.y + 0.85, bowlCenter.z + side * (bowlRadius + 0.18)),
      ]);
      const hornGeo = createLoftedTube(hCurve, (t) => 0.16 * (1 - t * 0.86), 24, 14, false, true);
      group.add(new THREE.Mesh(hornGeo, rimMat));
    }
  }

  if (config.opalMarble) {
    const opalMat = new THREE.MeshPhysicalMaterial({
      color: '#a8f8ff',
      emissive: config.uvReactive ? new THREE.Color('#00f5ff') : new THREE.Color('#000000'),
      emissiveIntensity: config.uvReactive ? 0.9 : 0,
      roughness: 0.06,
      clearcoat: 1,
      iridescence: 1,
      iridescenceIOR: 1.8,
    });
    const marble = new THREE.Mesh(new THREE.SphereGeometry(bowlRadius * 0.32, 24, 24), opalMat);
    marble.position.set(
      bowlCenter.x - bowlRadius * 0.15,
      bowlCenter.y + 0.05,
      bowlCenter.z + bowlRadius * 0.96
    );
    group.add(marble);
  }
}

function createSmokeGroup(origin: THREE.Vector3): THREE.Group {
  const smokeGroup = new THREE.Group();
  const puffs = 7;
  for (let i = 0; i < puffs; i += 1) {
    const mat = new THREE.MeshBasicMaterial({
      color: i % 2 === 0 ? '#d8b4ff' : '#9cf8ff',
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.18 + i * 0.04, 14, 14), mat);
    mesh.userData = {
      phase: (i / puffs) * Math.PI * 2,
      index: i,
      originX: origin.x,
      originY: origin.y,
      originZ: origin.z,
    };
    smokeGroup.add(mesh);
  }
  return smokeGroup;
}

export function buildPipe(config: PipeConfig): BuiltPipe {
  const group = new THREE.Group();
  const { map, emissiveMap } = createPatternTextures(
    config.pattern,
    config.bodyColor,
    config.swirlColor,
    config.rimColor,
    config.material
  );

  const bodyMat = makeMaterial(config, map, emissiveMap);
  const rimMat = new THREE.MeshPhysicalMaterial({
    color: config.rimColor,
    emissive: new THREE.Color(config.uvReactive ? uvFluoresceHex(config.rimColor, 1) : '#000000'),
    emissiveIntensity: config.uvReactive ? 0.85 : 0,
    roughness: config.material === 'briar' ? 0.32 : 0.1,
    metalness: config.material === 'briar' ? 0.65 : 0.08,
    clearcoat: 1,
  });

  const materials = [bodyMat, rimMat];
  const len = config.length;
  const bowlScale = config.bowlSize;
  const thick = config.thickness;
  const bend = config.curve;

  let bowlCenter = new THREE.Vector3(1.25 * len, 0.2, 0);
  let bowlTop = new THREE.Vector3(1.25 * len, 0.8, 0);
  let bowlRadius = 0.62 * bowlScale;
  let mainCurve: THREE.Curve<THREE.Vector3> | null = null;

  if (config.style === 'spoon') {
    mainCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.1 * len, 0.08 + bend * 0.22, 0),
      new THREE.Vector3(-0.9 * len, -0.04 - bend * 0.12, 0),
      new THREE.Vector3(0.45 * len, 0.02 + bend * 0.12, 0),
      new THREE.Vector3(1.32 * len, 0.16, 0),
    ]);
    const tubeGeo = createLoftedTube(
      mainCurve,
      (t) => {
        if (t < 0.08) return (0.28 - t * 0.6) * thick;
        if (t < 0.58) return (0.2 + (t - 0.08) * 0.22) * thick;
        const k = (t - 0.58) / 0.42;
        return (0.31 + Math.sin(k * Math.PI * 0.88) * 0.38 * bowlScale) * thick;
      },
      72,
      32,
      true,
      true
    );
    group.add(new THREE.Mesh(tubeGeo, bodyMat));

    bowlCenter = new THREE.Vector3(1.08 * len, 0.18, 0);
    bowlRadius = 0.64 * bowlScale * thick;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(bowlRadius, 32, 24), bodyMat);
    bulb.position.copy(bowlCenter);
    bulb.scale.set(1.15, 0.88, 1.0);
    group.add(bulb);

    bowlTop = new THREE.Vector3(bowlCenter.x, bowlCenter.y + bowlRadius * 0.72, 0);
    addBowlCavity(group, new THREE.Vector3(bowlCenter.x, bowlCenter.y + bowlRadius * 0.44, 0), bowlRadius);
    addRimRing(group, new THREE.Vector3(bowlCenter.x, bowlCenter.y + bowlRadius * 0.68, 0), bowlRadius * 0.62, rimMat);
    addCarbPort(group, bowlCenter, bowlRadius, config.carbSide, rimMat);

    // Flared mouthpiece ring
    const mp = mainCurve.getPointAt(0);
    addRimRing(group, mp, 0.26 * thick, rimMat, 0, Math.PI / 2);
  } else if (config.style === 'sherlock') {
    mainCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.1 * len, 1.05 + bend * 0.45, 0),
      new THREE.Vector3(-1.2 * len, 0.85 + bend * 0.3, 0),
      new THREE.Vector3(-0.3 * len, -0.58 - bend * 0.28, 0),
      new THREE.Vector3(0.7 * len, -0.78, 0),
      new THREE.Vector3(1.22 * len, -0.25, 0),
      new THREE.Vector3(1.22 * len, 0.72 * bowlScale, 0),
    ]);
    const tubeGeo = createLoftedTube(
      mainCurve,
      (t) => {
        if (t < 0.72) return (0.2 + Math.pow(t, 1.4) * 0.22) * thick;
        const k = (t - 0.72) / 0.28;
        return (0.42 + Math.sin(k * Math.PI * 0.7) * 0.22 * bowlScale) * thick;
      },
      76,
      30,
      true,
      true
    );
    group.add(new THREE.Mesh(tubeGeo, bodyMat));

    bowlCenter = new THREE.Vector3(1.22 * len, 0.16, 0);
    bowlRadius = 0.62 * bowlScale * thick;
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(bowlRadius * 0.92, bowlRadius * 0.68, 1.38 * bowlScale, 32),
      bodyMat
    );
    cup.position.copy(bowlCenter);
    group.add(cup);

    bowlTop = new THREE.Vector3(bowlCenter.x, bowlCenter.y + 0.72 * bowlScale, 0);
    addBowlCavity(group, new THREE.Vector3(bowlCenter.x, bowlCenter.y + 0.56 * bowlScale, 0), bowlRadius);
    addRimRing(group, bowlTop, bowlRadius * 0.86, rimMat);
    addCarbPort(group, bowlCenter, bowlRadius, config.carbSide, rimMat);

    // Foot base
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, 0.18, 24), rimMat);
    foot.position.set(1.22 * len, -0.68 * bowlScale, 0);
    group.add(foot);

    // Rounded mouthpiece lip
    const mp = mainCurve.getPointAt(0);
    const mpT = mainCurve.getTangentAt(0);
    const mpLip = new THREE.Mesh(new THREE.TorusGeometry(0.19 * thick, 0.045 * thick, 12, 24), rimMat);
    mpLip.position.copy(mp);
    mpLip.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), mpT);
    group.add(mpLip);
  } else if (config.style === 'churchwarden') {
    mainCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-3.3 * len, 0.85 + bend * 0.45, 0),
      new THREE.Vector3(-2.0 * len, 0.22 + bend * 0.15, 0),
      new THREE.Vector3(-0.6 * len, -0.52 - bend * 0.22, 0),
      new THREE.Vector3(0.75 * len, -0.58, 0),
      new THREE.Vector3(1.55 * len, -0.15, 0),
    ]);
    const tubeGeo = createLoftedTube(
      mainCurve,
      (t) => (0.14 + Math.pow(t, 1.6) * 0.22) * thick,
      80,
      26,
      true,
      true
    );
    group.add(new THREE.Mesh(tubeGeo, bodyMat));

    bowlCenter = new THREE.Vector3(1.65 * len, 0.35, 0);
    bowlRadius = 0.58 * bowlScale * thick;
    const tulip = new THREE.Mesh(
      new THREE.CylinderGeometry(bowlRadius * 1.05, bowlRadius * 0.56, 1.32 * bowlScale, 32),
      bodyMat
    );
    tulip.position.copy(bowlCenter);
    group.add(tulip);

    bowlTop = new THREE.Vector3(bowlCenter.x, bowlCenter.y + 0.68 * bowlScale, 0);
    addBowlCavity(group, new THREE.Vector3(bowlCenter.x, bowlCenter.y + 0.52 * bowlScale, 0), bowlRadius);
    addRimRing(group, bowlTop, bowlRadius * 0.96, rimMat);
    addCarbPort(group, bowlCenter, bowlRadius, config.carbSide, rimMat);

    // Rounded mouthpiece lip
    const mp = mainCurve.getPointAt(0);
    const mpT = mainCurve.getTangentAt(0);
    const mpLip = new THREE.Mesh(new THREE.TorusGeometry(0.135 * thick, 0.036 * thick, 12, 24), rimMat);
    mpLip.position.copy(mp);
    mpLip.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), mpT);
    group.add(mpLip);
  } else if (config.style === 'billiard') {
    // Classic heritage briar pipe + dark vulcanite stem + brass collar band
    const shankCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, -0.22, 0),
      new THREE.Vector3(1.15 * len, -0.22, 0),
    ]);
    const shankGeo = createLoftedTube(shankCurve, () => 0.27 * thick, 24, 24, true, true);
    group.add(new THREE.Mesh(shankGeo, bodyMat));

    const bandMat = new THREE.MeshStandardMaterial({
      color: config.swirlColor,
      metalness: 0.92,
      roughness: 0.18,
    });
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.285 * thick, 0.285 * thick, 0.22, 28), bandMat);
    band.rotation.z = Math.PI / 2;
    band.position.set(-0.04, -0.22, 0);
    group.add(band);

    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.15 * len, -0.22 - bend * 0.28, 0),
      new THREE.Vector3(-1.05 * len, -0.22 - bend * 0.08, 0),
      new THREE.Vector3(-0.08, -0.22, 0),
    ]);
    const vulcaniteMat = new THREE.MeshPhysicalMaterial({
      color: config.rimColor,
      roughness: 0.18,
      clearcoat: 0.9,
      metalness: 0.12,
    });
    const stemGeo = createLoftedTube(
      stemCurve,
      (t) => (0.14 + t * 0.125) * thick,
      42,
      22,
      true,
      true
    );
    group.add(new THREE.Mesh(stemGeo, vulcaniteMat));
    mainCurve = stemCurve;

    bowlCenter = new THREE.Vector3(1.22 * len, 0.28, 0);
    bowlRadius = 0.6 * bowlScale * thick;
    const bowl = new THREE.Mesh(
      new THREE.CylinderGeometry(bowlRadius, bowlRadius * 0.92, 1.38 * bowlScale, 36),
      bodyMat
    );
    bowl.position.copy(bowlCenter);
    group.add(bowl);

    const heel = new THREE.Mesh(new THREE.SphereGeometry(bowlRadius * 0.91, 28, 18), bodyMat);
    heel.position.set(bowlCenter.x, bowlCenter.y - 0.64 * bowlScale, 0);
    heel.scale.set(1, 0.45, 1);
    group.add(heel);

    bowlTop = new THREE.Vector3(bowlCenter.x, bowlCenter.y + 0.72 * bowlScale, 0);
    addBowlCavity(group, new THREE.Vector3(bowlCenter.x, bowlCenter.y + 0.56 * bowlScale, 0), bowlRadius);
    addRimRing(group, bowlTop, bowlRadius * 0.94, rimMat);
  } else if (config.style === 'chillum') {
    mainCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.9 * len, 0, 0),
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(1.7 * len, 0, 0),
    ]);
    const tubeGeo = createLoftedTube(
      mainCurve,
      (t) => (0.24 + t * 0.26 * bowlScale) * thick,
      48,
      30,
      true,
      true
    );
    group.add(new THREE.Mesh(tubeGeo, bodyMat));
    bowlCenter = new THREE.Vector3(1.68 * len, 0, 0);
    bowlRadius = 0.52 * bowlScale * thick;
    bowlTop = new THREE.Vector3(1.8 * len, 0.35, 0);
    addBowlCavity(group, new THREE.Vector3(1.56 * len, 0, 0), bowlRadius, 0, Math.PI / 2);
    addRimRing(group, new THREE.Vector3(1.7 * len, 0, 0), bowlRadius * 0.96, rimMat, 0, Math.PI / 2);
  } else {
    // steamroller: bold open barrel + top bowl turret
    mainCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.3 * len, 0, 0),
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(2.2 * len, 0, 0),
    ]);
    const barrelGeo = createLoftedTube(mainCurve, () => 0.52 * thick, 48, 32, false, false);
    group.add(new THREE.Mesh(barrelGeo, bodyMat));

    addRimRing(group, new THREE.Vector3(-2.3 * len, 0, 0), 0.52 * thick, rimMat, 0, Math.PI / 2);
    addRimRing(group, new THREE.Vector3(2.2 * len, 0, 0), 0.52 * thick, rimMat, 0, Math.PI / 2);

    bowlCenter = new THREE.Vector3(1.15 * len, 0.72 * bowlScale, 0);
    bowlRadius = 0.52 * bowlScale * thick;
    const turret = new THREE.Mesh(
      new THREE.CylinderGeometry(bowlRadius * 1.04, bowlRadius * 0.62, 0.96 * bowlScale, 28),
      bodyMat
    );
    turret.position.copy(bowlCenter);
    group.add(turret);

    bowlTop = new THREE.Vector3(bowlCenter.x, bowlCenter.y + 0.52 * bowlScale, 0);
    addBowlCavity(group, new THREE.Vector3(bowlCenter.x, bowlCenter.y + 0.36 * bowlScale, 0), bowlRadius);
    addRimRing(group, bowlTop, bowlRadius * 0.98, rimMat);
  }

  addDecorations(group, config, bowlCenter, bowlRadius, rimMat, mainCurve);

  const smokeGroup = createSmokeGroup(bowlTop);
  smokeGroup.visible = config.smokeWisps;
  group.add(smokeGroup);

  const updateLighting = (uvOn: boolean, uvIntensity: number) => {
    const t = uvOn && config.uvReactive ? Math.max(0, Math.min(1, uvIntensity)) : 0;
    if (config.material === 'briar') {
      bodyMat.emissiveIntensity = t * 0.16;
      rimMat.emissiveIntensity = t * 0.45;
    } else if (config.material === 'uranium' || config.material === 'illuminati') {
      bodyMat.emissiveIntensity = 0.1 + t * 1.55;
      rimMat.emissiveIntensity = 0.12 + t * 1.45;
    } else {
      bodyMat.emissiveIntensity = 0.04 + t * 0.95;
      rimMat.emissiveIntensity = 0.06 + t * 1.1;
    }
  };

  const updateSmoke = (timeSec: number) => {
    if (!smokeGroup.visible) return;
    smokeGroup.children.forEach((child) => {
      const mesh = child as THREE.Mesh;
      const { phase, originX, originY, originZ } = mesh.userData as {
        phase: number;
        originX: number;
        originY: number;
        originZ: number;
      };
      const cycle = ((timeSec * 0.42 + phase / (Math.PI * 2)) % 1 + 1) % 1;
      mesh.position.set(
        originX + Math.sin(cycle * 5 + phase) * 0.24 * cycle,
        originY + 0.12 + cycle * 2.1,
        originZ + Math.cos(cycle * 4 + phase) * 0.18 * cycle
      );
      const scale = 0.6 + cycle * 2.0;
      mesh.scale.setScalar(scale);
      const mat = mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.sin(cycle * Math.PI) * 0.24;
    });
  };

  return { group, smokeGroup, materials, updateLighting, updateSmoke };
}

export function disposePipeGroup(group: THREE.Group) {
  const textures = new Set<THREE.Texture>();
  const materials = new Set<THREE.Material>();

  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry?.dispose();
      const matList = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of matList) {
        if (!m) continue;
        materials.add(m);
        if ('map' in m && m.map instanceof THREE.Texture) textures.add(m.map);
        if ('emissiveMap' in m && m.emissiveMap instanceof THREE.Texture) {
          textures.add(m.emissiveMap);
        }
      }
    }
  });

  textures.forEach((t) => t.dispose());
  materials.forEach((m) => m.dispose());
}
