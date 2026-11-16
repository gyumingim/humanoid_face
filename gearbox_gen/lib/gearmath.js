// gearmath.js — 인벌류트 기어 치형·유성기어 잇수 선택·강도(루이스) 계산. 순수 함수.
import { TAU, rotatePts } from './geom.js';

export const ALPHA = (20 * Math.PI) / 180; // 압력각 20°
export const inv = (a) => Math.tan(a) - a;

// 치형 윤곽 (외치 기어 모양): 이 중심 각 = 2πk/z + phase.
// half: 피치원에서 이 두께의 반각(rad). rRoot~rTip 사이 인벌류트, 기초원 아래는 반지름 방향 직선.
// 링기어 구멍은 '틈 = 가상의 이'로 보고 같은 함수 사용.
export function toothOutline(z, m, rRoot, rTip, half, opt = {}) {
  const r = (m * z) / 2, rb = r * Math.cos(ALPHA);
  const nF = opt.flankPts || 8, nTip = opt.tipPts || 3, nRoot = opt.rootPts || 4;
  const theta = (R) => {
    if (R <= rb) return half + inv(ALPHA);
    return half + inv(ALPHA) - inv(Math.acos(rb / R));
  };
  // 이끝이 뾰족해지면 끝을 깎음
  let tip = rTip;
  if (theta(tip) < 0.004) {
    let lo = Math.max(rRoot, rb), hi = tip;
    for (let k = 0; k < 50; k++) { const mid = (lo + hi) / 2; if (theta(mid) > 0.004) lo = mid; else hi = mid; }
    tip = lo;
  }
  const pitch = TAU / z;
  let thRoot = theta(rRoot);
  if (thRoot > pitch / 2 - 1e-4) thRoot = pitch / 2 - 1e-4;
  // 플랭크 반지름 샘플 (기초원 아래는 직선 1개)
  const radii = [];
  const rs = Math.max(rRoot, rb);
  if (rRoot < rb) radii.push(rRoot);
  for (let i = 0; i <= nF; i++) { const t = i / nF; radii.push(rs + (tip - rs) * t * t * 0.3 + (tip - rs) * t * 0.7); }
  const pts = [];
  const phase = opt.phase || 0;
  for (let k = 0; k < z; k++) {
    const c = phase + k * pitch;
    // 오른쪽(작은 각) 플랭크: 뿌리 → 끝
    for (const R of radii) { const th = Math.min(theta(R), thRoot); pts.push([R * Math.cos(c - th), R * Math.sin(c - th)]); }
    // 이끝 원호
    const tt = theta(tip);
    for (let i = 1; i < nTip; i++) { const a = c - tt + (2 * tt * i) / nTip; pts.push([tip * Math.cos(a), tip * Math.sin(a)]); }
    // 왼쪽 플랭크: 끝 → 뿌리
    for (let i = radii.length - 1; i >= 0; i--) { const R = radii[i]; const th = Math.min(theta(R), thRoot); pts.push([R * Math.cos(c + th), R * Math.sin(c + th)]); }
    // 이뿌리 원호 → 다음 이
    const a0 = c + thRoot, a1 = c + pitch - thRoot;
    for (let i = 1; i < nRoot; i++) { const a = a0 + ((a1 - a0) * i) / nRoot; pts.push([rRoot * Math.cos(a), rRoot * Math.sin(a)]); }
  }
  return pts;
}

// 외치 기어: 맞물림 틈 b(mm, 한 맞물림 전체)의 절반만큼 이를 얇게
export function externalGear(z, m, backlash = 0.2, phase = 0) {
  const r = (m * z) / 2;
  const half = Math.PI / (2 * z) - backlash / (4 * r);
  return toothOutline(z, m, r - 1.25 * m, r + m, half, { phase });
}
// 내치(링) 기어 구멍 윤곽: 틈을 b/2 만큼 넓힘. 링 이끝 = r - m, 틈 바닥 = r + 1.25m
export function internalGearHole(z, m, backlash = 0.2, phase = 0) {
  const r = (m * z) / 2;
  const half = Math.PI / (2 * z) + backlash / (4 * r);
  return toothOutline(z, m, r - m, r + 1.25 * m, half, { phase, flankPts: 6, rootPts: 3 });
}

// 외치-외치 간섭(언더컷 없이 맞물리는지): 상대 기어 이끝이 이 기어의 간섭점 넘지 않아야
export function extInterference(z1, z2, m) {
  const r1 = (m * z1) / 2, r2 = (m * z2) / 2, a = r1 + r2;
  const rb1 = r1 * Math.cos(ALPHA), ra2 = r2 + m, rb2 = r2 * Math.cos(ALPHA);
  // 기어2 이끝이 기어1의 기초원 접점(T1)을 넘는지: ra2^2 <= rb2^2 + (a sinα)^2
  const lim = Math.sqrt(rb2 * rb2 + (a * Math.sin(ALPHA)) ** 2);
  return { ok: ra2 <= lim + 1e-9, margin: lim - ra2, rb1 };
}

// 루이스 치형계수 Y (20° 표준 이, 모듈 기준) — 표 보간
const LEWIS = [[12, .245], [13, .261], [14, .277], [15, .290], [16, .296], [17, .303], [18, .309], [19, .314], [20, .322], [21, .328], [22, .331], [24, .337], [26, .346], [28, .353], [30, .359], [34, .371], [38, .384], [43, .397], [50, .409], [60, .422], [75, .435], [100, .447], [150, .460], [300, .472], [1e9, .485]];
export function lewisY(z, internal = false) {
  if (internal) return 0.485 * 1.15; // 내치는 랙보다 이뿌리가 두꺼움(추정)
  if (z <= LEWIS[0][0]) return LEWIS[0][1] * (z / 12) ** 0.8;
  for (let i = 1; i < LEWIS.length; i++) {
    if (z <= LEWIS[i][0]) { const [z0, y0] = LEWIS[i - 1], [z1, y1] = LEWIS[i]; return y0 + ((y1 - y0) * (z - z0)) / (z1 - z0); }
  }
  return 0.485;
}

// 1단 유성기어 조합 찾기 (링 고정, 선 입력, 캐리어 출력): 감속비 = 1 + Zr/Zs
// opts: {target, m, N, minZ, clearance(인접 유성 이끝 사이 최소 틈 mm), sizeR(바라는 링 피치반지름), maxR}
export function findCombos(opts) {
  const { target, m, N } = opts;
  const minZ = opts.minZ ?? 12, clr = opts.clearance ?? 1.0;
  const out = [];
  for (let Zs = minZ; Zs <= 80; Zs++) {
    for (let Zp = minZ; Zp <= 120; Zp++) {
      const Zr = Zs + 2 * Zp;
      const ratio = 1 + Zr / Zs;
      if (opts.ratioMin != null && ratio < opts.ratioMin) continue;
      if (opts.ratioMax != null && ratio > opts.ratioMax) continue;
      const c = checkCombo(Zs, Zp, Zr, m, N, clr);
      if (!c.assembly || !c.neighbor) continue;
      if (opts.maxR && c.ringRootR > opts.maxR) continue;
      out.push({ Zs, Zp, Zr, ratio, ...c });
    }
  }
  const sizeR = opts.sizeR || 0;
  for (const o of out) {
    let s = (Math.abs(o.ratio - target) / target) * 10;
    if (o.Zs < 17) s += (17 - o.Zs) * 0.08;
    if (!o.sunPlanetOk) s += 1.5;
    if (o.Zr - o.Zp < 12) s += 1;
    if (sizeR) { const over = (o.ringRootR - sizeR) / sizeR; s += over > 0 ? over * 5 : -over * 1.5; }
    o.score = s;
  }
  out.sort((a, b) => a.score - b.score);
  return out;
}

export function checkCombo(Zs, Zp, Zr, m, N, clr = 1.0) {
  const a = (m * (Zs + Zp)) / 2;
  const assembly = Number.isInteger((Zs + Zr) / N) && Zr === Zs + 2 * Zp;
  const centerGap = 2 * a * Math.sin(Math.PI / N); // 이웃 유성 중심거리
  const planetTipD = m * (Zp + 2);
  const neighborGap = centerGap - planetTipD;
  const neighbor = neighborGap >= clr;
  const sp = extInterference(Zs, Zp, m), ps = extInterference(Zp, Zs, m);
  return {
    a, assembly, centerGap, neighborGap, neighbor,
    sunPlanetOk: sp.ok && ps.ok,
    internalOk: Zr - Zp >= 10,
    undercutSun: Zs < 17, undercutPlanet: Zp < 17,
    ringRootR: (m * Zr) / 2 + 1.25 * m,
    ratio: 1 + Zr / Zs,
  };
}

// 유성기어 회전 위상(시각화·조립용): 선기어 이 하나가 +x 방향
export function planetPhase(k, N, Zs, Zp) {
  const phi = (TAU * k) / N;
  return { phi, psi: Math.PI + Math.PI / Zp + phi * (1 - Zs / Zp) };
}
export function ringPhase(Zp, Zr) { return Zp % 2 === 1 ? 0 : Math.PI / Zr; }

// 루이스 이뿌리 굽힘응력 (MPa). T_sun: 선기어 토크 N·mm. 맞물림 하나당 힘 = T/(rs·N)·K분담
export function loadShare(N) { return N <= 3 ? 1.15 : 1.3; } // 하중 고르지 않음 보정(추정)
export function lewisStress({ Tsun, Zs, Zp, Zr, m, N, b }) {
  const rs = (m * Zs) / 2;
  const Ft = (Tsun / rs / N) * loadShare(N); // N
  return {
    Ft,
    sun: Ft / (b * m * lewisY(Zs)),
    planet: Ft / (b * m * lewisY(Zp)),
    ring: Ft / (b * m * lewisY(Zr, true)),
  };
}

export { rotatePts };
