(function(){
const D2R = Math.PI / 180;
const V3 = THREE.Vector3;
const g2 = (a, b, sa, sb) => Math.exp(-(a * a) / (sa * sa) - (b * b) / (sb * sb));
const sstep = (e0, e1, x) => { let t = (x - e0) / (e1 - e0); t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

// ---------- head surface: (azimuth th, elevation ph) in degrees -> point (mm) ----------
function surf(th, ph, plain) {
  const t = th * D2R, p = ph * D2R;
  const x = Math.cos(p) * Math.sin(t), y = Math.sin(p), z = Math.cos(p) * Math.cos(t);
  let X = 75 * x, Y = (y > 0 ? 118 : 120) * y, Z = 95 * z;
  if (y < 0) { const k = Math.pow(-y, 1.4); X *= 1 - 0.32 * k; Z *= (z > 0 ? 1 + 0.28 * k * z : 1 - 0.1 * k); }
  let r = 0;
  if (!plain && z > 0) {
    const at = Math.abs(th);
    r += 18 * g2(th, ph + 3, 8, 10) + 7 * g2(th, ph - 10, 5, 9); // nose
    r += -7 * g2(at - 27, ph - 12, 10, 7);                        // eye sockets
    r += 4 * g2(at - 24, ph - 22, 16, 4);                         // brow ridge
    r += 4 * g2(at - 40, ph + 2, 10, 8);                          // cheekbones
    r += 5 * g2(th, ph + 28, 14, 6);                              // lips
    r += 8 * g2(th, ph + 50, 16, 9);                              // chin
    r *= Math.min(1, z * 2.5);
  }
  const L = Math.hypot(X, Y, Z), s = (L + r) / L;
  return new V3(X * s, Y * s, Z * s);
}
function inset(p, d) { return p.clone().addScaledVector(p.clone().normalize(), -d); }
const dirAngles = (x, y, z) => [Math.atan2(x, z) / D2R, Math.asin(Math.max(-1, Math.min(1, y))) / D2R];
const inEye = (th, ph, k) => (((Math.abs(th) - 27) / (9 * k)) ** 2 + ((ph - 12) / (4.6 * k)) ** 2) < 1;
const inMouth = (th, ph) => Math.abs(th) < 17 && Math.abs(ph + 28.4) < 0.9 * (1 - (th / 17) ** 2) + 0.15;

// ---------- three setup ----------
const view = document.getElementById('view');
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
view.insertBefore(renderer.domElement, view.firstChild);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(35, 1, 1, 5000);
camera.position.set(230, 60, 470);
const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.target.set(0, -5, 10); controls.enableDamping = true; controls.update();
scene.add(new THREE.HemisphereLight(0xffffff, 0x554433, 0.75));
const dl = new THREE.DirectionalLight(0xffffff, 0.75); dl.position.set(200, 300, 400); scene.add(dl);
const dl2 = new THREE.DirectionalLight(0xffffff, 0.3); dl2.position.set(-300, -50, -200); scene.add(dl2);

const PIVOT = new V3(0, -20, -10); // jaw hinge (near ear), axis = x
const jaw = new THREE.Group(); jaw.position.copy(PIVOT); scene.add(jaw);
const rig = new THREE.Group(); scene.add(rig);

// ---------- patch geometry ----------
function patch(th, ph, w, h, ins, nu, nv, shift, round) {
  const pos = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    let u = i / nu - 0.5; const v = j / nv - 0.5;
    if (round) u *= Math.sqrt(Math.max(0.15, 1 - (2 * v) ** 2 * 0.7));
    const p = inset(surf(th + u * w, ph + v * h), ins); if (shift) p.sub(shift);
    pos.push(p.x, p.y, p.z);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i; idx.push(a, a + 1, a + nu + 1, a + 1, a + nu + 2, a + nu + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

// ---------- plates ----------
const PLATES = [];
function addPlate(o) { PLATES.push(o); }
[[1, '좌', 'L'], [-1, '우', 'R']].forEach(([s, kn, ks]) => {
  addPlate({ k: 'brow_' + ks, n: '이마·눈썹 판 ' + kn, reg: '이마·눈썹', th: 24 * s, ph: 28, w: 30, h: 12, sg: 16, c: s > 0 ? 0xe4572e : 0xf28b6b });
  addPlate({ k: 'cheek_' + ks, n: '광대(볼) 판 ' + kn, reg: '광대(볼)', th: 42 * s, ph: -4, w: 22, h: 16, sg: 15, c: s > 0 ? 0xf2a541 : 0xf7c886 });
  addPlate({ k: 'naso_' + ks, n: '비순(팔자) 판 ' + kn, reg: '비순(팔자)', th: 21 * s, ph: -16, w: 10, h: 14, sg: 9, c: s > 0 ? 0x8cb33f : 0xb5d27b });
  addPlate({ k: 'corner_' + ks, n: '입꼬리 노드 판 ' + kn, reg: '입꼬리 노드', th: 19 * s, ph: -28, w: 8, h: 8, sg: 7, c: s > 0 ? 0xd63aa0 : 0xe88ac6 });
});
addPlate({ k: 'lipU', n: '윗입술 판', reg: '윗입술', th: 0, ph: -24.5, w: 24, h: 5, sg: 8, c: 0x2e86de });
addPlate({ k: 'lipL', n: '아랫입술 판', reg: '아랫입술', th: 0, ph: -32.5, w: 24, h: 6, sg: 8, c: 0x16a5a5, onJaw: true });

PLATES.forEach(P => {
  P.center = surf(P.th, P.ph);               // on skin
  P.rest = inset(P.center, 4);               // plate sits ~4 mm under skin
  P.rad = P.center.clone().normalize();
  P.side = Math.sign(P.th) || 0;
  const geo = patch(P.th, P.ph, P.w, P.h, 4, 12, 8, P.onJaw ? PIVOT : null, true);
  P.mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: P.c, side: THREE.DoubleSide, roughness: 0.6 }));
  P.attachLocal = P.onJaw ? P.rest.clone().sub(PIVOT) : P.rest.clone();
  (P.onJaw ? jaw : scene).add(P.mesh);
  P.offset = new V3();
});
const plateBy = k => PLATES.find(p => p.k === k);

// ---------- skull + mandible ----------
const skullMat = new THREE.MeshStandardMaterial({ color: 0xe8e0cc, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false, roughness: 0.9 });
{
  const g = new THREE.SphereGeometry(1, 72, 54, 0, Math.PI * 2, 0, 118 * D2R);
  const pa = g.attributes.position;
  for (let i = 0; i < pa.count; i++) {
    const [th, ph] = dirAngles(pa.getX(i), pa.getY(i), pa.getZ(i));
    const p = inset(surf(th, ph, true), 13); pa.setXYZ(i, p.x, p.y, p.z);
  }
  const ix = g.index.array, keep = [];
  for (let t = 0; t < ix.length; t += 3) {
    let cx = 0, cy = 0, cz = 0; for (let q = 0; q < 3; q++) { cx += pa.getX(ix[t + q]); cy += pa.getY(ix[t + q]); cz += pa.getZ(ix[t + q]); }
    const L = Math.hypot(cx, cy, cz); const [th, ph] = dirAngles(cx / L, cy / L, cz / L);
    if (!inEye(th, ph, 1.5)) keep.push(ix[t], ix[t + 1], ix[t + 2]);
  }
  g.setIndex(keep); g.computeVertexNormals();
  var skull = new THREE.Mesh(g, skullMat); scene.add(skull);
}
const mandMat = new THREE.MeshStandardMaterial({ color: 0x8e7cc3, side: THREE.DoubleSide, roughness: 0.7 });
const mandible = new THREE.Mesh(patch(0, -46, 150, 30, 13, 40, 10, PIVOT, false), mandMat); jaw.add(mandible);
// hinge pins
[-1, 1].forEach(s => { const pin = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 10, 16), new THREE.MeshStandardMaterial({ color: 0x555555 })); pin.rotation.z = Math.PI / 2; pin.position.set(s * 56, -20, -10); rig.add(pin); });
const jawAttachLocal = inset(surf(26, -46), 13).sub(PIVOT);

// ---------- eyes + lids ----------
const EYES = {};
[[1, 'L', '좌'], [-1, 'R', '우']].forEach(([s, ks, kn]) => {
  const E = inset(surf(27 * s, 12), 9);
  const base = new THREE.Group(); base.position.copy(E); scene.add(base);
  const eye = new THREE.Group(); base.add(eye);
  eye.add(new THREE.Mesh(new THREE.SphereGeometry(12, 32, 24), new THREE.MeshStandardMaterial({ color: 0xf7f7f2, roughness: 0.3 })));
  const iris = new THREE.Mesh(new THREE.CircleGeometry(5.5, 32), new THREE.MeshStandardMaterial({ color: 0x5a3b1e })); iris.position.z = 11.0; eye.add(iris);
  const pup = new THREE.Mesh(new THREE.CircleGeometry(2.4, 24), new THREE.MeshBasicMaterial({ color: 0x050505 })); pup.position.z = 11.1; eye.add(pup);
  iris.lookAt(new V3(0, 0, 100)); pup.lookAt(new V3(0, 0, 100));
  const lidU = new THREE.Mesh(new THREE.SphereGeometry(13, 32, 12, 0, Math.PI, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: s > 0 ? 0x6c5ce7 : 0xa29bfe, side: THREE.DoubleSide }));
  const lidL = new THREE.Mesh(new THREE.SphereGeometry(13, 32, 12, 0, Math.PI, Math.PI / 2, Math.PI / 2), new THREE.MeshStandardMaterial({ color: s > 0 ? 0x00a8ff : 0x7fd3ff, side: THREE.DoubleSide }));
  base.add(lidU); base.add(lidL);
  EYES[ks] = { E, base, eye, lidU, lidL, kn, s };
});

// ---------- skin ----------
const skinMat = new THREE.MeshStandardMaterial({ color: 0xe9b99a, roughness: 0.65, side: THREE.DoubleSide });
const skinGeo = new THREE.SphereGeometry(1, 180, 140);
const sp = skinGeo.attributes.position, NV = sp.count;
const base = new Float32Array(NV * 3), wJaw = new Float32Array(NV), wts = [];
for (let i = 0; i < NV; i++) {
  const [th, ph] = dirAngles(sp.getX(i), sp.getY(i), sp.getZ(i));
  const p = surf(th, ph); base[i * 3] = p.x; base[i * 3 + 1] = p.y; base[i * 3 + 2] = p.z;
  const m = g2(th, 0, 22, 1e9);
  const wm = sstep(-27.6, -29.2, ph), wf = sstep(-22, -42, ph);
  wJaw[i] = (m * wm + (1 - m) * wf) * sstep(-40, 25, p.z);
  const list = [];
  PLATES.forEach((P, pi) => { const d2 = p.distanceToSquared(P.center); const w = Math.exp(-d2 / (2 * P.sg * P.sg)); if (w > 0.02) list.push(pi, w); });
  wts.push(list);
}
{
  const ix = skinGeo.index.array, keep = [];
  for (let t = 0; t < ix.length; t += 3) {
    let cx = 0, cy = 0, cz = 0; for (let q = 0; q < 3; q++) { cx += sp.getX(ix[t + q]); cy += sp.getY(ix[t + q]); cz += sp.getZ(ix[t + q]); }
    const L = Math.hypot(cx, cy, cz) || 1; const [th, ph] = dirAngles(cx / L, cy / L, cz / L);
    if (!inEye(th, ph, 1) && !inMouth(th, ph)) keep.push(ix[t], ix[t + 1], ix[t + 2]);
  }
  skinGeo.setIndex(keep);
}
for (let i = 0; i < NV; i++) sp.setXYZ(i, base[i * 3], base[i * 3 + 1], base[i * 3 + 2]);
skinGeo.computeVertexNormals();
const skin = new THREE.Mesh(skinGeo, skinMat); skin.renderOrder = 2; scene.add(skin);

// ---------- actuators (servos) ----------
// vec components: up (+y), out (lateral, away from midline), rad (normal to skin), fwd (+z)
const ACT = [];
function act(o) { o.v = 0; o.t = 0; ACT.push(o); }
[[1, 'L', '좌'], [-1, 'R', '우']].forEach(([s, ks, kn]) => {
  act({ id: 'brow_' + ks, n: '이마 ' + kn, plate: 'brow_' + ks, vec: { up: 5, out: 1.5 }, deg: 40, srv: [24 * s, 34, 40], hint: '+올림/−내림·안쪽' });
  act({ id: 'lidU_' + ks, n: '윗눈꺼풀 ' + kn, eye: ks, lid: 'U', deg: 45, srv: [22 * s, 26, 44], hint: '−크게 뜸/+감음', travel: '회전 ~70°' });
  act({ id: 'lidL_' + ks, n: '아랫눈꺼풀 ' + kn, eye: ks, lid: 'L', deg: 45, srv: [24 * s, -1, 44], hint: '+올림(감음)', travel: '회전 ~45°' });
  act({ id: 'eyeX_' + ks, n: '눈동자 좌우 ' + kn, eye: ks, gaze: 'x', deg: 45, srv: [44 * s, 12, 48], hint: '±25° 좌우', travel: '회전 ±25°' });
});
act({ id: 'eyeY', n: '눈동자 상하(공용)', eye: 'L', gaze: 'y', deg: 45, srv: [8, 4, 62], hint: '±20° 상하', travel: '회전 ±20°' });
[[1, 'L', '좌'], [-1, 'R', '우']].forEach(([s, ks, kn]) => {
  act({ id: 'cheek_' + ks, n: '광대 ' + kn, plate: 'cheek_' + ks, vec: { up: 5, out: 1.5, rad: 1.5 }, deg: 40, srv: [46 * s, -8, 36], hint: '+올림·바깥' });
  act({ id: 'naso_' + ks, n: '비순 ' + kn, plate: 'naso_' + ks, vec: { up: 3, rad: 3 }, deg: 40, srv: [26 * s, -12, 40], hint: '+올림·불룩' });
  act({ id: 'cornA_' + ks, n: '입꼬리 상하 ' + kn, plate: 'corner_' + ks, vec: { up: 4, fwd: -3, out: 1 }, vecN: { up: -4, fwd: -0.5 }, deg: 45, srv: [27 * s, -33, 32], hint: '+미소(위·뒤)/−찡그림(아래)' });
  act({ id: 'cornB_' + ks, n: '입꼬리 당김/오므림 ' + kn, plate: 'corner_' + ks, vec: { out: 4, fwd: -2 }, vecN: { out: -4.5, fwd: 3 }, deg: 45, srv: [34 * s, -24, 34], hint: '+옆으로 당김/−오므림' });
});
act({ id: 'lipU', n: '윗입술', plate: 'lipU', vec: { up: 2.5, fwd: 2.5 }, vecN: { up: -2 }, deg: 40, srv: [7, -19, 40], hint: '+올림·내밂/−내림' });
act({ id: 'lipL', n: '아랫입술(턱 탑재)', plate: 'lipL', vec: { up: -2.5, fwd: 2.5 }, vecN: { up: 2 }, deg: 40, srv: [9, -42, 34], onJaw: true, hint: '+내림·내밂/−올림' });
act({ id: 'jaw', n: '턱', jaw: true, deg: 60, min: 0, srv: [66, -10, 20], hint: '0–25° 벌림', travel: '회전 0–25°' });

function compVec(P, c) {
  const v = new V3();
  if (!c) return v;
  if (c.up) v.y += c.up;
  if (c.out) v.x += c.out * (P.side || 0);
  if (c.fwd) v.z += c.fwd;
  if (c.rad) v.addScaledVector(P.rad, c.rad);
  return v;
}
ACT.forEach(A => {
  if (A.plate) { const P = plateBy(A.plate); A.P = P; A.vw = compVec(P, A.vec); A.vnw = A.vecN ? compVec(P, A.vecN) : A.vw.clone().negate(); A.travel = Math.max(A.vw.length(), A.vnw.length()).toFixed(1) + ' mm'; }
  if (A.min === undefined) A.min = -1;
});

// servo meshes
const servoMat = new THREE.MeshStandardMaterial({ color: 0x2b5fb3, roughness: 0.5 });
const tabMat = new THREE.MeshStandardMaterial({ color: 0x1f4a8c });
const hornMat = new THREE.MeshStandardMaterial({ color: 0xf5f5f5 });
const rodMat = new THREE.LineBasicMaterial({ color: 0xff3355 });
function attachWorld(A, out) {
  if (A.P) return A.P.mesh.localToWorld(out.copy(A.P.attachLocal));
  if (A.jaw) return jaw.localToWorld(out.copy(jawAttachLocal));
  const E = EYES[A.eye];
  if (A.lid === 'U') return E.lidU.localToWorld(out.set(0, 13 * Math.cos(60 * D2R), 13 * Math.sin(60 * D2R)));
  if (A.lid === 'L') return E.lidL.localToWorld(out.set(0, -13 * Math.cos(60 * D2R), 13 * Math.sin(60 * D2R)));
  if (A.gaze === 'x') return E.eye.localToWorld(out.set(-12 * E.s * 0.0 + 0, 0, -12));
  return E.eye.localToWorld(out.set(0, -11, -4));
}
scene.updateMatrixWorld(true);
const tmp = new V3();
ACT.forEach(A => {
  const sp0 = inset(surf(A.srv[0], A.srv[1], true), A.srv[2]);
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(22.7, 12.2, 23), servoMat); g.add(body);
  const tab = new THREE.Mesh(new THREE.BoxGeometry(2.5, 12.2, 32), tabMat); tab.position.x = 6; g.add(tab);
  const hp = new THREE.Group(); hp.position.set(12.5, 0, 5.5); g.add(hp);
  const horn = new THREE.Mesh(new THREE.BoxGeometry(2, 4, 14), hornMat); horn.position.z = 6; hp.add(horn);
  const parent = A.onJaw ? jaw : rig;
  if (A.onJaw) g.position.copy(sp0).sub(PIVOT); else g.position.copy(sp0);
  parent.add(g); g.updateMatrixWorld(true);
  g.lookAt(attachWorld(A, tmp.clone()));
  A.hornPivot = hp; A.servo = g;
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0], 3));
  A.rod = new THREE.Line(lg, rodMat); A.rod.frustumCulled = false; rig.add(A.rod);
});
document.getElementById('cnt').textContent = ACT.length;

// ---------- apply actuator values ----------
function apply() {
  PLATES.forEach(P => P.offset.set(0, 0, 0));
  ACT.forEach(A => { if (A.P) A.P.offset.addScaledVector(A.v >= 0 ? A.vw : A.vnw, Math.abs(A.v)); });
  PLATES.forEach(P => P.mesh.position.copy(P.offset));
  const ja = ACT.find(a => a.jaw).v * 25 * D2R;
  jaw.rotation.x = ja;
  ['L', 'R'].forEach(k => {
    const E = EYES[k];
    const vu = ACT.find(a => a.id === 'lidU_' + k).v, vl = ACT.find(a => a.id === 'lidL_' + k).v;
    E.lidU.rotation.x = (vu >= 0 ? -40 + vu * 50 : -40 + vu * 22) * D2R;
    E.lidL.rotation.x = (vl >= 0 ? 55 - vl * 45 : 55 - vl * 12) * D2R;
    E.eye.rotation.y = ACT.find(a => a.id === 'eyeX_' + k).v * 25 * D2R;
    E.eye.rotation.x = -ACT.find(a => a.id === 'eyeY').v * 20 * D2R;
  });
  // skin
  const ca = Math.cos(ja), sa = Math.sin(ja), arr = sp.array;
  for (let i = 0; i < NV; i++) {
    let x = base[i * 3], y = base[i * 3 + 1], z = base[i * 3 + 2];
    const L = wts[i];
    for (let q = 0; q < L.length; q += 2) { const o = PLATES[L[q]].offset, w = L[q + 1]; x += o.x * w; y += o.y * w; z += o.z * w; }
    const wj = wJaw[i];
    if (wj > 0 && ja !== 0) {
      const a = ja * wj, c = wj === 1 ? ca : Math.cos(a), s = wj === 1 ? sa : Math.sin(a);
      const dy = y - PIVOT.y, dz = z - PIVOT.z;
      y = PIVOT.y + dy * c - dz * s; z = PIVOT.z + dy * s + dz * c;
    }
    arr[i * 3] = x; arr[i * 3 + 1] = y; arr[i * 3 + 2] = z;
  }
  sp.needsUpdate = true; skinGeo.computeVertexNormals();
  scene.updateMatrixWorld(true);
  ACT.forEach(A => {
    A.hornPivot.rotation.x = -A.v * A.deg * D2R * (A.jaw ? 0.5 : 1);
    A.hornPivot.updateMatrixWorld(true);
    const a = A.hornPivot.localToWorld(new V3(0, 0, 13)), b = attachWorld(A, new V3());
    const pa = A.rod.geometry.attributes.position; pa.setXYZ(0, a.x, a.y, a.z); pa.setXYZ(1, b.x, b.y, b.z); pa.needsUpdate = true;
  });
}

// ---------- UI ----------
const sliders = document.getElementById('sliders');
ACT.forEach(A => {
  const row = document.createElement('div'); row.className = 'sl';
  row.innerHTML = '<span title="' + A.hint + '">' + A.n + '</span><input type="range" step="0.01"><span class="num"></span>';
  const inp = row.children[1]; inp.min = A.min; inp.max = 1; inp.value = 0;
  inp.addEventListener('input', () => { anim = null; A.t = A.v = +inp.value; dirty = true; });
  A.inp = inp; A.out = row.children[2]; sliders.appendChild(row);
});
const tbl = document.getElementById('tbl');
ACT.forEach((A, i) => {
  const tr = document.createElement('tr');
  const rng = A.min === 0 ? '0–' + A.deg + '°' : '±' + A.deg + '°';
  tr.innerHTML = '<td>' + (i + 1) + '</td><td>' + A.n + '</td><td class="num">' + rng + '</td><td class="num">' + A.travel + '</td>';
  tbl.appendChild(tr);
});
// legend
const legend = document.getElementById('legend'); const seen = {};
const legItems = [];
PLATES.forEach(P => { if (!seen[P.reg]) { seen[P.reg] = 1; legItems.push([P.reg + (P.side ? ' (좌/우)' : ''), P.c]); } });
legItems.push(['윗눈꺼풀 (좌/우)', 0x6c5ce7], ['아랫눈꺼풀 (좌/우)', 0x00a8ff], ['턱(하악) 판', 0x8e7cc3], ['서보 (9 g)', 0x2b5fb3], ['푸시로드', 0xff3355], ['두개골 쉘', 0xe8e0cc]);
legItems.forEach(([n, c]) => { const d = document.createElement('div'); d.innerHTML = '<span class="sw" style="background:#' + c.toString(16).padStart(6, '0') + '"></span>' + n; legend.appendChild(d); });

// labels
const labelsEl = document.getElementById('labels'); const LBL = [];
function label(text, fn) { const d = document.createElement('div'); d.className = 'lb'; d.textContent = text; labelsEl.appendChild(d); LBL.push({ d, fn }); }
PLATES.forEach(P => label(P.n, v => P.mesh.localToWorld(v.copy(P.attachLocal)).addScaledVector(P.rad, 6)));
['L', 'R'].forEach(k => { const E = EYES[k]; label('눈·눈꺼풀 ' + E.kn, v => v.copy(E.E).add(new V3(0, 16, 10))); });
label('턱 (힌지 회전)', v => jaw.localToWorld(v.copy(jawAttachLocal)).add(new V3(0, -14, 10)));
label('턱 힌지', v => v.set(58, -20, -10));

// toggles
const $ = id => document.getElementById(id);
function setSkin() {
  skin.visible = $('tSkin').checked;
  const t = $('tTrans').checked; skinMat.transparent = t; skinMat.opacity = t ? 0.38 : 1; skinMat.depthWrite = !t; skinMat.needsUpdate = true;
}
$('tSkin').onchange = setSkin; $('tTrans').onchange = setSkin;
$('tSkull').onchange = () => { skull.visible = mandible.visible = $('tSkull').checked; };
$('tRig').onchange = () => { const on = $('tRig').checked; rig.visible = on; ACT.forEach(A => { A.servo.visible = on; }); };
$('tLab').onchange = () => { labelsEl.style.display = $('tLab').checked ? '' : 'none'; };

// presets
const PRE = {
  '무표정': {},
  '미소': { cheek_L: .8, cheek_R: .8, naso_L: .6, naso_R: .6, cornA_L: 1, cornA_R: 1, cornB_L: .6, cornB_R: .6, lidL_L: .45, lidL_R: .45, brow_L: .1, brow_R: .1, lipU: .3, jaw: .12 },
  '찡그림': { brow_L: -1, brow_R: -1, cornA_L: -1, cornA_R: -1, lipL: .5, naso_L: .3, naso_R: .3, lidU_L: .25, lidU_R: .25, lidL_L: .3, lidL_R: .3 },
  '놀람': { brow_L: 1, brow_R: 1, lidU_L: -1, lidU_R: -1, lidL_L: -1, lidL_R: -1, jaw: .8, cornB_L: -.3, cornB_R: -.3, lipU: .5, eyeY: .1 },
  '오므리기': { cornB_L: -1, cornB_R: -1, lipU: .7, lipL: .7, jaw: .05 },
};
let anim = null, dirty = true;
function setTargets(map) { ACT.forEach(A => { A.t = map[A.id] || 0; }); }
const pres = $('presets');
function mkBtn(n, fn) { const b = document.createElement('button'); b.textContent = n; b.onclick = () => { pres.querySelectorAll('button').forEach(x => x.classList.remove('on')); b.classList.add('on'); fn(); }; pres.appendChild(b); }
Object.keys(PRE).forEach(n => mkBtn(n, () => { anim = null; setTargets(PRE[n]); }));
mkBtn('눈 깜빡임', () => { anim = { type: 'blink', t0: performance.now(), keep: ACT.filter(a => a.lid).map(a => [a, a.t]) }; });
mkBtn('말하기', () => { anim = { type: 'talk', t0: performance.now() }; setTargets({}); });

function runAnim(now) {
  if (!anim) return;
  const t = (now - anim.t0) / 1000;
  if (anim.type === 'blink') {
    const ph = t / 0.35, c = ph < 1 ? Math.sin(Math.PI * ph) : 0;
    anim.keep.forEach(([a, b]) => { a.v = a.t = b + (1 - b) * c; });
    if (ph >= 1) { anim.keep.forEach(([a, b]) => { a.t = a.v = b; }); anim = null; }
    dirty = true;
  } else if (anim.type === 'talk') {
    const s1 = Math.sin(t * 9), s2 = Math.sin(t * 5.3 + 1), s3 = Math.sin(t * 3.1);
    const set = (id, v) => { const a = ACT.find(x => x.id === id); a.t = a.v = v; };
    set('jaw', Math.max(0, 0.35 + 0.35 * s1 + 0.15 * s2));
    set('lipU', 0.3 * Math.max(0, s2) + 0.15 * s1);
    set('lipL', 0.3 * Math.max(0, -s2));
    set('cornB_L', 0.5 * s3); set('cornB_R', 0.5 * s3);
    set('cornA_L', 0.15 * s2); set('cornA_R', 0.15 * s2);
    dirty = true;
  }
}

function resize() { const w = view.clientWidth, h = view.clientHeight; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); }
window.addEventListener('resize', resize); resize();

const pv = new V3(), camDir = new V3();
function frame(now) {
  requestAnimationFrame(frame);
  runAnim(now);
  ACT.forEach(A => { const d = A.t - A.v; if (Math.abs(d) > 1e-3) { A.v += d * 0.15; dirty = true; } else if (d !== 0) { A.v = A.t; dirty = true; } });
  if (dirty) {
    apply(); dirty = false;
    ACT.forEach(A => { if (document.activeElement !== A.inp) A.inp.value = A.v; A.out.textContent = Math.round(A.v * A.deg) + '°'; });
  }
  controls.update();
  renderer.render(scene, camera);
  if (labelsEl.style.display !== 'none') {
    const w = view.clientWidth, h = view.clientHeight;
    camera.getWorldDirection(camDir);
    LBL.forEach(L => {
      L.fn(pv);
      const behind = pv.clone().sub(camera.position).normalize().dot(camDir) < 0;
      const facing = pv.clone().sub(controls.target).normalize().dot(camera.position.clone().sub(controls.target).normalize()) > -0.25;
      pv.project(camera);
      if (behind || !facing) { L.d.style.display = 'none'; return; }
      L.d.style.display = ''; L.d.style.left = ((pv.x + 1) / 2 * w) + 'px'; L.d.style.top = ((1 - pv.y) / 2 * h) + 'px';
    });
  }
}
requestAnimationFrame(frame);
})();
