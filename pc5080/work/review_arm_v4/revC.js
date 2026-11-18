(function(){const o={};const T0=performance.now();
try{const save=Object.assign({},S);const pose=p=>{Object.assign(S,save,p);setJoints();scene.updateMatrixWorld(true);updateCables(false);};
 // ---- page numbers (as installed) ----
 o.page={tip:TIPR.map(r=>({n:r.n,T:+r.T.toFixed(1),eff:+r.eff.toFixed(3),eff70:+r.eff70.toFixed(3),f0:+r.f0.toFixed(2),f30:+r.f30.toFixed(2),f60:+r.f60.toFixed(2),f90:+(r.f90||0).toFixed(2),w0:+r.w0.toFixed(2),c0:+r.c0.toFixed(2),J0:+r.J0.toFixed(2)})),fist:TIPR.fist,
   cabr:CABR.rows.map(r=>[r.n,+r.dL.toFixed(2),+r.res.toFixed(3),+r.drift.toFixed(2),+r.raw.toFixed(1),r.fit,+r.bend.toFixed(0)]),clear:[CABR.clear,CABR.clearN],hit:CABR.hit,out:CABR.out,outN:CABR.outN,wr:WRR,wl:WL,bom:BOMR.g,shape:{maxC:SHR.maxC,maxAt:SHR.maxAt,wristC:SHR.wristC,mono:SHR.mono},str:STR.map(r=>[r[0],r[1],+r[2].toFixed(1),r[4]])};
 // ---- own tip force ----
 Object.assign(S,save,ZERO);setJoints();scene.updateMatrixWorld(true);updateCables(false);
 const tip={};const Tst=v=>0.5*v/0.003;
 FINGERS.forEach(f=>{const F=FG[f.key];const pt=d=>{setFinger(F,d*D2R);F.root.updateMatrixWorld(true);return F.dip.localToWorld(V(f.L[2]*0.72,-f.rS[2]*0.85,0));};
   const J=d=>pt(d-0.5).distanceTo(pt(d+0.5))/(1*D2R);const share=(f.key==='ring'||f.key==='little')?0.5:1;const rp=RPUL(f.key);const e=effOf(f.key).e;const row={eff:+e.toFixed(3),turnDeg:+(effOf(f.key).turn*R2D).toFixed(0),rp};
   [0,45,90].forEach(d=>{const j=J(d);const spr=sprT(d,rp);row['J'+d]=+j.toFixed(1);row['F6_'+d]=+((Tst(1.10)*e*share*rp-spr)/j).toFixed(2);row['F5_'+d]=+((Tst(0.93)*e*share*rp-spr)/j).toFixed(2);
     row['Fpitch_'+d]=+((0.5*1.10/0.0035*e*share*rp-spr)/j).toFixed(2); // spool pitch radius 3.5 (cable centre on an r3 spool)
     row['Fnospr_'+d]=+((Tst(1.10)*e*share*rp)/j).toFixed(2);row['F25_'+d]=+((0.25*1.10/0.003*e*share*rp-spr)/j).toFixed(2);row['spr'+d]=+spr.toFixed(1);});
   setFinger(F,0);tip[f.key]=row;});
 {const tipP=x=>{setThumb(0,0,x);hand.updateMatrixWorld(true);return TH.ip.localToWorld(V(THUMB.L[1]*0.7,-THUMB.rS[2]*0.85,0));};const J=d=>tipP(d-0.5).distanceTo(tipP(d+0.5))/(1*D2R);const e=effOf('tflex').e;const row={eff:+e.toFixed(3),turnDeg:+(effOf('tflex').turn*R2D).toFixed(0)};[0,30,60].forEach(d=>{const j=J(d);const spr=sprT(d,RF_T);row['J'+d]=+j.toFixed(1);row['F6_'+d]=+((Tst(1.10)*e*RF_T-spr)/j).toFixed(2);row['F5_'+d]=+((Tst(0.93)*e*RF_T-spr)/j).toFixed(2);row['Fpitch_'+d]=+((0.5*1.10/0.0035*e*RF_T-spr)/j).toFixed(2);});setThumb(S.tA,S.tB,S.tflex);tip.thumb=row;}
 o.tip=tip;
 // efficiency vs wrist pose
 {const ef={};for(const [fl,dv] of [[0,0],[70,0],[-55,0],[70,30],[-55,-20]]){Object.assign(S,save,ZERO,{wflex:fl,wdev:dv});setJoints();scene.updateMatrixWorld(true);updateCables(false);ef[fl+'/'+dv]=['index','middle','ring','little','tflex'].map(k=>+effOf(k).e.toFixed(3));}o.effWrist=ef;}
 // ---- own cable drift: random wrist poses vs the 5x5 bilinear table ----
 {const [A5,B5]=gridW(5);const tab={};FC.forEach(fc=>tab[fc.k]=[]);const L0={};Object.assign(S,save,ZERO);setJoints();scene.updateMatrixWorld(true);FC.forEach(fc=>L0[fc.k]=filletLen(foreWrist(fc)).L);
  const polyL=fc=>{const P=foreWrist(fc);let L=0;for(let i=1;i<P.length;i++)L+=P[i][0].distanceTo(P[i-1][0]);return L;};const L0p={};FC.forEach(fc=>L0p[fc.k]=polyL(fc));
  A5.forEach((fl,i)=>B5.forEach((dv,j)=>{Object.assign(S,save,ZERO,{wflex:fl,wdev:dv});setJoints();scene.updateMatrixWorld(true);FC.forEach(fc=>{(tab[fc.k][i]=tab[fc.k][i]||[])[j]=filletLen(foreWrist(fc)).L-L0[fc.k];});}));
  const bil=(t,fl,dv)=>{const u=(fl+55)/125*4,v=(dv+20)/50*4;const i=Math.min(3,Math.floor(u)),j=Math.min(3,Math.floor(v));const s=u-i,tt=v-j;return (1-s)*(1-tt)*t[i][j]+s*(1-tt)*t[i+1][j]+(1-s)*tt*t[i][j+1]+s*tt*t[i+1][j+1];};
  const R=rnd(5150);const res={},dl={},dlp={},unfit={};FC.forEach(fc=>{res[fc.k]=0;dl[fc.k]=0;dlp[fc.k]=0;unfit[fc.k]=0;});
  for(let n=0;n<600;n++){const fl=lerp(-55,70,R()),dv=lerp(-20,30,R());Object.assign(S,save,ZERO,{wflex:fl,wdev:dv});setJoints();scene.updateMatrixWorld(true);FC.forEach(fc=>{const r=filletLen(foreWrist(fc));const d=r.L-L0[fc.k];res[fc.k]=Math.max(res[fc.k],Math.abs(d-bil(tab[fc.k],fl,dv)));dl[fc.k]=Math.max(dl[fc.k],Math.abs(d));dlp[fc.k]=Math.max(dlp[fc.k],Math.abs(polyL(fc)-L0p[fc.k]));if(r.bends.some(b=>b.t==='wrist'&&!b.fit))unfit[fc.k]++;});}
  const Rr=k=>k==='tA'||k==='tB'?R_CMC:RF;o.drift=FC.map(fc=>[fc.k,+dl[fc.k].toFixed(2),+dlp[fc.k].toFixed(2),+res[fc.k].toFixed(3),+(res[fc.k]/Rr(fc.k)*R2D).toFixed(2),unfit[fc.k]]);
  // cable stretch under 50 % stall: free length x T / EA  -> degrees at the MCP (not in the page)
  Object.assign(S,save,ZERO);setJoints();scene.updateMatrixWorld(true);updateCables(false);
  o.stretch=FC.map(fc=>{const t=fingerFull(fc)[0];let L=0;for(let i=1;i<t.pts.length;i++)L+=t.pts[i].distanceTo(t.pts[i-1]);const T=0.5*XC.stall/(R_SP/1000);const dLs=T*L/CABLE.EA;return [fc.k,+L.toFixed(0),+dLs.toFixed(2),+(dLs/Rr(fc.k)*R2D).toFixed(1)];});
  // wrist segment geometry: spacing of the three 'wrist' guide points and the r8 fillet cut
  const P=foreWrist(FC[0]);o.wristPts=P.map(p=>[p[1],...fore.worldToLocal(p[0].clone()).toArray().map(v=>+v.toFixed(1))]);}
 // ---- own wrist capability (finer grid, central differences) ----
 {const Fc=FCAR();const effB=FRIC.roller*Math.exp(-FRIC.mu*1.2);let cap={fp:1e9,fn:1e9,dp:1e9,dn:1e9},mF=1e9,mD=1e9,at={};const Lw=()=>{scene.updateMatrixWorld(true);return WC.map(c=>wristSide(c).len);};
  for(let fl=-55;fl<=70;fl+=2.5)for(let dv=-20;dv<=30;dv+=2.5){const g=(a,b)=>{Object.assign(S,{wflex:a,wdev:b});setJoints();return Lw();};const fa=g(fl-0.5,dv),fb=g(fl+0.5,dv),da=g(fl,dv-0.5),db=g(fl,dv+0.5);const dF=fa.map((v,i)=>(fb[i]-v)/(1*D2R)),dD=da.map((v,i)=>(db[i]-v)/(1*D2R));
    WC.forEach((w,i)=>{mF=Math.min(mF,Math.abs(dF[i]));mD=Math.min(mD,Math.abs(dD[i]));});
    const capOf=(d,sg)=>['P','Q'].reduce((acc,k)=>{let best=0;WC.forEach((w,i)=>{if(w.w!==k)return;const f=(w.r==='A'?Fc:Fc*effB);best=Math.max(best,-sg*d[i]*f);});return acc+best;},0)/1000;
    const c={fp:capOf(dF,1),fn:capOf(dF,-1),dp:capOf(dD,1),dn:capOf(dD,-1)};for(const k in c)if(c[k]<cap[k]){cap[k]=c[k];at[k]=fl+'/'+dv;}}
  Object.assign(S,save);setJoints();scene.updateMatrixWorld(true);
  // need: worst static over hand orientations with 1 kg + inertia
  const need=2*(WL.wflex[0]+WL.wflex[1]*ALPHA),needD=2*(WL.wdev[0]+WL.wdev[1]*ALPHA);
  // own static: hand mass at (45,-2,4), payload 1 kg at PAY, gravity perpendicular to the lever
  const mh=BOMR.g['손'];const ownF=G*(mh*Math.hypot(45,2)+1.0*Math.hypot(PAY.x,PAY.y))/1000,ownD=G*(mh*Math.hypot(45,4)+1.0*Math.hypot(PAY.x,PAY.z))/1000;
  o.wrist={Fc:+Fc.toFixed(1),effB:+effB.toFixed(3),cap,at,minArmF:+mF.toFixed(2),minArmD:+mD.toFixed(2),need:+need.toFixed(3),needD:+needD.toFixed(3),ownStaticF:+ownF.toFixed(3),ownStaticD:+ownD.toFixed(3),
    cap25:{f:+(Math.min(cap.fp,cap.fn)*0.25/0.6).toFixed(2),d:+(Math.min(cap.dp,cap.dn)*0.25/0.6).toFixed(2)},stallF:+(2*Math.PI*N20.stall*SCREW.eff/(SCREW.lead/1000)).toFixed(0),screwEffSelfLock:'eff<0.5'};}
 // ---- pinch ----
 {const pin={};['index','middle','ring','little'].forEach(k=>{const sv=Object.assign({},S);const b=solvePinch(k);pinchEval(k,...b.x);pin[k]={d:+b.d.toFixed(2),dot:+b.dot.toFixed(2),x:b.x.map(v=>+v.toFixed(1)),pen:+thumbPen().toFixed(2)};
    // own extra search: 400 random starts, coordinate descent, cost = distance + big penalty on penetration only (no facing term)
    let seed=987654+k.length;const R=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};const lim=[[10,95],[0,80],[-20,50],[0,65]];let best=null;
    const cost=x=>{const r=pinchEval(k,...x);const pen=thumbPen();return {c:r.d+40*pen,d:r.d,dot:r.dot,pen,x};};
    for(let q=0;q<160;q++){let b2=cost(lim.map(([a,c])=>lerp(a,c,R())));for(let it=0;it<6;it++){const st=8/(it+1);let imp=true,g=0;while(imp&&g++<10){imp=false;for(let d=0;d<4;d++)for(const sg of[-1,1]){const x=b2.x.slice();x[d]=clamp(x[d]+sg*st,lim[d][0],lim[d][1]);const r=cost(x);if(r.c<b2.c-1e-4){b2=r;imp=true;}}}}if(!best||b2.c<best.c)best=b2;}
    pin[k].own={d:+best.d.toFixed(2),dot:+best.dot.toFixed(2),pen:+best.pen.toFixed(2),x:best.x.map(v=>+v.toFixed(1))};
    // rigid collisions at the page solution
    Object.assign(S,sv);S[k]=b.x[0];S.tA=b.x[1];S.tB=b.x[2];S.tflex=b.x[3];setJoints();scene.updateMatrixWorld(true);pin[k].rigid=rigidPairs(5).count;Object.assign(S,sv);setJoints();});o.pinch=pin;}
 pose({});
 // ---- shoulder loads incl. the shoulder-group mass (rotation QDD etc.) ----
 {const items=BOMR.items;const sh=items.filter(i=>i.grp==='어깨');o.shoulderItems=sh.filter(i=>i.m>0.01).map(i=>i.n+' '+i.m.toFixed(3));
  const grid=(el,withSh)=>{let mx=0,mb=0,at='';for(let f=-30;f<=160;f+=10)for(let a=0;a<=150;a+=15){Object.assign(S,ZERO,{sflex:f,sabd:a,elbow:el});setJoints();scene.updateMatrixWorld(true);const r=jointLoads(false,true);let tf=r[0].t,ta=r[1].t;
      if(withSh){const pv=flexG.getWorldPosition(V(0,0,0));const pr=rotAct.getWorldPosition(V(0,0,0)).sub(pv).multiplyScalar(0.001);const tau=new THREE.Vector3().crossVectors(pr,V(0,-ACTS.RS02.mass*G,0));const af=V(0,0,1).applyQuaternion(flexG.getWorldQuaternion(new THREE.Quaternion())),aa=V(1,0,0).applyQuaternion(abdG.getWorldQuaternion(new THREE.Quaternion()));
        // signed recompute is not available from jointLoads (abs) -> add magnitudes (upper bound)
        tf+=Math.abs(tau.dot(af));ta+=Math.abs(tau.dot(aa));}
      if(Math.max(tf,ta)>mx)mx=Math.max(tf,ta);if(tf+ta>mb){mb=tf+ta;at=f+'/'+a;}}return {max:+mx.toFixed(2),bevelSum:+mb.toFixed(2),at};};
  o.shoulder={e0:grid(0,false),e90:grid(90,false),e0sh:grid(0,true),e90sh:grid(90,true),I:WL.sflex[1],acc:+(WL.sflex[1]*ALPHA).toFixed(2)};Object.assign(S,save);setJoints();scene.updateMatrixWorld(true);}
 // ---- BOM ----
 {const g={};BOMR.items.forEach(i=>{g[i.grp]=(g[i.grp]||0)+i.m;});o.bomSum=g;o.bomFore=BOMR.items.filter(i=>i.grp==='아래팔').sort((a,b)=>b.m-a.m).slice(0,25).map(i=>i.n+'|'+(i.m*1000).toFixed(1)+'|'+i.src);o.bomTop=BOMR.items.filter(i=>i.m>0.03).sort((a,b)=>b.m-a.m).map(i=>i.grp+'|'+i.n+'|'+(i.m*1000).toFixed(0));o.nItems=BOMR.items.length;
  const unm=[];mechMeshes.forEach(m=>{if(m.userData.mass===undefined){const pr=m.userData.prim;const d=DENS[matKey(m)]||0;if(pr&&!d&&m.userData.role!=='flex')unm.push(m.name+':'+matKey(m));}});o.zeroMass=unm.slice(0,30);o.zeroMassN=unm.length;}
 // ---- girth from the drawn forearm mesh (with bumps) ----
 {const L=LBSN.forearm;const loc=L.loc;const W=65;const rows=loc.length/3/W;const g=[];for(let i=0;i<rows;i++){let P=0;const x=loc[i*W*3];for(let j=0;j<64;j++){const a=(i*W+j)*3,b=(i*W+j+1)*3;P+=Math.hypot(loc[b+1]-loc[a+1],loc[b+2]-loc[a+2]);}g.push([x,P]);}
  let mx=[0,0];g.forEach(r=>{if(r[0]>=-235&&r[0]<=0&&r[1]>mx[1])mx=r;});const at=x=>{let b=g[0];g.forEach(r=>{if(Math.abs(r[0]-x)<Math.abs(b[0]-x))b=r;});return +b[1].toFixed(1);};
  o.girth={max:+mx[1].toFixed(1),atPct:+((mx[0]+235)/235*100).toFixed(0),wrist:at(0),d50:at(-185),d100:at(-135),d150:at(-85),d200:at(-35),elbow:at(-235)};
  const Lu=LBSN.upper.loc;const rowsU=Lu.length/3/W;let um=[0,0];for(let i=0;i<rowsU;i++){let P=0;for(let j=0;j<64;j++){const a=(i*W+j)*3,b=(i*W+j+1)*3;P+=Math.hypot(Lu[b+1]-Lu[a+1],Lu[b+2]-Lu[a+2]);}if(P>um[1])um=[Lu[i*W*3],P];}o.girth.upperMax=+um[1].toFixed(0);o.girth.upperAt=+um[0].toFixed(0);
  // hand: palm width / thickness, finger lengths
  const pl=LBSN.palm.loc;let zmin=1e9,zmax=-1e9,ymin=1e9,ymax=-1e9,xmax=-1e9;for(let i=0;i<pl.length;i+=3){if(pl[i]>55&&pl[i]<80){zmin=Math.min(zmin,pl[i+2]);zmax=Math.max(zmax,pl[i+2]);ymin=Math.min(ymin,pl[i+1]);ymax=Math.max(ymax,pl[i+1]);}xmax=Math.max(xmax,pl[i]);}
  Object.assign(S,save,ZERO);setJoints();scene.updateMatrixWorld(true);const tipM=FG.middle.dip.localToWorld(V(FINGERS[1].L[2]+FINGERS[1].rS[2]*0.9,0,0));o.handDims={palmW:+(zmax-zmin).toFixed(1),palmT:+(ymax-ymin).toFixed(1),handLen:+hand.worldToLocal(tipM).x.toFixed(1),mid:FINGERS[1].L,fingerDia:FINGERS.map(f=>+(2*f.rS[0]).toFixed(1))};Object.assign(S,save);setJoints();scene.updateMatrixWorld(true);}
 // ---- torso-side parts in INTERFACES torso coordinates (left arm: O = (-165,466,0)) ----
 {Object.assign(S,save,ZERO);setJoints();scene.updateMatrixWorld(true);const out=[];const O=flexG.getWorldPosition(V(0,0,0));
  mechMeshes.forEach(m=>{const b=bodyOf(m);const inT=b==='몸통';const nm=m.name||'';if(!(inT||/속축|벨트|굽힘 출력 허브|굽힘 목|베벨/.test(nm)))return;m.geometry.computeBoundingBox();const bb=m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld);
    out.push([nm,b,[bb.min.x-O.x,bb.max.x-O.x,bb.min.y-O.y,bb.max.y-O.y,bb.min.z-O.z,bb.max.z-O.z].map(v=>+v.toFixed(1))]);});o.torsoParts=out;o.O=O.toArray();
  // direction of the arm at ZERO pose (which world axis the hanging arm follows) for mapping
  o.armDir=hand.getWorldPosition(V(0,0,0)).sub(O).toArray().map(v=>+v.toFixed(0));Object.assign(S,save);setJoints();scene.updateMatrixWorld(true);}
 // ---- XC330 / N20 boxes and mutual clearances in the forearm ----
 {const it=COL.items.filter(i=>/^XC330|^N20|너트 캐리지|리드스크류|스풀|혼 |피니언|회전 기어|베어링|하우징|요크 축/.test(i.name));o.act=it.map(i=>{i.m.updateMatrixWorld();const bb=i.bb.clone().applyMatrix4(new THREE.Matrix4().copy(fore.matrixWorld).invert().multiply(i.m.matrixWorld));return [i.name,i.body,[bb.min.x,bb.max.x,bb.min.y,bb.max.y,bb.min.z,bb.max.z].map(v=>+v.toFixed(1))];});
  o.env=[-190,-179,-166,-151,-134,-117,-98,-81,-62,-45,-37.5,-20,-15].map(x=>{const e=faEnv(x);return [x,+e.a.toFixed(1),+e.b.toFixed(1),+(e.yc||0).toFixed(1),+(e.zc||0).toFixed(1)];});}
 o.cabRest=(()=>{pose({});deformSkin();const c=cableCheck();return {hit:c.hit,hitN:c.hitN,out:c.out,outN:c.outN,clear:+c.clear.toFixed(3),clearN:c.clearN};})();
 // cable clearance ignoring the known thumb pair: second-worst pairs over wrist 5x5
 {const [A5,B5]=gridW(5);const worst={};A5.forEach(fl=>B5.forEach(dv=>{pose({wflex:fl,wdev:dv});const D=CAB.filter(c=>c.pts.length>1).map(c=>({c,P:c.kind==='spring'?densePts(c.pts,1):densePts(c.pts,1.5)}));
    for(let i=0;i<D.length;i++)for(let j=i+1;j<D.length;j++){const A=D[i],B=D[j];if(A.c.ent===B.c.ent)continue;let m=99;for(let p=0;p<A.P.length-1;p+=1){const a=A.P[p],a2=A.P[p+1];for(let q=0;q<B.P.length-1;q++){const b=B.P[q],b2=B.P[q+1];if(Math.abs(a.x-b.x)>6||Math.abs(a.y-b.y)>6||Math.abs(a.z-b.z)>6)continue;const d=segDist(a.x,a.y,a.z,a2.x,a2.y,a2.z,b.x,b.y,b.z,b2.x,b2.y,b2.z)-A.c.r-B.c.r;if(d<m)m=d;}}
      if(m<0.5){const k=A.c.name+' / '+B.c.name;if(worst[k]===undefined||m<worst[k])worst[k]=+m.toFixed(2);}}}));o.cabPairsUnder05=Object.entries(worst).sort((a,b)=>a[1]-b[1]).slice(0,20);pose({});}
}catch(e){o.err=e.message+' '+e.stack;}
o.ms=performance.now()-T0;
const pre=document.createElement('pre');pre.textContent='REVIEW_BEGIN'+JSON.stringify(o)+'REVIEW_END';document.body.appendChild(pre);})();
