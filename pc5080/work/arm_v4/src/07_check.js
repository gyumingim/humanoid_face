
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
  const t1=box(10,10,10,M.test,fore,V(-134,0,21),'시험상자1','struct');t1.userData.ownBody='시험1';added.push(t1);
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
  if(/엄지/.test(body))return ['thumb','palm'];if(body==='차동 풀리')return ['palm'];const f=FINGERS.find(f=>body.startsWith(f.name));return f?['finger_'+f.key,'palm']:['forearm'];}
// required depth under the skin: fingers 2, forearm parts inside the shell region (d 23–220) 5 (skin 3 + shell 2), else 3
function marginFor(o,isF,p){if(isF)return 2;if(o.body==='아래팔'||/캐리지/.test(o.body)){const l=fore.worldToLocal(p.clone());if(l.x>-212&&l.x<-15)return 5;}return 3;}
// analytic forearm envelope (fore frame, no bumps): robust where LBS folds the wrist skin (nearest-vertex test unreliable there)
function sdFore(p){const l=fore.worldToLocal(p.clone());if(l.x<-262||l.x>40)return 99;const e=faEnv(l.x);const r=Math.hypot(l.y-e.yc,l.z-e.zc);if(r<1e-6)return -Math.min(e.a,e.b);const kb=1+faBump(l.x,Math.atan2(l.y/e.b,l.z/e.a))/Math.max(e.a,e.b);const k=Math.pow(Math.pow(Math.abs(l.z-e.zc)/(e.a*kb),FA_N)+Math.pow(Math.abs(l.y-e.yc)/(e.b*kb),FA_N),1/FA_N);return r-r/k;}
const FORE_BODIES=/아래팔|손목링|캐리지|^손$/;
// palm skin in the hand frame at rest (the palm is rigid with the hand; only its wrist edge is LBS-blended and folds at large wrist angles)
let PALM_REST=null;function sdPalm(p){if(!PALM_REST){const L=LBSN.palm;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(L.loc),3));g.setIndex(L.m.geometry.index);g.computeVertexNormals();
  const n=g.attributes.position.count,P=g.attributes.position.array,N=g.attributes.normal.array;for(let i=0;i<n;i++){const l=Math.hypot(N[i*3],N[i*3+1],N[i*3+2]);if(!(l>0.5)){const dx=P[i*3]-46,dy=P[i*3+1],dz=P[i*3+2],d=Math.hypot(dx,dy,dz)||1;N[i*3]=dx/d;N[i*3+1]=dy/d;N[i*3+2]=dz/d;}}const cs=6,grid=new Map();const key=(x,y,z)=>x+','+y+','+z;for(let i=0;i<n;i++){const k=key(Math.floor(P[i*3]/cs),Math.floor(P[i*3+1]/cs),Math.floor(P[i*3+2]/cs));let a=grid.get(k);if(!a)grid.set(k,a=[]);a.push(i);}PALM_REST={P,N,grid,cs,key};}
  return sdCover(PALM_REST,hand.worldToLocal(p.clone()));}
function sdUA(p){const l=rotG.worldToLocal(p.clone());if(l.x<-14||l.x>335)return 99;const e=envAt(UA_KEYS,l.x);const r=Math.hypot(l.y,l.z);if(r<1e-6)return -Math.min(e.a,e.b);const kb=1+uaBump(l.x,Math.atan2(l.y/e.b,l.z/e.a))/Math.max(e.a,e.b);const k=Math.pow(Math.pow(Math.abs(l.z)/(e.a*kb),UA_N)+Math.pow(Math.abs(l.y)/(e.b*kb),UA_N),1/UA_N);return r-r/k;}
// fingers / thumb: union of per-phalanx tubes with the drawn skin radius (LBS folds at flexed joints make nearest-vertex tests unreliable)
function tubeSd(g,p,x0,x1,Rf){const l=g.worldToLocal(p.clone());const x=clamp(l.x,x0,x1);const dx=l.x-x;const [ry,rz]=Rf(x);const r=Math.hypot(l.y,l.z);const c=r>1e-6?l.z/r:1,s=r>1e-6?l.y/r:0;const R=1/Math.sqrt((c/rz)**2+(s/ry)**2);
  return dx===0?r-R:Math.hypot(dx,Math.max(r,0))-R;}
function thumbSkinR(x){const L=[THUMB.Lmc,THUMB.L[0],THUMB.L[1]],r=THUMB.rS;let base;if(x<L[0])base=lerp(15.5,r[1]*1.05,sstep(-4,L[0],x));else if(x<L[0]+L[1])base=lerp(r[1],r[2]*1.02,(x-L[0])/L[1])-0.4*Math.sin(Math.PI*(x-L[0])/L[1]);else base=lerp(r[2],r[2]*0.93,(x-L[0]-L[1])/L[2]);return [base*0.88,base];}
function sdFingerKey(p,key){const F=FG[key],f=F.f;const L=f.L;const R=x=>fingerSkinR(f,x);
  return Math.min(tubeSd(F.root,p,-16,0,x=>R(Math.min(x,0))),tubeSd(F.mcp,p,0,L[0],x=>R(x)),tubeSd(F.pip,p,0,L[1],x=>R(L[0]+x)),tubeSd(F.dip,p,0,L[2],x=>R(L[0]+L[1]+x)));}
function sdThumbA(p){const L=[THUMB.Lmc,THUMB.L[0],THUMB.L[1]];return Math.min(tubeSd(TH.mc,p,4,L[0],x=>thumbSkinR(x)),tubeSd(TH.mcpG,p,0,L[1],x=>thumbSkinR(L[0]+x)),tubeSd(TH.ip,p,0,L[2],x=>thumbSkinR(L[0]+L[1]+x)));}
function fingerKeyOf(o){let a=o.m.parent;while(a){if(a.userData.fkey)return a.userData.fkey;a=a.parent;}const f=FINGERS.find(f=>o.body.startsWith(f.name));return f?f.key:null;}
// elbow region (upper arm, yoke, proximal forearm d<85): analytic skin = union of the two limb envelopes, cut by the contact (bisector) plane,
// crease kept ELB_KO from the hinge axis. The LBS mesh folds here, so nearest-vertex tests give garbage (v3 numbers 14 mm were this artefact + real).
function sdElbow(p,side){let s=Math.min(sdUA(p),sdFore(p));if(!ELB.E)return s;const v=p.clone().sub(ELB.E);const ay=v.dot(ELB.yax);v.addScaledVector(ELB.yax,-ay);const rr=v.length();const vm=v.dot(ELB.m),d=v.dot(ELB.n);
  if(vm>0){if(rr>ELB_KO)s=Math.max(s,side<0?d:-d);else s=Math.max(s,rr-ELB_KO);}
  return s;}
function containCheck(){const cache={};const get=n=>cache[n]!==undefined?cache[n]:(cache[n]=coverData(n));
  const worst={};let fails=0,tot=0,outside=0;const failN={},torsoN={},outN={};
  COL.items.forEach(o=>{const covs=coversFor(o.body).map(get).filter(Boolean);if(!covs.length)return;let fa=o.m.parent,inF=false;while(fa){if(fa.userData.finger)inF=true;fa=fa.parent;}const isF=inF||/검지|중지|약지|소지|엄지/.test(o.body);const margin=isF?2:3;
    const step=Math.max(1,Math.floor(o.loc.length/40));let w=-99;
    const elb=/위팔|팔꿈치요크/.test(o.body);
    for(let i=0;i<o.loc.length;i+=step){_v.copy(o.loc[i]).applyMatrix4(o.m.matrixWorld);const mg=marginFor(o,isF,_v);
      if(elb){w=Math.max(w,sdElbow(_v,o.body==='위팔'?-1:1)+mg);continue;}
      if(o.body==='아래팔'&&fore.worldToLocal(_v.clone()).x<-150){w=Math.max(w,sdElbow(_v,1)+mg);continue;}
      if(isF){const fk=fingerKeyOf(o);let s=/엄지/.test(o.body)?sdThumbA(_v):fk?sdFingerKey(_v,fk):99;s=Math.min(s,sdPalm(_v));w=Math.max(w,s+mg);continue;}
      if(o.body==='손'||o.body==='차동 풀리'){const s=Math.min(sdPalm(_v),sdFore(_v),sdThumbA(_v));w=Math.max(w,s+mg);continue;}
      let s=FORE_BODIES.test(o.body)?sdFore(_v):99;for(const C of covs){s=Math.min(s,sdCover(C,_v));if(s<-mg)break;}w=Math.max(w,s+mg);}
    // w = worst (signed distance + required depth): > 0 means too shallow / outside
    const reg=isF?'손가락':o.body;if(o.body==='몸통'){if(w>0)torsoN[o.name]=w;return;}tot++;if(worst[reg]===undefined||w>worst[reg].s)worst[reg]={s:w,n:o.name};if(w>0){fails++;failN[o.name]=Math.max(failN[o.name]||-99,w);}if(w>mgOf(o,isF)){outside++;outN[o.name]=w-mgOf(o,isF);}});
  return {fails,tot,worst,failN,torsoN,outside,outN};}
function mgOf(o,isF){return isF?2:(o.body==='아래팔'||/캐리지/.test(o.body))?5:3;}
// skin–skin: thumb vs fingers, fingers vs palm, arm vs torso, elbow residual
function skinSkin(){const res={};const get=n=>coverData(n);
  const pen=(srcName,dstName,filter,step)=>{const L=LBSN[srcName];const C=get(dstName);if(!L||!C)return 0;const a=L.m.geometry.attributes.position.array;let mx=0;for(let k=0;k<a.length;k+=3*(step||2)){if(filter&&!filter(L.loc[k]))continue;_v.set(a[k],a[k+1],a[k+2]);const s=sdCover(C,_v);if(s<0&&-s<25)mx=Math.max(mx,-s);}return mx;};
  let th=0;FINGERS.forEach(f=>{th=Math.max(th,pen('thumb','finger_'+f.key,x=>x>THUMB.Lmc-6,2));});res.thumbFinger=th;
  let fp=0;FINGERS.forEach(f=>{fp=Math.max(fp,pen('finger_'+f.key,'palm',x=>x>f.L[0]+2,2));});res.fingerPalm=fp;
  let ff=0;for(let i=0;i<3;i++)ff=Math.max(ff,pen('finger_'+FINGERS[i].key,'finger_'+FINGERS[i+1].key,x=>x>8,2));res.fingerFinger=ff;
  res.torso=Math.max(pen('upper','torso',x=>x>150,3),pen('forearm','torso',null,3),pen('palm','torso',null,4));
  res.elbow=pen('forearm','upper',x=>x<-130&&x>-229,2);res.elbowComp=ELB.comp;return res;}
// ---------- cables: through solids, inside skin, cable–cable clearance ----------
const CAB_OK=/가이드|빗|아일릿|스풀|풀리|드럼|아이들러|캐리지|혼|십자|바퀴|롤러대/;
function densePts(P,step){const out=[P[0]];for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i];const n=Math.max(1,Math.ceil(a.distanceTo(b)/(step||1.5)));for(let j=1;j<=n;j++)out.push(a.clone().lerp(b,j/n));}return out;}
function cableCheck(){const solids=COL.items.filter(o=>!CAB_OK.test(o.name)&&o.role!=='pin');solids.forEach(o=>{o.m.updateMatrixWorld();o.wb=o.bb.clone().applyMatrix4(o.m.matrixWorld);o.inv=null;});
  let hit=0;const hitN={};
  const C=['forearm','palm','thumb'].concat(FINGERS.map(f=>'finger_'+f.key)).map(coverData).filter(Boolean);let out=0,worst=-99;const outN={},outP={};
  const D=CAB.filter(c=>c.pts.length>1).map(c=>{const P=c.kind==='spring'?densePts(c.pts,1):densePts(c.pts,1.5);return {c,P};});
  D.forEach(({c,P})=>{P.forEach(p=>{solids.forEach(o=>{if(!o.wb.containsPoint(p))return;if(!o.inv)o.inv=new THREE.Matrix4().copy(o.m.matrixWorld).invert();_v.copy(p).applyMatrix4(o.inv);if(primInside(o.pr,_v)>c.r-0.1+TOL){hit++;hitN[c.name+'→'+o.name]=1;}});
    let s=Math.min(sdFore(p),sdThumbA(p),sdPalm(p));for(const f of FINGERS){if(s<-6)break;s=Math.min(s,sdFingerKey(p,f.key));}const l=fore.worldToLocal(p.clone());const mg=(l.x>-212&&l.x<-15&&l.x<0)?5:c.r+1;const w=s+mg;if(w>worst)worst=w;if(w>0){out++;if(w>(outN[c.name]||0)){outN[c.name]=w;const h=hand.worldToLocal(p.clone());outP[c.name]=[+h.x.toFixed(1),+h.y.toFixed(1),+h.z.toFixed(1),+l.x.toFixed(1)];}}});});
  const cl=cableClear(D);
  return {hit,hitN:Object.keys(hitN),out,outN,outP,worst,clear:cl.min,clearN:cl.n};}
function segDist(ax,ay,az,bx,by,bz,cx,cy,cz,dx,dy,dz){const ux=bx-ax,uy=by-ay,uz=bz-az,vx=dx-cx,vy=dy-cy,vz=dz-cz,wx=ax-cx,wy=ay-cy,wz=az-cz;
  const a=ux*ux+uy*uy+uz*uz,b=ux*vx+uy*vy+uz*vz,c=vx*vx+vy*vy+vz*vz,d=ux*wx+uy*wy+uz*wz,e=vx*wx+vy*wy+vz*wz;const den=a*c-b*b;let s=den>1e-9?clamp((b*e-c*d)/den,0,1):0;let t=c>1e-9?(b*s+e)/c:0;
  if(t<0){t=0;s=a>1e-9?clamp(-d/a,0,1):0;}else if(t>1){t=1;s=a>1e-9?clamp((b-d)/a,0,1):0;}const px=wx+s*ux-t*vx,py=wy+s*uy-t*vy,pz=wz+s*uz-t*vz;return Math.sqrt(px*px+py*py+pz*pz);}
function cableClear(D){let min=99,n='';const bb=D.map(({P})=>{const b=new THREE.Box3().setFromPoints(P);b.expandByScalar(2.5);return b;});
  for(let i=0;i<D.length;i++)for(let j=i+1;j<D.length;j++){const A=D[i],B=D[j];if(A.c.ent===B.c.ent)continue;if(!bb[i].intersectsBox(bb[j]))continue;
    const ra=A.c.r,rb=B.c.r;for(let p=0;p<A.P.length-1;p++){const a=A.P[p],a2=A.P[p+1];if(!bb[j].containsPoint(a)&&!bb[j].containsPoint(a2))continue;
      for(let q=0;q<B.P.length-1;q++){const b=B.P[q],b2=B.P[q+1];const d=segDist(a.x,a.y,a.z,a2.x,a2.y,a2.z,b.x,b.y,b.z,b2.x,b2.y,b2.z)-ra-rb;if(d<min){min=d;n=A.c.name+' / '+B.c.name;}}}}
  return {min,n};}
