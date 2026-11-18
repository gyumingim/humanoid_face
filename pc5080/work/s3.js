
// ===== 3D 골격 (단위 mm, 몸통 좌표: 원점 = 고관절 중점, x 오른쪽 +, y 위, z 앞) =====
const S = 0.001, D = Math.PI/180;
const box3 = document.getElementById('c3d');
const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio||1));
box3.appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(35, 1, 0.01, 50);
const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.target.set(0, 0.88, 0);
camera.position.set(1.9, 1.35, 2.6);
scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8f99, 0.85));
const dl = new THREE.DirectionalLight(0xffffff, 0.75); dl.position.set(2, 4, 3); scene.add(dl);
const grid = new THREE.GridHelper(3, 30, 0x999999, 0xcccccc); scene.add(grid);

function setBg(){
  const dark = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
  scene.background = new THREE.Color(dark || '#f6f6f3');
}
setBg();

const linkMat = new THREE.MeshStandardMaterial({color:0xaeb4bd, transparent:true, opacity:0.45, roughness:0.8, depthWrite:false});
const MAT = {}, AXMAT = {};
for (const k in TYPES){
  MAT[k] = new THREE.MeshStandardMaterial({color:TYPES[k].c, roughness:0.55});
  AXMAT[k] = new THREE.MeshBasicMaterial({color:TYPES[k].c});
}
const LINKM = [], ACTM = [], AXM = [], PICK = [];

function G(parent, x, y, z){
  const g = new THREE.Group(); g.userData.o = [x, y, z];
  const p = parent.userData.o;
  g.position.set((x-p[0])*S, (y-p[1])*S, (z-p[2])*S);
  parent.add(g); return g;
}
function put(g, m, x, y, z){
  const o = g.userData.o; m.position.set((x-o[0])*S, (y-o[1])*S, (z-o[2])*S); g.add(m); return m;
}
function cylGeo(r, h){ return new THREE.CylinderGeometry(r*S, r*S, h*S, 24); }
function orient(m, ax){ if (ax === 'x') m.rotation.z = Math.PI/2; if (ax === 'z') m.rotation.x = Math.PI/2; }
function named(m, name, list){ m.userData.name = name; list.push(m); PICK.push(m); return m; }
function lbox(g, w, h, d, x, y, z, name){
  return named(put(g, new THREE.Mesh(new THREE.BoxGeometry(w*S, h*S, d*S), linkMat), x, y, z), name, LINKM);
}
function link(g, a, b, r, name, mat, list){
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const m = new THREE.Mesh(cylGeo(r, A.distanceTo(B)), mat || linkMat);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), B.clone().sub(A).normalize());
  const c = A.clone().add(B).multiplyScalar(0.5);
  return named(put(g, m, c.x, c.y, c.z), name, list || LINKM);
}
function act(g, type, shape, x, y, z, name){
  let m;
  if (shape.cyl){ m = new THREE.Mesh(cylGeo(shape.cyl[0], shape.cyl[1]), MAT[type]); orient(m, shape.cyl[2]); }
  else m = new THREE.Mesh(new THREE.BoxGeometry(shape.box[0]*S, shape.box[1]*S, shape.box[2]*S), MAT[type]);
  return named(put(g, m, x, y, z), name + ' — ' + TYPES[type].n, ACTM);
}
function actLink(g, type, a, b, r, name){ return link(g, a, b, r, name + ' — ' + TYPES[type].n, MAT[type], ACTM); }
function axisMk(g, ax, type, name, len){
  const o = g.userData.o, L = len || 120;
  const s = new THREE.Mesh(new THREE.SphereGeometry(10*S, 14, 10), AXMAT[type]);
  put(g, s, o[0], o[1], o[2]); named(s, '관절: ' + name, AXM);
  const c = new THREE.Mesh(cylGeo(2.5, L), AXMAT[type]); orient(c, ax);
  put(g, c, o[0], o[1], o[2]); AXM.push(c);
}

const root = new THREE.Group(); root.userData.o = [0, 0, 0]; scene.add(root);
const R = {arm:[], leg:[]};

// --- 골반·허리 ---
lbox(root, 300, 120, 180, 0, 40, -20, '골반 틀');
for (const s of [-1, 1]) act(root, 'qdd', {cyl:[49, 62, 'x']}, s*47, 0, 0, '고관절 굽힘 AK80-64 급 (골반 안, A안)');
act(root, 'cyc', {cyl:[40, 50, 'y']}, 0, 70, -30, '허리 비틀기 BLDC 8108 + 사이클로이드 30:1 [가정]');
const tw = G(root, 0, 105, -30); axisMk(tw, 'y', 'cyc', '허리 비틀기');
link(tw, [0,105,-30], [0,192,-20], 16, '허리 기둥');
const wsF = G(tw, 0, 192, -20); axisMk(wsF, 'x', 'lin', '허리 굽힘 (리니어 2개)', 140);
const wsS = G(wsF, 0, 192, -20); axisMk(wsS, 'z', 'lin', '허리 옆굽힘 (리니어 차동)', 140);
for (const s of [-1, 1]){
  actLink(tw, 'lin', [s*50, 150, 34], [s*50, 300, 56], 12, '허리 리니어 (maxon EC-i 40 + 볼나사 SFU1204)');
  act(tw, 'lin', {cyl:[21, 111, 'y']}, s*82, 170, 10, '허리 리니어 구동 묶음 Ø42×111');
}
// --- 가슴 ---
lbox(wsS, 260, 330, 170, 0, 395, -10, '가슴 틀');
link(wsS, [0,192,-20], [0,598,-10], 14, '척추');
link(wsS, [-165,466,0], [165,466,0], 10, '어깨 가로대');
act(wsS, 'bat', {box:[47, 216, 70]}, 0, 354, -35, '배터리 10S2P 21700 ×20, 360 Wh');
act(wsS, 'cpu', {box:[56, 46, 52]}, 0, 491, -30, '컴퓨터 + 송풍기 [가정]');
act(wsS, 'cpu', {box:[90, 22, 40]}, 0, 225, 30, '전원 분배·비상정지·CAN 허브 [가정]');
for (const s of [-1, 1]){
  act(wsS, 'harm', {cyl:[35, 68, 'x']}, s*87, 466, 0, '어깨 굽힘 EYOU RHU20L-70 (몸통 안)');
  act(wsS, 'harm', {cyl:[35, 68, 'x']}, s*87, 388, 0, '어깨 벌림 EYOU RHU20L-70 (몸통 안, 속축+베벨)');
}
// --- 목·머리 ---
act(wsS, 'qdd', {cyl:[39, 45, 'y']}, 0, 562, -10, '목 회전 RobStride 02');
const nY = G(wsS, 0, 598, -10); axisMk(nY, 'y', 'qdd', '목 회전');
link(nY, [0,598,-10], [0,643,-10], 14, '목 기둥');
act(nY, 'qdd', {cyl:[39, 45, 'x']}, -48, 643, -10, '목 숙임 RobStride 02');
const nP = G(nY, 0, 643, -10); axisMk(nP, 'x', 'qdd', '목 숙임');
act(nP, 'qdd', {cyl:[39, 45, 'z']}, 0, 650, -62, '목 갸웃 RobStride 02 (뺄 수 있음)');
const nR = G(nP, 0, 643, -10); axisMk(nR, 'z', 'qdd', '목 갸웃');
lbox(nR, 150, 210, 185, 0, 705, 15, '머리 상자 (얼굴 없음)');
for (const s of [-1, 1]) act(nR, 'cpu', {box:[24, 16, 14]}, s*32, 725, 104, '카메라 [가정]');

// --- 팔 (s = -1 왼쪽, +1 오른쪽) ---
for (const s of [-1, 1]){
  const X = s*165, a = {};
  a.f = G(wsS, X, 466, 0); axisMk(a.f, 'x', 'harm', '어깨 굽힘');
  a.a = G(a.f, X, 466, 0); axisMk(a.a, 'z', 'harm', '어깨 벌림');
  a.r = G(a.a, X, 466, 0); axisMk(a.r, 'y', 'qdd', '위팔 회전');
  link(a.r, [X,466,0], [X,176,0], 22, '위팔 290');
  act(a.r, 'qdd', {cyl:[39, 45, 'y']}, X, 410, 0, '위팔 회전 RobStride 02 급 [가정]');
  act(a.r, 'qdd', {cyl:[39, 45, 'x']}, X, 300, -6, '팔꿈치 RobStride 02 + 벨트 1:1');
  a.e = G(a.r, X, 176, 0); axisMk(a.e, 'x', 'qdd', '팔꿈치');
  a.p = G(a.e, X, 176, 0); axisMk(a.p, 'y', 'srv', '아래팔 회전');
  link(a.p, [X,176,0], [X,-59,0], 19, '아래팔 235');
  const yd = d => 176 - d;
  act(a.p, 'srv', {box:[26, 34, 20]}, X - s*14, yd(69), -6, '아래팔 회전 XC330 + 기어 3:1');
  for (const z of [-22, 0, 22]) act(a.p, 'srv', {box:[20, 34, 20]}, X + s*14, yd(101), z, 'XC330 (검지/중지/약지+소지)');
  for (const z of [-12, 12]) act(a.p, 'srv', {box:[20, 34, 20]}, X - s*16, yd(137), z, 'XC330 (엄지 CMC A / 엄지 MCP)');
  act(a.p, 'srv', {box:[20, 34, 20]}, X + s*14, yd(173), 0, 'XC330 (엄지 CMC B)');
  for (const z of [-20, 20]) act(a.p, 'n20', {box:[12, 30, 10]}, X - s*14, yd(173), z, '손목 N20 100:1 + M4 나사봉');
  a.wf = G(a.p, X, -59, 0); axisMk(a.wf, 'z', 'n20', '손목 굽힘', 80);
  a.wd = G(a.wf, X, -59, 0); axisMk(a.wd, 'x', 'n20', '손목 옆', 80);
  lbox(a.wd, 22, 92, 75, X, -59-50, 0, '손바닥 (평판)');
  a.fg = [];
  [[27, 44, 30], [9, 48, 32], [-9, 45, 30], [-27, 36, 26]].forEach(([z, l1, l2], i) => {
    const f1 = G(a.wd, X, -150, z); lbox(f1, 13, l1, 14, X, -150-l1/2, z, '손가락 ' + (i+1));
    const f2 = G(f1, X, -150-l1, z); lbox(f2, 12, l2, 13, X, -150-l1-l2/2, z, '손가락 ' + (i+1) + ' 끝');
    a.fg.push(f1, f2);
  });
  const tb = G(a.wd, X - s*6, -82, 40); tb.rotation.x = -0.55;
  const th = G(tb, X - s*6, -82, 40); lbox(th, 16, 62, 16, X - s*6, -82-31, 40, '엄지');
  a.th = th;
  R.arm.push(a);
}

// --- 다리 ---
for (const s of [-1, 1]){
  const X = s*85, l = {};
  l.f = G(root, X, 0, 0); axisMk(l.f, 'x', 'qdd', '고관절 굽힘');
  l.a = G(l.f, X, 0, 0); axisMk(l.a, 'z', 'lin', '고관절 벌림 (리니어)');
  link(l.a, [X,0,0], [X,-198,0], 26, '허벅지 위');
  actLink(l.a, 'lin', [X + s*42, -40, 0], [X + s*42, -170, 0], 26, '고관절 벌림 리니어 (ILM50x14 ×2 + 볼나사)');
  act(l.a, 'qdd', {cyl:[39, 46, 'y']}, X, -198, 0, '고관절 회전 RobStride 02 (허벅지 위)');
  l.y = G(l.a, X, -198, 0); axisMk(l.y, 'y', 'qdd', '고관절 회전');
  link(l.y, [X,-198,0], [X,-390,0], 26, '허벅지 아래');
  act(l.y, 'qdd', {box:[56, 120, 120]}, X, -265, -10, '무릎 RobStride 04 (+ 4절 링크)');
  l.k = G(l.y, X, -390, 0); axisMk(l.k, 'x', 'qdd', '무릎');
  link(l.k, [X,-390,0], [X,-775,0], 22, '정강이 385');
  for (const dx of [-22, 22]) actLink(l.k, 'lin', [X + dx, -460, -42], [X + dx, -650, -42], 26, '발목 리니어 (ILM50x14 ×2 + 볼나사)');
  l.p = G(l.k, X, -775, 0); axisMk(l.p, 'x', 'lin', '발목 굽힘 (리니어 2개)', 100);
  l.r = G(l.p, X, -775, 0); axisMk(l.r, 'z', 'lin', '발목 번짐 (리니어 차동)', 100);
  l.foot = lbox(l.r, 90, 20, 240, X, -830, 60, '발 판 240 (발가락 없음)');
  R.leg.push(l);
}
