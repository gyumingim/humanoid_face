p='C:/Users/a3162/Desktop/humanoid_face/reports/leg3d.html';s=open(p,encoding='utf-8').read()
R=[
("const d=e2.clone().sub(e1);const t=clamp(q.clone().sub(e1).dot(d)/d.lengthSq(),0,1);res[o.k].gap=Math.min(res[o.k].gap,q.distanceTo(e1.clone().addScaledVector(d,t))-p.r-1.6);}));",
 "const d=e2.clone().sub(e1);const L=d.length();const tt=q.clone().sub(e1).dot(d)/(L*L);const rad=q.distanceTo(e1.clone().addScaledVector(d,tt));const ax=tt<0?-tt*L:tt>1?(tt-1)*L:0;\n        const dist=ax===0?rad-p.r:rad<=p.r?ax:Math.hypot(rad-p.r,ax);res[o.k].gap=Math.min(res[o.k].gap,dist-1.6);}));"),
("zC:43,zR:41};","zC:42,zR:39};"),
("const crank=bx(-10,KL.a+9,-11,11,28.5,36.5,M.alu,crankG,'무릎 크랭크 Al7075 22×8',{dyn:true});allow('무릎 크랭크 Al7075 22×8','무릎 구동기 RS04');",
 "const crank=bx(-10,KL.a+9,-11,11,28.5,35.5,M.alu,crankG,'무릎 크랭크 Al7075 22×7',{dyn:true});allow('무릎 크랭크 Al7075 22×7','무릎 구동기 RS04');"),
("allow('크랭크 핀','무릎 크랭크 Al7075 22×8');","allow('크랭크 핀','무릎 크랭크 Al7075 22×7');"),
("rows.push(['무릎 크랭크 Al7075 22×8 (그림) 뿌리 굽힘',`모터 ${fmt(Tm,0)} N·m`,Tm*1000/(8*22*22/6),","rows.push(['무릎 크랭크 Al7075 22×7 (그림) 뿌리 굽힘',`모터 ${fmt(Tm,0)} N·m`,Tm*1000/(7*22*22/6),"),
("cyl(5,20,M.steel,shank,V(R_S.x,R_S.y,KL.zR-2),'z','로커 핀');","cyl(5,18,M.steel,shank,V(R_S.x,R_S.y,38),'z','로커 핀');"),
("const tibia=rod(TIB[0],V(17,-250,-17),16,M.alu,shank,'정강 관 Al7075 Ø32×3',{rin:13});","const tibia=rod(TIB[0],V(17,-250,-17),15,M.alu,shank,'정강 관 Al7075 Ø30×3',{rin:12});"),
("'정강 관 Al7075 Ø32×3'","'정강 관 Al7075 Ø30×3'"),
("const s=M/tubeW(32,26)+(Fsum+1.2*g)/tubeA(32,26);rows.push(['정강 관 Al7075 Ø32×3 (그림)'","const s=M/tubeW(30,24)+(Fsum+1.2*g)/tubeA(30,24);rows.push(['정강 관 Al7075 Ø30×3 (그림)'"),
("label('정강뼈 구조관 Al7075 Ø32×3 → 아래 Ø22',tibia);","label('정강뼈 구조관 Al7075 Ø30×3 → 아래 Ø22',tibia);"),
("he:V(73,-30,-19),","he:V(72,-30,-18),"),
# audit timing split
("  Object.entries(nRand).forEach(([rk,N])=>{","  res.msFull=performance.now()-t0;\n  Object.entries(nRand).forEach(([rk,N])=>{"),
]
for a,b in R:
  n=s.count(a)
  assert n>=1,a[:70]
  s=s.replace(a,b)
s=s.replace("aud:AUD?{poses:AUD.poses.filter(p=>p.bad),rand:AUD.rand,ms:AUD.ms}:null","aud:AUD?{poses:AUD.poses.filter(p=>p.bad),rand:AUD.rand,ms:AUD.ms,msFull:AUD.msFull}:null")
open(p,'w',encoding='utf-8').write(s);print('ok')
