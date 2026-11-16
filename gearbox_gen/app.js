// app.js — 화면(입력·결과·3D). 계산/기하는 lib/ 의 순수 모듈.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { calcDesign, buildParts, DEFAULTS, mergeParams } from './lib/design.js';
import { buildPrinted, buildGearBearing } from './lib/bearings.js';
import { MOTOR_PRESETS, MATERIALS, presetFromLegMotor } from './lib/data.js';
import { stlBinary, zipStore, meshBounds } from './lib/geom.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const f1 = (x, n = 1) => (x == null || !isFinite(x) ? '–' : (+x).toFixed(n));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const COLORS = { cup: '#8d99a6', motor: '#3a3f47', sun: '#e08a2e', sun2: '#c46f1f', planet: '#3aa55d', carrier: '#8a63c9', carrier2: '#a585dc', ring: '#2f6fc6', cover: '#7fa7d9', steel: '#c8ccd2', race: '#d0a24a', race2: '#b0812e', cage: '#d65db1', ball: '#eeeeee' };

// ---------------- 상태 ----------------
let tab = 'gear';
let params = mergeParams({});
let presets = [...MOTOR_PRESETS];
let current = null; // {title, parts:[{key,name,qty,color,explode,asm,print,printable,tip}]}

// ---------------- 테마 ----------------
$('#themeBtn').onclick = () => {
  const r = document.documentElement;
  const dark = r.dataset.theme ? r.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  r.dataset.theme = dark ? 'light' : 'dark';
  try { localStorage.setItem('gbgTheme', r.dataset.theme); } catch (e) {}
  updateBg();
};
try { const t = localStorage.getItem('gbgTheme'); if (t) document.documentElement.dataset.theme = t; } catch (e) {}

// ---------------- 폼 ----------------
const getPath = (o, p) => p.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
const setPath = (o, p, v) => { const ks = p.split('.'); let a = o; for (let i = 0; i < ks.length - 1; i++) a = a[ks[i]]; a[ks[ks.length - 1]] = v; };

function fillForm() {
  for (const el of $$('[data-k]')) {
    const v = getPath(params, el.dataset.k);
    if (el.type === 'radio') el.checked = String(v) === el.value;
    else if (el.type === 'checkbox') el.checked = !!v;
    else el.value = v ?? '';
  }
  syncVis();
}
function readForm() {
  for (const el of $$('[data-k]')) {
    const k = el.dataset.k;
    if (el.type === 'radio') { if (el.checked) setPath(params, k, el.value); continue; }
    if (el.type === 'checkbox') { setPath(params, k, el.checked); continue; }
    const def = getPath(DEFAULTS, k);
    const v = typeof def === 'number' || el.type === 'number' ? parseFloat(el.value) : el.value;
    if (typeof v === 'number' && !isFinite(v)) continue;
    setPath(params, k, v);
  }
}
function syncVis() {
  const p = params;
  $$('.tmT').forEach((e) => e.classList.toggle('hide', p.targetMode !== 'torque'));
  $('#rowRatio').classList.toggle('hide', p.targetMode === 'torque');
  const anyPrinted = p.planetBrg === 'printed' || p.outBrg === 'printed';
  $('#printedOpts').classList.toggle('hide', !anyPrinted);
  const ball = p.printed.kind === 'ball';
  $$('.pBall').forEach((e) => e.classList.toggle('hide', !ball));
  $$('.pRoll').forEach((e) => e.classList.toggle('hide', ball));
  $$('.pHemi').forEach((e) => e.classList.toggle('hide', !(ball && p.printed.ballSource === 'printed')));
  $('#matNote').textContent = (MATERIALS[p.material] || {}).note || '';
  const bk = $('[data-b="kind"]').value === 'ball';
  $$('.bBall').forEach((e) => e.classList.toggle('hide', !bk));
  $$('.bRoll').forEach((e) => e.classList.toggle('hide', bk));
  $$('.bHemi').forEach((e) => e.classList.toggle('hide', !(bk && $('[data-b="ballSource"]').value === 'printed')));
}

function fillPresets() {
  const sel = $('#preset');
  const builtin = presets.filter((x) => !x.fromLeg), leg = presets.filter((x) => x.fromLeg);
  sel.innerHTML = '<option value="">— 프리셋 고르기 (추정값) —</option>' +
    `<optgroup label="기본 프리셋">${builtin.map((x) => `<option value="${x.id}">${esc(x.name)}</option>`).join('')}</optgroup>` +
    (leg.length ? `<optgroup label="leg_motors 목록 (나사 패턴 추정)">${leg.map((x) => `<option value="${x.id}">${esc(x.name)} · Ø${x.od}×${x.h} ${x.kv}KV</option>`).join('')}</optgroup>` : '');
  sel.value = '8108';
}
$('#preset').onchange = (e) => {
  const p = presets.find((x) => x.id === e.target.value);
  if (!p) return;
  const { id, name, fromLeg, ...rest } = p;
  Object.assign(params.motor, rest, { name, weight: rest.weight || 0 });
  params.combo = null;
  if (p.kv < 60 && p.icont < 3) params.sunMount = 'rotor';
  if (p.id === '6374') params.sunMount = 'shaft';
  fillForm(); schedule();
};
$('#matSel').innerHTML = Object.entries(MATERIALS).map(([k, v]) => `<option value="${k}">${esc(v.name)}</option>`).join('');
$('#jointSel').addEventListener('change', (e) => {
  params.ratio = e.target.value === 'knee' ? 13 : 6;
  if (e.target.value === 'knee') params.radialLoad = 250;
  $('[data-k="ratio"]').value = params.ratio;
});
$('#resetBtn').onclick = () => { params = mergeParams({}); $('#preset').value = '8108'; fillForm(); schedule(); };

for (const f of ['#fGear', '#fBrg', '#fGbrg']) {
  $(f).addEventListener('input', (e) => onEdit(e));
  $(f).addEventListener('change', (e) => onEdit(e));
}
function onEdit(e) {
  if (e.target.id === 'preset') return;
  if (tab === 'gear') {
    readForm();
    const k = e.target.dataset.k || '';
    if (/^(m|N|ratio|reqTorque|reqSpeed|joint|targetMode|motor\.|V|eff)/.test(k)) params.combo = null;
  }
  syncVis(); schedule();
}

$$('#tabs button').forEach((b) => (b.onclick = () => {
  tab = b.dataset.tab;
  $$('#tabs button').forEach((x) => x.classList.toggle('on', x === b));
  $('#fGear').classList.toggle('hide', tab !== 'gear');
  $('#fBrg').classList.toggle('hide', tab !== 'brg');
  $('#fGbrg').classList.toggle('hide', tab !== 'gbrg');
  $('#explain').classList.toggle('hide', false);
  schedule(true);
}));

// ---------------- 실행 ----------------
let timer = null;
function schedule(now) { clearTimeout(timer); $('#resCard').classList.add('busy'); timer = setTimeout(run, now ? 0 : 350); }
function run() {
  $('#resCard').classList.remove('busy');
  try {
    if (tab === 'gear') runGear(); else if (tab === 'brg') runBrg(); else runGbrg();
  } catch (err) {
    console.error(err);
    $('#msgs').innerHTML = `<li class="lv-danger">계산 중 오류: ${esc(err.message)}</li>`;
  }
}

function tile(k, v, s = '') { return `<div class="tile"><div class="k">${k}</div><div class="v">${v}</div><div class="s">${s}</div></div>`; }
function msgList(W) { return W.map((w) => `<li class="lv-${w.lv}">${esc(w.t)}</li>`).join(''); }
const LV = { safe: '안전', warn: '주의', danger: '위험' };

function runGear() {
  const C = calcDesign(params);
  $('#resTitle').textContent = '설계 결과 — 1단 유성 감속기';
  if (C.error) { $('#tiles').innerHTML = ''; $('#msgs').innerHTML = `<li class="lv-danger">${esc(C.error)}</li>`; setParts({ parts: [] }); $('#detail').innerHTML = ''; return; }
  const parts = buildParts(C);
  const p = C.perf, L = C.L;
  $('#tiles').innerHTML =
    tile('감속비', `${f1(C.ratio, 2)} : 1`, `선 ${C.Zs} · 유성 ${C.Zp}×${C.P.N} · 링 ${C.Zr}`) +
    tile('관절 토크 연속 / 피크', `${f1(p.joint.cont)} / ${f1(p.joint.peak)}`, 'N·m (효율 ' + C.P.eff + ' 반영)') +
    tile('관절 무부하 속도', `${f1(p.rpmJoint, 0)} rpm`, `${f1(p.rpmJoint * 6, 0)} °/s · 실사용 ≈${f1(p.rpmJointReal, 0)} rpm`) +
    tile('모터 토크 연속 / 피크', `${f1(p.Tm.cont, 2)} / ${f1(p.Tm.peak, 2)}`, `N·m · Kt ≈ ${f1(p.Kt, 3)} N·m/A`) +
    tile('강도 (가장 약한 곳)', `<span class="badge lv-${C.strength[C.worst].lv}">${LV[C.strength[C.worst].lv]}</span>`, `${({ sun: '선기어', planet: '유성기어', ring: '링기어' })[C.worst]} · 여유 ${f1(C.strength[C.worst].sf, 2)}배`) +
    tile('무게 (대략)', `${f1(C.mass.total, 0)} g`, `프린트 ${f1(C.mass.printed, 0)} g + 모터 ${C.mass.motor} g`) +
    tile('크기', `Ø${f1(2 * L.Rh, 0)} × ${f1(L.hubTop, 0)}`, 'mm (귀 제외, 모터 포함 높이)');
  $('#msgs').innerHTML = msgList(C.W) || '<li class="lv-safe">큰 문제 없음</li>';
  if (C.rec) $('#msgs').insertAdjacentHTML('afterbegin', `<li class="lv-info">추천: 토크에 필요한 감속비 ≥ ${f1(C.rec.rmin, 2)}, 속도가 허락하는 감속비 ≤ ${f1(C.rec.rmax, 2)} → 목표 ${f1(C.target, 2)}:1</li>`);
  $('#detail').innerHTML = gearDetail(C);
  $$('#comboBody tr').forEach((tr) => (tr.onclick = () => { params.combo = { Zs: +tr.dataset.zs, Zp: +tr.dataset.zp }; schedule(true); }));
  setParts({ parts });
}

function gearDetail(C) {
  const s = C.strength, L = C.L, pb = C.pb, ob = C.ob;
  const combos = C.combos.map((c) => `<tr data-zs="${c.Zs}" data-zp="${c.Zp}" class="${c.Zs === C.Zs && c.Zp === C.Zp ? 'sel' : ''}" style="cursor:pointer">
    <td class="n">${f1(c.ratio, 2)}</td><td class="n">${c.Zs}</td><td class="n">${c.Zp}</td><td class="n">${c.Zr}</td>
    <td class="n">${f1(2 * c.ringRootR, 0)}</td><td class="n">${f1(c.neighborGap, 1)}</td>
    <td>${c.Zs < 17 ? '<span class="badge lv-warn">언더컷</span> ' : ''}${!c.sunPlanetOk ? '<span class="badge lv-warn">간섭?</span>' : ''}</td></tr>`).join('');
  const row = (n, x) => `<tr><td>${n}</td><td class="n">${f1(x.peak)}</td><td class="n">${f1(x.cont)}</td><td class="n">${x.allow}</td><td class="n">${f1(x.sf, 2)}</td><td><span class="badge lv-${x.lv}">${LV[x.lv]}</span></td></tr>`;
  const brg = (title, b, load) => {
    let t = '';
    if (b.type === 'std') t = `표준 <b>${b.name}</b> (${b.id}×${b.od}×${b.w}mm)${b.stackN > 1 ? ` ×${b.stackN}개 겹침` : ''} · 견딤(정격 정하중) ≈ ${b.capacity} N <span class="est">추정</span>`;
    else if (b.type === 'printed') { const d = b.printed; t = `프린트 ${d.kind === 'roller' ? `롤러 (강철 핀 Ø${d.Db}×${d.Lr})` : `볼 (${d.ballSource === 'steel' ? '강구' : d.ballSource === 'bb' ? 'BB' : '프린트 공'} Ø${d.Db})`} ${d.n}개 · ${b.id}×${f1(b.od)}×${b.w}mm${d.cage ? ' · 케이지' : ''} · 견딤 ≈ ${b.capacity} N <span class="est">추정</span>`; }
    else t = `미끄럼 부싱: M${b.pinM} 볼트(또는 강철 핀) 위 프린트 슬리브 Ø${f1(b.sleeveD)}, 유성 구멍 Ø${f1(b.boreD, 2)} · 그리스 필수`;
    const lv = b.capacity ? (b.capacity >= load * 1.5 ? 'safe' : b.capacity >= load ? 'warn' : 'danger') : 'info';
    return `<li class="lv-${lv}"><b>${title}</b>: ${t}${load ? ` · 걸리는 힘 ≈ ${f1(load, 0)} N` : ''}</li>`;
  };
  return `
  <h2>잇수 조합 고르기 <span class="est">줄을 누르면 바뀜</span></h2>
  <div class="hint">조건: 링 = 선 + 2×유성, (선+링)÷유성개수 = 정수(조립 가능), 이웃 유성기어 이끝 사이 틈 ≥ 1mm.</div>
  <div class="tbl-wrap"><table><thead><tr><th>감속비</th><th>선</th><th>유성</th><th>링</th><th>링 지름</th><th>유성 틈</th><th>메모</th></tr></thead><tbody id="comboBody">${combos}</tbody></table></div>

  <h2 style="margin-top:16px">이 강도 대략 점검 <span class="est">루이스 식·추정</span></h2>
  <div class="hint">맞물림 하나의 힘 ≈ 선기어 토크 ÷ (선 반지름 × 유성 개수) × 하중 불균일 ${C.P.N <= 3 ? 1.15 : 1.3} = ${f1(s.Ft, 0)} N (피크). 응력 = 힘 ÷ (두께 × 모듈 × 치형계수 Y). 연속은 허용치의 50%(피로)로 비교.</div>
  <div class="tbl-wrap"><table><thead><tr><th>부품</th><th>피크 MPa</th><th>연속 MPa</th><th>허용 MPa</th><th>여유(배)</th><th>판정</th></tr></thead><tbody>
  ${row('선기어 (가장 위험)' + (C.P.sunMetal ? ' · 금속' : ''), s.sun)}${row('유성기어', s.planet)}${row('링기어', s.ring)}</tbody></table></div>

  <h2 style="margin-top:16px">베어링</h2>
  <ul class="msgs">${brg('출력', ob, C.P.radialLoad)}${brg('유성 (하나당)', pb, pb.radialPeak)}</ul>

  <h2 style="margin-top:16px">주요 치수</h2>
  <div class="tbl-wrap"><table><tbody>
  <tr><td>모듈 / 기어 두께</td><td class="n">${C.P.m} / ${C.P.T} mm</td></tr>
  <tr><td>선 / 유성 / 링 피치원 지름</td><td class="n">${f1(2 * L.rs)} / ${f1(2 * L.rp)} / ${f1(2 * L.rr)} mm</td></tr>
  <tr><td>유성 중심 거리</td><td class="n">${f1(L.a, 2)} mm</td></tr>
  <tr><td>하우징 바깥지름 / 볼트 원</td><td class="n">${f1(2 * L.Rh)} / ${f1(2 * L.Rbc)} mm</td></tr>
  <tr><td>링 높이 / 덮개 두께</td><td class="n">${f1(L.zR1 - L.zR0)} / ${f1(L.coverH)} mm</td></tr>
  <tr><td>출력 허브 지름 / 볼트 원</td><td class="n">${f1(ob.id)} / ${f1(C.hubBC)} mm (M${C.hubM}×${C.hubN})</td></tr>
  <tr><td>반사 관성 (모터 관성 ×)</td><td class="n">${f1(C.perf.reflected, 0)} 배</td></tr>
  </tbody></table></div>

  <h2 style="margin-top:16px">부품표 (BOM)</h2>
  <div class="tbl-wrap"><table><thead><tr><th>항목</th><th>개수</th><th>메모</th></tr></thead><tbody>
  ${C.bom.map((b) => `<tr><td>${esc(b.item)}</td><td class="n">${b.qty}</td><td>${esc(b.note)}</td></tr>`).join('')}
  </tbody></table></div>`;
}

function readSpec(attr) {
  const o = {};
  for (const el of $$(`[data-${attr}]`)) {
    const k = el.dataset[attr];
    o[k] = el.type === 'checkbox' ? el.checked : el.type === 'number' ? parseFloat(el.value) : el.value;
  }
  return o;
}

function runBrg() {
  const s = readSpec('b');
  const spec = { ...s, OD: s.OD > 0 ? s.OD : null, W: s.W > 0 ? s.W : null, n: s.n > 0 ? s.n : null };
  if (spec.kind === 'ball' && spec.ballSource === 'bb') spec.Db = 5.95;
  const B = buildPrinted(spec), d = B.d;
  $('#resTitle').textContent = '프린트 베어링';
  $('#tiles').innerHTML =
    tile('크기 ID×OD×W', `${d.ID}×${f1(d.OD)}×${d.W}`, 'mm') +
    tile(d.kind === 'roller' ? '롤러' : '볼', `${d.n} 개`, `Ø${d.Db} · 최대 ${d.nMax}`) +
    tile('견디는 반경 하중', `≈ ${d.capacity} N`, `하나당 ${d.perElem} N × 개수 ÷ 5 (추정)`) +
    tile('피치원 지름', `${f1(2 * d.Rp)} mm`, `레이스 사이 틈 ${d.g} mm`);
  const W = d.msgs.map((t) => ({ lv: 'info', t }));
  if (d.kind === 'ball' && d.ballSource === 'printed') W.push({ lv: 'warn', t: '프린트 공은 가벼운 하중·시험용 (공 하나당 약 10~15N에서 찌그러짐, 추정). 같은 레이스에 BB/강구를 넣으면 더 둥글고 튼튼함.' });
  if (d.assembly === 'slot') W.push({ lv: 'info', t: '채움 홈 방식: 홈으로 공을 넣은 뒤 남는 자리는 비거나 덜 버팀. V홈이 출력이 쉬움(둥근 홈 윗부분은 처짐 주의).' });
  $('#msgs').innerHTML = msgList(W);
  const hemi = B.ballInfo;
  $('#detail').innerHTML = `<h2>출력·조립</h2><ul>
    <li>레이스 반쪽은 <b>쪼갠 면(홈 쪽)을 바닥에</b> 두고 출력 → 홈이 위로 벌어져 서포트 필요 없음. 같은 STL을 2개씩.</li>
    <li>아래 반쪽 두 개를 놓고 공을 채운 뒤, 위 반쪽을 덮어 접착(순간접착제는 홈에 흐르지 않게 바깥 면에만).</li>
    ${hemi ? `<li>프린트 공: 반구 ${2 * d.n}개(납작면 아래, 0.08~0.1mm 레이어), 핀 구멍 Ø${f1(hemi.holeD, 2)} 깊이 ${f1(hemi.depth, 2)}, 핀 Ø${s.pinD}×${hemi.pinL}(필라멘트 잘라 써도 됨) ${d.n}개. 핀을 한쪽에 꽂고 접착제 → 다른 반구를 덮어 구로.</li>` : ''}
    <li>그리스 바르기. 처음엔 손으로 돌려 걸리는 곳 확인 → 빡빡하면 반경 틈을 0.05 늘려 다시.</li></ul>`;
  setParts({ parts: [{ key: 'asm', name: '조립 상태(보기용)', qty: 1, color: 'race', explode: 0, asm: [], multi: B.asm, print: null, printable: false }, ...B.parts.map((p) => ({ ...p, color: p.key.startsWith('hemi') || p.key === 'ballPin' ? 'ball' : p.key === 'cage' ? 'cage' : 'race', explode: 0, asm: [], print: p.mesh, printable: true, tip: p.note || '' }))] }, true);
}

function runGbrg() {
  const s = readSpec('g');
  const G = buildGearBearing({ OD: s.OD, ID: s.ID, W: s.W, N: +s.N, backlash: s.backlash, helix: s.helix });
  $('#resTitle').textContent = '기어 베어링 (학습용)';
  if (!G.ok) { $('#tiles').innerHTML = ''; $('#msgs').innerHTML = `<li class="lv-danger">${esc(G.msg)}</li>`; setParts({ parts: [] }); $('#detail').innerHTML = ''; return; }
  $('#tiles').innerHTML = tile('잇수', `${G.Zs} / ${G.Zp} / ${G.Zr}`, `선 / 유성×${G.N} / 링`) + tile('모듈', `${G.m}`, 'mm (자동)') + tile('감속비(링 고정)', `${f1(1 + G.Zr / G.Zs, 2)} : 1`, '선 → 캐리어 역할');
  $('#msgs').innerHTML = msgList([{ lv: 'info', t: '헤링본(산 모양) 이라서 위아래로 빠지지 않음. 한 번에 출력 → 처음엔 가운데를 비틀어 붙은 곳을 떼어 냄.' }, { lv: 'warn', t: '학습·공차 시험용. 관절 하중용 아님.' }]);
  $('#detail').innerHTML = '<h2>출력 팁</h2><ul><li>바닥 첫 층이 붙으면 안 돌아가니 첫 층 높이·코끼리발 보정 확인.</li><li>0.16mm 레이어, 서포트 없음. 안 돌면 맞물림 틈을 0.1 늘려 다시.</li></ul>';
  setParts({ parts: [{ key: 'gearBearing', name: G.parts[0].name, qty: 1, color: 'planet', explode: 0, asm: [], multi: G.asm, print: G.parts[0].mesh, printable: true, tip: '눕힌 그대로, 서포트 없이 한 번에.' }] }, true);
}

// ---------------- 3D ----------------
const view = $('#view');
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
renderer.localClippingEnabled = true;
view.appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, 1, 1, 5000);
camera.up.set(0, 0, 1);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
scene.add(new THREE.HemisphereLight(0xffffff, 0x445566, 1.1));
const dl = new THREE.DirectionalLight(0xffffff, 1.6); dl.position.set(200, -300, 400); scene.add(dl);
const dl2 = new THREE.DirectionalLight(0xffffff, 0.5); dl2.position.set(-300, 200, -100); scene.add(dl2);
const root = new THREE.Group(); scene.add(root);
const clipPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
let groups = [];
function updateBg() {
  const c = getComputedStyle(document.documentElement).getPropertyValue('--view').trim() || '#eef2f7';
  scene.background = new THREE.Color(c);
}
function geomFrom(m) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(m), 3));
  g.computeVertexNormals();
  return g;
}
const matCache = {};
function mat(color) {
  if (!matCache[color]) {
    matCache[color] = new THREE.MeshStandardMaterial({ color: COLORS[color] || color, metalness: color === 'steel' ? 0.6 : 0.05, roughness: color === 'steel' ? 0.35 : 0.6, side: THREE.DoubleSide, transparent: color === 'cover', opacity: color === 'cover' ? 0.55 : 1 });
  }
  return matCache[color];
}
let lastKey = '';
function setParts(res, single) {
  current = res;
  for (const g of groups) { g.obj.traverse((o) => o.geometry && o.geometry.dispose()); root.remove(g.obj); }
  groups = [];
  let maxH = 1;
  for (const p of res.parts) {
    const obj = new THREE.Group();
    if (p.multi) for (const a of p.multi) obj.add(new THREE.Mesh(geomFrom(a.m), mat(a.c)));
    else for (const m of p.asm) obj.add(new THREE.Mesh(geomFrom(m), mat(p.color)));
    root.add(obj);
    groups.push({ p, obj, visible: true });
  }
  const box = new THREE.Box3().setFromObject(root);
  if (!box.isEmpty()) maxH = box.max.z - box.min.z;
  root.userData.h = maxH;
  applyExplode(); applyCut();
  const key = tab + (res.parts.length ? res.parts.map((p) => p.key).join() : '');
  if (key !== lastKey) { fit(); lastKey = key; }
  renderPartsTable();
}
function applyExplode() {
  const e = +$('#explode').value, h = root.userData.h || 50;
  for (const g of groups) g.obj.position.z = (g.p.explode || 0) * e * h * 0.35;
}
function applyCut() {
  const on = $('#cutaway').checked;
  for (const k in matCache) { matCache[k].clippingPlanes = on ? [clipPlane] : []; matCache[k].needsUpdate = true; }
}
function fit() {
  const box = new THREE.Box3().setFromObject(root);
  if (box.isEmpty()) return;
  const c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3()).length();
  controls.target.copy(c);
  camera.position.set(c.x + s * 0.75, c.y - s * 1.0, c.z + s * 0.65);
  camera.near = s / 100; camera.far = s * 20; camera.updateProjectionMatrix();
  controls.update();
}
function resize() {
  const w = view.clientWidth, h = view.clientHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(view);
(function loop() { requestAnimationFrame(loop); controls.update(); renderer.render(scene, camera); })();
$('#explode').oninput = applyExplode;
$('#cutaway').onchange = applyCut;
$('#fitBtn').onclick = fit;
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', updateBg);
updateBg();

// ---------------- 부품표 / STL ----------------
function renderPartsTable() {
  const tb = $('#partsBody');
  tb.innerHTML = groups.map((g, i) => {
    const p = g.p;
    const hasView = (p.asm && p.asm.length) || p.multi;
    return `<tr><td>${hasView ? `<input type="checkbox" data-vis="${i}" ${g.visible ? 'checked' : ''} aria-label="보기">` : ''}</td>
      <td><span class="sw" style="background:${COLORS[p.color] || '#999'}"></span>${esc(p.name)}</td>
      <td class="n">${p.qty}</td><td class="hint">${esc(p.tip || (p.printable ? '' : '구매품·보기용'))}</td>
      <td>${p.printable && p.print ? `<button type="button" class="btn sm" data-dl="${i}">STL</button>` : '–'}</td></tr>`;
  }).join('');
  $$('[data-vis]', tb).forEach((cb) => (cb.onchange = () => { const g = groups[+cb.dataset.vis]; g.visible = cb.checked; g.obj.visible = cb.checked; }));
  $$('[data-dl]', tb).forEach((b) => (b.onclick = () => { const p = groups[+b.dataset.dl].p; download(`${p.key}_x${p.qty}.stl`, stlBinary(p.print, p.key)); }));
}
function download(name, u8, type = 'model/stl') {
  const url = URL.createObjectURL(new Blob([u8], { type }));
  const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
$('#zipBtn').onclick = () => {
  if (!current) return;
  const files = current.parts.filter((p) => p.printable && p.print).map((p) => ({ name: `${p.key}_x${p.qty}.stl`, data: stlBinary(p.print, p.key) }));
  if (!files.length) return;
  download(`${tab === 'gear' ? 'gearbox' : tab === 'brg' ? 'bearing' : 'gear_bearing'}_stl.zip`, zipStore(files), 'application/zip');
};

// ---------------- 시작 ----------------
fillPresets();
fillForm();
// 시험용: #tab=brg&explode=0.6&cut=1
{
  const h = new URLSearchParams(location.hash.slice(1));
  if (h.get('explode')) $('#explode').value = h.get('explode');
  if (h.get('cut')) $('#cutaway').checked = true;
  if (h.get('tab')) { const b = $(`#tabs button[data-tab="${h.get('tab')}"]`); if (b) b.click(); }
}
schedule(true);
fetch('../leg_motors/motors.json').then((r) => (r.ok ? r.json() : null)).then((j) => {
  if (!j || !Array.isArray(j.motors)) return;
  const add = j.motors.filter((x) => /아웃러너|outrunner/i.test(x.type || '아웃러너') && +x.dia >= 35).map(presetFromLegMotor).filter(Boolean);
  if (!add.length) return;
  presets = [...MOTOR_PRESETS, ...add];
  const v = $('#preset').value; fillPresets(); $('#preset').value = v;
}).catch(() => {});
window.__gbg = { get current() { return current; }, params: () => params };
