(function(){
const out={};
const setS=(o)=>{Object.assign(S,o);update();scene.updateMatrixWorld(true);runChecks();};
const base=Object.assign({},S);
const reset=()=>{Object.assign(S,base);};
out.chk={};
const poses={def:{},fist:HAND_PRE.fist[1],elbow140:{elbow:140},wr_fl70:{wflex:70},wr_ex55:{wflex:-55},wr_dev30:{wdev:30,wflex:70},reach:ARM_PRE.reach[1],sflex160:{sflex:160},abd150:{sabd:150},down:ARM_PRE.down[1]};
for(const k in poses){reset();Object.assign(S,HAND_PRE.open[1]);setS(poses[k]);out.chk[k]={hits:CHK.hits.length,out:CHK.outside,outN:CHK.outNames,sh:CHK.shOut,cHit:CHK.cHit,fb:CHK.fbErr,cpl:CHK.cplErr,rodOk:CHK.rodOk,rodAng:CHK.rodAng};}
out.obbNames=OBB.map(o=>o.name);
out.fb={};
const ang=(ux,uy,vx,vy)=>{let a=Math.acos(clamp((ux*vx+uy*vy)/Math.hypot(ux,uy)/Math.hypot(vx,vy),-1,1))*R2D;return a>90?180-a:a;};
FINGERS.forEach(f=>{const F=FG[f.key];let minT1=90,minT2=90,nul=0,maxE=0,maxE95=0,pip95=0,dip95=0;
 for(let d=0;d<=95;d+=1){const r1=fbSolve(f.L[0],f.fb1.a,f.fb1.b,F.c1,d*D2R,-1);if(!r1){nul++;continue;}
  const ox=f.L[0]*Math.cos(d*D2R),oy=-f.L[0]*Math.sin(d*D2R);
  minT1=Math.min(minT1,ang(r1.B[0]-f.fb1.a[0],r1.B[1]-f.fb1.a[1],r1.B[0]-ox,r1.B[1]-oy));
  const r2=fbSolve(f.L[1],f.fb2.a,f.fb2.b,F.c2,r1.t,-1);if(!r2){nul++;continue;}
  const o2x=f.L[1]*Math.cos(r1.t),o2y=-f.L[1]*Math.sin(r1.t);
  minT2=Math.min(minT2,ang(r2.B[0]-f.fb2.a[0],r2.B[1]-f.fb2.a[1],r2.B[0]-o2x,r2.B[1]-o2y));
  const e=Math.max(Math.abs(r1.t*R2D-d),Math.abs(r2.t*R2D-0.75*r1.t*R2D));if(d<=90)maxE=Math.max(maxE,e);maxE95=Math.max(maxE95,e);
  if(d===95){pip95=r1.t*R2D;dip95=r2.t*R2D;}}
 out.fb[f.key]={c1:F.c1,c2:F.c2,crank1:Math.hypot(...f.fb1.a),rock1:Math.hypot(...f.fb1.b),crank2:Math.hypot(...f.fb2.a),rock2:Math.hypot(...f.fb2.b),minT1,minT2,nul,maxE,maxE95,pip95,dip95,
  pinOut:{pipB:Math.hypot(f.fb1.b[1],F.zo+1.3)-f.rS[1]*0.93,dipB:Math.hypot(f.fb2.b[1],F.zo2+1.3)-f.rS[2]*0.93,a2:Math.hypot(f.fb2.a[1],F.zo2+1.3)-f.rS[1]*0.93}};});
{let minT=90,nul=0;for(let d=0;d<=70;d++){const r=fbSolve(THUMB.L[0],THUMB.fb.a,THUMB.fb.b,TH.c,d*D2R,-1);if(!r){nul++;continue;}const ox=THUMB.L[0]*Math.cos(d*D2R),oy=-THUMB.L[0]*Math.sin(d*D2R);minT=Math.min(minT,ang(r.B[0]-THUMB.fb.a[0],r.B[1]-THUMB.fb.a[1],r.B[0]-ox,r.B[1]-oy));}
 const r=fbSolve(THUMB.L[0],THUMB.fb.a,THUMB.fb.b,TH.c,70*D2R,-1);out.fb.thumb={minT,nul,ip70:r&&r.t*R2D};}
out.wrist={};CABLE_ACT.forEach(c=>{const a=drift(c,60,0);let md=0,smin=0,smax=0;for(let fl=-55;fl<=70;fl+=5)for(let dv=-20;dv<=30;dv+=5){const d=drift(c,fl,dv);md=Math.max(md,Math.abs(d.drift*R2D));smin=Math.min(smin,d.slack);smax=Math.max(smax,d.slack);}
 out.wrist[c.key]={dlf60:a.dlf,dle60:a.dle,drift60:a.drift*R2D,freeplay60:(Math.max(0,-a.dlf)+Math.max(0,-a.dle))/c.r*R2D,maxDrift:md,slackMax:-smin,over:smax};});
out.rod=[];
for(const fl of[-55,-40,-20,0,30,50,70])for(const dv of[-20,0,30]){reset();setS({wflex:fl,wdev:dv});
 const row={fl,dv};WR.forEach(w=>{const Hw=fore.worldToLocal(hand.localToWorld(w.H.clone()));const HL=22;const T=V(-195+HL*Math.sin(w.alpha),-22.5,12*w.s+HL*w.s*Math.cos(w.alpha));
  const dir=T.clone().sub(Hw).normalize();
  const zf=V(0,0,1).applyAxisAngle(V(0,1,0),-dv*D2R);const yd=V(0,1,0);
  const armF=Hw.clone().cross(dir).dot(zf),armD=Hw.clone().cross(dir).dot(yd);
  const hc=V(-195,-22.5,12*w.s);const hArm=T.clone().sub(hc).cross(dir.clone().negate()).dot(V(0,1,0));
  row['s'+w.s]={alpha:+(w.alpha*R2D).toFixed(1),armF:+armF.toFixed(2),armD:+armD.toFixed(2),hArm:+hArm.toFixed(2),ok:w.ok};});
 out.rod.push(row);}
reset();document.getElementById('ckSpring').checked=false;setS({sflex:90,sabd:0,srot:0,elbow:0,pron:0,wflex:0,wdev:0});
out.tq_straight=jointTorques(false,true).map(x=>[x.j.k,+x.t.toFixed(2)]);
setS({pron:-80});out.tq_straight_pron=jointTorques(false,true).map(x=>[x.j.k,+x.t.toFixed(2)]);
setS({pron:0,elbow:90});out.tq_elbow90=jointTorques(false,true).map(x=>[x.j.k,+x.t.toFixed(2)]);
setS({sflex:0,sabd:90,elbow:0});out.tq_abd90=jointTorques(false,true).map(x=>[x.j.k,+x.t.toFixed(2)]);
out.worst=worstTorques();
out.spring=[];for(const sf of[0,45,90,135,160]){for(const el of[0,90]){setS({sflex:sf,sabd:0,elbow:el});const a=jointTorques(false,false)[0].t,b=jointTorques(true,false)[0].t;out.spring.push([sf,el,+a.toFixed(2),+b.toFixed(2)]);}}
const segDist=(a,b,p)=>{const ab=b.clone().sub(a);const t=clamp(p.clone().sub(a).dot(ab)/ab.lengthSq(),0,1);return a.clone().addScaledVector(ab,t).distanceTo(p);};
out.springGeom=[];for(const [sf,sa] of[[0,0],[90,0],[160,0],[0,90],[0,150],[90,90]]){setS({sflex:sf,sabd:sa,elbow:0});const b=rotG.localToWorld(V(120,0,-48));out.springGeom.push([sf,sa,+springAnchor.distanceTo(b).toFixed(0),+segDist(springAnchor,b,V(0,0,0)).toFixed(0),+segDist(springAnchor,b,rotG.localToWorld(V(40,0,0))).toFixed(0)]);}
M.skin.side=THREE.DoubleSide;M.nail.side=THREE.DoubleSide;
const rc=new THREE.Raycaster();
const inside=(m,p)=>{rc.set(p,V(0.123,0.957,0.262).normalize());return rc.intersectObject(m,false).length%2===1;};
const uaS=skinMeshes[0],deltS=skinMeshes[1],faS=skinMeshes[2],palmS=skinMeshes[4];
const tipPts=()=>{const r={};FINGERS.forEach(f=>{const F=FG[f.key];r[f.key]=[F.dip.localToWorld(V(f.L[2]*0.8,0,0)),F.dip.localToWorld(V(f.L[2]*0.3,0,0)),F.pip.localToWorld(V(f.L[1]*0.5,0,0))];});
 r.thumb=[TH.ip.localToWorld(V(THUMB.L[1]*0.8,0,0)),TH.ip.localToWorld(V(THUMB.L[1]*0.3,0,0)),TH.mcpG.localToWorld(V(THUMB.L[0]*0.5,0,0))];return r;};
const fingerSkins=k=>{const F=k==='thumb'?null:FG[k];const res=[];skinMeshes.forEach(m=>{let o=m;while(o){if(F?o===F.root:o===TH.root){res.push(m);break;}o=o.parent;}});return res;};
out.pen={};
for(const pk of['open','fist','point','v','cup','pinch']){reset();if(pk==='pinch'){applyHand('pinch');}else{Object.assign(S,HAND_PRE.open[1]);setS(HAND_PRE[pk][1]);}scene.updateMatrixWorld(true);
 const tp=tipPts();const r=[];
 for(const k in tp){tp[k].forEach((p,i)=>{if(inside(palmS,p))r.push(k+i+'>palm');
   for(const k2 of['index','middle','ring','little','thumb']){if(k2===k)continue;if(fingerSkins(k2).some(m=>inside(m,p)))r.push(k+i+'>'+k2);}});}
 out.pen[pk]=r;}
out.elbowPen=[];for(const el of[0,60,85,100,120,140]){reset();Object.assign(S,HAND_PRE.open[1]);setS({elbow:el});const pa=faS.geometry.attributes.position;let n=0,tot=0,maxX=-999;
 for(let i=0;i<pa.count;i+=7){const p=faS.localToWorld(V(pa.getX(i),pa.getY(i),pa.getZ(i)));tot++;if(inside(uaS,p)){n++;maxX=Math.max(maxX,pa.getX(i));}}
 let hp=0;const pp=palmS.geometry.attributes.position;for(let i=0;i<pp.count;i+=11){const p=palmS.localToWorld(V(pp.getX(i),pp.getY(i),pp.getZ(i)));if(inside(uaS,p)||inside(deltS,p))hp++;}
 out.elbowPen.push({el,n,tot,deepestForearmX:maxX,handInUA:hp});}
reset();Object.assign(S,HAND_PRE.open[1]);setS({});
const boxOut=(m)=>{const g=m.geometry.attributes.position;let n=0;for(let i=0;i<g.count;i++){const p=m.localToWorld(V(g.getX(i),g.getY(i),g.getZ(i)));if(!inside(palmS,p)&&!inside(skinMeshes[3],p)&&!inside(faS,p))n++;}return n+'/'+g.count;};
out.handMechOut={};hand.children.forEach((ch,i)=>{if(ch.isMesh&&mechMeshes.includes(ch)&&ch.geometry.type==='BoxGeometry'){const p=ch.geometry.parameters;out.handMechOut[i+':'+p.width+'x'+p.height+'x'+p.depth]=boxOut(ch);}});
const blk=hand.children.find(ch=>ch.isMesh&&ch.geometry.type==='BoxGeometry'&&ch.geometry.parameters.width===18);
out.ringHit=[];for(const fl of[-55,-30,0,30,70]){setS({wflex:fl,wdev:0});let n=0,mind=99;for(let ix=0;ix<=8;ix++)for(let iy=0;iy<=8;iy++)for(let iz=0;iz<=16;iz++){const p=wristDevG.worldToLocal(blk.localToWorld(V(-9+18*ix/8,-8+16*iy/8,-20+40*iz/16)));
   const d=Math.hypot(Math.hypot(p.y,p.z)-14,p.x)-2.2;mind=Math.min(mind,d);if(d<0)n++;}out.ringHit.push([fl,n,+mind.toFixed(1)]);}
setS({wflex:0});
const boxes=[['wristPlate',fore,V(-40,0,0),V(2.5,13,22)],['carpalBlock',hand,V(14,0,0),V(9,8,20)],['handPlate',hand,V(55,-3,0),V(35,1.5,28)]];
out.cableThru={};boxes.forEach(([n,g,c,h])=>{let k=0;cableObjs.forEach(o=>{const cv=new THREE.CatmullRomCurve3(o.world,false,'centripetal');if(cv.getPoints(400).some(p=>{const l=g.worldToLocal(p.clone()).sub(c);return Math.abs(l.x)<h.x&&Math.abs(l.y)<h.y&&Math.abs(l.z)<h.z;}))k++;});out.cableThru[n]=k+'/12';});
out.thumb={oppAxis_vs_d0_deg:Math.acos(THUMB.oppAxis.dot(THUMB.d0))*R2D};
{const tipAt=(tf,to)=>{setThumb(tf,to);hand.updateMatrixWorld(true);return hand.worldToLocal(TH.ip.localToWorld(V(THUMB.L[1],0,0)));};
 const a=tipAt(0,0),b=tipAt(0,90),c=tipAt(70,90);out.thumb.tip0=a.toArray().map(v=>+v.toFixed(0));out.thumb.tipOpp90=b.toArray().map(v=>+v.toFixed(0));out.thumb.tipOpp90Flex70=c.toArray().map(v=>+v.toFixed(0));
 const reach={};FINGERS.forEach(f=>{let best=1e9;for(let fi=0;fi<=95;fi+=5)for(let tf=0;tf<=70;tf+=5)for(let to=0;to<=90;to+=5){setFinger(FG[f.key],fi*D2R);setThumb(tf,to);hand.updateMatrixWorld(true);const F=FG[f.key];const p1=F.dip.localToWorld(V(f.L[2]*0.72,-f.rS[2]*0.85,0)),p2=TH.ip.localToWorld(V(THUMB.L[1]*0.72,-THUMB.rS[2]*0.85,0));best=Math.min(best,p1.distanceTo(p2));}reach[f.key]=+best.toFixed(1);});out.thumb.padReach=reach;}
const pre=document.createElement('pre');pre.id='TESTOUT';pre.textContent='@@@'+JSON.stringify(out)+'@@@';document.body.appendChild(pre);
})();
