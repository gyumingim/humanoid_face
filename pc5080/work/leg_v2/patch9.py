p='C:/Users/a3162/Desktop/humanoid_face/reports/leg3d.html';s=open(p,encoding='utf-8').read()
R=[
("const st=box(60,66,6,M.alu,thighU,V(0,-82,50.5),'대퇴 경사판 (넙다리 목) 60×6'","const st=box(50,66,6,M.alu,thighU,V(0,-82,51.5),'대퇴 경사판 (넙다리 목) 50×6'"),
("'대퇴 경사판 (넙다리 목) 60×6'","'대퇴 경사판 (넙다리 목) 50×6'"),
("rows.push(['대퇴 바깥판·경사판 Al7075 60×6 (그림)',`${fmt(F,0)} N × 45 mm (경사판 바깥→안) + 축력`,F*45/(60*36/6)+F/360,'Al7075 150',150]);",
 "rows.push(['대퇴 경사판 Al7075 50×6 (그림)',`${fmt(F,0)} N × 45 mm (경사판 바깥→안) + 축력`,F*45/(50*36/6)+F/300,'Al7075 150',150]);"),
("const PUL=[{sv:0,x:17.5,r:11},","const PUL=[{sv:0,x:17.5,r:12},"),
("{k:'he',n:'엄지발가락 폄',sv:0,lx:6.5,","{k:'he',n:'엄지발가락 폄',sv:0,lx:5.5,"),
("{k:'hf',n:'엄지발가락 굽힘',sv:0,lx:28.5,","{k:'hf',n:'엄지발가락 굽힘',sv:0,lx:29.5,"),
]
for a,b in R:
  n=s.count(a)
  assert n>=1,a[:70]
  s=s.replace(a,b)
open(p,'w',encoding='utf-8').write(s);print('ok')
