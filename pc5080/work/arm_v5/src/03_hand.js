
// ===== hand =====
regExplode(hand,V(70,0,0));
[1,-1].forEach(s=>box(14,8,2.2,M.alu,hand,V(5,0,(FRAME.hz+4)*s),'손 포크'+(s>0?'+':'-'),'struct'));
// v4: carpi cable wheels on the hand (r10 about the flex axis, one per side): constant flexion moment arm
const WHEEL={rc:6.1,z:11.3};[1,-1].forEach(s=>part(ringMesh(2.05,5.5,2.2,M.alu,hand,V(0,0,WHEEL.z*s),'z','손목 줄 바퀴 = 굽힘 핀 보스'+(s>0?'(엄지쪽)':'(새끼쪽)'),'struct'),0));
const palmStop=box(4,8,32,M.pla,hand,V(41,0,-3.5),'손바닥 줄 가이드판','struct');
box(2,5,9,M.pla,hand,V(13,0,0),'손 줄 아일릿판','struct');
const diffPul=part(cyl(3,2,M.metal,hand,V(32,-3.2,-8.2),'y',20,undefined,'차동 풀리 (약지·소지, 떠 있음)','part'),0.002);diffPul.userData.ownBody='차동 풀리';
[1,-1].forEach(s=>box(4,3,30,M.pla,hand,V(17,7*s,-1),'손목뼈 다리'+(s>0?'(손등)':'(손바닥)'),'struct'));
const handPlate=box(22,3,32,M.pla,hand,V(57,0,-3),'손바닥 판 (가운데)','struct');
label('손바닥 판 (굴곡 줄 아래, 복귀 스프링 위)',handPlate);
// wrist carpi anchors on the hand (4 cables: palmar/dorsal × radial/ulnar)

// ---- finger skin radius (shared by skin geometry and checks) ----
function fingerSkinR(f,x){ // x along finger from MCP; returns [ry, rz]
  const L=f.L,r=f.rS;const x1=L[0],x2=L[0]+L[1];
  let base;
  if(x<0)base=r[0]*1.05;
  else if(x<x1)base=lerp(r[0],r[1]*1.02,x/x1)-0.45*Math.sin(Math.PI*x/x1);
  else if(x<x2)base=lerp(r[1],r[2]*1.02,(x-x1)/L[1])-0.35*Math.sin(Math.PI*(x-x1)/L[1]);
  else base=lerp(r[2],r[2]*0.93,(x-x2)/L[2]);
  base+=0.45*Math.exp(-sq((x-x1)/4))+0.35*Math.exp(-sq((x-x2)/4));
  return [base*0.93,base];
}
function fingerTubeGeo(f,isThumb){
  const L=isThumb?[THUMB.Lmc,THUMB.L[0],THUMB.L[1]]:f.L;
  const xt=L[0]+L[1]+L[2], rTip=isThumb?THUMB.rS[2]*0.85:f.rS[2]*0.9;
  const xs=[];const x0=isThumb?-14:-16;
  for(let x=x0;x<=xt;x+=1.25)xs.push(x);
  const nt=10;for(let i=1;i<=nt;i++)xs.push(xt+rTip*Math.sin(i/nt*Math.PI/2));
  const nr=30,pos=[],idx=[],uv=[];
  const R=x=>{
    if(isThumb){const r=THUMB.rS;let base;
      if(x<L[0])base=lerp(15.5,r[1]*1.05,sstep(-4,L[0],x));
      else if(x<L[0]+L[1])base=lerp(r[1],r[2]*1.02,(x-L[0])/L[1])-0.4*Math.sin(Math.PI*(x-L[0])/L[1]);
      else base=lerp(r[2],r[2]*0.93,(x-L[0]-L[1])/L[2]);
      base+=0.4*Math.exp(-sq((x-L[0]-L[1])/4));return [base*0.88,base];}
    return fingerSkinR(f,x);};
  xs.forEach(x=>{
    let ry,rz;
    if(x>xt){const t=(x-xt)/rTip;const k=Math.sqrt(Math.max(0,1-t*t));const r0=R(xt);ry=r0[0]*k;rz=r0[1]*k;}
    else [ry,rz]=R(x);
    for(let j=0;j<=nr;j++){const th=j/nr*Math.PI*2;const c=Math.cos(th),s=Math.sin(th);
      const pad=s<0?1.0+0.09*Math.exp(-sq((x-(L[0]+L[1]+L[2]*0.55))/7)):1.0;      // palmar pulp at the tip
      const kn=(!isThumb&&s>0)?1+0.10*Math.exp(-sq(x/7)):1;                     // dorsal knuckle
      const crease=s<0?(1-0.035*Math.exp(-sq((x-L[0])/1.6))-0.035*Math.exp(-sq((x-L[0]-L[1])/1.4))):1; // palmar flexion creases
      const y=ry*s*(s<0?pad*crease:1)*(s>0?0.97*kn:1),z=rz*c;pos.push(x,y-(x>xt-4&&s>0?0.45:0),z);uv.push(j/nr,(x-x0)/30);}
  });
  pos.push(xt+rTip+0.01,0,0);uv.push(0.5,1);const tipI=pos.length/3-1;const W=nr+1;
  for(let i=0;i<xs.length-1;i++)for(let j=0;j<nr;j++){const a=i*W+j,b=i*W+j+1,c=(i+1)*W+j,d=(i+1)*W+j+1;idx.push(a,c,b,b,c,d);}
  const li=(xs.length-1)*W;for(let j=0;j<nr;j++)idx.push(li+j,tipI,li+j+1);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
}

// ---- finger chains: side plates (bone) at |z| 2.6–4.4, coupler links in a central slot (z+: link 1, z−: link 2), levers next to the links ----
const PLZ=[2.6,4.0], LEVZ=[0.1,1.1], BARZ=[1.2,2.4];
const FG={};
function plateHy(r){return Math.max(2.8,Math.min(0.93*r-3.6,5.4));}
// v3: adjacent bones alternate between an inner (|z| 2.5–3.25) and an outer (|z| 3.3–4.05) plate layer, so the plates overlap around each pin
// like a clevis without ever touching the neighbour (aluminium 6061 plates 0.75 mm).
const LAYER={inner:[2.5,3.25],outer:[3.3,4.05]};
function phalanx(g,L,r,isLast,isThumb,layer){
  const hy=plateHy(r);const x0=-2.5,x1=isLast?L-2.5:L+2.5;const zr=LAYER[layer||'inner'];
  [1,-1].forEach(s=>{box(x1-x0,2*hy,zr[1]-zr[0],M.alu,g,V((x0+x1)/2,isLast?-0.5:0,s*(zr[0]+zr[1])/2),'뼈판','struct');});
}
function leverMesh(parent,p,q,zr,name){const d=Math.hypot(q[0]-p[0],q[1]-p[1]);const m=box(1,3,zr[1]-zr[0],M.steel,parent,null,name,'struct');
  m.scale.x=d+3;m.position.set((p[0]+q[0])/2,(p[1]+q[1])/2,(zr[0]+zr[1])/2);m.rotation.z=Math.atan2(q[1]-p[1],q[0]-p[0]);return m;}
function linkPin(parent,p,sgn,name){return cyl(1.0,2.4,M.steel,parent,V(p[0],p[1],sgn*1.3),'z',10,undefined,name,'pin');}
FINGERS.forEach(f=>{
  const root=new THREE.Group();root.position.set(...f.mcp);root.rotation.y=f.yaw*D2R;hand.add(root);root.userData.joint=null;root.userData.finger=true;root.userData.fkey=f.key; // rigid with the hand
  regExplode(root,V(Math.cos(f.yaw*D2R)*28,0,-Math.sin(f.yaw*D2R)*28));
  const mcp=new THREE.Group();root.add(mcp);mcp.userData.joint=f.name+' 기절';
  const pip=new THREE.Group();pip.position.x=f.L[0];mcp.add(pip);pip.userData.joint=f.name+' 중절';
  const dip=new THREE.Group();dip.position.x=f.L[1];pip.add(dip);dip.userData.joint=f.name+' 말절';
  // metacarpal fork (root): plates + outer ears at the MCP
  const hyR=plateHy(f.rS[0]*1.05);
  [1,-1].forEach(s=>{box(22,2*hyR,0.75,M.alu,root,V(-8.5,0,s*3.675),'중수 포크','struct');});
  box(4,3,7.6,M.pla,root,V(-22,3.6,0),'중수 브릿지','struct');
  phalanx(mcp,f.L[0],f.rS[0]*0.98,false,false,'inner');phalanx(pip,f.L[1],f.rS[1],false,false,'outer');phalanx(dip,f.L[2],f.rS[2],true,false,'inner');
  [mcp,pip,dip].forEach(g=>cyl(1.0,8.2,M.steel,g,V(0,0,0),'z',12,undefined,'관절 핀 M2','pin'));
  const nail=mesh(new THREE.SphereGeometry(1,28,16,0,Math.PI*2,0,Math.PI/2),M.nail,dip,null,true);
  nail.position.set(f.L[2]*0.6,fingerSkinR(f,f.L[0]+f.L[1]+f.L[2]*0.6)[0]*0.93-0.35,0);nail.scale.set(f.L[2]*0.36,0.9,f.rS[2]*0.62);nail.rotation.z=-0.07;
  const pul=part(cyl(RPUL(f.key),1.5,M.metal,mcp,V(0,0,-0.95),'z',36,undefined,'MCP 풀리 r'+RPUL(f.key),'part'),0.002);
  const c1=fbInit(f.L[0],f.fb1.a,f.fb1.b),c2=fbInit(f.L[1],f.fb2.a,f.fb2.b);
  leverMesh(root,[0,0],f.fb1.a,LEVZ,'레버 1a');leverMesh(pip,[0,0],f.fb1.b,LEVZ,'레버 1b');
  leverMesh(mcp,[f.L[0],0],[f.L[0]+f.fb2.a[0],f.fb2.a[1]],[-LEVZ[1],-LEVZ[0]],'레버 2a');leverMesh(dip,[0,0],f.fb2.b,[-LEVZ[1],-LEVZ[0]],'레버 2b');
  const bar1=box(1,2.6,BARZ[1]-BARZ[0],M.steel,root,null,'링크 1','struct'),bar2=box(1,2.6,BARZ[1]-BARZ[0],M.steel,mcp,null,'링크 2','struct');
  // links are their own rigid bodies (positioned each pose)
  bar1.userData.ownBody=f.name+' 링크1';bar2.userData.ownBody=f.name+' 링크2';
  const pins=[[root,f.fb1.a,1],[pip,f.fb1.b,1],[mcp,[f.L[0]+f.fb2.a[0],f.fb2.a[1]],-1],[dip,f.fb2.b,-1]];
  pins.forEach(([g,p,s],i)=>{const m=linkPin(g,p,s,'링크 핀');m.userData.linkOf=i<2?bar1:bar2;});
  if(f.key==='index'){label('4절 링크 1 (강판 1.2 mm)',bar1);label('4절 링크 2',bar2);label('MCP 풀리 r7.5',pul);}
  FG[f.key]={f,root,mcp,pip,dip,bar1,bar2,c1,c2,pins,pul,th:[0,0,0],ok:true};
});
// ---- thumb: CMC universal joint (axes A,B intersect at C) + metacarpal + MCP pulley + IP by four-bar ----
const TH={};
function dirAE(az,el){return V(Math.cos(el*D2R)*Math.cos(az*D2R),Math.sin(el*D2R),Math.cos(el*D2R)*Math.sin(az*D2R)).normalize();}
function thumbAxes(){const A=dirAE(THUMB.aA.az,THUMB.aA.el);const d0=dirAE(THUMB.d0.az,THUMB.d0.el);
  let B=new THREE.Vector3().crossVectors(A,d0);if(B.lengthSq()<1e-6)B=V(0,1,0);B.normalize().applyAxisAngle(A,THUMB.bAng*D2R);return {A,B,d0};}
(function(){
  const root=new THREE.Group();hand.add(root);root.userData.joint='엄지 CMC A';
  const stB=new THREE.Group();root.add(stB);stB.userData.joint='엄지 CMC B';
  const mc=new THREE.Group();stB.add(mc);mc.userData.joint=null; // mc is rigid with stB
  const mcpG=new THREE.Group();mc.add(mcpG);mcpG.userData.joint='엄지 기절';
  const ip=new THREE.Group();mcpG.add(ip);ip.userData.joint='엄지 말절';
  Object.assign(TH,{root,stB,mc,mcpG,ip,ok:true,th:[0,0]});
  TH.build=function(){ // (re)build thumb meshes after THUMB parameters change
    [root,stB,mc,mcpG,ip].forEach(g=>{for(let i=g.children.length-1;i>=0;i--){const c=g.children[i];if(c.isMesh){g.remove(c);const k=mechMeshes.indexOf(c);if(k>=0)mechMeshes.splice(k,1);const s=skinMeshes.indexOf(c);if(s>=0)skinMeshes.splice(s,1);}}});
    const t=THUMB;root.position.set(...t.C);const ax=thumbAxes();TH.ax=ax;
    const X=ax.d0.clone();let tt=V(0,-0.4,-1).normalize();tt.addScaledVector(X,-tt.dot(X)).normalize();
    const Y=tt.clone().negate(),Z=new THREE.Vector3().crossVectors(X,Y);
    mc.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,Y,Z).multiply(new THREE.Matrix4().makeRotationX(t.roll*D2R)));
    mcpG.position.set(t.Lmc,0,0);ip.position.set(t.L[0],0,0);
    // CMC: drum A on root (axis A), drum B on stB (axis B), cross block; drums offset along their axes so they do not overlap
    const qA=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),ax.A),qB=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),ax.B);
    const dA=cyl(R_CMC,3,M.metal,root,ax.A.clone().multiplyScalar(-10),'y',32,undefined,'엄지 드럼 A','part');dA.quaternion.copy(qA);
    const dB=cyl(R_CMC,3,M.metal,stB,ax.B.clone().multiplyScalar(-5),'y',32,undefined,'엄지 드럼 B','part');dB.quaternion.copy(qB);
    const cr=cyl(4.5,10,M.steel,root,V(0,0,0),'y',16,undefined,'CMC 십자축 A (가운데 Ø3 줄 구멍)','pin');cr.quaternion.copy(qA);
    const cr2=cyl(3.5,9,M.steel,stB,V(0,0,0),'y',16,undefined,'CMC 십자축 B','pin');cr2.quaternion.copy(qB);
    TH.drumA=dA;TH.drumB=dB;
    // metacarpal (rigid with stB): plates from 9 mm
    const hy=plateHy(t.rS[0]*0.8);[1,-1].forEach(s=>{box(t.Lmc-6.5,2*hy,0.75,M.alu,mc,V((9+t.Lmc+2.5)/2,0,s*3.675),'엄지 중수판','struct');});
    phalanx(mcpG,t.L[0],t.rS[1],false,true,'inner');phalanx(ip,t.L[1],t.rS[2],true,true,'outer');
    [mcpG,ip].forEach(g=>cyl(1.0,9,M.steel,g,V(0,0,0),'z',12,undefined,'엄지 관절 핀','pin'));
    const nail=mesh(new THREE.SphereGeometry(1,28,16,0,Math.PI*2,0,Math.PI/2),M.nail,ip,null,true);
    nail.position.set(t.L[1]*0.58,t.rS[2]*0.78-0.35,0);nail.scale.set(t.L[1]*0.34,1.0,t.rS[2]*0.6);
    TH.pul=part(cyl(RF_T,1.5,M.metal,mcpG,V(0,0,-0.95),'z',36,undefined,'엄지 MCP 풀리 r7','part'),0.002);
    TH.c=fbInit(t.L[0],t.fb.a,t.fb.b);
    leverMesh(mc,[t.Lmc,0],[t.Lmc+t.fb.a[0],t.fb.a[1]],LEVZ,'엄지 레버 a');leverMesh(ip,[0,0],t.fb.b,LEVZ,'엄지 레버 b');
    TH.bar=box(1,3,BARZ[1]-BARZ[0],M.steel,mc,null,'엄지 링크','struct');TH.bar.userData.ownBody='엄지 링크';
    TH.pins=[[mc,[t.Lmc+t.fb.a[0],t.fb.a[1]],1],[ip,t.fb.b,1]];TH.pins.forEach(([g,p,s])=>{const m=linkPin(g,p,s,'엄지 링크 핀');m.userData.linkOf=TH.bar;});
    label('엄지 CMC: 2축 (A 맞섬, B 굽힘·모음)',dA);
  };
  TH.build();regExplode(root,V(10,-12,30));
})();
// CMC bracket on the hand (holds axis A bearings)
const cmcBracket=box(6,6,9,M.pla,hand,null,'엄지 CMC 브래킷','struct');
function placeCmcBracket(){const A=TH.ax.A;const p=V(...THUMB.C).addScaledVector(A,-15.5);cmcBracket.position.copy(p);cmcBracket.quaternion.setFromUnitVectors(V(1,0,0),A);}
placeCmcBracket();
const cup=mesh(new THREE.CylinderGeometry(31,27,100,40,1,true),M.cup,hand,V(62,-62,0));cup.rotation.x=Math.PI/2;cup.castShadow=false;cup.visible=false;mechMeshes.splice(mechMeshes.indexOf(cup),1);
