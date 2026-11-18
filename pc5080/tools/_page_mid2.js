// ---------------- skin model data ----------------
const folV=A('folV'),folI=A('folI'),folW=A('folW'),folDeep=A('folDeep');
const TG=J.targets.map((k,i)=>({k,idx:A(`t${i}_i`),d:A(`t${i}_d`)}));const TGby={};TG.forEach(t=>TGby[t.k]=t);
const lashR=J.lashRoot?A('lashRoot'):null, lashV=J.lashRoot?A('lashV'):null;
const U=new Float32Array(SK*3), T=new Float32Array(SK*3);
// scan target ghost (semi-transparent)
const ghostPos=new Float32Array(SK*3);const ghostGeo=new THREE.BufferGeometry();ghostGeo.setAttribute('position',new THREE.BufferAttribute(ghostPos,3));
ghostGeo.setIndex(triSkin);const ghost=new THREE.Mesh(ghostGeo,new THREE.MeshBasicMaterial({color:0x3fa9ff,wireframe:true,transparent:true,opacity:0.18,depthWrite:false}));ghost.frustumCulled=false;ghost.visible=false;scene.add(ghost);
// ---------------- apply: servo angles -> cable pulls -> plate poses (slot paths) -> elastic skin ----------------
const gaze={L:{y:0,p:0},R:{y:0,p:0}};let phiL=0,phiR=0;
const nrmR0=new Float32Array(NB*3);
let keyCoef={};
function branchState(a){   // returns {sign, s, x} for the active branch of a plate/lid servo
  const th=a.v*a.deg*D2R, sg=th>0?1:(th<0?-1:0); if(!sg)return null; const B=a.B[sg]; if(!B||!B.c||!B.c.ok)return null;
  const x=(a.srv&&a.srv.r||a.horn)*Math.abs(th); const c=B.c;
  const s=c.kind==='lid'?Math.min(1,x/Math.max(0.01,c.need)):interp1(x,c.xs,SG);
  return {sg,s,x,b:B.b,c};}
function apply(){
  PL.forEach(p=>{p.TT={R:I3,t:[0,0,0]};});CAB.forEach(c=>{c.x=0;c.s=0;});keyCoef={};
  ACT.forEach(a=>{const th=a.v*a.deg*D2R;a.th=th;
    if(a.hornPivot&&a.kind!=='jaw'){const hf=hornFrame(a,th);a.hornPivot.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(hf.u,new V3().crossVectors(a.ez,hf.u),a.ez));}
    if(a.kind==='jaw'||a.kind==='gaze'||!a.plate)return;
    const st=branchState(a);if(!st)return;st.c.x=st.x;st.c.s=st.s;
    const p=plateBy(J.plates[a.pi].k);let Tb;
    if(p.lid){const c0=eyeC[p.k.slice(-1)];const R_=axAng(st.b.hinge_ax,st.s*st.b.theta*D2R);const pr=m3v(R_,[c0.x,c0.y,c0.z]);Tb={R:R_,t:[c0.x-pr[0],c0.y-pr[1],c0.z-pr[2]]};}
    else Tb=interpPose(st.b.poses,st.s);
    p.TT={R:m3mul(Tb.R,p.TT.R),t:(v=>[v[0]+Tb.t[0],v[1]+Tb.t[1],v[2]+Tb.t[2]])(m3v(Tb.R,p.TT.t))};
    st.b.keys.forEach(k=>{(keyCoef[k]=keyCoef[k]||[]).push(st.s);});});
  // jaw: one servo, T-bar, two rods
  if(AJ&&AJ.srv&&JR.L){const th=JR.L.dir*Math.max(0,AJ.v)*AJ.deg*D2R;AJ.th=th;phiL=jawPhi('L',th)||0;phiR=jawPhi('R',th)||0;
    const hf=hornFrame(AJ,th);AJ.hornPivot.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(hf.u,new V3().crossVectors(AJ.ez,hf.u),AJ.ez));}
  phiNow=Math.min(J.jaw.jaw_max,Math.max(0,(phiL+phiR)/2));
  const JT=jawRT(phiNow);
  PL.forEach(p=>{if(p.frame==='mand')p.TT={R:m3mul(JT.R,p.TT.R),t:(v=>[v[0]+JT.t[0],v[1]+JT.t[1],v[2]+JT.t[2]])(m3v(JT.R,p.TT.t))};});
  // gaze (drum: pull = r*theta)
  ['L','R'].forEach(s=>{gaze[s].y=0;gaze[s].p=0;});
  ['gazeX','gazeY'].forEach(id=>{const a=actBy(id);if(!a||!a.srv)return;const x=(a.srv.r||a.horn)*a.th;const d=Math.asin(Math.max(-1,Math.min(1,x/(RE+2.5))));['L','R'].forEach(s=>{if(id==='gazeX')gaze[s].y=d;else gaze[s].p=d;});});
  // skin: sum of plate / jaw response fields
  U.fill(0);
  const GT=PL.map(p=>p.TT).concat([JT]);
  for(let g=0;g<NGF;g++){const Tg=GT[g];const R_=Tg.R,t_=Tg.t;const a00=R_[0]-1,a11=R_[4]-1,a22=R_[8]-1;
    if(Math.abs(a00)+Math.abs(a11)+Math.abs(a22)+Math.abs(R_[1])+Math.abs(R_[2])+Math.abs(R_[5])+Math.abs(t_[0])+Math.abs(t_[1])+Math.abs(t_[2])<1e-7)continue;
    const o0=(g*4)*SK,o1=o0+SK,o2=o1+SK,o3=o2+SK;
    for(let i=0;i<SK;i++){const f0=skinF[o0+i],fx=skinF[o1+i],fy=skinF[o2+i],fz=skinF[o3+i];if(f0===0&&fx===0&&fy===0&&fz===0)continue;
      U[3*i]+=t_[0]*f0+a00*fx+R_[1]*fy+R_[2]*fz;U[3*i+1]+=t_[1]*f0+R_[3]*fx+a11*fy+R_[5]*fz;U[3*i+2]+=t_[2]*f0+R_[6]*fx+R_[7]*fy+a22*fz;}}
  P.set(base);
  for(let i=0;i<SK*3;i++)P[i]+=U[i];
  // jaw-rigid parts (lower teeth/gums) and followers (mouth/eye sockets, caruncles)
  const jr=[0,0,0];for(const i of jawList){if(i<SK)continue;const w=wJ[i];if(w<=0)continue;const q=xf(JT,base[3*i],base[3*i+1],base[3*i+2]);P[3*i]+=w*(q[0]-base[3*i]);P[3*i+1]+=w*(q[1]-base[3*i+1]);P[3*i+2]+=w*(q[2]-base[3*i+2]);}
  for(let k=0;k<folV.length;k++){const v=folV[k];let ux=0,uy=0,uz=0;for(let q=0;q<4;q++){const s=folI[4*k+q],w=folW[4*k+q];ux+=w*U[3*s];uy+=w*U[3*s+1];uz+=w*U[3*s+2];}
    const dp=folDeep[k];if(dp>0){const q=xf(JT,base[3*v],base[3*v+1],base[3*v+2]);const w=wJ[v];ux=ux*(1-dp)+dp*w*(q[0]-base[3*v]);uy=uy*(1-dp)+dp*w*(q[1]-base[3*v+1]);uz=uz*(1-dp)+dp*w*(q[2]-base[3*v+2]);}
    P[3*v]=base[3*v]+ux;P[3*v+1]=base[3*v+1]+uy;P[3*v+2]=base[3*v+2]+uz;}
  if(lashV)for(let k=0;k<lashV.length;k++){const v=lashV[k],s=lashR[k];P[3*v]=base[3*v]+U[3*s];P[3*v+1]=base[3*v+1]+U[3*s+1];P[3*v+2]=base[3*v+2]+U[3*s+2];}
  setJawGroup(phiNow);
  // scan target (only shown / compared, never applied to the skin)
  T.fill(0);for(const k in keyCoef){const t=TGby[k];if(!t)continue;const c=Math.min(1,keyCoef[k].reduce((s,v)=>s+v,0)/keyCoef[k].length);for(let q=0;q<t.idx.length;q++){const i=t.idx[q];T[3*i]+=c*t.d[3*q];T[3*i+1]+=c*t.d[3*q+1];T[3*i+2]+=c*t.d[3*q+2];}}
  if(phiNow>0){const t=TGby.jawOpen,c=Math.min(1,phiNow/ANGC);for(let q=0;q<t.idx.length;q++){const i=t.idx[q];T[3*i]+=c*t.d[3*q];T[3*i+1]+=c*t.d[3*q+1];T[3*i+2]+=c*t.d[3*q+2];}}
  if(ghost.visible){for(let i=0;i<SK*3;i++)ghostPos[i]=base[i]+T[i];ghostGeo.attributes.position.needsUpdate=true;}
  // eyes
  ['L','R'].forEach(s=>{const C=eyeC[s];const qe=new THREE.Quaternion().setFromEuler(new THREE.Euler(gaze[s].p,gaze[s].y,0,'YXZ'));gaze[s].q=qe;
    const r=R['sclera'+s];for(let i=r[0];i<r[1];i++){tq3.set(base[3*i]-C.x,base[3*i+1]-C.y,base[3*i+2]-C.z).applyQuaternion(qe);P[3*i]=C.x+tq3.x;P[3*i+1]=C.y+tq3.y;P[3*i+2]=C.z+tq3.z;}
    eyeObj[s].g.quaternion.copy(qe).multiply(eyeObj[s].q0);});
  for(let j=0;j<NR;j++){const i=vmap[j]*3;posR[3*j]=P[i];posR[3*j+1]=P[i+1];posR[3*j+2]=P[i+2];}
  computeNormals();geo.attributes.position.needsUpdate=true;geo.attributes.normal.needsUpdate=true;
  if(furs[0].mesh.visible)updFur();
  // plates, pins: exact rigid poses
  PL.forEach(pl=>{const n=pl.vs.length;for(let j=0;j<n;j++){const q=xf(pl.TT,pl.ro[3*j],pl.ro[3*j+1],pl.ro[3*j+2]);pl.pos[3*j]=q[0];pl.pos[3*j+1]=q[1];pl.pos[3*j+2]=q[2];}
    pl.g.attributes.position.needsUpdate=true;pl.g.computeVertexNormals();pl.pins.forEach(pp=>{const q=xf(pl.TT,...pp.p0);pp.m.position.set(q[0],q[1],q[2]);});});
  // wires: drum tangent point -> sheath start, sheath end -> hook on the plate
  CAB.forEach(c=>{if(!c.wire)return;const H=v3a(c.tip0);const S=v3a(c.S);let Aw;
    if(c.kind==='gaze'){Aw=v3a(c.A).sub(eyeC[c.eye]).applyQuaternion(gaze[c.eye].q).add(eyeC[c.eye]);}
    else{const p=plateBy(c.plate);Aw=v3a(xf(p.TT,...c.A));}
    let E=v3a(c.E);if(c.frame==='mand')E=rotV(E,phiNow);c.Aw=Aw;c.Ew=E;
    const ps=c.wire.geometry.attributes.position;ps.setXYZ(0,H.x,H.y,H.z);ps.setXYZ(1,S.x,S.y,S.z);ps.setXYZ(2,E.x,E.y,E.z);ps.setXYZ(3,Aw.x,Aw.y,Aw.z);
    if(c.frame==='mand'){const F=v3a(c.F),G=rotV(v3a(c.G),phiNow);ps.setXYZ(4,F.x,F.y,F.z);ps.setXYZ(5,G.x,G.y,G.z);}
    ps.needsUpdate=true;});
  ['L','R'].forEach(s=>{if(!JR[s])return;const Ht=jawTip(s,AJ.th||0);const Q=rotV(JR[s].Q,phiNow);const ps=JR[s].line.geometry.attributes.position;ps.setXYZ(0,Ht.x,Ht.y,Ht.z);ps.setXYZ(1,Q.x,Q.y,Q.z);ps.needsUpdate=true;});
}
const tq3=new V3();
const baseN=new Float32Array(NB*3);
function computeNormals(){baseN.fill(0);
  for(let t=0;t<idx.length;t+=3){const a=vmap[idx[t]]*3,b=vmap[idx[t+1]]*3,c=vmap[idx[t+2]]*3;
    const ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2];const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
    baseN[a]+=nx;baseN[a+1]+=ny;baseN[a+2]+=nz;baseN[b]+=nx;baseN[b+1]+=ny;baseN[b+2]+=nz;baseN[c]+=nx;baseN[c+1]+=ny;baseN[c+2]+=nz;}
  for(let i=0;i<NB;i++){const l=Math.hypot(baseN[3*i],baseN[3*i+1],baseN[3*i+2])||1;nrmR0[3*i]=baseN[3*i]/l;nrmR0[3*i+1]=baseN[3*i+1]/l;nrmR0[3*i+2]=baseN[3*i+2]/l;}
  for(let j=0;j<NR;j++){const i=vmap[j]*3;nrmR[3*j]=nrmR0[i];nrmR[3*j+1]=nrmR0[i+1];nrmR[3*j+2]=nrmR0[i+2];}}
