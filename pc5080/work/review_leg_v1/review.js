// independent review script for leg3d v1 (runs inside a scratch copy of the page)
(function(){
const RV=(location.hash.match(/rv=(\w+)/)||[])[1]||'a';
const OUT={rv:RV};
function done(){const pre=document.createElement('pre');pre.id='RES';pre.textContent=JSON.stringify(OUT);document.body.appendChild(pre);}
function rng(seed){let a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function setPose(p,ground,f){Object.keys(S).forEach(q=>S[q]=0);Object.assign(S,p);support={f:ground?(f||0.5):0};showChair=false;groundSolve=!!ground;clearTimeout(_chkT);
  setJoints();legRoot.position.y=HIP_Y;scene.updateMatrixWorld(true);deformSkin();
  if(groundSolve&&support.f>0){const mn=minSkinY();legRoot.position.y=HIP_Y-mn;scene.updateMatrixWorld(true);deformSkin();}
  updateLin();scene.updateMatrixWorld(true);updateCables();}
function chk(){const c=runChecks();clearTimeout(_chkT);
  return {rigid:c.rigid.length,caps:c.caps.length,pins:c.pins,out:c.outside,shOut:c.shOut,cHit:c.cHit,knee:c.knee,km:+c.kneeMax.toFixed(1),ank:c.ank,am:+c.ankMax.toFixed(1),fb:c.fbFail,floor:c.floorPen,stroke:c.strokeBad,st:c.stroke.map(v=>+v.toFixed(1)),bend:+c.bendMin.toFixed(1),
    names:[].concat(c.rigid,c.outNames,c.cHitN),pathLen:c.pathLen};}
const badOf=c=>c.rigid+c.caps+c.pins+c.out+c.shOut+c.cHit+c.knee+c.ank+c.fb+c.floor+c.stroke+(c.bend<BOWDEN.Rmin?1:0);
const EXT=[{hipFlex:120,knee:130,ankle:20},{hipFlex:-20},{hipAbd:35},{hipAbd:-25},{hipRot:35,hipFlex:30},{hipRot:-35,hipFlex:30},{knee:130},{knee:130,hipFlex:60},
    {ankle:-50,inv:30},{ankle:-50,inv:-15},{ankle:30,inv:30},{ankle:30,inv:-15},{hallux:-60,toes:-55,spread:15},{hallux:40,toes:40,spread:15},{hallux:40,toes:-55},{hallux:-60,toes:40}];
function frameName(o){while(o){if(o===foot)return 'foot';if(o===ankleP)return 'ankleP';if(o===shank)return 'shank';if(o===patG)return 'patG';if(o===thigh)return 'thigh';if(o===rollG)return 'rollG';if(o===yawG)return 'yawG';if(o===pelvis)return 'pelvis';if(o===dyn)return 'dyn';o=o.parent;}return '?';}
function isToe(o){while(o){for(const k in TG)if(o===TG[k].root)return true;o=o.parent;}return false;}
// ---------- independent rigid overlap (dense volume samples, exact box / cylinder tests) ----------
function densePts(o,step){const h=o.half,pts=[];
  if(o.cyl){const ax=o.cyl;const hl=ax==='x'?h.x:ax==='z'?h.z:h.y;const sy=(ax==='y'?(o.m.scale.y||1):1);const ns=Math.max(1,Math.ceil(2*hl*sy/step));
    [0,0.5,1].forEach(rf=>{const na=rf===0?1:12;for(let a=0;a<na;a++){const c=Math.cos(a/na*6.2832)*o.r*rf,s=Math.sin(a/na*6.2832)*o.r*rf;
      for(let k=0;k<=ns;k++){const sg=(-1+2*k/ns)*hl;if(ax==='x')pts.push(V(sg,c,s));else if(ax==='z')pts.push(V(c,s,sg));else pts.push(V(c,sg,s));}}});}
  else{const n=[h.x,h.y,h.z].map(v=>Math.max(1,Math.ceil(2*v/step)));
    for(let i=0;i<=n[0];i++)for(let j=0;j<=n[1];j++)for(let k=0;k<=n[2];k++)pts.push(V((-1+2*i/n[0])*h.x,(-1+2*j/n[1])*h.y,(-1+2*k/n[2])*h.z));}
  return pts;}
function inPartL(o,l,tol){ // l in part local coords
  if(!o.cyl)return Math.abs(l.x)<=o.half.x-tol&&Math.abs(l.y)<=o.half.y-tol&&Math.abs(l.z)<=o.half.z-tol;
  const ax=o.cyl;const sy=(ax==='y'?(o.m.scale.y||1):1);
  const al=ax==='x'?l.x:ax==='z'?l.z:l.y,hl=ax==='x'?o.half.x:ax==='z'?o.half.z:o.half.y;
  const rr=ax==='x'?Math.hypot(l.y,l.z):ax==='z'?Math.hypot(l.x,l.y):Math.hypot(l.x,l.z);
  return Math.abs(al)*sy<=hl*sy-tol&&rr<=o.r-tol;}
function myRigid(tol){const n=OBB.length;const W=[],INV=[],C=[],RAD=[];
  for(let i=0;i<n;i++){const o=OBB[i];o.m.updateMatrixWorld();if(!o._d)o._d=densePts(o,4);W.push(o._d.map(p=>p.clone().applyMatrix4(o.m.matrixWorld)));INV.push(new THREE.Matrix4().copy(o.m.matrixWorld).invert());
    C.push(new THREE.Vector3().setFromMatrixPosition(o.m.matrixWorld));const sy=o.m.scale.y||1;RAD.push(Math.hypot(o.half.x,o.half.y*sy,o.half.z));}
  const res=[];const v=new THREE.Vector3();
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const a=OBB[i].name,b=OBB[j].name;if(ALLOWED.some(([x,y])=>(x===a&&y===b)||(x===b&&y===a)))continue;
    if(C[i].distanceTo(C[j])>RAD[i]+RAD[j])continue;let hit=0;
    for(const p of W[i]){v.copy(p).applyMatrix4(INV[j]);if(inPartL(OBB[j],v,tol)){hit++;}}
    for(const p of W[j]){v.copy(p).applyMatrix4(INV[i]);if(inPartL(OBB[i],v,tol)){hit++;}}
    if(hit)res.push(a+'↔'+b+':'+hit);}
  return res;}
// ---------- independent inside-skin test (ray parity against the deformed meshes) ----------
let RAYM=null;const RC=new THREE.Raycaster();
function rayInit(){if(RAYM)return;const mat=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});RAYM=[0,1].map(i=>{const m=new THREE.Mesh(SKINS[i].m.geometry,mat);m.matrixAutoUpdate=false;m.updateMatrixWorld(true);return m;});}
const DIRS=[V(0.31,0.17,0.935).normalize(),V(-0.52,0.23,-0.82).normalize(),V(0.2,-0.3,0.93).normalize()];
function parity(p,mi,d){RC.set(p,DIRS[d]);RC.near=0;RC.far=1e5;const h=RC.intersectObject(RAYM[mi],false);
  // merge duplicates at shared edges
  let n=0,last=-1;for(const x of h){if(x.distance-last>1e-4)n++;last=x.distance;}return n%2===1;}
function rayPrep(){[0,1].forEach(i=>{SKINS[i].m.geometry.computeBoundingBox();SKINS[i].m.geometry.computeBoundingSphere();});}
function insideRay(p){rayInit();for(const mi of [0,1]){let v=0;if(parity(p,mi,0))v++;if(parity(p,mi,1))v++;if(v===2)return true;if(v===1&&parity(p,mi,2))return true;}return false;}
function coverDepth(p){let best=1e9;for(let mi=0;mi<2;mi++){const r=nearestSkin(p,null,mi);if(r)best=Math.min(best,r.d);}return best;}
// vertices of a mesh in world (subsampled)
function meshPts(m,maxN){const a=m.geometry.attributes.position;const n=a.count;const st=Math.max(1,Math.floor(n/(maxN||40)));const pts=[];for(let i=0;i<n;i+=st)pts.push(new THREE.Vector3().fromBufferAttribute(a,i).applyMatrix4(m.matrixWorld));return pts;}
const REGSET=new Set(OBB.map(o=>o.m));
const UNREG=mechMeshes.filter(m=>!REGSET.has(m)&&m.parent!==dyn&&m.visible!==false&&!HOLES.some(h=>h.m===m));
function descr(m){const g=m.geometry;const pr=g.parameters||{};const p=m.position;return frameName(m)+(isToe(m)?'/toe':'')+':'+g.type.replace('Geometry','')+'('+['width','height','depth','radiusTop','radius'].filter(k=>pr[k]!==undefined).map(k=>(+pr[k]).toFixed(1)).join('x')+')@'+[p.x,p.y,p.z].map(v=>v.toFixed(0)).join(',')+(m.scale.x!==1?'*s':'');}

try{
if(RV==='a'){
  // 1 presets + audit reproduction
  OUT.presets={};Object.keys(PRE).forEach(k=>{applyPreRaw(k);const p=Object.assign({},S);const sup=support;setPose(p,true,sup.f);const c=chk();OUT.presets[k]={bad:badOf(c),c};});
  OUT.ext=EXT.map(e=>{setPose(e,false);const c=chk();return {e,bad:badOf(c),c};});
  // 2 registry
  OUT.reg={obb:OBB.length,mech:mechMeshes.length,unreg:UNREG.length,unregNonToe:UNREG.filter(m=>!isToe(m)).map(descr),unregToe:UNREG.filter(isToe).length,allowed:ALLOWED.length,holes:HOLES.length,obbNames:OBB.map(o=>o.name)};
  // 3-5 random poses
  function rand(name,ranges,N,seed){const r=rng(seed);const cnt={n:N,fail:0,rigid:0,caps:0,pins:0,out:0,shOut:0,cHit:0,knee:0,ank:0,fb:0,stroke:0,bend:0,myRigid:0,myRigidOnly:0};const names={},myNames={};const ex=[];
    for(let i=0;i<N;i++){const p={};SL.forEach(([k,,a,b])=>{const rg=ranges[k]||[a,b];p[k]=Math.round(rg[0]+(rg[1]-rg[0])*r());});setPose(p,false);const c=chk();const bad=badOf(c);
      if(bad){cnt.fail++;if(ex.length<6)ex.push({p,bad,names:c.names.slice(0,5),km:c.km,am:c.am,bend:c.bend});}
      ['rigid','caps','pins','out','shOut','cHit','knee','ank','fb','stroke'].forEach(q=>{if(c[q])cnt[q]++;});if(c.bend<BOWDEN.Rmin)cnt.bend++;
      c.names.forEach(nm=>names[nm]=(names[nm]||0)+1);
      const mr=myRigid(0.3);if(mr.length){cnt.myRigid++;if(!c.rigid)cnt.myRigidOnly++;mr.forEach(nm=>{const q=nm.split(':')[0];myNames[q]=(myNames[q]||0)+1;});}}
    const top=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,14);
    OUT['rand_'+name]={cnt,names:top(names),myNames:top(myNames),ex};}
  rand('full',{},250,12345);
  rand('walk',{hipFlex:[-20,35],hipAbd:[-8,8],hipRot:[-10,10],knee:[0,70],ankle:[-20,15],inv:[-8,8],hallux:[-58,10],toes:[-55,10],spread:[0,5]},250,777);
  rand('daily',{hipFlex:[-20,110],hipAbd:[-15,25],hipRot:[-20,20],knee:[0,120],ankle:[-35,25],inv:[-10,15]},250,4242);
  // my rigid on the audit poses
  OUT.myRigidAudit=[];Object.keys(PRE).forEach(k=>{applyPreRaw(k);setPose(Object.assign({},S),true);const m=myRigid(0.3);if(m.length)OUT.myRigidAudit.push([k,m]);});
  EXT.forEach((e,i)=>{setPose(e,false);const m=myRigid(0.3);if(m.length)OUT.myRigidAudit.push(['ext'+i,m]);});
  // self test: does the page's C1 catch a planted overlap? move servo 'les' into the tibia tube
  {setPose({},false);const s=SERVOS[1].b;const old=s.position.clone();s.position.set(10,-150,-8);scene.updateMatrixWorld(true);const c=runChecks();OUT.selfTest1={page:c.rigid,mine:myRigid(0.3)};s.position.copy(old);
   const kk=kOutL;const o2=kk.position.clone();kk.position.set(0,0,10);scene.updateMatrixWorld(true);const c2=runChecks();OUT.selfTest2={page:c2.rigid,mine:myRigid(0.3)};kk.position.copy(o2);scene.updateMatrixWorld(true);}
}
if(RV==='b'){
  // knee sweep
  OUT.kneeSweep=[];for(let k=0;k<=130;k+=10){setPose({knee:k,hipFlex:Math.round(k*0.7)},false);const c=chk();OUT.kneeSweep.push([k,c.km,c.knee,c.rigid,c.out,c.names.slice(0,4)]);}
  // ankle grid
  OUT.ankGrid=[];const pl={};
  for(let ap=-50;ap<=30;ap+=10)for(let iv=-15;iv<=30;iv+=5){setPose({ankle:ap,inv:iv},false);const c=chk();OUT.ankGrid.push([ap,iv,badOf(c),c.rigid,c.out,c.shOut,c.cHit,c.bend,c.st,c.am,c.names.slice(0,4)]);
    Object.entries(c.pathLen).forEach(([k,v])=>{(pl[k]=pl[k]||[]).push(+v.toFixed(2));});}
  OUT.pathLenRange={};Object.entries(pl).forEach(([k,a])=>OUT.pathLenRange[k]=[Math.min(...a),Math.max(...a),+(Math.max(...a)-Math.min(...a)).toFixed(2)]);
  // sheath path length vs other joints (knee, toes) : should be constant
  // sheath turning angle (sum |dtheta|) and bend radius profile
  function turn(o){const cv=new THREE.CatmullRomCurve3(o.world,false,'centripetal');const pts=cv.getSpacedPoints(400);let tot=0;for(let i=1;i<pts.length-1;i++){const a=pts[i].clone().sub(pts[i-1]).normalize(),b=pts[i+1].clone().sub(pts[i]).normalize();tot+=Math.acos(clamp(a.dot(b),-1,1));}return +tot.toFixed(2);}
  OUT.turn={};[['stand',{}],['tiptoe',{ankle:-40,hallux:-42,toes:-42}],['dorsi25',{ankle:25}],['toeoff',{hipFlex:-5,knee:38,ankle:-18,hallux:-58,toes:-55}],['pf50inv30',{ankle:-50,inv:30}]].forEach(([n,p])=>{setPose(p,false);const c=chk();OUT.turn[n]={bend:c.bend,at:CHK.bendAt,t:SHE.map(o=>[o.k,turn(o),+c.pathLen[o.k].toFixed(1)])};});
  // sheath vs the two talus cross pins (unregistered steel cylinders r5 along z (len 54) and x (len 60) at the ankle centre)
  {setPose({},false);const inv=new THREE.Matrix4().copy(ankleP.matrixWorld).invert();const res={};SHE.forEach(o=>{const cv=new THREE.CatmullRomCurve3(o.world,false,'centripetal');const pts=cv.getSpacedPoints(600);let nz=0,nx=0,minz=1e9,minx=1e9;
      pts.forEach(p=>{const l=p.clone().applyMatrix4(inv);if(Math.abs(l.z)<27){const d=Math.hypot(l.x,l.y);minz=Math.min(minz,d);if(d<5+1.6)nz++;}if(Math.abs(l.x)<30){const d=Math.hypot(l.y,l.z);minx=Math.min(minx,d);if(d<5+1.6)nx++;}});
      res[o.k]={hitZpin:nz,hitXpin:nx,minDistZ:+minz.toFixed(1),minDistX:+minx.toFixed(1)};});OUT.pinVsSheath=res;}
  // ankle moment arms & capacity
  OUT.ankleArms=[];for(let ap=-50;ap<=30;ap+=10){const a=linArms(ap,0);const a2=linArms(ap,15);OUT.ankleArms.push([ap,+((Math.abs(a[0].p)+Math.abs(a[1].p))/2).toFixed(1),+((Math.abs(a[0].i)+Math.abs(a[1].i))/2).toFixed(1),+((Math.abs(a2[0].i)+Math.abs(a2[1].i))/2).toFixed(1)]);}
  OUT.ankRange=ANK_RANGE;OUT.L0=LIN_L0.slice();
  OUT.ankF={walk:ankleForces(-10,0,1.5*BW,0),walkInv:ankleForces(-10,0,1.5*BW,0.25*BW),inv25only:ankleForces(0,0,0,25),stand16:ankleForces(0,0,16,0),pf98_at_m40:ankleForces(-40,0,98,0),pf98_at_p10:ankleForces(10,0,98,0)};
  // static loads
  OUT.loads={};const LP=[['stand_f0.5',{},0.5],['stand_single',{},1.0],['mid_single',{hipFlex:2,knee:8,ankle:6},1.0],['bent20_single',{hipFlex:20,knee:40,ankle:20},1.0],['bent20_double',{hipFlex:20,knee:40,ankle:20},0.5],['squat_double',{hipFlex:90,knee:115,ankle:25},0.5],['halfsquat_double',{hipFlex:60,knee:90,ankle:30},0.5],['tiptoe_single',{ankle:-40,hallux:-42,toes:-42},1.0],['tiptoe_double',{ankle:-40,hallux:-42,toes:-42},0.5],['stair_single',{hipFlex:55,knee:65,ankle:10},1.0]];
  LP.forEach(([n,p,f])=>{setPose(p,true,f);const L=jointLoads();const cop=COP?[+COP.x.toFixed(0),+COP.z.toFixed(0)]:null;const an=foot.getWorldPosition(V(0,0,0));const Fs=ankleForces(S.ankle,S.inv,L[4].t,0);
    OUT.loads[n]={t:L.map(x=>+x.t.toFixed(1)),cop,ankleX:+an.x.toFixed(0),hipY:+legRoot.position.y.toFixed(0),linF:Fs.map(v=>+v.toFixed(0))};});
  OUT.inertia=(function(){setPose({},false);return jointLoads().map(x=>[x.j.k,+x.I.toFixed(3),+(x.I*x.j.alpha).toFixed(1)]);})();
  // toes: tip force with the coupling Jacobian
  OUT.toeForce=[];const Tt=SERVO.stall*0.5/(SERVO.rs/1000)*BOWDEN.eff;
  setPose({},false);
  TOES.forEach(t=>{const T=TG[t.key];const Tc=t.key==='t1'?Tt:Tt/4;const tau=Tc*t.pr/1000;const dist=T.segs[T.segs.length-1],Ld=t.L[t.L.length-1];const tipL=V(Ld+t.ry[t.ry.length-1]*0.4,0,0);
    const tip=th=>{setToe(T,th);scene.updateMatrixWorld(true);return dist.localToWorld(tipL.clone());};const h=0.01;
    const row={toe:t.key,cable:+Tc.toFixed(0),tau:+tau.toFixed(2),pageLever:+(t.Lsum+t.ry[t.ry.length-1]*0.4).toFixed(1)};
    [[0,'flex0'],[20,'flex20'],[40,'flex40']].forEach(([d,n])=>{const a=tip(d*D2R),b=tip(d*D2R+h);const sp=a.distanceTo(b)/h;row[n]={lever:+sp.toFixed(1),F:+(tau/(sp/1000)).toFixed(1)};});
    {const a=tip(-0.3),b=tip(-0.3-h);const sp=a.distanceTo(b)/h;row.ext={lever:+sp.toFixed(1),F:+(tau/(sp/1000)).toFixed(1)};}
    setToe(T,0);OUT.toeForce.push(row);});
  OUT.fbStatic=FB_STATIC;
  // finer four-bar coupling check 0..40 at 0.25 deg, plus extension to 60 flex? (range is 40)
  OUT.fbFine={};TOES.forEach(t=>{let cpl=0,tmin=90,fail=0;const C=t.fb.map((f,i)=>fbInit(t.L[i],f.a,f.b));for(let d=0;d<=40;d+=0.25){let prev=d*D2R;t.fb.forEach((f,i)=>{const r=fbSolve(t.L[i],f.a,f.b,C[i],prev,-1);if(!r){fail++;return;}cpl=Math.max(cpl,Math.abs(r.t-f.k*prev)*R2D);tmin=Math.min(tmin,transAngle(r,f.a));prev=r.t;});}OUT.fbFine[t.key]=[+cpl.toFixed(2),+tmin.toFixed(1),fail,C.map(c=>+c.toFixed(2))];});
  // toe links / pulleys vs deformed toe skin (nearest-vertex depth, + inside)
  OUT.toeSkin={};[['stand',{}],['curl40',{hallux:40,toes:40}],['ext',{hallux:-60,toes:-55}],['toeoff',{hipFlex:-5,knee:38,ankle:-18,hallux:-58,toes:-55}]].forEach(([n,p])=>{setPose(p,false);buildGrid();const res={};
    TOES.forEach((t,ti)=>{const T=TG[t.key];let mb=1e9,mp=1e9;const dep=q=>{let best=-1e9;[1,2+ti].forEach(mi=>{const r=nearestSkin(q,null,mi);if(r&&r.d<40)best=Math.max(best,r.depth);});return best;};
      T.bars.forEach(b=>{b.updateMatrixWorld(true);meshPts(b,24).forEach(q=>{mb=Math.min(mb,dep(q));});});
      const z=-(t.railZ+1.4);for(let a=0;a<16;a++){const an=a/16*6.2832;[z-1,z+1].forEach(zz=>{mp=Math.min(mp,dep(T.segs[0].localToWorld(V(t.pr*Math.cos(an),t.pr*Math.sin(an),zz))));});}
      res[t.key]=[+mb.toFixed(1),+mp.toFixed(1)];});OUT.toeSkin[n]=res;});
  // skin geometry stats (rest): circumferences & widths, area
  setPose({},false);
  OUT.girth=[1000,935,900,870,800,700,620,560,505,460,405,330,250,170,120,90].map(y=>{const o=[0,0,0];let c=0,px,pz,x0,z0,xmn=1e9,xmx=-1e9,zmn=1e9,zmx=-1e9;for(let j=0;j<=360;j++){legPoint(y,j/360*6.2832,o);if(j){c+=Math.hypot(o[0]-px,o[2]-pz);}px=o[0];pz=o[2];xmn=Math.min(xmn,px);xmx=Math.max(xmx,px);zmn=Math.min(zmn,pz);zmx=Math.max(zmx,pz);}return [y,+c.toFixed(0),+xmn.toFixed(0),+xmx.toFixed(0),+zmn.toFixed(0),+zmx.toFixed(0)];});
  {let A=[0,0,0,0];const L=SKINS[0];const g=L.m.geometry;const pa=g.attributes.position.array,ix=g.index.array;const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();let vol=0;
    for(let i=0;i<ix.length;i+=3){a.fromArray(pa,ix[i]*3);b.fromArray(pa,ix[i+1]*3);c.fromArray(pa,ix[i+2]*3);const ar=b.clone().sub(a).cross(c.clone().sub(a)).length()/2;const y=(a.y+b.y+c.y)/3;A[y>935?0:y>505?1:y>75?2:3]+=ar;vol+=a.dot(b.clone().cross(c))/6;}
    OUT.legArea_mm2={abovehip:+A[0].toFixed(0),thigh:+A[1].toFixed(0),shank:+A[2].toFixed(0),belowAnkle:+A[3].toFixed(0),vol_L:+(Math.abs(vol)/1e6).toFixed(2)};
    const g2=SKINS[1].m.geometry,p2=g2.attributes.position.array,i2=g2.index.array;let af=0,vf=0;for(let i=0;i<i2.length;i+=3){a.fromArray(p2,i2[i]*3);b.fromArray(p2,i2[i+1]*3);c.fromArray(p2,i2[i+2]*3);af+=b.clone().sub(a).cross(c.clone().sub(a)).length()/2;vf+=a.dot(b.clone().cross(c))/6;}
    OUT.footArea_mm2=+af.toFixed(0);OUT.footVol_L=+(Math.abs(vf)/1e6).toFixed(2);
    const bb=new THREE.Box3();SKINS.slice(1).forEach(L=>{L.m.geometry.computeBoundingBox();bb.union(L.m.geometry.boundingBox);});OUT.footBox=[bb.min.toArray().map(v=>+v.toFixed(0)),bb.max.toArray().map(v=>+v.toFixed(0))];}
  OUT.bodies=BODIES.map(b=>[b.n,b.m]);
}
if(RV==='c'||RV==='d'){
  // independent C4: ray-parity inside test for registered parts + unregistered meshes; cover depth at stand
  const poses=[];
  if(RV==='c'){Object.keys(PRE).forEach(k=>poses.push(['pre:'+k,()=>{applyPreRaw(k);const p=Object.assign({},S);const f=support.f;setPose(p,true,f);}]));}
  else{EXT.forEach((e,i)=>poses.push(['ext:'+Object.entries(e).map(([k,v])=>k+'='+v).join(','),()=>setPose(e,false)]));
    [{knee:60,hipFlex:40},{knee:90,hipFlex:60},{knee:110,hipFlex:80},{ankle:-25,inv:10},{ankle:15,inv:10},{ankle:15,inv:-10},{ankle:-25,inv:-10},{hipFlex:60,hipAbd:20},{hipFlex:90,hipRot:20,knee:90}].forEach(e=>poses.push(['mid:'+Object.entries(e).map(([k,v])=>k+'='+v).join(','),()=>setPose(e,false)]));}
  OUT.c4=[];
  poses.forEach(([n,fn])=>{fn();const c=chk();buildGrid();rayInit();rayPrep();const out={},outU={};let nOut=0,nOutU=0,nPelMed=0;
    OBB.forEach(o=>{partPoints(o).forEach(p=>{if(!insideRay(p)){const fr=frameName(o.m);const e=legEnv(p.y);if((fr==='pelvis'||fr==='yawG'||fr==='rollG')&&p.z<-85){nPelMed++;return;}nOut++;out[o.name]=(out[o.name]||0)+1;}});});
    UNREG.filter(m=>!isToe(m)).forEach(m=>{m.updateMatrixWorld(true);meshPts(m,30).forEach(p=>{if(!insideRay(p)){const fr=frameName(m);if((fr==='pelvis'||fr==='yawG'||fr==='rollG')&&p.z<-85){return;}nOutU++;const d=descr(m);outU[d]=(outU[d]||0)+1;}});});
    OUT.c4.push({n,pageOut:c.out,pageNames:c.names.slice(0,6),myOut:nOut,myNames:out,pelMedial:nPelMed,unregOut:nOutU,unregNames:outU});});
  if(RV==='c'){ // cover depth at stand
    setPose({},false);buildGrid();rayInit();rayPrep();OUT.cover=[];
    OBB.forEach(o=>{let mn=1e9;partPoints(o,12).forEach(p=>{const ins=insideRay(p);const d=coverDepth(p);mn=Math.min(mn,ins?d:-d);});OUT.cover.push([o.name,+mn.toFixed(1)]);});
    UNREG.filter(m=>!isToe(m)).forEach(m=>{let mn=1e9;meshPts(m,30).forEach(p=>{const ins=insideRay(p);const d=coverDepth(p);mn=Math.min(mn,ins?d:-d);});OUT.cover.push(['U:'+descr(m),+mn.toFixed(1)]);});
    OUT.cover.sort((a,b)=>a[1]-b[1]);}
}

if(RV==='e'){
  setPose({hipFlex:-20},false);const c=runChecks();clearTimeout(_chkT);OUT.pageRigid=c.rigid;OUT.mine=myRigid(0.3);
  const fi=n=>OBB.findIndex(o=>o.name===n);const pr=(a,b)=>{const i=fi(a),j=fi(b);const A=obbOf(OBB[i]),B=obbOf(OBB[j]);return {i,j,sat:obbOverlap(A,B,0.3),po:partsOverlap(OBB[i],OBB[j],A,B,0.3),A:{c:A.c.toArray(),e:A.e,u:A.u.map(u=>u.toArray())},B:{c:B.c.toArray(),e:B.e,u:B.u.map(u=>u.toArray())},allowed:ALLOWED.some(([x,y])=>(x===a&&y===b)||(x===b&&y===a))};};
  OUT.p1=pr('벌림→굽힘 브래킷','허벅지 브래킷');OUT.p2=pr('발목 리니어 안쪽','발목 리니어 바깥쪽');
  {const i=fi('발목 리니어 안쪽'),j=fi('발목 리니어 바깥쪽');const [p1,q1]=cylAxisWorld(OBB[i]),[p2,q2]=cylAxisWorld(OBB[j]);OUT.seg=[p1.toArray(),q1.toArray(),p2.toArray(),q2.toArray(),segSegDist(p1,q1,p2,q2)];}
  OUT.allowedList=ALLOWED;
}

if(RV==='f'){
  const names=m=>m.map(x=>x.split(':')[0]).filter(x=>!/리니어 안쪽↔발목 리니어 바깥쪽/.test(x));
  OUT.hipFlexSweep=[];for(let a=0;a>=-20;a-=2){setPose({hipFlex:a},false);OUT.hipFlexSweep.push([a,myRigid(0.3).filter(x=>!/리니어 안쪽↔발목 리니어 바깥쪽/.test(x))]);}
  OUT.hipAbdSweep=[];for(let a=-25;a<=35;a+=5){setPose({hipAbd:a},false);OUT.hipAbdSweep.push([a,names(myRigid(0.3))]);}
  OUT.hipRotSweep=[];for(let a=-35;a<=35;a+=10){[0,30,90].forEach(fx=>{setPose({hipRot:a,hipFlex:fx},false);OUT.hipRotSweep.push([a,fx,names(myRigid(0.3))]);});}
  OUT.hipFlexPos=[];for(let a=0;a<=120;a+=20){[0,20].forEach(ab=>{setPose({hipFlex:a,hipAbd:ab},false);OUT.hipFlexPos.push([a,ab,names(myRigid(0.3))]);});}
  // knee: rigid shank parts vs femur tube clearance, and rigid overlaps
  OUT.kneeRigid=[];const fem=OBB.find(o=>/넙다리 관/.test(o.name));const shParts=OBB.filter(o=>/서보|리니어|정강 관|종아리/.test(o.name));
  for(let k=80;k<=130;k+=10){setPose({knee:k,hipFlex:60},false);const [p,q]=cylAxisWorld(fem);const d=q.clone().sub(p);let mn=1e9,who='';
    shParts.forEach(o=>{densePts(o,4).forEach(l=>{const w=l.clone().applyMatrix4(o.m.matrixWorld);const t=clamp(w.clone().sub(p).dot(d)/d.lengthSq(),0,1);const dist=w.distanceTo(p.clone().addScaledVector(d,t))-fem.r;if(dist<mn){mn=dist;who=o.name;}});});
    OUT.kneeRigid.push([k,+mn.toFixed(1),who,names(myRigid(0.3))]);}
  OUT.ankRigid=[];for(let ap=-50;ap<=30;ap+=10)for(const iv of [-15,-5,0,5,15,30]){setPose({ankle:ap,inv:iv},false);const m=names(myRigid(0.3));if(m.length)OUT.ankRigid.push([ap,iv,m]);}
  // ankle sagittal only fine sweep
  OUT.ankSag=[];for(let ap=-50;ap<=30;ap+=5){setPose({ankle:ap},false);OUT.ankSag.push([ap,myRigid(0.3).filter(x=>!/리니어 안쪽↔발목 리니어 바깥쪽/.test(x))]);}
  // fixed-SAT random stats excluding the always-on pair
  function rand(name,ranges,N,seed){const r=rng(seed);let page=0,mine=0,any=0;const nm={};
    for(let i=0;i<N;i++){const p={};SL.forEach(([k,,a,b])=>{const rg=ranges[k]||[a,b];p[k]=Math.round(rg[0]+(rg[1]-rg[0])*r());});setPose(p,false);const c=chk();if(c.rigid)page++;const m=names(myRigid(0.3));if(m.length){mine++;m.forEach(x=>nm[x]=(nm[x]||0)+1);}
      const b=c.caps+c.pins+c.out+c.shOut+c.cHit+c.knee+c.ank+c.fb+c.stroke+(c.bend<BOWDEN.Rmin?1:0);if(b||m.length)any++;}
    OUT['rand_'+name]={N,page,mine,anyFail:any,nm};}
  rand('walk',{hipFlex:[-20,35],hipAbd:[-8,8],hipRot:[-10,10],knee:[0,70],ankle:[-20,15],inv:[-8,8],hallux:[-58,10],toes:[-55,10],spread:[0,5]},250,777);
  rand('full',{},250,12345);
}
}catch(e){OUT.err=String(e&&e.stack||e);console.log('RVERR',OUT.err);}
done();
})();
