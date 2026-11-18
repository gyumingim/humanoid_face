p='C:/Users/a3162/Desktop/humanoid_face/reports/leg3d.html';s=open(p,encoding='utf-8').read()
R=[
("const sh=[V(o.lx,y0,38.5),rib(0,-205),rib(0.3,-240),rib(0.6,-272),rib(0.85,-300),V(0,-322,lz),V(0,-345,lz),V(0,-374,lz)];",
 "const sh=[V(o.lx,y0,38.5),rib(0,-184),rib(0.3,-212),rib(0.6,-245),rib(0.85,-282),V(0,-315,lz),V(0,-345,lz),V(0,-374,lz)];"),
("V(0.5,-16,lz),V(2.2,-20.5,lerp(lz,zm,0.15)),V(5.5,-24.5,lerp(lz,zm,0.35)),V(11,-27.9,lerp(lz,zm,0.6)),",
 "V(0.5,-16,lz),V(2.2,-20.5,lz),V(5.5,-24.5,lerp(lz,zm,0.2)),V(11,-27.9,lerp(lz,zm,0.55)),"),
]
for a,b in R:
  n=s.count(a)
  assert n>=1,a[:70]
  s=s.replace(a,b)
open(p,'w',encoding='utf-8').write(s);print('ok')
