
'use strict';
const D2R=Math.PI/180, R2D=180/Math.PI, G=9.81;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const sq=v=>v*v;
const sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));
const g1=(x,c,s)=>Math.exp(-sq((x-c)/s));
const f0=v=>v.toFixed(0), f1=v=>v.toFixed(1), f2=v=>v.toFixed(2);

// ================= renderer / scene =================
const canvas=document.getElementById('c');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
renderer.outputEncoding=THREE.sRGBEncoding;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=0.78;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.localClippingEnabled=true;
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(30,1,5,12000);
const controls=new THREE.OrbitControls(camera,canvas);
controls.enableDamping=true;
if(THREE.RoomEnvironment){const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(new THREE.RoomEnvironment(),0.04).texture;}
function cssVar(n){return getComputedStyle(document.documentElement).getPropertyValue(n).trim();}
scene.add(new THREE.HemisphereLight(0xf4f6ff,0x3a3530,0.25));
const key=new THREE.DirectionalLight(0xfff1e0,1.15);
key.castShadow=true;key.shadow.mapSize.set(2048,2048);
Object.assign(key.shadow.camera,{left:-700,right:700,top:700,bottom:-700,near:100,far:5000});
key.shadow.bias=-0.0004;key.shadow.normalBias=0.8;
scene.add(key);scene.add(key.target);
const fill=new THREE.DirectionalLight(0xdde8ff,0.45);fill.position.set(-900,300,900);scene.add(fill);
const rim=new THREE.DirectionalLight(0xffffff,0.6);rim.position.set(-600,800,-1200);scene.add(rim);
const floorMat=new THREE.MeshStandardMaterial({color:0x959ea8,roughness:0.95});
const floor=new THREE.Mesh(new THREE.PlaneGeometry(8000,8000),floorMat);
floor.rotation.x=-Math.PI/2;floor.position.y=-840;floor.receiveShadow=true;scene.add(floor);
function applyTheme(){scene.background=new THREE.Color(cssVar('--scene'));floorMat.color.set(cssVar('--floor'));}

// ================= materials =================
const M={
  pla:new THREE.MeshPhysicalMaterial({color:0xe9e4d8,roughness:0.5,clearcoat:0.15,clearcoatRoughness:0.6}),
  bone:new THREE.MeshPhysicalMaterial({color:0xeee6d2,roughness:0.55,clearcoat:0.1,side:THREE.DoubleSide}),
  tpu:new THREE.MeshPhysicalMaterial({color:0x9fc7d8,roughness:0.5}),
  plaGrey:new THREE.MeshPhysicalMaterial({color:0x8d939b,roughness:0.55,clearcoat:0.1}),
  alu:new THREE.MeshStandardMaterial({color:0xb9c0c8,metalness:0.9,roughness:0.35}),
  steel:new THREE.MeshStandardMaterial({color:0x9aa3ad,metalness:1,roughness:0.3}),
  dark:new THREE.MeshStandardMaterial({color:0x2c2f34,metalness:0.55,roughness:0.4}),
  battery:new THREE.MeshPhysicalMaterial({color:0x2f7d4f,roughness:0.45,clearcoat:0.3}),
  pcb:new THREE.MeshPhysicalMaterial({color:0x1f5f3a,roughness:0.5}),
  comp:new THREE.MeshPhysicalMaterial({color:0x2a3e6a,roughness:0.4,clearcoat:0.3}),
  servo:new THREE.MeshPhysicalMaterial({color:0x1e2023,roughness:0.45,clearcoat:0.3}),
  linA:new THREE.MeshPhysicalMaterial({color:0x3a6fb8,roughness:0.35,clearcoat:0.4}),
  wire:new THREE.MeshStandardMaterial({color:0xe0a020,roughness:0.6}),
  wire2:new THREE.MeshStandardMaterial({color:0xd04a8a,roughness:0.6}),
  wire3:new THREE.MeshStandardMaterial({color:0x7a52c8,roughness:0.6}),
  airIn:new THREE.MeshPhysicalMaterial({color:0x4aa3ff,roughness:0.4,transparent:true,opacity:0.6,depthWrite:false}),
  airOut:new THREE.MeshPhysicalMaterial({color:0xff6a3d,roughness:0.4,transparent:true,opacity:0.6,depthWrite:false}),
  cable:new THREE.MeshStandardMaterial({color:0x222222,roughness:0.7}),
  ghost:new THREE.MeshPhysicalMaterial({color:0x7d8794,roughness:0.6,transparent:true,opacity:0.35,depthWrite:false}),
  cg:new THREE.MeshBasicMaterial({color:0xff2d55,depthTest:false}),
  cg2:new THREE.MeshBasicMaterial({color:0xffb800,depthTest:false}),
  skin:new THREE.MeshPhysicalMaterial({color:0xffffff,vertexColors:true,roughness:0.6,clearcoat:0,envMapIntensity:0.35}),
  skin2:new THREE.MeshPhysicalMaterial({color:0xffffff,vertexColors:true,roughness:0.6,clearcoat:0,envMapIntensity:0.35,side:THREE.DoubleSide}),
  cut:new THREE.MeshPhysicalMaterial({color:0xb86a5a,roughness:0.7,side:THREE.DoubleSide}),
  res:new THREE.MeshPhysicalMaterial({color:0xff9f1c,roughness:0.6,transparent:true,opacity:0.22,depthWrite:false,side:THREE.DoubleSide}),
  resEdge:new THREE.LineBasicMaterial({color:0xd07a00}),
  brake:new THREE.MeshPhysicalMaterial({color:0xb8322a,roughness:0.45,clearcoat:0.3}),
  ref:new THREE.MeshPhysicalMaterial({color:0xffffff,vertexColors:true,roughness:0.62,envMapIntensity:0.35}),
  foam:new THREE.MeshPhysicalMaterial({color:0xd9d3a0,roughness:0.9,transparent:true,opacity:0.5,depthWrite:false}),
};
const SKINMATS=[M.skin,M.skin2,M.cut,M.ref];
const ALLMATS=Object.values(M);
const SKIN_RGB=new THREE.Color(0xd29a7e).convertSRGBToLinear();
const SUIT_RGB=new THREE.Color(0x4b525c).convertSRGBToLinear();
const CUT_RGB=new THREE.Color(0xb86a5a).convertSRGBToLinear();


// ================= helpers + part registry (every mechanical mesh is a registered part) =================
const skinMeshes=[], mechMeshes=[], PARTS=[];
const FR={};const world=new THREE.Group();scene.add(world);
['P','T','R','C'].forEach(k=>{const g=new THREE.Group();g.matrixAutoUpdate=false;world.add(g);FR[k]=g;});
const dyn=new THREE.Group();world.add(dyn);
const FRN={P:'골반',T:'비틀기 블록',R:'짐벌 링',C:'가슴',D:'리니어(움직임)'};
const labels=[];function label(txt,obj,p){labels.push({txt,obj,p:p||V(0,0,0)});}
function smesh(geo,mat,parent,pos){const m=new THREE.Mesh(geo,mat);m.castShadow=true;m.receiveShadow=true;if(pos)m.position.copy(pos);skinMeshes.push(m);if(parent)parent.add(m);return m;}
// sample generators (local coords)
function sBox(hx,hy,hz,st){const P=[];const n=(h)=>Math.max(1,Math.ceil(2*h/st));const nx=n(hx),ny=n(hy),nz=n(hz);
  for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++)for(let k=0;k<=nz;k++){if(i>0&&i<nx&&j>0&&j<ny&&k>0&&k<nz)continue;P.push(-hx+2*hx*i/nx,-hy+2*hy*j/ny,-hz+2*hz*k/nz);}return P;}
function sCyl(r,hh,st){const P=[];const na=Math.max(8,Math.ceil(2*Math.PI*r/st)),ny=Math.max(1,Math.ceil(2*hh/st));
  for(let j=0;j<=ny;j++){const y=-hh+2*hh*j/ny;for(let a=0;a<na;a++){const t=a/na*2*Math.PI;P.push(r*Math.cos(t),y,r*Math.sin(t));}}
  for(const y of[-hh,hh])for(let rr=st;rr<r;rr+=st){const na2=Math.max(6,Math.ceil(2*Math.PI*rr/st));for(let a=0;a<na2;a++){const t=a/na2*2*Math.PI;P.push(rr*Math.cos(t),y,rr*Math.sin(t));}P.push(0,y,0);}return P;}
function sCaps(pts,r,st){const P=[];for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];const d=b.clone().sub(a),L=d.length();if(L<1e-6)continue;d.normalize();
  const u=Math.abs(d.y)<0.9?V(0,1,0).cross(d).normalize():V(1,0,0).cross(d).normalize(),w=d.clone().cross(u);const n=Math.max(1,Math.ceil(L/st)),na=Math.max(6,Math.ceil(2*Math.PI*r/st));
  for(let k=(i===1?0:1);k<=n;k++){const c=a.clone().addScaledVector(d,L*k/n);for(let q=0;q<na;q++){const t=q/na*2*Math.PI;P.push(c.x+r*(Math.cos(t)*u.x+Math.sin(t)*w.x),c.y+r*(Math.cos(t)*u.y+Math.sin(t)*w.y),c.z+r*(Math.cos(t)*u.z+Math.sin(t)*w.z));}}}return P;}
function sSph(r,st){const P=[];const n=Math.max(12,Math.ceil(4*Math.PI*r*r/(st*st)));for(let i=0;i<n;i++){const y=1-2*(i+0.5)/n,rr=Math.sqrt(1-y*y),t=i*2.39996;P.push(r*rr*Math.cos(t),r*y,r*rr*Math.sin(t));}return P;}
function sTor(R,r,st){const P=[];const nu=Math.max(12,Math.ceil(2*Math.PI*R/st)),nv=Math.max(6,Math.ceil(2*Math.PI*r/st));
  for(let i=0;i<nu;i++){const u=i/nu*2*Math.PI;for(let j=0;j<nv;j++){const v=j/nv*2*Math.PI;P.push((R+r*Math.cos(v))*Math.cos(u),(R+r*Math.cos(v))*Math.sin(u),r*Math.sin(v));}}return P;}
function sGeo(g){const pa=g.attributes.position,P=[];for(let i=0;i<pa.count;i++)P.push(pa.getX(i),pa.getY(i),pa.getZ(i));return P;}
// signed distance (local coords). negative = inside
function sdBox(p,h){const qx=Math.abs(p.x)-h.x,qy=Math.abs(p.y)-h.y,qz=Math.abs(p.z)-h.z;return Math.hypot(Math.max(qx,0),Math.max(qy,0),Math.max(qz,0))+Math.min(Math.max(qx,qy,qz),0);}
function sdCyl(p,r,hh){const dx=Math.hypot(p.x,p.z)-r,dy=Math.abs(p.y)-hh;return Math.min(Math.max(dx,dy),0)+Math.hypot(Math.max(dx,0),Math.max(dy,0));}
function segD(p,a,b){const abx=b.x-a.x,aby=b.y-a.y,abz=b.z-a.z;const L2=abx*abx+aby*aby+abz*abz;let t=L2>0?((p.x-a.x)*abx+(p.y-a.y)*aby+(p.z-a.z)*abz)/L2:0;t=clamp(t,0,1);return Math.hypot(p.x-a.x-abx*t,p.y-a.y-aby*t,p.z-a.z-abz*t);}
function sdCaps(p,pts,r){let d=1e9;for(let i=1;i<pts.length;i++)d=Math.min(d,segD(p,pts[i-1],pts[i]));return d-r;}
function sdAnn(p,ri,ro,hh){const rr=Math.hypot(p.x,p.z);const dx=Math.max(rr-ro,ri-rr),dy=Math.abs(p.y)-hh;return Math.min(Math.max(dx,dy),0)+Math.hypot(Math.max(dx,0),Math.max(dy,0));}
function sdTor(p,R,r){return Math.hypot(Math.hypot(p.x,p.y)-R,p.z)-r;}
function sdPrism(p,poly,hh,holes){ // poly in local (x,z), extruded along y ±hh
  let ins=false,d=1e9;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];
    if(((a[1]>p.z)!==(b[1]>p.z))&&(p.x<(b[0]-a[0])*(p.z-a[1])/(b[1]-a[1])+a[0]))ins=!ins;
    const ex=b[0]-a[0],ez=b[1]-a[1],L2=ex*ex+ez*ez;let t=clamp(((p.x-a[0])*ex+(p.z-a[1])*ez)/L2,0,1);d=Math.min(d,Math.hypot(p.x-a[0]-ex*t,p.z-a[1]-ez*t));}
  let d2=ins?-d:d;if(holes)for(const [hx,hz,hr] of holes)d2=Math.max(d2,hr-Math.hypot(p.x-hx,p.z-hz));const dy=Math.abs(p.y)-hh;return Math.min(Math.max(d2,dy),0)+Math.hypot(Math.max(d2,0),Math.max(dy,0));}
function sdShell(p,P,t){let d=1e9;for(let i=0;i<P.length;i+=3)d=Math.min(d,(p.x-P[i])**2+(p.y-P[i+1])**2+(p.z-P[i+2])**2);return Math.sqrt(d)-t;}
const ST=4; // sample step mm
// register: kind-specific geometry; mesh local axis conventions: cyl along local y
function reg(m,name,fr,kind,prm,opt){opt=opt||{};let P;
  if(kind==='box')P=sBox(prm.h.x,prm.h.y,prm.h.z,ST);else if(kind==='cyl')P=sCyl(prm.r,prm.hh,ST);else if(kind==='caps')P=sCaps(prm.pts,prm.r,ST);
  else if(kind==='sph')P=sSph(prm.r,ST);else if(kind==='ann'){P=sCyl(prm.ro,prm.hh,ST).filter((v,i,a)=>true);const Q=sCyl(prm.ri,prm.hh,ST);P=[];const A=sCyl(prm.ro,prm.hh,ST);for(let i=0;i<A.length;i+=3){const r=Math.hypot(A[i],A[i+2]);if(r>=prm.ri-0.01||r<0.01&&false)P.push(A[i],A[i+1],A[i+2]);}for(let i=0;i<Q.length;i+=3){if(Math.hypot(Q[i],Q[i+2])>=prm.ri-0.01)P.push(Q[i],Q[i+1],Q[i+2]);}}else if(kind==='tor')P=sTor(prm.R,prm.r,ST);else if(kind==='prism'){P=[];const po=prm.poly;for(let k=0;k<po.length;k++){const a=po[k],b=po[(k+1)%po.length];const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(L/ST));
      for(let i=0;i<n;i++){const t=i/n;for(let y=-prm.hh;y<=prm.hh+1e-6;y+=Math.max(ST,prm.hh)/1)P.push(a[0]+(b[0]-a[0])*t,y,a[1]+(b[1]-a[1])*t);}}
      (prm.holes||[]).forEach(([hx,hz,hr])=>{const na=Math.max(8,Math.ceil(2*Math.PI*hr/ST));for(let a=0;a<na;a++){const t=a/na*2*Math.PI;for(const y of[-prm.hh,0,prm.hh])P.push(hx+hr*Math.cos(t),y,hz+hr*Math.sin(t));}});
      sGeo(m.geometry).forEach(v=>P.push(v));}
  else P=sGeo(m.geometry);
  const pts=new Float32Array(P);let cx=0,cy=0,cz=0;const n=pts.length/3;for(let i=0;i<n;i++){cx+=pts[3*i];cy+=pts[3*i+1];cz+=pts[3*i+2];}cx/=n;cy/=n;cz/=n;
  let br=0;for(let i=0;i<n;i++)br=Math.max(br,Math.hypot(pts[3*i]-cx,pts[3*i+1]-cy,pts[3*i+2]-cz));
  const o=Object.assign({m,name,fr,kind,prm,pts,bc:V(cx,cy,cz),br,inv:new THREE.Matrix4()},opt);m.name=name;PARTS.push(o);mechMeshes.push(m);return o;}
function sdfPart(o,p){const k=o.kind,q=o.prm;if(k==='box')return sdBox(p,q.h);if(k==='cyl')return sdCyl(p,q.r,q.hh);if(k==='caps')return sdCaps(p,q.pts,q.r);
  if(k==='sph')return p.length()-q.r;if(k==='ann')return sdAnn(p,q.ri,q.ro,q.hh);if(k==='tor')return sdTor(p,q.R,q.r);if(k==='prism')return sdPrism(p,q.poly,q.hh,q.holes);return sdShell(p,o.pts,q.t||1.5);}
function addM(geo,mat,fr,pos,parent){const m=new THREE.Mesh(geo,mat);m.castShadow=true;m.receiveShadow=true;if(pos)m.position.copy(pos);(parent||FR[fr]).add(m);return m;}
// part builders. axis: 'x'|'y'|'z' sets mesh rotation so that local y = axis
function setAxis(m,axis){if(axis==='x')m.rotation.z=-Math.PI/2;else if(axis==='z')m.rotation.x=Math.PI/2;}
function pBox(name,w,h,d,mat,fr,pos,opt,parent){const m=addM(new THREE.BoxGeometry(w,h,d),mat,fr,pos,parent);if(opt&&opt.rot)m.rotation.set(...opt.rot);reg(m,name,fr,'box',{h:V(w/2,h/2,d/2)},opt);return m;}
function pCyl(name,r,h,mat,fr,pos,axis,opt,parent){const m=addM(new THREE.CylinderGeometry(r,r,h,32),mat,fr,pos,parent);setAxis(m,axis);reg(m,name,fr,'cyl',{r,hh:h/2},opt);return m;}
function pSph(name,r,mat,fr,pos,opt,parent){const m=addM(new THREE.SphereGeometry(r,18,12),mat,fr,pos,parent);reg(m,name,fr,'sph',{r},opt);return m;}
function pTube(name,pts,r,mat,fr,opt,parent){const cv=new THREE.CatmullRomCurve3(pts);const g=new THREE.TubeGeometry(cv,Math.max(8,pts.length*6),r,8,false);const m=addM(g,mat,fr,null,parent);
  const sp=cv.getPoints(Math.max(4,pts.length*3));reg(m,name,fr,'caps',{pts:sp,r},opt);return m;}
function pRod(name,p,q,r,mat,fr,opt,parent){const d=q.clone().sub(p),L=d.length();const m=addM(new THREE.CylinderGeometry(r,r,L,20),mat,fr,p.clone().lerp(q,0.5),parent);
  m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());reg(m,name,fr,'cyl',{r,hh:L/2},opt);return m;}
function pAnn(name,ri,ro,h,mat,fr,pos,axis,opt){const sh=new THREE.Shape();sh.absarc(0,0,ro,0,Math.PI*2,false);const hl=new THREE.Path();hl.absarc(0,0,ri,0,Math.PI*2,true);sh.holes.push(hl);
  const g=new THREE.ExtrudeGeometry(sh,{depth:h,bevelEnabled:false,curveSegments:40});g.translate(0,0,-h/2);g.rotateX(Math.PI/2);const m=addM(g,mat,fr,pos);setAxis(m,axis);reg(m,name,fr,'ann',{ri,ro,hh:h/2},opt);return m;}
function pTor(name,R,r,mat,fr,pos,rot,opt){const m=addM(new THREE.TorusGeometry(R,r,10,36),mat,fr,pos);if(rot)m.rotation.set(...rot);reg(m,name,fr,'tor',{R,r},opt);return m;}
function pPrism(name,poly,y0,y1,mat,fr,opt,holes){const sh=new THREE.Shape();poly.forEach(([x,z],i)=>i?sh.lineTo(x,-z):sh.moveTo(x,-z));sh.closePath();
  (holes||[]).forEach(([hx,hz,hr])=>{const hp=new THREE.Path();hp.absarc(hx,-hz,hr,0,Math.PI*2,true);sh.holes.push(hp);});
  const g=new THREE.ExtrudeGeometry(sh,{depth:y1-y0,bevelEnabled:false,curveSegments:4});g.rotateX(-Math.PI/2);g.translate(0,-(y1-y0)/2,0); // shape (x,-z) extruded +z → rotate so extrude = +y
  const m=addM(g,mat,fr,V(0,(y0+y1)/2,0));reg(m,name,fr,'prism',{poly,hh:(y1-y0)/2,holes:holes||null},opt);return m;}
function pShell(name,geo,mat,fr,t,opt){const m=addM(geo,mat,fr);reg(m,name,fr,'shell',{t},opt);return m;}
// dynamic (world) cylinder between two points, re-placed every pose; registered as cyl
const unitCyl=new THREE.CylinderGeometry(1,1,1,24);
function dCyl(name,mat,r,opt){const m=new THREE.Mesh(unitCyl,mat);m.castShadow=true;dyn.add(m);const o=reg(m,name,'D',null,{r,hh:0.5},Object.assign({dynR:r},opt));o.kind='dcyl';return o;}
function placeD(o,p,q){const m=o.m,d=V(0,0,0).subVectors(q,p),L=Math.max(d.length(),0.01);m.position.copy(p).addScaledVector(d,0.5);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());m.scale.set(o.dynR,L,o.dynR);
  o.prm.hh=L/2;o.prm.r=o.dynR;const P=sCyl(o.dynR,L/2,ST);o.pts=new Float32Array(P);o.br=Math.hypot(L/2,o.dynR);o.bc.set(0,0,0);}
function spl(keys,col,x){ // 1-D cardinal (Hermite) spline over sorted keys
  const n=keys.length;if(x<=keys[0][0])return keys[0][col];if(x>=keys[n-1][0])return keys[n-1][col];
  let i=0;while(keys[i+1][0]<x)i++;
  const x0=keys[i][0],x1=keys[i+1][0],h=x1-x0,t=(x-x0)/h,v0=keys[i][col],v1=keys[i+1][col];
  const m=j=>{if(j<=0)return (keys[1][col]-keys[0][col])/(keys[1][0]-keys[0][0]);if(j>=n-1)return (keys[n-1][col]-keys[n-2][col])/(keys[n-1][0]-keys[n-2][0]);return (keys[j+1][col]-keys[j-1][col])/(keys[j+1][0]-keys[j-1][0]);};
  const m0=m(i)*h,m1=m(i+1)*h,t2=t*t,t3=t2*t;
  return (2*t3-3*t2+1)*v0+(t3-2*t2+t)*m0+(-2*t3+3*t2)*v1+(t3-t2)*m1;
}

// ================= body shape (가정: 165 cm 성인 여성; 허리둘레 ~700, 엉덩이둘레 ~935 로 v1 보다 키움) =================
// [y, half-width W, front depth F, back depth B, centre z, superellipse n]
const BK=[
 [-97, 30, 24, 30,-6,2.0],[-85,100, 56, 78,-8,2.1],[-60,160, 74,108,-10,2.3],[-25,180, 82,116,-12,2.4],[ 15,176, 84,108,-10,2.4],
 [ 60,164, 84, 96,-7,2.35],[100,148, 85, 85,-4,2.3],[140,140, 86, 84,-2,2.25],[180,134, 86, 81, 0,2.2],[220,134, 87, 79, 0,2.2],
 [260,136, 88, 80, 0,2.25],[300,142, 91, 84, 0,2.3],[340,147, 94, 89, 0,2.3],[380,150, 95, 91, 0,2.3],[420,151, 93, 92, 0,2.3],
 [455,152, 89, 89,-3,2.3],[485,152, 84, 84,-7,2.3],[505,143, 70, 77,-10,2.2],[522,112, 54, 63,-12,2.0],[540,82, 51, 57,-14,2.0],
 [556,62, 51, 54,-14,2.0],[575,54, 51, 52,-11,2.0],[607,53, 50, 50,-6,2.0]];
function sect(y){return {W:spl(BK,1,y),F:spl(BK,2,y),B:spl(BK,3,y),zc:spl(BK,4,y),n:spl(BK,5,y)};}
function rSE(e,th){const s=Math.abs(Math.sin(th)),c=Math.cos(th);const D=c>=0?e.F:e.B;return 1/Math.pow(Math.pow(s/e.W,e.n)+Math.pow(Math.abs(c)/D,e.n),1/e.n);}
// shoulder (deltoid) lobe: part of the one-piece torso skin (no stuck-on cap). centre x ±163, z −4, radius rd(y). 가정
const LOBE={x:157,z:-2,on:true,tuck:3}; // v3: deltoid skin belongs to the arm module; the torso skin runs 3 mm under it
const NECK={seam:573,tuck:3};           // v3: torso skin runs 3 mm under the head-module neck skin above y 573
function rdLobe(y){if(LOBE.on===false||y<=412||y>=522)return 0;if(y>486)return Math.sqrt(Math.max(0,36*36-sq(y-486)));return spl([[412,0],[422,30],[434,42],[466,42],[486,36]],1,y);} // 위쪽은 둥근 돔 (반지름 36)
function rLobe(y,th,zc){const rd=rdLobe(y);if(rd<=0)return 0;const s=Math.sin(th);const cx=(s>=0?1:-1)*LOBE.x,cz=LOBE.z-zc;
  const dx=Math.sin(th),dz=Math.cos(th);const b=dx*cx+dz*cz,c2=cx*cx+cz*cz-rd*rd,disc=b*b-c2;return disc>0?b+Math.sqrt(disc):0;}
function smax(a,b,k){if(b<=0)return a;return 0.5*(a+b+Math.sqrt((a-b)*(a-b)+k*k));}
function rBase(e,th,y){const a=rSE(e,th);if(y===undefined)return a;const l=rLobe(y,th,e.zc);return l>0?smax(a,l-LOBE.tuck,22):a;}
function rBaseArm(e,th,y){const a=rSE(e,th);const l=rLobe(y,th,e.zc);return l>0?smax(a,l,22):a;} // arm-owned outer deltoid surface (reference)
function rBump(y,th,noTuck){ // radial skin features (mm). th: 0 front, +pi/2 = +x (model right)
  const tw=wrapA(th),at=Math.abs(tw),db=Math.PI-at;
  let d=0;
  if(!noTuck&&y>NECK.seam-6)d-=NECK.tuck*sstep(NECK.seam-3,NECK.seam+3,y);                 // neck tuck under the head skin
  if(y<-40)d-=3.5*Math.exp(-sq((db-0.62)/0.42)-sq((y+74)/5));                              // gluteal fold (leg seam hides here)
  if(y<0&&y>-96){const ag=lerp(0.95,0.32,clamp((-6-y)/84,0,1));d-=2.2*Math.exp(-sq((at-ag)/0.07))*sstep(-96,-80,y)*(1-sstep(-12,-2,y));} // groin crease
  d-=(5.5*g1(y,205,65)+3.6*g1(y,395,75))*Math.exp(-sq(db/0.10));            // spine groove
  d+=4.5*Math.exp(-sq((db-0.62)/0.26)-sq((y-418)/48));                       // shoulder blades
  d+=2.0*Math.exp(-sq((db-0.40)/0.10)-sq((y-420)/55));                       // medial border
  if(y<75)d+=17*Math.exp(-sq((db-0.55)/0.48)-sq((y+20)/46))*(1-sstep(45,75,y)); // buttocks
  d-=5*Math.exp(-sq(tw/0.05)-sq((y-150)/5.5));                               // navel
  d-=1.2*Math.exp(-sq(tw/0.05))*g1(y,250,55);                                // linea alba
  d+=3*Math.exp(-sq(tw/0.9)-sq((y-95)/28));                                  // lower abdomen
  d+=2.2*Math.exp(-sq((at-0.55)/0.30)-sq((y-62)/14));                        // iliac crest hint (front-side)
  d-=1.8*Math.exp(-sq((at-0.62)/0.32)-sq((y-292)/12));                       // lower rib margin
  d-=8*Math.exp(-sq(tw/0.17)-sq((y-523)/9));                                 // suprasternal notch
  if(at>0.1&&at<1.35){const yc=507+6*(at-0.12);const w=sstep(0.1,0.3,at)*(1-sstep(0.85,1.15,at));
    d+=2.6*w*Math.exp(-sq((y-yc)/7)); d-=1.6*w*Math.exp(-sq((y-(yc-17))/8));} // collarbone ridge + hollow
  d+=3.2*Math.exp(-sq((at-0.62)/0.30)-sq((y-548)/22))*(1-0.6*Math.max(0,Math.cos(th)));  // trapezius slope
  d-=2.0*Math.exp(-sq((at-1.45)/0.35)-sq((y-115)/30));                       // waist side
  return d;
}
function bustDz(x,y){let d=0;for(const s of[1,-1]){const sy=y<372?36:44;d+=30*Math.exp(-sq((x-s*86)/50)-sq((y-372)/sy));}return d;}
// spine centre-line z (lordosis / kyphosis stronger than v1)
const ZS=[[-20,-78],[40,-72],[100,-48],[150,-27],[190,-18],[240,-26],[290,-38],[350,-45],[410,-47],[470,-44],[530,-35],[565,-27],[610,-18]];
function zs(y){return spl(ZS,1,y);}
function zsd(y){return (zs(y+1)-zs(y-1))/2;}
const c0=y=>V(0,y,zs(y));
function rFull(y,th){const e=sect(y);return rBase(e,th,y)+rBump(y,th);}
function skinPt(y,th,inset){const e=sect(y);const r=rBase(e,th,y)+rBump(y,th)-inset;return V(r*Math.sin(th),y,e.zc+r*Math.cos(th));}
function wallPt(y,th,inset){const e=sect(y);const r=rBase(e,th)-inset;return V(r*Math.sin(th),y,e.zc+r*Math.cos(th));}

// ================= specs (출처 표시: [카탈로그] 판매처·제조사 표기값, [가정] 내 가정) =================
const BATT=(function(){const y0=246,pitch=21.6,rows=10,cells=[],rowZ=[];
  for(let i=0;i<rows;i++){const y=y0+pitch*(i+0.5);const zb=Math.max(-23,zs(y)+16+3.4);rowZ.push(zb);for(const x of[-10.7,10.7])cells.push(V(x,y,zb+1.5+35.15));}
  return {z0:Math.min(...rowZ)+1.5,z1:Math.max(...rowZ)+1.5+70.3,rowZ,pitch,y0,y1:y0+pitch*rows,cells,S:10,P:2,Ah:5.0,Vn:3.6,Rc:0.016,mCell:0.070,
    name:'21700 5.0 Ah 고전류 셀 (Molicel P50B 급, 판매처 표기 기준 5 Ah·연속 60 A·70 g — 가정)'};})();
BATT.Wh=BATT.S*BATT.P*BATT.Ah*BATT.Vn; BATT.V=BATT.S*BATT.Vn;
// lumbar linear actuators: through-screw (screw passes the upper nut trunnion; no body-length limit)
const LIN={A:[V(52,160,32),V(-52,160,32)],B:[V(46,300,56),V(-46,300,56)],
  screw:{name:'SFU1204 볼스크류 Ø12 리드 4',d:12,lead:4,eta:0.9,etaB:0.8,nutD:24,nutFl:40,nutL:40,Ca:902*9.81,C0a:1884*9.81,src:'[카탈로그] Anaheim Automation SFU 시트: d12 l4, 너트 D24·플랜지 40·L40, Ca 902 kgf, C0a 1884 kgf'},
  motor:{name:'maxon EC-i 40 70 W (449470)',D:40,Len:36,m:0.24,Tn:0.0848,Tst:0.728,nN:8720,Vn:36,src:'[카탈로그] maxon 449470: Ø40, 240 g, 정격 84.8 mN·m, 정지 728 mN·m, 정격 8720 rpm @36 V. 길이 36 mm 는 [가정]'},
  gear:{name:'유성 감속기 26:1 2단 (maxon GP 42 C 급) + 벨트 1:1',i:26,eta:0.81*0.95,D:42,Len:55,m:0.31,src:'[가정] 치수·효율·질량 미확인 (GP 42 C 카탈로그 확인 필요)'},
  brake:{name:'무여자 작동(스프링) 브레이크 Ø40×20, 0.10 N·m (모터 축)',T:0.10,D:40,Len:20,m:0.07,P:4,src:'[가정] 형번 미정, 전원 켜야 풀림 (꺼지면 잠김)'},
  derate:0.7, // 폼·실리콘 속 밀폐 연속 토크 비율 [가정]
};
const LPIV=[V(0.76,0,0.65),V(-0.76,0,0.65)]; // lower pivot pin-1 axes (T frame)
LIN.FcScrew=T=>T*2*Math.PI*LIN.screw.eta/(LIN.screw.lead/1000);           // N from screw torque
LIN.Tscrew_cont=LIN.motor.Tn*LIN.derate*LIN.gear.i*LIN.gear.eta;           // N·m at screw (sealed continuous, AK60 output → belt 1:1)
LIN.Fc=LIN.FcScrew(LIN.Tscrew_cont);
LIN.Fp=2500;  // 피크 전류 제한으로 정함 (볼스크류 Ca 의 28 %), [가정]
LIN.vmax=LIN.motor.nN/LIN.gear.i/60*LIN.screw.lead;                          // mm/s at nominal speed
// power-off holding: brake on motor shaft, screw back-driving torque through gearhead
LIN.holdF=F=>F*(LIN.screw.lead/1000)*LIN.screw.etaB/(2*Math.PI)/LIN.gear.i*0.7; // N·m at brake on motor shaft (감속기 역구동 η 0.7 가정)
const TW={name:'프레임리스 BLDC 7010 급 + 사이클로이드 30:1 (가정 Ø80×50, 중공 Ø36)',Tc:24,Tp:66,fric:1.5,src:'[가정] 모터 연속 1.0 / 피크 2.75 N·m × 30 × η 0.8'};
const XR={name:'크로스롤러 RB6013 급 (60×90×13, 0.3 kg)',C0:9000,dp:76,src:'치수·질량 [판매처 표기], C0 9 kN 은 [가정] (카탈로그 미확인)'};

// ================= joints / frames =================
// P = pelvis (fixed). T = twist block (Ry about vertical axis through (0,*,−30)). R = gimbal ring (Rx about J). C = chest (Rz about J in ring frame).
const TWZ=-30, P0=V(0,100,TWZ), J=V(0,192,-20);
const S={twist:0,flex:0,side:0,breath:0};
const SL=[['twist','비틀기 (오른쪽+)',-35,35],['flex','굽힘 (앞+)',-20,50],['side','옆굽힘 (오른쪽+)',-25,25],['breath','숨 (%)',0,100]];
function rotAbout(p,R){return new THREE.Matrix4().makeTranslation(p.x,p.y,p.z).multiply(R).multiply(new THREE.Matrix4().makeTranslation(-p.x,-p.y,-p.z));}
const Rx=a=>new THREE.Matrix4().makeRotationX(a*D2R), Ry=a=>new THREE.Matrix4().makeRotationY(a*D2R), Rz=a=>new THREE.Matrix4().makeRotationZ(a*D2R);
function sideLim(flex){return 25-0.4*Math.max(0,-flex)-0.8*Math.max(0,flex-25);} // workspace limit (가정, 한계일 뿐 연동 아님): 젖히거나 깊이 숙이면 옆굽힘 한계 감소
function twLim(flex){return 35-0.6*Math.max(0,flex-30);} // 깊이 숙이면 비틀기 한계 감소 (가정, 나사 끝 경로 때문)
function limitPose(s){s.flex=clamp(s.flex,-20,50);const L=sideLim(s.flex);s.side=clamp(s.side,-L,L);const T=twLim(s.flex);s.twist=clamp(s.twist,-T,T);}
function poseOf(s){return {tw:s.twist,f:s.flex,s:s.side};}
function frameMats(P){
  const T=rotAbout(P0,Ry(P.tw));
  const R=T.clone().multiply(rotAbout(J,Rx(P.f)));
  const C=R.clone().multiply(rotAbout(J,Rz(-P.s)));
  return {P:new THREE.Matrix4(),T,R,C};
}
// ================= reserved envelopes of other modules (registered: nothing of the torso may enter) =================
const RES=[];
function resBox(name,w,h,d,fr,pos,info){const m=pBox(name,w,h,d,M.res,fr,pos,{res:true,info});RES.push(m);
  const e=new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry),M.resEdge);m.add(e);return m;}
function resCyl(name,r,h,fr,pos,axis,info){const m=pCyl(name,r,h,M.res,fr,pos,axis,{res:true,info});RES.push(m);return m;}
// ================= pelvis (P) =================
// v3: leg plan A (INTERFACES 메인 결정 2) with the leg builder's reserve (leg3d_progress "몸통 예약", 11-17 첫 판, R1~R5):
// hip flex actuator AK80-64 class inside the pelvis on the hip axis; the leg module brings its own support whose Ø80 flange top face is y 61 at (±54, 0).
// The torso main plate sits directly on those two flanges (underside y 61); the twist drive is stacked ON the plate.
const HIPX=85, LEGR={src:'leg3d_progress "몸통 예약" R1~R5 (11-17 첫 판, 다리 v3 설계값 — 다리 검사로 바뀔 수 있음)',fl:{x:54,y:61,r:40,bc:34,holes:[[77.4,13.5],[77.4,-13.5]]}};
const PL={y0:61,y1:77}; // main plate Al 16 mm
const TWA={r:40,y0:77,y1:119}; // twist actuator Ø80×42 (가정) on top of the plate
const XRY=125.5;               // crossed-roller centre (13 high: 119..132)
(function(){
  for(const s of[1,-1]){const sd=s>0?'우':'좌';const L='다리 모듈 예약 '+sd+' ';
    resCyl(L+'R1 굽힘 구동기 AK80-64급 r52 (틈 3 포함)',52,68,'P',V(s*39,0,0),'x',LEGR.src);
    resBox(L+'R2 뒤판',6,106,84,'P',V(s*5,8,0),LEGR.src);
    resBox(L+'R2 이음판',18,8,60,'P',V(s*11,57,0),LEGR.src);
    resCyl(L+'R2 다리 플랜지 Ø80',40,8,'P',V(s*LEGR.fl.x,57,0),'y',LEGR.src);
    resCyl(L+'R3 요크 회전 공간 r52',52,75,'P',V(s*107.5,0,0),'x',LEGR.src);PARTS[PARTS.length-1].noSkin=true; // skin margin reported separately (leg's job)
    const r4=resBox(L+'R4 허벅지 위 운동 공간 (|x|≥60, y<−10)',140,110,300,'P',V(s*130,-65,0),LEGR.src);PARTS[PARTS.length-1].noSkin=true;r4.visible=false;
    // torso-side bolt heads (M4 ×6 on Ø68 around (±54, 61, 0)) + wiring passages Ø14 ×2 at (±77.4, ±13.5)
    addM(new THREE.SphereGeometry(6,12,8),M.cg2,'P',V(HIPX*s,0,0));
  }
  // pelvis main plate: Al 16 mm on the leg flanges, follows the inner wall at y 69 (inset 22); holes Ø16 = leg wiring (matches leg Ø14 holes)
  const poly=[];for(let i=0;i<40;i++){const th=i/40*Math.PI*2;const p=wallPt(69,th,22);poly.push([p.x,p.z]);}
  const ph=[];LEGR.fl.holes.forEach(([x,z])=>{ph.push([x,z,8]);ph.push([-x,z,8]);});
  const pl=pPrism('골반 주판 Al 16t',poly,PL.y0,PL.y1,M.alu,'P',{},ph);for(const s of[1,-1])for(let i=0;i<6;i++){const a=i/6*Math.PI*2;addM(new THREE.CylinderGeometry(4,4,4,10),M.dark,null,V(s*(LEGR.fl.x+LEGR.fl.bc*Math.cos(a)),PL.y1+2-(PL.y0+PL.y1)/2,LEGR.fl.bc*Math.sin(a)),pl);} // torso-side M4 heads
  label('골반 주판 Al 16 mm: 밑면 y 61 이 다리 플랜지 Ø80 두 개 (±54, 0) 위에 볼트 (Ø68 ×6), 다리 배선 구멍 Ø16 ×4',pl);
  // twist actuator: frameless BLDC + cycloid 30:1 (가정 Ø80×42) on the plate, inside an Al tube that carries the crossed-roller outer ring
  const tw=pCyl('비틀기 구동기 (Ø80×42)',TWA.r,TWA.y1-TWA.y0,M.dark,'P',V(0,(TWA.y0+TWA.y1)/2,TWZ),'y');label('비틀기 구동기 BLDC+사이클로이드 30:1 (가정 Ø80×42), 주판 위',tw);
  pAnn('비틀기 하우징 Al 관 Ø96',42,48,TWA.y1-TWA.y0,M.alu,'P',V(0,(TWA.y0+TWA.y1)/2,TWZ),'y');
  const cr=pAnn('크로스롤러 바깥 링 (RB6013급 Ø90)',37.6,45,13,M.steel,'P',V(0,XRY,TWZ),'y');label('크로스롤러 RB6013 급 60×90×13 (치수 판매처 표기)',cr);
  // ilium wings (PLA shells, cosmetic) + sacrum plate + pubic tubes
  for(const s of[1,-1]){const sd=s>0?'우':'좌';
    const nu=22,nv=10,pos=[],idx=[];
    for(let i=0;i<=nu;i++){const u=i/nu;const th=s*lerp(0.72,2.45,u);const yc=lerp(92,88,u)+6*Math.sin(Math.PI*u);
      const crest=wallPt(yc-6,th,lerp(19,21,u));const rim=wallPt(lerp(57,60,u),th,lerp(24,28,u)); // v3: lower edge raised above the leg reserve R3 (r52)
      for(let j=0;j<=nv;j++){const v=j/nv;const p=rim.clone().lerp(crest,v);pos.push(p.x,p.y,p.z);}}
    for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+1,c=a+nv+1,d=c+1;idx.push(a,c,b,b,c,d);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
    const w=pShell('장골 외형 '+sd+' (PLA 장식)',g,M.bone,'P',1.5,{deco:true});if(s>0)label('장골 (PLA 외형, 피부 받침)',w);
    pTube('치골 가지 '+sd+' (PLA 장식)',[wallPt(36,s*0.55,13),wallPt(8,s*0.28,12),wallPt(-16,s*0.08,13)],5,M.bone,'P',{deco:true});
  }
  const sp=[];for(let i=0;i<=8;i++){const t=i/8;sp.push(V(0,lerp(-46,22,t),zs(lerp(-46,22,t))+lerp(-4,-6,t)));}
  pTube('천골·꼬리뼈 외형 (PLA 장식)',sp,9,M.bone,'P',{deco:true});
})();
// ================= twist block (T) + gimbal (R) =================
(function(){
  pAnn('크로스롤러 안 링',30,37.4,13,M.steel,'T',V(0,XRY,TWZ),'y');
  pCyl('비틀기 출력 허브',36,8,M.alu,'T',V(0,XRY+11,TWZ),'y');
  pRod('T 기둥 (Al 관 Ø28)',V(0,XRY+14,TWZ),V(0,148,-22),14,M.alu,'T');
  // lower fork: base + two arms carrying the ring's x pins (flex axis)
  pBox('아래 포크 바닥',74,8,30,M.alu,'T',V(0,152,-20));
  for(const s of[1,-1])pBox('아래 포크 팔 '+(s>0?'우':'좌'),8,50,26,M.alu,'T',V(32*s,181,-20));
  // front crossbar carrying the linear lower pivots
  // lower 2-axis pivots of the linears (v3 drawn): bar under the pivots, clevis ears ±25 around each pivot A, pin 1 along x; pin 2 (cross) moves with the linear
  pBox('리니어 아래 받침 앞 막대',160,16,20,M.alu,'T',V(0,136,32));
  for(const s of[1,-1]){const sd=s>0?'우':'좌';pBox('리니어 아래 받침 팔 '+sd,8,32,40,M.alu,'T',V(28*s,152,10));
    // pin-1 axis p = horizontal, ⟂ to the drive-pack offset (so the belt and gearbox swing clear of the stubs); stubs from the ears into the housing sides
    const p=LPIV[s>0?0:1],th=Math.atan2(-p.z,p.x),A=LIN.A[s>0?0:1];
    for(const e of[-1,1]){pBox('리니어 아래 클레비스 귀 '+sd+(e<0?' 안':' 밖'),6,36,20,M.alu,'T',A.clone().addScaledVector(p,25*e).add(V(0,-6,0)),{rot:[0,th,0]});
      pRod('리니어 아래 핀1 Ø10 '+sd+(e<0?' 안':' 밖'),A.clone().addScaledVector(p,13*e),A.clone().addScaledVector(p,28*e),5,M.steel,'T');}}
  // gimbal ring (frame R): torus R20 r5 in xz plane + 4 pins
  pTor('짐벌 링 (강, 단면 Ø12)',20,6,M.steel,'R',J.clone(),[Math.PI/2,0,0]);
  for(const s of[1,-1]){pCyl('굽힘 핀 Ø10 '+(s>0?'우':'좌'),5,14,M.steel,'R',J.clone().add(V(29*s,0,0)),'x');
    pCyl('옆굽힘 핀 Ø10 '+(s>0?'앞':'뒤'),5,14,M.steel,'R',J.clone().add(V(0,0,29*s)),'z');}
  label('요추 관절 1개 (2축 짐벌, 강 링 단면 Ø12, 핀 Ø10) — 구속 없음',FR.R,J.clone().add(V(40,0,0)));
})();
// posterior lumbar covers (spinous + transverse processes only, PLA, cosmetic). vertebral-body spot is the mechanism
function vertebra(fr,y,kind,name,bodyOn){
  const g=new THREE.Group();g.position.set(0,y,zs(y));g.rotation.x=Math.atan(zsd(y));FR[fr].add(g);
  const r=kind==='L'?18:kind==='T'?lerp(15,12,(y-293)/250):10.5, h=kind==='L'?24:kind==='T'?16:12;
  if(bodyOn)pCyl(name+' 몸통',r,h,M.bone,fr,V(0,0,0),'y',{deco:true,vert:true},g);
  const spL=kind==='L'?15:kind==='T'?(y>500?12:17):14, spAng=kind==='L'?0.15:kind==='T'?0.65:0.35, spW=kind==='L'?9:6, spH=kind==='L'?14:8;
  const ro=kind==='L'?17:r;
  pBox(name+' 가시돌기',spW,spH,spL,M.bone,fr,V(0,-Math.sin(spAng)*spL/2,-ro-4-Math.cos(spAng)*spL/2),{deco:true,vert:true,rot:[-spAng,0,0]},g);
  if(kind!=='L'){const tw=kind==='T'?46:40;pBox(name+' 가로돌기',tw,6,8,M.bone,fr,V(0,2,-ro-2),{deco:true,vert:true},g);}
  return g;
}
vertebra('T',142,'L','L5');vertebra('T',166,'L','L4'); // v3: raised (crossed roller now at y 119..132)
vertebra('C',266,'L','L1');
const YT=k=>293+(12-k)*22.5; // T12 = 293 … T1 = 540.5
for(let k=12;k>=1;k--)vertebra('C',YT(k),'T','T'+k,true);
vertebra('C',562,'C','C7',true);

// ================= chest (C) =================
const CF=FR.C;
const TABY=[365,455], SHO={x:165,y:466,z:0}, AF={x0:124,x1:129,r:40}, BOXR={x0:47,x1:129,y0:353,y1:501,z:35};
(function(){
  // upper fork of the gimbal (z pins = side-bend axis)
  pBox('위 포크 바닥',30,8,74,M.alu,'C',V(0,220,-20));
  for(const s of[1,-1])pBox('위 포크 팔 '+(s>0?'앞':'뒤'),24,36,8,M.alu,'C',V(0,202,-20+31*s));
  // spine tube (Al Ø14, load path chest → fork) — vertebral bodies are PLA covers around it
  const sp=[];for(let y=236;y<=548;y+=12)sp.push(c0(y));sp[0]=V(0,224,-22);pTube('척추관 Al Ø14',sp,7,M.alu,'C');
  // shoulder reserve boxes (hand3d_progress 갱신: one side x 47..129, y 353..501, z ±35, 스프링 없음) + arm flange Ø80 at |x| 124..129
  for(const s of[1,-1]){const sd=s>0?'우':'좌';
    const bx=resBox('어깨 예약 상자 '+sd+' (팔 모듈: 굽힘·벌림 하모닉, 스프링 없음)',BOXR.x1-BOXR.x0,BOXR.y1-BOXR.y0,2*BOXR.z,'C',V(s*(BOXR.x0+BOXR.x1)/2,(BOXR.y0+BOXR.y1)/2,0),'hand3d_progress "몸통 예약 상자 갱신" 82×148×70');
    PARTS[PARTS.length-1].noSkin=true;
    // actual hand3d shapes inside the box (for the skin check only): two harmonic drives Ø70×68
    resCyl('팔 하모닉 굽힘 '+sd+' (hand3d Ø70×68)',35,68,'C',V(s*90,466,0),'x','hand3d 19:20');PARTS[PARTS.length-1].inBox=true;
    resCyl('팔 하모닉 벌림 '+sd+' (hand3d Ø70×68)',35,68,'C',V(s*90,388,0),'x','hand3d 19:20');PARTS[PARTS.length-1].inBox=true;
    const af=pAnn('팔 플랜지 '+sd+' Ø80 (가운데 Ø14 = 팔 벌림 속축)',7,AF.r,AF.x1-AF.x0,M.alu,'C',V(s*(AF.x0+AF.x1)/2,SHO.y,SHO.z),'x');
    for(let i=0;i<6;i++){const a=i/6*Math.PI*2;addM(new THREE.CylinderGeometry(2.6,2.6,6,10),M.dark,null,V(34*Math.cos(a),0,34*Math.sin(a)),af);}
    for(const a of[Math.PI/2,-Math.PI/2])addM(new THREE.CylinderGeometry(7,7,5.6,20),M.dark,null,V(22*Math.cos(a),0,22*Math.sin(a)),af); // wiring holes Ø14 ×2, r 22 (front / back of the shaft)
    if(s>0)label('팔 연결 Ø80 플랜지 (면 x ±124~129, 볼트원 Ø68 ×6, 가운데 Ø14 속축, 배선 Ø14 ×2 앞·뒤 r22) + 예약 상자',af);
    // shoulder frame: flange rim clamps outside the box (|z| 36..44), down the side wall, under the box to the battery cage
    // arm-module housing (box) bolts to the battery cage through 2 tabs on its inner face x ±35 (y 290, 470) — hand3d 쪽 대응 자리 필요
    for(const ty of[TABY[0],TABY[1]])pBox('어깨 상자 탭 '+sd+' y'+ty,18,14,50,M.alu,'C',V(s*38,ty,4)); // x 29..47: cage side plate → box inner face
  }
  // battery: 10S2P 21700 (Molicel P50B 급, 가정) cells along z, 2 across, 10 rows; holder end plates + Al cage side plates
  BATT.cells.forEach((c,i)=>{const m=pCyl('셀 '+(i+1),10.7,70.3,M.battery,'C',c,'z');if(i===0)label('배터리 10S2P 21700 ×20 (36 V, 360 Wh, 가정 셀 5 Ah)',m);});
  BATT.rowZ.forEach((zb,i)=>{const y=BATT.y0+BATT.pitch*(i+0.5);pBox('배터리 끝판 뒤 '+(i+1),47,BATT.pitch,3,M.plaGrey,'C',V(0,y,zb));pBox('배터리 끝판 앞 '+(i+1),47,BATT.pitch,3,M.plaGrey,'C',V(0,y,zb+3+70.3));});
  for(const s of[1,-1]){const sd=s>0?'우':'좌';
    pBox('배터리 케이지 옆판 '+sd+' Al 5t',5,BATT.y1-BATT.y0+4,BATT.z1-BATT.z0+3,M.alu,'C',V(s*26.5,(BATT.y0+BATT.y1)/2,(BATT.z0+BATT.z1)/2));
    pBox('BMS·드라이버 보드 '+sd+' 아래',4,55,44,M.pcb,'C',V(s*31.5,327.5,8));pBox('BMS·드라이버 보드 '+sd+' 위',4,70,44,M.pcb,'C',V(s*31.5,410,8)); // split around the box tab
    // upper pivot bracket for the linear (fixed to cage side plate)
    pBox('리니어 위 받침 '+sd,7,24,14,M.alu,'C',V(s*24.5,LIN.B[0].y,LIN.B[0].z-4));
    pCyl('리니어 위 핀 Ø12 '+sd,6,10,M.steel,'C',V(s*31,LIN.B[0].y,LIN.B[0].z),'x'); // bracket face x 28 → into the trunnion side (x 32..36)
  }
  label('BMS + 모터 드라이버 보드 (케이지 양옆)',FR.C,V(32,370,40));
  // computer + blower above the pack, between the shoulder boxes
  const comp=pBox('메인 컴퓨터 (방열판 포함)',56,32,52,M.comp,'C',V(0,484,6));label('메인 컴퓨터 (Orin NX급 모듈 + 소형 캐리어 + 방열판, 가정 56×32×52)',comp);
  const bl=pBox('송풍기 50 mm급',50,13,48,M.dark,'C',V(0,507.5,4));label('송풍기 50 mm급 (가정: 최대 4 L/s, 정압 300 Pa)',bl);
  // breathing: sternum swings about the manubrium top, servo + cam
  const bs=pBox('숨쉬기 서보',23,12,22,M.servo,'C',V(0,396,63));label('숨쉬기 서보 (MG90S급, 장식 기능)',bs);
  // neck column (Al tube Ø24, bore Ø20 = head harness) + head flange Ø60
  pTube('목 기둥 Al Ø24 (속 Ø20 = 머리 배선)',[c0(540).add(V(0,0,10)),V(0,566,-19),V(0,594,-12)],12,M.alu,'C');
  const nf=pCyl('목 플랜지 Ø60',30,8,M.alu,'C',V(0,598,-12),'y');label('머리 연결 Ø60 플랜지 (y 598, 4×M4)',nf);
  // cooling ducts OD 32 / ID 28 (intake left, exhaust right) on TPU adapters on the blower top, open ends under the head-skin seam
  for(const s of[-1,1]){pCyl((s<0?'흡기':'배기')+' 덕트 이음 (TPU)',16,6,M.tpu,'C',V(18*s,517,4),'y');
    const pts=[V(18*s,520,4),V(24*s,533,-8),V(30*s,553,-16),V(31*s,568,-15)];
    const d=pTube((s<0?'흡기':'배기')+' 덕트 Ø32 (안 Ø28)',pts,16,s<0?M.airIn:M.airOut,'C',{duct:true});
    if(s<0)label('흡기 덕트 바깥 Ø32 / 안 Ø28 (목 왼쪽, 머리 피부 이음 아래로)',d);else label('배기 덕트 Ø32 / 안 Ø28 (목 오른쪽)',d);}
})();
// ribs + sternum + cartilage (C), ribs pass outside the shoulder boxes
const yFront=[0,505,478,458,438,418,398,380];
const ribInset=(y,th)=>{const a=Math.abs(wrapA(th)),lat=sstep(0.5,1.3,a)*(1-sstep(1.9,2.4,a));
  return 12+4.5*sstep(495,520,y)+7*(1-sstep(250,300,y))+11*sstep(1.6,2.5,a)+8*sstep(470,530,y)*(1-lat)+8*(1-sstep(250,320,y))*sstep(1.4,2.2,a);};
const inBoxZone=p=>(Math.abs(p.x)>BOXR.x0-6&&Math.abs(p.z)<BOXR.z+8&&p.y>BOXR.y0-8&&p.y<BOXR.y1+8)||(Math.abs(p.x)>28&&Math.abs(p.x)<84&&p.y>286&&p.y<440&&p.z>34)||(Math.abs(p.x)>40&&p.y<300&&p.z>-20); // + window for the linear screw path + costal margin over the linear pods
function ribPath(k,s,t){const yb=YT(k)+3;const yf=k<=7?yFront[k]:YT(k)-55-(k-8)*12;const dip=10+4*k;
  const y=yb+(yf-yb)*t-dip*Math.pow(Math.sin(Math.PI*Math.min(t,1)),1.5);const th=s*lerp(Math.PI-0.33,0.14,t);
  return wallPt(y,th,ribInset(y,th));}
const stG=new THREE.Group();CF.add(stG);stG.matrixAutoUpdate=false;
const cartG=new THREE.Group();CF.add(cartG);cartG.matrixAutoUpdate=false;
const ST_PIV=V(0,522,52);let breathV=0;
function breathMat(f){return rotAbout(ST_PIV,new THREE.Matrix4().makeRotationX(-f*4.5*breathV/150));}
(function(){
  for(let k=1;k<=12;k++)for(const s of[1,-1]){const sd=s>0?'우':'좌';
    const tb=k<=7?0.8:k<=9?0.7:(k===10?0.5:k===11?0.26:0.2);
    const bony=[];for(let i=1;i<=32;i++)bony.push(ribPath(k,s,tb*i/32));
    // ribs stop at the shoulder reserve box (side wall there = arm-module housing + shoulder frame)
    const segs=[[]];bony.forEach(p=>{if(inBoxZone(p)){if(segs[segs.length-1].length)segs.push([]);}else segs[segs.length-1].push(p);});
    segs.filter(g=>g.length>=3).forEach((g,gi)=>{const rm=pTube('갈비뼈 '+k+sd+(gi?' 앞':''),g,k<=2?4.5:4,M.bone,'C',{rib:true,deco:true});if(k===6&&s>0&&gi===0)label('갈비뼈 (PLA, 피부 받침; 어깨 상자 구간은 끊김)',rm,g[Math.floor(g.length/2)].clone());});
    if(k<=9){let cart=[];
      if(k<=7){for(let i=0;i<=12;i++)cart.push(ribPath(k,s,tb+(1-tb)*i/12));}
      else{const a=ribPath(k,s,tb),b=ribPath(k-1,s,0.9);const mid=a.clone().lerp(b,0.5).add(V(0,6,4));cart=[a,mid,b];}
      if(cart.some(inBoxZone)){const keep=[];cart.forEach(p=>{if(!inBoxZone(p))keep.push(p);});cart=keep.filter((p,i)=>i===keep.length-1||true);if(cart.length<3||cart.some((p,i)=>i&&p.distanceTo(cart[i-1])>20))cart=cart.filter(p=>Math.abs(p.x)<=25);}
      if(cart.length>=2){if(cart.length===2)cart.splice(1,0,cart[0].clone().lerp(cart[1],0.5));
      const cm=pTube('늑연골 '+k+sd+' (TPU)',cart,3.5,M.tpu,'C',{rib:true,cart:true,deco:true},cartG);if(k===8&&s>0)label('늑연골 (TPU, 숨쉬기 때 휨)',cm,cart[1].clone());}}
  }
  const wid=y=>y>476?lerp(30,46,(y-476)/47):y>378?lerp(24,31,(y-378)/98):lerp(10,22,(y-350)/28);
  for(let y=352;y<=508;y+=8){const e=sect(y);const z=e.zc+rBase(e,0)+rBump(y,0)-13;pBox('흉골 y'+y,wid(y),8.6,8,M.bone,'C',V(0,y,z),{thin:true,deco:true},stG);}
  label('흉골판 (숨쉬기: 서보로 4.5 mm 앞으로)',stG,V(0,420,90));
  // clavicles + scapulae (fixed to the chest now: no shrug)
  for(const s of[1,-1]){const sd=s>0?'우':'좌';
    const clav=[];for(let i=0;i<=12;i++){const t=i/12;clav.push(wallPt(lerp(507,513,t),s*lerp(0.2,1.30,t),lerp(12.5,16,t)));}
    pTube('쇄골 '+sd,clav,5,M.bone,'C',{thin:true,deco:true});
    const corners=[[Math.PI-0.42,488],[Math.PI-0.52,362],[Math.PI-1.12,468]];
    const pos=[],idx=[],N=10;const id=(i,j)=>i*(N+1)-i*(i-1)/2+j;
    for(let i=0;i<=N;i++)for(let j=0;j<=N-i;j++){const a=i/N,b=j/N,c=1-a-b;
      const th=s*(corners[0][0]*c+corners[1][0]*a+corners[2][0]*b),y=corners[0][1]*c+corners[1][1]*a+corners[2][1]*b;
      const p=wallPt(y,th,10.5);pos.push(p.x,p.y,p.z);}
    for(let i=0;i<N;i++)for(let j=0;j<N-i;j++){idx.push(id(i,j),id(i+1,j),id(i,j+1));if(j<N-i-1)idx.push(id(i+1,j),id(i+1,j+1),id(i,j+1));}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
    const sc=pShell('견갑골 '+sd+' (PLA 판)',g,M.bone,'C',2,{deco:true});if(s>0)label('견갑골 (PLA 판, 등 피부로 비침)',sc,wallPt(430,s*(Math.PI-0.7),10));
    const spn=[wallPt(452,s*(Math.PI-0.47),9),wallPt(478,s*(Math.PI-0.95),8),wallPt(498,s*(Math.PI-1.22),9.5)];
    // scapular spine dropped (v2): conflicted with rib 2 and skin; the plate edge already shows through the skin
  }
})();

// ================= dynamic parts: linear actuators + harness (world coords, re-placed each pose) =================
let FM=frameMats(poseOf(S)),FMinv={};
function linLenP(P){const F=frameMats(P);return [0,1].map(i=>LIN.A[i].clone().applyMatrix4(F.T).distanceTo(LIN.B[i].clone().applyMatrix4(F.C)));}
LIN.Lmin=1e9;LIN.Lmax=-1e9;
for(let f=-20;f<=50;f+=2.5)for(let s=-25;s<=25;s+=2.5){if(Math.abs(s)>sideLim(f))continue;linLenP({tw:0,f,s}).forEach(L=>{LIN.Lmin=Math.min(LIN.Lmin,L);LIN.Lmax=Math.max(LIN.Lmax,L);});}
LIN.stroke=LIN.Lmax-LIN.Lmin;LIN.screwLen=LIN.Lmax+20;  // screw from lower bearing to tip margin
const LD=[0,1].map(i=>{const sd=i?'좌':'우';return {
  house:dCyl('리니어 아래 베어링 하우징 '+sd,M.linA,16,{lin:i}),
  gear:dCyl('리니어 감속기 '+sd,M.dark,21,{lin:i}),motor:dCyl('리니어 모터 '+sd,M.linA,20,{lin:i}),brake:dCyl('리니어 브레이크 '+sd,M.brake,20,{lin:i}),
  belt:dCyl('리니어 벨트 덮개 '+sd,M.dark,9,{lin:i}),screw:dCyl('볼스크류 '+sd,M.steel,6,{lin:i}),
  nut:dCyl('너트 트러니언 '+sd,M.alu,14,{lin:i}),pin2a:dCyl('리니어 아래 십자핀2 Ø9 '+sd+' a',M.steel,4.5,{lin:i}),pin2b:dCyl('리니어 아래 십자핀2 Ø9 '+sd+' b',M.steel,4.5,{lin:i}),guard:dCyl('나사 끝 보호관 '+sd,M.ghost,9,{lin:i})};});
label('리니어 (볼스크류 SFU1204 + maxon EC-i 40 + 26:1 + 벨트 + 브레이크), 나사가 위 너트를 관통',LD[0].house.m);
label('무여자 브레이크 (전원 꺼지면 잠김, 모터 뒤끝)',LD[0].brake.m);
let LINW=[];
function updateActuators(){
  const RT=new THREE.Matrix4().extractRotation(FM.T);
  LINW=[0,1].map(i=>{const a=LIN.A[i].clone().applyMatrix4(FM.T),b=LIN.B[i].clone().applyMatrix4(FM.C);const L=a.distanceTo(b);const d=b.clone().sub(a).normalize();
    const o=V(i?-0.65:0.65,0,-0.76).applyMatrix4(RT);o.addScaledVector(d,-o.dot(d)).normalize().multiplyScalar(40);
    const at=(t,off)=>a.clone().addScaledVector(d,t).add(off?o:V(0,0,0));
    const D=LD[i];placeD(D.house,at(-6),at(24));placeD(D.gear,at(-36,1),at(19,1));placeD(D.motor,at(19,1),at(55,1));placeD(D.brake,at(56,1),at(76,1)); // v3: brake on the motor's far end (was under the gearbox → hit the pelvis plate at the back-bend corner)
    {const xa=LPIV[i].clone().applyMatrix4(RT);const ax=xa.clone().cross(d).normalize();placeD(D.pin2a,a.clone().addScaledVector(ax,12),a.clone().addScaledVector(ax,22));placeD(D.pin2b,a.clone().addScaledVector(ax,-12),a.clone().addScaledVector(ax,-22));}
    placeD(D.belt,at(-1),at(-1,1));const tip=LIN.screwLen-(LIN.Lmax-L)*0;const tipP=at(24+LIN.screwLen-24);
    placeD(D.screw,at(24),tipP);placeD(D.nut,b.clone().addScaledVector(d,-16),b.clone().addScaledVector(d,16));placeD(D.guard,b.clone().addScaledVector(d,17),tipP.clone().addScaledVector(d,3));
    return {a,b,L,d,tip:tipP};});
}
// harness: flexible cables, registered as capsules whose points follow the frames
const LEGW=[['C',V(21,300,-40)],['C',V(21,240,-42)],['R',V(21,192,-58)],['T',V(21,150,-52)],['T',V(45,140,-55)],['P',V(56,118,-50)],['P',V(72,96,-30)],['P',V(77.4,84,-13.5)],['P',V(77.4,70,-13.5)],['P',V(77.4,56,-13.5)]]; // → plate hole → leg flange hole R2c (x 77.4, z −13.5)
const LEGWL=LEGW.map(([f,p])=>[f,V(-p.x,p.y,p.z)]);
const HARN=[
 {name:'다리 배선 우',r:3.5,mat:M.wire,pts:LEGW.map(([f,p])=>[f,p.clone()])},
 {name:'다리 배선 좌',r:3.5,mat:M.wire,pts:LEGWL},
 {name:'팔 배선 우',r:3,mat:M.wire2,pts:[['C',V(31,430,24)],['C',V(40,440,22)],['C',V(52,446,20)]]},
 {name:'팔 배선 좌',r:3,mat:M.wire2,pts:[['C',V(-31,430,24)],['C',V(-40,440,22)],['C',V(-52,446,20)]]},
 {name:'리니어 배선 우',r:2.5,mat:M.wire3,pts:[['C',V(31,302,-18)],['C',V(31,283,-34)],['C',V(30,250,-40)],['R',V(36,205,-50)],['T',V(52,196,-46)],['T',V(64,192,-40)]]},
 {name:'리니어 배선 좌',r:2.5,mat:M.wire3,pts:[['C',V(-31,302,-18)],['C',V(-31,283,-34)],['C',V(-30,250,-40)],['R',V(-36,205,-50)],['T',V(-52,196,-46)],['T',V(-64,192,-40)]]},
];
HARN.forEach(h=>{const m=new THREE.Mesh(new THREE.BufferGeometry(),h.mat);m.frustumCulled=false;dyn.add(m);h.part=reg(m,h.name,'D','caps',{pts:[V(0,0,0),V(0,1,0)],r:h.r},{harn:true});h.part.pts=new Float32Array(3);});
label('배선: 다리(노랑)·팔(분홍)·리니어(보라), 관절 중심 가까이',HARN[0].part.m);
function harnWorld(h){return h.pts.map(([f,p])=>p.clone().applyMatrix4(FM[f]));}
function polyLen(P){let s=0;for(let i=1;i<P.length;i++)s+=P[i].distanceTo(P[i-1]);return s;}
function updateHarness(){HARN.forEach(h=>{const P=harnWorld(h);const m=h.part.m;m.geometry.dispose();
  const cv=new THREE.CatmullRomCurve3(P);m.geometry=new THREE.TubeGeometry(cv,P.length*8,h.r,8,false);
  const sp=cv.getPoints(P.length*4);h.part.prm.pts=sp;h.part.pts=new Float32Array(sCaps(sp,h.r,ST));
  let cx=0,cy=0,cz=0;sp.forEach(p=>{cx+=p.x;cy+=p.y;cz+=p.z;});h.part.bc.set(cx/sp.length,cy/sp.length,cz/sp.length);h.part.br=Math.max(...sp.map(p=>p.distanceTo(h.part.bc)))+h.r;h.len=polyLen(sp);});}
// CG markers (not parts)
const cgM=new THREE.Mesh(new THREE.SphereGeometry(9,16,12),M.cg);cgM.renderOrder=10;world.add(cgM);
const cgM2=new THREE.Mesh(new THREE.SphereGeometry(9,16,12),M.cg2);cgM2.renderOrder=10;world.add(cgM2);
label('무게중심: 몸통만 (빨강)',cgM);label('몸통+머리+팔 (노랑)',cgM2);

// ================= torso skin: one seamless shell incl. deltoid caps =================
const NR=141,NT=160,Y_BOT=-97,Y_TOP=607;
const rowY=[];for(let i=0;i<NR;i++)rowY.push(Y_BOT+(Y_TOP-Y_BOT)*i/(NR-1));
const nSV=NR*NT+2;
const REST=new Float32Array(nSV*3),BAMP=new Float32Array(nSV),BDIR=new Float32Array(nSV*3),SUITM=new Float32Array(nSV);
const skinGeo=new THREE.BufferGeometry();
(function(){
  const col=new Float32Array(nSV*3);
  for(let i=0;i<NR;i++){const y=rowY[i],e=sect(y);
    for(let j=0;j<NT;j++){const th=j/NT*Math.PI*2,k=i*NT+j;const c=Math.cos(th),s=Math.sin(th);
      const r=rBase(e,th,y)+rBump(y,th);let x=r*s,z=e.zc+r*c;z+=bustDz(x,y)*sstep(-0.15,0.55,c);
      REST[3*k]=x;REST[3*k+1]=y;REST[3*k+2]=z;
      BAMP[k]=4.5*g1(y,388,55)*Math.pow(Math.max(0,c),1.5)+1.3*g1(y,470,40)*Math.max(0,c);
      const dl=Math.hypot(s*0.6,0.25,c);BDIR[3*k]=s*0.6/dl;BDIR[3*k+1]=0.25/dl;BDIR[3*k+2]=c/dl;
      const fr=Math.pow(Math.max(0,c),0.7);
      const yb=lerp(58,66,1-Math.abs(c)),lo=lerp(338,322,fr),hi=lerp(386,420,fr);
      const briefs=1-sstep(yb-4,yb+4,y);
      const lobeSide=Math.abs(x)>132?1:0;
      const top=sstep(lo-5,lo+5,y)*(1-sstep(hi-5,hi+5,y))*(1-lobeSide);
      SUITM[k]=Math.max(briefs,top);
    }}
  const kb=NR*NT,kt=kb+1;const eb=sect(Y_BOT),et=sect(Y_TOP);
  REST.set([0,Y_BOT-2,eb.zc],3*kb);REST.set([0,Y_TOP+0.5,et.zc],3*kt);SUITM[kb]=1;SUITM[kt]=-1;
  const idx=[];
  for(let i=0;i<NR-1;i++)for(let j=0;j<NT;j++){const a=i*NT+j,b=i*NT+(j+1)%NT,c=(i+1)*NT+j,d=(i+1)*NT+(j+1)%NT;idx.push(a,b,c,b,d,c);}
  for(let j=0;j<NT;j++){idx.push(kb,(j+1)%NT,j);idx.push(kt,(NR-1)*NT+j,(NR-1)*NT+(j+1)%NT);}
  skinGeo.setAttribute('position',new THREE.Float32BufferAttribute(REST.slice(),3));
  skinGeo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  skinGeo.setIndex(idx);
})();
const skin=smesh(skinGeo,M.skin,world);skin.frustumCulled=false;
// ---------- reference shapes of the other modules (visual only, not checked) ----------
const REFG=new THREE.Group();world.add(REFG);const REFC=new THREE.Group();FR.C.add(REFC); // arms·head follow the chest frame
function lathe(prof,seg){const pts=prof.map(([t,r])=>new THREE.Vector2(Math.max(r,0.01),-t));const g=new THREE.LatheGeometry(pts,seg||48);
  const cols=[];for(let i=0;i<g.attributes.position.count;i++)cols.push(1,1,1);g.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));return g;}
const ARM_ABD=7;
(function(){
  const armP=[[-34,0],[-30,22],[-20,34],[0,41],[40,42],[150,37],[285,32],[300,33],[340,35],[430,29],[520,23],[560,25],[610,27],[660,20],[690,10],[700,0]];
  for(const s of[1,-1]){const a=smesh(lathe(armP,40),M.ref,REFC);a.position.set(s*SHO.x,SHO.y,SHO.z);a.rotation.z=s*ARM_ABD*D2R;a.userData.ref='arm';}
  const legP=[[-26,0],[-20,40],[-8,66],[20,80],[70,84],[200,72],[330,60],[405,52],[440,50],[520,54],[650,42],[760,32],[795,30],[800,0]];
  for(const s of[1,-1]){const l=smesh(lathe(legP,48),M.ref,REFG);l.position.set(s*88,0,4);l.userData.ref='leg';l.userData.suitY=-42;
    const f=smesh(new THREE.SphereGeometry(1,24,16),M.ref,REFG);f.scale.set(40,24,122);f.position.set(s*86,-816,46);
    const fc=[];for(let i=0;i<f.geometry.attributes.position.count;i++)fc.push(1,1,1);f.geometry.setAttribute('color',new THREE.Float32BufferAttribute(fc,3));}
  // head-module neck skin (reference): from the seam y 573 up, at the un-tucked torso radius → covers the torso skin by 3 mm
  {const pos=[],idx=[],cols=[],NY=14,NA=48;for(let i=0;i<=NY;i++){const y=NECK.seam-4+i*6;const ye=Math.min(y,607);const e=sect(ye);for(let j=0;j<NA;j++){const th=j/NA*Math.PI*2;const r=rBase(e,th,ye)+rBump(ye,th,true);pos.push(r*Math.sin(th),y,e.zc+r*Math.cos(th)+(y-ye)*0.15);cols.push(1,1,1);}}
   for(let i=0;i<NY;i++)for(let j=0;j<NA;j++){const a=i*NA+j,b=i*NA+(j+1)%NA,c=a+NA,d=b+NA;idx.push(a,c,b,b,c,d);}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));g.setIndex(idx);g.computeVertexNormals();
   const nk=smesh(g,M.ref,REFC);nk.userData.ref='neck';}
  // arm-module deltoid skin (reference): the v2 lobe surface the torso now tucks 3 mm under
  for(const s of[1,-1]){const prof=[];for(let y=522;y>=412;y-=3)prof.push([-(y-466),rdLobe(Math.min(521.9,Math.max(412.1,y)))]);const g=lathe(prof,40);const dm=smesh(g,M.ref,REFC);dm.position.set(s*LOBE.x,466,LOBE.z);dm.userData.ref='delt';}
  const hd=smesh(new THREE.SphereGeometry(1,40,28),M.ref,REFC);hd.scale.set(72,108,92);hd.position.set(0,707,16);
  const hc=[];for(let i=0;i<hd.geometry.attributes.position.count;i++)hc.push(1,1,1);hd.geometry.setAttribute('color',new THREE.Float32BufferAttribute(hc,3));
  label('참고 외형 (팔·다리·머리 단순형 — 각 모듈 초안이 실제 모양)',hd,V(0,1.1,0));
})();
function paintSkin(suit){
  const col=skinGeo.attributes.color.array;
  const cc=new THREE.Color();for(let k=0;k<nSV;k++){const m=SUITM[k];const c=m<0?CUT_RGB:cc.copy(SKIN_RGB).lerp(SUIT_RGB,suit?m:0);col[3*k]=c.r;col[3*k+1]=c.g;col[3*k+2]=c.b;}
  skinGeo.attributes.color.needsUpdate=true;
  REFG.children.concat(REFC.children).forEach(m=>{const g=m.geometry,pa=g.attributes.position,ca=g.attributes.color;if(!ca)return;const leg=m.userData.ref==='leg';
    for(let i=0;i<pa.count;i++){const yl=-pa.getY(i)*-1;const yw=leg?pa.getY(i):0;const c=(suit&&leg&&yw>-42)?SUIT_RGB:SKIN_RGB;ca.setXYZ(i,c.r,c.g,c.b);}ca.needsUpdate=true;});
}

// ================= deformation: spine-curve skinning + skin sliding with 2 designed fold lines =================
const Y0=40,Y1=330,DYS=2,NS=(Y1-Y0)/DYS+1;const STZ=(location.hash.match(/stz=(\d+),(\d+)/)||[0,44,220]).slice(1).map(Number);
const SQ=[],SC=[];for(let i=0;i<NS;i++){SQ.push(new THREE.Quaternion());SC.push(V(0,0,0));}
const qI=new THREE.Quaternion();
function buildSpine(F,P){
  const qC=new THREE.Quaternion().setFromRotationMatrix(F.C);
  const qTw=new THREE.Quaternion().setFromAxisAngle(V(0,1,0),P.tw*D2R);
  const qB=qTw.clone().invert().multiply(qC);
  let c=c0(Y0);const tmp=V(0,0,0);
  for(let i=0;i<NS;i++){const y=Y0+i*DYS;const st=sstep(STZ[0],STZ[1],y),sb=0.6*sstep(140,255,y)+0.4*clamp((y-140)/115,0,1);
    const q=new THREE.Quaternion().setFromAxisAngle(V(0,1,0),P.tw*D2R*st).multiply(qI.clone().slerp(qB,sb));
    if(i>0){tmp.copy(c0(y)).sub(c0(y-DYS)).applyQuaternion(SQ[i-1].clone().slerp(q,0.5));c=c.clone().add(tmp);}
    SQ[i].copy(q);SC[i].copy(c);}
  const r=c0(Y1).applyMatrix4(F.C).sub(SC[NS-1]);
  for(let i=0;i<NS;i++)SC[i].addScaledVector(r,sstep(Y0,Y1,Y0+i*DYS));
}
const _q=new THREE.Quaternion(),_c=V(0,0,0);
function sliceAt(y){const u=(y-Y0)/DYS,i=Math.min(NS-2,Math.max(0,Math.floor(u))),t=u-i;_c.copy(SC[i]).lerp(SC[i+1],t);_q.copy(SQ[i]).slerp(SQ[i+1],t);return _c;}
function mapRest(p,out){ // rest point → world (slice skinning only)
  const y=p.y;if(y<=Y0)return out.copy(p);if(y>=Y1)return out.copy(p).applyMatrix4(FM.C);
  sliceAt(y);return out.set(p.x,0,p.z-zs(y)).applyQuaternion(_q).add(_c);}
// fold design (가정): skin is glued only at pelvis (y<40) and chest (y>330); between it slides on a low-friction layer.
// When a skin column gets shorter, the extra length gathers into two designed fold lines (thin grooves in the mould) at y 150 (navel) and y 245.
const FOLD={y:[168,252],w:40,zoneA:128,zoneB:320,on:true,cu:0.72};
const iA=rowY.findIndex(y=>y>=FOLD.zoneA),iB=rowY.findIndex(y=>y>=FOLD.zoneB);
const RS=new Float32Array(NR*NT); // rest arclength per vertex within its column (from row iA)
(function(){for(let j=0;j<NT;j++){let s=0;for(let i=iA;i<=iB;i++){const k=i*NT+j;if(i>iA){const q=k-NT;s+=Math.hypot(REST[3*k]-REST[3*q],REST[3*k+1]-REST[3*q+1],REST[3*k+2]-REST[3*q+2]);}RS[k]=s;}}})();
let FOLDINFO={Emax:0,Hmax:0,col:0,stretchMax:0};
const DEF=new Float32Array(nSV*3);const FOLDV=new Uint8Array(NR*NT);
function deformSkin(){
  const pos=skinGeo.attributes.position.array;const p=V(0,0,0),o=V(0,0,0);
  for(let i=0;i<NR;i++){const y=rowY[i];
    for(let j=0;j<NT;j++){const k=i*NT+j;p.set(REST[3*k],REST[3*k+1],REST[3*k+2]);
      if(breathV>0&&BAMP[k]>0.01)p.add(V(BDIR[3*k],BDIR[3*k+1],BDIR[3*k+2]).multiplyScalar(BAMP[k]*breathV));
      mapRest(p,o);DEF[3*k]=o.x;DEF[3*k+1]=o.y;DEF[3*k+2]=o.z;}}
  pos.set(DEF.subarray(0,NR*NT*3));
  FOLDINFO={Emax:0,Hmax:0,col:0,stretchMax:0};FOLDV.fill(0);
  if(FOLD.on){const lam=new Float64Array(iB-iA+1),cen=V(0,0,0),a=V(0,0,0),b=V(0,0,0);
    for(let j=0;j<NT;j++){let L=0;lam[0]=0;
      for(let i=iA+1;i<=iB;i++){const k=i*NT+j,q=k-NT;L+=Math.hypot(DEF[3*k]-DEF[3*q],DEF[3*k+1]-DEF[3*q+1],DEF[3*k+2]-DEF[3*q+2]);lam[i-iA]=L;}
      const S0=RS[iB*NT+j];if(Math.abs(S0-L)<0.8)continue;
      // uniform in-plane compression down to cu (silicone fine wrinkles / thickening, 가정); the rest gathers into the 2 fold lines
      const cu=Math.max(FOLD.cu,Math.min(1,L/S0)),E=S0*cu-L; // E in compressed-material units
      const sf=FOLD.y.map(yf=>{const i=rowY.findIndex(y=>y>=yf);return RS[i*NT+j]*cu;});
      const dl=E/2,mw=FOLD.w+Math.max(0,dl);let H=0,tab=null;const NB=24;
      if(E>0.5){const w=FOLD.w;const arc=h=>{let s=0,px=0,py=0;for(let q=1;q<=NB;q++){const x=q/NB*w,y=h*sq(Math.sin(Math.PI*q/NB));s+=Math.hypot(x-px,y-py);px=x;py=y;}return s;};
        let lo=0,hi=mw;for(let it=0;it<30;it++){const m=(lo+hi)/2;if(arc(m)<mw)lo=m;else hi=m;}H=(lo+hi)/2; // fold height so that the bump arc = gathered skin length
        tab=[0];let s=0,px=0,py=0;for(let q=1;q<=NB;q++){const x=q/NB*w,y=H*sq(Math.sin(Math.PI*q/NB));s+=Math.hypot(x-px,y-py);tab.push(s);px=x;py=y;}}
      const bandXY=u=>{const aa=u*tab[NB];let q=1;while(q<NB&&tab[q]<aa)q++;const t=(aa-tab[q-1])/Math.max(1e-9,tab[q]-tab[q-1]);const xq=(q-1+t)/NB;return [xq*FOLD.w,H*sq(Math.sin(Math.PI*xq))];};
      if(E>FOLDINFO.Emax){FOLDINFO.Emax=E;FOLDINFO.Hmax=H;FOLDINFO.col=j;}if(E<0)FOLDINFO.stretchMax=Math.max(FOLDINFO.stretchMax,L/S0);
      for(let i=iA+1;i<iB;i++){const k=i*NT+j,s=RS[k];let lt,hb=0;
        if(S0>L){const sc=s*cu;lt=sc;let u=-1;const s_=sc;if(E>0.5)for(let f=0;f<2;f++){const s0=sf[f]-mw/2,s1=sf[f]+mw/2;if(s_>=s1)lt-=(mw-FOLD.w);else if(s_>s0){u=(s_-s0)/mw;const bxy=bandXY(u);lt-=(s_-s0)-bxy[0];hb=bxy[1];FOLDV[k]=1;}}}
        else lt=s*L/S0;
        let m=1;while(m<iB-iA&&lam[m]<lt)m++;const t=clamp((lt-lam[m-1])/Math.max(1e-6,lam[m]-lam[m-1]),0,1);
        const k0=(iA+m-1)*NT+j,k1=(iA+m)*NT+j;a.set(DEF[3*k0],DEF[3*k0+1],DEF[3*k0+2]);b.set(DEF[3*k1],DEF[3*k1+1],DEF[3*k1+2]);a.lerp(b,t);
        if(hb>0){const yr=lerp(rowY[iA+m-1],rowY[iA+m],t);sliceAt(clamp(yr,Y0,Y1));const n=a.clone().sub(_c);const tg=b.clone().sub(V(DEF[3*k0],DEF[3*k0+1],DEF[3*k0+2])).normalize();n.addScaledVector(tg,-n.dot(tg)).normalize();a.addScaledVector(n,hb);}
        pos[3*k]=a.x;pos[3*k+1]=a.y;pos[3*k+2]=a.z;}}}
  const kb=NR*NT,kt=kb+1;p.set(REST[3*kt],REST[3*kt+1],REST[3*kt+2]).applyMatrix4(FM.C);pos[3*kt]=p.x;pos[3*kt+1]=p.y;pos[3*kt+2]=p.z;
  pos[3*kb]=REST[3*kb];pos[3*kb+1]=REST[3*kb+1];pos[3*kb+2]=REST[3*kb+2];
  skinGeo.attributes.position.needsUpdate=true;skinGeo.computeVertexNormals();
  buildInv();
}
// world → rest (inverse slice skinning)
function toRest(q,out){out=out||V(0,0,0);let y=q.y;
  for(let it=0;it<8;it++){if(y<=Y0)out.copy(q);else if(y>=Y1)out.copy(q).applyMatrix4(FMinv.C);
    else{sliceAt(y);const qi=_q.clone().invert();out.copy(q).sub(_c).applyQuaternion(qi);out.z+=zs(y);out.y=y+out.y;}
    if(Math.abs(out.y-y)<0.05)break;y=out.y;}
  return out;}
// actual deformed skin surface in rest-equivalent coords: radius per column, as function of y (handles sliding + folds)
const INVY=new Float32Array(NR*NT),INVR=new Float32Array(NR*NT);
function buildInv(){const pos=skinGeo.attributes.position.array,q=V(0,0,0),r=V(0,0,0);
  for(let i=0;i<NR;i++)for(let j=0;j<NT;j++){const k=i*NT+j;q.set(pos[3*k],pos[3*k+1],pos[3*k+2]);toRest(q,r);const e=sect(r.y);INVY[k]=r.y;
    // radius along the column direction th_j (project on that ray)
    const th=j/NT*Math.PI*2;INVR[k]=r.x*Math.sin(th)+(r.z-e.zc)*Math.cos(th);}}
function skinR(j,y){j=((j%NT)+NT)%NT;let lo=0,hi=NR-1;if(y<=INVY[j])return INVR[j];if(y>=INVY[(NR-1)*NT+j])return INVR[(NR-1)*NT+j];
  while(hi-lo>1){const m=(lo+hi)>>1;if(INVY[m*NT+j]<=y)lo=m;else hi=m;}const k0=lo*NT+j,k1=hi*NT+j;const t=(y-INVY[k0])/Math.max(1e-6,INVY[k1]-INVY[k0]);return lerp(INVR[k0],INVR[k1],clamp(t,0,1));}
const _rp=V(0,0,0);
function skinGapWorld(q){ // + = inside by this many mm (actual deformed torso skin); bust volume not counted (conservative)
  const p=toRest(q,_rp);if(p.y<Y_BOT+2||p.y>Y_TOP)return -99;const e=sect(p.y);const dx=p.x,dz=p.z-e.zc;let th=Math.atan2(dx,dz);if(th<0)th+=2*Math.PI;
  const u=th/(2*Math.PI)*NT,j=Math.floor(u),t=u-j;const rs=lerp(skinR(j,p.y),skinR(j+1,p.y),t);return rs-Math.hypot(dx,dz);}
const SKIN_T=5, SKIN_THIN=3; // silicone 4 mm + 1 mm clearance; over collarbone/sternum 3 mm (가정)

// ================= mass budget (부품표 합, 추정) =================
let SKINAREA=0,SKINC=[V(0,0,0),V(0,0,0)],SKINA2=[0,0];
(function(){const ix=skinGeo.index.array,a=V(0,0,0),b=V(0,0,0),c=V(0,0,0);
  for(let t=0;t<ix.length;t+=3){a.fromArray(REST,3*ix[t]);b.fromArray(REST,3*ix[t+1]);c.fromArray(REST,3*ix[t+2]);
    const ar=b.clone().sub(a).cross(c.clone().sub(a)).length()/2;const cen=a.clone().add(b).add(c).multiplyScalar(1/3);const k=cen.y<110?0:1;
    SKINAREA+=ar;SKINA2[k]+=ar;SKINC[k].addScaledVector(cen,ar);}
  SKINC[0].multiplyScalar(1/SKINA2[0]);SKINC[1].multiplyScalar(1/SKINA2[1]);})();
const SKIN_KG=A=>A*1e-6*(0.004*1070+0.006*450); // silicone 4 mm ×1.07 + gel/foam 6 mm × 0.45 (가정), per m²
function polyArea(P){let a=0;for(let i=0,j=P.length-1;i<P.length;j=i++)a+=(P[j][0]+P[i][0])*(P[j][1]-P[i][1]);return Math.abs(a/2);}
const PLATE=PARTS.find(o=>o.name.indexOf('골반 주판')===0);const PLATE_KG=polyArea(PLATE.prm.poly)*16*2.7e-6*0.55; // 포켓 가공 55 % 남김 (가정)
const LINSIDE=LIN.motor.m+LIN.gear.m+LIN.brake.m+0.12; // + 하우징·베어링 (가정 0.12)
const ITEMS=[
 ['골반 주판 Al 16t (포켓 55 %)','P',PLATE_KG,V(0,69,-20)],
 ['비틀기 구동기 (가정 Ø80×42)','P',0.85,V(0,98,TWZ)],
 ['크로스롤러 RB6013 급 [판매처 0.3]','P',0.3,V(0,XRY,TWZ)],
 ['비틀기 하우징 Al 관 Ø96 + 다리 접속 볼트 12','P',0.25,V(0,98,TWZ)],
 ['장골·치골·천골 PLA 외형','P',0.35,V(0,40,-30)],
 ['피부+폼 (골반 구간, 면적 계산)','P',SKIN_KG(SKINA2[0]),SKINC[0]],
 ['T 허브·기둥·아래 포크·받침 Al + 아래 클레비스·핀','T',0.75,V(0,145,0)],
 ['리니어 구동부 ×2 (모터 0.24 + 감속기·벨트 0.31 + 브레이크 0.07 + 하우징 0.12)','T',2*LINSIDE,V(0,200,0)],
 ['L5·L4 뒤 덮개 PLA','T',0.05,V(0,140,-55)],
 ['짐벌 링 Ø12 + 핀 4 (강)','R',0.1,J.clone()],
 ['L3 덮개','R',0.02,V(0,192,-50)],
 ['볼스크류·너트·보호관 ×2','C',0.6,V(0,300,52)],
 ['위 포크 + 척추관 Al','C',0.4,V(0,330,-35)],
 ['흉곽 (PLA 갈비뼈 + TPU 연골 + 흉골)','C',0.75,V(0,410,0)],
 ['흉추·L1·L2 덮개 PLA','C',0.25,V(0,420,-50)],
 ['배터리 셀 20 × 70 g','C',BATT.S*BATT.P*BATT.mCell,V(0,(BATT.y0+BATT.y1)/2,12)],
 ['셀 홀더 + Al 케이지 + BMS·드라이버 보드','C',0.5,V(0,336,12)],
 ['메인 컴퓨터 + 방열판','C',0.35,V(0,484,6)],
 ['송풍기 + 덕트 2 (Ø32) + TPU 이음','C',0.2,V(0,530,-10)],
 ['숨쉬기 서보 + 흉골판','C',0.08,V(0,396,63)],
 ['목 기둥 + Ø60 플랜지','C',0.18,V(0,575,-22)],
 ['어깨 상자 탭 4 + 팔 플랜지 ×2','C',0.25,V(0,400,0)],
 ['쇄골·견갑골 PLA','C',0.3,V(0,470,-30)],
 ['배선 (몸통 안)','C',0.45,V(0,350,-10)],
 ['피부+폼 (허리·가슴·목·어깨, 면적 계산)','C',SKIN_KG(SKINA2[1]),SKINC[1]],
];
const SUB=ITEMS.reduce((s,i)=>s+i[2],0);ITEMS.push(['볼트·브래킷·접착 여유 10 %','C',0.1*SUB,V(0,300,0)]);
// other modules (whole-body table). 값 출처: INTERFACES 목표 + hand3d_progress (몸통 속 팔 쪽 1.65 kg/쪽)
const BODY={armOut:2.53,armIn:1.66,leg:10.9,head:4.5,target:50,tol:3,legCalc:55,
  src:'팔(몸통 밖) 2.53 = hand3d v4 부품표 (몸통 속 구동기 제외로 읽음 — 불확실), 몸통 속 팔 쪽 1.66 = EYOU 하모닉 0.811 ×2 (판매처 값, hand3d v5) + 벨트·풀리 0.04, 다리 10.9 = leg3d v2 부품표 (골반 속 고관절 굽힘 구동기 포함 — 다리 몫; v3 값 나오면 교체), 머리 4.5 = INTERFACES 목표'};
const EXT={head:['머리+목 기구 (목표 4.5)','C',4.5,V(0,700,10)],
  armIn:[['몸통 속 어깨 구동기 우 (EYOU ×2, 1.66)','C',BODY.armIn,V(90,427,0)],['몸통 속 어깨 구동기 좌','C',BODY.armIn,V(-90,427,0)]],
  armA:[['오른팔 (내림, hand3d v4 2.53)','C',BODY.armOut,V(180,300,0)],['왼팔 (내림)','C',BODY.armOut,V(-180,300,0)]],
  armB:[['오른팔 (앞으로 수평)','C',BODY.armOut,V(165,466,260)],['왼팔 (앞으로 수평)','C',BODY.armOut,V(-165,466,260)],['오른손 물체 1 kg','C',1,V(165,466,620)],['왼손 물체 1 kg','C',1,V(-165,466,620)]]};
function massList(scen){const L=ITEMS.slice();if(scen){L.push(EXT.head);EXT.armIn.forEach(a=>L.push(a));(scen==='B'?EXT.armB:EXT.armA).forEach(a=>L.push(a));}return L;}
function comOf(F,L){let m=0;const c=V(0,0,0);L.forEach(([,f,mm,p])=>{m+=mm;c.addScaledVector(p.clone().applyMatrix4(F[f]),mm);});return {m,c:c.multiplyScalar(1/m)};}
function potential(P,L){const F=frameMats(P);let v=0;L.forEach(([,f,m,p])=>{v+=m*G*p.clone().applyMatrix4(F[f]).y/1000;});return v;}
function dP(P,k,h){const a=Object.assign({},P),b=Object.assign({},P);a[k]+=h;b[k]-=h;return [a,b];}
function dPot(P,L,k,h){const [a,b]=dP(P,k,h);return (potential(a,L)-potential(b,L))/(2*h*D2R);}
function inertia(P,L,k){const h=0.5;const [a,b]=dP(P,k,h);const Fa=frameMats(a),Fb=frameMats(b);let I=0;
  L.forEach(([,f,m,p])=>{const d=p.clone().applyMatrix4(Fa[f]).sub(p.clone().applyMatrix4(Fb[f])).length()/1000/(2*h*D2R);I+=m*d*d;});return I+(k==='tw'?0.06:0.08);}
function linJac(P){const h=0.5,out={};for(const k of['f','s']){const [a,b]=dP(P,k,h);const La=linLenP(a),Lb=linLenP(b);out[k]=[0,1].map(i=>(La[i]-Lb[i])/1000/(2*h*D2R));}return out;}
const ACC={tw:15,bend:8}; // rad/s² (가정)
const SKINRES={f:15,s:8}; // 피부·폼 저항 토크 N·m (굽힘 50° / 옆 25° 에서, 선형, 가정)
function linForces(J,Qf,Qs){const a=J.f[0],b=J.f[1],c=J.s[0],d=J.s[1];const det=a*d-b*c;return [(Qf*d-b*Qs)/det,(a*Qs-c*Qf)/det];}
function analyse(scen){
  const L=massList(scen);const res={worstFs:0,worstFp:0,worstFsAt:'',worstFpAt:'',gf:0,gs:0,If:0,Is:0,Lmin:1e9,Lmax:-1e9,armMin:1e9,armMinS:1e9,gfSk:0,holdMax:0,vNeed:0};
  for(let f=-20;f<=50;f+=10)for(let s0=-25;s0<=25;s0+=12.5){const s=clamp(s0,-sideLim(f),sideLim(f));const P={tw:0,f,s};/* tw 0: 비틀기는 리니어 길이에 영향 없음 */
    const gF=dPot(P,L,'f',0.5),gS=dPot(P,L,'s',0.5);const If=inertia(P,L,'f'),Is=inertia(P,L,'s');
    const kF=SKINRES.f*Math.abs(f)/50,kS=SKINRES.s*Math.abs(s)/25; // skin resists moving away from upright; worst case: adds to |gravity| (보수적)
    const QF=gF+Math.sign(gF||1)*kF,QS=gS+Math.sign(gS||1)*kS;
    res.gf=Math.max(res.gf,Math.abs(gF));res.gs=Math.max(res.gs,Math.abs(gS));res.gfSk=Math.max(res.gfSk,Math.abs(QF));res.If=Math.max(res.If,If);res.Is=Math.max(res.Is,Is);
    const J=linJac(P);const Fs=linForces(J,QF,QS);
    let Fp=0;for(const sa of[-1,1])for(const sb of[-1,1]){const F=linForces(J,QF+sa*If*ACC.bend,QS+sb*Is*ACC.bend);Fp=Math.max(Fp,Math.abs(F[0]),Math.abs(F[1]));}
    const fsm=Math.max(Math.abs(Fs[0]),Math.abs(Fs[1]));
    if(fsm>res.worstFs){res.worstFs=fsm;res.worstFsAt=`굽힘 ${f}°, 옆 ${f1(s)}°`;}
    if(Fp>res.worstFp){res.worstFp=Fp;res.worstFpAt=`굽힘 ${f}°, 옆 ${f1(s)}°`;}
    const Ls=linLenP(P);res.Lmin=Math.min(res.Lmin,...Ls);res.Lmax=Math.max(res.Lmax,...Ls);
    res.armMin=Math.min(res.armMin,Math.abs(J.f[0])*1000,Math.abs(J.f[1])*1000);res.armMinS=Math.min(res.armMinS,Math.abs(J.s[0])*1000,Math.abs(J.s[1])*1000);
    res.holdMax=Math.max(res.holdMax,LIN.holdF(fsm));}
  res.Itw=Math.max(inertia({tw:0,f:0,s:0},L,'tw'),inertia({tw:0,f:50,s:0},L,'tw'));
  res.gtw=Math.abs(dPot({tw:20,f:50,s:0},L,'tw',0.5));
  return res;
}

// ================= checks: every registered part vs every other (SDF + surface samples), skin, strain =================
const TOL=1.0; // overlap ≥ 1 mm counts
// explicit allowed pairs (designed joints). [regexA, regexB, reason]
const ALLOW=[
 [/^아래 포크 팔/,/^굽힘 핀/,'핀 결합'],[/^위 포크 팔/,/^옆굽힘 핀/,'핀 결합'],[/^짐벌 링/,/핀 Ø10/,'링에 핀 고정'],
 [/^아래 포크 바닥/,/^아래 포크 팔/,'용접'],[/^위 포크 바닥/,/^위 포크 팔/,'용접'],
 [/^T 기둥/,/^(비틀기 출력 허브|아래 포크 바닥|리니어 아래 받침 팔)/,'용접'],[/^비틀기 출력 허브/,/^리니어 아래 받침 팔/,'용접'],[/^아래 포크 (바닥|팔)/,/^리니어 아래 받침 팔/,'용접'],[/^리니어 아래 받침 팔/,/^리니어 아래 받침 앞 막대/,'용접'],
 [/^크로스롤러 바깥 링/,/^크로스롤러 안 링/,'구름 접촉'],[/^크로스롤러 안 링/,/^비틀기 출력 허브/,'볼트'],[/^크로스롤러 바깥 링/,/^골반 주판/,'볼트'],
 [/^비틀기 (구동기|하우징)/,/^(골반 주판|비틀기 하우징)/,'볼트 / 하우징 속'],[/^크로스롤러 바깥 링/,/^비틀기 하우징/,'볼트'],[/^다리 모듈 예약 .* R2 다리 플랜지/,/^골반 주판/,'볼트면 y 61 (다리 플랜지 윗면 = 주판 밑면)'],[/^다리 배선/,/^다리 모듈 예약 .* R2 다리 플랜지/,'다리 플랜지 배선 구멍 Ø14 (R2c) 로 들어감'],
 [/^리니어 아래 베어링 하우징 (.)/,/^리니어 아래 (핀1|십자핀2)/,'아래 2축 피벗: 핀1(x)·십자핀2 가 하우징 아래 끝 십자 블록 속'],[/^리니어 아래 핀1/,/^리니어 아래 (클레비스 귀|받침 팔)/,'귀에 압입'],[/^리니어 아래 (클레비스 귀|받침 팔)/,/^(리니어 아래 받침 앞 막대|리니어 아래 받침 팔|아래 포크 바닥|아래 포크 팔)/,'용접'],
 [/^리니어 아래 베어링 하우징 (.)/,/^(볼스크류|리니어 벨트 덮개) /,'같은 구동기 안'],[/^리니어 벨트 덮개/,/^(리니어 감속기|리니어 브레이크|리니어 모터)/,'같은 구동기 안'],
 [/^리니어 감속기/,/^(리니어 모터|리니어 브레이크)/,'같은 구동기 안'],[/^리니어 모터/,/^리니어 브레이크/,'같은 구동기 안'],
 [/^볼스크류/,/^(너트 트러니언|나사 끝 보호관)/,'나사-너트'],[/^너트 트러니언/,/^(리니어 위 핀|나사 끝 보호관)/,'위 2축 피벗: 받침 핀(x) + 트러니언 축'],[/^리니어 위 핀/,/^(리니어 위 받침|볼스크류|배터리 케이지 옆판)/,'압입 / 핀은 너트 옆 트러니언 축까지만 (그림 단순화)'],
 [/^척추관/,/^(T\d+ 몸통|C7 몸통|위 포크 바닥)/,'덮개 / 결합'],[/^목 기둥/,/^(목 플랜지|척추관|T1 몸통|C7 몸통)/,'결합'],
 [/^배터리 케이지 옆판/,/^배터리 끝판/,'결합'],[/^리니어 위 받침/,/^(배터리 끝판|배터리 케이지 옆판)/,'볼트'],[/^셀 /,/^배터리 끝판/,'셀 접착'],
 [/^팔 플랜지/,/^어깨 예약 상자/,'플랜지는 상자의 바깥면 (hand3d 정의)'],[/^어깨 프레임 기둥/,/^팔 플랜지/,'플랜지 테두리 볼트'],[/^어깨 프레임 바닥판/,/^(어깨 프레임 기둥|배터리 케이지 옆판)/,'볼트'],[/^어깨 보 탭/,/^(어깨 예약 상자|팔 플랜지|어깨 보 )/,'볼트'],
 [/^팔 배선/,/^어깨 예약 상자/,'팔 하우징 안쪽 면 그로밋 → 플랜지 배선 구멍 Ø14 (팔 모듈 안 경로는 hand3d 몫)'],
 [/^송풍기/,/^(메인 컴퓨터|흡기 덕트 이음|배기 덕트 이음)/,'볼트 / 이음'],[/덕트 이음/,/덕트 Ø32/,'끼움'],
 [/^갈비뼈 (\d+)(.)/,/^늑연골 /,'갈비뼈-연골 이음'],[/^늑연골/,/^(늑연골|흉골)/,'연골 이음'],[/^갈비뼈/,/^(T\d+ (가로돌기|몸통)|척추관)/,'늑추 관절'],
 [/^쇄골/,/^(흉골|견갑가시)/,'관절'],[/^늑연골 1/,/^쇄골/,'흉쇄관절 부근 접촉'],[/^어깨 상자 탭/,/^(어깨 예약 상자|배터리 케이지 옆판)/,'볼트 (팔 모듈 하우징 안쪽 면)'],[/^견갑골/,/^견갑가시/,'한 부품'],[/^흉골/,/^흉골/,'한 판'],
 [/^골반 주판/,/^장골/,'결합'],[/^(리니어|팔) 배선/,/^BMS·드라이버 보드/,'커넥터'],[/^리니어 배선/,/^(리니어 모터|리니어 브레이크)/,'커넥터'],[/^장골/,/^치골/,'한 부품'],
];
function allowed(a,b){for(const [x,y] of ALLOW){if((x.test(a)&&y.test(b))||(x.test(b)&&y.test(a))){
  if(/^갈비뼈/.test(a+b)&&/^늑연골/.test(b+a)){const n=s=>{const m=s.match(/(\d+)(.)/);return m?m[1]+m[2]:'';};const ra=/^갈비뼈/.test(a)?a:b,ca=ra===a?b:a;if(n(ra)!==n(ca))continue;}
  return true;}}
  // same vertebra pieces
  const va=a.match(/^([LTC]\d+) /),vb=b.match(/^([LTC]\d+) /);if(va&&vb&&va[1]===vb[1])return true;
  return false;}
const _mw=new THREE.Matrix4(),_v=V(0,0,0),_w=V(0,0,0);
function partMat(o){if(o.dynR){o.m.updateMatrix();return new THREE.Matrix4().compose(o.m.position,o.m.quaternion,V(1,1,1)).premultiply(o.m.parent.matrixWorld);}return o.m.matrixWorld.clone();}
let CHK=null,ALLOWN=new Map();
function runChecks(opt){opt=opt||{};const stride=opt.stride||1;
  scene.updateMatrixWorld(true);
  const W=PARTS.map(o=>{const Mw=partMat(o);const inv=Mw.clone().invert();const c=o.bc.clone().applyMatrix4(Mw);return {Mw,inv,c};});
  const c={triFold:0,bandMin:9,bandMax:0,hit:[],hitN:0,maxDepth:0,skinOut:[],skinOutN:0,skinPts:0,worstGap:1e9,strainMin:9,strainMax:0,below06:0,tri:0};
  const pairs=[];
  for(let i=0;i<PARTS.length;i++)for(let j=i+1;j<PARTS.length;j++){const A=PARTS[i],B=PARTS[j];if(!!A.alt!==!!B.alt&&!opt.alt)continue;if(A.alt&&B.alt)continue;if((A.alt||B.alt)&&(A.res&&B.res))continue;
    if(W[i].c.distanceTo(W[j].c)>A.br+B.br+TOL)continue;if(A.res&&B.res)continue;if(A.inBox||B.inBox)continue; // box itself stands for its contents in C1
    if(allowed(A.name,B.name)){const k=A.name.replace(/ [우좌앞뒤]$/,'')+'↔'+B.name.replace(/ [우좌앞뒤]$/,'');ALLOWN.set(k,1);continue;}
    let depth=0;
    for(const [P,Q,wp,wq] of [[A,B,W[i],W[j]],[B,A,W[j],W[i]]]){const pts=P.pts;const M1=wp.Mw.clone().premultiply(wq.inv);
      for(let n=0;n<pts.length;n+=3*stride){_v.set(pts[n],pts[n+1],pts[n+2]).applyMatrix4(M1);const d=-sdfPart(Q,_v);if(d>depth)depth=d;if(depth>TOL&&!opt.depth)break;}
      if(depth>TOL&&!opt.depth)break;}
    if(depth>TOL){c.hit.push(A.name+'↔'+B.name+' '+f1(depth));c.hitN++;c.maxDepth=Math.max(c.maxDepth,depth);}}
  // skin: every sample of every part must be ≥ SKIN_T inside the deformed skin
  PARTS.forEach((o,i)=>{if(o.noSkin||(o.alt&&!opt.alt))return;const pts=o.pts;let bad=0,worst=1e9;const inset=o.thin?SKIN_THIN:o.res?3:SKIN_T;
    let wp=null;for(let n=0;n<pts.length;n+=3*stride){_w.set(pts[n],pts[n+1],pts[n+2]).applyMatrix4(W[i].Mw);c.skinPts++;const g=skinGapWorld(_w);
      if(g<inset)bad++;if(g-inset<worst){worst=g-inset;wp=_w.clone();}}
    if(bad){c.skinOutN+=bad;c.skinOut.push(o.name+' '+f1(worst)+(window.DBG?' @'+wp.toArray().map(f0).join(','):''));}else c.worstGap=Math.min(c.worstGap,worst);});
  // strain: triangle area ratio in the waist zone (all columns), deformed vs rest
  const pos=skinGeo.attributes.position.array,ix=skinGeo.index.array,a=V(0,0,0),b=V(0,0,0),d=V(0,0,0),ra=V(0,0,0),rb=V(0,0,0),rd=V(0,0,0);
  for(let t=0;t<(NR-1)*NT*6;t+=3){const i0=ix[t],i1=ix[t+1],i2=ix[t+2];const y=REST[3*i0+1];if(y<60||y>340)continue;
    if(FOLDV[i0]||FOLDV[i1]||FOLDV[i2]){c.triFold++;continue;}
    a.fromArray(pos,3*i0);b.fromArray(pos,3*i1);d.fromArray(pos,3*i2);ra.fromArray(REST,3*i0);rb.fromArray(REST,3*i1);rd.fromArray(REST,3*i2);
    const A0=rb.clone().sub(ra).cross(rd.clone().sub(ra)).length(),A1=b.clone().sub(a).cross(d.clone().sub(a)).length();if(A0<1e-6)continue;const r=A1/A0;
    c.tri++;if(r<0.6)c.below06++;if(r<c.strainMin){c.strainMin=r;c.sminAt=[y,Math.round((i0%NT)/NT*360)];}if(r>c.strainMax){c.strainMax=r;c.smaxAt=[y,Math.round((i0%NT)/NT*360)];}}
  // fold bands: skin length along the column inside the band (deformed arc / rest arc) — a fold keeps the length, so this should stay near 1×(uniform part)
  for(let j=0;j<NT;j++){let sd=0,sr=0;for(let i=1;i<NR;i++){const k=i*NT+j,q=k-NT;if(!(FOLDV[k]&&FOLDV[q]))continue;
      sd+=Math.hypot(pos[3*k]-pos[3*q],pos[3*k+1]-pos[3*q+1],pos[3*k+2]-pos[3*q+2]);sr+=Math.hypot(REST[3*k]-REST[3*q],REST[3*k+1]-REST[3*q+1],REST[3*k+2]-REST[3*q+2]);}
    if(sr>5){const r=sd/sr;c.bandMin=Math.min(c.bandMin,r);c.bandMax=Math.max(c.bandMax,r);}}
  if(c.bandMin>8){c.bandMin=c.bandMax=1;}
  c.strainOK=c.strainMin>=0.3&&c.strainMax<=1.6&&c.bandMin>=0.6&&c.bandMax<=1.6;
  c.lin=LINW.map(l=>l.L);c.harnLen=HARN.map(h=>h.len);c.fold=Object.assign({},FOLDINFO);
  c.bad=c.hitN+c.skinOut.length+(c.strainOK?0:1);
  CHK=c;return c;}
function renderChecks(){
  const c=CHK;const row=(ok,name,val)=>`<div><span class="${ok===true?'ok':ok===false?'bad':'warn'}">${ok===true?'통과':ok===false?'실패':'주의'}</span> ${name}: ${val}</div>`;
  const lst=a=>a.length?' ('+a.slice(0,window.FULL?99:4).join(', ')+(a.length>4&&!window.FULL?' 외 '+(a.length-4):'')+')':'';
  const nDeco=PARTS.filter(o=>o.deco).length,nRes=PARTS.filter(o=>o.res).length;
  let h=`<div class="note">등록 부품 ${PARTS.length}개 = 그려진 기구 메쉬 전부 (장식 ${nDeco}, 다른 모듈 예약 ${nRes} 포함, 무게중심 표시 2개·볼트 표시만 제외). 겹침 = 표면 표본점(${ST} mm 간격)이 상대 부품 SDF 안으로 ${TOL} mm 이상.</div>`;
  h+=row(c.hitN===0,'C1 부품끼리 겹침 (같은 프레임·다른 프레임 모두, 허용 쌍 '+ALLOW.length+'종 제외)',c.hitN+lst(c.hit));
  h+=row(c.skinOut.length===0,'C2 피부 관통: 표본점이 실제 변형 피부 안쪽 '+SKIN_T+' mm (쇄골·흉골 '+SKIN_THIN+', 예약 상자 3) 밖',c.skinOut.length+' 부품, '+c.skinOutN+'/'+c.skinPts+' 점'+lst(c.skinOut)+(c.worstGap<1e8?' · 통과 부품 최소 여유 '+f1(c.worstGap)+' mm':''));
  h+=row(c.strainOK?(c.below06?null:true):false,'C3 허리 피부 (y 60~340): 접힘 띠 밖 삼각형 면적비 (실패 <0.3 또는 >1.6, 주의 <0.6) + 접힘 띠 안 세로 길이비 (0.6~1.6)',f2(c.strainMin)+' ~ '+f2(c.strainMax)+' · <0.6 삼각형 '+c.below06+'/'+c.tri+' · 띠 안 길이비 '+f2(c.bandMin)+' ~ '+f2(c.bandMax)+' (띠 삼각형 '+c.triFold+')');
  h+=`<div class="note">접힘선 2줄 (y ${FOLD.y.join(', ')}): 최대 모인 길이 ${f1(c.fold.Emax)} mm → 주름 높이 ${f1(c.fold.Hmax)} mm. 리니어 길이 ${c.lin.map(f0).join(' / ')} mm (나사 관통형이라 길이 제한은 구성상 항상 만족 → 점검 막대에서 뺌).</div>`;
  h+=`<div class="note">검사 안 하는 것: 피부 자기교차, 볼트·나사 머리, 실리콘 실제 거동(좌굴·끼임), 동하중 휨·백래시, 다른 모듈(팔·다리·머리) 속 부품 — 예약 상자로만 대신. 허용 쌍은 '부품 · 구동기 · 가정' 에 전부 적음.</div>`;
  document.getElementById('checks').innerHTML=h;
  document.getElementById('chk').innerHTML='<b>점검</b> 겹침 '+c.hitN+' · 피부 관통 부품 '+c.skinOut.length+' · 피부 면적비 '+f2(c.strainMin)+'~'+f2(c.strainMax)+' · 문제 합 '+c.bad;
}
let lastAudit=null,lastRand=null;
function altCheck(){ // leg v2 request vs this torso (separate, not in the totals)
  const save=PARTS.filter(o=>!o.alt);const c=runChecks({alt:true,depth:true});
  const hit=c.hit.filter(h=>/다리 v2 제안/.test(h)),skin=c.skinOut.filter(h=>/다리 v2 제안/.test(h));runChecks();return {hit,skin};}
function setPose(e){Object.assign(S,{twist:0,flex:0,side:0,breath:0},e);limitPose(S);applyPose();}
function runAudit(){
  const save=Object.assign({},S);const rows=[];let tot=0;const poses=[];
  Object.keys(PRE).forEach(k=>poses.push([PRE[k][0],PRE[k][1]]));
  [{flex:50,side:25},{flex:50,side:-25},{flex:-20,side:25},{flex:-20,side:-25},{twist:35,flex:50},{twist:-35,flex:50,side:-25},{twist:35,flex:-20,side:25},
   {twist:-35,flex:-20,side:-25},{twist:35,side:25},{twist:-35,side:-25},{breath:100,flex:50},{twist:35,flex:50,side:25},{flex:25,side:25,twist:-35}]
   .forEach(e=>poses.push(['극단 '+Object.entries(e).map(([k,v])=>k+'='+v).join(','),e]));
  const hl=HARN.map(()=>[1e9,-1e9]);const iss=[];
  poses.forEach(([n,e])=>{setPose(e);const c=runChecks();if(c.bad)iss.push([n,[].concat(c.hit,c.skinOut,c.strainOK?[]:['면적비 '+f2(c.strainMin)+'~'+f2(c.strainMax)+' 띠 '+f2(c.bandMin)+'~'+f2(c.bandMax)])]);
    c.harnLen.forEach((L,i)=>{hl[i][0]=Math.min(hl[i][0],L);hl[i][1]=Math.max(hl[i][1],L);});tot+=c.bad;
    rows.push(`<tr><td>${n}</td><td>${c.hitN}</td><td>${c.skinOut.length}</td><td>${f2(c.strainMin)}~${f2(c.strainMax)}</td><td class="${c.bad?'bad':'ok'}">${c.bad}</td></tr>`+
      (c.bad?`<tr><td colspan="5" class="note">${[].concat(c.hit,c.skinOut).slice(0,6).join(' · ')}</td></tr>`:''));});
  setPose(save);runChecks();
  lastAudit={tot,n:poses.length,hl,iss};
  document.getElementById('auditOut').innerHTML=`<div class="${tot?'bad':'ok'}">점검 자세 ${poses.length}개, 문제 합계 ${tot} (겹침+피부 관통 부품+면적비 실패 모두 포함)</div><table><tr><th>자세</th><th>겹침</th><th>피부</th><th>면적비</th><th>합</th></tr>${rows.join('')}</table>`;
  updateTables();
}
function runRandom(N,stride){N=N||500;stride=stride||2;const save=Object.assign({},S);let seed=20261117;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  const r={N,stride,hit:0,skin:0,strain:0,any:0,smin:9,smax:0,ex:[],t0:Date.now()};
  for(let n=0;n<N;n++){const e={twist:-35+70*rnd(),flex:-20+75*rnd(),side:-25+50*rnd(),breath:100*rnd()};setPose(e);const c=runChecks({stride});
    if(c.hitN)r.hit++;if(c.skinOut.length)r.skin++;if(!c.strainOK)r.strain++;if(c.bad){r.any++;if(r.ex.length<6)r.ex.push(Object.values(S).map(f0).join('/')+': '+[].concat(c.hit,c.skinOut).slice(0,2).join(' · ')+(c.strainOK?'':' 면적비 '+f2(c.strainMin)+'~'+f2(c.strainMax)));}
    r.smin=Math.min(r.smin,c.strainMin);r.smax=Math.max(r.smax,c.strainMax);}
  r.sec=(Date.now()-r.t0)/1000;setPose(save);runChecks();lastRand=r;
  document.getElementById('randOut').innerHTML=`<div class="${r.any?'bad':'ok'}">무작위 ${N} 자세 (시드 고정, 표본점 ${stride}개 중 1개): 실패 자세 ${r.any} (겹침 ${r.hit} · 피부 관통 ${r.skin} · 면적비 ${r.strain}) · 면적비 ${f2(r.smin)}~${f2(r.smax)} · ${f1(r.sec)} 초</div>`+(r.ex.length?`<div class="note">예: ${r.ex.join('<br>')}</div>`:'');
  updateTables();return r;}
function runCorners(){ // real workspace-limit corners: flex {-20,-10,0,25,50} x side ±limit x twist {-lim,0,+lim} x breath {0,100} = 60 poses
  const save=Object.assign({},S);const r={n:0,any:0,hit:0,skin:0,strain:0,ex:[],pairs:{}};
  for(const f of[-20,-10,0,25,50])for(const sg of[-1,1])for(const tw of[-1,0,1])for(const b of[0,100]){setPose({flex:f,side:sg*99,twist:tw*99,breath:b});const c=runChecks();r.n++;
    if(c.hitN)r.hit++;if(c.skinOut.length)r.skin++;if(!c.strainOK)r.strain++;
    if(c.bad){r.any++;[].concat(c.hit,c.skinOut).forEach(h=>{const k=h.replace(/ -?[\d.]+$/,'');r.pairs[k]=Math.max(r.pairs[k]||0,+h.split(' ').pop()||0);});if(r.ex.length<8)r.ex.push(Object.values(S).map(f0).join('/')+': '+[].concat(c.hit,c.skinOut).slice(0,3).join(' · ')+(c.strainOK?'':' 면적비 '+f2(c.strainMin)));}}
  setPose(save);runChecks();window.lastCorner=r;
  const el=document.getElementById('cornerOut');if(el)el.innerHTML=`<div class="${r.any?'bad':'ok'}">한계 모서리 ${r.n} 자세 (굽힘 −20/−10/0/25/50 × 옆 ±한계 × 비틀기 −한계/0/+한계 × 숨 0/100): 실패 ${r.any} (겹침 ${r.hit} · 피부 ${r.skin} · 면적비 ${r.strain})</div>`+(r.ex.length?`<div class="note">${r.ex.join('<br>')}</div>`:'');
  return r;}

// ================= tables =================
let ANA=null,HEAT=null,STRESS=null,MASS=null;
function ratioCell(need,cap){const r=cap/need;return `<td class="${r>=1.5?'ok':r>=1?'warn':'bad'}">${r>=99?'≫':f1(r)}</td>`;}
function okc(b){return b?'ok':'bad';}
function heatModel(){
  // electrical power scenarios (가정): standing 120 W, walking 350 W average from the pack
  const sc=[['서기',120,{tw:1,lin:0,brake:0,sh:2*4,hip:2*2}],['걷기',350,{tw:4,lin:2*3,brake:2*4,sh:2*7,hip:2*5}]];
  const out=sc.map(([n,P,a])=>{const I=P/BATT.V;const Ic=I/BATT.P;const qb=BATT.S*BATT.P*Ic*Ic*BATT.Rc;
    const items=[['컴퓨터 (가정)',25],['드라이버·PDB (통과 전력 4 %)',0.04*P],['배터리 내부저항 ('+f1(Ic)+' A/셀 × 16 mΩ)',qb],['비틀기 구동기',a.tw],['리니어 모터 2 (브레이크 있어 정지 시 0)',a.lin],['브레이크 풀림 코일 2 × 4 W (움직일 때)',a.brake],['어깨 구동기 2 (몸통 속, 팔 모듈)',a.sh],['고관절 회전 2 (골반 속, 다리 모듈)',a.hip],['숨쉬기 서보',1]];
    const tot=items.reduce((s,i)=>s+i[1],0);return {n,P,items,tot,qb,I};});
  // passive skin path (가정): silicone 4 mm k 0.2 + foam 6 mm k 0.04 + outside h 8 W/m²K
  const Rsk=0.004/0.2+0.006/0.04+1/8,UA=SKINAREA*1e-6/Rsk,dTin=15; // inside 40 °C, room 25 °C
  const qSkin=UA*dTin;
  const rho=1.2,cp=1005,dTa=15,area=Math.PI*14*14*1e-6,Dh=0.028,Lduct=0.20;
  const fan={Qmax:4.0e-3,pmax:300};
  out.forEach(o=>{o.qSkin=qSkin;o.qAir=Math.max(0,o.tot-qSkin);o.flow=o.qAir/(rho*cp*dTa);o.v=o.flow/area;
    const Re=o.v*Dh/1.6e-5,f=0.316*Math.pow(Math.max(Re,2000),-0.25);const dyn=0.5*rho*o.v*o.v;
    o.dp=2*f*(Lduct/Dh)*dyn+5.5*dyn+40;  // 2 덕트 마찰 + 부차 손실 K 5.5 (굽힘 4·그릴 2 = 가정) + 방열판 40 Pa (가정)
    o.pFan=fan.pmax*(1-o.flow/fan.Qmax);
    const Apack=2*(47*(BATT.y1-BATT.y0)+74*(BATT.y1-BATT.y0)+47*74)*1e-6;o.Tb=25+dTa/2+o.qb/(15*Apack);o.Apack=Apack;});
  return {sc:out,UA,qSkin,fan,area};}
function updateTables(){
  if(!ANA)ANA={A:analyse('A'),B:analyse('B')};if(!HEAT)HEAT=heatModel();
  const A=ANA.A,B=ANA.B;
  // ---- torque table
  let t='<table><tr><th>축 · 시나리오</th><th>정적</th><th>+피부</th><th>가속</th><th>필요 피크</th><th>능력 연속/피크</th><th>피크 여유</th></tr>';
  const capF=(R,F)=>F*(R.armMin/1000)*2; // both linears, smallest arm
  for(const [nm,R] of [['A 팔 내림',A],['B 팔 앞+1 kg',B]]){
    const twNeed=R.gtw+R.Itw*ACC.tw+TW.fric;
    t+=`<tr><td>비틀기 ${nm}</td><td>${f1(R.gtw+TW.fric)}</td><td>-</td><td>${f1(R.Itw*ACC.tw)}</td><td>${f1(twNeed)}</td><td>${TW.Tc} / ${TW.Tp}</td>${ratioCell(twNeed,TW.Tp)}</tr>`;
    const fNeed=R.gfSk+R.If*ACC.bend;
    t+=`<tr><td>굽힘 ${nm}</td><td>${f1(R.gf)}</td><td>${f1(R.gfSk)}</td><td>${f1(R.If*ACC.bend)}</td><td>${f1(fNeed)}</td><td>${f0(capF(R,LIN.Fc))} / ${f0(capF(R,LIN.Fp))}</td>${ratioCell(fNeed,capF(R,LIN.Fp))}</tr>`;}
  t+='</table><div class="note">N·m. 정적 = 전 범위(굽힘 −20~50°, 옆 ±25°, 젖힐수록 옆 한계 감소) 최악 중력 토크 (수치 미분). +피부 = 피부·폼 저항 굽힘 '+SKINRES.f+' / 옆 '+SKINRES.s+' N·m (최대 각에서, 가정). 가속 = 관성 × α (굽힘·옆 '+ACC.bend+', 비틀기 '+ACC.tw+' rad/s², 가정). 굽힘 능력 = 리니어 2 × 힘 × 최소 모멘트 팔.</div>';
  t+='<table><tr><th>리니어 1개 힘 (전 범위 조합)</th><th>A</th><th>B</th><th>능력</th><th>여유</th></tr>';
  const Bst=Math.max(A.worstFs,B.worstFs);
  t+=`<tr><td>정적 + 피부 (연속 필요)</td><td>${f0(A.worstFs)}</td><td>${f0(B.worstFs)}</td><td>${f0(LIN.Fc)} N 밀폐 연속</td>${ratioCell(Bst,LIN.Fc)}</tr>`;
  t+=`<tr><td>+ 가속 (피크)</td><td>${f0(A.worstFp)}</td><td>${f0(B.worstFp)}</td><td>${LIN.Fp} N (전류 제한)</td>${ratioCell(Math.max(A.worstFp,B.worstFp),LIN.Fp)}</tr>`;
  t+=`<tr><td colspan="5" class="note">최악 자세: A ${A.worstFsAt} / B ${B.worstFsAt}. 연속 능력 = 모터 정격 ${LIN.motor.Tn*1000} mN·m × 밀폐 ${LIN.derate} (가정) × ${LIN.gear.i}:1 × η ${f2(LIN.gear.eta)} → 나사 ${f2(LIN.Tscrew_cont)} N·m → ${f0(LIN.Fc)} N (볼스크류 η 0.9, 리드 4).</div></tr></table>`;
  document.getElementById('torqueTbl').innerHTML=t;
  // ---- linear BOM / arm / holding
  const hold=B.holdMax,holdOK=LIN.brake.T>=hold*1.5;
  let l='<table><tr><th>부품 (리니어 1개)</th><th>사양</th><th>그림 치수</th><th>출처</th></tr>';
  l+=`<tr><td>볼스크류·너트</td><td>${LIN.screw.name}, Ca ${f1(LIN.screw.Ca/1000)} kN, C0a ${f1(LIN.screw.C0a/1000)} kN</td><td>나사 Ø12, 너트 트러니언 Ø28×40 (너트 Ø24 + 벽 2)</td><td class="note">${LIN.screw.src}</td></tr>`;
  l+=`<tr><td>모터</td><td>${LIN.motor.name}</td><td>Ø40×36</td><td class="note">${LIN.motor.src}</td></tr>`;
  l+=`<tr><td>감속기</td><td>${LIN.gear.name}</td><td>Ø42×55</td><td class="note">${LIN.gear.src}</td></tr>`;
  l+=`<tr><td>브레이크</td><td>${LIN.brake.name}</td><td>Ø40×20 (빨강, 묶음 맨 위)</td><td class="note">${LIN.brake.src}</td></tr>`;
  l+=`<tr><td>배치</td><td colspan="3" class="note">감속기+모터+브레이크 묶음(Ø42×111)은 나사와 나란히 바깥-뒤 40 mm (벨트 1:1). 나사는 위 너트 트러니언을 관통 → 짧아지면 나사 끝이 위로 나옴(보호관 Ø18). 몸체 길이 제한 없음.</td></tr></table>`;
  l+='<table><tr><th>항목</th><th>값</th><th>판정</th></tr>';
  l+=`<tr><td>길이 범위 (전 범위 격자)</td><td>${f0(LIN.Lmin)} ~ ${f0(LIN.Lmax)} mm (행정 ${f0(LIN.stroke)})</td><td class="note">나사 길이 ${f0(LIN.screwLen)}</td></tr>`;
  l+=`<tr><td>굽힘 / 옆굽힘 모멘트 팔 최소 (|dL/dθ|)</td><td>${f1(A.armMin)} / ${f1(A.armMinS)} mm</td><td class="${A.armMin>=30&&A.armMinS>=30?'ok':'bad'}">≥ 30 (v1 목표 복귀)</td></tr>`;
  l+=`<tr><td>속도 (모터 정격 회전)</td><td>${f1(LIN.vmax)} mm/s → 굽힘 약 ${f0(LIN.vmax/A.armMin*R2D)} °/s</td><td class="note">사람 일상 30~60 °/s (가정)</td></tr>`;
  l+=`<tr><td><b>전원 꺼짐 유지</b>: 정적 최악 ${f0(B.worstFs)} N 을 브레이크가 잡는 토크</td><td>필요 ${f3(hold)} N·m vs 브레이크 ${LIN.brake.T}</td><td class="${okc(holdOK)}">${holdOK?'유지 (여유 '+f1(LIN.brake.T/hold)+'배)':'부족'}</td></tr>`;
  l+=`<tr><td>비틀기 전원 꺼짐</td><td colspan="2" class="note">수직 축이라 중력 토크 작음 (굽힌 채 비틀기 ${f1(B.gtw)} N·m). 사이클로이드 30:1 마찰 + 낮은 역구동 → 정지 유지 (가정, 미검증).</td></tr></table>`;
  document.getElementById('linTbl').innerHTML=l;
  // ---- mass
  const L=massList(null);const tor=comOf(FM,L);
  let m='<table><tr><th>몸통 부품 (추정)</th><th>kg</th><th>위치</th></tr>';
  L.forEach(([n,f,mm,p])=>{m+=`<tr><td>${n} <span class="note">[${FRN[f]}]</span></td><td>${f2(mm)}</td><td>${f0(p.x)},${f0(p.y)},${f0(p.z)}</td></tr>`;});
  m+=`<tr><th>몸통 합계 (몸통 초안 부품만)</th><th>${f1(tor.m)}</th><th></th></tr></table>`;
  const whole=[['몸통 (위 표)',tor.m],['몸통 속 어깨 구동기 ×2 쪽 (팔 모듈, EYOU 0.811 ×2 + 벨트)',2*BODY.armIn],['팔 ×2 (몸통 밖, hand3d v4)',2*BODY.armOut],['다리 ×2 (leg3d v2 부품표, 골반 속 굽힘 구동기 포함)',2*BODY.leg],['머리 (목표값)',BODY.head]];
  const tot=whole.reduce((s,w)=>s+w[1],0);MASS={tor:tor.m,tot};
  m+='<table><tr><th>몸 전체</th><th>kg</th></tr>'+whole.map(w=>`<tr><td>${w[0]}</td><td>${f1(w[1])}</td></tr>`).join('')+`<tr><th>합계</th><th class="${Math.abs(tot-BODY.target)<=BODY.tol?'ok':'bad'}">${f1(tot)}</th></tr></table>`;
  m+=`<div class="note">목표 ${BODY.target} ±${BODY.tol} kg (INTERFACES 메인 결정 2). 토크 계산 하중은 ${BODY.legCalc} kg 유지 (여유). 출처: ${BODY.src}. 무게중심 (몸통만, 현재 자세) (${f0(tor.c.x)}, ${f0(tor.c.y)}, ${f0(tor.c.z)}). 피부 면적 ${f2(SKINAREA/1e6)} m² × (실리콘 4 mm + 폼 6 mm, 가정).</div>`;
  document.getElementById('massTbl').innerHTML=m;
  updateStress();updateHeat();updateIF();updateAcc();
}
const f3=v=>v.toFixed(3);

function updateStress(){
  const A=ANA.A,B=ANA.B;
  const upper=comOf(FM,massList('B').filter(i=>i[1]==='C'||i[1]==='R'));const Wup=upper.m*G;
  const Fj=2*LIN.Fp+Wup*2.5;                                   // joint reaction: both linears at peak + upper body 2.5 g
  // gimbal ring (v3: section Ø12): the load enters at the pin seat in the fork (pin centre 29, fork arm centre 32) → use R_load = 32 (보수적, 검토 지적: 핀 위치 하중)
  const ring={R:20,d:12,Rl:32};const Mring=Fj*ring.Rl/4;const sRing=Mring/(Math.PI*Math.pow(ring.d,3)/32);
  const tauPin=(Fj/2)/(Math.PI*5*5);const sPinB=(Fj/2)*(32-26)/(Math.PI*1000/32); // pin Ø10 bending: ring outer face 26 → fork arm centre 32
  const Fp=LIN.Fp;
  const sBar=(Fp/2)*43/(20*16*16/6), sArm=Fp*40/(8*32*32/6), sStub=(Fp/2)*15/(Math.PI*1000/32), sUpin=Fp*8/(Math.PI*1728/32);
  // pelvis main plate on the two leg flanges: one-leg stance 2.5 g vertical 1350 N (leg3d 예약 값) at x 54 + half the crossed-roller moment, section x = 0
  const poly=PLATE.prm.poly;let zmin=1e9,zmax=-1e9;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[0])*(b[0])<=0&&a[0]!==b[0]){const t=(0-a[0])/(b[0]-a[0]);const z=a[1]+t*(b[1]-a[1]);zmin=Math.min(zmin,z);zmax=Math.max(zmax,z);}}
  const depth=zmax-zmin-2*8;const Fhip=1350;const Mx0=2.5*Math.max(B.gfSk,B.gs);const Mpl=Fhip*LEGR.fl.x+Mx0*1000/2;const sPl=Mpl/(depth*16*16/6);
  const Flb=(66e3/(LEGR.fl.bc*3)+Fhip/6), sLb=Flb/8.78; // leg flange M4 ×6: hip flex reaction 66 N·m (x) per bolt pair + vertical share
  // crossed roller: moment = 2.5 × worst static bending (B incl. skin), axial = upper 2.5 g; P0 = 2M/dp + 0.44 Fa ≤ C0/1.5
  const Mx=Mx0;const P0=2*Mx*1000/XR.dp+0.44*Wup*2.5;
  const Mneck=4.5*G*3*0.1, Fbolt=Mneck/(2*0.024)/2+4.5*G*3/4, sBolt=Fbolt/8.78;
  const Marm=(BODY.armOut*0.30+1*0.62)*G*2+57; // arm out + 1 kg × 2 g + shoulder actuator peak reaction 57 N·m (hand3d 하모닉 피크)
  const Ftab=Marm*1000/(TABY[1]-TABY[0]);const sBeam=Ftab/(14*50)+Ftab*18/(50*14*14/6); // 탭 2개 (위아래 간격 90): 짝힘 → 탭 인장 + 18 mm 휨
  const Fbarm=2*(Marm*1000)/(6*34);const sAbolt=Fbarm/8.78;
  const screwLife=Math.pow(LIN.screw.Ca/Math.max(300,B.worstFs*0.6),3)*1e6*LIN.screw.lead/1e6; // km (mean load = 60 % of worst static, 가정)
  const rows=[
   ['짐벌 링 강 R20, 단면 Ø12 (그림)',`이음 반력 = 2×리니어 피크 + 윗몸 ${f1(upper.m)} kg × 2.5 g = ${f0(Fj)} N, M ≈ F·R/4, R = 핀 하중점 ${ring.Rl} mm (링 반지름 20 대신)`,sRing,'SCM440 조질 / 400'],
   ['짐벌 핀 Ø10 (그림) ×2, 전단',`F/2 씩`,tauPin,'SCM440 / 240'],
   ['짐벌 핀 Ø10 휨 (링 바깥 26 → 포크 팔 중심 32)',`F/2 × 6 mm`,sPinB,'SCM440 / 400'],
   ['리니어 아래 받침 막대 Al 20×16 (그림), 바깥 귀까지 팔 43',`리니어 피크 ${Fp} N 의 절반 (바깥 귀)`,sBar,'Al 6061-T6 / 100'],
   ['리니어 아래 받침 팔 Al 8×32 ×2 (그림), 팔 40',`리니어 피크 ${Fp} N (한쪽씩)`,sArm,'Al 6061-T6 / 100'],
   ['리니어 아래 핀1 토막 Ø10 ×2 (귀 → 하우징, 팔 15)',`리니어 피크 ${Fp} N 의 절반씩`,sStub,'SCM440 / 400'],
   ['리니어 위 핀 Ø12 (받침 → 트러니언, 팔 8)',`리니어 피크 ${Fp} N`,sUpin,'SCM440 / 400'],
   [`골반 주판 Al 16t, x 0 단면 (깊이 ${f0(depth)}, 구멍 Ø16 2개 뺌)`,`한 발 2.5 g ${Fhip} N × ${LEGR.fl.x} mm (다리 플랜지) + 크로스롤러 모멘트 ½ ${f0(Mx0/2)} N·m`,sPl,'Al 6061-T6 / 100'],
   ['다리 플랜지 볼트 M4 ×6 (볼트원 Ø68)',`고관절 굽힘 반작용 66 N·m + 수직 ${Fhip} N/6 → 볼트 1개 ${f0(Flb)} N`,sLb,'8.8급 M4 / 400'],
   ['어깨 상자 탭 Al 18×14×50 ×2 (위아래 간격 90)',`팔 ${BODY.armOut} kg+1 kg × 2 g + 어깨 구동기 피크 57 N·m = ${f0(Marm)} N·m → 짝힘 ${f0(Ftab)} N`,sBeam,'Al 6061-T6 / 100'],
   ['팔 플랜지 M4 ×6 (볼트원 Ø68)',`볼트 1개 ${f0(Fbarm)} N`,sAbolt,'8.8급 M4 / 400'],
   ['목 플랜지 M4 ×4 (머리 4.5 kg × 3 g, 레버 100)',`볼트 1개 ${f0(Fbolt)} N`,sBolt,'8.8급 M4 / 400'],
  ];
  let st='<table><tr><th>부재</th><th>하중 (추정)</th><th>MPa</th><th>재료 / 허용 (항복÷1.5)</th></tr>';
  rows.forEach(([n,ld,s,mat])=>{const lim=+mat.split('/ ')[1];st+=`<tr><td>${n}</td><td class="note">${ld}</td><td class="${s<=lim?'ok':'bad'}">${f0(s)}</td><td>${mat}</td></tr>`;});
  const C0lim=XR.C0/1.5;
  st+=`<tr><td>크로스롤러 ${XR.name}</td><td class="note">M = 2.5 × 최악 정적 굽힘 ${f0(Mx)} N·m, 축 ${f0(Wup*2.5)} N → P0 = 2M/dp + 0.44Fa</td><td class="${P0<=C0lim?'ok':'bad'}">${f0(P0)} N</td><td>C0/1.5 = ${f0(C0lim)} N (${XR.src})</td></tr>`;
  st+=`<tr><td>볼스크류 SFU1204</td><td class="note">피크 ${Fp} N vs C0a ${f1(LIN.screw.C0a/1000)} kN · 수명 (평균 하중 = 정적 최악의 60 %, 가정)</td><td class="${Fp<LIN.screw.C0a/2?'ok':'bad'}">${f1(LIN.screw.C0a/Fp)} 배</td><td>L10 ≈ ${f0(screwLife)} km 이동</td></tr>`;
  st+='</table><div class="note">단순 보 공식 σ = M/Z (Z = b·h²/6, 원 πd³/32), τ = F/A. 짐벌 링: 면 밖 하중 4점 지지 → M ≈ F·R/4 (4점 교대 하중 고리 식, R 은 핀 하중점으로 보수적). 피로·충격·나사산·PLA 층간 강도 미검토. 하중 = 구동기 피크(전류 제한)로 잡음 → 실제 필요 피크보다 큼(보수적).</div>';
  document.getElementById('stressTbl').innerHTML=st;STRESS={sRing,tauPin,sPl,P0,C0lim,sLb,all:rows.map(r=>[r[0],r[2],+r[3].split('/ ')[1]])};
}
function updateHeat(){const H=HEAT;
  let h='<table><tr><th>열원 (W, 추정)</th>'+H.sc.map(s=>`<th>${s.n} ${s.P} W</th>`).join('')+'</tr>';
  H.sc[0].items.forEach((it,i)=>{h+=`<tr><td>${it[0]}</td>${H.sc.map(s=>`<td>${f1(s.items[i][1])}</td>`).join('')}</tr>`;});
  h+=`<tr><th>합</th>${H.sc.map(s=>`<th>${f0(s.tot)}</th>`).join('')}</tr>`;
  h+=`<tr><td>피부로 빠짐 (UA ${f2(H.UA)} W/K × 15 K)</td>${H.sc.map(s=>`<td>${f0(s.qSkin)}</td>`).join('')}</tr>`;
  h+=`<tr><td>공기로 뺄 몫 → 풍량 (ΔT 공기 15 K)</td>${H.sc.map(s=>`<td>${f0(s.qAir)} W → ${f2(s.flow*1000)} L/s</td>`).join('')}</tr>`;
  h+=`<tr><td>덕트 안 Ø28 유속 (≤ 6 m/s, 바깥 Ø32)</td>${H.sc.map(s=>`<td class="${okc(s.v<=6)}">${f1(s.v)} m/s</td>`).join('')}</tr>`;
  h+=`<tr><td>압력 손실 vs 송풍기 최대 정압 50 % (${H.fan.pmax/2} Pa)</td>${H.sc.map(s=>`<td class="${okc(s.dp<=H.fan.pmax/2)}">${f0(s.dp)} Pa</td>`).join('')}</tr>`;
  h+=`<tr><td>배터리 온도 (≤ 45 °C)</td>${H.sc.map(s=>`<td class="${okc(s.Tb<=45)}">${f1(s.Tb)} °C</td>`).join('')}</tr></table>`;
  h+=`<div class="note">배터리: ${BATT.S}S${BATT.P}P ${BATT.name}, ${f0(BATT.V)} V · ${f0(BATT.Wh)} Wh. 셀은 길이 방향 z, 2열 × 10단 = 그린 셀 20개 (홀더 47×${f0(BATT.y1-BATT.y0)}×77 mm). 런타임: 서기 ${f1(BATT.Wh/120)} h, 걷기 ${f1(BATT.Wh/350)} h (평균 전력 가정). 배터리 온도 = 실내 25 + 공기 상승 절반 + 발열 ÷ (h 15 W/m²K × 팩 표면 ${f2(H.sc[0].Apack)} m²) — h 와 공기 경로(흡기 → 가슴 공간 배터리 둘레 → 송풍기 → 컴퓨터 → 배기)는 가정, 단락 흐름 미검증.
  흡·배기 = 목 좌·우 덕트 (바깥 Ø32, 안 Ø28, 송풍기 위 TPU 이음), 머리 피부 이음 틈 (머리 모듈과 조율 필요). 덕트 길이 각 ~0.2 m, 마찰 + 부차 손실 K 5.5 + 방열판 40 Pa (가정). 송풍기 50 mm 급 (최대 4 L/s, 300 Pa, 가정). 피부 경로: 실리콘 4 mm(k 0.2) + 폼 6 mm(k 0.04) + 바깥 대류 8 W/m²K, 속 40 °C 가정.
  골반 속 다리 굽힘 구동기 열은 가슴 공기 경로 밖 → 골반 피부·구조로만 빠짐 (미검토). 안전: 배터리 칸 = Al 케이지 + 끝판 (방화 격벽 대용, 가정), 온도 센서는 BMS 보드에 (가정), 배기 경로 = 배기 덕트.</div>`;
  document.getElementById('heatTbl').innerHTML=h;}
function updateIF(){
  const hipW=2*Math.max(...[-60,-40,-25,-10,0,15].map(y=>{const e=sect(y);return rBase(e,Math.PI/2,y)+rBump(y,Math.PI/2);}));
  const shW=2*Math.max(...[505,508,512].map(y=>{const e=sect(y);return rBase(e,Math.PI/2,y)+rBump(y,Math.PI/2);}));
  const bdW=2*(LOBE.x+rdLobe(466));
  const rows=[['고관절 중심 높이','840','840 (바닥 y −840)','ok'],['고관절 중심 x','±85','±'+HIPX,'ok'],
   ['엉덩이 전체 폭 (피부)','350~380',f0(hipW),hipW>=350&&hipW<=380?'ok':'bad'],
   ['어깨 관절 중심','x ±165, y 466','('+SHO.x+', '+SHO.y+', '+SHO.z+') — z 는 INTERFACES 에 없음, 0 가정','ok'],
   ['어깨 폭 (피부, 견봉 높이 y 505~512)','360~380',f0(shW),shW>=360&&shW<=380?'ok':'bad'],
   ['삼각근 너비 (참고)','-',f0(bdW),''],
   ['팔 플랜지','Ø80, 볼트원 Ø68, M4×6','Ø80 면 |x| 124~129 (hand3d), 볼트원 Ø68 ×6','ok'],
   ['다리 플랜지','Ø80, 볼트원 Ø68, M4×6','Ø80 y 20~26 (고관절 회전 출력면, 가정 위치), Ø68 ×6','ok'],
   ['목 플랜지','Ø60, y 598','Ø60, y 598 (z −12)','ok'],
   ['어깨 예약 상자','x 35~129, y 280~501, z ±35','그대로 등록 (몸통 부품 안 들어감 = C1)','ok'],
   ['고관절 회전 구동기','골반 안 (본 표) / leg3d v2 요청: 허벅지 위로, 플랜지 (±85,66,−84)','본 표대로 예약 Ø90×50 (x ±85, y 28~78, 크기 가정). v2 요청 공간은 X-ray 주황 "다리 v2 제안" 으로 따로 검사: 몸통 기구와 겹침 0 (옛 플랜지·장식 장골만 겹침), 그러나 엉덩이 피부 밖으로 24~59 mm → 코디네이터 결정 필요','warn'],
   ['배선','플랜지 중심 Ø20','다리: 골반 주판 구멍 → 회전 구동기 중공 / 팔: 플랜지 중공 / 머리: 목 기둥 속 Ø20','ok']];
  document.getElementById('ifTbl').innerHTML='<table><tr><th>항목</th><th>INTERFACES</th><th>몸통 v2</th></tr>'+rows.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td class="${r[3]}">${r[2]}</td></tr>`).join('')+'</table><div class="note">어깨 폭 = 몸통 피부 y 495~510 최대 너비 (어깨 끝 둥근 곳). 세 모듈을 한 장면에 합친 겹침 검사는 아직 안 함 (팔·다리 초안이 고쳐지는 중).</div>';
  IFV={hipW,shW};}
let IFV=null;
function perimeter(y){let p=0,prev=null;for(let j=0;j<=256;j++){const th=j/256*Math.PI*2;const e=sect(y);const r=rSE(e,th)+rBump(y,th);let x=r*Math.sin(th),z=e.zc+r*Math.cos(th);z+=bustDz(x,y)*sstep(-0.15,0.55,Math.cos(th));const q=V(x,0,z);if(prev)p+=q.distanceTo(prev);prev=q;}return p;}
let DIMS=null;
function renderDims(){
  let wmin=1e9,wy=0;for(let y=120;y<=260;y+=4){const p=perimeter(y);if(p<wmin){wmin=p;wy=y;}}
  let hmax=0,hy=0;for(let y=-60;y<=30;y+=3){const p=perimeter(y);if(p>hmax){hmax=p;hy=y;}}
  const bust=perimeter(372),under=perimeter(318);
  const tilt=Math.atan2(sect(607).zc-sect(556).zc,51)*R2D;
  DIMS={waist:wmin,hip:hmax,tilt};
  const rows=[['키 (참고 머리 꼭대기)','1650','참고 머리 위끝 y '+f0(707+108)+' + 840'],['허리둘레 (최소, y '+wy+')',f0(wmin),'기준 680~720'],['엉덩이둘레 (최대, y '+hy+')',f0(hmax),'기준 920~960'],
   ['가슴둘레 (y 372)',f0(bust),'마네킹식 (가정 850~900 보다 작음)'],['밑가슴둘레 (y 318)',f0(under),''],['목 기울기 (y 556→607 중심선)',f1(tilt)+'° 앞으로','사람 10~15° (가정)'],
   ['허리 너비 / 엉덩이 너비',f0(2*sect(wy).W)+' / '+f0(IFV?IFV.hipW:0),''],['배꼽 높이','y 150 (0.60 H)','']];
  let h='<table><tr><th>항목</th><th>모델 mm</th><th>비고</th></tr>';rows.forEach(r=>h+=`<tr><td>${r[0]}</td><td>${r[1]}</td><td class="note">${r[2]}</td></tr>`);
  h+=`</table><div class="note"><b>피부 접힘 설계 (가정)</b>: 실리콘 3~5 mm 한 장. 골반(y&lt;40)과 가슴(y&gt;330)에만 붙이고, 그 사이는 미끄럼 층(얇은 PTFE 천 + 실리콘 오일 겔) 위에서 미끄러짐. 몰드에 얇은 접힘 홈 2줄(y ${FOLD.y.join(', ')}, 배 앞~옆): 숙일 때 줄어든 길이가 홈 두 곳으로 모여 살 주름처럼 바깥으로 접힘 (그림의 주름 = 이 모델). 늘어나는 쪽(등)은 미끄럼으로 구간 전체에 고르게 퍼짐. 기하 모델일 뿐, 실리콘 좌굴·끼임은 시제품으로 확인 필요.</div>`;
  document.getElementById('dimTbl').innerHTML=h;}

function unregistered(){const reg=new Set(PARTS.map(o=>o.m)),sk=new Set(skinMeshes);const out={};
  world.traverse(o=>{if(!o.isMesh||reg.has(o)||sk.has(o)||o===cgM||o===cgM2)return;let p=o.parent,cat='기타';while(p){if(reg.has(p)){cat='볼트·구멍 표시 ('+p.name.split(' ')[0]+' 위)';break;}p=p.parent;}
    if(o.material===M.cg2)cat='고관절 중심 표시';out[cat]=(out[cat]||0)+1;});return out;}
function updateAcc(){
  const A=ANA.A,B=ANA.B,c=CHK,H=HEAT;const ur=unregistered();const urN=Object.values(ur).reduce((s,v)=>s+v,0);
  const twYaw=TWA.y0-LEGR.fl.y; // twist drive bottom vs leg flange top (leg reserve R2)
  const linOK=LIN.Fc>=1.5*Math.max(A.worstFs,B.worstFs);
  const fNeed=B.gfSk+B.If*ACC.bend,fCap=LIN.Fp*(A.armMin/1000)*2;
  const bow=BOW;
  const S2=STRESS;const stressOK=S2.all.every(r=>r[1]<=r[2])&&S2.P0<=S2.C0lim;
  const rnd=lastRand;
  const rows=[
   ['1 접속 통일',`고관절 840·±85, 어깨 (±165,466), 플랜지 Ø80/Ø68, 목 Ø60 y598 = INTERFACES. 엉덩이 폭 ${f0(IFV.hipW)} (350~380), 어깨 폭 ${f0(IFV.shW)} (360~380). 예약 상자 겹침 = C1 에 포함. 세 모듈 합친 장면 검사는 안 함`, IFV.hipW>=350&&IFV.hipW<=380&&IFV.shW>=360&&IFV.shW<=380?null:false],
   ['2 요추 연동',`관절 자유도 3 (비틀기 1 + 짐벌 2) − 구동기 3 − 구속 0 = 0. 연동 케이블 없음 (관절 1개로 단순화) → 지름비·장력 기준 해당 없음`,true],
   ['3 리니어 실물',`그린 치수 = 표 (SFU1204 카탈로그, maxon 449470 카탈로그, 감속기·브레이크 가정). 전원 꺼짐 브레이크 ${LIN.brake.T} N·m vs 필요 ${f3(B.holdMax)}. 밀폐 연속 ${f0(LIN.Fc)} N vs B 정적 ${f0(B.worstFs)} × 1.5 = ${f0(1.5*B.worstFs)}`,linOK&&LIN.brake.T>=1.5*B.holdMax],
   ['4 점검 정직화',`등록 ${PARTS.length} / 미등록 ${urN} (${Object.entries(ur).map(([k,v])=>k+' '+v).join(', ')}). 허용은 부품 쌍 단위 ${ALLOW.length}종. 면적비 실패 포함한 합계. 무작위 ${rnd?rnd.N:'-'} 자세 실패 ${rnd?rnd.any:'(미실행)'}. 독립 메쉬 검사는 다른 에이전트 몫`,rnd?(rnd.any===0?true:false):null],
   ['5 피부 접힘',`숙이기 45°: 접힘 띠 밖 면적비 ${bow?f2(bow[0]):'-'}~${bow?f2(bow[1]):'-'}, 압축은 설계된 접힘선 2줄에 모임 (띠 안 길이비 ${bow?f2(bow[2]):'-'}~${bow?f2(bow[3]):'-'}). 균일 압축 하한 ${FOLD.cu} (가정). 으쓱 삭제 (어깨 고정) → 해당 없음. 피부 저항 포함 굽힘 피크 여유 ${f1(fCap/fNeed)}`,bow?(bow[0]>=0.6&&bow[1]<=1.6&&bow[2]>=0.6&&bow[3]<=1.6&&fCap/fNeed>=1.5):null],
   ['6 골반 구조',`주판 끝 x ±${f0(Math.max(...PLATE.prm.poly.map(q=>q[0])))} (플랜지 ±85 넘음). 응력 ${f0(S2.sPl)} MPa ≤ 100. 비틀기↔고관절 회전 자리 간격 ${f1(twYaw)} mm (≥3)`,S2.sPl<=100&&twYaw>=3],
   ['7 배터리·냉각',`셀 20개 그림 = 상자. 유속 ${H.sc.map(s=>f1(s.v)).join('/')} m/s (≤6), 압력 ${H.sc.map(s=>f0(s.dp)).join('/')} Pa (≤150), 배터리 ${H.sc.map(s=>f1(s.Tb)).join('/')} °C (≤45, h 가정)`,H.sc.every(s=>s.v<=6&&s.dp<=150&&s.Tb<=45)],
   ['8 질량 예산',`몸 전체 ${f1(MASS.tot)} kg vs 목표 ${BODY.target} ±2 (다리 초안 토크는 ${BODY.legCalc} kg 기준 → 다리 쪽이 보수적)`,Math.abs(MASS.tot-BODY.target)<=2],
   ['9 외형',`허리 ${f0(DIMS.waist)} (680~720), 엉덩이 ${f0(DIMS.hip)} (920~960), 목 기울기 ${f1(DIMS.tilt)}°. 어깨 = 몸통 피부 한 장(삼각근 포함). 사타구니·팔 = 참고 외형과 맞닿음 (이음선은 스크린샷으로 확인)`,DIMS.waist>=680&&DIMS.waist<=720&&DIMS.hip>=920&&DIMS.hip<=960?null:false],
   ['10 응력 표',`짐벌 링 ${f0(S2.sRing)} / 핀 ${f0(S2.tauPin)} MPa (그림 지름), 크로스롤러 P0 ${f0(S2.P0)} ≤ ${f0(S2.C0lim)} N (C0 가정), 전 항목 ${stressOK?'허용 안':'초과 있음'}`,stressOK],
  ];
  document.getElementById('accTbl').innerHTML='<table><tr><th>기준</th><th>v2 값</th><th>판정</th></tr>'+rows.map(r=>`<tr><td>${r[0]}</td><td class="note" style="text-align:left">${r[1]}</td><td class="${r[2]===true?'ok':r[2]===false?'bad':'warn'}">${r[2]===true?'통과':r[2]===false?'실패':'부분'}</td></tr>`).join('')+'</table>';
  window.ACC_ROWS=rows.map(r=>[r[0],r[2],r[1]]);
}

// ================= parts text =================
document.getElementById('parts').innerHTML=`
<b>구동기 3개 = 관절 자유도 3개</b> (구속·숨은 연동 없음) + 숨쉬기 서보 1 (장식)<br>
· 비틀기: 골반 안 수직축 (0,*,${TWZ}), ${TW.name} (${TW.src}). 위 ${XR.name} (${XR.src}). 범위 ±35°.<br>
· 요추 관절 1개: 강 링 짐벌 (y ${J.y}, z ${J.z}), 굽힘 −20~50°, 옆 ±25°. 작업 범위 한계 (가정): 옆 ≤ 25 − 0.4×젖힘 − 0.8×(굽힘−25), 비틀기 ≤ 35 − 0.6×(굽힘−30) → 굽힘 50° 에서 옆 ±5°, 비틀기 ±23°. v1 의 2관절+연동 케이블은 옆굽힘 연동이 없어 자유도 1개가 남던 문제 → 관절 1개로 바꿈. 곡률은 피부·폼이 나눔.<br>
· 리니어 2: 배 앞 (아래 T ${LIN.A[0].toArray().map(f0)}, 위 C ${LIN.B[0].toArray().map(f0)}). 같은 방향 = 굽힘, 반대 = 옆굽힘. ${LIN.screw.name} + ${LIN.motor.name} + ${LIN.gear.name} + ${LIN.brake.name}.<br>
· 숨쉬기: 흉골을 위끝 축으로 서보+캠 4.5 mm.<br>
· <b>으쓱 삭제</b>: hand3d 가 팔 플랜지·어깨 구동기를 몸통에 고정해서 어깨띠를 돌릴 수 없음.<br>
<b>다른 모듈 자리</b>: 어깨 예약 상자 |x| 35~129 · y 280~501 · z ±35 (hand3d 19:20), 고관절 회전 Ø90×50 (가정, leg3d 값 없음).<br>
<b>속 배치</b>: 배터리 = 가슴 가운데 세로 기둥 (두 어깨 상자 사이), 컴퓨터 + 송풍기 = 배터리 위, BMS·드라이버 = 배터리 양옆, 리니어 = 배 앞, 배선 = 짐벌 뒤.<br>
<b>허용 쌍 (설계된 결합, 검사 제외)</b>: ${ALLOW.map(a=>a[0].source.replace(/[\\^$()]/g,'')+' ↔ '+a[1].source.replace(/[\\^$()]/g,'')+' ('+a[2]+')').join(' · ')}<br>
<b>가정</b>: 치수·질량·토크·효율 대부분 추정. 165 cm 여성 비율은 기억값 (출처 미확인). 출처 표시가 없는 값은 가정.`;
// ================= pose update =================
let mode='skin',curPre='stand',curView='front',showLabels=false,breathing=false;
function applyPose(){
  const P=poseOf(S);FM=frameMats(P);for(const k in FM){FMinv[k]=FM[k].clone().invert();FR[k].matrix.copy(FM[k]);FR[k].matrixWorldNeedsUpdate=true;}
  breathV=S.breath/100;
  stG.matrix.copy(breathMat(1));cartG.matrix.copy(breathMat(0.5));stG.matrixWorldNeedsUpdate=cartG.matrixWorldNeedsUpdate=true;
  buildSpine(FM,P);scene.updateMatrixWorld(true);
  updateActuators();updateHarness();deformSkin();
  const tor=comOf(FM,massList(null)),full=comOf(FM,massList('A'));cgM.position.copy(tor.c);cgM2.position.copy(full.c);
}
let _chkT=null;function scheduleChecks(){clearTimeout(_chkT);_chkT=setTimeout(()=>{runChecks();renderChecks();updateTables();},150);}
function update(){limitPose(S);syncSliders();applyPose();scheduleChecks();}
// ================= UI =================
const slDiv=document.getElementById('sliders');const slEls={};
SL.forEach(([k,n,a,b])=>{const r=document.createElement('div');r.className='row';
  r.innerHTML=`<label>${n}</label><input type="range" min="${a}" max="${b}" step="1" value="${S[k]}"><output>${S[k]}</output>`;
  const inp=r.querySelector('input'),out=r.querySelector('output');
  inp.addEventListener('input',()=>{S[k]=+inp.value;out.textContent=inp.value;curPre='';markBtns();update();});
  slEls[k]={inp,out};slDiv.appendChild(r);});
function syncSliders(){SL.forEach(([k])=>{slEls[k].inp.value=S[k];slEls[k].out.textContent=Math.round(S[k]);});}
const PRE={stand:['서기',{}],bow:['앞으로 숙이기 45°',{flex:45}],bow50:['깊이 숙이기 50°',{flex:50}],back:['뒤로 젖히기',{flex:-22}],
  sideR:['옆굽힘 오른쪽',{side:22}],sideL:['옆굽힘 왼쪽',{side:-22}],twistR:['비틀기 오른쪽',{twist:30}],twistL:['비틀기 왼쪽',{twist:-30}],
  breath:['숨쉬기',{breath:60}],slouch:['구부정',{flex:16}]};
const pp=document.getElementById('prePose');
Object.entries(PRE).forEach(([k,[n]])=>{const b=document.createElement('button');b.textContent=n;b.dataset.k=k;b.onclick=()=>applyPre(k);pp.appendChild(b);});
function applyPre(k){curPre=k;Object.assign(S,{twist:0,flex:0,side:0,breath:0},PRE[k][1]);
  breathing=(k==='breath');document.getElementById('ckBreath').checked=breathing;syncSliders();update();markBtns();}
document.getElementById('btnAudit').onclick=()=>runAudit();
document.getElementById('btnRand').onclick=()=>{document.getElementById('randOut').textContent='실행 중 (수십 초)…';setTimeout(()=>runRandom(500,2),30);};
const MODES={skin:'사실',xray:'X-ray',section:'단면'};
const mb=document.getElementById('modeBtns');
Object.entries(MODES).forEach(([k,n])=>{const b=document.createElement('button');b.textContent=n;b.dataset.k=k;b.onclick=()=>{setMode(k);markBtns();};mb.appendChild(b);});
const VIEWS={front:'앞',q34:'3/4',side:'옆',back:'뒤',top:'위',chest:'가슴',waist:'허리',lowback:'등 아래',pelvis:'골반',full:'전신'};
const vb=document.getElementById('viewBtns');
Object.entries(VIEWS).forEach(([k,n])=>{const b=document.createElement('button');b.textContent=n;b.dataset.k=k;b.onclick=()=>{setView(k);markBtns();};vb.appendChild(b);});
function markBtns(){
  pp.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k===curPre));
  mb.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k===mode));
  vb.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k===curView));}
const clipPlane=new THREE.Plane(V(-1,0,0),0);
function setMode(m){mode=m;const x=m==='xray',sec=m==='section';
  SKINMATS.forEach(mt=>{mt.transparent=x;mt.opacity=x?0.14:1;mt.depthWrite=!x;mt.needsUpdate=true;});
  M.skin.side=sec?THREE.DoubleSide:THREE.FrontSide;skinMeshes.forEach(s=>{s.castShadow=!x;});
  ALLMATS.forEach(mt=>{mt.clippingPlanes=sec?[clipPlane]:[];mt.clipShadows=true;mt.needsUpdate=true;});
  cgM.visible=cgM2.visible=(m!=='skin');RES.forEach(r=>r.visible=(m!=='skin')&&document.getElementById('ckRes').checked);
  document.getElementById('modeTxt').textContent='모드: '+MODES[m]+(m==='skin'?' — 속을 보려면 X-ray / 단면':m==='section'?' — x=0 에서 자름 (몸 왼쪽 절반)':' — 주황 상자 = 다른 모듈 자리, 빨강 = 몸통 무게중심');}
document.getElementById('ckSuit').addEventListener('change',e=>paintSkin(e.target.checked));
document.getElementById('ckRef').addEventListener('change',e=>{REFG.visible=REFC.visible=e.target.checked;});
document.getElementById('ckRes').addEventListener('change',()=>setMode(mode));
document.getElementById('ckBreath').addEventListener('change',e=>{breathing=e.target.checked;if(!breathing){S.breath=0;syncSliders();update();}});
document.getElementById('ckLabels').addEventListener('change',e=>{showLabels=e.target.checked;});
document.getElementById('ckTheme').addEventListener('change',e=>{document.documentElement.dataset.theme=e.target.checked?'dark':'light';applyTheme();});
// ================= views =================
function panelW(){return (!document.body.classList.contains('nopanel')&&innerWidth>720)?416:0;}
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);const pw=panelW();
  const ph=(!document.body.classList.contains('nopanel')&&w<=720)?Math.round(0.46*h):0;
  if(pw){camera.aspect=(w+pw)/h;camera.setViewOffset(w+pw,h,pw,0,w,h);}
  else if(ph){camera.aspect=w/(h+ph);camera.setViewOffset(w,h+ph,0,ph,w,h);}
  else{camera.clearViewOffset();camera.aspect=w/h;}
  camera.updateProjectionMatrix();}
addEventListener('resize',resize);
function setView(v){curView=v;resize();
  let tgt=V(0,250,0),dir=V(0,0.12,1),up=V(0,1,0),ext=900;
  if(v==='front'){dir=V(0.05,0.1,1);}else if(v==='q34'){dir=V(0.75,0.25,0.9);}else if(v==='side'){dir=V(1,0.08,0.02);}
  else if(v==='back'){dir=V(-0.05,0.12,-1);}else if(v==='top'){dir=V(0,1,0.001);up=V(0,0,-1);ext=560;}
  else if(v==='chest'){tgt=V(0,440,20);dir=V(0.45,0.18,1);ext=430;}else if(v==='waist'){tgt=V(0,190,0);dir=V(1,0.1,0.35);ext=480;}
  else if(v==='lowback'){tgt=V(0,180,-60);dir=V(0.1,0.15,-1);ext=320;}else if(v==='pelvis'){tgt=V(0,60,0);dir=V(0.35,0.35,1);ext=420;}
  else if(v==='full'){tgt=V(0,-20,0);dir=V(0.35,0.08,1);ext=1750;}
  const phv=(!document.body.classList.contains('nopanel')&&innerWidth<=720)?0.46*innerHeight:0;
  const t=Math.tan(camera.fov*D2R/2)*((innerHeight-phv)/innerHeight),visA=Math.max(0.4,(innerWidth-panelW())/(innerHeight-phv));
  const dist=Math.max(ext/2/t,ext/2/(t*visA))*1.05;
  camera.position.copy(tgt).addScaledVector(dir.normalize(),dist);camera.up.copy(up.normalize());
  controls.target.copy(tgt);camera.lookAt(tgt);controls.update();
  key.target.position.copy(tgt);key.position.copy(tgt).add(V(700,1000,900));}
// ================= labels =================
const lblDivs=labels.map(l=>{const d=document.createElement('div');d.className='lbl';d.textContent=l.txt;d.style.display='none';document.body.appendChild(d);return {l,d};});
function updateLabels(){lblDivs.forEach(({l,d})=>{if(!showLabels||!l.obj.visible||(mode==='skin')){d.style.display='none';return;}
  l.obj.updateMatrixWorld();const p=l.obj.localToWorld(l.p.clone()).project(camera);if(p.z>1){d.style.display='none';return;}
  d.style.display='block';d.style.left=((p.x+1)/2*innerWidth)+'px';d.style.top=((1-p.y)/2*innerHeight)+'px';});}
// ================= hash =================
let BOW=null;
function parseHash(){
  const h={};location.hash.replace(/^#/,'').split('&').forEach(kv=>{if(!kv)return;const [k,v]=kv.split('=');h[decodeURIComponent(k)]=decodeURIComponent(v||'');});
  if(h.full==='1')window.FULL=1;if(h.panel==='0')document.body.classList.add('nopanel');if(h.theme)document.documentElement.dataset.theme=h.theme;
  if(h.fold==='0')FOLD.on=false;if(h.dbg==='1')window.DBG=1;
  if(!BOW){setPose({flex:45});const c=runChecks();BOW=[c.strainMin,c.strainMax,c.bandMin,c.bandMax];window.BOWAT=[c.sminAt,c.smaxAt,c.fold];setPose({});}
  if(h.preset&&PRE[h.preset])applyPre(h.preset);
  SL.forEach(([k,,a,b])=>{if(h[k]!==undefined){S[k]=clamp(+h[k],a,b);curPre='';}});
  if(h.suit==='0')document.getElementById('ckSuit').checked=false;
  if(h.ref==='0'){document.getElementById('ckRef').checked=false;REFG.visible=REFC.visible=false;}
  if(h.res==='0')document.getElementById('ckRes').checked=false;
  paintSkin(document.getElementById('ckSuit').checked);
  if(h.labels==='1'){showLabels=true;document.getElementById('ckLabels').checked=true;}
  if(h.breathe==='1'){breathing=true;document.getElementById('ckBreath').checked=true;}
  syncSliders();setMode(MODES[h.mode]?h.mode:'skin');applyTheme();applyPose();setView(VIEWS[h.view]?h.view:'front');markBtns();
  runChecks();renderChecks();renderDims();updateTables();
  if(h.audit==='1')runAudit();
  if(h.corner==='1')runCorners();
  if(h.rand)runRandom(+h.rand||500,+(h.stride||2));
  if(h.dump==='1'){const c=CHK;const R={parts:PARTS.length,unreg:unregistered(),hit:c.hit,skinOut:c.skinOut,skinPts:c.skinPts,worstGap:c.worstGap,strain:[c.strainMin,c.strainMax,c.below06,c.tri,c.bandMin,c.bandMax,c.triFold],sAt:[c.sminAt,c.smaxAt],fold:c.fold,bow:BOW,bowAt:window.BOWAT,alt:altCheck(),col:(window.DBG?(()=>{setPose({flex:45});const pa=skinGeo.attributes.position.array;const o=[];for(let i=iA;i<=iB;i++){const k=i*NT+0;o.push([f1(rowY[i]),f1(pa[3*k+1]),f1(pa[3*k+2]),f1(pa[3*(k+1)]),f1(pa[3*(k+1)+2])]);}setPose({});return o;})():null),
    lin:{Lmin:LIN.Lmin,Lmax:LIN.Lmax,Fc:LIN.Fc,v:LIN.vmax,armMin:ANA.A.armMin,armMinS:ANA.A.armMinS,AFs:ANA.A.worstFs,BFs:ANA.B.worstFs,AFp:ANA.A.worstFp,BFp:ANA.B.worstFp,hold:ANA.B.holdMax,gf:ANA.B.gf,gfSk:ANA.B.gfSk,gs:ANA.B.gs},
    mass:MASS,dims:DIMS,ifv:IFV,heat:HEAT.sc.map(s=>({n:s.n,tot:s.tot,v:s.v,dp:s.dp,Tb:s.Tb,flow:s.flow,qSkin:s.qSkin})),stress:STRESS.all.map(r=>[r[0],Math.round(r[1]),r[2]]),xr:[STRESS.P0,STRESS.C0lim],
    audit:lastAudit?{tot:lastAudit.tot,n:lastAudit.n,iss:lastAudit.iss}:null,rand:lastRand,corner:window.lastCorner||null,acc:window.ACC_ROWS,harn:c.harnLen};
    const d=document.createElement('pre');d.id='dump';d.textContent='DUMPBEGIN'+JSON.stringify(R)+'DUMPEND';document.body.appendChild(d);}
}
window.addEventListener('hashchange',parseHash);
// ================= loop =================
const clock=new THREE.Clock();let lastB=0;
function loop(){requestAnimationFrame(loop);
  if(breathing){const t=clock.getElapsedTime();if(t-lastB>1/24){lastB=t;S.breath=Math.round(50-50*Math.cos(t*2*Math.PI/4.5));slEls.breath.inp.value=S.breath;slEls.breath.out.textContent=S.breath;applyPose();}}
  controls.update();renderer.render(scene,camera);updateLabels();}
resize();applyTheme();
parseHash();
loop();
