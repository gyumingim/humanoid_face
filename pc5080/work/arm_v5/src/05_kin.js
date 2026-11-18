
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
const ELB={comp:0,raw:0};const ELB_KO=20,ELB_KP=22; // mm, crease keep-out radius around the elbow axis (hub r12, pulley r16 + skin 3 — 가정)
// v5 pronation skin: the forearm skin is NOT bonded to the shell between d −31 and d ~50 (low-friction liner on the shell); it is bonded
// to the elbow boot at d −31 and to the rotating shell from d ~50. The twist is spread over that 84 mm zone: each vertex is rotated rigidly
// about the pronation axis by pron·t(x) (no linear blend of rotations → no radius collapse). Sections in the zone are round, so the twisted
// skin envelope is the same shape and the round shell under it never pokes out.
const TW={x0:-266,x1:-182};let TWD=null;
function twistPrep(){const L=LBSN.forearm;const n=L.rest.length/3;const Ei=elbowG.userData.restInv;const q=new Float32Array(n*3),wh=new Float32Array(n),we=new Float32Array(n),t=new Float32Array(n);const v=new THREE.Vector3();
  for(let i=0;i<n;i++){v.set(L.rest[i*3],L.rest[i*3+1],L.rest[i*3+2]).applyMatrix4(Ei);q[i*3]=v.x;q[i*3+1]=v.y;q[i*3+2]=v.z;const x=L.loc[i*3];
    wh[i]=x>=-24?sstep(-24,14,x):0;we[i]=x<-229?sstep(-275,-229,x):1;t[i]=sstep(TW.x0,TW.x1,x);}
  TWD={q,wh,we,t};}
function twistForearm(D){if(!TWD)twistPrep();const L=LBSN.forearm;const out=L.m.geometry.attributes.position.array,r=L.rest,q=TWD.q;
  const E=elbowG.matrixWorld.elements,H=D[fid(hand)],G=D[fid(rotG)];const th=S.pron*D2R;
  for(let i=0,k=0;k<r.length;i++,k+=3){const a=th*TWD.t[i],c=Math.cos(a),sn=Math.sin(a);const qx=q[k],qy=q[k+1],qz=q[k+2]+HE;const ly=qy*c-qz*sn,lz=qy*sn+qz*c-HE;
    let px=E[0]*qx+E[4]*ly+E[8]*lz+E[12],py=E[1]*qx+E[5]*ly+E[9]*lz+E[13],pz=E[2]*qx+E[6]*ly+E[10]*lz+E[14];
    const x=r[k],y=r[k+1],z=r[k+2];const we=TWD.we[i],wh=TWD.wh[i];
    if(we<1){px=we*px+(1-we)*(G[0]*x+G[4]*y+G[8]*z+G[12]);py=we*py+(1-we)*(G[1]*x+G[5]*y+G[9]*z+G[13]);pz=we*pz+(1-we)*(G[2]*x+G[6]*y+G[10]*z+G[14]);}
    if(wh>0){px=wh*(H[0]*x+H[4]*y+H[8]*z+H[12])+(1-wh)*px;py=wh*(H[1]*x+H[5]*y+H[9]*z+H[13])+(1-wh)*py;pz=wh*(H[2]*x+H[6]*y+H[10]*z+H[14])+(1-wh)*pz;}
    out[k]=px;out[k+1]=py;out[k+2]=pz;}}
// v5 wrist keep-out: near the wrist pins (fore x −16…4) the blended skin may not shrink below 97 % of the drawn rest section (it bulges instead)
const WKO={x0:-16,x1:4,k:0.97};
function wristKeepOut(){const inv=new THREE.Matrix4().copy(fore.matrixWorld).invert();const M4=fore.matrixWorld;const v=new THREE.Vector3();
  [['forearm',x=>x>-28&&x<16],['palm',x=>x<16]].forEach(([nm,zone])=>{const L=LBSN[nm];const a=L.m.geometry.attributes.position.array;
    for(let k=0;k<a.length;k+=3){if(!zone(L.loc[k]))continue;v.set(a[k],a[k+1],a[k+2]).applyMatrix4(inv);if(v.x<WKO.x0||v.x>WKO.x1)continue;const e=faEnv(v.x);
      const kk=Math.pow(Math.pow(Math.abs(v.z-e.zc)/e.a,FA_N)+Math.pow(Math.abs(v.y-e.yc)/e.b,FA_N),1/FA_N);if(!(kk<WKO.k)||kk<1e-6)continue;const f=WKO.k/kk;
      v.y=e.yc+(v.y-e.yc)*f;v.z=e.zc+(v.z-e.zc)*f;v.applyMatrix4(M4);a[k]=v.x;a[k+1]=v.y;a[k+2]=v.z;}});}
function deformSkin(){
  const D=FR.map(o=>new THREE.Matrix4().multiplyMatrices(o.matrixWorld,o.userData.restInv).elements);
  LBS.forEach(L=>{if(!L.m.visible)return;const pa=L.m.geometry.attributes.position;const out=pa.array,r=L.rest;
    for(let i=0,k=0;k<r.length;i++,k+=3){const A=D[L.fa[i]],B=D[L.fb[i]],w=L.w[i],x=r[k],y=r[k+1],z=r[k+2];
      const ax=A[0]*x+A[4]*y+A[8]*z+A[12],ay=A[1]*x+A[5]*y+A[9]*z+A[13],az=A[2]*x+A[6]*y+A[10]*z+A[14];
      if(w>=1){out[k]=ax;out[k+1]=ay;out[k+2]=az;continue;}
      const bx=B[0]*x+B[4]*y+B[8]*z+B[12],by=B[1]*x+B[5]*y+B[9]*z+B[13],bz=B[2]*x+B[6]*y+B[10]*z+B[14];
      out[k]=w*ax+(1-w)*bx;out[k+1]=w*ay+(1-w)*by;out[k+2]=w*az+(1-w)*bz;}
  });
  twistForearm(D);wristKeepOut();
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
    const Ei=new THREE.Matrix4().copy(elbowG.matrixWorld).invert().elements;
    const isAnt=(nm,L,a,k)=>nm==='upper'?L.loc[k+2]>0:(Ei[2]*a[k]+Ei[6]*a[k+1]+Ei[10]*a[k+2]+Ei[14])>-HE;
    [['forearm',-1,x=>x<-105&&x>-229],['upper',1,x=>x>175&&x<290]].forEach(([nm,side,inZone])=>{const L=LBSN[nm];const a=L.m.geometry.attributes.position.array;
      for(let k=0;k<a.length;k+=3){if(!inZone(L.loc[k]))continue;v.set(a[k]-E.x,a[k+1]-E.y,a[k+2]-E.z);if(v.dot(m)<0)continue;const d=v.dot(n);
        if(side<0&&d<0||side>0&&d>0){const t=Math.abs(d);if(side<0)ELB.comp=Math.max(ELB.comp,t);a[k]-=d*n.x;a[k+1]-=d*n.y;a[k+2]-=d*n.z;}}});
    // v4: crease keep-out — inner-elbow skin stays ≥ ELB_KO from the hinge axis (skin folds around the hub instead of cutting through it)
    [['forearm',x=>x<-150&&x>-275],['upper',x=>x>230&&x<335]].forEach(([nm,inZone])=>{const L=LBSN[nm];const a=L.m.geometry.attributes.position.array;
      for(let k=0;k<a.length;k+=3){if(!inZone(L.loc[k])||!isAnt(nm,L,a,k))continue; // anterior skin only (v5: forearm judged at the posed, twisted position)
        v.set(a[k]-E.x,a[k+1]-E.y,a[k+2]-E.z);const ay=v.dot(yax);if(Math.abs(ay)>34)continue;v.addScaledVector(yax,-ay);
        const vm=v.dot(m);if(vm<0)v.addScaledVector(m,-2*vm); // LBS-collapsed skin that passed behind the hinge is mirrored back to the crease side
        let rr=v.length();if(rr<1e-6){v.copy(m);rr=1;}if(rr<ELB_KO)v.multiplyScalar(ELB_KO/rr);
        a[k]=E.x+v.x+yax.x*ay;a[k+1]=E.y+v.y+yax.y*ay;a[k+2]=E.z+v.z+yax.z*ay;}
      // posterior (olecranon) side: stretched LBS skin kept ≥ ELB_KP from the hinge axis (covers hub r12, pulley r16 + skin)
      for(let k=0;k<a.length;k+=3){if(!inZone(L.loc[k])||isAnt(nm,L,a,k))continue;v.set(a[k]-E.x,a[k+1]-E.y,a[k+2]-E.z);const ay=v.dot(yax);if(Math.abs(ay)>34)continue;v.addScaledVector(yax,-ay);const rr=v.length();
        if(rr<ELB_KP&&rr>1e-6){v.multiplyScalar(ELB_KP/rr);a[k]=E.x+v.x+yax.x*ay;a[k+1]=E.y+v.y+yax.y*ay;a[k+2]=E.z+v.z+yax.z*ay;}}});
    ELB.E=E;ELB.m=m;ELB.n=n;ELB.yax=yax;}else ELB.E=null;
  LBS.forEach(L=>{if(!L.m.visible)return;L.m.geometry.attributes.position.needsUpdate=true;L.m.geometry.computeVertexNormals();L.m.geometry.computeBoundingSphere();});
}
