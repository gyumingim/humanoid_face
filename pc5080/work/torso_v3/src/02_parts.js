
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
