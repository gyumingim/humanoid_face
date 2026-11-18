p='C:/Users/a3162/Desktop/humanoid_face/reports/leg3d.html';s=open(p,encoding='utf-8').read()
R=[
("bx(-52,-30,-56,-42,-16,16,M.alu,foot,'발꿈치뼈 블록',{grp:'foot0'});","bx(-50,-30,-54,-42,-14,14,M.alu,foot,'발꿈치뼈 블록',{grp:'foot0'});"),
("bx(-53,-39,-42,-25,-20,20,M.alu,foot,'발꿈치 레버',{grp:'foot0'});","bx(-51,-39,-42,-25,-18,18,M.alu,foot,'발꿈치 레버',{grp:'foot0'});"),
("he:sc(80,-34,-24),","he:V(73,-30,-19),"),
]
for a,b in R:
  n=s.count(a)
  assert n>=1,a[:70]
  s=s.replace(a,b)
open(p,'w',encoding='utf-8').write(s);print('ok')
