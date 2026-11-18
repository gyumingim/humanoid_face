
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
// v3: leg plan A (INTERFACES 메인 결정 2) with the leg builder's reserve (leg3d_progress "몸통 예약", 11-17 첫 판, R1~R5):
// hip flex actuator AK80-64 class inside the pelvis on the hip axis; the leg module brings its own support whose Ø80 flange top face is y 61 at (±54, 0).
// The torso main plate sits directly on those two flanges (underside y 61); the twist drive is stacked ON the plate.
const HIPX=85, LEGR={src:'leg3d_progress "몸통 예약" R1~R5 (11-17 첫 판, 다리 v3 설계값 — 다리 검사로 바뀔 수 있음)',fl:{x:54,y:61,r:40,bc:34,holes:[[77.4,13.5],[77.4,-13.5]]}};
const PL={y0:61,y1:77}; // main plate Al 16 mm
const TWA={r:40,y0:77,y1:119}; // twist actuator Ø80×42 (가정) on top of the plate
const XRY=125.5;               // crossed-roller centre (13 high: 119..132)
(function(){
  for(const s of[1,-1]){const sd=s>0?'우':'좌';const L='다리 모듈 예약 '+sd+' ';
    resCyl(L+'R1 굽힘 구동기 AK80-64급 r52 (틈 3 포함)',52,68,'P',V(s*39,0,0),'x',LEGR.src);
    resBox(L+'R2 뒤판',6,106,84,'P',V(s*5,8,0),LEGR.src);
    resBox(L+'R2 이음판',18,8,60,'P',V(s*11,57,0),LEGR.src);
    resCyl(L+'R2 다리 플랜지 Ø80',40,8,'P',V(s*LEGR.fl.x,57,0),'y',LEGR.src);
    resCyl(L+'R3 요크 회전 공간 r52',52,75,'P',V(s*107.5,0,0),'x',LEGR.src);PARTS[PARTS.length-1].noSkin=true; // skin margin reported separately (leg's job)
    const r4=resBox(L+'R4 허벅지 위 운동 공간 (|x|≥60, y<−10)',140,110,300,'P',V(s*130,-65,0),LEGR.src);PARTS[PARTS.length-1].noSkin=true;r4.visible=false;
    // torso-side bolt heads (M4 ×6 on Ø68 around (±54, 61, 0)) + wiring passages Ø14 ×2 at (±77.4, ±13.5)
    addM(new THREE.SphereGeometry(6,12,8),M.cg2,'P',V(HIPX*s,0,0));
  }
  // pelvis main plate: Al 16 mm on the leg flanges, follows the inner wall at y 69 (inset 22); holes Ø16 = leg wiring (matches leg Ø14 holes)
  const poly=[];for(let i=0;i<40;i++){const th=i/40*Math.PI*2;const p=wallPt(69,th,22);poly.push([p.x,p.z]);}
  const ph=[];LEGR.fl.holes.forEach(([x,z])=>{ph.push([x,z,8]);ph.push([-x,z,8]);});
  const pl=pPrism('골반 주판 Al 16t',poly,PL.y0,PL.y1,M.alu,'P',{},ph);for(const s of[1,-1])for(let i=0;i<6;i++){const a=i/6*Math.PI*2;addM(new THREE.CylinderGeometry(4,4,4,10),M.dark,null,V(s*(LEGR.fl.x+LEGR.fl.bc*Math.cos(a)),PL.y1+2-(PL.y0+PL.y1)/2,LEGR.fl.bc*Math.sin(a)),pl);} // torso-side M4 heads
  label('골반 주판 Al 16 mm: 밑면 y 61 이 다리 플랜지 Ø80 두 개 (±54, 0) 위에 볼트 (Ø68 ×6), 다리 배선 구멍 Ø16 ×4',pl);
  // twist actuator: frameless BLDC + cycloid 30:1 (가정 Ø80×42) on the plate, inside an Al tube that carries the crossed-roller outer ring
  const tw=pCyl('비틀기 구동기 (Ø80×42)',TWA.r,TWA.y1-TWA.y0,M.dark,'P',V(0,(TWA.y0+TWA.y1)/2,TWZ),'y');label('비틀기 구동기 BLDC+사이클로이드 30:1 (가정 Ø80×42), 주판 위',tw);
  pAnn('비틀기 하우징 Al 관 Ø96',42,48,TWA.y1-TWA.y0,M.alu,'P',V(0,(TWA.y0+TWA.y1)/2,TWZ),'y');
  const cr=pAnn('크로스롤러 바깥 링 (RB6013급 Ø90)',37.6,45,13,M.steel,'P',V(0,XRY,TWZ),'y');label('크로스롤러 RB6013 급 60×90×13 (치수 판매처 표기)',cr);
  // ilium wings (PLA shells, cosmetic) + sacrum plate + pubic tubes
  for(const s of[1,-1]){const sd=s>0?'우':'좌';
    const nu=22,nv=10,pos=[],idx=[];
    for(let i=0;i<=nu;i++){const u=i/nu;const th=s*lerp(0.72,2.45,u);const yc=lerp(92,88,u)+6*Math.sin(Math.PI*u);
      const crest=wallPt(yc-6,th,lerp(19,21,u));const rim=wallPt(lerp(57,60,u),th,lerp(24,28,u)); // v3: lower edge raised above the leg reserve R3 (r52)
      for(let j=0;j<=nv;j++){const v=j/nv;const p=rim.clone().lerp(crest,v);pos.push(p.x,p.y,p.z);}}
    for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+1,c=a+nv+1,d=c+1;idx.push(a,c,b,b,c,d);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
    const w=pShell('장골 외형 '+sd+' (PLA 장식)',g,M.bone,'P',1.5,{deco:true});if(s>0)label('장골 (PLA 외형, 피부 받침)',w);
    pTube('치골 가지 '+sd+' (PLA 장식)',[wallPt(36,s*0.55,13),wallPt(8,s*0.28,12),wallPt(-16,s*0.08,13)],5,M.bone,'P',{deco:true});
  }
  const sp=[];for(let i=0;i<=8;i++){const t=i/8;sp.push(V(0,lerp(-46,22,t),zs(lerp(-46,22,t))+lerp(-4,-6,t)));}
  pTube('천골·꼬리뼈 외형 (PLA 장식)',sp,9,M.bone,'P',{deco:true});
})();
// ================= twist block (T) + gimbal (R) =================
(function(){
  pAnn('크로스롤러 안 링',30,37.4,13,M.steel,'T',V(0,XRY,TWZ),'y');
  pCyl('비틀기 출력 허브',36,8,M.alu,'T',V(0,XRY+11,TWZ),'y');
  pRod('T 기둥 (Al 관 Ø28)',V(0,XRY+14,TWZ),V(0,148,-22),14,M.alu,'T');
  // lower fork: base + two arms carrying the ring's x pins (flex axis)
  pBox('아래 포크 바닥',74,8,30,M.alu,'T',V(0,152,-20));
  for(const s of[1,-1])pBox('아래 포크 팔 '+(s>0?'우':'좌'),8,50,26,M.alu,'T',V(32*s,181,-20));
  // front crossbar carrying the linear lower pivots
  // lower 2-axis pivots of the linears (v3 drawn): bar under the pivots, clevis ears ±25 around each pivot A, pin 1 along x; pin 2 (cross) moves with the linear
  pBox('리니어 아래 받침 앞 막대',160,16,16,M.alu,'T',V(0,130,52)); // in front of the drive packs, joins the outer ears
  for(const s of[1,-1]){const sd=s>0?'우':'좌';pBox('리니어 아래 받침 팔 '+sd,8,32,60,M.alu,'T',V(28*s,152,20));
    // pin-1 axis p = horizontal, ⟂ to the drive-pack offset (so the belt and gearbox swing clear of the stubs); stubs from the ears into the housing sides
    const p=LPIV[s>0?0:1],th=Math.atan2(-p.z,p.x),A=LIN.A[s>0?0:1];
    for(const e of[-1,1]){pBox('리니어 아래 클레비스 귀 '+sd+(e<0?' 안':' 밖'),6,(e>0?44:36),14,M.alu,'T',A.clone().addScaledVector(p,30*e).add(V(0,e>0?-12:-6,0)),{rot:[0,th,0]});
      pRod('리니어 아래 핀1 Ø10 '+sd+(e<0?' 안':' 밖'),A.clone().addScaledVector(p,13*e),A.clone().addScaledVector(p,33*e),5,M.steel,'T');}}
  // gimbal ring (frame R): torus R20 r5 in xz plane + 4 pins
  pTor('짐벌 링 (강, 단면 Ø12)',20,6,M.steel,'R',J.clone(),[Math.PI/2,0,0]);
  for(const s of[1,-1]){pCyl('굽힘 핀 Ø10 '+(s>0?'우':'좌'),5,14,M.steel,'R',J.clone().add(V(29*s,0,0)),'x');
    pCyl('옆굽힘 핀 Ø10 '+(s>0?'앞':'뒤'),5,14,M.steel,'R',J.clone().add(V(0,0,29*s)),'z');}
  label('요추 관절 1개 (2축 짐벌, 강 링 단면 Ø12, 핀 Ø10) — 구속 없음',FR.R,J.clone().add(V(40,0,0)));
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
vertebra('T',140,'L','L5');vertebra('T',156,'L','L4'); // v3: raised (crossed roller now at y 119..132)
vertebra('C',266,'L','L1');
const YT=k=>293+(12-k)*22.5; // T12 = 293 … T1 = 540.5
for(let k=12;k>=1;k--)vertebra('C',YT(k),'T','T'+k,true);
vertebra('C',562,'C','C7',true);
