
// ================= skin: linear-blend skinned + joint constraints + elbow contact shaping =================
const FR=[];function fid(o){let i=FR.indexOf(o);if(i<0){FR.push(o);i=FR.length-1;}return i;}
const LBS=[];const LBSN={};
const SKIN_BASE=new THREE.Color(0xc98a6c);
function addLBS(name,geo,frame,weightFn,colorFn,mat){
  const p=geo.attributes.position;const n=p.count;
  const fa=new Uint8Array(n),fb=new Uint8Array(n),w=new Float32Array(n),loc=new Float32Array(p.array);
  const col=new Float32Array(n*3);const v=new THREE.Vector3();const c=new THREE.Color();
  for(let i=0;i<n;i++){v.fromBufferAttribute(p,i);const [A,B,ww]=weightFn(v);fa[i]=fid(A);fb[i]=fid(B);w[i]=ww;
    c.copy(SKIN_BASE);if(colorFn)colorFn(v,c);col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;}
  geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  const m=new THREE.Mesh(geo,mat||M.skin);m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;dyn.add(m);skinMeshes.push(m);m.name=name;
  const L={name,m,frame:fid(frame),fa,fb,w,loc,rest:null,post:null};LBS.push(L);LBSN[name]=L;return L;
}
const tint=(c,r,g,b,k)=>{c.r+=r*k;c.g+=g*k;c.b+=b*k;};
// forearm skin (wrist → hand blend, elbow → upper-arm blend)
addLBS('forearm',loftGeo(FA_KEYS,FA_N,2.5,64,faBump,envAtM),fore,p=>{
  if(p.x>=-24)return [hand,fore,sstep(-24,14,p.x)];
  if(p.x>=-175)return [fore,fore,1];
  if(p.x>=-229)return [fore,elbowG,sstep(-229,-175,p.x)];
  return [elbowG,rotG,sstep(-275,-226,p.x)];},
  (p,c)=>{const th=Math.atan2(p.y,p.z);const dors=Math.max(0,Math.sin(th));const palm=Math.max(0,-Math.sin(th));
    tint(c,-0.03,-0.035,-0.03,dors*0.8);tint(c,0.025,0.01,0.02,palm*sstep(-120,0,p.x));
    tint(c,0.05,-0.01,-0.01,Math.exp(-sq((p.x+250)/13))*dors);          // elbow (olecranon) redness
    tint(c,-0.02,0.0,0.03,palm*Math.exp(-sq((p.x+12)/10))*0.6);});        // thin palmar wrist skin, faint veins
// upper-arm skin
addLBS('upper',loftGeo(UA_KEYS,UA_N,2.5,64,uaBump),rotG,p=>{
  if(p.x<=259)return [rotG,rotG,1];
  return [elbowG,rotG,sstep(259,331,p.x)];},
  (p,c)=>{const dors=Math.max(0,-Math.cos(Math.atan2(p.y,p.z)));tint(c,-0.02,-0.025,-0.02,dors);});
// palm
function palmGeo(){
  const g=new THREE.SphereGeometry(1,96,72);const p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const u=p.getX(i),v=p.getY(i),w=p.getZ(i);
    const sx=Math.sign(u)*Math.pow(Math.abs(u),0.55),sz=Math.sign(w)*Math.pow(Math.abs(w),0.6),sy=Math.sign(v)*Math.pow(Math.abs(v),0.85);
    let Z=sz*40+1;
    const xmax=100-0.012*(Z-8)*(Z-8);
    let X=sx>0? 46+sx*(xmax+(sy<0?8*Math.min(1,-sy*1.6):0)-46) : 46+sx*52;
    const nar=0.72+0.28*sstep(-6,40,X);Z=Z*nar+(1-nar)*3;
    let Y= sy>0? sy*(12.5+1.5*gauss2(X,Z,55,0,40,30)) : sy*14;
    Y-=0.0032*Z*Z;                                      // transverse arch
    if(sy<0){const k=-sy;
      Y-=k*(9.5*gauss2(X,Z,28,20,22,12)+6*gauss2(X,Z,44,-30,30,9)+2.5*gauss2(X,Z,88,0,8,40))+k*3.5*gauss2(X,Z,56,2,20,13);   // thenar, hypothenar, finger-base pads, hollow
      Y+=k*(1.1*Math.exp(-sq((X-0.30*Z-62)/1.6))*sstep(-30,24,Z) + 0.9*Math.exp(-sq((X-74+0.12*Z)/1.4))*sstep(-6,-26,-Z)*1.0 + 0.9*Math.exp(-sq((Math.hypot(X-20,Z-30)-30)/1.6))*sstep(8,30,X)); // palm creases
      Z+=k*4*gauss2(X,Z,22,28,20,9);}
    else{ // knuckles, metacarpal ridges, extensor tendons
      Y+=sy*(1.6*gauss2(X,Z,92,27,7,6)+2*gauss2(X,Z,95,9,7,6)+1.6*gauss2(X,Z,91,-9,7,6)+1.2*gauss2(X,Z,84,-26,7,6));
      [[27,0.12],[9,0.0],[-9,-0.1],[-26,-0.25]].forEach(([zk,sl])=>{Y+=sy*0.55*Math.exp(-sq((Z-zk-sl*(X-90))/2.2))*sstep(20,80,X);});}
    p.setXYZ(i,X*HS,Y*0.93,Z*HS);
  }
  g.computeVertexNormals();return g;
}
const palmG=palmGeo();
addLBS('palm',palmG,hand,p=>p.x<16?[hand,fore,sstep(-10,16,p.x)]:[hand,hand,1],
  (p,c)=>{if(p.y<0){tint(c,0.04,-0.01,0.0,Math.min(1,-p.y/8));}else tint(c,-0.02,-0.025,-0.02,0.6);
    tint(c,0.05,-0.005,0.0,Math.exp(-sq((p.x-92)/6))*Math.max(0,p.y/12));});
// fingers
FINGERS.forEach(f=>{const F=FG[f.key];const x1=f.L[0],x2=f.L[0]+f.L[1],xt=x2+f.L[2];
  addLBS('finger_'+f.key,fingerTubeGeo(f,false),F.root,p=>{const x=p.x;
    if(x<-6)return [F.root,F.root,1];
    if(x<6)return [F.mcp,F.root,sstep(-6,6,x)];
    if(x<x1-5)return [F.mcp,F.mcp,1];
    if(x<x1+5)return [F.pip,F.mcp,sstep(x1-5,x1+5,x)];
    if(x<x2-4)return [F.pip,F.pip,1];
    if(x<x2+4)return [F.dip,F.pip,sstep(x2-4,x2+4,x)];
    return [F.dip,F.dip,1];},
    (p,c)=>{const dors=p.y>0;tint(c,0.06,-0.01,0.0,Math.exp(-sq((p.x-xt+3)/7)));                       // fingertip
      if(dors){tint(c,0.05,-0.008,-0.005,Math.exp(-sq((p.x-x1)/3.5))+Math.exp(-sq((p.x-x2)/3))+0.7*Math.exp(-sq(p.x/5)));tint(c,-0.02,-0.025,-0.02,0.5);}
      else tint(c,0.035,-0.005,0.0,1);});
});
// thumb tube in mc frame (blends into the thenar at the base)
let thumbLBS=null;
function addThumbSkin(){const x1=THUMB.Lmc,x2=THUMB.Lmc+THUMB.L[0],xt=x2+THUMB.L[1];
  thumbLBS=addLBS('thumb',fingerTubeGeo(null,true),TH.mc,p=>{const x=p.x;
    if(x<18)return [TH.mc,hand,sstep(-14,18,x)];
    if(x<x1-5)return [TH.mc,TH.mc,1];
    if(x<x1+5)return [TH.mcpG,TH.mc,sstep(x1-5,x1+5,x)];
    if(x<x2-4)return [TH.mcpG,TH.mcpG,1];
    if(x<x2+4)return [TH.ip,TH.mcpG,sstep(x2-4,x2+4,x)];
    return [TH.ip,TH.ip,1];},
    (p,c)=>{tint(c,0.06,-0.01,0,Math.exp(-sq((p.x-xt+3)/7)));if(p.y>0)tint(c,0.045,-0.008,-0.005,Math.exp(-sq((p.x-x1)/4))+Math.exp(-sq((p.x-x2)/3)));else tint(c,0.03,-0.005,0,1);});}
addThumbSkin();
// v5 (INTERFACES 메인 결정 2): the arm owns the whole deltoid skin up over the acromion; the torso skin tucks 3 mm under its medial edge.
// Deltoid cap = skin-coloured shell in the shoulder-flexion frame (moves with flexion; abduction stretches it — drawn rigid, 근사).
// Shirt sleeve removed (skin visible).
const capGeo=new THREE.SphereGeometry(1,64,40);{const p=capGeo.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  // x front/back, y up, z medial(+)/lateral(−) in the torso frame; acromion top at y≈+42 (acromion skin, torso y ≈ 508), lateral bulge 46 (covers the abduction fork + rotation QDD rim)
  const X=x*(x>0?50:47),Y=y>0?y*42:y*58,Z=z>0?z*48:z*46;const tuck=Math.max(0,Z-26)*0.35;p.setXYZ(i,X,Y-tuck,Z);}capGeo.computeVertexNormals();
  const col=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){col[i*3]=SKIN_BASE.r-0.01;col[i*3+1]=SKIN_BASE.g-0.015;col[i*3+2]=SKIN_BASE.b-0.012;}capGeo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));}
const shirtCap=mesh(capGeo,M.skin,flexG,null,true);shirtCap.userData.cover='cap';shirtCap.name='삼각근 피부 (팔 소유)';
const sleeve={visible:false,material:M.shirt}; // v5: no sleeve (kept as a stub for older code paths)

// interdigital webs (palmar, between adjacent finger bases) and the thumb web: built after rest capture
let webs=[];
function buildWebSheet(sideA,sideB,frameA,frameB,nu,nv,bulge){
  const pos=[],idx=[],wts=[];
  for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const u=i/nu,v=j/nv;const p=sideA(u).lerp(sideB(u),v);p.addScaledVector(hand.localToWorld(V(0,-1,0)).sub(hand.localToWorld(V(0,0,0))),bulge*Math.sin(Math.PI*v));pos.push(p.x,p.y,p.z);wts.push(v);}
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+1,c=a+nv+1,d=c+1;idx.push(a,c,b,b,c,d);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);
  const n=pos.length/3;const col=new Float32Array(n*3);for(let i=0;i<n;i++){col[i*3]=SKIN_BASE.r+0.03;col[i*3+1]=SKIN_BASE.g-0.005;col[i*3+2]=SKIN_BASE.b;}g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();
  const L={name:'web',m:new THREE.Mesh(g,M.web),fa:new Uint8Array(n).fill(fid(frameA)),fb:new Uint8Array(n).fill(fid(frameB)),w:new Float32Array(n),rest:new Float32Array(pos)};
  for(let i=0;i<n;i++)L.w[i]=1-sstep(0.0,1.0,wts[i]);
  L.m.castShadow=true;L.m.frustumCulled=false;dyn.add(L.m);skinMeshes.push(L.m);LBS.push(L);webs.push(L);return L;
}
function buildWebs(){
  webs.forEach(L=>{dyn.remove(L.m);LBS.splice(LBS.indexOf(L),1);skinMeshes.splice(skinMeshes.indexOf(L.m),1);});webs=[];
  // thumb–index web
  buildWebSheet(u=>TH.mc.localToWorld(V(lerp(THUMB.Lmc*0.3,THUMB.Lmc+THUMB.L[0]*0.4,u),-THUMB.rS[1]*0.5,THUMB.rS[1]*0.2)),
    u=>hand.localToWorld(V(lerp(30,75,u),lerp(-8,-5.5,u),lerp(19.5,26.5,u))),TH.mc,hand,14,8,2.2);
  for(let k=0;k<3;k++){const A=FG[FINGERS[k].key],B=FG[FINGERS[k+1].key],fa=FINGERS[k],fb=FINGERS[k+1];
    buildWebSheet(u=>A.mcp.localToWorld(V(lerp(-2,13,u),-fa.rS[0]*0.35-2*u,-fa.rS[0]*0.82)),u=>B.mcp.localToWorld(V(lerp(-2,13,u),-fb.rS[0]*0.35-2*u,fb.rS[0]*0.82)),A.mcp,B.mcp,6,4,1.2);}
}
