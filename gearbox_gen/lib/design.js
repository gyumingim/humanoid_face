// design.js — 입력값 → 계산 + 부품 메쉬 + 부품표. DOM 없음 (node CLI 에서도 그대로 사용).
import { TAU, circle, holeCircle, hexagon, starUnion, rayCircle, rayStadium, stack, extrude, revolve, translate, rotateZ, flipX, toBed, meshVolume } from './geom.js';
import { externalGear, internalGearHole, findCombos, checkCombo, planetPhase, ringPhase, lewisStress } from './gearmath.js';
import { MATERIALS, SCREWS, SCREW_LENGTHS, STEEL_BALLS, STEEL_PINS, BB_DIA, STEEL_SUN_SIGMA } from './data.js';
import { pickStd, stdBearingMesh, sizePrinted, buildPrinted } from './bearings.js';

export const DEFAULTS = {
  motor: { name: '8108 대형 아웃러너 (~100KV)', od: 87, h: 26, shaft: 6, baseBC: 30, baseN: 4, baseM: 3, rotorBC: 25, rotorN: 4, rotorM: 3, kv: 100, icont: 15, ipeak: 40, weight: 270 },
  sunMount: 'rotor',        // 'rotor' 로터 볼트 / 'shaft' 축 구멍
  joint: 'other',           // 'other' 6~9:1, 'knee' 무릎·고관절 피치 12~15:1
  targetMode: 'ratio', ratio: 6, reqTorque: 15, reqSpeed: 60,
  V: 24, eff: 0.9,
  m: 1.5, T: 14, N: 3, material: 'PLAP', sunMetal: false,
  backlash: 0.2, tolBearing: 0.12, tolShaft: 0.15,
  planetBrg: 'std',         // 'std' | 'bushing' | 'printed'
  outBrg: 'std',            // 'std' | 'printed'
  printed: { kind: 'ball', ballSource: 'printed', Db: 6, c: 0.2, groove: 'V', cage: false, assembly: 'split', pinD: 1.75, holeClr: 0.15, rollerD: 3, rollerL: 6 },
  radialLoad: 250,          // 출력 베어링에 걸리는 반경 하중 N (무릎 ≈ 200~300, 추정)
  combo: null,              // {Zs, Zp} 사용자가 고른 조합
};

export function mergeParams(p = {}) {
  const d = JSON.parse(JSON.stringify(DEFAULTS));
  for (const k of Object.keys(p)) {
    if (p[k] && typeof p[k] === 'object' && !Array.isArray(p[k]) && d[k] && typeof d[k] === 'object') Object.assign(d[k], p[k]);
    else if (p[k] !== undefined) d[k] = p[k];
  }
  return d;
}

const r2 = (x, n = 1) => +(+x).toFixed(n);
const pickLen = (min, max) => SCREW_LENGTHS.find((L) => L >= min - 1e-6 && L <= max + 1e-6) ?? SCREW_LENGTHS.find((L) => L >= min) ?? SCREW_LENGTHS[SCREW_LENGTHS.length - 1];

// ---------- 1) 숫자 계산만 (빠름) ----------
export function calcDesign(P0) {
  const P = mergeParams(P0);
  const W = [];       // 경고 [{lv:'danger'|'warn'|'info', t}]
  const mo = P.motor, m = P.m, T = P.T, N = P.N;
  const mat = MATERIALS[P.material] || MATERIALS.PLAP;
  const Kt = 8.27 / mo.kv;
  const Tm = { cont: Kt * mo.icont, peak: Kt * mo.ipeak };

  // 목표 감속비
  let target = +P.ratio, rec = null;
  if (P.targetMode === 'torque') {
    const rmin = P.reqTorque / (Tm.peak * P.eff);
    const rmax = (0.8 * mo.kv * P.V) / P.reqSpeed;
    rec = { rmin, rmax, ok: rmin <= rmax };
    target = rmin <= rmax ? Math.min(rmax, Math.max(rmin * 1.25, rmin)) : rmin;
    if (!rec.ok) W.push({ lv: 'danger', t: `이 모터로는 토크 ${P.reqTorque}N·m 와 속도 ${P.reqSpeed}rpm 을 같이 못 냄 (필요 감속비 ≥${rmin.toFixed(1)} 인데 속도 때문에 ≤${rmax.toFixed(1)}). 더 큰 모터나 높은 전압이 필요.` });
  }
  if (target > 20) W.push({ lv: 'warn', t: `감속비 ${target.toFixed(1)}:1 은 너무 큼 — 모터 관성이 감속비²배로 커져 충격에 약하고 역구동이 안 됨.` });
  if (P.joint === 'knee' && target < 11) W.push({ lv: 'info', t: '무릎·고관절 피치는 보통 12~15:1 을 씀 (토크가 큼). 1단 유성으로 12:1 넘기면 링기어가 커짐.' });

  // 잇수 조합
  const sizeR = mo.od / 2;
  let combos = findCombos({ target, m, N, minZ: 12, sizeR, ratioMin: target * 0.75, ratioMax: target * 1.3, maxR: mo.od * 1.3 + 15 });
  if (!combos.length) combos = findCombos({ target, m, N, minZ: 12, sizeR });
  if (!combos.length) return { P, error: '조건에 맞는 잇수 조합이 없음 (유성기어 개수나 모듈을 바꿔 보세요)', W };
  let sel = P.combo && combos.find((c) => c.Zs === P.combo.Zs && c.Zp === P.combo.Zp);
  if (P.combo && !sel) {
    const c = checkCombo(P.combo.Zs, P.combo.Zp, P.combo.Zs + 2 * P.combo.Zp, m, N);
    if (c.assembly && c.neighbor) sel = { Zs: P.combo.Zs, Zp: P.combo.Zp, Zr: P.combo.Zs + 2 * P.combo.Zp, ...c };
  }
  sel = sel || combos[0];
  const { Zs, Zp, Zr } = sel;
  const ratio = 1 + Zr / Zs;
  const rs = (m * Zs) / 2, rp = (m * Zp) / 2, rr = (m * Zr) / 2, a = rs + rp;
  if (Math.abs(ratio - target) / target > 0.12) W.push({ lv: 'warn', t: `모터 지름 안팎 크기로 맞추려니 ${target.toFixed(1)}:1 대신 ${ratio.toFixed(2)}:1 이 골라짐. 더 높은 비가 필요하면 아래 표에서 큰 조합을 고르거나(링이 커짐) 모듈을 줄이거나, 2단 유성(1단당 약 ${Math.sqrt(target).toFixed(1)}:1, 다음 버전)을 쓰세요.` });
  if (target >= 11 && rr + 1.25 * m > mo.od / 2 * 1.25) W.push({ lv: 'warn', t: `높은 감속비 때문에 링기어(지름 ${(2 * rr).toFixed(0)}mm)가 모터보다 훨씬 큼 → 2단 유성(다음 버전) 또는 6~9:1 + 더 큰 모터를 권장.` });
  if (Zs < 17) W.push({ lv: Zs < 14 ? 'warn' : 'info', t: `선기어 ${Zs}개 이는 언더컷 기준(17개)보다 적음 — 이뿌리가 약간 약하고 맞물림이 덜 부드러움.` });
  if (!sel.sunPlanetOk) W.push({ lv: 'warn', t: '선·유성 이끝 간섭 가능성(전위 없이 작은 잇수) — 출력 후 손으로 돌려 걸림 확인, 필요하면 맞물림 틈을 키우세요.' });

  // 성능
  const perf = {
    Kt, Tm,
    joint: { cont: Tm.cont * ratio * P.eff, peak: Tm.peak * ratio * P.eff },
    rpmMotor: mo.kv * P.V,
    rpmJoint: (mo.kv * P.V) / ratio,
    rpmJointReal: (0.8 * mo.kv * P.V) / ratio,
    reflected: ratio * ratio,
  };
  if (perf.joint.peak > 28) W.push({ lv: 'warn', t: `관절 피크 토크 ${perf.joint.peak.toFixed(1)}N·m — 프린트 기어 현실 한계는 대략 연속 10~15 / 피크 25~30N·m (추정). 금속 선기어·폭 넓히기·PA-CF 고려.` });
  else if (perf.joint.cont > 15) W.push({ lv: 'warn', t: `관절 연속 토크 ${perf.joint.cont.toFixed(1)}N·m — 프린트 기어 연속 한계(약 10~15N·m, 추정)에 가까움.` });

  // 강도 (루이스)
  const sCont = lewisStress({ Tsun: Tm.cont * 1000, Zs, Zp, Zr, m, N, b: T });
  const sPeak = lewisStress({ Tsun: Tm.peak * 1000, Zs, Zp, Zr, m, N, b: T });
  const allowSun = P.sunMetal ? STEEL_SUN_SIGMA : mat.sigma;
  const judge = (sp, sc, allow) => {
    const sf = Math.min(allow / sp, (0.5 * allow) / sc);
    return { peak: sp, cont: sc, allow, sf, lv: sf >= 1.5 ? 'safe' : sf >= 1.0 ? 'warn' : 'danger' };
  };
  const strength = {
    Ft: sPeak.Ft,
    sun: judge(sPeak.sun, sCont.sun, allowSun),
    planet: judge(sPeak.planet, sCont.planet, mat.sigma),
    ring: judge(sPeak.ring, sCont.ring, mat.sigma),
  };
  const worst = ['sun', 'planet', 'ring'].reduce((w, k) => (strength[k].sf < strength[w].sf ? k : w), 'sun');
  if (strength[worst].lv === 'danger') W.push({ lv: 'danger', t: `강도 위험: ${({ sun: '선기어', planet: '유성기어', ring: '링기어' })[worst]} 이뿌리 응력이 허용치를 넘음 (피크 ${strength[worst].peak.toFixed(0)}MPa / 허용 ${strength[worst].allow}MPa). 모듈·기어 폭을 키우거나 금속 선기어, 전류 제한을 쓰세요.` });

  // 나사
  const housingM = 3, hs = SCREWS[housingM];
  const clr = (d) => d + 0.2 + P.tolShaft;

  // 유성 베어링
  const planetODmax = 2 * (rp - 1.25 * m) - 3;
  const pb = choosePlanetBearing(P, planetODmax, W);
  const pinM = pb.pinM, ps = SCREWS[pinM];
  const nutR = ps.nutAF / Math.sqrt(3);
  pb.radialPeak = 2 * strength.Ft; // 유성 하나에 걸리는 반경 하중(피크) ≈ 2·Ft
  if (pb.capacity && pb.capacity < pb.radialPeak) W.push({ lv: 'danger', t: `유성 베어링이 약함: 견딤 ≈${pb.capacity}N (추정) < 걸리는 힘 ≈${pb.radialPeak.toFixed(0)}N (피크).` });

  // 출력 베어링
  const IDmaxNut = 2 * (a - nutR - 1.8);
  const ob = chooseOutputBearing(P, a, nutR, IDmaxNut, W);
  if (ob.capacity < P.radialLoad) W.push({ lv: 'danger', t: `출력 베어링이 약함: 견딤 ≈${ob.capacity}N (추정) < 관절 반경 하중 ${P.radialLoad}N. 표준 베어링(68xx)이나 강철 볼을 쓰세요.` });

  // 치수 배치 (z: 모터 컵 바닥 = 0, 위로 출력)
  const tb = 4;
  const zBell = tb + mo.h;
  const rsM = SCREWS[mo.rotorM] || SCREWS[3];
  let zf0 = zBell + 0.5, zf1, flange = null;
  if (P.sunMount === 'rotor') {
    const cbD = rsM.head + 0.5, cbDepth = rsM.headH + 0.2, base = 1.8;
    zf1 = zf0 + base + cbDepth;
    flange = { cbD, cbDepth, base, R: mo.rotorBC / 2 + cbD / 2 + 1.5 };
  } else zf1 = zf0;
  const zc0 = zf1 + 0.5 + ps.headH;
  const tcl = 4, zc1 = zc0 + tcl;
  const zp0 = zc1 + 0.3, zp1 = zp0 + T;
  const zu0 = zp1 + 0.3;
  const Lbase = zu0 - zc0, tcuMin = Math.max(4, ps.nutH + 1.6);
  const pinL = SCREW_LENGTHS.find((L) => L >= Lbase + tcuMin - 0.2 - 1e-6) || Math.ceil(Lbase + tcuMin);
  const tcu = pinL - Lbase + 0.2;
  const zu1 = zu0 + tcu;
  const zR0 = zc0 - 0.5, zR1 = zu1 + 0.5;
  const coverH = ob.w + 1.5;
  const zCov1 = zR1 + coverH;
  const hubTop = zCov1 + 1.0;

  const cupInner = Math.max(mo.od / 2 + 1, a + ps.head / 2 + 0.8);
  const Rbc = Math.max(rr + 1.25 * m + 1.2 + clr(housingM) / 2, cupInner + hs.insD / 2 + 1.0, ob.od / 2 + P.tolBearing / 2 + 1.2 + clr(housingM) / 2);
  const Rh = Rbc + Math.max(clr(housingM), hs.insD) / 2 + 2.0;
  const Rcp = rr - m - 0.75;
  if (a + ps.head / 2 > Rcp - 0.3) W.push({ lv: 'warn', t: '유성 핀 머리가 캐리어 판 가장자리에 너무 가까움 — 유성기어 잇수/모듈을 키우세요.' });
  if (a - ps.head / 2 < rs + m + 0.75 + 0.6) W.push({ lv: 'warn', t: '유성 핀 머리가 선기어 구멍에 가까움.' });

  const L = { tb, zBell, zf0, zf1, flange, zc0, zc1, zp0, zp1, zu0, zu1, tcu, zR0, zR1, coverH, zCov1, hubTop, cupInner, cupOuter: cupInner + 2.5, Rbc, Rh, Rcp, a, rs, rp, rr };

  // 출력 허브 볼트
  const hubM = ob.id >= 20 ? 3 : 2, hubN = ob.id >= 20 ? 4 : 3;
  const hubBC = 2 * (ob.id / 2 - SCREWS[hubM].insD / 2 - 1.2);
  const housingL = pickLen(coverH + (zR1 - zR0) + 3, coverH + (zR1 - zR0) + hs.insL - 0.3);
  const motorL = pickLen(tb + 3, tb + 4);
  const rotorL = pickLen(1.8 + 3, 1.8 + 4);

  const bom = [];
  if (ob.type === 'std') bom.push({ item: `출력 베어링 ${ob.name} (${ob.id}×${ob.od}×${ob.w})`, qty: 1, note: `정하중 C0≈${ob.capacity}N (추정)` });
  else bom.push({ item: `출력 베어링 = 프린트 ${ob.printed.kind === 'roller' ? '롤러' : '볼'} 베어링 (${ob.id}×${r2(ob.od)}×${ob.w})`, qty: 1, note: `견딤 ≈${ob.capacity}N (추정) · 아래 프린트 부품 참고` });
  if (pb.type === 'std') bom.push({ item: `유성 베어링 ${pb.name} (${pb.id}×${pb.od}×${pb.w})`, qty: N * pb.stackN, note: `유성 하나에 ${pb.stackN}개` });
  else if (pb.type === 'printed') bom.push({ item: `유성 베어링 = 프린트 (${pb.id}×${r2(pb.od)}×${pb.w})`, qty: N, note: `견딤 ≈${pb.capacity}N (추정)` });
  else bom.push({ item: `유성 미끄럼 부싱 (캐리어 일체 슬리브, Ø${r2(pb.sleeveD)})`, qty: N, note: '그리스 필수. 강철 핀/볼트 위 프린트 슬리브' });
  if (ob.type === 'printed' || pb.type === 'printed') {
    const pr = [ob, pb].filter((x) => x.type === 'printed');
    for (const x of pr) {
      const cnt = (x === pb ? N : 1) * x.printed.n;
      const src = x.printed.kind === 'roller' ? `강철 핀 롤러 Ø${x.printed.Db}×${x.printed.Lr}` : x.printed.ballSource === 'steel' ? `강구 Ø${x.printed.Db}` : x.printed.ballSource === 'bb' ? '6mm 에어소프트 BB' : `프린트 공 Ø${x.printed.Db} (반구 ${cnt * 2}개 + 핀 ${cnt}개)`;
      bom.push({ item: `${x === pb ? '유성' : '출력'} 베어링 구름체: ${src}`, qty: cnt, note: x.printed.kind === 'roller' ? '시판 다웰/니들 핀' : '' });
    }
  }
  bom.push({ item: `유성 핀 볼트 M${pinM}×${pinL} (소켓 캡) + 너트`, qty: N, note: '아래에서 끼우고 위 캐리어 육각 홈에 너트' });
  if (pb.type !== 'bushing') bom.push({ item: `핀 스페이서 (프린트, 두께 ${r2(pb.hb, 2)}mm)`, qty: N, note: '유성 베어링 안쪽 링 위에 끼움' });
  bom.push({ item: `하우징 볼트 M${housingM}×${housingL}`, qty: 6, note: `덮개→링→모터 컵 (컵 윗면 M${housingM} 열압입 인서트 6개)` });
  bom.push({ item: `M${housingM} 열압입 인서트 (구멍 Ø${hs.insD}, 깊이 ${hs.insL})`, qty: 6 + (hubM === 3 ? hubN : 0), note: '인두로 눌러 박음. 구멍 지름은 인서트 제품에 맞게 확인' });
  if (hubM === 2) bom.push({ item: `M2 열압입 인서트 (출력 허브)`, qty: hubN, note: '' });
  bom.push({ item: `출력 플랜지 볼트 M${hubM}`, qty: hubN, note: `출력 허브 볼트 원 Ø${r2(hubBC)}` });
  bom.push({ item: `모터 고정 볼트 M${mo.baseM}×${motorL}`, qty: mo.baseN, note: '⚠ 모터 안 코일에 닿지 않게 나사 깊이 꼭 확인' });
  if (P.sunMount === 'rotor') bom.push({ item: `선기어→로터 볼트 M${mo.rotorM}×${rotorL}`, qty: mo.rotorN, note: '로터 윗면 나사 깊이 확인' });
  else bom.push({ item: '선기어 고정: 축 D컷/세트나사 또는 록타이트 638', qty: 1, note: '축 돌출 길이 확인 필요' });
  bom.push({ item: 'M3 와셔', qty: N * 2, note: '핀 볼트 머리·너트 쪽' });
  bom.push({ item: '자석 엔코더 AS5047P 또는 MT6701 보드 + 지름방향 착자 자석 Ø6×2.5', qty: 1, note: '모터 축 아래 끝에 자석 접착, 컵 바닥 아래 1~2mm 에 센서' });
  bom.push({ item: '출력쪽 절대 위치: 출력축 엔코더(두 번째 MT6701) 또는 기계 멈춤(호밍)', qty: 1, note: '모터쪽 엔코더만으로는 켤 때 관절 각도를 모름' });
  bom.push({ item: '그리스 (PTFE/리튬, 플라스틱 호환)', qty: 1, note: '기어·베어링' });

  const mass = { motor: mo.weight || 0 };
  return { P, W, target, rec, combos: combos.slice(0, 10), sel, Zs, Zp, Zr, ratio, perf, strength, worst, mat, pb, ob, L, pinM, pinL, housingM, housingL, hubM, hubN, hubBC, bom, mass, clr };
}

function choosePlanetBearing(P, ODmax, W) {
  const tolB = P.tolBearing, T = P.T;
  const want = P.planetBrg;
  const bushing = () => {
    const pinM = ODmax >= 4 + 0.35 + 3 + 0.35 + 3 ? 4 : 3;
    const sleeveD = pinM + 0.2 + P.tolShaft + 3.0;
    return { type: 'bushing', pinM, sleeveD, boreD: sleeveD + 0.35, capacity: 0, name: '미끄럼 부싱' };
  };
  if (want === 'printed') {
    const pr = P.printed;
    const pinM = 3, ID = pinM + P.tolShaft;
    const fitDb = (od) => 2 * ((od - ID) / 4 - 1.2 - pr.c / 2) / (pr.kind === 'ball' && pr.groove === 'V' ? Math.SQRT2 : 1);
    const dbMax = fitDb(ODmax - tolB);
    let Db = null;
    if (pr.kind === 'roller') Db = [...STEEL_PINS].reverse().find((d) => d <= dbMax);
    else if (pr.ballSource === 'bb') Db = BB_DIA <= dbMax ? BB_DIA : null;
    else if (pr.ballSource === 'steel') Db = [...STEEL_BALLS].reverse().find((d) => d <= dbMax && d >= 3);
    else Db = dbMax >= 5 ? Math.min(pr.Db, Math.floor(dbMax * 2) / 2) : null;
    if (Db) {
      const Lr = Math.max(2, Math.floor(T - 0.4 - 2.4 - 0.3));
      const d = sizePrinted({ ...pr, kind: pr.kind, ID, Db, Lr, cage: pr.cage && pr.kind === 'ball' });
      if (d.OD + tolB <= ODmax + 1e-6 && d.W <= T - 0.4 + 1e-6) {
        return { type: 'printed', pinM, id: ID, od: d.OD, w: d.W, stackN: 1, Ws: d.W, boreD: d.OD + tolB, capacity: d.capacity, printed: d, spec: { ...pr, ID, Db, Lr } };
      }
    }
    W.push({ lv: 'warn', t: `유성기어 안(최대 Ø${ODmax.toFixed(1)})에 프린트 베어링이 안 들어감 (공이 너무 작아짐) → 유성은 '강철 핀 + 미끄럼 부싱'으로 바꿈. 유성 모듈/잇수를 키우면 들어갈 수 있음.` });
    return bushing();
  }
  if (want === 'bushing') return bushing();
  const b = pickStd((x) => [3, 4, 5].includes(x.id) && x.od + tolB <= ODmax && x.w <= T - 0.4, (x, y) => y.id - x.id || y.c0 - x.c0);
  if (!b) { W.push({ lv: 'warn', t: '유성기어가 작아 표준 베어링이 안 들어감 → 미끄럼 부싱으로 바꿈.' }); return bushing(); }
  const stackN = Math.max(1, Math.min(2, Math.floor((T - 0.4) / b.w)));
  return { type: 'std', pinM: b.id, ...b, stackN, Ws: stackN * b.w, boreD: b.od + tolB, capacity: b.c0 * stackN };
}

function chooseOutputBearing(P, a, nutR, IDmax, W) {
  const lim = a - nutR - 0.5; // 어깨 반지름 한계
  if (P.outBrg === 'printed') {
    const pr = P.printed;
    const Db = pr.kind === 'roller' ? pr.rollerD : pr.ballSource === 'bb' ? BB_DIA : pr.Db;
    let ID = Math.floor(Math.min(IDmax, 60));
    for (; ID >= 10; ID--) {
      const d = sizePrinted({ ...pr, ID, Db, Lr: pr.rollerL });
      if (d.Rp - d.g / 2 - 0.3 <= lim) {
        for (const msg of d.msgs) W.push({ lv: 'info', t: '출력 베어링: ' + msg });
        return { type: 'printed', id: ID, od: d.OD, w: d.W, capacity: d.capacity, printed: d, spec: { ...pr, ID, Db, Lr: pr.rollerL }, shoulderR: d.Rp - d.g / 2 - 0.3, lipR: d.Rp + d.g / 2 + 0.3 };
      }
    }
    W.push({ lv: 'warn', t: '출력용 프린트 베어링이 들어갈 자리가 없어 표준 베어링으로 바꿈.' });
  }
  const sh = (b) => (b.id + 0.35 * (b.od - b.id)) / 2;
  let b = pickStd((x) => x.id >= 10 && x.id <= IDmax && /^6[78]/.test(x.name) && sh(x) <= lim, (x, y) => y.id - x.id || y.c0 - x.c0);
  if (!b) { b = pickStd((x) => x.name === '6700'); W.push({ lv: 'warn', t: '출력 베어링 자리가 좁아 6700(10×15×4)을 씀 — 핀 너트와 가까우니 확인.' }); }
  return { type: 'std', ...b, capacity: b.c0, shoulderR: sh(b), lipR: (b.id + 0.6 * (b.od - b.id)) / 2 };
}

// ---------- 2) 부품 메쉬 ----------
// 결과 parts: [{key,name,qty,color,explode, asm:[mesh...], print: mesh|null, printable}]
export function buildParts(C) {
  const { P, L, Zs, Zp, Zr, pb, ob } = C;
  const m = P.m, N = P.N, b = P.backlash, mo = P.motor;
  const clr = C.clr, tolB = P.tolBearing;
  const hs = SCREWS[C.housingM], ps = SCREWS[C.pinM];
  const parts = [];
  const add = (o) => { parts.push(o); return o; };
  const boltAng = (k) => TAU * (k / 6) + Math.PI / 6;
  const housingHoles = (d) => Array.from({ length: 6 }, (_, k) => holeCircle(d / 2, L.Rbc * Math.cos(boltAng(k)), L.Rbc * Math.sin(boltAng(k))));
  const pinPos = Array.from({ length: N }, (_, k) => { const t = (TAU * k) / N; return [L.a * Math.cos(t), L.a * Math.sin(t)]; });
  const pinHoles = (d) => pinPos.map(([x, y]) => holeCircle(d / 2, x, y));

  // ① 모터 컵 (마운트)
  {
    const R = L.cupOuter, ri = L.cupInner, zF = L.zR0 - 6;
    const center = Math.max(5, mo.shaft / 2 + 1.5);
    const mh = Array.from({ length: mo.baseN }, (_, k) => { const t = Math.PI / 4 + (TAU * k) / mo.baseN; return holeCircle(clr(mo.baseM) / 2, (mo.baseBC / 2) * Math.cos(t), (mo.baseBC / 2) * Math.sin(t)); });
    const sens = [holeCircle(clr(2) / 2, 0, 9), holeCircle(clr(2) / 2, 0, -9)];
    const layers = [{ region: { outer: circle(R, 128), holes: [holeCircle(center), ...mh, ...sens] }, z0: 0, z1: L.tb }];
    const slotH = Math.min(8, zF - L.tb - 1);
    const gapA = 14 / R;
    const cshape = [];
    const ns = 96;
    for (let i = 0; i <= ns; i++) { const t = Math.PI / 2 + gapA / 2 + ((TAU - gapA) * i) / ns; cshape.push([R * Math.cos(t), R * Math.sin(t)]); }
    for (let i = ns; i >= 0; i--) { const t = Math.PI / 2 + gapA / 2 + ((TAU - gapA) * i) / ns; cshape.push([ri * Math.cos(t), ri * Math.sin(t)]); }
    if (slotH > 1) layers.push({ region: { outer: cshape, holes: [] }, z0: L.tb, z1: L.tb + slotH });
    layers.push({ region: { outer: circle(R, 128), holes: [circle(ri, 128)] }, z0: L.tb + Math.max(0, slotH), z1: zF });
    layers.push({ region: { outer: circle(L.Rh, 128), holes: [circle(ri, 128)] }, z0: zF, z1: L.zR0 - hs.insL });
    layers.push({ region: { outer: circle(L.Rh, 128), holes: [circle(ri, 128), ...housingHoles(hs.insD)] }, z0: L.zR0 - hs.insL, z1: L.zR0 });
    const mesh = stack(layers);
    add({ key: 'cup', name: '모터 컵(마운트)', qty: 1, color: 'cup', explode: -2, asm: [mesh], print: toBed(mesh), printable: true, tip: '바닥면을 아래로. 서포트 필요 없음.' });
  }
  // 모터 (보기용)
  {
    const mm = stack([{ region: { outer: circle(mo.od / 2, 96), holes: [] }, z0: L.tb, z1: L.zBell }, { region: { outer: circle(mo.shaft / 2, 24), holes: [] }, z0: L.tb - 3, z1: L.zBell + 2 }]);
    add({ key: 'motor', name: '모터(보기용)', qty: 1, color: 'motor', explode: -2, asm: [mm], print: null, printable: false });
  }
  // ③ 선기어
  {
    const gear = externalGear(Zs, m, b);
    const layers = [];
    const rootR = L.rs - 1.25 * m;
        if (P.sunMount === 'rotor') {
      // 두 부품: 로터 어댑터(카운터보어 볼트 + 육각 보스) + 선기어(육각 구멍). 볼트를 먼저 조이고 선기어를 끼움.
      const f = L.flange;
      const shaftH = holeCircle((mo.shaft + 1.0) / 2);
      const rotPts = Array.from({ length: mo.rotorN }, (_, k) => { const t = Math.PI / 4 + (TAU * k) / mo.rotorN; return [(mo.rotorBC / 2) * Math.cos(t), (mo.rotorBC / 2) * Math.sin(t)]; });
      const thru = rotPts.map(([x, y]) => holeCircle(clr(mo.rotorM) / 2, x, y));
      const cb = rotPts.map(([x, y]) => holeCircle(f.cbD / 2, x, y));
      const af = Math.min(Math.sqrt(3) * (rootR - 1.2), 2 * (mo.rotorBC / 2 - f.cbD / 2 - 0.8));
      if (af / 2 - (mo.shaft + 1) / 2 < 1.0) C.W.push({ lv: 'warn', t: `선기어가 작아 어댑터 육각(맞변 ${af.toFixed(1)}mm)이 모터 축 구멍에 비해 얇음 → 선기어 잇수를 늘리거나 '축 구멍' 방식을 고려.` });
      const bossH = Math.min(8, (L.zp1 - L.zf1) * 0.6);
      const ad = stack([
        { region: { outer: circle(f.R, 96), holes: [shaftH, ...thru] }, z0: L.zf0, z1: L.zf0 + f.base },
        { region: { outer: circle(f.R, 96), holes: [shaftH, ...cb] }, z0: L.zf0 + f.base, z1: L.zf1 },
        { region: { outer: hexagon(af), holes: [shaftH] }, z0: L.zf1, z1: L.zf1 + bossH },
      ]);
      add({ key: 'sunAdapter', name: '로터 어댑터 (선기어 받침)', qty: 1, color: 'sun2', explode: -1.4, asm: [ad], print: toBed(ad), printable: true, tip: '판을 아래로. 로터에 볼트로 먼저 고정 → 선기어를 육각에 끼움.' });
      layers.push({ region: { outer: gear, holes: [hexagon(af + 0.25)] }, z0: L.zf1, z1: L.zp1 });
      C.sunHexAF = af;
    } else {
      if ((mo.shaft + P.tolShaft) / 2 > rootR - 1.5) C.W.push({ lv: 'warn', t: '모터 축이 선기어에 비해 굵음 — 선기어 벽이 얇아짐.' });
      layers.push({ region: { outer: gear, holes: [holeCircle((mo.shaft + P.tolShaft) / 2)] }, z0: L.zf0, z1: L.zp1 });
    }
    const mesh = stack(layers);
    add({ key: 'sun', name: P.sunMetal ? '선기어 (금속 권장 — STL은 참고/시험용)' : '선기어', qty: 1, color: 'sun', explode: -0.8, asm: [mesh], print: toBed(mesh), printable: true, tip: '눕혀서. 0.12mm 레이어, 벽 4겹+, 인필 40%+.' });
  }
  // ④ 유성기어 + 유성 베어링
  {
    const bore = pb.type === 'bushing' ? pb.boreD : pb.boreD;
    const pm = extrude({ outer: externalGear(Zp, m, b), holes: [holeCircle(bore / 2)] }, 0, P.T);
    const asm = [], basm = [];
    for (let k = 0; k < N; k++) {
      const { phi, psi } = planetPhase(k, N, Zs, Zp);
      asm.push(translate(rotateZ(pm, psi), L.a * Math.cos(phi), L.a * Math.sin(phi), L.zp0));
    }
    add({ key: 'planet', name: '유성기어', qty: N, color: 'planet', explode: 0.6, asm, print: toBed(pm), printable: true, tip: '눕혀서. 같은 STL을 개수만큼.' });
    const raceZ = L.zp0 + (P.T - pb.Ws) / 2;
    if (pb.type === 'std') {
      const bm = stdBearingMesh(pb);
      for (const [x, y] of pinPos) for (let s = 0; s < pb.stackN; s++) basm.push(translate(bm, x, y, raceZ + s * pb.w));
      add({ key: 'planetBrg', name: `유성 베어링 ${pb.name} (구매)`, qty: N * pb.stackN, color: 'steel', explode: 0.6, asm: basm, print: null, printable: false });
    } else if (pb.type === 'printed') {
      const pbld = buildPrinted(pb.spec);
      for (const [x, y] of pinPos) for (const a of pbld.asm) basm.push(translate(a.m, x, y, raceZ));
      add({ key: 'planetBrg', name: '유성 프린트 베어링(조립)', qty: N, color: 'race', explode: 0.6, asm: basm, print: null, printable: false });
      for (const pt of pbld.parts) add({ key: 'pb_' + pt.key, name: '유성 베어링: ' + pt.name, qty: pt.qty * N, color: 'race', explode: 0.6, asm: [], print: pt.mesh, printable: true, tip: pt.note || '쪼갠 면을 바닥에. 0.1mm 레이어.' });
    }
    if (pb.type !== 'bushing') {
      const bossR = pb.type === 'printed' ? pb.printed.Rp - pb.printed.g / 2 - 0.3 : (pb.id + 0.4 * (pb.od - pb.id)) / 2;
      pb.bossR = bossR; pb.hb = 0.3 + (P.T - pb.Ws) / 2;
      const sp = extrude({ outer: circle(bossR, 32), holes: [holeCircle(clr(C.pinM) / 2)] }, 0, pb.hb);
      add({ key: 'spacer', name: '핀 스페이서(유성 위쪽)', qty: N, color: 'carrier2', explode: 1.0, asm: pinPos.map(([x, y]) => translate(sp, x, y, L.zu0 - pb.hb)), print: sp, printable: true, tip: '작으니 여러 개 같이.' });
    }
  }
  // ⑤ 캐리어 아래
  {
    const layers = [{ region: { outer: circle(L.Rcp, 128), holes: [holeCircle(L.rs + m + 0.75), ...pinHoles(clr(C.pinM))] }, z0: L.zc0, z1: L.zc1 }];
    if (pb.type === 'bushing') {
      const sr = pb.sleeveD / 2;
      for (const [x, y] of pinPos) {
        layers.push({ region: { outer: circle(sr + 1, 32, x, y), holes: [holeCircle(clr(C.pinM) / 2, x, y)] }, z0: L.zc1, z1: L.zc1 + 0.3 });
        layers.push({ region: { outer: circle(sr, 32, x, y), holes: [holeCircle(clr(C.pinM) / 2, x, y)] }, z0: L.zc1 + 0.3, z1: L.zu0 });
      }
    } else {
      for (const [x, y] of pinPos) layers.push({ region: { outer: circle(pb.bossR, 32, x, y), holes: [holeCircle(clr(C.pinM) / 2, x, y)] }, z0: L.zc1, z1: L.zc1 + pb.hb });
    }
    const mesh = stack(layers);
    add({ key: 'carrierLow', name: pb.type === 'bushing' ? '캐리어 아래 (부싱 슬리브 일체)' : '캐리어 아래', qty: 1, color: 'carrier', explode: 0, asm: [mesh], print: toBed(mesh), printable: true, tip: '판을 아래로.' });
  }
  // ⑥ 캐리어 위 (출력 허브)
  {
    const nutD = ps.nutH + 0.2;
    const hexes = pinPos.map(([x, y]) => hexagon(ps.nutAF + 0.3, x, y, Math.atan2(y, x)));
    const hubR = ob.id / 2;
    const hubS = SCREWS[C.hubM];
    const insH = Array.from({ length: C.hubN }, (_, k) => { const t = (TAU * k) / C.hubN; return holeCircle(hubS.insD / 2, (C.hubBC / 2) * Math.cos(t), (C.hubBC / 2) * Math.sin(t)); });
    const insDepth = Math.min(hubS.insL + 0.5, L.hubTop - L.zR1 - 1);
    const layers = [
      { region: { outer: circle(L.Rcp, 128), holes: pinHoles(clr(C.pinM)) }, z0: L.zu0, z1: L.zu1 - nutD },
      { region: { outer: circle(L.Rcp, 128), holes: hexes }, z0: L.zu1 - nutD, z1: L.zu1 },
      { region: { outer: circle(ob.shoulderR, 96), holes: [] }, z0: L.zu1, z1: L.zR1 },
      { region: { outer: circle(hubR, 96), holes: [] }, z0: L.zR1, z1: L.hubTop - insDepth },
      { region: { outer: circle(hubR, 96), holes: insH }, z0: L.hubTop - insDepth, z1: L.hubTop },
    ];
    const mesh = stack(layers);
    add({ key: 'carrierUp', name: '캐리어 위 (출력 허브)', qty: 1, color: 'carrier2', explode: 1.4, asm: [mesh], print: toBed(mesh), printable: true, tip: '판을 아래로, 허브가 위. 허브는 베어링에 꽉 끼게(필요하면 사포).' });
  }
  // ⑦ 출력 베어링
  {
    if (ob.type === 'std') {
      add({ key: 'outBrg', name: `출력 베어링 ${ob.name} (구매)`, qty: 1, color: 'steel', explode: 2.4, asm: [translate(stdBearingMesh(ob), 0, 0, L.zR1)], print: null, printable: false });
    } else {
      const bl = buildPrinted(ob.spec);
      add({ key: 'outBrg', name: '출력 프린트 베어링(조립)', qty: 1, color: 'race', explode: 2.4, asm: bl.asm.map((a) => translate(a.m, 0, 0, L.zR1)), print: null, printable: false });
      for (const pt of bl.parts) add({ key: 'ob_' + pt.key, name: '출력 베어링: ' + pt.name, qty: pt.qty, color: 'race', explode: 2.4, asm: [], print: pt.mesh, printable: true, tip: pt.note || '쪼갠 면을 바닥에. 0.1mm 레이어.' });
    }
  }
  // ② 링기어 겸 하우징 (고정 귀 2개, M4)
  {
    const lugR = L.Rh + 5;
    const outer = starUnion([rayCircle(L.Rh), rayStadium(lugR, 0, 7), rayStadium(-lugR, 0, 7)], 720);
    const holes = [internalGearHole(Zr, m, b, ringPhase(Zp, Zr)), ...housingHoles(clr(C.housingM)), holeCircle(clr(4) / 2, lugR, 0), holeCircle(clr(4) / 2, -lugR, 0)];
    const mesh = extrude({ outer, holes }, L.zR0, L.zR1);
    add({ key: 'ring', name: '링기어 겸 하우징', qty: 1, color: 'ring', explode: 2.0, asm: [mesh], print: toBed(mesh), printable: true, tip: '눕혀서. 양쪽 귀(M4)로 로봇 몸체에 고정.' });
  }
  // ⑧ 덮개 (출력 베어링 자리)
  {
    const seat = { outer: circle(L.Rh, 128), holes: [circle((ob.od + tolB) / 2, 128), ...housingHoles(clr(C.housingM))] };
    const lip = { outer: circle(L.Rh, 128), holes: [circle(ob.lipR, 128), ...housingHoles(clr(C.housingM))] };
    const mesh = stack([{ region: seat, z0: L.zR1, z1: L.zR1 + ob.w }, { region: lip, z0: L.zR1 + ob.w, z1: L.zCov1 }]);
    add({ key: 'cover', name: '덮개 (출력 베어링 자리)', qty: 1, color: 'cover', explode: 3.0, asm: [mesh], print: toBed(flipX(mesh)), printable: true, tip: '뒤집어서(턱이 바닥). 베어링은 손으로 꾹 눌러 끼움.' });
  }
  // 무게
  let printedG = 0;
  for (const p of parts) if (p.printable && p.print) { p.volume = Math.abs(meshVolume(p.print)); p.grams = (p.volume / 1000) * C.mat.rho * 0.8 * p.qty; printedG += p.grams; }
  C.mass.printed = printedG;
  C.mass.total = printedG + (C.mass.motor || 0) + (pb.type === 'std' ? N * pb.stackN * 1.5 : 0) + (ob.type === 'std' ? ob.od * ob.w * 0.06 : 0) + 15;
  return parts;
}

export function designAll(params) {
  const C = calcDesign(params);
  if (C.error) return C;
  C.parts = buildParts(C);
  return C;
}
