// AlexanderShort — timeline encoded from SHOT_PLAN_alexander.md (15 lines = 15 shots, 171 words).
// Word rate 2,8 kata/s @30 fps -> TOTAL 1834 frames (61,13 s). Frame ranges are start-inclusive / end-exclusive.
// Camera grammar inherited from the bridge template: symmetric smootherstep glides, cut on big jumps,
// every hold creeps, impact shakes flip sign every frame and decay over 7 f, no hand-held float.
//
// NOTE: world.ts / build.ts / cast.ts still contain the template's bridge-specific geometry and cast logic.
// This file only re-encodes the shot structure, timings, cameras, lens and transitions; changing the world's
// look to a battlefield is a separate pass. The physics exports below are kept so those modules still compile.
export const FPS = 30;
export const TOTAL = 1834;
export const D0 = 6.0; // inherited deck height (m) — world/cast place props relative to this
export const HALF = 27;
export const FILES = [-1.65, -0.55, 0.55, 1.65];
export const ROW_GAP = 1.3;
export const COUNT = 74;
export const PARK: V3 = [70, D0, -75];
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const lin = (pts: [number, number][], x: number) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return pts[pts.length - 1][1];
};

// ---------------- inherited story physics (kept for world.ts / cast.ts) ----------------
export const front = (tau: number) => 26 - 1.6 * (tau - 4.4);
export const marchPhase = (tau: number) => ((tau % 1) + 1) % 1;
export const SNAP = 34.62, DROP0 = 36.35, DROP1 = 36.95;
export const amp = (tau: number) =>
  lin([[14.85, 0], [17.8, 0.07], [21.4, 0.13], [27.4, 0.26], [33.0, 0.46], [SNAP, 0.55], [SNAP + 0.35, 0.0]], tau);
export const stomp = (tau: number) => lin([[21.4, 1.0], [27.4, 1.35], [33, 1.5]], tau);
export const shapeZ = (z: number) => (Math.abs(z) < HALF ? Math.cos((Math.PI * z) / (2 * HALF)) : 0);
export const dropW = (z: number) => smooth((20 - z) / 26);
export const dropU = (tau: number) => (tau < DROP0 ? 0 : Math.min(1, ((tau - DROP0) / (DROP1 - DROP0)) ** 2));
export const DROP_H = 6.6;
export type BridgeState = { bounce: number; drop: number; snap: number; collapsed: boolean };
export const deckY = (z: number, b: BridgeState) => D0 + b.bounce * shapeZ(z) - b.drop * DROP_H * dropW(z);

// ---------------- 15 shots ----------------
export type Light = "day" | "golden";
// Coarse crowd switch consumed by cast.ts: "march" = barisan, "bank" = figures berdiri, "none" = kosong.
export type Crowd = "march" | "fall" | "water" | "bank" | "tourists" | "none";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number; towns?: boolean };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 86, light: "day", crowd: "none", tau: (t) => t },                    // hook: lanskap, tanpa karakter
  { id: 2, a: 86, b: 236, light: "day", crowd: "march", tau: (t) => t },                  // dua blok pasukan jauh
  { id: 3, a: 236, b: 343, light: "day", crowd: "march", tau: (t) => t },                 // barisan Makedonia
  { id: 4, a: 343, b: 525, light: "day", crowd: "march", tau: (t) => t },                 // massa Persia
  // TODO: preset malam / interior — shot 5 seharusnya malam; sementara pakai "golden".
  { id: 5, a: 525, b: 718, light: "golden", crowd: "bank", tau: (t) => t, towns: true },  // pekerja menyebar paku besi
  { id: 6, a: 718, b: 772, light: "day", crowd: "none", tau: (t) => t },                  // close-up Alexander
  { id: 7, a: 772, b: 922, light: "day", crowd: "march", tau: (t) => t },                 // geser ke kanan
  { id: 8, a: 922, b: 1008, light: "day", crowd: "march", tau: (t) => t },                // celah terbuka + fxBurst
  // Shot 9: TANPA kuda — pengawal bergerak cepat (soldier), bukan penunggang.
  { id: 9, a: 1008, b: 1126, light: "day", crowd: "march", tau: (t) => t },               // kavaleri = pengawal cepat
  { id: 10, a: 1126, b: 1244, light: "day", crowd: "none", tau: (t) => t },               // Darius lari
  { id: 11, a: 1244, b: 1426, light: "day", crowd: "march", tau: (t) => t },              // medan kosong, crane naik
  { id: 12, a: 1426, b: 1501, light: "day", crowd: "none", tau: (t) => t },               // Alexander, 25 tahun
  { id: 13, a: 1501, b: 1555, light: "day", crowd: "none", tau: (t) => t },               // tidak pernah pulang
  // TODO: preset malam / interior — shot 14 seharusnya interior kamar; sementara pakai "golden".
  { id: 14, a: 1555, b: 1759, light: "golden", crowd: "bank", tau: (t) => t },            // Babel, interior
  { id: 15, a: 1759, b: 1834, light: "day", crowd: "none", tau: (t) => t },               // epilog + fade to black
];
/** Crossfade (frames) at time/place changes, keyed by the NEW shot: 2 = 12f, 5 = 10f, 11 = 14f, 13 = 16f. */
export const XFADE: Record<number, number> = { 2: 12, 5: 10, 11: 14, 13: 16 };
/** Hook ends on a hard cut in this plan — the template's white flash is disabled (kept for Bridge.tsx). */
export const FLASH_AT = TOTAL + 10;
/** Shot 15 fades to black over the final 15 frames (Bridge.tsx must consume this constant). */
export const FADE_OUT_AT = TOTAL - 15;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
/** layers to draw at frame f: base shot, plus the next shot fading in during a crossfade */
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

export const bridgeState = (id: number, t: number): BridgeState => {
  const tau = SHOTS[id - 1].tau(t);
  if (id === 9 || id === 10 || id === 14) return { bounce: 0, drop: 1, snap: 1, collapsed: true };
  if (id === 11) return { bounce: 0.75 * Math.sin(2 * Math.PI * 0.7 * (t - 43.4)), drop: 0, snap: 0, collapsed: false };
  if (id === 12 || id === 15) return { bounce: 0, drop: 0, snap: 0, collapsed: false };
  const bounce = -amp(tau) * Math.cos(4 * Math.PI * marchPhase(tau));
  if (id === 8) return { bounce, drop: dropU(tau), snap: clamp01((tau - SNAP) / 0.7), collapsed: tau >= DROP1 };
  return { bounce, drop: 0, snap: 0, collapsed: false };
};

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
/** symmetric smootherstep (attack = release), inherited from the template */
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mix = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
/** push-in factor since f0; `punch` raises it for the first n frames with soft edges */
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
const zoom = (pos: V3, look: V3, fov: number, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos, look, fov: (360 / Math.PI) * Math.atan(Math.tan((fov * Math.PI) / 360) * k), ...rest });

export const ANCHOR: V3 = [-2.7, D0 + 0.62, -37];
export const snapEnd = (snap: number): V3 => {
  const u = easeOut(snap);
  return [ANCHOR[0] - 0.6 * u, ANCHOR[1] + 5.5 * u - 2.0 * u * u, ANCHOR[2] + 4.5 * u];
};

// ---- framings: one key per camera beat, matched to the shot-plan motion column ----
// 1 — wide aerial rendah, push-in 0,3 %/f, roll -4°
const S1a = (f: number) => dolly([9, D0 + 4.5, -30], [0, D0 + 1.5, 4], pushK(f, 0, 0.003), { fov: 44, roll: -0.07 });
// 2 — glide smootherstep 34 f kiri -> kanan, dorong pelan ke tengah
const S2a = (f: number) => zoom([-12, D0 + 3.2, -24], [0, D0 + 1.2, 6], 42, pushK(f, 86, 0.002));
const S2b = (f: number) => zoom([9, D0 + 2.6, -20], [0, D0 + 1.2, 6], 40, pushK(f, 110, 0.0015));
// 3 — track samping searah barisan, glide 22 f, kamera 1,6 m
const S3a = (f: number) => dolly([6, D0 + 1.6, -8], [0, D0 + 1.3, 2], pushK(f, 236, 0.0025), { fov: 42 });
const S3b = (f: number) => dolly([1.4, D0 + 1.6, -4], [0, D0 + 1.3, 4], pushK(f, 258, 0.002), { fov: 40 });
// 4 — wide dari belakang, crane naik 0,4 m / 40 f
const S4a = (f: number) => { const u = glide((f - 343) / 40); return dolly([0, D0 + 2.0 + 0.4 * u, -16], [0, D0 + 1.2, 8], pushK(f, 343, 0.0018), { fov: 44 }); };
// 5 — top-down miring, glide lambat 30 f, creep 0,2 %/f
const S5a = (f: number) => dolly([4.5, D0 + 5.5, -9], [0, D0 + 0.4, -2], pushK(f, 525, 0.002), { fov: 42, roll: 0.08 });
const S5b = (f: number) => dolly([2.0, D0 + 5.0, -6], [0, D0 + 0.3, -1], pushK(f, 555, 0.002), { fov: 40, roll: 0.08 });
// 6 — close-up, punch-in 0,6 %/f
const S6a = (f: number) => dolly([1.2, D0 + 1.75, -3.2], [0.4, D0 + 1.7, -1.0], pushK(f, 718, 0.002, 0.006, 30), { fov: 34 });
// 7 — pan kanan: 2 glide 20 f, satu cut kecil di "Terus ke kanan", roll +4,5°
const S7a = (f: number) => dolly([-6, D0 + 1.8, -7], [0, D0 + 1.4, 2], pushK(f, 772, 0.002), { fov: 42 });
const S7b = (f: number) => dolly([0, D0 + 1.8, -7], [5, D0 + 1.4, 2], pushK(f, 792, 0.002), { fov: 42, roll: 0.07 });
const S7c = (f: number) => dolly([3, D0 + 1.8, -7], [8, D0 + 1.4, 2], pushK(f, 822, 0.002), { fov: 42, roll: 0.078 });
const S7d = (f: number) => dolly([6, D0 + 1.8, -7], [10, D0 + 1.4, 2], pushK(f, 842, 0.002), { fov: 42, roll: 0.078 });
// 8 — push-in cepat ke celah, 18 f
const S8a = (f: number) => dolly([3.5, D0 + 1.6, -6], [0, D0 + 1.2, 2], pushK(f, 922, 0.0035), { fov: 40 });
const S8b = (f: number) => dolly([1.2, D0 + 1.4, -3], [0, D0 + 1.1, 2], pushK(f, 940, 0.0025), { fov: 38 });
// 9 — tracking maju 30 f, kamera rendah 1,1 m. Pengawal berjalan cepat: TANPA kuda.
const S9a = (f: number) => dolly([2.0, D0 + 1.1, -10], [0, D0 + 1.2, 4], pushK(f, 1008, 0.002), { fov: 42 });
const S9b = (f: number) => dolly([0.8, D0 + 1.1, -4], [0, D0 + 1.2, 5], pushK(f, 1038, 0.002), { fov: 40 });
// 10 — kamera tetap di kereta; Darius keluar frame kanan, flip-shake 7 f
const S10a = (f: number) => dolly([1.5, D0 + 1.5, -5], [0, D0 + 1.2, 3], pushK(f, 1126, 0.0018), { fov: 40 });
// 11 — crane naik 1,6 -> 6 m / 40 f
const S11a = (f: number) => { const u = glide((f - 1244) / 40); return dolly([8, D0 + 1.6 + 4.4 * u, -18], [0, D0 + 1.0, 4], pushK(f, 1244, 0.0015), { fov: 44 }); };
// 12 — medium close-up, creep 0,25 %/f, roll +4°
const S12a = (f: number) => dolly([1.0, D0 + 1.8, -3.0], [0.3, D0 + 1.7, -1.0], pushK(f, 1426, 0.0025), { fov: 35, roll: 0.07 });
// 13 — pull-back 22 f dari punggung
const S13a = (f: number) => dolly([0.8, D0 + 1.7, -3.5], [0, D0 + 1.5, 2], pushK(f, 1501, 0.002), { fov: 40 });
const S13b = (f: number) => dolly([2.5, D0 + 2.2, -8], [0, D0 + 1.5, 3], pushK(f, 1523, 0.002), { fov: 42 });
// 14 — interior kamar: glide lambat 36 f
const S14a = (f: number) => dolly([-5, D0 + 1.5, -5], [0, D0 + 1.0, 2], pushK(f, 1555, 0.0018), { fov: 42 });
const S14b = (f: number) => dolly([-1.5, D0 + 1.4, -3], [0.5, D0 + 0.9, 3], pushK(f, 1591, 0.0015), { fov: 40 });
// 15 — pull-back 30 f ke wide
const S15a = (f: number) => dolly([1.5, D0 + 1.7, -6], [0, D0 + 1.3, 3], pushK(f, 1759, 0.0015), { fov: 42 });
const S15b = (f: number) => dolly([3.5, D0 + 2.6, -12], [0, D0 + 1.2, 4], pushK(f, 1789, 0.0015), { fov: 44 });

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }],
  2: [{ f: 86, s: S2a }, { f: 110, dur: 34, s: S2b }],
  3: [{ f: 236, s: S3a }, { f: 258, dur: 22, s: S3b }],
  4: [{ f: 343, s: S4a }],
  5: [{ f: 525, s: S5a }, { f: 555, dur: 30, s: S5b }],
  6: [{ f: 718, s: S6a }],
  7: [{ f: 772, s: S7a }, { f: 792, dur: 20, s: S7b }, { f: 822, cut: true, s: S7c }, { f: 842, dur: 20, s: S7d }],
  8: [{ f: 922, s: S8a }, { f: 940, dur: 18, s: S8b }],
  9: [{ f: 1008, s: S9a }, { f: 1038, dur: 30, s: S9b }],
  10: [{ f: 1126, s: S10a }],
  11: [{ f: 1244, s: S11a }],
  12: [{ f: 1426, s: S12a }],
  13: [{ f: 1501, s: S13a }, { f: 1523, dur: 22, s: S13b }],
  14: [{ f: 1555, s: S14a }, { f: 1591, dur: 36, s: S14b }],
  15: [{ f: 1759, s: S15a }, { f: 1789, dur: 30, s: S15b }],
};

// Impact kicks matching the plan: celah terbuka (shot 8) + Darius lari (shot 10), 7 f decay.
const KICKS: [number, number][] = [[922 / FPS, 0.8], [1126 / FPS, 1.0]];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = kickAt(f / FPS);
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};
/** frame at which the current key's move has finished (for picking billboard views per key) */
export const keyEnd = (id: number, f: number) => {
  let e = 0;
  for (const k of CAMS[id]) if (f >= k.f) e = k.f + (k.cut ? 0 : k.dur ?? 24);
  return Math.max(f, e);
};

// ---------------- lens: depth of field + foreground ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
/** cInf from the plan, switched on each shot's cut (levels 0,7,0,0,14,15,10,12,13,11,0,14,9,6,0). */
export const DOF: Dof[] = [
  { f: 0, cInf: 0 },      // 1 wide aerial — tajam
  { f: 86, cInf: 0 },     // 2 glide dataran — tajam
  { f: 236, cInf: 7 },    // 3 track barisan — park
  { f: 343, cInf: 0 },    // 4 wide Persia — tajam
  { f: 525, cInf: 14 },   // 5 CU paku besi
  { f: 718, cInf: 15 },   // 6 CU Alexander
  { f: 772, cInf: 10 },   // 7 pan kanan
  { f: 922, cInf: 12 },   // 8 celah
  { f: 1008, cInf: 13 },  // 9 tembus celah
  { f: 1126, cInf: 11 },  // 10 Darius lari
  { f: 1244, cInf: 0 },   // 11 crane medan kosong — tajam
  { f: 1426, cInf: 14 },  // 12 fokus mata
  { f: 1501, cInf: 9 },   // 13 pull-back
  { f: 1555, cInf: 6 },   // 14 interior
  { f: 1759, cInf: 0 },   // 15 epilog — tajam
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
/** what the lens focuses on (DOF): the DOF table's focus point, else the camera look point */
export const focusAt = (id: number, f: number): V3 => {
  const d = dofAt(f);
  return d.focus ? d.focus(f) : camAt(id, f).look;
};

/** near framing props — names from the exact KENNEY list in world.ts; ranges stay inside their own shot. */
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [
  { a: 525, b: 718, kit: "lantern", pos: [-3.2, D0, -4.0], s: 0.9, yaw: 0.4 },    // 5 obor kerja
  { a: 1426, b: 1501, kit: "lantern", pos: [2.8, D0, -2.2], s: 0.8, yaw: -0.3 },  // 12 cahaya senja
  { a: 1555, b: 1759, kit: "stall-red", pos: [-3.5, D0, -3.5], s: 1.4, yaw: 0.2 }, // 14 kain dinding
];
