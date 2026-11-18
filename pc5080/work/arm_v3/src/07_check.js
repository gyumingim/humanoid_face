
// ================= collision / containment checks (v3: every mechanism mesh, exact primitive inside tests) =================
const TOL=0.3; // mm: penetration below this counts as touching
function bodyOf(o){if(o.userData.ownBody)return o.userData.ownBody;let p=o.parent;while(p){if(p.userData.joint)return p.userData.joint;p=p.parent;}return '세계';}
function bodyNode(o){let p=o.parent;while(p){if(p.userData.joint)return p;p=p.parent;}return null;}
function primInside(pr,l){ // depth (>0 inside) of local point l
  if(pr.t==='box')return Math.min(pr.hx-Math.abs(l.x),pr.hy-Math.abs(l.y),pr.hz-Math.abs(l.z));
  const ax=pr.ax||'y';const a=ax==='x'?l.x:ax==='z'?l.z:l.y;const rad=ax==='x'?Math.hypot(l.y,l.z):ax==='z'?Math.hypot(l.x,l.y):Math.hypot(l.x,l.z);
  if(pr.t==='cyl'){const rr=lerp(pr.r,pr.r2,clamp((a+pr.h/2)/pr.h,0,1));return Math.min(pr.h/2-Math.abs(a),rr-rad);}
  if(pr.t==='ring')return Math.min(pr.h/2-Math.abs(a),rad-pr.ri,pr.ro-rad);
  if(pr.t==='cap'){const t=clamp(l.x/pr.len,0,1);const d=Math.hypot(l.x-t*pr.len,l.y,l.z);return lerp(pr.r0,pr.r1,t)-d;}
  return -1;}
function primSamples(pr){const P=[];
  if(pr.t==='box'){const n=(h)=>Math.max(2,Math.min(10,Math.ceil(2*h/3)));const nx=n(pr.hx),ny=n(pr.hy),nz=n(pr.hz);
    for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++)for(let k=0;k<=nz;k++){if(i>0&&i<nx&&j>0&&j<ny&&k>0&&k<nz)continue;P.push(V(lerp(-pr.hx,pr.hx,i/nx),lerp(-pr.hy,pr.hy,j/ny),lerp(-pr.hz,pr.hz,k/nz)));}}
  else if(pr.t==='cyl'||pr.t==='ring'){const na=Math.max(10,Math.min(32,Math.ceil(2*Math.PI*Math.max(pr.r||pr.ro,1)/3)));const nh=Math.max(1,Math.min(8,Math.ceil(pr.h/4)));
    const radii=pr.t==='ring'?[pr.ri,pr.ro]:[null];const mk=(a,c,s)=>{const ax=pr.ax||'y';return ax==='x'?V(a,c,s):ax==='z'?V(c,s,a):V(c,a,s);};
    for(let j=0;j<=nh;j++){const a=lerp(-pr.h/2,pr.h/2,j/nh);radii.forEach(R0=>{const R=R0===null?lerp(pr.r,pr.r2,j/nh):R0;for(let i=0;i<na;i++){const t=i/na*Math.PI*2;P.push(mk(a,R*Math.cos(t),R*Math.sin(t)));}});}
    [-1,1].forEach(e=>{const R=pr.t==='ring'?(pr.ri+pr.ro)/2:(e<0?pr.r:pr.r2)*0.55;for(let i=0;i<na;i+=2){const t=i/na*Math.PI*2;P.push(mk(e*pr.h/2,R*Math.cos(t),R*Math.sin(t)));}if(pr.t==='cyl')P.push(mk(e*pr.h/2,0,0));});}
  else if(pr.t==='cap'){for(let j=0;j<=8;j++){const x=lerp(0,pr.len,j/8),r=lerp(pr.r0,pr.r1,j/8);for(let i=0;i<12;i++){const t=i/12*Math.PI*2;P.push(V(x,r*Math.cos(t),r*Math.sin(t)));}}P.push(V(-pr.r0,0,0),V(pr.len+pr.r1,0,0));}
  return P;}
let COL=null;
function buildCollision(){
  const items=[];let flex=0,shell=0,none=0;const noneN=[];
  mechMeshes.forEach(m=>{const r=m.userData.role;if(r==='flex'){flex++;return;}if(r==='shellEnv'){shell++;return;}
    const pr=m.userData.prim;if(!pr){none++;noneN.push(m.name||m.geometry.type);return;}
    m.geometry.computeBoundingBox();items.push({m,pr,role:r,name:m.name||'?',body:bodyOf(m),node:bodyNode(m),loc:primSamples(pr),bb:m.geometry.boundingBox.clone(),linkOf:m.userData.linkOf||null});});
  COL={items,flex,shell,none,noneN,total:mechMeshes.length};return COL;}
function pBody(n){return n.userData.parentBody||bodyNode(n);}
function adjacent(a,b){if(!a.node||!b.node)return false;return pBody(a.node)===b.node||pBody(b.node)===a.node||a.node===b.node;}
const _bA=new THREE.Box3(),_v=new THREE.Vector3(),_inv=new THREE.Matrix4();
function rigidPairs(maxList){
  const it=COL.items;it.forEach(o=>{o.m.updateMatrixWorld();o.wb=o.bb.clone().applyMatrix4(o.m.matrixWorld);o.inv=null;});
  const out=[];let count=0;
  for(let i=0;i<it.length;i++){const a=it[i];for(let j=i+1;j<it.length;j++){const b=it[j];
    const same=a.body===b.body;
    if(a.role==='pin'||b.role==='pin'){const p=a.role==='pin'?a:b,q=p===a?b:a;if(same||adjacent(p,q)||p.linkOf===q.m||q.role==='pin'&&same)continue;}
    else if(same&&a.role!=='part'&&b.role!=='part')continue;
    if(!a.wb.intersectsBox(b.wb))continue;
    let dep=0;
    const test=(x,y)=>{if(!y.inv)y.inv=new THREE.Matrix4().copy(y.m.matrixWorld).invert();for(const l of x.loc){_v.copy(l).applyMatrix4(x.m.matrixWorld);if(!y.wb.containsPoint(_v))continue;_v.applyMatrix4(y.inv);const d=primInside(y.pr,_v);if(d>dep)dep=d;}};
    test(a,b);test(b,a);
    if(dep>TOL){count++;if(out.length<(maxList||40))out.push({n:a.name+'↔'+b.name,d:dep});}}}
  out.sort((x,y)=>y.d-x.d);return {count,list:out};}
// self-test: three deliberate overlaps must be detected (box–box across bodies, x-axis cylinder vs box, ring vs box)
function selfTest(){const added=[];
  const t1=box(10,10,10,M.test,fore,V(-163,0,22),'시험상자1','struct');t1.userData.ownBody='시험1';added.push(t1);
  const t2=cyl(6,20,M.test,elbowG,V(UA_LEN-UA_LEN+0,0,0),'x',12,undefined,'시험원통x','struct');t2.position.set(-20,0,30);t2.userData.ownBody='시험2';added.push(t2);
  const t3=box(4,4,4,M.test,rotG,V(125,0,20),'시험상자3','struct');t3.userData.ownBody='시험3';added.push(t3); // inside elbow QDD rim (cyl axis y r 39)
  const save=Object.assign({},S);Object.assign(S,ZERO,{elbow:0});setJoints();scene.updateMatrixWorld(true);
  // t2: x-axis cylinder at elbowG(-20,0,30) → in rotG (280,0,40): place a probe box there that only an axis-correct test will hit
  const t4=box(4,4,4,M.test,rotG,V(UA_LEN-12,0,HE+34.5),'시험상자4','struct');t4.userData.ownBody='시험4';added.push(t4);
  buildCollision();scene.updateMatrixWorld(true);const r=rigidPairs(400);
  const hit=n=>r.list.some(p=>p.n.includes(n));const res={box:hit('시험상자1'),cylX:r.list.some(p=>p.n.includes('시험원통x')&&p.n.includes('시험상자4')),inQDD:hit('시험상자3')};
  added.forEach(m=>{m.parent.remove(m);mechMeshes.splice(mechMeshes.indexOf(m),1);});buildCollision();Object.assign(S,save);setJoints();scene.updateMatrixWorld(true);
  return res;}
// ---------- skin containment (nearest vertex + normal; ±1 mm) ----------
function coverData(name){let m=null,L=LBSN[name];if(L)m=L.m;else m=name==='torso'?torsoShell:name==='cap'?shirtCap:name==='sleeve'?sleeve:null;if(!m||!m.visible&&!L)return null;
  const pa=m.geometry.attributes.position,na=m.geometry.attributes.normal;const n=pa.count;const P=new Float32Array(n*3),N=new Float32Array(n*3);
  if(L){P.set(pa.array);N.set(na.array);}else{m.updateMatrixWorld();const nm=new THREE.Matrix3().getNormalMatrix(m.matrixWorld);const v=new THREE.Vector3();for(let i=0;i<n;i++){v.fromBufferAttribute(pa,i).applyMatrix4(m.matrixWorld);P[i*3]=v.x;P[i*3+1]=v.y;P[i*3+2]=v.z;v.fromBufferAttribute(na,i).applyMatrix3(nm).normalize();N[i*3]=v.x;N[i*3+1]=v.y;N[i*3+2]=v.z;}}
  const cs=6,grid=new Map();const key=(x,y,z)=>x+','+y+','+z;for(let i=0;i<n;i++){const k=key(Math.floor(P[i*3]/cs),Math.floor(P[i*3+1]/cs),Math.floor(P[i*3+2]/cs));let a=grid.get(k);if(!a)grid.set(k,a=[]);a.push(i);}
  return {P,N,grid,cs,key,name};}
function sdCover(C,p){const cx=Math.floor(p.x/C.cs),cy=Math.floor(p.y/C.cs),cz=Math.floor(p.z/C.cs);let best=1e18,bi=-1;
  for(let r=0;r<=6;r++){for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)for(let k=-r;k<=r;k++){if(Math.max(Math.abs(i),Math.abs(j),Math.abs(k))!==r)continue;const a=C.grid.get(C.key(cx+i,cy+j,cz+k));if(!a)continue;
      for(const q of a){const d=(C.P[q*3]-p.x)**2+(C.P[q*3+1]-p.y)**2+(C.P[q*3+2]-p.z)**2;if(d<best){best=d;bi=q;}}}
    if(bi>=0&&Math.sqrt(best)<(r)*C.cs)break;}
  if(bi<0||Math.sqrt(best)>6*C.cs){for(let q=0;q<C.P.length/3;q+=2){const d=(C.P[q*3]-p.x)**2+(C.P[q*3+1]-p.y)**2+(C.P[q*3+2]-p.z)**2;if(d<best){best=d;bi=q;}}}
  if(bi<0)return 99;return (p.x-C.P[bi*3])*C.N[bi*3]+(p.y-C.P[bi*3+1])*C.N[bi*3+1]+(p.z-C.P[bi*3+2])*C.N[bi*3+2];}
function coversFor(body){if(/몸통|어깨|회전전/.test(body))return ['torso','cap','sleeve','upper'];if(body==='위팔')return ['upper','sleeve','forearm'];if(body==='팔꿈치요크')return ['upper','forearm'];
  if(body==='아래팔')return ['forearm'];if(body==='손목링')return ['forearm','palm'];if(body==='손'||body==='손목굽힘')return ['palm','forearm','thumb'].concat(FINGERS.map(f=>'finger_'+f.key));
  if(/엄지/.test(body))return ['thumb','palm'];const f=FINGERS.find(f=>body.startsWith(f.name));return f?['finger_'+f.key,'palm']:['forearm'];}
function containCheck(){const cache={};const get=n=>cache[n]!==undefined?cache[n]:(cache[n]=coverData(n));
  const worst={};let fails=0,tot=0;const failN={};
  COL.items.forEach(o=>{const covs=coversFor(o.body).map(get).filter(Boolean);if(!covs.length)return;let fa=o.m.parent,inF=false;while(fa){if(fa.userData.finger)inF=true;fa=fa.parent;}const isF=inF||/검지|중지|약지|소지|엄지/.test(o.body);const margin=isF?2:3;
    const step=Math.max(1,Math.floor(o.loc.length/40));let w=-99;
    for(let i=0;i<o.loc.length;i+=step){_v.copy(o.loc[i]).applyMatrix4(o.m.matrixWorld);let s=99;for(const C of covs){s=Math.min(s,sdCover(C,_v));if(s<-margin)break;}w=Math.max(w,s);}
    tot++;const reg=isF?'손가락':o.body;if(worst[reg]===undefined||w>worst[reg].s)worst[reg]={s:w,n:o.name};if(w>-margin){fails++;failN[o.name]=Math.max(failN[o.name]||-99,w);}});
  return {fails,tot,worst,failN};}
// skin–skin: thumb vs fingers, fingers vs palm, arm vs torso, elbow residual
function skinSkin(){const res={};const get=n=>coverData(n);
  const pen=(srcName,dstName,filter,step)=>{const L=LBSN[srcName];const C=get(dstName);if(!L||!C)return 0;const a=L.m.geometry.attributes.position.array;let mx=0;for(let k=0;k<a.length;k+=3*(step||2)){if(filter&&!filter(L.loc[k]))continue;_v.set(a[k],a[k+1],a[k+2]);const s=sdCover(C,_v);if(s<0&&-s<25)mx=Math.max(mx,-s);}return mx;};
  let th=0;FINGERS.forEach(f=>{th=Math.max(th,pen('thumb','finger_'+f.key,x=>x>THUMB.Lmc-6,2));});res.thumbFinger=th;
  let fp=0;FINGERS.forEach(f=>{fp=Math.max(fp,pen('finger_'+f.key,'palm',x=>x>f.L[0]+2,2));});res.fingerPalm=fp;
  let ff=0;for(let i=0;i<3;i++)ff=Math.max(ff,pen('finger_'+FINGERS[i].key,'finger_'+FINGERS[i+1].key,x=>x>8,2));res.fingerFinger=ff;
  res.torso=Math.max(pen('upper','torso',x=>x>150,3),pen('forearm','torso',null,3),pen('palm','torso',null,4));
  res.elbow=pen('forearm','upper',x=>x<-130&&x>-229,2);res.elbowComp=ELB.comp;return res;}
// sheaths & cables: inside skin, not through solids
function cableCheck(){const solids=COL.items.filter(o=>!/멈춤판|가이드|풀리|드럼|차동|고정|아일릿|축 /.test(o.name)&&o.role!=='pin');
  let hit=0;const hitN={};const tst=(pts,name,r)=>{pts.forEach(p=>{solids.forEach(o=>{if(!o.wb.containsPoint(p))return;if(!o.inv)o.inv=new THREE.Matrix4().copy(o.m.matrixWorld).invert();_v.copy(p).applyMatrix4(o.inv);if(primInside(o.pr,_v)>r+TOL){hit++;hitN[name+'→'+o.name]=1;}});});};
  const dens=(P,step)=>{const c=new THREE.CatmullRomCurve3(P,false,'centripetal');return c.getSpacedPoints(Math.max(4,Math.ceil(c.getLength()/(step||2))));};
  SHE.forEach(o=>tst(dens(o.nodes,2),o.name,SHEATH.od/2-0.3));
  CAB.forEach(c=>{if(c.pts.length>1)tst(dens(c.pts,2),c.name,0.5);});
  WCAB.forEach(w=>tst(dens(w.c.pts,2),w.name,0.5));
  // sheath inside skin (forearm / palm / thumb), margin = sheath radius + 1
  const C=['forearm','palm','thumb'].map(coverData);let out=0,worst=-99;SHE.forEach(o=>o.nodes.forEach((p,i)=>{if(i<2||i>o.N-2)return;let s=99;C.forEach(c=>{s=Math.min(s,sdCover(c,p));});worst=Math.max(worst,s+SHEATH.od/2);if(s>-(SHEATH.od/2+1))out++;}));
  let dL=0,minR=1e9;SHE.forEach(o=>{dL=Math.max(dL,Math.abs(o.len-o.L0));minR=Math.min(minR,o.minR);});
  return {hit,hitN:Object.keys(hitN),out,worst,dL,minR};}
