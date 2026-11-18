(function(){const O={};try{
function setPose(p,g){Object.keys(S).forEach(q=>S[q]=0);Object.assign(S,p);support={f:g?0.5:0};groundSolve=!!g;showChair=false;clearTimeout(_chkT);
 setJoints();legRoot.position.y=HIP_Y;scene.updateMatrixWorld(true);deformSkin();if(g){const mn=minSkinY();legRoot.position.y=HIP_Y-mn;scene.updateMatrixWorld(true);deformSkin();}updateLin();scene.updateMatrixWorld(true);updateCables();}
// (a) synthetic parallel boxes overlapping 10 mm
const g1=new THREE.Mesh(new THREE.BoxGeometry(20,20,20));const g2=new THREE.Mesh(new THREE.BoxGeometry(20,20,20));g2.position.set(10,0,0);scene.add(g1);scene.add(g2);scene.updateMatrixWorld(true);
const A={m:g1,half:V(10,10,10)},B={m:g2,half:V(10,10,10)};O.parallelBoxesV1=obbOverlap(obbOf(A),obbOf(B),0.3);
g2.rotation.y=0.3;scene.updateMatrixWorld(true);O.rotatedBoxesV1=obbOverlap(obbOf(A),obbOf(B),0.3);scene.remove(g1);scene.remove(g2);
// (b) point-sampled rigid check (my own): sample 3 mm grid in each part, test inside other part (local coords)
function pts(o){const h=o.half,P=[];const st=3;
 if(o.cyl){const ax=o.cyl,hl=ax==='x'?h.x:ax==='z'?h.z:h.y,sy=ax==='y'?(o.m.scale.y||1):1;const n=Math.max(1,Math.ceil(2*hl*sy/st));
  for(const rf of [0,0.5,0.95])for(let a=0;a<(rf?16:1);a++){const c=Math.cos(a/16*6.283)*o.r*rf,s=Math.sin(a/16*6.283)*o.r*rf;for(let k=0;k<=n;k++){const u=(-1+2*k/n)*hl*0.98;P.push(ax==='x'?V(u,c,s):ax==='z'?V(c,s,u):V(c,u,s));}}}
 else{const n=[h.x,h.y,h.z].map(v=>Math.max(1,Math.ceil(2*v/st)));for(let i=0;i<=n[0];i++)for(let j=0;j<=n[1];j++)for(let k=0;k<=n[2];k++)P.push(V((-1+2*i/n[0])*h.x*0.98,(-1+2*j/n[1])*h.y*0.98,(-1+2*k/n[2])*h.z*0.98));}return P;}
function inL(o,l){if(!o.cyl)return Math.abs(l.x)<o.half.x&&Math.abs(l.y)<o.half.y&&Math.abs(l.z)<o.half.z;const ax=o.cyl,sy=ax==='y'?(o.m.scale.y||1):1;
 const al=ax==='x'?l.x:ax==='z'?l.z:l.y*sy,hl=ax==='x'?o.half.x:ax==='z'?o.half.z:o.half.y*sy;const rr=ax==='x'?Math.hypot(l.y,l.z):ax==='z'?Math.hypot(l.x,l.y):Math.hypot(l.x,l.z);return Math.abs(al)<hl&&rr<o.r;}
function rigid(){const res=[];OBB.forEach(o=>{o.m.updateMatrixWorld();if(!o._P)o._P=pts(o);});
 for(let i=0;i<OBB.length;i++)for(let j=i+1;j<OBB.length;j++){const a=OBB[i],b=OBB[j];if(ALLOWED.some(([x,y])=>(x===a.name&&y===b.name)||(x===b.name&&y===a.name)))continue;
  const inv=new THREE.Matrix4().copy(b.m.matrixWorld).invert();let n=0;for(const p of a._P){const q=p.clone().applyMatrix4(a.m.matrixWorld).applyMatrix4(inv);if(inL(b,q))n++;}
  const inv2=new THREE.Matrix4().copy(a.m.matrixWorld).invert();for(const p of b._P){const q=p.clone().applyMatrix4(b.m.matrixWorld).applyMatrix4(inv2);if(inL(a,q))n++;}
  if(n)res.push(a.name+'|'+b.name+':'+n);}return res;}
const poses={stand:[{},1],squat:[{hipFlex:90,knee:115,ankle:25},1],ext10:[{hipFlex:-10},0],ext20:[{hipFlex:-20},0],abd20:[{hipAbd:20},0],abd35:[{hipAbd:35},0],dors25:[{ankle:25},0],sit:[{hipFlex:90,knee:90},0]};
O.rigid={};for(const k in poses){setPose(...poses[k]);O.rigid[k]=rigid();}
// (c) registration
const regM=new Set(OBB.map(o=>o.m));O.mech=mechMeshes.length;O.reg=OBB.length;O.unregNonToe=mechMeshes.filter(m=>!regM.has(m)&&!(m.geometry&&m.geometry.type==='TubeGeometry')).length;
// (d) talus pins vs sheath at stand
setPose({},1);let dmin=1e9;SHE.forEach(o=>{const cv=new THREE.CatmullRomCurve3(o.world,false,'centripetal');cv.getSpacedPoints(400).forEach(p=>{const l=ankleP.worldToLocal(p.clone());
 if(Math.abs(l.z)<27)dmin=Math.min(dmin,Math.hypot(l.x,l.y));if(Math.abs(l.x)<30)dmin=Math.min(dmin,Math.hypot(l.y,l.z));});});O.sheathToPinAxis=dmin;
// (e) toe tip force incl. coupling (virtual work) at straight toe, flex direction
const T=SERVO.stall*0.5/(SERVO.rs/1000)*BOWDEN.eff;O.tip={};TOES.forEach(t=>{const TT=TG[t.key];const tip=()=>{scene.updateMatrixWorld(true);return TT.segs[TT.segs.length-1].localToWorld(V(t.L[t.L.length-1]+t.ry[t.ry.length-1]*0.4,0,0));};
 setToe(TT,0.0);const p0=tip();setToe(TT,0.02);const p1=tip();setToe(TT,0);const v=p1.distanceTo(p0)/0.02/1000;const Tc=t.key==='t1'?T:T/4;O.tip[t.key]=+(Tc*t.pr/1000/v).toFixed(2);});
// (f) hip lateral extent
let zmax=-1e9;const o3=[0,0,0];for(let y=880;y<=1000;y+=2)for(let j=0;j<72;j++){legPoint(y,j/72*6.283,o3);zmax=Math.max(zmax,o3[2]);}O.hipLatFromHipCenter=zmax;
// (g) COP at stand vs ankle
setPose({},1);const cp=contactCOP();O.copAheadOfAnkle=cp.x-foot.getWorldPosition(V()).x;
// (h) knee 130 servo corner vs femur tube distance
setPose({knee:130},0);let dk=1e9;const fem=OBB.find(o=>/넙다리 관/.test(o.name));const [p1,q1]=cylAxisWorld(fem);SERVOS.forEach(s=>{pts(OBBf(s.b)).forEach(()=>{});});
function OBBf(m){return OBB.find(o=>o.m===m);}SERVOS.forEach(s=>{const o=OBBf(s.b);o._P.forEach(p=>{const w=p.clone().applyMatrix4(o.m.matrixWorld);const d=q1.clone().sub(p1);const t=clamp(w.clone().sub(p1).dot(d)/d.lengthSq(),0,1);dk=Math.min(dk,w.distanceTo(p1.clone().addScaledVector(d,t))-fem.r);});});O.knee130ServoFemurGap=dk;
setPose({knee:120},0);let dk2=1e9;SERVOS.forEach(s=>{const o=OBBf(s.b);o._P.forEach(p=>{const w=p.clone().applyMatrix4(o.m.matrixWorld);const d=q1.clone().sub(p1);const t=clamp(w.clone().sub(p1).dot(d)/d.lengthSq(),0,1);dk2=Math.min(dk2,w.distanceTo(p1.clone().addScaledVector(d,t))-fem.r);});});O.knee120gap=dk2;
O.legMass=LEGM;O.linMotorTorque_1000N=1000*0.002/(2*Math.PI*0.85);O.springRad=Math.asin(1)*0+1.03/(30*12*12/1000)*R2D;
}catch(e){O.err=String(e)+e.stack;}const pre=document.createElement('pre');pre.id='RES';pre.textContent=JSON.stringify(O);document.body.appendChild(pre);})();
