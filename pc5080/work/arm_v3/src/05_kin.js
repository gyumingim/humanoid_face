
// ================= kinematics =================
function placeBar(m,p,q,z){const d=Math.hypot(q[0]-p[0],q[1]-p[1]);m.scale.x=d+2;m.position.set((p[0]+q[0])/2,(p[1]+q[1])/2,z);m.rotation.z=Math.atan2(q[1]-p[1],q[0]-p[0]);}
const BARZC=(BARZ[0]+BARZ[1])/2;
function setFinger(F,thMcp){
  const f=F.f;
  const r1=fbSolve(f.L[0],f.fb1.a,f.fb1.b,F.c1,thMcp,-1);
  const r2=r1?fbSolve(f.L[1],f.fb2.a,f.fb2.b,F.c2,r1.t,-1):null;
  F.ok=!!(r1&&r2);if(!F.ok)return;
  const th2=r1.t,th3=r2.t;
  F.mcp.rotation.z=-thMcp;F.pip.rotation.z=-th2;F.dip.rotation.z=-th3;F.th=[thMcp,th2,th3];
  placeBar(F.bar1,f.fb1.a,r1.B,BARZC);
  const A2=[f.L[0]+f.fb2.a[0],f.fb2.a[1]];const dipP=[f.L[0]+f.L[1]*Math.cos(th2),-f.L[1]*Math.sin(th2)];
  const ang=-(th2+th3),bx=f.fb2.b[0],by=f.fb2.b[1];
  placeBar(F.bar2,A2,[dipP[0]+bx*Math.cos(ang)-by*Math.sin(ang),dipP[1]+bx*Math.sin(ang)+by*Math.cos(ang)],-BARZC);
}
function setThumb(tA,tB,flex){
  const ax=TH.ax;TH.root.quaternion.setFromAxisAngle(ax.A,tA*D2R);TH.stB.quaternion.setFromAxisAngle(ax.B,tB*D2R);
  const th=flex*D2R;const r=fbSolve(THUMB.L[0],THUMB.fb.a,THUMB.fb.b,TH.c,th,-1);TH.ok=!!r;if(!r)return;
  TH.mcpG.rotation.z=-th;TH.ip.rotation.z=-r.t;TH.th=[th,r.t];
  const A=[THUMB.Lmc+THUMB.fb.a[0],THUMB.fb.a[1]];const ox=THUMB.Lmc+THUMB.L[0]*Math.cos(th),oy=-THUMB.L[0]*Math.sin(th);const ang=-(th+r.t),b=THUMB.fb.b;
  placeBar(TH.bar,A,[ox+b[0]*Math.cos(ang)-b[1]*Math.sin(ang),oy+b[0]*Math.sin(ang)+b[1]*Math.cos(ang)],BARZC);
}
function setJoints(){
  flexG.rotation.z=S.sflex*D2R;abdG.rotation.x=S.sabd*D2R;rotG.rotation.x=S.srot*D2R;
  elbowG.rotation.y=-S.elbow*D2R;pronG.rotation.x=S.pron*D2R;
  wristDevG.rotation.y=-S.wdev*D2R;wristFlexG.rotation.z=-S.wflex*D2R;
  FG.index&&setFinger(FG.index,S.index*D2R);setFinger(FG.middle,S.middle*D2R);
  // ring + little share one servo through a differential: S.ring / S.little are the two outputs (sum fixed by the servo, split by contact)
  setFinger(FG.ring,S.ring*D2R);setFinger(FG.little,S.little*D2R);
  setThumb(S.tA,S.tB,S.tflex);
}
// ================= rest capture & skin deformation =================
const ZERO={index:0,middle:0,ring:0,little:0,tA:0,tB:0,tflex:0,wflex:0,wdev:0,pron:0,sflex:0,sabd:0,srot:0,elbow:0};
function captureRest(){
  const save=Object.assign({},S);Object.assign(S,ZERO);
  explodeList.forEach(([o,b])=>o.position.copy(b));setJoints();scene.updateMatrixWorld(true);
  FR.forEach(o=>{o.userData.restInv=new THREE.Matrix4().copy(o.matrixWorld).invert();});
  LBS.forEach(L=>{if(!L.loc)return;const M4=FR[L.frame].matrixWorld;const r=new Float32Array(L.loc.length);const v=new THREE.Vector3();
    for(let i=0;i<r.length;i+=3){v.set(L.loc[i],L.loc[i+1],L.loc[i+2]).applyMatrix4(M4);r[i]=v.x;r[i+1]=v.y;r[i+2]=v.z;}L.rest=r;});
  buildWebs();FR.forEach(o=>{if(!o.userData.restInv)o.userData.restInv=new THREE.Matrix4().copy(o.matrixWorld).invert();});
  Object.assign(S,save);
}
// joint keep-out: skin near a finger joint stays at least Rj from the joint axis (knuckle bulges instead of collapsing onto the pins)
const JOINT_KO=[];FINGERS.forEach(f=>{const F=FG[f.key];[[F.mcp,f.rS[0]*1.0,0],[F.pip,f.rS[1]*0.97,f.L[0]],[F.dip,f.rS[2]*0.95,f.L[0]+f.L[1]]].forEach(([g,R,x0])=>JOINT_KO.push({L:'finger_'+f.key,g,R,x0,span:8}));});
const ELB={comp:0,raw:0};
function deformSkin(){
  const D=FR.map(o=>new THREE.Matrix4().multiplyMatrices(o.matrixWorld,o.userData.restInv).elements);
  LBS.forEach(L=>{if(!L.m.visible)return;const pa=L.m.geometry.attributes.position;const out=pa.array,r=L.rest;
    for(let i=0,k=0;k<r.length;i++,k+=3){const A=D[L.fa[i]],B=D[L.fb[i]],w=L.w[i],x=r[k],y=r[k+1],z=r[k+2];
      const ax=A[0]*x+A[4]*y+A[8]*z+A[12],ay=A[1]*x+A[5]*y+A[9]*z+A[13],az=A[2]*x+A[6]*y+A[10]*z+A[14];
      if(w>=1){out[k]=ax;out[k+1]=ay;out[k+2]=az;continue;}
      const bx=B[0]*x+B[4]*y+B[8]*z+B[12],by=B[1]*x+B[5]*y+B[9]*z+B[13],bz=B[2]*x+B[6]*y+B[10]*z+B[14];
      out[k]=w*ax+(1-w)*bx;out[k+1]=w*ay+(1-w)*by;out[k+2]=w*az+(1-w)*bz;}
  });
  // finger joint keep-out
  const v=new THREE.Vector3(),c=new THREE.Vector3(),zax=new THREE.Vector3();
  JOINT_KO.forEach(J=>{const L=LBSN[J.L];const a=L.m.geometry.attributes.position.array;J.g.getWorldPosition(c);zax.set(0,0,1).transformDirection(J.g.matrixWorld);
    for(let k=0;k<a.length;k+=3){const lx=L.loc[k];if(Math.abs(lx-J.x0)>J.span)continue;v.set(a[k]-c.x,a[k+1]-c.y,a[k+2]-c.z);const az=v.dot(zax);v.addScaledVector(zax,-az);
      const rr=v.length();const Rj=J.R*Math.sqrt(Math.max(0,1-sq(az/(J.R*1.05))));if(rr<Rj&&rr>1e-6){v.multiplyScalar(Rj/rr-1);a[k]+=v.x;a[k+1]+=v.y;a[k+2]+=v.z;}}});
  // elbow: soft-tissue contact — forearm and upper-arm skin in the inner angle are flattened onto the bisector plane (compression depth reported)
  ELB.comp=0;ELB.raw=0;
  if(S.elbow>20&&mode!=='exploded'){const E=rotG.localToWorld(V(UA_LEN,0,HE));const ua=rotG.localToWorld(V(-1,0,0)).sub(rotG.localToWorld(V(0,0,0)));
    const fa=elbowG.localToWorld(V(1,0,0)).sub(elbowG.localToWorld(V(0,0,0)));const m=ua.clone().add(fa).normalize();const yax=rotG.localToWorld(V(0,1,0)).sub(rotG.localToWorld(V(0,0,0)));
    const n=new THREE.Vector3().crossVectors(yax,m).normalize();if(n.dot(fa)<0)n.negate();
    [['forearm',-1,x=>x<-105&&x>-229],['upper',1,x=>x>175&&x<290]].forEach(([nm,side,inZone])=>{const L=LBSN[nm];const a=L.m.geometry.attributes.position.array;
      for(let k=0;k<a.length;k+=3){if(!inZone(L.loc[k]))continue;v.set(a[k]-E.x,a[k+1]-E.y,a[k+2]-E.z);if(v.dot(m)<0)continue;const d=v.dot(n);
        if(side<0&&d<0||side>0&&d>0){const t=Math.abs(d);if(side<0)ELB.comp=Math.max(ELB.comp,t);a[k]-=d*n.x;a[k+1]-=d*n.y;a[k+2]-=d*n.z;}}});}
  LBS.forEach(L=>{if(!L.m.visible)return;L.m.geometry.attributes.position.needsUpdate=true;L.m.geometry.computeVertexNormals();L.m.geometry.computeBoundingSphere();});
}
// ================= sheaths: constant-length rods solved by position-based relaxation =================
// each sheath: stop A (forearm plate, fixed tangent) → through the wrist frame window → stop B (palm plate / thumb stage), length L0 fixed.
const SHE=[];
function sheathDef(name,key,colZ,rowY,endBody,endP,endT){const m=new THREE.Mesh(new THREE.BufferGeometry(),M.sheath);m.frustumCulled=false;dyn.add(m);sheathMeshes.push(m);
  const o={name,key,a:{p:V(-14,rowY,colZ),t:V(1,0,0)},b:{body:endBody,p:endP,t:endT},m,nodes:null,L0:0,N:30};SHE.push(o);return o;}
// stop plate columns (fore frame): 3 rows (y −4.6 finger flexors... see LAYOUT) inside the frame window
const LAYOUT=[ // key, s, row y, column z (forearm stop)
 ['little',-1,-4.6,-12.6],['little',1,-4.6,-8.4],['ring',-1,-4.6,-4.2],['ring',1,-4.6,0.0],
 ['tflex',-1,0,-8.4],['tflex',1,0,-4.2],['tB',-1,0,8.4],['tB',1,0,12.6],
 ['middle',-1,4.6,-8.4],['middle',1,4.6,-4.2],['index',-1,4.6,0.0],['index',1,4.6,4.2],['tA',-1,4.6,8.4],['tA',1,4.6,12.6]];
const PALMZ={index:12.3,middle:4.1,ring:-4.1,little:-12.3};
function thumbStop(key,s){ // returns [body, local point, local tangent] for thumb sheath ends
  const ax=TH.ax;
  if(key==='tflex')return [TH.mc,V(13,s*3.2,0),V(1,0,0)];
  const C=V(...THUMB.C);const u=C.clone().sub(V(0,-2,6)).normalize();const w=perpTo(u,V(0,1,0));
  if(key==='tB')return [TH.root,u.clone().multiplyScalar(-15).addScaledVector(w,s*3),u.clone()];
  return [hand,C.clone().addScaledVector(u,-21).addScaledVector(w,s*3).add(V(0,2,0)),u.clone()];
}
function perpTo(a,hint){const p=new THREE.Vector3().crossVectors(a,hint);if(p.lengthSq()<1e-6)p.crossVectors(a,V(1,0,0));return p.normalize();}
function buildSheaths(){
  SHE.forEach(o=>{dyn.remove(o.m);sheathMeshes.splice(sheathMeshes.indexOf(o.m),1);});SHE.length=0;
  LAYOUT.forEach(([k,s,y,z])=>{let body,p,t;
    if(PALMZ[k]!==undefined){body=hand;p=V(41,s*3.2,PALMZ[k]);t=V(1,0,0);}else[body,p,t]=thumbStop(k,s);
    sheathDef((ACTN[k]||k)+(s<0?' 굴곡':' 신전'),k,z,y,body,p,t).s=s;});
}
const ACTN={index:'검지',middle:'중지',ring:'약지',little:'소지',tflex:'엄지 MCP',tA:'엄지 CMC A',tB:'엄지 CMC B'};
function endWorld(o){const A={p:fore.localToWorld(o.a.p.clone()),t:o.a.t.clone().transformDirection(fore.matrixWorld)};
  const B={p:o.b.body.localToWorld(o.b.p.clone()),t:o.b.t.clone().transformDirection(o.b.body.matrixWorld)};return [A,B];}
function hermite(A,B,N,h){const P=[];const ta=A.t.clone().multiplyScalar(h),tb=B.t.clone().multiplyScalar(h);
  for(let i=0;i<=N;i++){const s=i/N,s2=s*s,s3=s2*s;P.push(A.p.clone().multiplyScalar(2*s3-3*s2+1).addScaledVector(ta,s3-2*s2+s).addScaledVector(B.p,-2*s3+3*s2).addScaledVector(tb,s3-s2));}return P;}
const polyLen=P=>{let L=0;for(let i=1;i<P.length;i++)L+=P[i].distanceTo(P[i-1]);return L;};
const _q=new THREE.Vector3();
// constant-length sheath: cubic Bézier with the stop tangents; handle length h solved so the drawn length equals L0 (bisection).
function bez(A,B,h1,h2,N){const P=[];const p1=A.p.clone().addScaledVector(A.t,h1),p2=B.p.clone().addScaledVector(B.t,-h2);
  for(let i=0;i<=N;i++){const t=i/N,u=1-t;P.push(A.p.clone().multiplyScalar(u*u*u).addScaledVector(p1,3*u*u*t).addScaledVector(p2,3*u*t*t).addScaledVector(B.p,t*t*t));}return P;}
function solveSheath(o){
  const [A,B]=endWorld(o);const N=o.N;const D=A.p.distanceTo(B.p);let lo=0.02*D,hi=3*D;const f=h=>polyLen(bez(A,B,h,h,48));
  let h;if(f(lo)>o.L0)h=lo;else if(f(hi)<o.L0)h=hi;else{for(let i=0;i<30;i++){const m=(lo+hi)/2;if(f(m)<o.L0)lo=m;else hi=m;}h=(lo+hi)/2;}
  o.nodes=bez(A,B,h,h,N);const Q=bez(A,B,h,h,96);o.len=polyLen(Q);o.h=h;
  let minR=1e9,turn=0;for(let i=1;i<Q.length-1;i++){const a=_q.subVectors(Q[i],Q[i-1]).clone(),b=new THREE.Vector3().subVectors(Q[i+1],Q[i]);const th=a.angleTo(b);turn+=th;if(th>1e-5)minR=Math.min(minR,(a.length()+b.length())/2/th);}
  o.minR=minR;o.turn=turn;return o;
}
function initSheathLengths(){ // L0 = rest-pose Hermite length + 2 % slack (gentle bow at rest); same L0 kept for every pose
  const save=Object.assign({},S);Object.assign(S,ZERO);setJoints();scene.updateMatrixWorld(true);
  const dmax={};const PS=[];for(const fl of[-55,0,70])for(const dv of[-20,0,30])PS.push({wflex:fl,wdev:dv});for(const a of[0,80])for(const b of[-20,50])PS.push({tA:a,tB:b,tflex:30});
  PS.forEach(p=>{Object.assign(S,ZERO,p);setJoints();scene.updateMatrixWorld(true);SHE.forEach(o=>{const [A,B]=endWorld(o);dmax[o.name]=Math.max(dmax[o.name]||0,A.p.distanceTo(B.p));});});
  Object.assign(S,ZERO);setJoints();scene.updateMatrixWorld(true);
  SHE.forEach(o=>{const [A,B]=endWorld(o);const D=A.p.distanceTo(B.p);o.L0=Math.max(polyLen(bez(A,B,D/3,D/3,96)),1.04*dmax[o.name]);o.nodes=null;solveSheath(o);o.turn0=o.turn;});
  Object.assign(S,save);
}
