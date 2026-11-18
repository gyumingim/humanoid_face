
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
  add('아래팔','줄·전선 (가정)',0.03,'가정');add('아래팔','XC330 받침·M2 나사 ×7 (출력 4 g + 나사 1.5 g, 가정)',7*0.0055,'가정');add('아래팔','N20·나사봉 받침, 셸 체결 나사 (가정)',0.015,'가정');add('아래팔','5 V 강압기 8 A 1개 (가정)',0.012,'가정');add('아래팔','미끄럼 천 (비틀림 구간, 가정)',0.006,'가정');add('위팔','전선 (가정)',0.04,'가정');add('손','케이블 끝·나사 (가정)',0.02,'가정');
  BOMR={g,items};return BOMR;}
// ================= tip force with the four-bar Jacobian (pad point) =================
const XC_USE=0.5, XC_CONT=0.25;
function padJ(F,deg){const f=F.f;const pt=d=>{setFinger(F,d*D2R);F.root.updateMatrixWorld(true);return F.dip.localToWorld(V(f.L[2]*0.72,-f.rS[2]*0.85,0));};
  return pt(deg-0.25).distanceTo(pt(deg+0.25))/(0.5*D2R);}
function sprT(deg,r){return (RSPR.F0+RSPR.k*(r+0.3)*deg*D2R)*(r+0.3);} // return-spring torque at the MCP, N·mm
function effOf(key){const fc=FC.find(c=>c.k===(key==='ring'||key==='little'?'ringlittle':key));const t=fingerFull(fc);const tt=t.find(x=>x.branch===key)||t[0];return pathEff(tt.guides);}
function tipForces(){const save=Object.assign({},S);const out=[];const T0=XC_USE*XC.stall5/(R_SPC/1000),Tc=XC_CONT*XC.stall5/(R_SPC/1000),k6=XC.stall/XC.stall5; // v5: 5 V (권장) 정지토크, 줄 중심 반경
  const effAt=(p)=>{Object.assign(S,save,ZERO,p);setJoints();scene.updateMatrixWorld(true);updateCables(false);const e={};['index','middle','ring','little','tflex'].forEach(k=>e[k]=effOf(k));return e;};
  const e0=effAt({}),e70=effAt({wflex:70});
  Object.assign(S,save,ZERO);setJoints();scene.updateMatrixWorld(true);
  FINGERS.forEach(f=>{const F=FG[f.key];const share=(f.key==='ring'||f.key==='little')?0.5:1;const row={n:f.name,T:T0*e0[f.key].e*share,eff:e0[f.key].e,eff70:e70[f.key].e};
    [0,30,60,90].forEach(d=>{const J=padJ(F,d);const rp=RPUL(f.key);row['f'+d]=(T0*e0[f.key].e*share*rp-sprT(d,rp))/J;row['c'+d]=(Tc*e0[f.key].e*share*rp-sprT(d,rp))/J;row['w'+d]=(T0*e70[f.key].e*share*rp-sprT(d,rp))/J;row['J'+d]=J;});{const rp=RPUL(f.key);row.f6=(T0*k6*e0[f.key].e*share*rp-sprT(0,rp))/row.J0;row.rp=rp;row.share=share;}out.push(row);});
  {const J=d=>{const tip=x=>{setThumb(S.tA,S.tB,x);hand.updateMatrixWorld(true);return TH.ip.localToWorld(V(THUMB.L[1]*0.7,-THUMB.rS[2]*0.85,0));};return tip(d-0.25).distanceTo(tip(d+0.25))/(0.5*D2R);};
   const row={n:'엄지',T:T0*e0.tflex.e,eff:e0.tflex.e,eff70:e70.tflex.e};[0,30,60].forEach(d=>{const j=J(d);row['f'+d]=(T0*e0.tflex.e*RF_T-sprT(d,RF_T))/j;row['c'+d]=(Tc*e0.tflex.e*RF_T-sprT(d,RF_T))/j;row['w'+d]=(T0*e70.tflex.e*RF_T-sprT(d,RF_T))/j;row['J'+d]=j;});row.f6=(T0*k6*e0.tflex.e*RF_T-sprT(0,RF_T))/row.J0;row.rp=RF_T;row.share=1;row.f90=NaN;row.w90=NaN;out.push(row);}
  Object.assign(S,save);setJoints();scene.updateMatrixWorld(true);updateCables(false);
  const spoolDeg=95*(RF+0.5)/R_SPC;out.fist={spoolDeg,t:spoolDeg/(XC.rpm*6),t5:spoolDeg/(81*6),tRL:2*spoolDeg/(81*6)};return out;}
// ================= wrist cable study: finger cables through the axes intersection =================
let CABR=null;
function gridW(n){const a=[];for(let i=0;i<n;i++)a.push(lerp(-55,70,i/(n-1)));const b=[];for(let i=0;i<n;i++)b.push(lerp(-20,30,i/(n-1)));return [a,b];}
function cableStudy(full){const save=Object.assign({},S);const [A5,B5]=gridW(5),[A11,B11]=gridW(11);const rows={};FC.forEach(fc=>rows[fc.k]={dL:0,tab:[],res:0,fit:true,bendMax:0});
  const pose=(fl,dv)=>{Object.assign(S,save,{wflex:fl,wdev:dv});setJoints();scene.updateMatrixWorld(true);};
  A5.forEach((fl,i)=>B5.forEach((dv,j)=>{pose(fl,dv);FC.forEach(fc=>{const r=filletLen(foreWrist(fc));const d=r.L-FL0[fc.k];const R=rows[fc.k];(R.tab[i]=R.tab[i]||[])[j]=d;R.dL=Math.max(R.dL,Math.abs(d));
    r.bends.forEach(b=>{if(b.t==='wrist'){if(!b.fit)R.fit=false;R.bendMax=Math.max(R.bendMax,b.al*R2D);}});});}));
  const bil=(tab,fl,dv)=>{const u=(fl+55)/125*4,v=(dv+20)/50*4;const i=Math.min(3,Math.floor(u)),j=Math.min(3,Math.floor(v));const s=u-i,t=v-j;return (1-s)*(1-t)*tab[i][j]+s*(1-t)*tab[i+1][j]+(1-s)*t*tab[i][j+1]+s*t*tab[i+1][j+1];};
  A11.forEach(fl=>B11.forEach(dv=>{pose(fl,dv);FC.forEach(fc=>{const d=filletLen(foreWrist(fc)).L-FL0[fc.k];const R=rows[fc.k];R.res=Math.max(R.res,Math.abs(d-bil(R.tab,fl,dv)));});}));
  let clear=99,clearN='',hit=0,hitN=[],out=0,outN={};
  if(full!==false)A5.forEach(fl=>B5.forEach(dv=>{pose(fl,dv);updateCables(false);deformSkin();const c=cableCheck();if(c.clear<clear){clear=c.clear;clearN=c.clearN+' @'+fl.toFixed(0)+'/'+dv.toFixed(0);}hit+=c.hit;c.hitN.forEach(n=>{if(!hitN.includes(n))hitN.push(n);});out+=c.out;Object.assign(outN,c.outN);}));
  // thumb cables vs CMC motion (coupling, compensated in software)
  const th={};const L0t={};Object.assign(S,save,ZERO);setJoints();scene.updateMatrixWorld(true);
  const tl=k=>{const t=thumbTail(k);const P=[[W2(hand,12,0,0),'free']].concat(t.pre,[[t.w.T,'free']]);return filletLen(P).L+t.w.len-t.w.T.distanceTo(P[P.length-2][0])+P[P.length-2][0].distanceTo(t.w.T)-0;};
  ['tflex','tA','tB'].forEach(k=>{L0t[k]=tl(k);th[k]=[1e9,-1e9];});
  for(const a of[0,40,80])for(const b of[-20,15,50]){Object.assign(S,save,ZERO,{tA:a,tB:b});setJoints();scene.updateMatrixWorld(true);['tflex','tA','tB'].forEach(k=>{let d=tl(k)-L0t[k];if(k==='tA')d+=a*D2R*(R_CMC+0.3);if(k==='tB')d+=b*D2R*(R_CMC+0.3);th[k][0]=Math.min(th[k][0],d);th[k][1]=Math.max(th[k][1],d);});}
  Object.assign(S,save);setJoints();scene.updateMatrixWorld(true);updateCables(false);
  const R=k=>k==='tA'||k==='tB'?R_CMC:RF;
  CABR={rows:FC.map(fc=>{const r=rows[fc.k];return {n:FCN[fc.k],dL:r.dL,res:r.res,drift:r.res/R(fc.k)*R2D,raw:r.dL/R(fc.k)*R2D,fit:r.fit,bend:r.bendMax};}),clear,clearN,hit,hitN,out,outN,th};return CABR;}
// ================= wrist drive (lead-screw carriages + wheels) =================
const FCAR=()=>SCREW.use*2*Math.PI*N20.stall*SCREW.eff/(SCREW.lead/1000); // N at the carriage (60 % of stall)
function wristStudy(){const save=Object.assign({},S);const Fc=FCAR();const effB=FRIC.roller*Math.exp(-FRIC.mu*1.2); // idler + crossing eyelet (가정)
  let minArmF=1e9,minArmD=1e9,cap={fp:1e9,fn:1e9,dp:1e9,dn:1e9},xc=[1e9,-1e9],slack=[1e9,-1e9];
  const Lw=()=>{scene.updateMatrixWorld(true);return WC.map(c=>wristSide(c).len);};
  for(let fl=-55;fl<=70;fl+=5)for(let dv=-20;dv<=30;dv+=5){Object.assign(S,{wflex:fl,wdev:dv});setJoints();const a=Lw();solveCarriages();['P','Q'].forEach(k=>{xc[0]=Math.min(xc[0],WST[k].xc);xc[1]=Math.max(xc[1],WST[k].xc);slack[0]=Math.min(slack[0],WST[k].slack);slack[1]=Math.max(slack[1],WST[k].slack);});
    Object.assign(S,{wflex:fl+0.5});setJoints();const b=Lw();Object.assign(S,{wflex:fl,wdev:dv+0.5});setJoints();const c=Lw();
    const dF=a.map((v,i)=>(b[i]-v)/(0.5*D2R)),dD=a.map((v,i)=>(c[i]-v)/(0.5*D2R));
    WC.forEach((w,i)=>{minArmF=Math.min(minArmF,Math.abs(dF[i]));minArmD=Math.min(minArmD,Math.abs(dD[i]));});
    const capOf=(d,sg)=>['P','Q'].reduce((acc,k)=>{let best=0;WC.forEach((w,i)=>{if(w.w!==k)return;const f=(w.r==='A'?Fc:Fc*effB);best=Math.max(best,-sg*d[i]*f);});return acc+best;},0)/1000;
    cap.fp=Math.min(cap.fp,capOf(dF,1));cap.fn=Math.min(cap.fn,capOf(dF,-1));cap.dp=Math.min(cap.dp,capOf(dD,1));cap.dn=Math.min(cap.dn,capOf(dD,-1));}
  const v=N20.rpm/60*SCREW.lead; // mm/s, no load
  Object.assign(S,{wflex:-55,wdev:0});setJoints();scene.updateMatrixWorld(true);solveCarriages();const x1=WST.P.xc;Object.assign(S,{wflex:70});setJoints();scene.updateMatrixWorld(true);solveCarriages();const x2=WST.P.xc;
  Object.assign(S,save);setJoints();scene.updateMatrixWorld(true);updateCables(false);
  return {Fc,minArmF,minArmD,cap,capFl:Math.min(cap.fp,cap.fn),capDv:Math.min(cap.dp,cap.dn),xc,slack,v,tFull:Math.abs(x2-x1)/v,sf:CABLE_W.brk/Fc};}
// ================= torque model from BOM bodies =================
const G=9.81,ALPHA=5,PAY=V(75,-30,0);
function bodiesNow(){const b=BOMR||computeBOM();const g=b.g;return [{n:'손',m:g['손'],g:hand,p:V(45,-2,4)},{n:'아래팔',m:g['아래팔'],g:fore,p:V(-130,2,0)},{n:'위팔',m:g['위팔'],g:rotG,p:V(155,0,0)}];}
const JOINTS=[{k:'sflex',n:'어깨 굽힘',g:flexG,ax:V(0,0,1)},{k:'sabd',n:'어깨 벌림',g:abdG,ax:V(1,0,0)},{k:'srot',n:'어깨 회전',g:rotG,ax:V(1,0,0)},
  {k:'elbow',n:'팔꿈치',g:elbowG,ax:V(0,1,0)},{k:'pron',n:'아래팔 회전',g:pronG,ax:V(1,0,0)},{k:'wflex',n:'손목 굽힘',g:wristFlexG,ax:V(0,0,1)},{k:'wdev',n:'손목 옆굽힘',g:wristDevG,ax:V(0,1,0)}];
function isUnder(o,J){while(o){if(o===J)return true;o=o.parent;}return false;}
function jointLoads(_unused,withLoad){const bodies=bodiesNow();if(withLoad)bodies.push({n:'물체',m:1.0,g:hand,p:PAY});scene.updateMatrixWorld(true);
  return JOINTS.map(j=>{const pv=j.g.getWorldPosition(V(0,0,0));const a=j.ax.clone().applyQuaternion(j.g.getWorldQuaternion(new THREE.Quaternion()));let tau=new THREE.Vector3(),I=0;
    bodies.forEach(b=>{if(!isUnder(b.g,j.g))return;const r=b.g.localToWorld(b.p.clone()).sub(pv).multiplyScalar(0.001);tau.add(new THREE.Vector3().crossVectors(r,V(0,-b.m*G,0)));const rp=r.clone().sub(a.clone().multiplyScalar(r.dot(a)));I+=b.m*rp.lengthSq();});
    return {j,t:Math.abs(tau.dot(a)),I};});}
function worstLoads(){const save=Object.assign({},S);const out={};
  const pose=(p)=>{Object.assign(S,ZERO,p);setJoints();scene.updateMatrixWorld(true);return jointLoads(false,true);};
  const h=pose({sflex:90});h.forEach(r=>out[r.j.k]=[r.t,r.I]);out.sabd=out.sflex.slice();
  const e=pose({sflex:0,elbow:90});['elbow','pron','srot'].forEach(k=>{const r=e.find(x=>x.j.k===k);if(r.t>out[k][0])out[k]=[r.t,r.I];});
  const w=pose({sflex:90,pron:90});['wflex','wdev','pron'].forEach(k=>{const r=w.find(x=>x.j.k===k);if(r.t>out[k][0])out[k]=[r.t,Math.max(r.I,out[k][1])];});
  out.srot=out.elbow.slice();out.pron=[out.pron[0]+0.3,out.pron[1]];
  // bevel coupling: the abduction reaction lands on the flexion actuator → its load = |τ_flex| + |τ_abd| (worst over the shoulder grid, +1 kg)
  let bev=0,bevAt='';for(const el of[0,90])for(let f=-30;f<=160;f+=10)for(let a=0;a<=150;a+=15){const r=pose({sflex:f,sabd:a,elbow:el});const t=r[0].t+r[1].t;if(t>bev){bev=t;bevAt=f+'/'+a+'/'+el;}}
  out.bevel=[bev,out.sflex[1],bevAt];
  Object.assign(S,save);setJoints();scene.updateMatrixWorld(true);return out;}
// ================= appearance numbers from the drawn skin =================
function superPerim(a,b,n){let P=0,px=null,py=null;for(let i=0;i<=120;i++){const t=i/120*Math.PI*2,c=Math.cos(t),s=Math.sin(t);const x=a*Math.sign(c)*Math.pow(Math.abs(c),2/n),y=b*Math.sign(s)*Math.pow(Math.abs(s),2/n);if(px!==null)P+=Math.hypot(x-px,y-py);px=x;py=y;}return P;}
function shapeStudy(){const pr=[];for(let x=-FA_LEN;x<=0;x+=2){const e=faEnv(x);pr.push({d:x+FA_LEN,c:superPerim(e.a,e.b,FA_N),a:e.a,b:e.b});}
  let mx=pr[0];pr.forEach(p=>{if(p.c>mx.c)mx=p;});let mono=true;pr.forEach((p,i)=>{if(p.d>mx.d&&i&&p.c>pr[i-1].c+0.05)mono=false;});
  let step=0,stepAt=0;const all=[];for(let x=-270;x<=30;x+=1){const e=faEnv(x);all.push([x,e.a,e.b]);}for(let i=5;i<all.length;i++){const d=Math.max(Math.abs(all[i][1]-all[i-5][1]),Math.abs(all[i][2]-all[i-5][2]));if(all[i][0]>-FA_LEN&&all[i][0]<20&&d>step){step=d;stepAt=all[i][0];}}
  let ua=0,uaAt=0;for(let x=190;x<=320;x+=1){const e0=envAt(UA_KEYS,x-5),e1=envAt(UA_KEYS,x);const d=Math.max(Math.abs(e1.a-e0.a),Math.abs(e1.b-e0.b));if(d>ua&&x<=UA_LEN+8){ua=d;uaAt=x;}}
  return {maxC:mx.c,maxAt:mx.d/FA_LEN,wristC:pr[pr.length-1].c,mono,step,stepAt,uaStep:ua,uaAt,pr};}
// ================= v5: cable stretch at 50 % tension, compensation, creep / tensioner =================
const STRETCH={comp:0.25,creep:0.01,Tfree:6}; // residual after current-based tension compensation (±25 %, 가정), creep allowance 1 % of length (가정), free-motion tension ~ return spring (N)
let STR5=null;
function stretchStudy(){const save=Object.assign({},S);Object.assign(S,ZERO);setJoints();scene.updateMatrixWorld(true);updateCables(false);
  const T=XC_USE*XC.stall5/(R_SPC/1000);const rows=[];
  FC.forEach(fc=>{const t=fingerFull(fc);const len=pts=>{let L=0;for(let i=1;i<pts.length;i++)L+=pts[i].distanceTo(pts[i-1]);return L;};
    const main=len(t[0].pts);const segs=fc.k==='ringlittle'?t.slice(1).map(b=>({n:b.branch==='ring'?'약지':'소지',L:main+len(b.pts),Tb:T/2,r:RPUL(b.branch)+0.5})):[{n:FCN[fc.k],L:main,Tb:T,r:(fc.k==='tA'||fc.k==='tB')?R_CMC+0.5:fc.k==='tflex'?RF_T+0.5:RF+0.5}];
    const dr=(CABR.rows.find(r=>r.n===FCN[fc.k])||{drift:0}).drift;
    segs.forEach(s=>{const dL=s.Tb*s.L/CABLE.EA;const deg=dL/s.r*R2D;rows.push({n:s.n,L:s.L,T:s.Tb,dL,deg,free:STRETCH.Tfree*s.L/CABLE.EA/s.r*R2D,drift:dr,comp:dr+STRETCH.comp*deg,creep:STRETCH.creep*s.L});});});
  Object.assign(S,save);setJoints();scene.updateMatrixWorld(true);updateCables(false);STR5=rows;return rows;}
// ================= v5: pronation twist-skin numbers =================
let TWR=null;
function twistStudy(){let ovalMax=0,ovalAt=0,gamma=0;const th=80*D2R;
  for(let x=TW.x0;x<=TW.x1;x+=1){const e=faEnv(x);const ov=Math.max(e.a,e.b)/Math.min(e.a,e.b);const tt=sstep(TW.x0,TW.x1,x);if(ov>ovalMax&&tt<0.98){ovalMax=ov;ovalAt=x+FA_LEN;}
    const dt=(sstep(TW.x0,TW.x1,x+0.5)-sstep(TW.x0,TW.x1,x-0.5));gamma=Math.max(gamma,Math.max(e.a,e.b)*th*dt);}
  const eps=Math.sqrt(1+gamma*gamma/4)+gamma/2-1;
  const save=Object.assign({},S);const secMin=p=>{Object.assign(S,save,{pron:p});setJoints();scene.updateMatrixWorld(true);deformSkin();const L=LBSN.forearm;const a=L.m.geometry.attributes.position.array;const inv=new THREE.Matrix4().copy(fore.matrixWorld).invert();const v=new THREE.Vector3();let m=1e9;
    for(let k=0;k<a.length;k+=3){v.set(a[k],a[k+1],a[k+2]).applyMatrix4(inv);const d=v.x+FA_LEN;if(d<10||d>120)continue;m=Math.min(m,Math.hypot(v.y,v.z));}return m;};
  const r0=secMin(0),rp=Math.min(secMin(80),secMin(-80));Object.assign(S,save);setJoints();scene.updateMatrixWorld(true);deformSkin();
  TWR={ovalMax,ovalAt,gamma,eps,r0,rp};return TWR;}
