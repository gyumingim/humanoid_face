p=r'C:\Users\a3162\Desktop\humanoid_face\reports\leg3d.html';s=open(p,encoding='utf-8').read()
rep=[
# conform the lower leg loft to the foot body (removes the sock-line crease at the ankle)
("""function buildSkins(){
  const LL=addSkin(legLoftGeo(),world,legW,'leg');""",
"""function conformLoft(g){ // pull loft rings below y=108 onto the foot body surface (rest pose), so the two shells meet smoothly
  const fg=footGeo();const fp=fg.attributes.position.array,fn=fg.attributes.normal.array;const C=12,grid=new Map();
  for(let i=0;i<fp.length;i+=3){const k=Math.floor(fp[i]/C)+','+Math.floor((fp[i+1]+75)/C)+','+Math.floor(fp[i+2]/C);let a=grid.get(k);if(!a){a=[];grid.set(k,a);}a.push(i);}
  const inside=(x,y,z)=>{const yl=y-75;let best=1e9,bi=-1;const cx=Math.floor(x/C),cy=Math.floor((yl+75)/C),cz=Math.floor(z/C);
    for(let dx=-2;dx<=2;dx++)for(let dy=-2;dy<=2;dy++)for(let dz=-2;dz<=2;dz++){const a=grid.get((cx+dx)+','+(cy+dy)+','+(cz+dz));if(!a)continue;
      for(const i of a){const d=sq(fp[i]-x)+sq(fp[i+1]-yl)+sq(fp[i+2]-z);if(d<best){best=d;bi=i;}}}
    if(bi<0)return false;return (x-fp[bi])*fn[bi]+(yl-fp[bi+1])*fn[bi+1]+(z-fp[bi+2])*fn[bi+2]<0;};
  const pa=g.attributes.position.array;const ys=g.userData.ys,nr=g.userData.nr;
  ys.forEach((y,ri)=>{if(y>110)return;const t=sstep(110,66,y);const e=legEnv(y);if(!inside(e.xc,y,e.zc))return;
    for(let j=0;j<nr;j++){const k=(ri*nr+j)*3;const dx=pa[k]-e.xc,dz=pa[k+2]-e.zc;const r0=Math.hypot(dx,dz);if(r0<1e-6)continue;const ux=dx/r0,uz=dz/r0;
      let rf=0;for(let r=0;r<130;r+=0.75){if(inside(e.xc+ux*r,y,e.zc+uz*r))rf=r;else if(r>rf+3)break;}
      if(rf<=0)continue;const rn=lerp(r0,rf-1.2,t);pa[k]=e.xc+ux*rn;pa[k+2]=e.zc+uz*rn;}});
  g.computeVertexNormals();return g;}
function buildSkins(){
  const LL=addSkin(conformLoft(legLoftGeo()),world,legW,'leg');"""),
("nail:new THREE.MeshPhysicalMaterial({color:0xd59a8a,roughness:0.3,clearcoat:0.5,envMapIntensity:0.3}),","nail:new THREE.MeshPhysicalMaterial({color:0xc48878,roughness:0.35,clearcoat:0.4,envMapIntensity:0.25}),"),
("    const r=o.sv===0?9:o.sv===1?4.5:10;","    const r=o.sv===0?TOES[0].pr:o.sv===1?TOES[1].pr:10;"),
("const LIN_SPEC={body:120,r:16,rod:4,Fc:600,Fp:1600,v:0.25,stroke:[-45,45],name:'BLDC Ø36 + 볼스크루 Ø10 리드 3 (가정)'};",
 "const LIN_SPEC={body:120,r:16,rod:4,Fc:1000,Fp:2500,v:0.2,stroke:[-45,45],name:'BLDC Ø32 프레임리스 + 유성 롤러스크루 Ø10 리드 2 (가정)'};"),
]
for a,b in rep:
    assert a in s, a[:80]
    s=s.replace(a,b)
# ankle capacity at the push-off pose (-10°, 0) rather than the global minimum arm
a="""    if(j.k==='ankle'){cap=[+(LIN_SPEC.Fc*2*ANK_RANGE.pmin/1000).toFixed(0),+(LIN_SPEC.Fp*2*ANK_RANGE.pmin/1000).toFixed(0)];wmax=+(LIN_SPEC.v*1000/ANK_RANGE.pmax).toFixed(1);}
    if(j.k==='inv'){cap=[+(LIN_SPEC.Fc*2*ANK_RANGE.imin/1000).toFixed(0),+(LIN_SPEC.Fp*2*ANK_RANGE.imin/1000).toFixed(0)];wmax=+(LIN_SPEC.v*1000/ANK_RANGE.imin).toFixed(1);}"""
b="""    if(j.k==='ankle'||j.k==='inv'){const ap=linArms(-10,0);const arm=j.k==='ankle'?(Math.abs(ap[0].p)+Math.abs(ap[1].p))/2:(Math.abs(ap[0].i)+Math.abs(ap[1].i))/2;
      cap=[+(LIN_SPEC.Fc*2*arm/1000).toFixed(0),+(LIN_SPEC.Fp*2*arm/1000).toFixed(0)];wmax=+(LIN_SPEC.v*1000/arm).toFixed(1);}"""
assert a in s; s=s.replace(a,b)
s=s.replace("구동기 연속/피크는 가정값 (사이클로이드 백래시·강성·발열 미검증).","구동기 연속/피크는 가정값 (사이클로이드 백래시·강성·발열 미검증). 발목 두 줄은 밀기 자세(−10°)의 모멘트 팔로 계산 — 전 범위 최소 팔은 아래 발목 표.")
open(p,'w',encoding='utf-8').write(s)
print('ok')
