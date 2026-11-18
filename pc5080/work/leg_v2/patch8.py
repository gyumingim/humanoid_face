p='C:/Users/a3162/Desktop/humanoid_face/reports/leg3d.html';s=open(p,encoding='utf-8').read()
R=[
("const st=box(60,66,6,M.alu,thighU,V(0,-82,48.5),","const st=box(60,66,6,M.alu,thighU,V(0,-82,50.5),"),
("  const sh=[V(o.lx,y0,38.5),V(o.lx,-205,38.5),V(lerp(o.lx,4,0.45),-245,lerp(38.5,lz,0.4)),V(lerp(o.lx,0,0.8),-290,lerp(38.5,lz,0.85)),V(0,-320,lz),V(0,-345,lz),V(0,-374,lz)];",
 "  // lane ribbon (spread along x) rotates 90° into the guide ribbon (spread along z): neighbour spacing never below the smaller of the two\n  const rib=(t,y)=>{const s2=t*t*(3-2*t),th=s2*Math.PI/2,m=lerp(o.lx-17.5,lz,s2);return V(17.5*(1-s2)+m*Math.cos(th),y,38.5*(1-s2)+m*Math.sin(th));};\n  const sh=[V(o.lx,y0,38.5),rib(0,-205),rib(0.3,-240),rib(0.6,-272),rib(0.85,-300),V(0,-322,lz),V(0,-345,lz),V(0,-374,lz)];"),
("ft=[V(0,-9,lz),V(0,-12,lz),V(1.3,-18.5,lz),V(5.3,-24.2,lerp(lz,zm,0.3)),V(11,-27.9,lerp(lz,zm,0.6)),V(18,-29.4,lerp(lz,zm,0.85)),",
 "ft=[V(0,-9,lz),V(0,-12,lz),V(0.5,-16,lz),V(2.2,-20.5,lerp(lz,zm,0.15)),V(5.5,-24.5,lerp(lz,zm,0.35)),V(11,-27.9,lerp(lz,zm,0.6)),V(18,-29.4,lerp(lz,zm,0.85)),"),
]
for a,b in R:
  n=s.count(a)
  assert n>=1,a[:70]
  s=s.replace(a,b)
open(p,'w',encoding='utf-8').write(s);print('ok')
