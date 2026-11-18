
// ================= joints / frames =================
// P = pelvis (fixed). T = twist block (Ry about vertical axis through (0,*,−30)). R = gimbal ring (Rx about J). C = chest (Rz about J in ring frame).
const TWZ=-30, P0=V(0,100,TWZ), J=V(0,192,-20);
const S={twist:0,flex:0,side:0,breath:0};
const SL=[['twist','비틀기 (오른쪽+)',-35,35],['flex','굽힘 (앞+)',-20,50],['side','옆굽힘 (오른쪽+)',-25,25],['breath','숨 (%)',0,100]];
function rotAbout(p,R){return new THREE.Matrix4().makeTranslation(p.x,p.y,p.z).multiply(R).multiply(new THREE.Matrix4().makeTranslation(-p.x,-p.y,-p.z));}
const Rx=a=>new THREE.Matrix4().makeRotationX(a*D2R), Ry=a=>new THREE.Matrix4().makeRotationY(a*D2R), Rz=a=>new THREE.Matrix4().makeRotationZ(a*D2R);
function sideLim(flex){return 25-0.4*Math.max(0,-flex)-0.8*Math.max(0,flex-25);} // workspace limit (가정, 한계일 뿐 연동 아님): 젖히거나 깊이 숙이면 옆굽힘 한계 감소
function twLim(flex){return 35-0.6*Math.max(0,flex-30);} // 깊이 숙이면 비틀기 한계 감소 (가정, 나사 끝 경로 때문)
function limitPose(s){s.flex=clamp(s.flex,-20,50);const L=sideLim(s.flex);s.side=clamp(s.side,-L,L);const T=twLim(s.flex);s.twist=clamp(s.twist,-T,T);}
function poseOf(s){return {tw:s.twist,f:s.flex,s:s.side};}
function frameMats(P){
  const T=rotAbout(P0,Ry(P.tw));
  const R=T.clone().multiply(rotAbout(J,Rx(P.f)));
  const C=R.clone().multiply(rotAbout(J,Rz(-P.s)));
  return {P:new THREE.Matrix4(),T,R,C};
}
// ================= reserved envelopes of other modules (registered: nothing of the torso may enter) =================
const RES=[];
function resBox(name,w,h,d,fr,pos,info){const m=pBox(name,w,h,d,M.res,fr,pos,{res:true,info});RES.push(m);
  const e=new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry),M.resEdge);m.add(e);return m;}
function resCyl(name,r,h,fr,pos,axis,info){const m=pCyl(name,r,h,M.res,fr,pos,axis,{res:true,info});RES.push(m);return m;}
// ================= pelvis (P) =================
const HIPX=85, YAW={r:45,y0:28,y1:78,z:0};
(function(){
  for(const s of[1,-1]){const sd=s>0?'우':'좌';
    // hip yaw actuator envelope (leg module) — 가정 Ø90×50, axis vertical above the hip centre
    resCyl('고관절 회전 구동기 자리 '+sd+' (다리 모듈, 가정 Ø90×50)',YAW.r,YAW.y1-YAW.y0,'P',V(HIPX*s,(YAW.y0+YAW.y1)/2,YAW.z),'y','leg3d 값 없음 → 가정');
    // leg interface flange Ø80 (yaw output side, bolt circle Ø68, 6×M4) — face y 20..26
    const lf=pCyl('다리 플랜지 '+sd+' Ø80',40,6,M.alu,'P',V(HIPX*s,23,0),'y');
    for(let i=0;i<6;i++){const a=i/6*Math.PI*2;addM(new THREE.CylinderGeometry(2.6,2.6,7,10),M.dark,null,V(34*Math.cos(a),0,34*Math.sin(a)),lf);}
    addM(new THREE.CylinderGeometry(10,10,6.4,20),M.dark,null,V(0,0,0),lf);
    if(s>0)label('다리 연결 Ø80 플랜지 (고관절 회전 출력면, y 20~26)',lf);
    // leg3d v2 request (INTERFACES '다리 v2 변경·요청'): shown + checked separately (alt), not yet adopted
    const a1=pBox('다리 v2 제안: 벌림 RS04 공간 '+sd,120,120,56,M.res,'P',V(HIPX*s,0,-96),{res:true,alt:true});RES.push(a1);a1.add(new THREE.LineSegments(new THREE.EdgesGeometry(a1.geometry),M.resEdge));
    const a2=pCyl('다리 v2 제안: 굽힘 RS04 회전 공간 '+sd,60,56,M.res,'P',V(s*(HIPX+42),0,0),'x',{res:true,alt:true});RES.push(a2);
    const a3=pCyl('다리 v2 제안: 플랜지 Ø80 '+sd,40,6,M.res,'P',V(HIPX*s,69,-84),'y',{res:true,alt:true});RES.push(a3);
    addM(new THREE.SphereGeometry(6,12,8),M.cg2,'P',V(HIPX*s,0,0));
  }
  // twist actuator: frameless BLDC + cycloid 30:1 (가정 Ø80×50) between the two hip yaw envelopes, axis (0,*,−30)
  const tw=pCyl('비틀기 구동기 (Ø80×50)',40,50,M.dark,'P',V(0,53,TWZ),'y');label('비틀기 구동기 BLDC+사이클로이드 30:1 (가정 Ø80×50), 고관절 회전 자리 사이',tw);
  // pelvis main plate: Al 14 mm, follows inner wall at y 87 (inset 22) → reaches past the hip flanges (x ±135)
  const poly=[];for(let i=0;i<40;i++){const th=i/40*Math.PI*2;const p=wallPt(87,th,22);poly.push([p.x,p.z]);}
  const pl=pPrism('골반 주판 Al 14t',poly,80,94,M.alu,'P');label('골반 주판 Al 14 mm (구동기 3개가 매달림, 끝 x ±'+f0(Math.max(...poly.map(q=>q[0])))+')',pl);
  // crossed roller bearing RB6013 class 60×90×13 (outer ring P, inner ring T)
  const cr=pAnn('크로스롤러 바깥 링 (RB6013급 Ø90)',37.6,45,13,M.steel,'P',V(0,101.5,TWZ),'y');label('크로스롤러 RB6013 급 60×90×13 (치수 판매처 표기)',cr);
  // ilium wings (PLA shells, cosmetic) + sacrum plate + pubic tubes
  for(const s of[1,-1]){const sd=s>0?'우':'좌';
    const nu=22,nv=10,pos=[],idx=[];
    for(let i=0;i<=nu;i++){const u=i/nu;const th=s*lerp(0.72,2.45,u);const yc=lerp(92,88,u)+6*Math.sin(Math.PI*u);
      const crest=wallPt(yc-6,th,lerp(19,21,u));const rim=wallPt(lerp(40,46,u),th,lerp(24,28,u));
      for(let j=0;j<=nv;j++){const v=j/nv;const p=rim.clone().lerp(crest,v);pos.push(p.x,p.y,p.z);}}
    for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+1,c=a+nv+1,d=c+1;idx.push(a,c,b,b,c,d);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
    const w=pShell('장골 외형 '+sd+' (PLA 장식)',g,M.bone,'P',1.5,{deco:true});if(s>0)label('장골 (PLA 외형, 피부 받침)',w);
    pTube('치골 가지 '+sd+' (PLA 장식)',[wallPt(36,s*0.55,20),wallPt(8,s*0.28,18),wallPt(-16,s*0.08,18)],6,M.bone,'P',{deco:true});
  }
  const sp=[];for(let i=0;i<=8;i++){const t=i/8;sp.push(V(0,lerp(-46,22,t),zs(lerp(-46,22,t))+lerp(-4,-6,t)));}
  pTube('천골·꼬리뼈 외형 (PLA 장식)',sp,9,M.bone,'P',{deco:true});
})();
// ================= twist block (T) + gimbal (R) =================
(function(){
  pAnn('크로스롤러 안 링',30,37.4,13,M.steel,'T',V(0,101.5,TWZ),'y');
  pCyl('비틀기 출력 허브',36,8,M.alu,'T',V(0,112.5,TWZ),'y');
  pRod('T 기둥 (Al 관 Ø28)',V(0,117,TWZ),V(0,147,-22),14,M.alu,'T');
  // lower fork: base + two arms carrying the ring's x pins (flex axis)
  pBox('아래 포크 바닥',70,8,30,M.alu,'T',V(0,152,-20));
  for(const s of[1,-1])pBox('아래 포크 팔 '+(s>0?'우':'좌'),8,50,26,M.alu,'T',V(30*s,181,-20));
  // front crossbar carrying the linear lower pivots
  pBox('리니어 아래 받침 앞 막대',80,24,20,M.alu,'T',V(0,160,35));
  for(const s of[1,-1])pBox('리니어 아래 받침 팔 '+(s>0?'우':'좌'),6,22,40,M.alu,'T',V(28*s,157,10));
  // gimbal ring (frame R): torus R20 r5 in xz plane + 4 pins
  pTor('짐벌 링 (강, 단면 Ø10)',20,5,M.steel,'R',J.clone(),[Math.PI/2,0,0]);
  for(const s of[1,-1]){pCyl('굽힘 핀 Ø10 '+(s>0?'우':'좌'),5,14,M.steel,'R',J.clone().add(V(27*s,0,0)),'x');
    pCyl('옆굽힘 핀 Ø10 '+(s>0?'앞':'뒤'),5,14,M.steel,'R',J.clone().add(V(0,0,27*s)),'z');}
  label('요추 관절 1개 (2축 짐벌, 강 링 단면 Ø10, 핀 Ø10) — 구속 없음',FR.R,J.clone().add(V(40,0,0)));
})();
// posterior lumbar covers (spinous + transverse processes only, PLA, cosmetic). vertebral-body spot is the mechanism
function vertebra(fr,y,kind,name,bodyOn){
  const g=new THREE.Group();g.position.set(0,y,zs(y));g.rotation.x=Math.atan(zsd(y));FR[fr].add(g);
  const r=kind==='L'?18:kind==='T'?lerp(15,12,(y-293)/250):10.5, h=kind==='L'?24:kind==='T'?16:12;
  if(bodyOn)pCyl(name+' 몸통',r,h,M.bone,fr,V(0,0,0),'y',{deco:true,vert:true},g);
  const spL=kind==='L'?15:kind==='T'?(y>500?12:17):14, spAng=kind==='L'?0.15:kind==='T'?0.65:0.35, spW=kind==='L'?9:6, spH=kind==='L'?14:8;
  const ro=kind==='L'?17:r;
  pBox(name+' 가시돌기',spW,spH,spL,M.bone,fr,V(0,-Math.sin(spAng)*spL/2,-ro-4-Math.cos(spAng)*spL/2),{deco:true,vert:true,rot:[-spAng,0,0]},g);
  if(kind!=='L'){const tw=kind==='T'?46:40;pBox(name+' 가로돌기',tw,6,8,M.bone,fr,V(0,2,-ro-2),{deco:true,vert:true},g);}
  return g;
}
vertebra('T',124,'L','L5');vertebra('T',152,'L','L4');
vertebra('C',266,'L','L1');
const YT=k=>293+(12-k)*22.5; // T12 = 293 … T1 = 540.5
for(let k=12;k>=1;k--)vertebra('C',YT(k),'T','T'+k,true);
vertebra('C',562,'C','C7',true);
