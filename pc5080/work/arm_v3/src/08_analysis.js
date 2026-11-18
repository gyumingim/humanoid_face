
// ================= BOM masses (parts + printed volume + skin) =================
function primVol(pr){if(pr.t==='box')return 8*pr.hx*pr.hy*pr.hz;if(pr.t==='cyl')return Math.PI*((pr.r+pr.r2)/2)**2*pr.h;if(pr.t==='ring')return Math.PI*(pr.ro**2-pr.ri**2)*pr.h;if(pr.t==='cap')return Math.PI*((pr.r0+pr.r1)/2)**2*pr.len;return 0;}
function matKey(m){for(const k in M)if(M[k]===m.material)return k;return 'pla';}
function meshArea(g){const p=g.attributes.position,ix=g.index;let A=0;const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();const n=ix?ix.count:p.count;
  for(let i=0;i<n;i+=3){const i0=ix?ix.getX(i):i,i1=ix?ix.getX(i+1):i+1,i2=ix?ix.getX(i+2):i+2;a.fromBufferAttribute(p,i0);b.fromBufferAttribute(p,i1);c.fromBufferAttribute(p,i2);A+=b.sub(a).cross(c.sub(a)).length()/2;}return A;}
const MASSGRP={'몸통':'몸통','어깨굽힘':'어깨','어깨벌림':'어깨','어깨회전전':'어깨'};
function groupOfBody(b){if(MASSGRP[b])return MASSGRP[b];if(b==='위팔')return '위팔';if(b==='팔꿈치요크')return '위팔';if(b==='아래팔')return '아래팔';return '손';}
let BOMR=null;
function computeBOM(){ // kg per group, with item list; geometry at rest pose
  const g={},items=[];const add=(grp,n,m,src)=>{g[grp]=(g[grp]||0)+m;items.push({grp,n,m,src});};
  scene.updateMatrixWorld(true);
  mechMeshes.forEach(m=>{const b=bodyOf(m);const grp=groupOfBody(b);if(m.userData.mass){add(grp,m.name,m.userData.mass,'부품');return;}
    const pr=m.userData.prim;if(!pr||m.userData.role==='flex')return;const d=DENS[matKey(m)]||0;if(!d)return;const s=m.scale;add(grp,m.name,primVol(pr)*s.x*s.y*s.z*d/1e6,'부피×밀도');});
  add('아래팔','외골격 셸 PLA 2 mm',meshArea(faShell.geometry)*2*1.24/1e6,'면적×두께');
  [['forearm','아래팔'],['upper','위팔'],['palm','손'],['thumb','손']].concat(FINGERS.map(f=>['finger_'+f.key,'손'])).forEach(([n,grp])=>{const L=LBSN[n];add(grp,'실리콘 피부 '+n+' 3 mm',meshArea(L.m.geometry)*3*1.1/1e6*0.85,'면적×두께 (겹침 15% 뺌)');});
  add('아래팔','케이블·시스·전선 (가정)',0.06,'가정');add('위팔','전선 (가정)',0.04,'가정');add('손','케이블 끝·나사 (가정)',0.02,'가정');
  BOMR={g,items};return BOMR;}
// ================= tip force with the four-bar Jacobian =================
function tipJ(F,deg){const f=F.f;const tip=d=>{setFinger(F,d*D2R);F.root.updateMatrixWorld(true);return F.dip.localToWorld(V(f.L[2],-f.rS[2]*0.5,0));};
  const p=tip(deg-0.25),q=tip(deg+0.25);return p.distanceTo(q)/(0.5*D2R);}
function cableT(key,frac){ // delivered cable tension (N) at the finger for a fraction of servo stall
  if(key==='ring'||key==='little')return frac*SERVO_STD.stall/(RS_RL/1000)*SHEATH.eff/2;
  return frac*SERVO_STD.stall/((key==='tflex'?RS_T:RS_F)/1000)*SHEATH.eff;}
function tipForces(){const save=Object.assign({},S);const out=[];
  FINGERS.forEach(f=>{const F=FG[f.key];const row={n:f.name,T:cableT(f.key,0.5)};[0,30,60,90].forEach(d=>{const J=tipJ(F,d);row['f'+d]=cableT(f.key,0.5)*RF/J;row['c'+d]=cableT(f.key,0.3)*RF/J;row['J'+d]=J;});out.push(row);});
  {const J=d=>{const tip=x=>{setThumb(S.tA,S.tB,x);hand.updateMatrixWorld(true);return TH.ip.localToWorld(V(THUMB.L[1],-THUMB.rS[2]*0.5,0));};return tip(d-0.25).distanceTo(tip(d+0.25))/(0.5*D2R);};
   const row={n:'엄지',T:cableT('tflex',0.5)};[0,30,60].forEach(d=>{const j=J(d);row['f'+d]=cableT('tflex',0.5)*RF_T/j;row['c'+d]=cableT('tflex',0.3)*RF_T/j;row['J'+d]=j;});row.f90=NaN;out.push(row);}
  Object.assign(S,save);setJoints();scene.updateMatrixWorld(true);return out;}
// ================= cable / sheath table over the wrist + thumb CMC range =================
let CABR=null;
function cableStudy(){const save=Object.assign({},S);const rec={};SHE.forEach(o=>rec[o.name]={dL:0,minR:1e9,dT:0,o});
  const poses=[];for(const fl of[-55,-25,5,40,70])for(const dv of[-20,5,30])poses.push({wflex:fl,wdev:dv});
  for(const a of[0,40,80])for(const b of[-20,15,50])poses.push({tA:a,tB:b,tflex:30});
  poses.forEach(p=>{Object.assign(S,save,{wflex:0,wdev:0,tA:0,tB:0,tflex:0},p);setJoints();scene.updateMatrixWorld(true);
    SHE.forEach(o=>{solveSheath(o,120);const r=rec[o.name];r.dL=Math.max(r.dL,Math.abs(o.len-o.L0));r.minR=Math.min(r.minR,o.minR);r.dT=Math.max(r.dT,Math.abs(o.turn-o.turn0));});});
  Object.assign(S,save);setJoints();scene.updateMatrixWorld(true);SHE.forEach(o=>solveSheath(o,120));
  const rows=Object.values(rec).map(r=>{const o=r.o;const key=o.key;const T=key.startsWith('t')&&key!=='tflex'?0.5*SERVO_MI.stall/(RS_TA/1000)*SHEATH.eff:cableT(key,0.5);
    const Lc=o.L0+(key.startsWith('t')?150:190);const el=T*Lc/CABLE.EA+SHEATH.kComp*T*o.L0/100;const geo=SHEATH.c*r.dT;const rr=key.startsWith('t')&&key!=='tflex'?R_CMC:RF;
    return {n:o.name,L0:o.L0,dL:r.dL,minR:r.minR,dT:r.dT*R2D,geo,el,T,playGeo:2*geo/rr*R2D,play:(2*geo+el)/rr*R2D,sf:CABLE.brk/(T/SHEATH.eff)};});
  CABR=rows;return rows;}
// ================= wrist (carpi cables) =================
function wristStudy(){const save=Object.assign({},S);let minFl=1e9,minDv=1e9,sumMin=1e9,sumMax=-1e9,trav={wP:[1e9,-1e9],wQ:[1e9,-1e9]};
  const L=()=>{scene.updateMatrixWorld(true);return WCAB.map(carpiLen);};Object.assign(S,{wflex:0,wdev:0});setJoints();const L0=L();
  const eff=(d)=>[[0,1],[2,3]].reduce((acc,[i,j])=>acc+Math.max(0,-d[i],-d[j]),0);
  for(let fl=-55;fl<=70;fl+=5)for(let dv=-20;dv<=30;dv+=5){Object.assign(S,{wflex:fl,wdev:dv});setJoints();const a=L();
    Object.assign(S,{wflex:fl+0.5});setJoints();const b=L();Object.assign(S,{wflex:fl,wdev:dv+0.5});setJoints();const c=L();
    const dF=a.map((v,i)=>(b[i]-v)/(0.5*D2R)),dD=a.map((v,i)=>(c[i]-v)/(0.5*D2R));
    minFl=Math.min(minFl,eff(dF),eff(dF.map(x=>-x)));minDv=Math.min(minDv,eff(dD),eff(dD.map(x=>-x)));
    [[0,1,'wP'],[2,3,'wQ']].forEach(([i,j,k])=>{const s=(a[i]-L0[i])+(a[j]-L0[j]);sumMin=Math.min(sumMin,s);sumMax=Math.max(sumMax,s);const d=(a[i]-L0[i]);trav[k][0]=Math.min(trav[k][0],d);trav[k][1]=Math.max(trav[k][1],d);});}
  Object.assign(S,save);setJoints();scene.updateMatrixWorld(true);
  const T=0.5*SERVO_SM.stall/(RS_W/1000)*0.9;const travDeg=Math.max(trav.wP[1]-trav.wP[0],trav.wQ[1]-trav.wQ[0])/RS_W*R2D;
  return {minFl:minFl/2,minDv:minDv/2,sum:[sumMin,sumMax],T,capFl:T*minFl/1000,capDv:T*minDv/1000,travDeg,sf:CABLE.brk/(SERVO_SM.stall*0.5/(RS_W/1000))};}
// ================= torque model from BOM bodies =================
const G=9.81,ALPHA=5,PAY=V(75,-30,0);
function bodiesNow(){const b=BOMR||computeBOM();const g=b.g;return [{n:'손',m:g['손'],g:hand,p:V(45,-2,4)},{n:'아래팔',m:g['아래팔'],g:fore,p:V(-130,2,0)},{n:'위팔',m:g['위팔'],g:rotG,p:V(155,0,0)}];}
const JOINTS=[{k:'sflex',n:'어깨 굽힘',g:flexG,ax:V(0,0,1)},{k:'sabd',n:'어깨 벌림',g:abdG,ax:V(1,0,0)},{k:'srot',n:'어깨 회전',g:rotG,ax:V(1,0,0)},
  {k:'elbow',n:'팔꿈치',g:elbowG,ax:V(0,1,0)},{k:'pron',n:'아래팔 회전',g:pronG,ax:V(1,0,0)},{k:'wflex',n:'손목 굽힘',g:wristFlexG,ax:V(0,0,1)},{k:'wdev',n:'손목 옆굽힘',g:wristDevG,ax:V(0,1,0)}];
function isUnder(o,J){while(o){if(o===J)return true;o=o.parent;}return false;}
function gcTorque(){ // per-axis cam springs: c*sin(flex) about the flexion axis, c*sin(abd) about the abduction axis (가정: cam gives exact sine)
  const xa=V(1,0,0).transformDirection(flexG.matrixWorld);return V(0,0,GC.c*Math.sin(S.sflex*D2R)).addScaledVector(xa,GC.c*Math.sin(S.sabd*D2R));}
function jointLoads(withSpring,withLoad){const bodies=bodiesNow();if(withLoad)bodies.push({n:'물체',m:1.0,g:hand,p:PAY});scene.updateMatrixWorld(true);
  const tS=withSpring?gcTorque():V(0,0,0);
  return JOINTS.map(j=>{const pv=j.g.getWorldPosition(V(0,0,0));const a=j.ax.clone().applyQuaternion(j.g.getWorldQuaternion(new THREE.Quaternion()));let tau=new THREE.Vector3(),I=0;
    bodies.forEach(b=>{if(!isUnder(b.g,j.g))return;const r=b.g.localToWorld(b.p.clone()).sub(pv).multiplyScalar(0.001);tau.add(new THREE.Vector3().crossVectors(r,V(0,-b.m*G,0)));const rp=r.clone().sub(a.clone().multiplyScalar(r.dot(a)));I+=b.m*rp.lengthSq();});
    if(/^s/.test(j.k))tau.add(tS);return {j,t:Math.abs(tau.dot(a)),I};});}
function initGC(){const save=Object.assign({},S);Object.assign(S,ZERO,{sflex:90});setJoints();scene.updateMatrixWorld(true);GC.c=0;
  GC.c=GC.frac*jointLoads(false,false)[0].t;const t1=jointLoads(true,false)[0].t;GC.c=-GC.c;const t2=jointLoads(true,false)[0].t;if(t1<t2)GC.c=-GC.c;Object.assign(S,save);setJoints();scene.updateMatrixWorld(true);}
function worstLoads(){const save=Object.assign({},S);const out={};
  const pose=(p)=>{Object.assign(S,ZERO,p);setJoints();scene.updateMatrixWorld(true);return jointLoads(false,true);};
  const h=pose({sflex:90});h.forEach(r=>out[r.j.k]=[r.t,r.I]);out.sabd=out.sflex.slice();
  const e=pose({sflex:0,elbow:90});['elbow','pron','srot'].forEach(k=>{const r=e.find(x=>x.j.k===k);if(r.t>out[k][0])out[k]=[r.t,r.I];});
  const w=pose({sflex:90,pron:90});['wflex','wdev','pron'].forEach(k=>{const r=w.find(x=>x.j.k===k);if(r.t>out[k][0])out[k]=[r.t,Math.max(r.I,out[k][1])];});
  out.srot=out.elbow.slice();out.pron=[out.pron[0]+0.3,out.pron[1]];Object.assign(S,save);setJoints();scene.updateMatrixWorld(true);return out;}
function gcStudy(){const save=Object.assign({},S);const res={};[0,90].forEach(el=>{let mxTg=0;const rows=[];
    for(let f=-30;f<=160;f+=10)for(let a=0;a<=150;a+=15){Object.assign(S,ZERO,{sflex:f,sabd:a,elbow:el});setJoints();scene.updateMatrixWorld(true);
      const g0=jointLoads(false,false),g1=jointLoads(true,false);rows.push([g0[0].t,g0[1].t,g1[0].t,g1[1].t]);mxTg=Math.max(mxTg,g0[0].t,g0[1].t);}
    let worst=0;rows.forEach(r=>{worst=Math.max(worst,r[2]/mxTg,r[3]/mxTg);});res['e'+el]={max:mxTg,resid:worst};});
  Object.assign(S,save);setJoints();scene.updateMatrixWorld(true);return res;}
// ================= appearance numbers from the drawn skin =================
function superPerim(a,b,n){let P=0,px=null,py=null;for(let i=0;i<=120;i++){const t=i/120*Math.PI*2,c=Math.cos(t),s=Math.sin(t);const x=a*Math.sign(c)*Math.pow(Math.abs(c),2/n),y=b*Math.sign(s)*Math.pow(Math.abs(s),2/n);if(px!==null)P+=Math.hypot(x-px,y-py);px=x;py=y;}return P;}
function shapeStudy(){const pr=[];for(let x=-FA_LEN;x<=0;x+=2){const e=faEnv(x);pr.push({d:x+FA_LEN,c:superPerim(e.a,e.b,FA_N),a:e.a,b:e.b});}
  let mx=pr[0];pr.forEach(p=>{if(p.c>mx.c)mx=p;});let mono=true;pr.forEach((p,i)=>{if(p.d>mx.d&&i&&p.c>pr[i-1].c+0.05)mono=false;});
  let step=0,stepAt=0;const all=[];for(let x=-270;x<=30;x+=1){const e=faEnv(x);all.push([x,e.a,e.b]);}for(let i=5;i<all.length;i++){const d=Math.max(Math.abs(all[i][1]-all[i-5][1]),Math.abs(all[i][2]-all[i-5][2]));if(all[i][0]>-FA_LEN&&all[i][0]<20&&d>step){step=d;stepAt=all[i][0];}}
  let ua=0,uaAt=0;for(let x=190;x<=320;x+=1){const e0=envAt(UA_KEYS,x-5),e1=envAt(UA_KEYS,x);const d=Math.max(Math.abs(e1.a-e0.a),Math.abs(e1.b-e0.b));if(d>ua&&x<=UA_LEN+8){ua=d;uaAt=x;}}
  return {maxC:mx.c,maxAt:mx.d/FA_LEN,wristC:pr[pr.length-1].c,mono,step,stepAt,uaStep:ua,uaAt,pr};}
