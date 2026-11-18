
R.leg.forEach((l, i) => { const X = (i ? 1 : -1)*85; link(l.r, [X,-775,0], [X,-820,0], 18, '발목 받침'); });

// ===== 자세 =====
// 좌우 값은 [왼, 오른]. 단위 도.
const ZERO = () => ({ny:0, np:0, nr:0, tw:0, wf:0, ws:0,
  sf:[0,0], sa:[8,8], sr:[0,0], el:[10,10], pr:[0,0], xf:[0,0], xd:[0,0], fg:[15,15],
  hf:[0,0], ha:[0,0], hy:[0,0], kn:[0,0], ap:[0,0], ar:[0,0]});
const PRESETS = {
  stand: ['서기', {}],
  armsfwd: ['팔 앞으로', {sf:[90,90], sa:[0,0], el:[0,0], fg:[40,40], np:15}],
  squat: ['쪼그림 (무릎 한계 106°)', {hf:[85,85], kn:[106,106], ap:[21,21], wf:30, sf:[70,70], sa:[0,0], el:[20,20], np:-15}],
  walk: ['걷기 한 걸음', {hf:[25,-15], kn:[5,25], ap:[0,15], sf:[-20,25], el:[15,30], tw:-6}],
  reach: ['허리 숙여 집기', {wf:45, tw:20, sf:[60,30], sa:[0,10], el:[20,40], xf:[20,0], fg:[50,20], np:20, hf:[25,25], kn:[20,20], ap:[5,5]}]
};
let P = ZERO();
const SIDE = ['sf','sa','sr','el','pr','xf','xd','fg','hf','ha','hy','kn','ap','ar'];

function applyPose(){
  nY.rotation.y = P.ny*D; nP.rotation.x = P.np*D; nR.rotation.z = P.nr*D;
  tw.rotation.y = P.tw*D; wsF.rotation.x = P.wf*D; wsS.rotation.z = P.ws*D;
  R.arm.forEach((a, i) => {
    const s = i ? 1 : -1;
    a.f.rotation.x = -P.sf[i]*D; a.a.rotation.z = s*P.sa[i]*D; a.r.rotation.y = s*P.sr[i]*D;
    a.e.rotation.x = -P.el[i]*D; a.p.rotation.y = s*P.pr[i]*D;
    a.wf.rotation.z = -s*P.xf[i]*D; a.wd.rotation.x = P.xd[i]*D;
    a.fg.forEach(g => g.rotation.z = -s*P.fg[i]*D);
    a.th.rotation.z = -s*0.5*P.fg[i]*D;
  });
  R.leg.forEach((l, i) => {
    const s = i ? 1 : -1;
    l.f.rotation.x = -P.hf[i]*D; l.a.rotation.z = s*P.ha[i]*D; l.y.rotation.y = s*P.hy[i]*D;
    l.k.rotation.x = P.kn[i]*D; l.p.rotation.x = -P.ap[i]*D; l.r.rotation.z = s*P.ar[i]*D;
  });
  // 발 판 가장 낮은 점을 바닥에, 두 발목 가운데를 z=0 에
  root.position.set(0, 0, 0); root.updateMatrixWorld(true);
  let minY = 1e9, zs = 0;
  const v = new THREE.Vector3();
  R.leg.forEach(l => {
    l.foot.geometry.computeBoundingBox(); const bb = l.foot.geometry.boundingBox;
    for (const x of [bb.min.x, bb.max.x]) for (const y of [bb.min.y, bb.max.y]) for (const z of [bb.min.z, bb.max.z]){
      v.set(x, y, z); l.foot.localToWorld(v); minY = Math.min(minY, v.y);
    }
    v.set(0, 0, 0); l.r.localToWorld(v); zs += v.z;
  });
  root.position.set(0, -minY, -zs/2);
}

// ===== UI =====
const SL = [
  ['목 회전','ny',-70,70], ['목 숙임','np',-30,40], ['허리 굽힘','wf',-20,50], ['허리 비틀기','tw',-35,35], ['허리 옆굽힘','ws',-25,25],
  ['어깨 굽힘','sf',-40,160], ['어깨 벌림','sa',0,150], ['위팔 회전','sr',-70,70], ['팔꿈치','el',0,135], ['아래팔 회전','pr',-80,80],
  ['손목 굽힘','xf',-55,70], ['손가락','fg',0,90],
  ['고관절 굽힘','hf',-20,100], ['고관절 벌림','ha',-15,30], ['고관절 회전','hy',-35,35], ['무릎','kn',0,106], ['발목 굽힘','ap',-40,25], ['발목 번짐','ar',-20,20]
];
const slEl = document.getElementById('sliders');
SL.forEach(([n, k, lo, hi]) => {
  const lab = document.createElement('label');
  lab.innerHTML = `<span>${n}${SIDE.includes(k) ? ' (양쪽)' : ''}</span><input type="range" min="${lo}" max="${hi}" step="1" data-k="${k}"><output></output>`;
  slEl.appendChild(lab);
  lab.querySelector('input').addEventListener('input', e => {
    const val = +e.target.value; P[k] = SIDE.includes(k) ? [val, val] : val;
    lab.querySelector('output').textContent = val; applyPose();
  });
});
function syncSliders(){
  slEl.querySelectorAll('input').forEach(inp => {
    const k = inp.dataset.k, val = SIDE.includes(k) ? P[k][0] : P[k];
    inp.value = val; inp.nextElementSibling.textContent = val;
  });
}
const prEl = document.getElementById('presets');
function setPreset(id){
  P = Object.assign(ZERO(), PRESETS[id][1]); syncSliders(); applyPose();
  prEl.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.p === id));
}
Object.keys(PRESETS).forEach(id => {
  const b = document.createElement('button'); b.textContent = PRESETS[id][0]; b.dataset.p = id;
  b.onclick = () => setPreset(id); prEl.appendChild(b);
});
function toggle(btnId, fn){
  const b = document.getElementById(btnId);
  b.onclick = () => { b.classList.toggle('on'); fn(b.classList.contains('on')); };
}
toggle('bAct', on => ACTM.forEach(m => m.visible = on));
toggle('bShell', on => { linkMat.opacity = on ? 0.45 : 1; linkMat.transparent = on; linkMat.depthWrite = !on; linkMat.needsUpdate = true; });
toggle('bAxis', on => AXM.forEach(m => m.visible = on));
document.getElementById('legend').innerHTML = Object.values(TYPES).map(t => `<span><i style="background:${t.c}"></i>${t.n}</span>`).join('') +
  '<span><i style="background:#aeb4bd"></i>링크 (뼈대)</span>';

// 마우스 이름표
const ray = new THREE.Raycaster(), mp = new THREE.Vector2(), tip = document.getElementById('tip');
renderer.domElement.addEventListener('pointermove', e => {
  const r = renderer.domElement.getBoundingClientRect();
  mp.set((e.clientX - r.left)/r.width*2 - 1, -(e.clientY - r.top)/r.height*2 + 1);
  ray.setFromCamera(mp, camera);
  const hit = ray.intersectObjects(PICK.filter(m => m.visible), false).find(h => h.object.userData.name);
  if (hit){ tip.style.display = 'block'; tip.textContent = hit.object.userData.name; tip.style.left = (e.clientX - r.left + 12) + 'px'; tip.style.top = (e.clientY - r.top + 12) + 'px'; }
  else tip.style.display = 'none';
});

function resize(){
  const w = box3.clientWidth, h = box3.clientHeight;
  renderer.setSize(w, h, false); camera.aspect = w/h; camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
const VIEWS = {q34:[1.9,1.35,2.6], front:[0,1.0,3.4], side:[3.4,1.0,0], back:[-1.2,1.3,-3.0]};
// 주소 해시: #pose=squat&view=side&act=0
const H = Object.fromEntries(location.hash.slice(1).split('&').filter(Boolean).map(s => s.split('=')));
if (H.view && VIEWS[H.view]) camera.position.set(...VIEWS[H.view]);
resize(); setPreset(PRESETS[H.pose] ? H.pose : 'stand');
if (H.shell === '0') document.getElementById('bShell').click();
(function loop(){ controls.update(); renderer.render(scene, camera); requestAnimationFrame(loop); })();
