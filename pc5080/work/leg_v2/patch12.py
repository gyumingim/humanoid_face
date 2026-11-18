p='C:/Users/a3162/Desktop/humanoid_face/reports/leg3d.html';s=open(p,encoding='utf-8').read()
R=[
("mat:M.spreadC,yl:-51.7}","mat:M.spreadC,yl:-57.2}"),("mat:M.flexor,yl:-55.6}","mat:M.flexor,yl:-53.6}"),("mat:M.flexor,yl:-59.5}","mat:M.flexor,yl:-50}"),
("bx(-40,52,-48,-40,-18,22,M.alu,foot,'발 판 (발목뼈)',{grp:'foot0'});hole(foot,V(12,-44,0),V(11,5.5,10));","bx(-40,52,-46,-38,-18,22,M.alu,foot,'발 판 (발목뼈)',{grp:'foot0'});hole(foot,V(12,-42,0),V(11,5.5,10));"),
("const bot=FOOT_FLOOR+13*gy(X,38,33)*archT","const bot=FOOT_FLOOR+9*gy(X,38,33)*archT"),
]
for a,b in R:
  n=s.count(a)
  assert n>=1,a[:70]
  s=s.replace(a,b)
open(p,'w',encoding='utf-8').write(s);print('ok')
