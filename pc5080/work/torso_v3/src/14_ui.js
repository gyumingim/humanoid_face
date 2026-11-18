
// ================= parts text =================
document.getElementById('parts').innerHTML=`
<b>구동기 3개 = 관절 자유도 3개</b> (구속·숨은 연동 없음) + 숨쉬기 서보 1 (장식)<br>
· 비틀기: 골반 안 수직축 (0,*,${TWZ}), ${TW.name} (${TW.src}). 위 ${XR.name} (${XR.src}). 범위 ±35°.<br>
· 요추 관절 1개: 강 링 짐벌 (y ${J.y}, z ${J.z}), 굽힘 −20~50°, 옆 ±25°. 작업 범위 한계 (가정): 옆 ≤ 25 − 0.4×젖힘 − 0.8×(굽힘−25), 비틀기 ≤ 35 − 0.6×(굽힘−30) → 굽힘 50° 에서 옆 ±5°, 비틀기 ±23°. v1 의 2관절+연동 케이블은 옆굽힘 연동이 없어 자유도 1개가 남던 문제 → 관절 1개로 바꿈. 곡률은 피부·폼이 나눔.<br>
· 리니어 2: 배 앞 (아래 T ${LIN.A[0].toArray().map(f0)}, 위 C ${LIN.B[0].toArray().map(f0)}). 같은 방향 = 굽힘, 반대 = 옆굽힘. ${LIN.screw.name} + ${LIN.motor.name} + ${LIN.gear.name} + ${LIN.brake.name}.<br>
· 숨쉬기: 흉골을 위끝 축으로 서보+캠 4.5 mm.<br>
· <b>으쓱 삭제</b>: hand3d 가 팔 플랜지·어깨 구동기를 몸통에 고정해서 어깨띠를 돌릴 수 없음.<br>
<b>다른 모듈 자리</b>: 어깨 예약 상자 |x| 35~129 · y 280~501 · z ±35 (hand3d 19:20), 고관절 회전 Ø90×50 (가정, leg3d 값 없음).<br>
<b>속 배치</b>: 배터리 = 가슴 가운데 세로 기둥 (두 어깨 상자 사이), 컴퓨터 + 송풍기 = 배터리 위, BMS·드라이버 = 배터리 양옆, 리니어 = 배 앞, 배선 = 짐벌 뒤.<br>
<b>허용 쌍 (설계된 결합, 검사 제외)</b>: ${ALLOW.map(a=>a[0].source.replace(/[\\^$()]/g,'')+' ↔ '+a[1].source.replace(/[\\^$()]/g,'')+' ('+a[2]+')').join(' · ')}<br>
<b>가정</b>: 치수·질량·토크·효율 대부분 추정. 165 cm 여성 비율은 기억값 (출처 미확인). 출처 표시가 없는 값은 가정.`;
// ================= pose update =================
let mode='skin',curPre='stand',curView='front',showLabels=false,breathing=false;
function applyPose(){
  const P=poseOf(S);FM=frameMats(P);for(const k in FM){FMinv[k]=FM[k].clone().invert();FR[k].matrix.copy(FM[k]);FR[k].matrixWorldNeedsUpdate=true;}
  breathV=S.breath/100;
  stG.matrix.copy(breathMat(1));cartG.matrix.copy(breathMat(0.5));stG.matrixWorldNeedsUpdate=cartG.matrixWorldNeedsUpdate=true;
  buildSpine(FM,P);scene.updateMatrixWorld(true);
  updateActuators();updateHarness();deformSkin();
  const tor=comOf(FM,massList(null)),full=comOf(FM,massList('A'));cgM.position.copy(tor.c);cgM2.position.copy(full.c);
}
let _chkT=null;function scheduleChecks(){clearTimeout(_chkT);_chkT=setTimeout(()=>{runChecks();renderChecks();updateTables();},150);}
function update(){limitPose(S);syncSliders();applyPose();scheduleChecks();}
// ================= UI =================
const slDiv=document.getElementById('sliders');const slEls={};
SL.forEach(([k,n,a,b])=>{const r=document.createElement('div');r.className='row';
  r.innerHTML=`<label>${n}</label><input type="range" min="${a}" max="${b}" step="1" value="${S[k]}"><output>${S[k]}</output>`;
  const inp=r.querySelector('input'),out=r.querySelector('output');
  inp.addEventListener('input',()=>{S[k]=+inp.value;out.textContent=inp.value;curPre='';markBtns();update();});
  slEls[k]={inp,out};slDiv.appendChild(r);});
function syncSliders(){SL.forEach(([k])=>{slEls[k].inp.value=S[k];slEls[k].out.textContent=Math.round(S[k]);});}
const PRE={stand:['서기',{}],bow:['앞으로 숙이기 45°',{flex:45}],bow50:['깊이 숙이기 50°',{flex:50}],back:['뒤로 젖히기',{flex:-22}],
  sideR:['옆굽힘 오른쪽',{side:22}],sideL:['옆굽힘 왼쪽',{side:-22}],twistR:['비틀기 오른쪽',{twist:30}],twistL:['비틀기 왼쪽',{twist:-30}],
  breath:['숨쉬기',{breath:60}],slouch:['구부정',{flex:16}]};
const pp=document.getElementById('prePose');
Object.entries(PRE).forEach(([k,[n]])=>{const b=document.createElement('button');b.textContent=n;b.dataset.k=k;b.onclick=()=>applyPre(k);pp.appendChild(b);});
function applyPre(k){curPre=k;Object.assign(S,{twist:0,flex:0,side:0,breath:0},PRE[k][1]);
  breathing=(k==='breath');document.getElementById('ckBreath').checked=breathing;syncSliders();update();markBtns();}
document.getElementById('btnAudit').onclick=()=>runAudit();
document.getElementById('btnRand').onclick=()=>{document.getElementById('randOut').textContent='실행 중 (수십 초)…';setTimeout(()=>runRandom(500,2),30);};
const MODES={skin:'사실',xray:'X-ray',section:'단면'};
const mb=document.getElementById('modeBtns');
Object.entries(MODES).forEach(([k,n])=>{const b=document.createElement('button');b.textContent=n;b.dataset.k=k;b.onclick=()=>{setMode(k);markBtns();};mb.appendChild(b);});
const VIEWS={front:'앞',q34:'3/4',side:'옆',back:'뒤',top:'위',chest:'가슴',waist:'허리',lowback:'등 아래',pelvis:'골반',full:'전신'};
const vb=document.getElementById('viewBtns');
Object.entries(VIEWS).forEach(([k,n])=>{const b=document.createElement('button');b.textContent=n;b.dataset.k=k;b.onclick=()=>{setView(k);markBtns();};vb.appendChild(b);});
function markBtns(){
  pp.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k===curPre));
  mb.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k===mode));
  vb.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k===curView));}
const clipPlane=new THREE.Plane(V(-1,0,0),0);
function setMode(m){mode=m;const x=m==='xray',sec=m==='section';
  SKINMATS.forEach(mt=>{mt.transparent=x;mt.opacity=x?0.14:1;mt.depthWrite=!x;mt.needsUpdate=true;});
  M.skin.side=sec?THREE.DoubleSide:THREE.FrontSide;skinMeshes.forEach(s=>{s.castShadow=!x;});
  ALLMATS.forEach(mt=>{mt.clippingPlanes=sec?[clipPlane]:[];mt.clipShadows=true;mt.needsUpdate=true;});
  cgM.visible=cgM2.visible=(m!=='skin');RES.forEach(r=>r.visible=(m!=='skin')&&document.getElementById('ckRes').checked);
  document.getElementById('modeTxt').textContent='모드: '+MODES[m]+(m==='skin'?' — 속을 보려면 X-ray / 단면':m==='section'?' — x=0 에서 자름 (몸 왼쪽 절반)':' — 주황 상자 = 다른 모듈 자리, 빨강 = 몸통 무게중심');}
document.getElementById('ckSuit').addEventListener('change',e=>paintSkin(e.target.checked));
document.getElementById('ckRef').addEventListener('change',e=>{REFG.visible=REFC.visible=e.target.checked;});
document.getElementById('ckRes').addEventListener('change',()=>setMode(mode));
document.getElementById('ckBreath').addEventListener('change',e=>{breathing=e.target.checked;if(!breathing){S.breath=0;syncSliders();update();}});
document.getElementById('ckLabels').addEventListener('change',e=>{showLabels=e.target.checked;});
document.getElementById('ckTheme').addEventListener('change',e=>{document.documentElement.dataset.theme=e.target.checked?'dark':'light';applyTheme();});
// ================= views =================
function panelW(){return (!document.body.classList.contains('nopanel')&&innerWidth>720)?416:0;}
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);const pw=panelW();
  const ph=(!document.body.classList.contains('nopanel')&&w<=720)?Math.round(0.46*h):0;
  if(pw){camera.aspect=(w+pw)/h;camera.setViewOffset(w+pw,h,pw,0,w,h);}
  else if(ph){camera.aspect=w/(h+ph);camera.setViewOffset(w,h+ph,0,ph,w,h);}
  else{camera.clearViewOffset();camera.aspect=w/h;}
  camera.updateProjectionMatrix();}
addEventListener('resize',resize);
function setView(v){curView=v;resize();
  let tgt=V(0,250,0),dir=V(0,0.12,1),up=V(0,1,0),ext=900;
  if(v==='front'){dir=V(0.05,0.1,1);}else if(v==='q34'){dir=V(0.75,0.25,0.9);}else if(v==='side'){dir=V(1,0.08,0.02);}
  else if(v==='back'){dir=V(-0.05,0.12,-1);}else if(v==='top'){dir=V(0,1,0.001);up=V(0,0,-1);ext=560;}
  else if(v==='chest'){tgt=V(0,440,20);dir=V(0.45,0.18,1);ext=430;}else if(v==='waist'){tgt=V(0,190,0);dir=V(1,0.1,0.35);ext=480;}
  else if(v==='lowback'){tgt=V(0,180,-60);dir=V(0.1,0.15,-1);ext=320;}else if(v==='pelvis'){tgt=V(0,60,0);dir=V(0.35,0.35,1);ext=420;}
  else if(v==='full'){tgt=V(0,-20,0);dir=V(0.35,0.08,1);ext=1750;}
  const phv=(!document.body.classList.contains('nopanel')&&innerWidth<=720)?0.46*innerHeight:0;
  const t=Math.tan(camera.fov*D2R/2)*((innerHeight-phv)/innerHeight),visA=Math.max(0.4,(innerWidth-panelW())/(innerHeight-phv));
  const dist=Math.max(ext/2/t,ext/2/(t*visA))*1.05;
  camera.position.copy(tgt).addScaledVector(dir.normalize(),dist);camera.up.copy(up.normalize());
  controls.target.copy(tgt);camera.lookAt(tgt);controls.update();
  key.target.position.copy(tgt);key.position.copy(tgt).add(V(700,1000,900));}
// ================= labels =================
const lblDivs=labels.map(l=>{const d=document.createElement('div');d.className='lbl';d.textContent=l.txt;d.style.display='none';document.body.appendChild(d);return {l,d};});
function updateLabels(){lblDivs.forEach(({l,d})=>{if(!showLabels||!l.obj.visible||(mode==='skin')){d.style.display='none';return;}
  l.obj.updateMatrixWorld();const p=l.obj.localToWorld(l.p.clone()).project(camera);if(p.z>1){d.style.display='none';return;}
  d.style.display='block';d.style.left=((p.x+1)/2*innerWidth)+'px';d.style.top=((1-p.y)/2*innerHeight)+'px';});}
// ================= hash =================
let BOW=null;
function parseHash(){
  const h={};location.hash.replace(/^#/,'').split('&').forEach(kv=>{if(!kv)return;const [k,v]=kv.split('=');h[decodeURIComponent(k)]=decodeURIComponent(v||'');});
  if(h.full==='1')window.FULL=1;if(h.panel==='0')document.body.classList.add('nopanel');if(h.theme)document.documentElement.dataset.theme=h.theme;
  if(h.fold==='0')FOLD.on=false;if(h.dbg==='1')window.DBG=1;
  if(!BOW){setPose({flex:45});const c=runChecks();BOW=[c.strainMin,c.strainMax,c.bandMin,c.bandMax];window.BOWAT=[c.sminAt,c.smaxAt,c.fold];setPose({});}
  if(h.preset&&PRE[h.preset])applyPre(h.preset);
  SL.forEach(([k,,a,b])=>{if(h[k]!==undefined){S[k]=clamp(+h[k],a,b);curPre='';}});
  if(h.suit==='0')document.getElementById('ckSuit').checked=false;
  if(h.ref==='0'){document.getElementById('ckRef').checked=false;REFG.visible=REFC.visible=false;}
  if(h.res==='0')document.getElementById('ckRes').checked=false;
  paintSkin(document.getElementById('ckSuit').checked);
  if(h.labels==='1'){showLabels=true;document.getElementById('ckLabels').checked=true;}
  if(h.breathe==='1'){breathing=true;document.getElementById('ckBreath').checked=true;}
  syncSliders();setMode(MODES[h.mode]?h.mode:'skin');applyTheme();applyPose();setView(VIEWS[h.view]?h.view:'front');markBtns();
  runChecks();renderChecks();renderDims();updateTables();
  if(h.audit==='1')runAudit();
  if(h.corner==='1')runCorners();
  if(h.rand)runRandom(+h.rand||500,+(h.stride||2));
  if(h.dump==='1'){const c=CHK;const R={parts:PARTS.length,unreg:unregistered(),hit:c.hit,skinOut:c.skinOut,skinPts:c.skinPts,worstGap:c.worstGap,strain:[c.strainMin,c.strainMax,c.below06,c.tri,c.bandMin,c.bandMax,c.triFold],sAt:[c.sminAt,c.smaxAt],fold:c.fold,bow:BOW,bowAt:window.BOWAT,alt:altCheck(),col:(window.DBG?(()=>{setPose({flex:45});const pa=skinGeo.attributes.position.array;const o=[];for(let i=iA;i<=iB;i++){const k=i*NT+0;o.push([f1(rowY[i]),f1(pa[3*k+1]),f1(pa[3*k+2]),f1(pa[3*(k+1)]),f1(pa[3*(k+1)+2])]);}setPose({});return o;})():null),
    lin:{Lmin:LIN.Lmin,Lmax:LIN.Lmax,Fc:LIN.Fc,v:LIN.vmax,armMin:ANA.A.armMin,armMinS:ANA.A.armMinS,AFs:ANA.A.worstFs,BFs:ANA.B.worstFs,AFp:ANA.A.worstFp,BFp:ANA.B.worstFp,hold:ANA.B.holdMax,gf:ANA.B.gf,gfSk:ANA.B.gfSk,gs:ANA.B.gs},
    mass:MASS,dims:DIMS,ifv:IFV,heat:HEAT.sc.map(s=>({n:s.n,tot:s.tot,v:s.v,dp:s.dp,Tb:s.Tb,flow:s.flow,qSkin:s.qSkin})),stress:STRESS.all.map(r=>[r[0],Math.round(r[1]),r[2]]),xr:[STRESS.P0,STRESS.C0lim],
    audit:lastAudit?{tot:lastAudit.tot,n:lastAudit.n,iss:lastAudit.iss}:null,rand:lastRand,corner:window.lastCorner||null,acc:window.ACC_ROWS,harn:c.harnLen};
    const d=document.createElement('pre');d.id='dump';d.textContent='DUMPBEGIN'+JSON.stringify(R)+'DUMPEND';document.body.appendChild(d);}
}
window.addEventListener('hashchange',parseHash);
// ================= loop =================
const clock=new THREE.Clock();let lastB=0;
function loop(){requestAnimationFrame(loop);
  if(breathing){const t=clock.getElapsedTime();if(t-lastB>1/24){lastB=t;S.breath=Math.round(50-50*Math.cos(t*2*Math.PI/4.5));slEls.breath.inp.value=S.breath;slEls.breath.out.textContent=S.breath;applyPose();}}
  controls.update();renderer.render(scene,camera);updateLabels();}
resize();applyTheme();
parseHash();
loop();
</script>
</body>
</html>
