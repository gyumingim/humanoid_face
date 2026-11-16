// bearings.js — 베어링: 표준 선택, 프린트 볼/롤러 베어링 생성, 프린트-인-플레이스 기어 베어링.
import { TAU, revolve, extrude, extrudeTwist, circle, holeCircle, translate, rotateZ, flipX, toBed, meshVolume } from './geom.js';
import { externalGear, internalGearHole, findCombos, planetPhase, ringPhase } from './gearmath.js';
import { STD_BEARINGS, BALL_LIMIT_N, ROLLER_N_PER_MM, BB_DIA } from './data.js';

const ceilTo = (x, s) => Math.ceil(x / s - 1e-9) * s;

// ---------- 표준 베어링 ----------
export function pickStd(filter, prefer = (a, b) => b.id - a.id || b.c0 - a.c0) {
  return STD_BEARINGS.filter(filter).sort(prefer)[0] || null;
}
export function stdBearingMesh(b) {
  const p = [[b.id / 2, 0], [b.od / 2, 0], [b.od / 2, b.w], [b.id / 2, b.w]];
  return revolve(p, 64);
}

// ---------- 프린트 볼/롤러 베어링 ----------
// spec: {kind:'ball'|'roller', ID, OD?, W?, Db, Lr?(롤러 길이), c, groove:'V'|'circle', cage, assembly:'split'|'slot', ballSource:'printed'|'bb'|'steel'|'pin', n?, pinD, holeClr}
export function sizePrinted(spec) {
  const kind = spec.kind || 'ball';
  const c = spec.c ?? 0.2, wall = 1.2;
  const Db = spec.Db;
  const msgs = [];
  let cage = !!spec.cage && kind === 'ball';
  if (cage && Db < 5.5) { cage = false; msgs.push('볼이 5.5mm보다 작아 케이지를 넣을 틈이 없어 케이지 없이 만듦'); }
  const g = cage ? 2.2 : 1.0;
  let rg, kd, e, Wmin;
  if (kind === 'roller') {
    const L = spec.Lr;
    rg = Db / 2 + c / 2; kd = 1; e = (L + 0.3) / 2;
    Wmin = L + 0.3 + 2 * wall;
  } else {
    rg = Db / 2 + c / 2;
    kd = spec.groove === 'V' ? Math.SQRT2 : 1;
    e = spec.groove === 'V' ? rg * Math.SQRT2 - g / 2 : Math.sqrt(Math.max(0, rg * rg - (g / 2) ** 2));
    Wmin = Math.max(2 * e + 1.6, cage ? 2 * (Db / 2 + 1.6) : 0);
  }
  const halfSpan = rg * kd + wall;
  const ODmin = spec.ID + 4 * halfSpan;
  const OD = spec.OD && spec.OD >= ODmin - 1e-6 ? spec.OD : ceilTo(ODmin, 0.1);
  if (spec.OD && spec.OD < ODmin - 1e-6) msgs.push(`바깥지름 ${spec.OD}mm는 작음 → 최소 ${ODmin.toFixed(1)}mm로 키움`);
  const W = spec.W && spec.W >= Wmin - 1e-6 ? spec.W : ceilTo(Wmin, 0.5);
  if (spec.W && spec.W < Wmin - 1e-6) msgs.push(`폭 ${spec.W}mm는 작음 → ${W}mm로 키움`);
  const Rp = (spec.ID + OD) / 4;
  const pitchGap = kind === 'roller' ? 0.3 : cage ? 0.5 + 1.2 : 0.3;
  const nMax = Math.max(3, Math.floor((TAU * Rp) / (Db + pitchGap)));
  const n = spec.n && spec.n >= 3 && spec.n <= nMax ? spec.n : nMax;
  // 견디는 반경 하중(추정): Z·F한개/5 (스트리벡 근사)
  const per = kind === 'roller' ? ROLLER_N_PER_MM * spec.Lr : BALL_LIMIT_N[spec.ballSource === 'steel' ? 'steel' : spec.ballSource === 'bb' ? 'bb' : 'printed'];
  const capacity = Math.round((n * per) / 5);
  return { kind, ID: spec.ID, OD, W, Rp, g, rg, kd, e, c, Db, n, nMax, cage, capacity, perElem: per, msgs, groove: spec.groove, Lr: spec.Lr, assembly: kind === 'roller' ? 'split' : spec.assembly || 'split', ballSource: spec.ballSource || 'printed' };
}

// 레이스 표면 경로: z=0..W 를 따라 (r,z) 목록. side: 'in' | 'out'
function racePath(d, side) {
  const { W, Rp, g, rg, kd, e, kind } = d;
  const zc = W / 2, s = side === 'in' ? -1 : 1;
  const Rs = Rp + (s * g) / 2;
  const pts = [[Rs, 0]];
  if (kind === 'roller') {
    const Rg = Rp + s * rg;
    pts.push([Rs, zc - e], [Rg, zc - e], [Rg, zc], [Rg, zc + e], [Rs, zc + e]);
  } else if (d.groove === 'V') {
    const apex = Rp + s * rg * kd;
    pts.push([Rs, zc - e], [apex, zc], [Rs, zc + e]);
  } else {
    const nA = 14;
    for (let i = 0; i <= 2 * nA; i++) {
      const dz = -e + (e * i) / nA;
      pts.push([Rp + s * Math.sqrt(Math.max(0, rg * rg - dz * dz)), zc + dz]);
    }
  }
  pts.push([Rs, W]);
  return pts;
}
// 경로를 z0..z1 구간으로 자르고 닫힌 단면 만들기
function raceProfile(d, side, z0, z1) {
  const path = racePath(d, side);
  const cut = [];
  for (let i = 0; i < path.length; i++) {
    const p = path[i];
    if (p[1] >= z0 - 1e-9 && p[1] <= z1 + 1e-9) cut.push(p);
  }
  const R0 = side === 'in' ? d.ID / 2 : d.OD / 2;
  if (side === 'in') return [[R0, z0], ...cut, [R0, z1]];
  return [[R0, z0], [R0, z1], ...cut.slice().reverse()];
}

function cageMeshes(d) {
  const zc = d.W / 2, ri = d.Rp - d.g / 2 + 0.3, ro = d.Rp + d.g / 2 - 0.3;
  const baseTop = zc - d.Db / 2 - 0.3, top = d.W - 0.3;
  const m = [];
  const ann = { outer: circle(ro, 96), holes: [circle(ri, 96)] };
  extrude(ann, 0.3, baseTop, m);
  const hp = Math.asin(Math.min(0.99, (d.Db / 2 + 0.25) / d.Rp));
  for (let k = 0; k < d.n; k++) {
    const a0 = (TAU * k) / d.n + hp, a1 = (TAU * (k + 1)) / d.n - hp;
    if (a1 - a0 < 0.01) continue;
    const pts = [];
    const ns = 6;
    for (let i = 0; i <= ns; i++) { const a = a0 + ((a1 - a0) * i) / ns; pts.push([ro * Math.cos(a), ro * Math.sin(a)]); }
    for (let i = ns; i >= 0; i--) { const a = a0 + ((a1 - a0) * i) / ns; pts.push([ri * Math.cos(a), ri * Math.sin(a)]); }
    extrude({ outer: pts, holes: [] }, baseTop, top, m);
  }
  return { m, baseT: baseTop - 0.3 };
}

function sphereMesh(r, cx, cy, cz) {
  const p = [];
  const n = 16;
  for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + (Math.PI * i) / n; p.push([r * Math.cos(a), r * Math.sin(a)]); }
  p[0][0] = 0; p[n][0] = 0;
  return translate(revolve(p.map(([rr, z]) => [Math.max(0, rr), z]), 24), cx, cy, cz);
}

// 반구(납작면 아래, 축 방향 핀 구멍) + 핀
export function hemisphere(Db, pinD = 1.75, holeClr = 0.15) {
  const rb = Db / 2, hr = (pinD + holeClr) / 2, hd = Math.min(rb * 0.65, rb - 0.6);
  const p = [];
  const n = 20;
  for (let i = 0; i <= n; i++) { const a = Math.PI / 2 - (Math.PI / 2) * (i / n); p.push([rb * Math.cos(a), rb * Math.sin(a)]); }
  p[0] = [0, rb];
  p.push([hr, 0], [hr, hd], [0, hd]);
  const hemi = revolve(p, 40);
  const pinL = +(2 * hd - 0.4).toFixed(2);
  const pin = extrude({ outer: circle(pinD / 2, 24), holes: [] }, 0, pinL);
  return { hemi, pin, pinL, holeD: hr * 2, depth: hd };
}

// 프린트 베어링 전체: 출력용 부품(눕힌 방향) + 조립 상태 메쉬
export function buildPrinted(spec) {
  const d = sizePrinted(spec);
  const parts = [], asm = [];
  const zc = d.W / 2;
  const segs = 128;
  if (d.assembly === 'split') {
    const pin = raceProfile(d, 'in', 0, zc), pout = raceProfile(d, 'out', 0, zc);
    const inHalf = revolve(pin, segs), outHalf = revolve(pout, segs);
    // 출력: 쪼갠 면(z=zc)을 바닥에 → 뒤집기
    parts.push({ key: 'raceIn', name: '안쪽 레이스 반쪽', qty: 2, mesh: toBed(flipX(inHalf)) });
    parts.push({ key: 'raceOut', name: '바깥 레이스 반쪽', qty: 2, mesh: toBed(flipX(outHalf)) });
    const mirror = (m) => translate(flipX(m), 0, 0, d.W);
    asm.push({ m: inHalf, c: 'race' }, { m: mirror(inHalf), c: 'race' }, { m: outHalf, c: 'race2' }, { m: mirror(outHalf), c: 'race2' });
  } else {
    // 한 덩어리 + 채움 홈(slot): 슬롯 구간에서 윗쪽 턱을 깎음
    const half = Math.asin(Math.min(0.99, (d.Db / 2 + 0.4) / d.Rp));
    const inBottom = d.Rp - d.rg * d.kd, outBottom = d.Rp + d.rg * d.kd;
    const inSlot = (t) => { const a = Math.atan2(Math.sin(t), Math.cos(t)); return Math.abs(a) < half; };
    const pin = raceProfile(d, 'in', 0, d.W), pout = raceProfile(d, 'out', 0, d.W);
    const ri = revolve((t) => (inSlot(t) ? pin.map(([r, z]) => [z > zc + 1e-9 && r > d.ID / 2 + 1e-6 ? Math.min(r, inBottom) : r, z]) : pin), segs);
    const ro = revolve((t) => (inSlot(t) ? pout.map(([r, z]) => [z > zc + 1e-9 && r < d.OD / 2 - 1e-6 ? Math.max(r, outBottom) : r, z]) : pout), segs);
    parts.push({ key: 'raceIn', name: '안쪽 레이스(채움 홈)', qty: 1, mesh: ri });
    parts.push({ key: 'raceOut', name: '바깥 레이스(채움 홈)', qty: 1, mesh: ro });
    asm.push({ m: ri, c: 'race' }, { m: ro, c: 'race2' });
  }
  if (d.cage) {
    const cg = cageMeshes(d);
    parts.push({ key: 'cage', name: '케이지(왕관형)', qty: 1, mesh: toBed(cg.m) });
    asm.push({ m: cg.m, c: 'cage' });
  }
  let ballInfo = null;
  if (d.kind === 'roller') {
    for (let k = 0; k < d.n; k++) {
      const a = (TAU * k) / d.n;
      asm.push({ m: extrude({ outer: circle(d.Db / 2, 16, d.Rp * Math.cos(a), d.Rp * Math.sin(a)), holes: [] }, zc - d.Lr / 2, zc + d.Lr / 2), c: 'ball' });
    }
  } else {
    for (let k = 0; k < d.n; k++) {
      const a = (TAU * k) / d.n;
      asm.push({ m: sphereMesh(d.Db / 2, d.Rp * Math.cos(a), d.Rp * Math.sin(a), zc), c: 'ball' });
    }
    if (d.ballSource === 'printed') {
      const h = hemisphere(d.Db, spec.pinD ?? 1.75, spec.holeClr ?? 0.15);
      ballInfo = h;
      parts.push({ key: 'hemi', name: `공 반구 (Ø${d.Db})`, qty: 2 * d.n, mesh: h.hemi });
      parts.push({ key: 'ballPin', name: `반구 연결 핀 Ø${spec.pinD ?? 1.75}×${h.pinL}`, qty: d.n, mesh: h.pin, note: '필라멘트(1.75mm)를 잘라 써도 됨' });
    }
  }
  return { d, parts, asm, ballInfo };
}

// ---------- 프린트-인-플레이스 기어 베어링 (학습용, 헤링본 유성) ----------
export function buildGearBearing(spec) {
  const OD = spec.OD, ID = spec.ID, W = spec.W, N = spec.N || 5, b = spec.backlash ?? 0.5;
  const m = spec.m || Math.max(0.8, Math.min(1.5, +(OD / 40).toFixed(2)));
  const wall = 1.6, beta = ((spec.helix ?? 30) * Math.PI) / 180;
  const maxRoot = OD / 2 - wall;
  let best = null;
  for (let Zs = 9; Zs <= 60; Zs++) for (let Zp = 7; Zp <= 40; Zp++) {
    const Zr = Zs + 2 * Zp;
    if ((Zs + Zr) % N) continue;
    const rr = (m * Zr) / 2;
    if (rr + 1.25 * m > maxRoot) continue;
    if ((m * Zs) / 2 - 1.25 * m < ID / 2 + 1.2) continue;
    const a = (m * (Zs + Zp)) / 2;
    if (2 * a * Math.sin(Math.PI / N) - m * (Zp + 2) < 0.8) continue;
    const sc = Zr * 10 - Math.abs(Zs - Zp);
    if (!best || sc > best.sc) best = { Zs, Zp, Zr, a, sc };
  }
  if (!best) return { ok: false, msg: '이 크기로는 기어 베어링 잇수 조합을 못 찾음 (바깥지름을 키우거나 안지름을 줄이세요)' };
  const { Zs, Zp, Zr, a } = best;
  const rs = (m * Zs) / 2, rp = (m * Zp) / 2, rr = (m * Zr) / 2;
  const t = Math.tan(beta);
  const herr = (k) => (z) => k * (W / 2 - Math.abs(z - W / 2));
  const steps = 16;
  const sun = extrudeTwist({ outer: externalGear(Zs, m, b), holes: [holeCircle(ID / 2)] }, 0, W, herr(t / rs), steps);
  const ring = extrudeTwist({ outer: circle(OD / 2, 128), holes: [internalGearHole(Zr, m, b, ringPhase(Zp, Zr))] }, 0, W, herr(-t / rr), steps);
  const all = [...sun, ...ring];
  const asm = [{ m: sun, c: 'sun' }, { m: ring, c: 'ring' }];
  const planetBase = { outer: externalGear(Zp, m, b), holes: [] };
  const pm = extrudeTwist(planetBase, 0, W, herr(-t / rp), steps);
  for (let k = 0; k < N; k++) {
    const { phi, psi } = planetPhase(k, N, Zs, Zp);
    const p = translate(rotateZ(pm, psi), a * Math.cos(phi), a * Math.sin(phi), 0);
    all.push(...p); asm.push({ m: p, c: 'planet' });
  }
  return { ok: true, m, Zs, Zp, Zr, N, parts: [{ key: 'gearBearing', name: `기어 베어링 한 덩어리 (선${Zs}·유성${Zp}×${N}·링${Zr}, m${m})`, qty: 1, mesh: all }], asm, vol: meshVolume(all) };
}
