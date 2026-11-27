// Cast for Alexander at Gaugamela: lit flat sprites drawn from the existing toon.ts patterns (OFFICER for the
// two kings, soldier for both armies, townsfolk for the spike-layers). Red = Macedonian, green = Persian.
// No horses, no bridge, no river: characters are placed on the flat plain by shot. Every frame each character
// asks the pool for a drawing (key + draw call); canvases are shared between soldiers in matching outfits.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, soldier, townsfolk, OFFICER, horse, chariot, fxBurst, fxStars, fxPuff, fxBanner, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import { FPS, D0, FILES, ROW_GAP, SHOTS, marchPhase, smooth, clamp01 } from "./story";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";

// ---------------- canvas pool ----------------
type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };
const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return { cv, tex, w, h };
};
export class Pool {
  private live = new Map<string, Entry>();
  private free: Entry[] = [];
  private reqs: Req[] = [];
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void) {
    const r: Req = { key: `${w}x${h}|${key}`, w, h, k, draw };
    this.reqs.push(r);
    return r;
  }
  flush() {
    const want = new Map<string, Req[]>();
    for (const r of this.reqs) { const l = want.get(r.key); if (l) l.push(r); else want.set(r.key, [r]); }
    for (const [key, e] of this.live) if (!want.has(key)) { this.live.delete(key); this.free.push(e); }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0], i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
        const g = e.cv.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, e.w, e.h); g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g));
        e.tex.needsUpdate = true;
        this.live.set(key, e);
      }
      for (const r of rs) r.tex = e.tex;
    }
    this.reqs = [];
  }
}

// ---------------- sprite meshes ----------------
const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
export const SU = 0.00216; // metres per design unit: 1000 units = 2.16 m
export const SU_SWING = 2.3 / 1830; // kept for API compatibility with story/world; no swing on this field
export const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
export const HORSE = (() => { const g = new THREE.PlaneGeometry(1000 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const CARD = new THREE.PlaneGeometry(1, 1);
const ROOTS = new Set<THREE.Object3D>();

export class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D, geo: THREE.BufferGeometry = BODY) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false;
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
    ROOTS.add(parent);
  }
  bind() { const t = this.r?.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }
}
export class Fx {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; blob: THREE.MeshBasicMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mat.alphaToCoverage = false;
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat);
    this.mesh.visible = false; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  use(soft: boolean) { this.mesh.material = soft ? this.soft : this.mat; }
  bind() {
    const t = this.r?.tex;
    if (!t) return;
    if (this.r!.key.includes("|blob|")) {
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5;
    }
    else { this.mat.map = t; this.soft.map = t; this.mesh.renderOrder = 0; }
  }
}

// ---------------- placements ----------------
export type Place = {
  key: string; draw: (p: Pen) => void; x: number; y: number; z: number;
  scale?: number; mirror?: boolean; yaw?: number; geo?: "body" | "swing" | "horse"; roll?: number; size?: [number, number, number];
};
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean };
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun?: THREE.Vector3 };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 120) => Math.round(v * n) / n;
const vOf = (i: number) => (i * 7 + (i >> 2)) % 4;
const seedOf = (i: number) => ((i * 5 + 3) % 7) + 1;
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

// ---- existing toon patterns, recoloured only through Outfit overrides (no new models) ----
const ALEXANDER: Outfit = { ...OFFICER, jacket: "#b4362e", sash: "#e8c45a", buttons: "#f0d271", cape: "#b4362e" };
const DARIUS: Outfit = { ...OFFICER, hat: "crown", jacket: "#205a3b", dress: "#205a3b", sash: "#d8b35c", buttons: "#e8d58a" };
const MACEDONIAN = [0, 1, 2, 3].map((v) => soldier(v, { jacket: "#a9352c", sash: "#dcbb62", hat: "helm", weapon: "sarissa" }));
const PERSIAN = [0, 1, 2, 3].map((v) => soldier(v, { jacket: "#2f7a49", sash: "#cfa956", hat: "turban", weapon: "shield" }));
const FOLK = [0, 1, 2, 3, 4, 5].map((v) => townsfolk(v));
const ALEX: Who = { i: 99, o: ALEXANDER, okey: "alex_red" };
const DAR: Who = { i: 98, o: DARIUS, okey: "darius_green" };

// ---------------- light ----------------
const SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
const tmp = new THREE.Vector3();
let LNAME: "day" | "golden" = "day";
const sunOf = (root: THREE.Object3D) => {
  let s: THREE.DirectionalLight | null = null;
  root.traverse((o) => { if (!s && o instanceof THREE.DirectionalLight && o.castShadow) s = o; });
  return s as THREE.DirectionalLight | null;
};
const findSun = (cam: CamInfo, out: THREE.Vector3) => {
  if (cam.sun) return out.copy(cam.sun).normalize();
  let best: THREE.DirectionalLight | null = null, err = Infinity;
  for (const r of ROOTS) {
    if (!r.parent) continue;
    const s = sunOf(r);
    if (!s) continue;
    const d = tmp.copy(s.target.position).sub(cam.pos), e = Math.abs(d.dot(cam.right)) / (d.length() || 1);
    if (e < err) { err = e; best = s; }
  }
  return best ? out.copy(best.position).sub(best.target.position).normalize() : out;
};
const light2D = (cam: CamInfo, mirror: boolean) => {
  const sx = SUN.dot(cam.right) * (mirror ? -1 : 1), sy = -SUN.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};
const viewOf = (cam: CamInfo, x: number, z: number, dx: number, dz: number) => {
  const tx = cam.pos.x - x, tz = cam.pos.z - z, tl = Math.hypot(tx, tz) || 1;
  const c = (tx * dx + tz * dz) / tl;
  return { side: c < 0.57, mirror: dx * cam.right.x + dz * cam.right.z < 0, fs: Math.round(Math.sqrt(Math.max(0, 1 - c * c)) * 20) / 20 };
};

// ---------------- life ----------------
const LEAD = 2 / FPS;
const LID = [0.5, 1, 1, 0.5];
/** expression-change blinks, timed to the spoken beats of shots 4-7 */
const SWAPS: Record<number, number[]> = { 4: [18.14, 19.35], 5: [21.58, 22.71], 6: [24.04, 25.86], 7: [33.06, 34.54] };
const lidAt = (t: number, i: number, swaps: number[] = []) => {
  const f = Math.round(t * FPS);
  for (const ts of swaps) { const k = f - Math.round((ts - LEAD) * FPS) + 1; if (k >= 0 && k < 4) return LID[k]; }
  let s = Math.round(-60 * hh(i, 9));
  for (let n = 0; s <= f && n < 400; n++) {
    const k = f - s;
    if (k >= 0 && k < 4) return LID[k];
    s += Math.round(15 + 54 * hh(i * 31 + n, 13));
  }
  return 0;
};
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));

type Who = { i: number; o: Outfit; okey: string };
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, view: { side: boolean; mirror: boolean }, fo: FrontOpts, so: SideOpts, scale = 1): Place & { tierKey: string } => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const mirror = view.side && view.mirror, light = light2D(cam, mirror), seed = seedOf(who.i);
  const f2: FrontOpts = { ...fo, light, seed }, s2: SideOpts = { ...so, light, seed };
  const key = view.side ? `S|${who.okey}|${fkey(s2)}` : `F|${who.okey}|${fkey(f2)}`;
  return {
    key, x, y, z, scale, mirror, tierKey: `${w}`,
    draw: (p) => (view.side ? bodySide(p, who.o, s2) : bodyFront(p, who.o, f2)),
    size: [w, h, k],
  };
};

const CONTACT: Record<"day" | "golden", [number, number, number]> = { day: [0.2, 0.21, 0.33], golden: [0.24, 0.2, 0.33] };
const TAIL: [number, number, number] = [0.42, 0.44, 0.62];
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
export type Stage = { places: Place[]; fx: FxPlace[] };
const blob = (out: Stage, x: number, y: number, z: number, sc = 1, k = 1) => {
  const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
  if (LNAME === "day") {
    const el = Math.asin(Math.min(0.99, Math.max(0.1, SUN.y)));
    const len = Math.min(2.4, Math.max(0.5, 1.6 / Math.tan(el))) * sc, h = len + 0.55 * sc, c = 0.3 * h;
    const tc = hexOf(TAIL, k);
    out.fx.push({ key: `blob|shadow|${tc}`, cw: 128, ch: 256, draw: (p) => fxShadow(p, tc), x: x + ox * c, y: y + 0.018, z: z + oz * c,
      w: 0.72 * sc, h, flat: true, rot });
  }
  const cc = hexOf(CONTACT[LNAME], k);
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x: x + ox * 0.03 * sc, y: y + 0.022, z: z + oz * 0.03 * sc,
    w: 0.52 * sc, h: 0.4 * sc, flat: true, rot });
};

/** place a drawn character with a contact blob; roll is used only for Alexander reclining in shot 14 */
const addPerson = (out: Stage, cam: CamInfo, who: Who, x: number, y: number, z: number,
  fo: FrontOpts, so: SideOpts = {}, view?: { side: boolean; mirror: boolean }, scale = 1, roll = 0, shadow = true) => {
  const v = view ?? viewOf(cam, x, z, 0, 1);
  const p = person(cam, who, x, y, z, v, fo, so, scale);
  if (roll) p.roll = roll;
  out.places.push(p);
  if (shadow) blob(out, x, y, z, scale);
};

/** one shared canvas per coat + rider + gallop phase; distant mounts reuse that texture */
const mountPlace = (cam: CamInfo, x: number, z: number, coat: "brown" | "white", phase: number,
  rider: Outfit | null, okey: string, scale = 1, expr: Expr = "stern", cart = false): Place & { tierKey: string } => {
  const d = cam.pos.distanceTo(tmp.set(x, D0 + 1.2, z)) / scale, [w, h, k] = tier(d);
  const view = viewOf(cam, x, z, 0, 1), mirror = view.side && view.mirror, light = light2D(cam, mirror);
  const beat = Math.min(3, Math.floor((((phase % 1) + 1) % 1) * 4));
  const key = `${cart ? "CH" : "H"}|${coat}|${rider ? okey : "none"}|${beat}|${light}|${mirror ? 1 : 0}`;
  const seed = 4;
  return {
    key, x, y: D0, z, scale, mirror, geo: "horse", tierKey: `${w}`,
    draw: (p) => cart ? chariot(p, { phase, light, seed, rider: rider ?? undefined })
      : horse(p, { phase, coat, light, seed, rider, riderExpr: expr }),
    size: [w, h, k],
  };
};
const addMount = (out: Stage, cam: CamInfo, x: number, z: number, coat: "brown" | "white", phase: number,
  rider: Outfit | null, okey: string, scale = 1, expr: Expr = "stern", cart = false) => {
  out.places.push(mountPlace(cam, x, z, coat, phase, rider, okey, scale, expr, cart));
  blob(out, x, D0, z, scale * (cart ? 1.6 : 1.2));
  {
    const u = q((phase * 2 + 0.25) % 1, 24);
    out.fx.push({ key: `dust${u}`, cw: 300, ch: 300, draw: (p) => fxPuff(p, u), x, y: D0 + 0.1, z: z - 0.8,
      w: 1.2 * scale, h: 0.6 * scale, flat: true, soft: true });
  }
};
/** dust puffs at the marching feet — shots 7, 9, 10 and 11 */
const footDust = (out: Stage, id: number, t: number, x: number, z: number, i: number) => {
  if (id !== 7 && id !== 9 && id !== 10 && id !== 11) return;
  const u = q((t * 3.4 + hh(i, 21)) % 1, 24);
  out.fx.push({ key: `dust${u}`, cw: 300, ch: 300, draw: (p) => fxPuff(p, u), x, y: D0 + 0.08, z,
    w: 0.85, h: 0.45, flat: true, soft: true });
};
/** banners rippling above the ranks; same canvas pattern for both colours */
const rankBanners = (out: Stage, id: number, t: number) => {
  if (![2, 3, 4, 7, 9, 11].includes(id)) return;
  const spots: [number, number, string][] = [[-3.4, 2.4, "#b4362e"], [5.4, 11.5, "#2f7a49"]];
  spots.forEach(([x, z, col], i) => {
    const u = q((t * 0.8 + i * 0.3) % 1, 24);
    out.fx.push({ key: `banner|${col}|${u}`, cw: 400, ch: 500, draw: (p) => fxBanner(p, u, col),
      x, y: D0, z, w: 1.15, h: 1.45 });
  });
};

const exprMarch = (id: number, t: number, i: number): { expr: Expr; look: number } => {
  const lau = i % 3 === 0, whi = i % 5 === 1, L = LEAD;
  switch (id) {
    case 2: return { expr: i % 4 === 3 ? "smile_closed" : "stern", look: 0 };
    case 3: return { expr: i % 2 ? "grin" : "stern", look: 0 };
    case 4: return t < 18.14 - L ? { expr: i % 2 ? "neutral" : "stern", look: 0 } : t < 19.35 - L ? { expr: lau ? "shock" : "nervous", look: 0 } : { expr: "neutral", look: 0 };
    case 7: return t < 33.06 - L ? { expr: lau ? "grin" : "stern", look: 0 } : t < 34.54 - L ? { expr: i % 2 ? "nervous" : "grin", look: -1 } : { expr: "nervous", look: 0 };
    case 8: return { expr: t < 34.66 ? "nervous" : "shock", look: t < 35.31 ? -1 : 0 };
    case 9: return { expr: i % 3 ? "stern" : "grin", look: 0 };
    case 11: return { expr: whi ? "dazed" : i % 4 === 1 ? "shock" : "nervous", look: -1 };
    default: return { expr: "stern", look: 0 };
  }
};

/** two army blocks on the open plain: red Macedonians in front-left, green Persians behind-right.
 *  Shot 7 slides both to screen-right; shot 8 opens a gap in the Persian front rank; shot 11 is a rout. */
const armies = (id: number, t: number, cam: CamInfo, out: Stage, mCount: number, pCount: number) => {
  const ph = marchPhase(t), a = SHOTS[id - 1].a / FPS, span = (SHOTS[id - 1].b - SHOTS[id - 1].a) / FPS;
  const u = clamp01((t - a) / span), slide = id === 7 ? smooth(u) * 2.8 : 0;
  const gap = id === 8 ? smooth((t - 34.66) / 1.6) : 0, rout = id === 11;
  for (let i = 0; i < mCount; i++) {
    const row = i >> 2, col = i & 3, v = vOf(i);
    let x = FILES[col] - 4 + slide + (hh(i) - 0.5) * 0.3;
    let z = 3 + row * ROW_GAP + (hh(i, 2) - 0.5) * 0.25;
    if (rout) { x += (hh(i, 3) - 0.5) * 14 * u; z += (hh(i, 4) - 0.5) * 10 * u; }
    // distant ranks reuse a single cached drawing per outfit (instancing by texture reuse)
    const far = row >= 3, expr = far ? { expr: "stern" as Expr, look: 0 } : exprMarch(id, t, i);
    const fo: FrontOpts = { phase: rout || far ? 0 : ph, expr: expr.expr, mode: rout ? "stroll" : "march", look: expr.look,
      blink: far ? 0 : lidAt(t, i, SWAPS[id]) };
    const so: SideOpts = { phase: rout || far ? 0 : ph, expr: expr.expr, mode: "march", stride: far ? 1 : viewOf(cam, x, z, 0, 1).fs };
    addPerson(out, cam, { i: far ? 200 + v : i, o: MACEDONIAN[v], okey: `m${v}` }, x, D0, z, fo, so, undefined, far ? 1 - Math.min(0.3, row * 0.02) : 1);
  }
  for (let i = 0; i < pCount; i++) {
    const row = i >> 2, col = i & 3, v = vOf(i + 3);
    let x = FILES[col] + 4.4 - slide * 0.55 + (hh(i, 5) - 0.5) * 0.4;
    let z = 12 + row * ROW_GAP * 1.25 + (hh(i, 6) - 0.5) * 0.3;
    if (gap > 0 && row < 3 && col === 1) x += gap * 3.4; // the line stretches open
    if (rout) { x += (hh(i, 7) - 0.5) * 18 * u; z += (hh(i, 8) - 0.5) * 12 * u; }
    const far = row >= 3, expr = far ? { expr: "stern" as Expr, look: 0 } : exprMarch(id, t, i + 40);
    const fo: FrontOpts = { phase: rout || far ? 0 : ph, expr: expr.expr, mode: rout ? "stroll" : "march", look: expr.look,
      blink: far ? 0 : lidAt(t, i + 40) };
    const so: SideOpts = { phase: rout || far ? 0 : ph, expr: expr.expr, mode: "march", stride: far ? 1 : viewOf(cam, x, z, 0, 1).fs };
    addPerson(out, cam, { i: far ? 300 + v : i + 40, o: PERSIAN[v], okey: `p${v}` }, x, D0, z, fo, so, undefined, far ? 1 - Math.min(0.3, row * 0.02) : 1);
  }
  if ([7, 9, 10, 11].includes(id)) for (let i = 0; i < Math.min(10, Math.ceil((mCount + pCount) / 12)); i++) {
    const z = 3 + (i % 4) * ROW_GAP * 2;
    footDust(out, id, t, i % 2 ? 4.6 : -3.8, z, i + id * 10);
  }
  rankBanners(out, id, t);
  if (id === 8 && gap > 0.2) {
    out.fx.push({ key: `burst${q(gap, 30)}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, q(gap, 30)), x: 4, y: D0 + 1.2, z: 14, w: 1.1, h: 1.1 });
  }
  if (rout && u > 0.35) {
    const n = Math.min(6, Math.floor(u * 8));
    for (let i = 0; i < n; i++) out.fx.push({ key: `stars${q((u + i * 0.11) % 1, 30)}`, cw: 420, ch: 210,
      draw: (p) => fxStars(p, q((u + i * 0.11) % 1, 30)), x: (hh(i, 12) - 0.5) * 16, y: D0 + 1.4, z: 18 + hh(i, 13) * 14, w: 0.6, h: 0.3 });
  }
};

/** shot 5: three townsfolk driving iron spikes into the levelled ground, one Persian overseer. No water. */
const workers = (cam: CamInfo, t: number, out: Stage) => {
  const spots: [number, number][] = [[-1.9, 0.2], [0.1, 1.0], [2.1, -0.4]];
  spots.forEach(([x, z], i) => {
    const strike = q((t * 2.4 + hh(i, 3)) % 1, 30);
    const fo: FrontOpts = { mode: "stand", expr: "stern", prop: ["hammer", strike > 0.55 ? 1 - (strike - 0.55) / 0.45 : 0], blink: lidAt(t, i + 60) };
    addPerson(out, cam, { i: i + 60, o: FOLK[i % 6], okey: `f${i % 6}` }, x, D0, z, fo, {}, { side: false, mirror: false });
  });
  addPerson(out, cam, { i: 62, o: PERSIAN[1], okey: "p1" }, 3.6, D0, 2.0,
    { mode: "stand", expr: "stern", blink: lidAt(t, 62) }, {}, { side: false, mirror: false });
};

/** king close-ups and the two men walking away from the camera */
const leaders = (id: number, t: number, cam: CamInfo, out: Stage) => {
  const a = SHOTS[id - 1].a / FPS, span = (SHOTS[id - 1].b - SHOTS[id - 1].a) / FPS, u = clamp01((t - a) / span);
  switch (id) {
    case 3:
      addPerson(out, cam, ALEX, 0, D0, -1.5, { mode: "stand", expr: "stern", look: 0, blink: lidAt(t, 99) }, {}, { side: false, mirror: false });
      break;
    case 6:
      addPerson(out, cam, ALEX, 0.4, D0, -1.0, { mode: "stand", expr: "stern", look: 0, blink: lidAt(t, 99) }, {}, { side: false, mirror: false });
      break;
    case 10:
      // Darius leaves the field in a simple wooden war-cart; two Persian guards ride beside him.
      addMount(out, cam, -2.5 + 11 * u, 4 + 3 * u, "brown", q(u * 3, 30), DAR.o, DAR.okey, 1, "shock", true);
      for (let i = 0; i < 2; i++) addMount(out, cam, -5 - i * 1.8 + 10 * u, 6.5 + i * 1.4 + 2 * u,
        i % 2 ? "white" : "brown", q(u * 3 + i * 0.2, 30), PERSIAN[i + 2], `p${i + 2}`, 0.9, "nervous");
      break;
    case 12:
      addPerson(out, cam, ALEX, 0.3, D0, -1.0, { mode: "stand", expr: "neutral", look: 0, blink: lidAt(t, 99) }, {}, { side: false, mirror: false });
      break;
    case 13:
      // seen from behind, looking at the horizon: side card with the face turned away
      addPerson(out, cam, ALEX, 0, D0, 2.0, { mode: "stand", expr: "stern", look: 0, blink: lidAt(t, 99) }, {}, { side: true, mirror: false });
      break;
    case 14:
      // Babylon: Alexander reclines, three generals stand around him (red officers' army).
      addPerson(out, cam, ALEX, 0, D0 + 0.35, 0, { mode: "sit", expr: "neutral", look: 0, blink: lidAt(t, 99) }, {},
        { side: false, mirror: false }, 1, -1.3, false);
      for (let i = 0; i < 3; i++) addPerson(out, cam, { i: 70 + i, o: MACEDONIAN[i], okey: `m${i}` },
        -2.4 + i * 2.3, D0, 2.4 + (i % 2) * 0.6, { mode: "stand", expr: "stern", blink: lidAt(t, 70 + i) });
      break;
    case 15:
      // two distant silhouettes on the empty field
      for (let i = 0; i < 2; i++) addPerson(out, cam, { i: 90 + i, o: PERSIAN[i], okey: `p${i}` },
        -3 + i * 6, D0, 60 + i * 4, { mode: "stand", expr: "neutral" }, {}, { side: false, mirror: false }, 0.7);
      break;
  }
};

/** shot 9: Alexander and four guards gallop through the gap on 2D horses toward Darius's cart. */
const charge = (cam: CamInfo, t: number, out: Stage) => {
  const a = SHOTS[8].a / FPS, span = (SHOTS[8].b - SHOTS[8].a) / FPS, u = clamp01((t - a) / span);
  addMount(out, cam, 0.2, -1.5 + 7 * u, "white", q(u * 4, 30), ALEX.o, ALEX.okey, 1, "stern");
  for (let i = 0; i < 4; i++) addMount(out, cam, FILES[i] - 0.2, -3 + 6 * u + (i >> 1) * 1.3,
    i % 2 ? "brown" : "white", q(u * 4 + i * 0.12, 30), MACEDONIAN[i], `m${i}`, 0.92, "grin");
  // Darius's cart waits beyond the breach: the gap the charge is aiming for.
  addMount(out, cam, 4.2, 26, "brown", q(u * 2, 30), DAR.o, DAR.okey, 0.6, "stern", true);
  for (let i = 0; i < 2; i++) addPerson(out, cam, { i: 30 + i, o: PERSIAN[i + 1], okey: `p${i + 1}` },
    3.2 + i * 1.6, D0, 6 + i * 1.4 + 2 * u, { mode: "stroll", phase: q(u * 2, 120), expr: "shock", blink: lidAt(t, 30 + i) },
    { mode: "march", phase: q(u * 2, 120), expr: "shock" });
};

/** shot 11: part of the Persian rout breaks into a gallop. */
const routMounts = (cam: CamInfo, t: number, out: Stage) => {
  const a = SHOTS[10].a / FPS, span = (SHOTS[10].b - SHOTS[10].a) / FPS, u = clamp01((t - a) / span);
  for (let i = 0; i < 8; i++) addMount(out, cam, -9 + i * 2.6 + 16 * u, 16 + (i % 3) * 2.2 + 4 * u,
    i % 2 ? "brown" : "white", q(u * 3 + i * 0.15, 30), PERSIAN[i % 4], `p${i % 4}`, 0.88, "shock");
};

/** everything with a face in shot `id` at time t */
export const stage = (id: number, t: number, _b: unknown, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  LNAME = SHOTS[id - 1].light;
  findSun(cam, SUN);
  switch (id) {
    case 1: break;                                  // landscape, no characters
    case 2: armies(id, t, cam, out, 48, 48); break; // two distant army blocks
    case 3: armies(id, t, cam, out, 48, 40); leaders(3, t, cam, out); break;
    case 4: armies(id, t, cam, out, 24, 60);
      addPerson(out, cam, DAR, 0, D0, 46, { mode: "stand", expr: "stern", blink: lidAt(t, 98) }, {}, { side: false, mirror: false });
      break;                                        // Darius behind the Persian ranks
    case 5: workers(cam, t, out); break;
    case 6: case 10: case 12: case 13: case 14: case 15: leaders(id, t, cam, out); break;
    case 7: armies(id, t, cam, out, 56, 56); break;
    case 8: armies(id, t, cam, out, 0, 8); break;
    case 9: armies(id, t, cam, out, 0, 4); charge(cam, t, out); break;
    case 11: armies(id, t, cam, out, 40, 48); routMounts(cam, t, out);
      addPerson(out, cam, ALEX, 8, D0, 14, { mode: "stand", expr: "stern" }, {}, { side: false, mirror: false }, 0.75);
      break;
  }
  return out;
};

// API kept so story/world and any external callers still resolve these names.
export { FPS };