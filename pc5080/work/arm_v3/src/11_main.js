
let _chkT=null;function scheduleChecks(){clearTimeout(_chkT);_chkT=setTimeout(()=>{runChecks();renderChecks();updateTables();},120);}
document.getElementById('parts').innerHTML=`
<b>구동기 13개 = 손가락·엄지 6 + 손목 2 + 아래팔 회전 1 + 팔꿈치 1 + 어깨 3</b><br>
· 검지·중지·약지+소지(차동)·엄지 MCP·IP: ${SERVO_STD.name} 4개. 엄지 CMC A·B: ${SERVO_MI.name} 2개. 손목 P·Q: ${SERVO_SM.name} 2개. 아래팔 회전: 표준 서보 1개 축 직결 (270°, 회전 범위 160°).<br>
· 약지·소지: 서보 1개 + 떠 있는 풀리(균등기) 2개 → 둘이 같은 장력, 한쪽이 막히면 다른 쪽이 계속 굽음 (수동 적응). 총 구동기 수 유지.<br>
· 엄지: CMC 2축 (A 맞섬, B 굽힘·모음, 두 축이 한 점에서 만남) + MCP 입력·IP 4절 = 독립 운동 3 = 구동기 3.<br>
· 팔꿈치: ${ACTS.RS02.name} + 벨트 ${ELB_BELT}:1, 축은 굽힘쪽으로 ${HE} mm. 범위 0–135°. 아래팔 회전 베어링 6804 ×2 (팔꿈치 축에서 46·74 mm) — 135°에서도 위팔 클레비스와 안 닿게.<br>
· 어깨: 굽힘·벌림 = ${ACTS.HD70.name} 2개, 몸통 안 같은 축 (벌림은 중공 속축 + O 의 베벨 1:1). 회전 = ${ACTS.RS02.name}. 셔츠로 덮음. 몸통 연결: 몸통 플랜지 Ø72 (torso3d 기준 x ±144, y 466), 어깨 중심 O 는 플랜지에서 36 mm 바깥.<br>
· 손가락 뼈: PLA 옆판 2장 (z ±2.6–4.4) + 귀(관절 둘레 원판), 가운데 홈에 강 레버(1 mm)·링크(1.2 mm)·Ø2 핀.<br>
<b>출처 (판매처 표기, 구매 전 공식 데이터시트 확인 필요)</b>: EYOU RHU20L-70 — Ø70×68, 100:1 정격 28 / 피크 57 N·m (입력 2000 rpm 기준 표기), 중공 13 mm (rcdrone.top 판매 페이지). RobStride 03 — 정격 20 / 피크 60 N·m, 106×106×56 mm, 880 g (pakronics.com.au, openelab.io). RobStride 02 — 정격 6 / 피크 17 N·m, 78.5×78.5×45.5 mm, 405 g (openelab.io). 서보 3종은 가정 사양 (제품 미정).<br>
<b>가정</b>: 모든 치수·질량·효율·마찰·재료 허용치는 추정. 외부 3D 에셋 없음 (전부 코드 생성, 피부 질감도 코드 생성 노이즈).`;
const slDiv=document.getElementById('sliders');const slEls={};
SL.forEach(([k,n,a,b])=>{const r=document.createElement('div');r.className='row';
  r.innerHTML=`<label>${n}</label><input type="range" min="${a}" max="${b}" step="1" value="${S[k]}"><output>${S[k]}</output>`;
  const inp=r.querySelector('input'),out=r.querySelector('output');
  inp.addEventListener('input',()=>{S[k]=+inp.value;out.textContent=inp.value;curHand='';curArm='';markBtns();update();});
  slEls[k]={inp,out};slDiv.appendChild(r);});
function syncSliders(){SL.forEach(([k])=>{slEls[k].inp.value=S[k];slEls[k].out.textContent=Math.round(S[k]);});}
const REST_HAND={index:15,middle:18,ring:21,little:24,tA:15,tB:5,tflex:10};
const HAND_PRE={
  rest:['쉬는 손',REST_HAND],open:['펴기',{index:0,middle:0,ring:0,little:0,tA:0,tB:0,tflex:0}],
  fist:['주먹',{index:92,middle:93,ring:93,little:93,tA:35,tB:30,tflex:40}],
  pinch:['집기(엄지-검지)',{middle:12,ring:15,little:18},'index'],
  point:['가리키기',{index:0,middle:92,ring:93,little:93,tA:40,tB:30,tflex:35}],
  cup:['컵 잡기',{index:42,middle:46,ring:50,little:55,tA:45,tB:10,tflex:15}],
  t_middle:['엄지-중지',{index:5,ring:15,little:18},'middle'],t_ring:['엄지-약지',{index:5,middle:8,little:25},'ring'],t_little:['엄지-소지',{index:5,middle:8,ring:15},'little'],
};
const ARM_PRE={
  down:['팔 내리기',{sflex:0,sabd:4,srot:0,elbow:8,pron:0,wflex:5,wdev:3}],relax:['편히',{sflex:12,sabd:4,srot:0,elbow:25,pron:0,wflex:5,wdev:3}],
  reach:['앞으로 뻗기',{sflex:90,sabd:0,srot:0,elbow:0,pron:-80,wflex:0,wdev:0}],
  cuplift:['물컵 들기',{sflex:20,sabd:5,srot:0,elbow:95,pron:0,wflex:-10,wdev:0}],
  face:['얼굴 만지기',{sflex:55,sabd:20,srot:-30,elbow:135,pron:-40,wflex:-10,wdev:0}],
  wave:['손 흔들기',{sflex:15,sabd:75,srot:-70,elbow:110,pron:0,wflex:0,wdev:0}],
};
function applyHandRaw(k){Object.assign(S,HAND_PRE[k][1]);const tgt=HAND_PRE[k][2];
  if(tgt){if(!PINCH[k]){const save=Object.assign({},S);scene.updateMatrixWorld(true);PINCH[k]=solvePinch(tgt);Object.assign(S,save);}
    const b=PINCH[k];S[tgt]=Math.round(b.x[0]*2)/2;S.tA=Math.round(b.x[1]*2)/2;S.tB=Math.round(b.x[2]*2)/2;S.tflex=Math.round(b.x[3]*2)/2;}}
function applyArmRaw(k){Object.assign(S,ARM_PRE[k][1]);if(k==='cuplift')Object.assign(S,HAND_PRE.cup[1]);if(k==='wave')Object.assign(S,HAND_PRE.open[1]);}
let curHand='rest',curArm='relax';
function applyHand(k){curHand=k;applyHandRaw(k);syncSliders();update();markBtns();}
function applyArm(k){curArm=k;waving=(k==='wave');showCup=(k==='cuplift');applyArmRaw(k);if(k==='cuplift')curHand='cup';if(k==='wave')curHand='open';syncSliders();update();markBtns();}
const hp=document.getElementById('handPre'),ap=document.getElementById('armPre');
Object.entries(HAND_PRE).forEach(([k,[n]])=>{const b=document.createElement('button');b.textContent=n;b.dataset.k=k;b.onclick=()=>applyHand(k);hp.appendChild(b);});
Object.entries(ARM_PRE).forEach(([k,[n]])=>{const b=document.createElement('button');b.textContent=n;b.dataset.k=k;b.onclick=()=>applyArm(k);ap.appendChild(b);});
document.getElementById('btnAudit').onclick=()=>{document.getElementById('auditOut').textContent='점검 중…';setTimeout(()=>runAudit(),30);};
const MODES={skin:'사실(피부)',xray:'X-ray',exploded:'분해도'};
const mb=document.getElementById('modeBtns');
Object.entries(MODES).forEach(([k,n])=>{const b=document.createElement('button');b.textContent=n;b.dataset.k=k;b.onclick=()=>{setMode(k);markBtns();};mb.appendChild(b);});
const VIEWS={front:'앞',side:'옆',top:'위',hand:'손 근접',grip:'엄지쪽',palm:'손바닥',fistc:'주먹 너클',elbow:'팔꿈치',elbin:'팔꿈치 안쪽',arm:'팔 전체',shoulder:'어깨',wrist:'손목'};
const vb=document.getElementById('viewBtns');
Object.entries(VIEWS).forEach(([k,n])=>{const b=document.createElement('button');b.textContent=n;b.dataset.k=k;b.onclick=()=>{setView(k);markBtns();};vb.appendChild(b);});
let curView='front';
function markBtns(){hp.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k===curHand));ap.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k===curArm));
  mb.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k===mode));vb.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k===curView));}
function setMode(m){mode=m;explode=m==='exploded'?1:0;
  skinMeshes.forEach(s=>{s.visible=m!=='exploded';});const x=m==='xray';
  SKINMATS.concat([M.shirt,sleeve.material]).forEach(mt=>{mt.transparent=x;mt.opacity=x?0.12:1;mt.depthWrite=!x;mt.needsUpdate=true;});
  skinMeshes.forEach(s=>{s.castShadow=!x;});faShell.visible=m!=='skin';
  document.getElementById('modeTxt').textContent='모드: '+MODES[m]+(m==='skin'?' — 속을 보려면 X-ray':'');update();}
['ckSpring','ckLoad'].forEach(id=>document.getElementById(id).addEventListener('change',update));
document.getElementById('ckLabels').addEventListener('change',e=>{showLabels=e.target.checked;});
document.getElementById('ckTheme').addEventListener('change',e=>{document.documentElement.dataset.theme=e.target.checked?'dark':'light';applyTheme();});
const lblDivs=labels.filter(l=>l.txt).map(l=>{const d=document.createElement('div');d.className='lbl';d.textContent=l.txt;d.style.display='none';document.body.appendChild(d);return {l,d};});
let showLabels=false;
function panelW(){return (!document.body.classList.contains('nopanel')&&innerWidth>720)?376:0;}
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);const pw=panelW();const ph=(!document.body.classList.contains('nopanel')&&w<=720)?Math.round(0.46*h):0;
  if(pw){camera.aspect=(w+pw)/h;camera.setViewOffset(w+pw,h,pw,0,w,h);}else if(ph){camera.aspect=w/(h+ph);camera.setViewOffset(w,h+ph,0,ph,w,h);}else{camera.clearViewOffset();camera.aspect=w/h;}camera.updateProjectionMatrix();}
addEventListener('resize',resize);
function setView(v){curView=v;scene.updateMatrixWorld(true);resize();
  const dirIn=(g,x,y,z)=>V(x,y,z).normalize().applyQuaternion(g.getWorldQuaternion(new THREE.Quaternion()));let tgt,dir,up,ext;
  const mid=()=>fore.localToWorld(V(-110,0,0)).add(hand.localToWorld(V(70,0,0))).multiplyScalar(0.5);
  if(v==='front'){tgt=mid();dir=dirIn(fore,0.55,0.75,0.75);up=dirIn(fore,0,1,0);ext=470;}
  else if(v==='side'){tgt=mid();dir=dirIn(fore,0,0.12,1);up=dirIn(fore,0,1,0);ext=500;}
  else if(v==='top'){tgt=mid();dir=dirIn(fore,0,1,0.001);up=dirIn(fore,0,0,1);ext=500;}
  else if(v==='hand'){tgt=hand.localToWorld(V(60,-5,5));dir=dirIn(hand,0.45,0.8,0.6);up=dirIn(hand,0,1,0);ext=240;}
  else if(v==='grip'){tgt=hand.localToWorld(V(70,-20,10));dir=dirIn(hand,0.35,-0.25,1);up=dirIn(hand,0,1,0);ext=230;}
  else if(v==='palm'){tgt=hand.localToWorld(V(60,0,5));dir=dirIn(hand,0.1,-1,0.25);up=dirIn(hand,0,0,1);ext=260;}
  else if(v==='fistc'){tgt=hand.localToWorld(V(85,5,0));dir=dirIn(hand,0.6,0.7,0.3);up=dirIn(hand,0,0,1);ext=150;}
  else if(v==='wrist'){tgt=hand.localToWorld(V(0,0,0));dir=dirIn(fore,0.2,0.4,1);up=dirIn(fore,0,1,0);ext=200;}
  else if(v==='elbow'){tgt=elbowG.localToWorld(V(-10,0,0));dir=dirIn(rotG,0.15,0.9,-0.35);up=dirIn(rotG,-1,0,0);ext=360;}
  else if(v==='elbin'){tgt=elbowG.localToWorld(V(10,0,30));dir=dirIn(rotG,0.35,0.55,0.75);up=dirIn(rotG,-1,0,0);ext=300;}
  else if(v==='arm'){const a=V(0,0,0),b=hand.localToWorld(V(60,0,0));tgt=a.clone().add(b).multiplyScalar(0.5).add(V(0,-40,0));dir=V(0.62,0.3,-0.72);up=V(0,1,0);ext=1050;}
  else if(v==='shoulder'){tgt=V(-20,-60,10);dir=V(0.5,0.35,-0.8);up=V(0,1,0);ext=430;}
  const phv=(!document.body.classList.contains('nopanel')&&innerWidth<=720)?0.46*innerHeight:0;
  const t=Math.tan(camera.fov*D2R/2)*((innerHeight-phv)/innerHeight),visA=Math.max(0.4,(innerWidth-panelW())/(innerHeight-phv));
  const dist=Math.max(ext/2/t,ext/2/(t*visA))*1.05;camera.position.copy(tgt).addScaledVector(dir.normalize(),dist);camera.up.copy(up.normalize());
  controls.target.copy(tgt);camera.lookAt(tgt);controls.update();key.target.position.copy(tgt);key.position.copy(tgt).add(V(700,900,-600));}
function parseHash(){
  const h={};location.hash.replace(/^#/,'').split('&').forEach(kv=>{if(!kv)return;const [k,v]=kv.split('=');h[decodeURIComponent(k)]=decodeURIComponent(v||'');});
  if(h.panel==='0')document.body.classList.add('nopanel');if(h.theme)document.documentElement.dataset.theme=h.theme;
  if(h.arm&&ARM_PRE[h.arm])applyArm(h.arm);if(h.preset&&HAND_PRE[h.preset])applyHand(h.preset);
  SL.forEach(([k,,a,b])=>{if(h[k]!==undefined)S[k]=clamp(+h[k],a,b);});
  if(h.spring==='0')document.getElementById('ckSpring').checked=false;if(h.labels==='1'){showLabels=true;document.getElementById('ckLabels').checked=true;}
  if(h.wave==='0')waving=false;if(h.wave==='1')waving=true;
  syncSliders();setMode(MODES[h.mode]?h.mode:'skin');applyTheme();setView(VIEWS[h.view]?h.view:'front');markBtns();
  runChecks();renderChecks();updateTables();if(h.audit==='1')runAudit(+h.n||1000,+h.nc||120);}
window.addEventListener('hashchange',parseHash);
const clock=new THREE.Clock();
function updateLabels(){lblDivs.forEach(({l,d})=>{if(!showLabels||!l.obj.visible){d.style.display='none';return;}const p=l.obj.localToWorld(l.p.clone()).project(camera);if(p.z>1){d.style.display='none';return;}
  d.style.display='block';d.style.left=((p.x+1)/2*innerWidth)+'px';d.style.top=((1-p.y)/2*innerHeight)+'px';});}
let lastWave=0;
function loop(){requestAnimationFrame(loop);if(waving){const t=clock.getElapsedTime();if(t-lastWave>1/20){lastWave=t;S.wdev=5+22*Math.sin(t*5);update(true);}}controls.update();renderer.render(scene,camera);updateLabels();}
// ---- init ----
resize();applyTheme();captureRest();buildSheaths();initSheathLengths();buildCollision();setJoints();scene.updateMatrixWorld(true);computeStatic();
window.SELFTEST=selfTest();
applyHand('rest');applyArm('relax');
parseHash();
loop();
