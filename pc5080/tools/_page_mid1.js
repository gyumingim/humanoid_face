// ---------------- v4 pose maths (row-major 3x3 arrays) ----------------
const m3mul=(a,b)=>{const o=new Array(9);for(let i=0;i<3;i++)for(let j=0;j<3;j++)o[3*i+j]=a[3*i]*b[j]+a[3*i+1]*b[3+j]+a[3*i+2]*b[6+j];return o;};
const m3v=(a,v)=>[a[0]*v[0]+a[1]*v[1]+a[2]*v[2],a[3]*v[0]+a[4]*v[1]+a[5]*v[2],a[6]*v[0]+a[7]*v[1]+a[8]*v[2]];
const m3T=a=>[a[0],a[3],a[6],a[1],a[4],a[7],a[2],a[5],a[8]];
const I3=[1,0,0,0,1,0,0,0,1];
function axAng(ax,a){const c=Math.cos(a),s=Math.sin(a),C=1-c,[x,y,z]=ax;return [c+x*x*C,x*y*C-z*s,x*z*C+y*s, y*x*C+z*s,c+y*y*C,y*z*C-x*s, z*x*C-y*s,z*y*C+x*s,c+z*z*C];}
function interpPose(P,s){s=Math.max(0,Math.min(1,s))*10;const k=Math.min(9,Math.floor(s)),f=s-k;const A0=P[k],A1=P[k+1];const R0=A0.slice(0,9),R1=A1.slice(0,9);
  const Rm=m3mul(m3T(R0),R1);const th=Math.acos(Math.max(-1,Math.min(1,(Rm[0]+Rm[4]+Rm[8]-1)/2)));let Ri=R0;
  if(th>1e-6){const sn=2*Math.sin(th);Ri=m3mul(R0,axAng([(Rm[7]-Rm[5])/sn,(Rm[2]-Rm[6])/sn,(Rm[3]-Rm[1])/sn],f*th));}
  return {R:Ri,t:[A0[9]*(1-f)+A1[9]*f,A0[10]*(1-f)+A1[10]*f,A0[11]*(1-f)+A1[11]*f]};}
function jawRT(phi){const a=phi*PHI_DIR*D2R,c=Math.cos(a),s=Math.sin(a);const R=[1,0,0,0,c,-s,0,s,c];const pr=m3v(R,[pC.x,pC.y,pC.z]);return {R,t:[pC.x-pr[0],pC.y-pr[1],pC.z-pr[2]]};}
const xf=(T,x,y,z)=>{const R=T.R;return [R[0]*x+R[1]*y+R[2]*z+T.t[0],R[3]*x+R[4]*y+R[5]*z+T.t[1],R[6]*x+R[7]*y+R[8]*z+T.t[2]];};
const SG=[0,.1,.2,.3,.4,.5,.6,.7,.8,.9,1];
function interp1(x,xs,ys){if(x<=xs[0])return ys[0];for(let k=1;k<xs.length;k++)if(x<=xs[k]){const f=(x-xs[k-1])/Math.max(1e-9,xs[k]-xs[k-1]);return ys[k-1]+f*(ys[k]-ys[k-1]);}return ys[ys.length-1];}
// ---------------- plates: rigid PLA, bonded to the skin above; poses from the scan rigid path tables ----------------
const rig=new THREE.Group();scene.add(rig);
const NGF=J.groupsF.length, skinF=A('skinF');
const slotMat=reg(new THREE.MeshStandardMaterial({color:0xff8800,emissive:0x331a00,roughness:0.5}));
const pinMat2=new THREE.MeshStandardMaterial({color:0x444a52,metalness:0.7,roughness:0.3});
const PL=J.plates.map((p,i)=>{const vs=A(`p${i}_v`),ro=A(`p${i}_ro`),ri=A(`p${i}_ri`),f=A(`p${i}_f`);
  const n=vs.length,col=new Float32Array(n*3);const c=new THREE.Color(p.c);for(let j=0;j<n;j++)c.toArray(col,3*j);
  const cc=new V3();for(let j=0;j<n;j++){cc.x+=ro[3*j];cc.y+=ro[3*j+1];cc.z+=ro[3*j+2];}cc.multiplyScalar(1/Math.max(1,n));
  const g=new THREE.BufferGeometry();const pos=new Float32Array(ro);g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setIndex(new THREE.BufferAttribute(f,1));g.computeVertexNormals();
  const m=new THREE.Mesh(g,reg(new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.5,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1})));m.castShadow=true;m.frustumCulled=false;rig.add(m);
  let slotG=null;if(p.rail&&p.rail.kind==='rail'&&p.rail.nslot){const sp=A(`p${i}_slots`),sn=p.rail.slotn;slotG=new THREE.Group();
    for(let k=0;k<p.rail.nslot;k++){const pts=[];for(let q=0;q<sn;q++){const o=(k*sn+q)*3;pts.push(new V3(sp[o],sp[o+1],sp[o+2]));}if(pts[0].distanceTo(pts[sn-1])<0.1)continue;
      slotG.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),12,1.3,8,false),slotMat));}(p.frame==='mand'?jawG:rig).add(slotG);}
  const pins=[];if(p.rail&&p.rail.tips)p.rail.tips.forEach(t=>{const s=new THREE.Mesh(new THREE.SphereGeometry(1.0,8,6),pinMat2);rig.add(s);pins.push({m:s,p0:t});});
  return Object.assign({},p,{i,vs,ro,ri,pos,g,m,A0:cc,TT:{R:I3,t:[0,0,0]},pins,slotG});});
const plateBy=k=>PL.find(p=>p.k===k);
// ---------------- anchors ----------------
const ancG=new THREE.Group();scene.add(ancG);const ancMat=new THREE.MeshStandardMaterial({color:0x1e3a8a,emissive:0x1e40af,emissiveIntensity:0.6});
J.anchors.filter(a=>a.used).forEach(a=>{const v=a.v;const m=new THREE.Mesh(new THREE.SphereGeometry(1.8,12,8),ancMat);m.position.set(base[3*v]-nrm0[3*v]*1.5,base[3*v+1]-nrm0[3*v+1]*1.5,base[3*v+2]-nrm0[3*v+2]*1.5);ancG.add(m);});ancG.visible=false;
// ---------------- servos (drawn box = checked box), drums, mounts ----------------
const CAB=J.cables.map((c,i)=>Object.assign({},c,{i,x:0}));
const ACT=J.acts.map((a,i)=>Object.assign({},a,{i,v:0,t:0}));
const actBy=id=>ACT.find(a=>a.id===id);
const servoMat=new THREE.MeshStandardMaterial({color:0x2b5fb3,roughness:0.5,metalness:0.05});
const servoBig=new THREE.MeshStandardMaterial({color:0x222831,roughness:0.5});
const hornMat=new THREE.MeshStandardMaterial({color:0xf5f5f5,roughness:0.4});
const mountMat=reg(new THREE.MeshStandardMaterial({color:0xb9a98a,roughness:0.7}));
const sheathMat=reg(new THREE.MeshStandardMaterial({color:0xf0f0f0,roughness:0.3,transparent:true,opacity:0.8}));
const sheathBad=reg(new THREE.MeshStandardMaterial({color:0xff4040,roughness:0.3}));
const wireMat=new THREE.LineBasicMaterial({color:0xff3355});
const v3a=a=>new V3(a[0],a[1],a[2]);
const LOC=a=>{if(!a.srv)return '';const c=a.srv.c;return c[1]>60?'전두개와':(c[2]<-5?'후두개와':'중두개와');};
const boxEdge=new THREE.LineBasicMaterial({color:0xffd400});
ACT.forEach(a=>{if(!a.srv)return;const S=a.srv,Rm=S.R;
  a.ex=new V3(Rm[0][0],Rm[1][0],Rm[2][0]);a.ey=new V3(Rm[0][1],Rm[1][1],Rm[2][1]);a.ez=new V3(Rm[0][2],Rm[1][2],Rm[2][2]);a.c=v3a(S.c);a.dims=S.dims;a.big=S.big;
  const g=new THREE.Group();g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(a.ex,a.ey,a.ez));g.position.copy(a.c);
  const bd=S.body||a.dims;const mat=(a.big?servoBig:servoMat).clone();
  const body=new THREE.Mesh(new THREE.BoxGeometry(bd[0],bd[1],bd[2]),mat);body.position.z=-(a.dims[2]-bd[2])/2;g.add(body);
  const tab=new THREE.Mesh(new THREE.BoxGeometry(a.dims[0],a.dims[1],2.5),mat);tab.position.z=-(a.dims[2])/2+bd[2]-(a.big?8:5);g.add(tab);
  const boss=new THREE.Mesh(new THREE.CylinderGeometry(a.big?7:5.5,a.big?7:5.5,a.dims[2]-bd[2],16),mat);boss.rotation.x=Math.PI/2;boss.position.set(a.big?10:5.5,0,a.dims[2]/2-(a.dims[2]-bd[2])/2);g.add(boss);
  const eg=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(a.dims[0],a.dims[1],a.dims[2])),boxEdge);eg.visible=false;g.add(eg);a.boxEdge=eg;
  body.userData.act=a;tab.userData.act=a;boss.userData.act=a;a.mesh=g;a.mat=mat;rig.add(g);
  a.shaft=v3a(S.shaft);a.u0=S.u0?v3a(S.u0):a.ex.clone();a.tt=S.t?v3a(S.t):a.ey.clone();
  const hp=new THREE.Group();hp.position.copy(a.shaft);rig.add(hp);
  if(a.kind==='jaw'){const h=J.jawd?J.jawd.h:a.horn;const horn=new THREE.Mesh(new THREE.BoxGeometry(h+6,6,2.5),hornMat);horn.position.x=h/2;hp.add(horn);
    const tb=new THREE.Mesh(new THREE.CylinderGeometry(1.5,1.5,2*(J.jawd?J.jawd.tb:4)+4,10),pinMat);tb.position.set(h,0,0);tb.rotation.x=Math.PI/2;hp.add(tb);a.deg=J.jawd?J.jawd.th27:a.deg;}
  else{const r=S.r||a.horn;const dr=new THREE.Mesh(new THREE.CylinderGeometry(r,r,3,32),hornMat);dr.rotation.x=Math.PI/2;hp.add(dr);
    const mk=new THREE.Mesh(new THREE.BoxGeometry(2,1,3.2),servoBig);mk.position.x=r-1;hp.add(mk);}
  a.hornPivot=hp;
  if(S.mount){const m0=v3a(S.mount.a),m1=v3a(S.mount.b);const L=m0.distanceTo(m1);const cy=new THREE.Mesh(new THREE.CylinderGeometry(3,3,L,10),mountMat);cy.position.copy(m0).add(m1).multiplyScalar(0.5);cy.quaternion.setFromUnitVectors(new V3(0,1,0),m1.clone().sub(m0).normalize());rig.add(cy);}
});
function hornFrame(a,th){const w=new V3().crossVectors(a.ez,a.u0);return {u:a.u0.clone().multiplyScalar(Math.cos(th)).addScaledVector(w,Math.sin(th)),w};}
// ---------------- cables ----------------
const cabG=new THREE.Group();rig.add(cabG);const cabJ=new THREE.Group();jawG.add(cabJ);
CAB.forEach(c=>{if(!c.ok)return;const a=actBy(c.act);c.a=a;
  const mk=(arr,parent)=>{const pts=[];for(let k=0;k<arr.length;k+=3)pts.push(new V3(arr[k],arr[k+1],arr[k+2]));const cv=new THREE.CatmullRomCurve3(pts,false,'centripetal');
    const bad=c.bend<J.bendMin;const tube=new THREE.Mesh(new THREE.TubeGeometry(cv,Math.max(16,pts.length*2),1.25,8,false),bad?sheathBad:sheathMat);parent.add(tube);return {pts,tube};};
  const r1=mk(A(`c${c.i}_p`),cabG);c.pts=r1.pts;c.tube=r1.tube;
  if(c.frame==='mand'){const r2=mk(A(`c${c.i}_q`),cabJ);c.pts2=r2.pts;c.tube2=r2.tube;}
  const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(c.frame==='mand'?18:12),3));lg.setIndex(c.frame==='mand'?[0,1,2,3,4,5]:[0,1,2,3]);
  c.wire=new THREE.LineSegments(lg,wireMat);c.wire.frustumCulled=false;rig.add(c.wire);});
// branch lookup: act id + sign -> {br (poses...), cable}
ACT.forEach(a=>{a.B={};(a.br||[]).forEach(b=>{a.B[b.sign]={b,c:CAB.find(c=>c.act===a.id&&c.sign===b.sign)};});});
// jaw rods
const JR={};const AJ=actBy('jaw');
if(AJ&&AJ.srv&&J.jawd)['L','R'].forEach(s=>{const r=J.jawrod[s];JR[s]={Q:v3a(r.Q),L0:r.L0,dir:r.dir,sx:s==='L'?1:-1};
  const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(6),3));JR[s].line=new THREE.Line(lg,new THREE.LineBasicMaterial({color:0xff3355}));JR[s].line.frustumCulled=false;rig.add(JR[s].line);
  const pad=new THREE.Mesh(new THREE.SphereGeometry(2.2,12,8),pinMat);pad.position.copy(JR[s].Q);jawG.add(pad);});
function jawTip(s,th){const h=J.jawd.h;return AJ.shaft.clone().addScaledVector(hornFrame(AJ,th).u,h).add(new V3(JR[s].sx*J.jawd.tb,0,0));}
function jawPhi(s,th){const H=jawTip(s,th),r=JR[s];const f=ph=>H.distanceTo(rotV(r.Q,ph))-r.L0;let best=null;let pv=f(-6);
  for(let p=-5.5;p<=40;p+=0.5){const v=f(p);if(Math.sign(v)!==Math.sign(pv)){let lo=p-0.5,hi=p,flo=f(lo);for(let k=0;k<30;k++){const m=(lo+hi)/2,fm=f(m);if(fm*flo<=0)hi=m;else{lo=m;flo=fm;}}const r_=(lo+hi)/2;if(best===null||Math.abs(r_)<Math.abs(best))best=r_;}pv=v;}return best;}
// gaze gimbal rings, lid hinge pins (visual)
const gimMat=reg(new THREE.MeshStandardMaterial({color:0x9aa3ad,metalness:0.6,roughness:0.4}));
['L','R'].forEach(s=>{const ring=new THREE.Mesh(new THREE.TorusGeometry(RE+1.8,0.6,8,48),gimMat);ring.position.set(0,0,-1);eyeObj[s].g.add(ring);
  const stud=new THREE.Mesh(new THREE.CylinderGeometry(1,1,2.5,8),gimMat);stud.rotation.x=Math.PI/2;stud.position.set(0,0,-(RE+1.25));eyeObj[s].g.add(stud);
  const yoke=new THREE.Mesh(new THREE.TorusGeometry(RE+2.6,0.6,8,48,Math.PI),gimMat);yoke.position.copy(eyeC[s]);yoke.rotation.y=Math.PI/2;rig.add(yoke);eyeObj[s].gim=[ring,stud,yoke];});
CAB.filter(c=>c.kind==='lid').forEach(c=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(0.8,0.8,3,8),pinMat);m.rotation.z=Math.PI/2;m.position.set(...c.hub);rig.add(m);});
