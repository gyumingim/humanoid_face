// data.js — 내장 표: 모터 프리셋, 재질, 베어링, 나사. 대부분 '추정' 값.

// 모터 프리셋 (모두 대략값·추정 — 실제 모터 치수/나사 패턴은 꼭 자로 재서 고칠 것)
export const MOTOR_PRESETS = [
  { id: '5010', name: '5010 드론 아웃러너 (~360KV)', od: 56, h: 26, shaft: 4, baseBC: 25, baseN: 4, baseM: 3, rotorBC: 19, rotorN: 4, rotorM: 3, kv: 360, icont: 12, ipeak: 25, weight: 85 },
  { id: '5208', name: '5208 짐벌 모터 (~25KV, 고저항)', od: 63, h: 25, shaft: 5, baseBC: 30, baseN: 4, baseM: 3, rotorBC: 19, rotorN: 4, rotorM: 3, kv: 25, icont: 1.5, ipeak: 3, weight: 190 },
  { id: '6374', name: '6374 스케이트보드형 (~190KV)', od: 63, h: 74, shaft: 8, baseBC: 30, baseN: 4, baseM: 4, rotorBC: 25, rotorN: 4, rotorM: 3, kv: 190, icont: 40, ipeak: 65, weight: 860 },
  { id: '8108', name: '8108 대형 아웃러너 (~100KV)', od: 87, h: 26, shaft: 6, baseBC: 30, baseN: 4, baseM: 3, rotorBC: 25, rotorN: 4, rotorM: 3, kv: 100, icont: 15, ipeak: 40, weight: 270 },
  { id: '8318', name: '8318 대형 아웃러너 (~100KV)', od: 87, h: 38, shaft: 6, baseBC: 40, baseN: 4, baseM: 4, rotorBC: 30, rotorN: 4, rotorM: 3, kv: 100, icont: 25, ipeak: 60, weight: 420 },
];

// leg_motors/motors.json 항목 → 프리셋 (나사 패턴은 지름으로 추정)
export function presetFromLegMotor(x) {
  const od = +x.dia, h = +x.len;
  if (!(od > 20) || !(h > 5) || !(+x.kv > 0)) return null;
  const icont = +x.icont || (+x.imax ? +x.imax * 0.35 : 5);
  const ipeak = +x.ipeak || +x.imax || icont * 2.5;
  return {
    id: 'rc' + x.goodsno, name: `${x.name} (알시뱅크)`, od, h,
    shaft: od >= 70 ? 6 : od >= 45 ? 5 : 4,
    baseBC: Math.round(od * 0.42), baseN: 4, baseM: od >= 60 ? 3 : (od >= 35 ? 3 : 2),
    rotorBC: Math.round(od * 0.3), rotorN: 4, rotorM: od >= 35 ? 3 : 2,
    kv: +x.kv, icont: +icont.toFixed(1), ipeak: +(+ipeak).toFixed(1), weight: +x.weight || null, fromLeg: true,
  };
}

// 재질: 밀도 g/cm³, 이뿌리 굽힘 허용(피크) MPa — 프린트 품질에 따라 크게 달라지는 추정값
export const MATERIALS = {
  PLA:  { name: 'PLA', rho: 1.24, sigma: 50, note: '단단하지만 열(50℃↑)·충격에 약함. 시험용.' },
  PLAP: { name: 'PLA+ (그리스 필수)', rho: 1.23, sigma: 50, note: 'PLA보다 덜 부서짐. 그리스 바르면 마모가 덜함.' },
  PETG: { name: 'PETG', rho: 1.27, sigma: 40, note: '잘 안 부러지지만 기어로 쓰면 빨리 닳음(마모 빠름).' },
  ABS:  { name: 'ABS/ASA', rho: 1.05, sigma: 35, note: '열에 강함. 뒤틀림 주의(인클로저).' },
  PA:   { name: 'PA(나일론)', rho: 1.14, sigma: 45, note: '마모·충격에 강함. 습기 건조 필수.' },
  PACF: { name: 'PA-CF', rho: 1.15, sigma: 60, note: '가장 튼튼·마모 적음. 경화 노즐 필수(P1S 기본 노즐 X).' },
};
export const STEEL_SUN_SIGMA = 250; // 금속(강) 선기어 허용 굽힘(추정)

// 표준 볼베어링: [이름, 내경, 외경, 폭] — 일반 규격(대략 확인용). C0(정격 정하중)은 식으로 추정.
export const STD_BEARINGS = [
  ['MR63', 3, 6, 2.5], ['MR83', 3, 8, 3], ['683', 3, 7, 3], ['693', 3, 8, 4], ['MR103', 3, 10, 4], ['623', 3, 10, 4],
  ['MR74', 4, 7, 2.5], ['MR84', 4, 8, 3], ['684', 4, 9, 4], ['MR104', 4, 10, 4], ['694', 4, 11, 4], ['624', 4, 13, 5],
  ['MR85', 5, 8, 2.5], ['MR95', 5, 9, 3], ['MR105', 5, 10, 4], ['685', 5, 11, 5], ['695', 5, 13, 4], ['625', 5, 16, 5],
  ['686', 6, 13, 5], ['696', 6, 15, 5], ['626', 6, 19, 6],
  ['688', 8, 16, 5], ['698', 8, 19, 6], ['608', 8, 22, 7],
  ['6700', 10, 15, 4], ['6701', 12, 18, 4], ['6702', 15, 21, 4], ['6703', 17, 23, 4], ['6704', 20, 27, 4], ['6705', 25, 32, 4],
  ['6706', 30, 37, 4], ['6707', 35, 44, 5], ['6708', 40, 50, 6], ['6709', 45, 55, 6], ['6710', 50, 62, 6],
  ['6800', 10, 19, 5], ['6801', 12, 21, 5], ['6802', 15, 24, 5], ['6803', 17, 26, 5], ['6804', 20, 32, 7], ['6805', 25, 37, 7],
  ['6806', 30, 42, 7], ['6807', 35, 47, 7], ['6808', 40, 52, 7], ['6809', 45, 58, 7], ['6810', 50, 65, 7],
].map(([name, id, od, w]) => {
  // ISO 76 근사: C0 ≈ f0·Z·Dw² (f0≈12.3), Dw≈0.3·(OD−ID), Z≈π·Dpw/(1.6·Dw) — 추정
  const Dw = 0.3 * (od - id), Dpw = (id + od) / 2;
  const Z = Math.max(5, Math.floor((Math.PI * Dpw) / (1.6 * Dw)));
  return { name, id, od, w, c0: Math.round(12.3 * Z * Dw * Dw) };
});

// 나사: 머리(소켓 캡) 지름·높이, 너트 맞변·두께, 와셔 두께, 열압입 인서트 구멍 지름·깊이 (추정)
export const SCREWS = {
  2:   { head: 3.8, headH: 2.0, nutAF: 4.0, nutH: 1.6, washer: 0.3, insD: 3.2, insL: 4.0 },
  2.5: { head: 4.5, headH: 2.5, nutAF: 5.0, nutH: 2.0, washer: 0.5, insD: 3.6, insL: 5.0 },
  3:   { head: 5.5, headH: 3.0, nutAF: 5.5, nutH: 2.4, washer: 0.5, insD: 4.0, insL: 5.5 },
  4:   { head: 7.0, headH: 4.0, nutAF: 7.0, nutH: 3.2, washer: 0.8, insD: 5.6, insL: 7.0 },
  5:   { head: 8.5, headH: 5.0, nutAF: 8.0, nutH: 4.0, washer: 1.0, insD: 6.4, insL: 8.0 },
};
export const SCREW_LENGTHS = [4, 5, 6, 8, 10, 12, 14, 16, 18, 20, 22, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70];

// 시판 볼 지름 (강구/BB)
export const STEEL_BALLS = [3, 4, 4.5, 5, 6, 6.35, 8];
export const BB_DIA = 5.95; // 6mm 에어소프트 BB 실제 지름 (대략)
// 볼 하나당 견디는 힘 (점접촉, 찌그러짐 시작) — 추정
export const BALL_LIMIT_N = { printed: 12, bb: 15, steel: 35 };
// 강철 핀 롤러: 길이 1mm 당 (선접촉, 플라스틱 궤도 기준) — 추정
export const ROLLER_N_PER_MM = 6;
export const STEEL_PINS = [1.5, 2, 2.5, 3, 4]; // 시판 다웰/니들 핀 지름
