/**
 * Procedural industrial Reverse Osmosis skid, built with plain three.js.
 *
 * Components modelled (approximate real-world proportions, metres):
 *  - stainless steel skid frame with feet and cross-members
 *  - 6 horizontal FRP membrane pressure vessels (2 × 3 rack) with end caps and straps
 *  - 2 cartridge filter housings with domed lids and clamp bands
 *  - vertical multistage high-pressure pump with finned motor
 *  - feed / high-pressure / permeate / concentrate piping, headers and ball valves
 *  - pressure gauges with dial faces, rotameter flow meters
 *  - control panel with HMI screen, indicator lamps and emergency stop
 *
 * No external model files or HDRs are loaded (works offline and under strict CSP).
 */
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type PartKey = "vessels" | "pump" | "cartridge" | "panel" | "gauges";
export type HotspotScreen = { key: PartKey; x: number; y: number; front: boolean };
export type SceneColors = { accent: string; secondary: string; deep: string; onDeep: string };

export type RoSceneOptions = {
  colors: SceneColors;
  reducedMotion: boolean;
  quality: "high" | "low";
  interactive: boolean;
  /** horizontal shift of the subject inside the canvas, -0.5..0.5 (fraction of width) */
  shift?: number;
  onHotspots?: (h: HotspotScreen[]) => void;
  onReady?: () => void;
};

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export function createRoScene(canvas: HTMLCanvasElement, opts: RoSceneOptions) {
  const high = opts.quality === "high";
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: high ? "high-performance" : "low-power" });
  // pixel-ratio cap: crisp on desktop, affordable on phones (DPR 3 would be ~4x the pixels)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, high ? 1.75 : 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = high;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.75;

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
  const home = V(-6.3, 3.0, 7.7);
  camera.position.copy(home);

  // ---------------------------------------------------------------- materials
  const mats: THREE.Material[] = [];
  const std = (p: THREE.MeshStandardMaterialParameters) => {
    const m = new THREE.MeshStandardMaterial(p);
    mats.push(m);
    return m;
  };
  const phys = (p: THREE.MeshPhysicalMaterialParameters) => {
    const m = new THREE.MeshPhysicalMaterial(p);
    mats.push(m);
    return m;
  };
  // brushed-metal roughness texture (procedural): gives stainless parts a believable grain
  const canvasTex = (w: number, h: number, draw: (x: CanvasRenderingContext2D) => void, srgb = false) => {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    draw(c.getContext("2d")!);
    const t = new THREE.CanvasTexture(c);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    texs.push(t);
    return t;
  };
  const texs: THREE.Texture[] = [];
  const brushed = high
    ? canvasTex(256, 256, (x) => {
        x.fillStyle = "#8a8a8a"; x.fillRect(0, 0, 256, 256);
        for (let i = 0; i < 1400; i++) {
          const v = 110 + Math.random() * 60;
          x.strokeStyle = `rgba(${v},${v},${v},0.35)`;
          x.lineWidth = Math.random() < 0.9 ? 1 : 2;
          const y = Math.random() * 256;
          x.beginPath(); x.moveTo(0, y); x.lineTo(256, y + (Math.random() - 0.5) * 2); x.stroke();
        }
      })
    : null;
  if (brushed) { brushed.wrapS = brushed.wrapT = THREE.RepeatWrapping; brushed.repeat.set(2, 2); }
  const steel = (tint = 0xd2d7dc) => std({ color: tint, metalness: 1, roughness: 0.34, roughnessMap: brushed });
  const darkSteel = std({ color: 0x5f666e, metalness: 0.9, roughness: 0.45 });
  const frameMat = steel(0xc5cbd1);
  const pipeMat = steel(0xdde1e5);

  // ---------------------------------------------------------------- helpers
  const root = new THREE.Group();
  scene.add(root);
  const parts: Record<PartKey, THREE.Group> = {
    vessels: new THREE.Group(), pump: new THREE.Group(), cartridge: new THREE.Group(), panel: new THREE.Group(), gauges: new THREE.Group(),
  };
  Object.values(parts).forEach((g) => root.add(g));
  const misc = new THREE.Group();
  root.add(misc);

  const seg = opts.quality === "high" ? 32 : 18;
  const geoCache = new Map<string, THREE.BufferGeometry>();
  const cyl = (rt: number, rb: number, h: number, s = seg) => {
    const k = `c${rt}_${rb}_${h}_${s}`;
    if (!geoCache.has(k)) geoCache.set(k, new THREE.CylinderGeometry(rt, rb, h, s));
    return geoCache.get(k)!;
  };
  const box = (x: number, y: number, z: number) => {
    const k = `b${x}_${y}_${z}`;
    if (!geoCache.has(k)) geoCache.set(k, new THREE.BoxGeometry(x, y, z));
    return geoCache.get(k)!;
  };
  const sph = (r: number) => {
    const k = `s${r}`;
    if (!geoCache.has(k)) geoCache.set(k, new THREE.SphereGeometry(r, seg, Math.max(8, seg / 2)));
    return geoCache.get(k)!;
  };
  const mesh = (g: THREE.BufferGeometry, m: THREE.Material, parent: THREE.Object3D, pos?: THREE.Vector3, shadow = true) => {
    const o = new THREE.Mesh(g, m);
    if (pos) o.position.copy(pos);
    o.castShadow = shadow;
    o.receiveShadow = true;
    parent.add(o);
    return o;
  };
  const up = V(0, 1, 0);
  /** straight pipe run through points with elbow spheres at corners */
  const pipe = (pts: THREE.Vector3[], r: number, m: THREE.Material, parent: THREE.Object3D = misc) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const len = a.distanceTo(b);
      const o = mesh(cyl(r, r, 1, 16), m, parent);
      o.scale.y = len;
      o.position.copy(a).add(b).multiplyScalar(0.5);
      o.quaternion.setFromUnitVectors(up, b.clone().sub(a).normalize());
      if (i > 0) mesh(sph(r * 1.18), m, parent, a);
    }
    // flanges at ends
    for (const [p, q] of [[pts[0], pts[1]], [pts[pts.length - 1], pts[pts.length - 2]]] as const) {
      const f = mesh(cyl(r * 1.55, r * 1.55, r * 0.6, 16), m, parent, p);
      f.quaternion.setFromUnitVectors(up, q.clone().sub(p).normalize());
    }
  };
  const beam = (a: THREE.Vector3, b: THREE.Vector3, t = 0.07) => {
    const d = b.clone().sub(a);
    const o = mesh(box(t, t, t), frameMat, misc);
    o.position.copy(a).add(b).multiplyScalar(0.5);
    o.scale.set(Math.abs(d.x) / t || 1, Math.abs(d.y) / t || 1, Math.abs(d.z) / t || 1);
  };
  const leverMats = new Map<number, THREE.Material>();
  const leverMat = (c: number) => leverMats.get(c) ?? (leverMats.set(c, std({ color: c, roughness: 0.45, metalness: 0.1 })), leverMats.get(c)!);
  const valve = (p: THREE.Vector3, axis: "x" | "y" | "z", color: number, parent: THREE.Object3D = misc) => {
    const g = new THREE.Group();
    g.position.copy(p);
    const body = mesh(sph(0.055), darkSteel, g);
    body.scale.set(1, 0.85, 0.85);
    const stem = mesh(cyl(0.012, 0.012, 0.07, 10), darkSteel, g, V(0, 0.07, 0));
    stem.castShadow = false;
    const lever = mesh(box(0.16, 0.014, 0.03), leverMat(color), g, V(0.06, 0.105, 0));
    lever.castShadow = false;
    if (axis === "y") g.rotation.z = Math.PI / 2;
    if (axis === "z") g.rotation.y = Math.PI / 2;
    parent.add(g);
  };

  // gauge face texture (shared)
  const gaugeTex = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const x = c.getContext("2d")!;
    x.fillStyle = "#f4f4f1";
    x.beginPath(); x.arc(64, 64, 62, 0, Math.PI * 2); x.fill();
    x.strokeStyle = "#1b1f24"; x.lineWidth = 2;
    for (let i = 0; i <= 20; i++) {
      const a = Math.PI * 0.75 + (i / 20) * Math.PI * 1.5;
      const r1 = i % 5 === 0 ? 42 : 48;
      x.beginPath(); x.moveTo(64 + Math.cos(a) * r1, 64 + Math.sin(a) * r1); x.lineTo(64 + Math.cos(a) * 54, 64 + Math.sin(a) * 54); x.stroke();
    }
    x.strokeStyle = "#c62828"; x.lineWidth = 4;
    x.beginPath(); x.arc(64, 64, 52, Math.PI * 1.95, Math.PI * 2.25); x.stroke();
    x.fillStyle = "#1b1f24"; x.font = "bold 13px monospace"; x.textAlign = "center"; x.fillText("bar", 64, 96);
    x.strokeStyle = "#111"; x.lineWidth = 3;
    x.beginPath(); x.moveTo(64, 64); x.lineTo(64 + Math.cos(Math.PI * 1.6) * 40, 64 + Math.sin(Math.PI * 1.6) * 40); x.stroke();
    x.fillStyle = "#111"; x.beginPath(); x.arc(64, 64, 5, 0, Math.PI * 2); x.fill();
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  const gaugeFace = std({ map: gaugeTex, roughness: 0.25, metalness: 0 });
  const gaugeBezel = steel();
  const gauge = (p: THREE.Vector3, facing: THREE.Vector3, stemFrom?: THREE.Vector3) => {
    const g = new THREE.Group();
    g.position.copy(p);
    const bez = mesh(cyl(0.07, 0.07, 0.035, 28), gaugeBezel, g);
    bez.rotation.x = Math.PI / 2;
    const face = mesh(new THREE.CircleGeometry(0.062, 28), gaugeFace, g, V(0, 0, 0.0185), false);
    face.rotation.z = 0;
    g.lookAt(p.clone().add(facing));
    parts.gauges.add(g);
    if (stemFrom) pipe([stemFrom, p.clone().add(facing.clone().multiplyScalar(-0.03))], 0.011, darkSteel, parts.gauges);
    return g;
  };

  // ---------------------------------------------------------------- frame
  const L = 4.2, W = 1.3, H = 2.05, y0 = 0.12;
  const xs = [-L / 2, L / 2], zs = [-W / 2, W / 2];
  for (const x of xs) for (const z of zs) {
    beam(V(x, y0, z), V(x, H, z));
    mesh(box(0.16, 0.025, 0.16), darkSteel, misc, V(x, 0.0125, z));
    mesh(cyl(0.03, 0.03, y0 - 0.025, 10), darkSteel, misc, V(x, (y0 + 0.025) / 2, z));
  }
  for (const y of [y0, 0.62, H]) for (const z of zs) beam(V(-L / 2, y, z), V(L / 2, y, z));
  for (const y of [y0, H]) for (const x of [...xs, -0.7, 0.7]) beam(V(x, y, -W / 2), V(x, y, W / 2));
  // vessel rack supports
  for (const x of [-1.2, 1.2]) for (const z of zs) beam(V(x, 0.62, z), V(x, H, z), 0.06);
  // base deck plate (chequer plate feel)
  const chequer = canvasTex(128, 128, (x) => {
    x.fillStyle = "#7a7a7a"; x.fillRect(0, 0, 128, 128);
    x.fillStyle = "#e6e6e6";
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      x.save(); x.translate(16 + i * 32, 16 + j * 32); x.rotate((i + j) % 2 ? Math.PI / 4 : -Math.PI / 4);
      x.fillRect(-9, -2.2, 18, 4.4); x.restore();
    }
  });
  chequer.wrapS = chequer.wrapT = THREE.RepeatWrapping;
  chequer.repeat.set(22, 7);
  mesh(box(L - 0.1, 0.018, W - 0.1), std({ color: 0xa3aab1, metalness: 0.85, roughness: 0.5, bumpMap: chequer, bumpScale: 1.2, roughnessMap: chequer }), misc, V(0, y0 + 0.04, 0));

  // ---------------------------------------------------------------- pressure vessels
  const frp = phys({ color: 0xf1f2ef, roughness: 0.42, metalness: 0, clearcoat: 0.85, clearcoatRoughness: 0.16 });
  // drawn rotated: the texture's u runs around the vessel, v along its axis
  const labelTex = canvasTex(128, 512, (x) => {
    x.translate(64, 256); x.rotate(-Math.PI / 2); x.translate(-256, -64);
    x.fillStyle = "#f1f2ef"; x.fillRect(0, 0, 512, 128);
    x.fillStyle = "#e3e6e8"; x.fillRect(40, 22, 432, 84);
    x.strokeStyle = "#c3c9cf"; x.lineWidth = 2; x.strokeRect(40, 22, 432, 84);
    x.fillStyle = "#3b4756"; x.font = "bold 26px Arial, sans-serif"; x.textAlign = "center"; x.fillText("RO PRESSURE VESSEL", 256, 60);
    x.fillStyle = "#6b7682"; x.font = "18px Arial, sans-serif"; x.fillText("8 in  ·  FRP  ·  300 psi", 256, 90);
  }, true);
  labelTex.anisotropy = 4;
  const labelMat = std({ map: labelTex, roughness: 0.5, metalness: 0 });
  // label wrap: open partial cylinder slightly proud of the vessel, facing the viewer (+z)
  const labelGeo = new THREE.CylinderGeometry(0.1157, 0.1157, 0.62, 24, 1, true, -Math.PI * 0.35, Math.PI * 0.7);
  const capMat = steel();
  const vesselLen = 3.6, vR = 0.115;
  const rows = [0.98, 1.36, 1.74], cols = [-0.24, 0.24];
  const vesselEnds: { a: THREE.Vector3; b: THREE.Vector3 }[] = [];
  const boltPts: THREE.Vector3[] = [];
  for (const y of rows) for (const z of cols) {
    const v = mesh(cyl(vR, vR, vesselLen, seg), frp, parts.vessels, V(0, y, z));
    v.rotation.z = Math.PI / 2;
    const lab = mesh(labelGeo, labelMat, parts.vessels, V(-0.55, y, z), false);
    lab.rotation.z = Math.PI / 2; // axis along x, label arc centred on +z (towards the viewer)
    for (const s of [-1, 1]) {
      const cap = mesh(cyl(vR * 1.08, vR * 1.08, 0.08, seg), capMat, parts.vessels, V((s * vesselLen) / 2, y, z));
      cap.rotation.z = Math.PI / 2;
      const ring = mesh(cyl(vR * 1.12, vR * 1.12, 0.02, seg), darkSteel, parts.vessels, V(s * (vesselLen / 2 - 0.06), y, z));
      ring.rotation.z = Math.PI / 2;
      if (high) for (let b = 0; b < 8; b++) {
        const a = (b / 8) * Math.PI * 2;
        boltPts.push(V((s * vesselLen) / 2 + s * 0.045, y + Math.cos(a) * vR * 0.82, z + Math.sin(a) * vR * 0.82));
      }
    }
    // straps to rack
    for (const x of [-1.2, 1.2]) {
      const strap = mesh(new THREE.TorusGeometry(vR * 1.04, 0.012, 8, seg), darkSteel, parts.vessels, V(x, y, z));
      strap.rotation.y = Math.PI / 2;
    }
    vesselEnds.push({ a: V(-vesselLen / 2 - 0.04, y, z), b: V(vesselLen / 2 + 0.04, y, z) });
  }
  if (boltPts.length) {
    const bolts = new THREE.InstancedMesh(cyl(0.011, 0.011, 0.018, 8), darkSteel, boltPts.length);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), Math.PI / 2), one = V(1, 1, 1);
    boltPts.forEach((p, i) => bolts.setMatrixAt(i, m4.compose(p, q, one)));
    parts.vessels.add(bolts);
  }
  // rack cross bars under each row
  for (const y of rows) for (const x of [-1.2, 1.2]) beam(V(x, y - vR - 0.03, -W / 2), V(x, y - vR - 0.03, W / 2), 0.05);

  // headers: high-pressure feed (x-), permeate + concentrate (x+)
  const permeateMat = std({ color: 0x2a74d8, roughness: 0.4, metalness: 0.1 });
  const hpX = -L / 2 + 0.05, outX = L / 2 - 0.05;
  for (const z of cols) {
    pipe([V(hpX - 0.06, rows[0] - 0.22, z), V(hpX - 0.06, rows[2] + 0.12, z)], 0.045, pipeMat);
    pipe([V(outX + 0.06, rows[0] - 0.22, z), V(outX + 0.06, rows[2] + 0.12, z)], 0.04, pipeMat);
  }
  for (const e of vesselEnds) {
    pipe([e.a, V(hpX - 0.06, e.a.y, e.a.z)], 0.03, pipeMat);
    pipe([e.b, V(outX + 0.06, e.b.y, e.b.z)], 0.028, pipeMat);
  }
  // permeate collector (coloured line, front-top)
  pipe([V(L / 2 - 0.3, rows[2] + 0.24, cols[1]), V(L / 2 + 0.22, rows[2] + 0.24, cols[1]), V(L / 2 + 0.22, 0.5, cols[1]), V(L / 2 + 0.22, 0.5, W / 2 + 0.25)], 0.035, permeateMat);
  for (const e of vesselEnds.filter((v) => v.b.z === cols[1]))
    pipe([V(e.b.x - 0.25, e.b.y + vR + 0.02, e.b.z), V(e.b.x - 0.25, rows[2] + 0.24, e.b.z)], 0.018, permeateMat);

  // ---------------------------------------------------------------- cartridge filters
  const cx = 1.55, cz = 0.36;
  for (const [i, x] of [cx - 0.22, cx + 0.22].entries()) {
    const g = parts.cartridge;
    const shell = steel();
    mesh(cyl(0.14, 0.14, 0.82, seg), shell, g, V(x, y0 + 0.12 + 0.41, cz));
    const dome = mesh(new THREE.SphereGeometry(0.14, seg, 12, 0, Math.PI * 2, 0, Math.PI / 2), shell, g, V(x, y0 + 0.12 + 0.82, cz));
    dome.scale.y = 0.55;
    mesh(cyl(0.155, 0.155, 0.05, seg), darkSteel, g, V(x, y0 + 0.12 + 0.8, cz));
    for (const a of [0, 1, 2]) {
      const leg = mesh(cyl(0.015, 0.015, 0.14, 8), darkSteel, g, V(x + Math.cos(a * 2.1) * 0.1, y0 + 0.1, cz + Math.sin(a * 2.1) * 0.1));
      leg.castShadow = false;
    }
    mesh(cyl(0.02, 0.02, 0.1, 10), darkSteel, g, V(x, y0 + 1.03, cz));
    if (i === 0) gauge(V(x, y0 + 1.12, cz + 0.02), V(0.2, 0.25, 1).normalize());
  }
  pipe([V(cx - 0.22, y0 + 0.75, cz - 0.15), V(cx - 0.22, y0 + 0.75, cz - 0.35), V(cx + 0.22, y0 + 0.75, cz - 0.35), V(cx + 0.22, y0 + 0.75, cz - 0.15)], 0.03, pipeMat);
  valve(V(cx, y0 + 0.75, cz - 0.35), "x", 0x2a74d8);

  // ---------------------------------------------------------------- high-pressure pump
  const px = -1.25, pz = 0.3;
  const pg = parts.pump;
  const motorMat = std({ color: 0x1f5f8b, roughness: 0.45, metalness: 0.35 });
  mesh(box(0.5, 0.05, 0.5), darkSteel, pg, V(px, y0 + 0.07, pz));
  mesh(cyl(0.15, 0.17, 0.08, seg), steel(), pg, V(px, y0 + 0.13, pz));
  for (let i = 0; i < 7; i++) {
    mesh(cyl(0.105, 0.105, 0.075, seg), steel(), pg, V(px, y0 + 0.21 + i * 0.08, pz));
    mesh(cyl(0.115, 0.115, 0.012, seg), darkSteel, pg, V(px, y0 + 0.25 + i * 0.08, pz));
  }
  mesh(cyl(0.15, 0.13, 0.1, seg), steel(), pg, V(px, y0 + 0.82, pz));
  mesh(cyl(0.12, 0.12, 0.12, seg), darkSteel, pg, V(px, y0 + 0.93, pz)); // lantern
  const motorY = y0 + 1.22;
  mesh(cyl(0.175, 0.175, 0.46, seg), motorMat, pg, V(px, motorY, pz));
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const fin = mesh(box(0.03, 0.42, 0.012), motorMat, pg, V(px + Math.cos(a) * 0.185, motorY, pz + Math.sin(a) * 0.185), false);
    fin.rotation.y = -a;
  }
  mesh(cyl(0.16, 0.175, 0.08, seg), darkSteel, pg, V(px, motorY + 0.27, pz)); // fan cowl
  mesh(box(0.14, 0.1, 0.1), motorMat, pg, V(px + 0.2, motorY + 0.05, pz)); // terminal box
  // suction from cartridge, discharge to HP header
  pipe([V(cx - 0.22, y0 + 0.3, cz - 0.15), V(cx - 0.22, y0 + 0.3, -0.05), V(px + 0.25, y0 + 0.3, -0.05), V(px + 0.25, y0 + 0.3, pz), V(px + 0.11, y0 + 0.3, pz)], 0.032, pipeMat);
  pipe([V(px - 0.11, y0 + 0.78, pz), V(-L / 2 + 0.3, y0 + 0.78, pz), V(-L / 2 + 0.3, y0 + 0.78, cols[1]), V(hpX - 0.06, y0 + 0.78, cols[1]), V(hpX - 0.06, rows[0] - 0.22, cols[1])], 0.036, pipeMat);
  valve(V(px + 0.45, y0 + 0.3, -0.05), "x", 0xc62828);
  valve(V(-L / 2 + 0.3, y0 + 0.78, (pz + cols[1]) / 2), "z", 0xc62828);
  gauge(V(px - 0.32, y0 + 0.93, pz), V(-0.2, 0.2, 1).normalize(), V(px - 0.32, y0 + 0.78, pz));
  gauge(V(hpX - 0.06, rows[2] + 0.32, cols[1] + 0.06), V(-0.3, 0.1, 1).normalize(), V(hpX - 0.06, rows[2] + 0.12, cols[1]));
  // concentrate line with throttling valve
  pipe([V(outX + 0.06, rows[0] - 0.22, cols[0]), V(outX + 0.06, 0.42, cols[0]), V(outX + 0.06, 0.42, -W / 2 - 0.25)], 0.028, pipeMat);
  valve(V(outX + 0.06, 0.42, -W / 2 + 0.05), "z", 0xc62828);

  // ---------------------------------------------------------------- control panel + flow meters
  const cp = parts.panel;
  const panelX = 0.15, panelZ = W / 2 + 0.16, panelY = 1.05;
  const enclosure = std({ color: 0xd9dbd8, roughness: 0.55, metalness: 0.05 });
  mesh(box(0.72, 0.86, 0.26), enclosure, cp, V(panelX, panelY, panelZ));
  mesh(box(0.74, 0.03, 0.28), enclosure, cp, V(panelX, panelY + 0.445, panelZ + 0.005));
  for (const x of [panelX - 0.3, panelX + 0.3]) beam(V(x, y0, W / 2 + 0.06), V(x, panelY - 0.43, W / 2 + 0.06), 0.05);
  const hmiTex = (() => {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 160;
    const x = c.getContext("2d")!;
    x.fillStyle = "#0b1622"; x.fillRect(0, 0, 256, 160);
    x.fillStyle = "#16324a"; x.fillRect(0, 0, 256, 22);
    x.fillStyle = "#9fd3e6"; x.font = "bold 12px monospace"; x.fillText("RO UNIT  ·  RUN", 10, 15);
    const rowsTxt = [["FEED", 0.62], ["HP", 0.8], ["PERM", 0.48], ["CONC", 0.36]] as const;
    rowsTxt.forEach(([l, v], i) => {
      const y = 44 + i * 28;
      x.fillStyle = "#7f97ab"; x.font = "11px monospace"; x.fillText(l, 10, y + 4);
      x.fillStyle = "#1d3a52"; x.fillRect(64, y - 6, 170, 10);
      x.fillStyle = i === 2 ? "#2fd3c6" : "#5fb1e0"; x.fillRect(64, y - 6, 170 * v, 10);
    });
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  const plateTex = canvasTex(256, 64, (x) => {
    x.fillStyle = "#1c2a38"; x.fillRect(0, 0, 256, 64);
    x.fillStyle = "#e9eef2"; x.font = "bold 30px Arial, sans-serif"; x.textAlign = "center"; x.fillText("ABNOOS", 128, 34);
    x.fillStyle = "#8fa3b5"; x.font = "14px Arial, sans-serif"; x.fillText("RO CONTROL SYSTEM", 128, 54);
  }, true);
  mesh(new THREE.PlaneGeometry(0.3, 0.075), std({ map: plateTex, roughness: 0.4, metalness: 0.3 }), cp, V(panelX, panelY + 0.36, panelZ + 0.131), false);
  // door seam + handle
  mesh(box(0.004, 0.8, 0.004), darkSteel, cp, V(panelX + 0.33, panelY, panelZ + 0.131), false);
  mesh(box(0.018, 0.12, 0.03), darkSteel, cp, V(panelX + 0.3, panelY - 0.02, panelZ + 0.145), false);
  const hmi = mesh(new THREE.PlaneGeometry(0.4, 0.25), std({ map: hmiTex, emissive: 0xffffff, emissiveMap: hmiTex, emissiveIntensity: 0.55, roughness: 0.2 }), cp, V(panelX, panelY + 0.16, panelZ + 0.131), false);
  hmi.castShadow = false;
  const lamp = (x: number, c: number, i = 1.4) => mesh(sph(0.022), std({ color: c, emissive: c, emissiveIntensity: i }), cp, V(x, panelY - 0.1, panelZ + 0.135), false);
  lamp(panelX - 0.2, 0x34c759); lamp(panelX - 0.12, 0xffb020, 0.4); lamp(panelX - 0.04, 0xff3b30, 0.15);
  mesh(cyl(0.045, 0.045, 0.03, 20), std({ color: 0xffd60a, roughness: 0.6 }), cp, V(panelX + 0.18, panelY - 0.1, panelZ + 0.14)).rotation.x = Math.PI / 2;
  mesh(sph(0.035), std({ color: 0xd32f2f, roughness: 0.4 }), cp, V(panelX + 0.18, panelY - 0.1, panelZ + 0.165)).scale.z = 0.6;
  for (let i = 0; i < 3; i++) mesh(cyl(0.018, 0.018, 0.03, 12), darkSteel, cp, V(panelX - 0.2 + i * 0.1, panelY - 0.3, panelZ + 0.14)).rotation.x = Math.PI / 2;
  // rotameters
  const glass = phys({ color: 0xdff3ff, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.35, depthWrite: false });
  const bobMat = std({ color: 0xff7a1a, roughness: 0.5 });
  for (const [i, x] of [panelX + 0.62, panelX + 0.8].entries()) {
    mesh(box(0.1, 0.6, 0.02), enclosure, cp, V(x, panelY, panelZ - 0.08));
    mesh(cyl(0.025, 0.025, 0.46, 16), glass, cp, V(x, panelY, panelZ - 0.04), false);
    mesh(cyl(0.035, 0.035, 0.04, 16), darkSteel, cp, V(x, panelY + 0.25, panelZ - 0.04));
    mesh(cyl(0.035, 0.035, 0.04, 16), darkSteel, cp, V(x, panelY - 0.25, panelZ - 0.04));
    mesh(cyl(0.018, 0.012, 0.03, 12), bobMat, cp, V(x, panelY - 0.05 + i * 0.09, panelZ - 0.04), false);
  }

  // ---------------------------------------------------------------- lights + ground
  const hemi = new THREE.HemisphereLight(0xe4edf5, 0x1a222c, 0.55);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xfff1e0, 2.6);
  key.position.set(-4, 7.5, 5);
  key.castShadow = high;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -3, right: 3, top: 2.6, bottom: -1.6, near: 2, far: 16 });
  key.shadow.bias = -0.0003;
  key.shadow.normalBias = 0.025;
  key.shadow.radius = 3;
  scene.add(key);
  key.target.position.set(0, -0.6, 0);
  scene.add(key.target);
  const fill = new THREE.DirectionalLight(0xdbe7f2, 0.55); // soft front fill, keeps the panel face readable
  fill.position.set(3, 2, 6);
  scene.add(fill);
  const rim = new THREE.DirectionalLight(0x9fe3ea, 1.5);
  rim.position.set(4, 3, -5);
  scene.add(rim);

  const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ opacity: 0.28 }));
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.receiveShadow = true;
  scene.add(shadowPlane);
  const contactTex = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const x = c.getContext("2d")!;
    const g = x.createRadialGradient(64, 64, 4, 64, 64, 64);
    g.addColorStop(0, high ? "rgba(0,0,0,0.5)" : "rgba(0,0,0,0.65)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  })();
  const contact = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 2.8), new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, depthWrite: false }));
  contact.rotation.x = -Math.PI / 2;
  contact.position.y = 0.002;
  scene.add(contact);

  root.position.y = -0.95; // centre the skid vertically around the orbit target
  shadowPlane.position.y = contact.position.y = root.position.y;
  contact.position.y += 0.003;

  // ---------------------------------------------------------------- colours
  const setColors = (c: SceneColors) => {
    motorMat.color.set(c.secondary);
    permeateMat.color.set(c.accent);
    rim.color.set(c.accent).lerp(new THREE.Color(0xffffff), 0.45);
    hemi.groundColor.set(c.deep);
    request();
  };

  // ---------------------------------------------------------------- hotspots
  const hotspotPts: Record<PartKey, THREE.Vector3> = {
    vessels: V(0.4, rows[2] + vR + 0.05, cols[1]),
    pump: V(px, motorY + 0.1, pz + 0.2),
    cartridge: V(cx + 0.22, y0 + 0.95, cz + 0.14),
    panel: V(panelX, panelY + 0.3, panelZ + 0.14),
    gauges: V(hpX - 0.06, rows[2] + 0.32, cols[1] + 0.1),
  };
  const tmp = new THREE.Vector3();
  const camDir = new THREE.Vector3();
  const emitHotspots = () => {
    if (!opts.onHotspots) return;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    camera.getWorldDirection(camDir);
    const out: HotspotScreen[] = [];
    for (const k of Object.keys(hotspotPts) as PartKey[]) {
      tmp.copy(hotspotPts[k]).add(root.position);
      const toPt = tmp.clone().sub(camera.position).normalize();
      // treat a point as "front" when it faces the camera relative to skid centre
      const n = tmp.clone().setY(0).normalize();
      const front = n.dot(camera.position.clone().setY(0).normalize()) > -0.25 || toPt.dot(camDir) < 0;
      tmp.project(camera);
      out.push({ key: k, x: ((tmp.x + 1) / 2) * w, y: ((1 - tmp.y) / 2) * h, front });
    }
    opts.onHotspots(out);
  };

  // ---------------------------------------------------------------- highlight
  // Only materials that belong to exactly one part may glow (shared ones would light up the whole skid).
  const owners = new Map<THREE.Material, Set<string>>();
  const collect = (g: THREE.Object3D, id: string) =>
    g.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.Material | undefined;
      if (m) (owners.get(m) ?? owners.set(m, new Set()).get(m)!).add(id);
    });
  (Object.keys(parts) as PartKey[]).forEach((k) => collect(parts[k], k));
  collect(misc, "misc");
  const partMats = new Map<PartKey, THREE.MeshStandardMaterial[]>();
  (Object.keys(parts) as PartKey[]).forEach((k) => {
    const list: THREE.MeshStandardMaterial[] = [];
    parts[k].traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
      if (m && "emissive" in m && !m.emissiveMap && owners.get(m)?.size === 1 && !list.includes(m)) list.push(m);
    });
    partMats.set(k, list);
  });
  const accentColor = new THREE.Color(opts.colors.accent);
  let highlight: { key: PartKey; t0: number; done: boolean } | null = null;
  const setGlow = (key: PartKey, k: number) => {
    for (const m of partMats.get(key) ?? []) {
      m.emissive.copy(accentColor);
      m.emissiveIntensity = k;
    }
  };
  /** pulse once, then hold a soft glow while the part is selected */
  const applyHighlight = (now: number) => {
    if (!highlight || highlight.done) return false;
    const t = Math.min((now - highlight.t0) / 900, 1);
    setGlow(highlight.key, 0.12 + Math.sin(t * Math.PI) * 0.22);
    if (t >= 1) highlight.done = true;
    return true;
  };

  // ---------------------------------------------------------------- camera + controls
  const target = V(0, 0.05, 0);
  const spherical = new THREE.Spherical().setFromVector3(home.clone().sub(target));
  const FIT_RADIUS = 1.9; // bounding radius of the skid incl. piping (m)
  let controls: OrbitControls | null = null;
  if (opts.interactive) {
    controls = new OrbitControls(camera, canvas);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.rotateSpeed = 0.55;
    controls.minPolarAngle = Math.PI * 0.3;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.target.copy(target);
    controls.addEventListener("start", () => (lastInteract = performance.now()));
    controls.addEventListener("change", () => request());
  }

  let shift = opts.shift ?? 0;
  let lastW = 0, lastH = 0;
  const resize = () => {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
    if (w === lastW && h === lastH) return;
    lastW = w; lastH = h;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = 28;
    // fit the skid to the frame for any aspect ratio (no per-breakpoint magic numbers)
    const vHalf = THREE.MathUtils.degToRad(camera.fov / 2);
    const hHalf = Math.atan(Math.tan(vHalf) * camera.aspect);
    const dist = FIT_RADIUS / Math.sin(Math.min(vHalf, hHalf * 1.08));
    const dir = camera.position.clone().sub(target).normalize();
    spherical.radius = dist;
    if (controls) {
      camera.position.copy(target).add(dir.multiplyScalar(dist));
      controls.update();
    }
    if (shift) camera.setViewOffset(w, h, w * shift, 0, w, h);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    request();
  };

  let raf = 0, running = false, visible = true, lastInteract = -1e9, disposed = false, needs = true, ready = false;
  let start = 0, lastFrame = 0;
  const intro = opts.reducedMotion ? 0 : 1600;
  const minFrameMs = high ? 0 : 1000 / 32; // ~30 fps on phones and low-end devices
  const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

  function placeCamera(theta: number, radiusScale = 1) {
    const s = spherical.clone();
    s.theta += theta;
    s.radius *= radiusScale;
    camera.position.setFromSpherical(s).add(target);
    camera.lookAt(target);
  }

  function request() {
    needs = true;
    if (ready && !running && visible && !disposed) loop();
  }

  function frame(now: number) {
    let animating = false;
    const t = intro ? Math.min((now - start) / intro, 1) : 1;
    if (t < 1) {
      // small settle move only — the model is already complete when it appears
      const e = easeOut(t);
      placeCamera((1 - e) * 0.16, 1 + (1 - e) * 0.05);
      animating = true;
      if (controls && t + 0.0001 >= 1) controls.update();
    } else if (controls) {
      const idle = now - lastInteract > 3500;
      controls.autoRotate = !opts.reducedMotion && idle;
      controls.autoRotateSpeed = 0.3;
      controls.update();
      animating = controls.autoRotate || now - lastInteract < 1200;
    } else if (!opts.reducedMotion) {
      // touch devices: gentle sway around the hero angle (drag is off so the page scrolls)
      placeCamera(Math.sin((now - start - intro) / 6000) * 0.2);
      animating = true;
    } else {
      placeCamera(0);
    }
    if (applyHighlight(now)) animating = true;
    renderer.render(scene, camera);
    emitHotspots();
    return animating;
  }

  function loop() {
    running = true;
    const tick = (now: number) => {
      if (disposed || !visible) return void (running = false);
      if (minFrameMs && now - lastFrame < minFrameMs && !needs) {
        raf = requestAnimationFrame(tick);
        return;
      }
      lastFrame = now;
      const more = frame(now) || needs;
      needs = false;
      if (more) raf = requestAnimationFrame(tick);
      else running = false;
    };
    raf = requestAnimationFrame(tick);
  }

  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting && !document.hidden;
    if (visible) request();
  });
  io.observe(canvas);
  const onVis = () => {
    visible = !document.hidden;
    if (visible) request();
  };
  document.addEventListener("visibilitychange", onVis);
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  setColors(opts.colors);
  resize();
  placeCamera(intro ? 0.16 : 0, intro ? 1.05 : 1);

  // Compile every shader and upload every texture while the canvas is still invisible,
  // render twice (shadow map + final), and only then report ready. This is what stops
  // parts from popping in one by one.
  const finish = () => {
    if (disposed) return;
    renderer.render(scene, camera);
    renderer.render(scene, camera);
    requestAnimationFrame(() => {
      if (disposed) return;
      ready = true;
      start = performance.now();
      opts.onReady?.();
      request();
    });
  };
  const r = renderer as THREE.WebGLRenderer & { compileAsync?: (s: THREE.Object3D, c: THREE.Camera) => Promise<unknown> };
  if (r.compileAsync && renderer.extensions.has("KHR_parallel_shader_compile")) r.compileAsync(scene, camera).then(finish, finish);
  else {
    renderer.compile(scene, camera);
    finish();
  }

  return {
    setColors: (c: SceneColors) => {
      accentColor.set(c.accent);
      setColors(c);
      if (highlight) setGlow(highlight.key, 0.12);
    },
    setShift: (s: number) => {
      shift = s;
      lastW = 0;
      resize();
    },
    focus: (key: PartKey | null) => {
      lastInteract = performance.now();
      if (highlight && highlight.key !== key) setGlow(highlight.key, 0);
      highlight = key ? { key, t0: performance.now(), done: false } : null;
      request();
    },
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      controls?.dispose();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
      });
      geoCache.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      [gaugeTex, hmiTex, contactTex, envTex, ...texs].forEach((t) => t.dispose());
      pmrem.dispose();
      renderer.dispose();
    },
  };
}

export function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch {
    return false;
  }
}
