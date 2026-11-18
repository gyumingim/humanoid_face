// Independent review harness for torso3d v1 (read-only on project; runs on a scratch copy)
(function(){
const OUT={};const T0=Date.now();
const RV=(location.hash.match(/rv=([a-z0-9,]+)/)||[,'all'])[1].split(',');
const want=k=>RV.includes('all')||RV.includes(k);
function setPose(e){Object.assign(S,{twist:0,flex:0,side:0,shL:0,shR:0,breath:0},e);limitPose(S);applyPose();scene.updateMatrixWorld(true);}
let seed=12345;function rnd(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
function randPose(){const e={};SL.forEach(([k,,a,b])=>{e[k]=a+(b-a)*rnd();});return e;}
const r1=v=>Math.round(v*10)/10;

// ---------- mesh identity ----------
const frOf=m=>{let o=m;while(o){for(const k in FR)if(FR[k]===o)return k;if(o===dyn)return 'dyn';o=o.parent;}return 'W';};
setPose({});
const MECH=mechMeshes.filter(m=>m!==cgM&&m!==cgM2);
MECH.forEach((m,i)=>{
  let nm=null;const o=OBB.find(o=>o.m===m);if(o)nm=o.name;
  if(!nm){const l=labels.find(l=>l.obj===m);if(l)nm=l.txt.slice(0,22);}
  if(m===LINM[0].motor)nm='리니어 모터 좌';if(m===LINM[1].motor)nm='리니어 모터 우';
  if(m===LINM[0].house)nm='리니어 몸체 좌';if(m===LINM[1].house)nm='리니어 몸체 우';
  if(m===LINM[0].rod)nm='리니어 로드 좌';if(m===LINM[1].rod)nm='리니어 로드 우';
  if(m===LINM[0].belt)nm='리니어 벨트 좌';if(m===LINM[1].belt)nm='리니어 벨트 우';
  SHM.forEach((s,k)=>{if(m===s.house)nm='으쓱 몸체 '+k;if(m===s.rod)nm='으쓱 로드 '+k;});
  shCab.forEach((s,k)=>{if(m===s)nm='으쓱 케이블 '+k;});
  harnMeshes.forEach((s,k)=>{if(m===s)nm='배선:'+HARN[k].name;});
  m.geometry.computeBoundingBox();const c=m.geometry.boundingBox.getCenter(V(0,0,0)).applyMatrix4(m.matrixWorld);const sz=m.geometry.boundingBox.getSize(V(0,0,0));
  const fr=frOf(m);
  m.userData.fr=fr;m.userData.ghost=(m.material===M.ghost);
  m.userData.rid=(nm||m.geometry.type.replace('Geometry','').replace('Buffer','Custom'))+'['+fr+'@'+[c.x,c.y,c.z].map(v=>Math.round(v)).join(',')+']';
  m.userData.sheet=(m.geometry.type==='BufferGeometry'&&fr!=='dyn');   // open surfaces (iliac wing, scapula)
});
OUT.counts={mech:MECH.length,obb:OBB.length,caps:CAPS.length,ghost:MECH.filter(m=>m.userData.ghost).length,
  registered:MECH.filter(m=>OBB.some(o=>o.m===m)).length};

// ---------- geometry helpers ----------
function worldTris(m){ // returns Float64Array of triangles in world coords
  const g=m.geometry,pa=g.attributes.position,ix=g.index?g.index.array:null;const n=ix?ix.length:pa.count;const out=new Float64Array(n*3);const v=V(0,0,0);
  m.updateMatrixWorld();
  for(let i=0;i<n;i++){const k=ix?ix[i]:i;v.fromBufferAttribute(pa,k).applyMatrix4(m.matrixWorld);out[3*i]=v.x;out[3*i+1]=v.y;out[3*i+2]=v.z;}
  return out;}
function worldVerts(m,withCentroids){const g=m.geometry,pa=g.attributes.position;const out=[];const v=V(0,0,0);m.updateMatrixWorld();
  for(let i=0;i<pa.count;i++){out.push(v.fromBufferAttribute(pa,i).applyMatrix4(m.matrixWorld).clone());}
  if(withCentroids){const t=worldTris(m);for(let i=0;i<t.length;i+=9)out.push(V((t[i]+t[i+3]+t[i+6])/3,(t[i+1]+t[i+4]+t[i+7])/3,(t[i+2]+t[i+5]+t[i+8])/3));}
  return out;}
// parity test of point p against triangle soup T along axis ax (0,1,2)
function parity(T,p,ax){const a=(ax+1)%3,b=(ax+2)%3;const pa=p.getComponent(a)+1.37e-4,pb=p.getComponent(b)+2.11e-4,pc=p.getComponent(ax);let c=0;
  for(let i=0;i<T.length;i+=9){const a0=T[i+a],b0=T[i+b],a1=T[i+3+a],b1=T[i+3+b],a2=T[i+6+a],b2=T[i+6+b];
    const d=(b1-b2)*(a0-a2)+(a2-a1)*(b0-b2);if(Math.abs(d)<1e-12)continue;
    const l0=((b1-b2)*(pa-a2)+(a2-a1)*(pb-b2))/d,l1=((b2-b0)*(pa-a2)+(a0-a2)*(pb-b2))/d,l2=1-l0-l1;
    if(l0<0||l1<0||l2<0)continue;const x=l0*T[i+ax]+l1*T[i+3+ax]+l2*T[i+6+ax];if(x>pc)c++;}
  return c&1;}
function insideSolid(T,p){return parity(T,p,0)&&parity(T,p,1)&&parity(T,p,2);}
const _tri=new THREE.Triangle(),_cp=V(0,0,0);
function distToTris(T,p){let d=1e9;for(let i=0;i<T.length;i+=9){_tri.a.set(T[i],T[i+1],T[i+2]);_tri.b.set(T[i+3],T[i+4],T[i+5]);_tri.c.set(T[i+6],T[i+7],T[i+8]);_tri.closestPointToPoint(p,_cp);const q=_cp.distanceToSquared(p);if(q<d)d=q;}return Math.sqrt(d);}

// ---------- independent skin tester (actual deformed meshes, no toRest / analytic model) ----------
function buildSkin(){
  // solids: torso skin; each stub + its cut disc
  const groups=[];const sm=skinMeshes.filter(m=>m!==skin);
  for(let i=0;i<sm.length;i+=2){const a=worldTris(sm[i]),b=worldTris(sm[i+1]);const t=new Float64Array(a.length+b.length);t.set(a);t.set(b,a.length);groups.push(t);}
  groups.push(worldTris(skin));
  // yz grid for +x parity, 3D hash for distance
  const CY=8,solids=groups.map(T=>{const grid=new Map();
    for(let i=0;i<T.length;i+=9){const y0=Math.floor(Math.min(T[i+1],T[i+4],T[i+7])/CY),y1=Math.floor(Math.max(T[i+1],T[i+4],T[i+7])/CY),z0=Math.floor(Math.min(T[i+2],T[i+5],T[i+8])/CY),z1=Math.floor(Math.max(T[i+2],T[i+5],T[i+8])/CY);
      for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++){const k=y*4096+z;let a=grid.get(k);if(!a){a=[];grid.set(k,a);}a.push(i);}}
    return {T,grid};});
  const CD=14,h3=new Map();
  function insS(s,p){const py=p.y+1.37e-3,pz=p.z+2.11e-3;const a=s.grid.get(Math.floor(py/CY)*4096+Math.floor(pz/CY));if(!a)return false;const T=s.T;let c=0;
    for(const i of a){const a0=T[i+1],b0=T[i+2],a1=T[i+4],b1=T[i+5],a2=T[i+7],b2=T[i+8];const d=(b1-b2)*(a0-a2)+(a2-a1)*(b0-b2);if(Math.abs(d)<1e-12)continue;
      const l0=((b1-b2)*(py-a2)+(a2-a1)*(pz-b2))/d,l1=((b2-b0)*(py-a2)+(a0-a2)*(pz-b2))/d,l2=1-l0-l1;if(l0<0||l1<0||l2<0)continue;if(l0*T[i]+l1*T[i+3]+l2*T[i+6]>p.x)c++;}
    return !!(c&1);}
  const _cen=V(0,0,0);
  solids.forEach((s,si)=>{const T=s.T;for(let i=0;i<T.length;i+=9){_cen.set((T[i]+T[i+3]+T[i+6])/3,(T[i+1]+T[i+4]+T[i+7])/3,(T[i+2]+T[i+5]+T[i+8])/3);
    if(solids.some((o,oi)=>oi!==si&&insS(o,_cen)))continue;const lo=[0,1,2].map(c=>Math.floor(Math.min(T[i+c],T[i+3+c],T[i+6+c])/CD)),hi=[0,1,2].map(c=>Math.floor(Math.max(T[i+c],T[i+3+c],T[i+6+c])/CD));
    for(let x=lo[0];x<=hi[0];x++)for(let y=lo[1];y<=hi[1];y++)for(let z=lo[2];z<=hi[2];z++){const k=(x+500)*1e6+(y+500)*1e3+(z+500);let a=h3.get(k);if(!a){a=[];h3.set(k,a);}a.push(si,i);}}});
  function inside(p){const py=p.y+1.37e-3,pz=p.z+2.11e-3;const k=Math.floor(py/CY)*4096+Math.floor(pz/CY);
    for(const s of solids){const a=s.grid.get(k);if(!a)continue;const T=s.T;let c=0;
      for(const i of a){const a0=T[i+1],b0=T[i+2],a1=T[i+4],b1=T[i+5],a2=T[i+7],b2=T[i+8];const d=(b1-b2)*(a0-a2)+(a2-a1)*(b0-b2);if(Math.abs(d)<1e-12)continue;
        const l0=((b1-b2)*(py-a2)+(a2-a1)*(pz-b2))/d,l1=((b2-b0)*(py-a2)+(a0-a2)*(pz-b2))/d,l2=1-l0-l1;if(l0<0||l1<0||l2<0)continue;
        if(l0*T[i]+l1*T[i+3]+l2*T[i+6]>p.x)c++;}
      if(c&1)return true;}
    return false;}
  function dist(p){ // distance to nearest skin surface, capped at CD
    const cx=Math.floor(p.x/CD),cy=Math.floor(p.y/CD),cz=Math.floor(p.z/CD);let d=CD*CD;
    for(let x=cx-1;x<=cx+1;x++)for(let y=cy-1;y<=cy+1;y++)for(let z=cz-1;z<=cz+1;z++){const a=h3.get((x+500)*1e6+(y+500)*1e3+(z+500));if(!a)continue;
      for(let j=0;j<a.length;j+=2){const T=solids[a[j]].T,i=a[j+1];_tri.a.set(T[i],T[i+1],T[i+2]);_tri.b.set(T[i+3],T[i+4],T[i+5]);_tri.c.set(T[i+6],T[i+7],T[i+8]);_tri.closestPointToPoint(p,_cp);const q=_cp.distanceToSquared(p);if(q<d)d=q;}}
    return Math.sqrt(d);}
  return {inside,dist};}
function skinReport(includeGhost){ // per mesh: outside vertex count / max protrusion, min clearance of inside vertices
  const sk=buildSkin();const res=[];
  MECH.forEach(m=>{if(!m.visible)return;if(m.userData.ghost&&!includeGhost)return;const vs=worldVerts(m,false);let out=0,maxOut=0,minIn=99;
    vs.forEach(p=>{const ins=sk.inside(p),d=sk.dist(p);if(!ins){out++;if(d>maxOut)maxOut=d;}else if(d<minIn)minIn=d;});
    res.push({id:m.userData.rid,n:vs.length,out,maxOut:r1(maxOut),minIn:r1(minIn),ghost:m.userData.ghost});});
  return res;}

// ---------- independent mech-mech interference ----------
function aabbOf(vs){const b=new THREE.Box3();vs.forEach(p=>b.expandByPoint(p));return b;}
function mechPairs(opts){ // opts.sameFrame: include same-frame pairs
  const items=MECH.filter(m=>m.visible&&!m.userData.ghost).map(m=>{const vs=worldVerts(m,true);return {m,vs,bb:aabbOf(vs),T:null};});
  const hits=[];
  for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++){const A=items[i],B=items[j];
    const fa=A.m.userData.fr,fb=B.m.userData.fr;const same=(fa===fb&&fa!=='dyn');
    if(same&&!opts.sameFrame)continue;if(!A.bb.intersectsBox(B.bb))continue;
    if(!A.T)A.T=worldTris(A.m);if(!B.T)B.T=worldTris(B.m);
    let depth=0,n=0;
    if(!B.m.userData.sheet)for(const p of A.vs){if(!B.bb.containsPoint(p))continue;if(insideSolid(B.T,p)){n++;const d=Math.min(distToTris(B.T,p),distToTris(A.T,p)+99);if(d>depth)depth=d;}}
    if(!A.m.userData.sheet)for(const p of B.vs){if(!A.bb.containsPoint(p))continue;if(insideSolid(A.T,p)){n++;const d=distToTris(A.T,p);if(d>depth)depth=d;}}
    if(n&&depth>=(opts.minDepth||1))hits.push({a:A.m.userData.rid,b:B.m.userData.rid,depth:r1(depth),n,same});}
  hits.sort((x,y)=>y.depth-x.depth);return hits;}

// =================== TESTS ===================
// T1 page audit reproduction
if(want('audit')){
  setPose({});runChecks();const c0=CHK;
  OUT.stand={cross:c0.cross.length,cap:c0.capHit.length,stat:c0.stat.length,skinOut:c0.skinOutN,skinPts:c0.skinPts,worstGap:r1(c0.worstGap),meshOut:c0.meshOutN,harn:c0.harnOut,ghostOut:c0.ghostOut,lin:c0.lin.map(r1),sh:c0.sh.map(r1),strain:[+c0.strainMin.toFixed(2),+c0.strainMax.toFixed(2)]};
  runAudit();OUT.audit={tot:lastAudit.tot,n:lastAudit.n};
  // per pose strain
  const ex=[{flex:45},{flex:50},{flex:50,side:25},{twist:-35,flex:50,side:-25},{twist:35,flex:50},{flex:-25},{side:25},{twist:35}];
  OUT.strain=ex.map(e=>{setPose(e);const c=runChecks();return [JSON.stringify(e),+c.strainMin.toFixed(2),+c.strainMax.toFixed(2)];});
  const tor=comOf(FM,massList(null));setPose({});const t2=comOf(FM,massList(null)),f2c=comOf(FM,massList('A'));
  OUT.mass={torso:r1(t2.m),cg:[t2.c.x,t2.c.y,t2.c.z].map(r1),full:r1(f2c.m),cgFull:[f2c.c.x,f2c.c.y,f2c.c.z].map(r1),skinArea:+(SKINAREA/1e6).toFixed(3),skinKg:r1(SKIN_KG(SKINAREA))};
}
// T2 random poses with the page's own checks
if(want('rand')){
  const N=150;const tally={N,anyFail:0,cross:0,cap:0,skin:0,mesh:0,harn:0,lin:0,sh:0,strainLt03:0,strainLt06:0,stretchGt16:0};const names={};const ex=[];
  for(let i=0;i<N;i++){const e=randPose();setPose(e);const c=runChecks();
    const bad=c.cross.length+c.capHit.length+c.skinOutN+c.meshOutN+c.harnOut+(c.linOK?0:1)+(c.shOK?0:1);
    if(bad){tally.anyFail++;if(ex.length<6)ex.push({pose:Object.fromEntries(Object.entries(S).map(([k,v])=>[k,Math.round(v)])),what:[].concat(c.cross,c.capHit,c.skinOut,c.meshOut).slice(0,4)});}
    if(c.cross.length)tally.cross++;if(c.capHit.length)tally.cap++;if(c.skinOutN)tally.skin++;if(c.meshOutN)tally.mesh++;if(c.harnOut)tally.harn++;if(!c.linOK)tally.lin++;if(!c.shOK)tally.sh++;
    if(c.strainMin<0.3)tally.strainLt03++;if(c.strainMin<0.6)tally.strainLt06++;if(c.strainMax>1.6)tally.stretchGt16++;
    [].concat(c.cross,c.capHit,c.skinOut).forEach(n=>names[n]=(names[n]||0)+1);}
  OUT.rand={tally,names:Object.entries(names).sort((a,b)=>b[1]-a[1]).slice(0,15),ex};
  // corners
  const ct={N:0,anyFail:0,strainLt03:0};const cn={};
  for(const tw of[-35,35])for(const fl of[-25,50])for(const sd of[-25,25])for(const a of[-5,15])for(const b of[-5,15])for(const br of[0,100]){setPose({twist:tw,flex:fl,side:sd,shL:a,shR:b,breath:br});const c=runChecks();ct.N++;
    const bad=c.cross.length+c.capHit.length+c.skinOutN+c.meshOutN+c.harnOut+(c.linOK?0:1)+(c.shOK?0:1);if(bad)ct.anyFail++;if(c.strainMin<0.3)ct.strainLt03++;
    [].concat(c.cross,c.capHit,c.skinOut,c.meshOut).forEach(n=>cn[n]=(cn[n]||0)+1);}
  OUT.corners={ct,names:Object.entries(cn).sort((a,b)=>b[1]-a[1]).slice(0,12)};
}
// T3 independent skin test on actual meshes
if(want('skin')){
  const poses=[['stand',{}],['bow45',{flex:45}],['flex50',{flex:50}],['back',{flex:-25}],['side25',{side:25}],['twist35',{twist:35}],['shrug15',{shL:15,shR:15}],['shrug-5',{shL:-5,shR:-5}],['breath100',{breath:100}],
    ['tw35f50',{twist:35,flex:50}],['tw-35f50s-25',{twist:-35,flex:50,side:-25}],['f-25s15tw35',{twist:35,flex:-25,side:15}]];
  OUT.skin={};
  poses.forEach(([n,e])=>{setPose(e);const r=skinReport(true);
    const out=r.filter(x=>x.out>0&&!x.ghost).sort((a,b)=>b.maxOut-a.maxOut);
    const thin=r.filter(x=>!x.ghost&&x.out===0&&x.minIn<4).sort((a,b)=>a.minIn-b.minIn);
    OUT.skin[n]={outMeshes:out.length,outTop:out.slice(0,10).map(x=>x.id+' out '+x.out+'/'+x.n+' max '+x.maxOut),thinLt4:thin.length,thinTop:thin.slice(0,n==='stand'?25:8).map(x=>x.id+' '+x.minIn),
      ghost:r.filter(x=>x.ghost).map(x=>x.id+' out '+x.out+'/'+x.n+' max '+x.maxOut)};});
  // random poses: independent skin protrusion
  seed=777;const N=40;let fail=0;const nm={};let worst=0;
  for(let i=0;i<N;i++){setPose(randPose());const r=skinReport(false).filter(x=>x.out>0&&x.maxOut>=1);if(r.length)fail++;r.forEach(x=>{const k=x.id.replace(/@.*$/,'');nm[k]=Math.max(nm[k]||0,x.maxOut);worst=Math.max(worst,x.maxOut);});}
  OUT.skinRand={N,fail,worst,names:Object.entries(nm).sort((a,b)=>b[1]-a[1]).slice(0,15)};
}
// T3b dependence on the assumed belly bulge
if(want('bulge')){
  const orig=bulgeAmp;const res={};
  for(const [n,e] of [['bow45',{flex:45}],['flex50',{flex:50}],['f50s25',{flex:50,side:25}],['side25',{side:25}],['back',{flex:-25}]]){
    bulgeAmp=orig;setPose(e);let c=runChecks();const withB=[c.skinOutN,c.meshOutN,r1(c.worstGap)];
    bulgeAmp=function(){return [0,0,0,0];};setPose(e);c=runChecks();res[n]={withBulge:withB,noBulge:[c.skinOutN,c.meshOutN,c.skinOut.slice(0,5),c.meshOut.slice(0,4)]};}
  bulgeAmp=orig;setPose({});OUT.bulge=res;
}
// T4 independent mech-mech
if(want('mech')||want('mechr')){
  setPose({});if(want('mech'))OUT.mechStandAll=mechPairs({sameFrame:true,minDepth:1.5}).slice(0,60).map(h=>h.a+' × '+h.b+' : '+h.depth+' mm'+(h.same?' (same)':''));
  const poses=[['bow45',{flex:45}],['flex50',{flex:50}],['back',{flex:-25}],['side25',{side:25}],['twist35',{twist:35}],['shrug15',{shL:15,shR:15}],['shrug-5',{shL:-5,shR:-5}],['f50s25',{flex:50,side:25}],['tw35f50',{twist:35,flex:50}],['f-25s15tw-35',{twist:-35,flex:-25,side:15}],['breath100',{breath:100}]];
  OUT.mechCross={};const base=new Set(mechPairs({sameFrame:false,minDepth:1}).map(h=>(h.a+' × '+h.b).replace(/@[-0-9,]+/g,'')));
  OUT.mechCrossStand=[...base];
  poses.forEach(([n,e])=>{setPose(e);const h=mechPairs({sameFrame:false,minDepth:1});
    OUT.mechCross[n]=h.slice(0,30).map(x=>{const k=(x.a+' × '+x.b).replace(/@[-0-9,]+/g,'');return (base.has(k)?'':'NEW ')+k+' : '+x.depth;});});
  seed=4242;const N=40;let fail=0;const nm={},cnt={};
  for(let i=0;i<N;i++){setPose(randPose());const h=mechPairs({sameFrame:false,minDepth:1}).filter(x=>!base.has((x.a+' × '+x.b).replace(/@[-0-9,]+/g,''))&&!/배선/.test(x.a+x.b));if(h.length)fail++;h.forEach(x=>{const k=(x.a+' × '+x.b);nm[k]=Math.max(nm[k]||0,x.depth);cnt[k]=(cnt[k]||0)+1;});}
  OUT.mechRandCnt=Object.entries(cnt).sort((a,b)=>b[1]-a[1]).slice(0,25);
  OUT.mechRand={N,fail,names:Object.entries(nm).sort((a,b)=>b[1]-a[1]).slice(0,25)};
}
// T5 kinematics / forces on a fine grid
if(want('kin')){
  const R={Lmin:1e9,Lmax:-1e9,armF:1e9,armS:1e9,armFat:'',armSat:'',LminNoLim:1e9,LmaxNoLim:-1e9};
  for(let f=-25;f<=50;f+=2.5)for(let s=-25;s<=25;s+=2.5){const P={tw:0,f1:f/2,s1:s/2,f2:f/2,s2:s/2,eL:0,eR:0};const Ls=linLen(P);
    R.LminNoLim=Math.min(R.LminNoLim,...Ls);R.LmaxNoLim=Math.max(R.LmaxNoLim,...Ls);
    if(Math.abs(s)>sideLim(f))continue;R.Lmin=Math.min(R.Lmin,...Ls);R.Lmax=Math.max(R.Lmax,...Ls);const J=linJac(P);
    const af=Math.min(Math.abs(J.flex[0]),Math.abs(J.flex[1]))*1000,as=Math.min(Math.abs(J.side[0]),Math.abs(J.side[1]))*1000;
    if(af<R.armF){R.armF=af;R.armFat=f+','+s;}if(as<R.armS){R.armS=as;R.armSat=f+','+s;}}
  // twist effect on length
  const L0=linLen({tw:0,f1:20,s1:10,f2:20,s2:10,eL:0,eR:0}),L1=linLen({tw:35,f1:20,s1:10,f2:20,s2:10,eL:0,eR:0});R.twistDL=r1(Math.max(Math.abs(L0[0]-L1[0]),Math.abs(L0[1]-L1[1])));
  Object.keys(R).forEach(k=>{if(typeof R[k]==='number')R[k]=r1(R[k]);});OUT.kin=R;
  // direct gravity torque check at flex 50, scenario B (independent of dPot): torque about J1 and J2 x-axes
  const L=massList('B');const P={tw:0,f1:25,s1:0,f2:25,s2:0,eL:0,eR:0};const F=frameMats(P);
  const j1=J1.clone().applyMatrix4(F.T),j2=J2.clone().applyMatrix4(F.M);let t1=0,t2=0,mUp=0,mC=0;
  L.forEach(([,f,m,p])=>{const w=p.clone().applyMatrix4(F[f]);if(f!=='P'&&f!=='T'){t1+=m*G*(w.z-j1.z)/1000;mUp+=m;}if(f!=='P'&&f!=='T'&&f!=='M'){t2+=m*G*(w.z-j2.z)/1000;mC+=m;}});
  OUT.grav={t1:r1(t1),t2:r1(t2),gen:r1((t1+t2)/2),page:r1(dPot(P,L,'flex',0.5)),mUp:r1(mUp),mC:r1(mC)};
  const A=analyse('A'),B=analyse('B');
  OUT.ana={A:{gf:r1(A.gf),gs:r1(A.gs),If:+A.If.toFixed(2),Itw:+A.Itw.toFixed(2),Fs:r1(A.worstFs),Fp:r1(A.worstFp),lam:r1(A.lam),capC:r1(A.capC)},
           B:{gf:r1(B.gf),gs:r1(B.gs),If:+B.If.toFixed(2),Itw:+B.Itw.toFixed(2),Fs:r1(B.worstFs),Fp:r1(B.worstFp),lam:r1(B.lam),capC:r1(B.capC),gtw:r1(B.gtw),gsh:r1(B.gsh)}};
  // standing-pose holding force (continuous) scenario A and B at flex 0
  for(const sc of ['A','B']){const L2=massList(sc);const P0={tw:0,f1:0,s1:0,f2:0,s2:0,eL:0,eR:0};const J=linJac(P0);const Fs=linForces(J,dPot(P0,L2,'flex',0.5),dPot(P0,L2,'side',0.5));OUT.ana[sc].standF=Fs.map(r1);OUT.ana[sc].standTq=r1(dPot(P0,L2,'flex',0.5));}
}
// T6 body shape / skin realism metrics
if(want('shape')){
  setPose({});
  // volume of torso skin (closed) by divergence theorem
  const T=worldTris(skin);let vol=0;for(let i=0;i<T.length;i+=9){vol+=(T[i]*(T[i+4]*T[i+8]-T[i+5]*T[i+7])-T[i+1]*(T[i+3]*T[i+8]-T[i+5]*T[i+6])+T[i+2]*(T[i+3]*T[i+7]-T[i+4]*T[i+6]))/6;}
  OUT.shape={volL:r1(Math.abs(vol)/1e6)};
  const ys=[-60,-22,15,60,100,140,180,220,260,300,318,340,372,400,420,455,485,505,522,540,575];
  OUT.shape.sections=ys.map(y=>{const e=sect(y);const front=e.zc+rBase(e,0)+rBump(y,0)+bustDz(0,y),bustZ=e.zc+rBase(e,Math.atan2(86,90))*Math.cos(Math.atan2(86,90));
    // max front z across x
    let zf=-1e9,zb=1e9;for(let j=0;j<256;j++){const th=j/256*Math.PI*2;const r=rBase(e,th)+rBump(y,th);let x=r*Math.sin(th),z=e.zc+r*Math.cos(th);z+=bustDz(x,y)*sstep(-0.15,0.55,Math.cos(th));zf=Math.max(zf,z);zb=Math.min(zb,z);}
    return [y,Math.round(2*e.W),Math.round(zf-zb),Math.round(perimeter(y)),Math.round(zf),Math.round(zb)];});
  // fold test on front midline (j=0) and side meridians: count self-intersections of deformed meridian in its plane, and min segment length ratio
  function meridian(j){const pos=skinGeo.attributes.position.array;const P=[];for(let i=0;i<NR;i++){const k=i*NT+j;P.push(V(pos[3*k],pos[3*k+1],pos[3*k+2]));}return P;}
  function restMer(j){const P=[];for(let i=0;i<NR;i++){const k=i*NT+j;P.push(V(REST[3*k],REST[3*k+1],REST[3*k+2]));}return P;}
  function segX(a,b,c,d){const o=(p,q,r)=>(q.z-p.z)*(r.y-p.y)-(q.y-p.y)*(r.z-p.z);return o(a,b,c)*o(a,b,d)<0&&o(c,d,a)*o(c,d,b)<0;}
  OUT.fold={};
  for(const [n,e] of [['bow45',{flex:45}],['flex50',{flex:50}],['flex30',{flex:30}],['flex20',{flex:20}],['back25',{flex:-25}]]){setPose(e);const j=e.flex>0?0:NT/2;const P=meridian(j),R0=restMer(j);
    let x=0;for(let a=1;a<NR;a++)for(let b=a+2;b<NR;b++)if(segX(P[a-1],P[a],P[b-1],P[b]))x++;
    let minR=9,rev=0;for(let a=1;a<NR;a++){const r=P[a].distanceTo(P[a-1])/R0[a].distanceTo(R0[a-1]);if(r<minR)minR=r;}
    // total meridian length between y 60..340 rows
    let l0=0,l1=0;for(let a=1;a<NR;a++){if(rowY[a]<60||rowY[a]>340)continue;l0+=R0[a].distanceTo(R0[a-1]);l1+=P[a].distanceTo(P[a-1]);}
    OUT.fold[n]={selfX:x,minSegRatio:+minR.toFixed(2),lenRatio:+(l1/l0).toFixed(2)};}
  setPose({});
}
if(want('strain')){
  const R={};for(const [n,e] of [['twist35',{twist:35}],['side25',{side:25}],['flex50',{flex:50}],['back25',{flex:-25}],['shrug15',{shL:15,shR:15}],['shrug-5',{shL:-5,shR:-5}],['tw35s25',{twist:35,side:25}],['tw35f50',{twist:35,flex:50}],['tw35back',{twist:35,flex:-25}],['tw35s25sh15',{twist:35,side:25,shL:15,shR:15}],['slouch',{flex:16,shL:-4,shR:-4}],['tw20s10f20',{twist:20,side:10,flex:20}]]){setPose(e);const c=runChecks();R[n]=[+c.strainMin.toFixed(2),+c.strainMax.toFixed(2)];}
  seed=12345;const mx=[],mn=[];for(let i=0;i<150;i++){setPose(randPose());
    const pos=skinGeo.attributes.position.array,ix=skinGeo.index.array;let lo=9,hi=0;const a=V(0,0,0),b=V(0,0,0),d=V(0,0,0),ra=V(0,0,0),rb=V(0,0,0),rd=V(0,0,0);
    for(let t=0;t<(NR-1)*NT*6;t+=3){const i0=ix[t],i1=ix[t+1],i2=ix[t+2];const y=REST[3*i0+1];if(y<60||y>340)continue;a.fromArray(pos,3*i0);b.fromArray(pos,3*i1);d.fromArray(pos,3*i2);ra.fromArray(REST,3*i0);rb.fromArray(REST,3*i1);rd.fromArray(REST,3*i2);
      const A0=rb.clone().sub(ra).cross(rd.clone().sub(ra)).length(),A1=b.clone().sub(a).cross(d.clone().sub(a)).length();if(A0<1e-6)continue;const r=A1/A0;lo=Math.min(lo,r);hi=Math.max(hi,r);}
    mx.push(hi);mn.push(lo);}
  mx.sort((a,b)=>a-b);mn.sort((a,b)=>a-b);R.randMax={med:+mx[75].toFixed(2),p90:+mx[135].toFixed(2),max:+mx[149].toFixed(2),gt16:mx.filter(v=>v>1.6).length};R.randMin={med:+mn[75].toFixed(2),p10:+mn[15].toFixed(2),min:+mn[0].toFixed(2),lt03:mn.filter(v=>v<0.3).length,lt06:mn.filter(v=>v<0.6).length};
  OUT.strainD=R;setPose({});
}
OUT.ms=Date.now()-T0;
const pre=document.createElement('pre');pre.id='rv';pre.textContent='RVBEGIN'+JSON.stringify(OUT)+'RVEND';document.body.appendChild(pre);
})();
