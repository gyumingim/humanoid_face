
// ================= bare cables (forearm lanes, palm, thumb) =================
const CAB=[]; // {name, pts: world points (updated), m}
function cabMesh(name,s){const m=new THREE.Mesh(new THREE.BufferGeometry(),s<0?M.flexor:M.extensor);m.frustumCulled=false;dyn.add(m);sheathMeshes.push(m);const o={name,m,pts:[]};CAB.push(o);return o;}
const tube=(m,pts,r,seg)=>{m.geometry.dispose();m.geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,false,'centripetal'),seg||Math.max(8,pts.length*10),r,6,false);};
function arcPts(frame,cx,cy,z,r,a0,a1,n){const P=[];for(let i=0;i<=n;i++){const a=lerp(a0,a1,i/n);P.push(frame.localToWorld(V(cx+r*Math.cos(a),cy+r*Math.sin(a),z)));}return P;}
// forearm lane for a sheathed cable: servo pulley tangent → lane above/below the servo rows → column at the stop plate
const SVKEY={index:'index',middle:'middle',ring:'ringlittle',little:'ringlittle',tflex:'tflex',tA:'tA',tB:'tB'};
function foreLane(o){ // servo pulley tangent → lane (y ±24 over the servo rows) → idler at x −40 → row/column at the stop plate
  const sv=SV[SVKEY[o.key]];const up=sv.up,col=o.a.p.z,row=o.a.p.y;const ly=up?23.5:-23.5;const P=[];
  if(o.key==='ring'||o.key==='little'){const d=DIFF[o.s];const zz=d.z+(o.key==='ring'?-3:3);P.push(V(d.x0+5,-21,zz),V(d.x0+12,-23.5,lerp(zz,col,0.3)));}
  else{const zt=sv.zc+o.s*sv.rs;P.push(V(sv.xs,sv.py,zt),V(sv.xs+8,sv.py,zt));if(sv.cls!=='mi')P.push(V(Math.max(sv.xs+20,-82),ly,lerp(zt,col,0.5)));}
  if(sv.cls!=='mi'){P.push(V(-46,ly*0.85,col));P.push(V(-24,(up?1:-1)*14.5,col));}
  else P.push(V(-20,lerp(sv.py,row,0.5),col));
  P.push(V(-19,row,col),V(-16,row,col));return P;
}
function updateCables(full){
  CAB.length&&CAB.forEach(c=>c.pts=[]);
  if(!CAB.length){SHE.forEach(o=>{o.cf=cabMesh(o.name+' (아래팔)',o.s);o.ch=cabMesh(o.name+' (끝)',o.s);});
    [-1,1].forEach(s=>DIFF[s].main=cabMesh('약지·소지 주 케이블'+(s<0?' 굴곡':' 신전'),s));
    WCAB.forEach(w=>w.c=cabMesh(w.name,w.sy));}
  const vis=explode<0.01;
  // differential carriages move with the mean of ring/little cable displacement
  const disp=(k)=>RF*S[k]*D2R;[-1,1].forEach(s=>{const d=DIFF[s];const m=-s*0.5*(disp('ring')+disp('little'))*0.25;d.g.position.x=d.x0+clamp(m,-4,4);
    const sv=SV.ringlittle;const zt=sv.zc+(s<0?1:-1)*sv.rs;d.main.pts=[V(sv.xs,sv.py,zt),V(sv.xs+6,sv.py,zt),V(d.g.position.x-5,-21,d.z)].map(p=>fore.localToWorld(p));});
  SHE.forEach(o=>{
    solveSheath(o,full?60:25);
    o.cf.pts=foreLane(o).map(p=>fore.localToWorld(p));
    // tail: sheath end → actuator element
    const B=o.nodes[o.N];let tail=[B];const F=FG[o.key];
    if(F){const th=F.th[0];const y=o.s*(RF+0.3);tail.push(F.root.localToWorld(V(-20,y*0.7,-0.95)),F.root.localToWorld(V(-1,y,-0.95)));tail=tail.concat(arcPts(F.root,0,0,-0.95,RF+0.3,o.s*Math.PI/2,o.s*Math.PI/2+(o.s<0?1:-1)*0.5-th,6));}
    else if(o.key==='tflex'){const th=TH.th?TH.th[0]:0;tail.push(TH.mc.localToWorld(V(THUMB.Lmc-1,o.s*(RF_T+0.3),-0.95)));tail=tail.concat(arcPts(TH.mc,THUMB.Lmc,0,-0.95,RF_T+0.3,o.s*Math.PI/2,o.s*Math.PI/2+(o.s<0?1:-1)*0.5-th,6));}
    else{const ax=TH.ax;const isA=o.key==='tA';const g=isA?TH.root:TH.stB;const axL=isA?ax.A:ax.B;const c0=g.localToWorld(isA?ax.A.clone().multiplyScalar(-10):ax.B.clone().multiplyScalar(10));
      const axis=axL.clone().transformDirection(g.matrixWorld);const t=o.nodes[o.N].clone().sub(o.nodes[o.N-1]).normalize();const n=new THREE.Vector3().crossVectors(axis,t).normalize().multiplyScalar(o.s);
      for(let i=0;i<=6;i++){const q=new THREE.Quaternion().setFromAxisAngle(axis,-o.s*i/6*1.2);tail.push(c0.clone().add(n.clone().applyQuaternion(q).multiplyScalar(R_CMC+0.3)));}}
    o.ch.pts=tail;
    if(vis&&full!==false){tube(o.m,o.nodes,SHEATH.od/2,o.N*3);}
  });
  WCAB.forEach(w=>{w.c.pts=w.world();});
  if(full!==false)CAB.forEach(c=>{c.m.visible=vis&&c.pts.length>1;if(c.m.visible)tube(c.m,c.pts,c.name.includes('주')?1.0:0.75);});
  SHE.forEach(o=>o.m.visible=vis);
}
// wrist carpi cables: servo P = palmar-radial ↔ dorsal-ulnar, servo Q = palmar-ulnar ↔ dorsal-radial (pull-pull pairs)
const WCAB=[[-1,1,'wP'],[1,-1,'wP'],[-1,-1,'wQ'],[1,1,'wQ']].map(([sy,sz,k])=>({sy,sz,k,name:'손목 줄 '+(sy<0?'손바닥':'손등')+(sz>0?'·엄지쪽':'·새끼쪽'),nFore:4,
  path(){const sv=SV[k];const zt=sv.zc+sz*sv.rs;const P=[V(sv.xs,sv.py,zt),V(sv.xs+8,sv.py,zt)];if(Math.sign(sv.py)!==sy)P.push(V(-42,sv.py*0.4,sz*(k==='wP'?24:26)));P.push(V(-24,sy*15,sz*(Math.sign(sv.py)!==sy?21:13.5)),V(-12,sy*14,sz*13.5));this.nFore=P.length;P.push(V(0,sy*15.95,sz*13.5),V(sy<0?21:24,sy*9.5,(sy<0?11:13.5)*sz));return P;},
  world(){const p=this.path();const n=p.length;return p.map((q,i)=>i<n-2?fore.localToWorld(q.clone()):i===n-2?wristDevG.localToWorld(q.clone()):hand.localToWorld(q.clone()));}}));
function carpiLen(w){const W=w.world();const n=W.length;const G=W[n-3],R=W[n-2],B=W[n-1];const fr=wristDevG.localToWorld(V(0,0,0));
  // roller acts only when the straight line would pass inside it (cable wraps); otherwise straight
  const dir=B.clone().sub(G);const t=clamp(R.clone().sub(G).dot(dir)/dir.lengthSq(),0,1);const C=G.clone().addScaledVector(dir,t);const rad=R.clone().sub(fr);const cRad=C.clone().sub(fr);
  const ax=V(0,0,1).transformDirection(wristDevG.matrixWorld);rad.addScaledVector(ax,-rad.dot(ax));cRad.addScaledVector(ax,-cRad.dot(ax));
  return cRad.length()<rad.length()?G.distanceTo(R)+R.distanceTo(B):G.distanceTo(B);}
// gravity springs (inside the torso): cam on the flexion hub / on the roll inner shaft -> cable -> vertical extension spring
function updateSpring(){
  const on=document.getElementById('ckSpring').checked&&explode<0.01;springMesh.forEach(m=>m.visible=on);springCable.visible=on;if(!on)return;
  [[FLZ+24,S.sflex,0,15],[BELTZ+8,S.sabd,1,-15]].forEach(([zc,ang,i,x])=>{const L=110+30*Math.sin(ang*D2R);
    const pts=[];const turns=24;for(let j=0;j<=turns*10;j++){const t=j/(turns*10),a=t*turns*Math.PI*2;pts.push(V(x+5*Math.cos(a),-40-L+t*L,zc+5*Math.sin(a)));}
    springMesh[i].geometry.dispose();springMesh[i].geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),turns*16,0.9,5,false);});
  const c1=[V(15,-GC.camR,FLZ-15.5),V(15,-GC.camR-4,FLZ+4),V(15,-38,FLZ+24)].map(p=>torso.localToWorld(p));
  springCable.geometry.dispose();springCable.geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c1,false,'centripetal'),30,0.9,5,false);
}
function update(light){
  explodeList.forEach(([o,b])=>o.position.copy(b));
  setJoints();scene.updateMatrixWorld(true);
  updateCables(!light);updateSpring();
  if(explode>0){explodeList.forEach(([o,b,off])=>o.position.copy(b).addScaledVector(off,explode));scene.updateMatrixWorld(true);}
  if(mode!=='exploded')deformSkin();
  cup.visible=showCup&&explode<0.01;
  if(!light)scheduleChecks();
}
