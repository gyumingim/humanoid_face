p='C:/Users/a3162/Desktop/humanoid_face/reports/leg3d.html';s=open(p,encoding='utf-8').read()
R=[
("P:V(-36,-146,18)","P:V(-36,-153,18)"),
("bx(-8,-1,-158,-134,-2,24,M.alu,shank,'리니어 받침 바깥쪽');","bx(-8,-1,-165,-141,-2,24,M.alu,shank,'리니어 받침 바깥쪽');"),
("bx(-40,40,-64,20,68,74,M.alu,thighU,'대퇴 바깥판 (큰돌기) 80×6',{grp:'thU'});","bx(-30,30,-64,20,68,74,M.alu,thighU,'대퇴 바깥판 (큰돌기) 60×6',{grp:'thU'});"),
("const st=box(80,63,6,M.alu,thighU,V(0,-84,49),'대퇴 경사판 (넙다리 목) 80×6',{grp:'thU'});","const st=box(60,63,6,M.alu,thighU,V(0,-84,49),'대퇴 경사판 (넙다리 목) 60×6',{grp:'thU'});"),
("rows.push(['대퇴 바깥판·경사판 Al7075 80×6 (그림)',`${fmt(F,0)} N × 45 mm (경사판 바깥→안) + 축력`,F*45/(80*36/6)+F/480,'Al7075 150',150]);","rows.push(['대퇴 바깥판·경사판 Al7075 60×6 (그림)',`${fmt(F,0)} N × 45 mm (경사판 바깥→안) + 축력`,F*45/(60*36/6)+F/360,'Al7075 150',150]);"),
("const TIB=[V(14,-56,-16),V(12,-337,-14)];","const TIB=[V(14,-56,-16),V(13,-337,-11)];"),
("rod(V(17,-250,-17),TIB[1],12,M.alu,shank,'정강 관 아래 Al7075 Ø24×3',{rin:9});allow('정강 관 Al7075 Ø34×3','정강 관 아래 Al7075 Ø24×3');allow('정강 관 아래 Al7075 Ø24×3','발목 천장판');",
 "rod(V(17,-250,-17),TIB[1],11,M.alu,shank,'정강 관 아래 Al7075 Ø22×3.5',{rin:7.5});allow('정강 관 Al7075 Ø32×3','정강 관 아래 Al7075 Ø22×3.5');allow('정강 관 아래 Al7075 Ø22×3.5','발목 천장판');"),
("const tibia=rod(TIB[0],V(17,-250,-17),17,M.alu,shank,'정강 관 Al7075 Ø34×3',{rin:14});","const tibia=rod(TIB[0],V(17,-250,-17),16,M.alu,shank,'정강 관 Al7075 Ø32×3',{rin:13});"),
("'정강 관 Al7075 Ø34×3'","'정강 관 Al7075 Ø32×3'"),
("label('정강뼈 구조관 Al7075 Ø34×3',tibia);","label('정강뼈 구조관 Al7075 Ø32×3 → 아래 Ø22',tibia);"),
("const s=M/tubeW(34,28)+(Fsum+1.2*g)/tubeA(34,28);rows.push(['정강 관 Al7075 Ø34×3 (그림)'","const s=M/tubeW(32,26)+(Fsum+1.2*g)/tubeA(32,26);rows.push(['정강 관 Al7075 Ø32×3 (그림)'"),
("const s2=Fsum*e/tubeW(26,20)+(Fsum+1.2*g)/tubeA(26,20);rows.push(['정강 관 아래 Al7075 Ø26×3 (그림)'","const s2=Fsum*e/tubeW(22,15)+(Fsum+1.2*g)/tubeA(22,15);rows.push(['정강 관 아래 Al7075 Ø22×3.5 (그림)'"),
("bx(-13,13,-393,-368,-32,-26,M.alu,shank,'안쪽 복사 포크',{grp:'forkM'});","bx(-10,10,-393,-368,-30,-25,M.alu,shank,'안쪽 복사 포크',{grp:'forkM'});"),
("bx(-13,13,-393,-368,26,32,M.alu,shank,'바깥 복사 포크',{grp:'forkL'});","bx(-10,10,-393,-368,25,30,M.alu,shank,'바깥 복사 포크',{grp:'forkL'});"),
("cyl(5,15,M.steel,shank,V(0,-LS,25*s),'z',n);","cyl(5,13,M.steel,shank,V(0,-LS,24*s),'z',n);"),
("{y:160,a:43,b:34,xc:-11,zc:-2},{y:112,a:44,b:33,xc:-11,zc:-1},","{y:160,a:44,b:34,xc:-11,zc:-2},{y:112,a:45,b:34,xc:-11,zc:-1},"),
("{y:60,a:46,b:32,xc:-6,zc:0}","{y:60,a:50,b:34,xc:-8,zc:0}"),
("A:V(-47,-20,-17)}","A:V(-47,-20,-16)}"),("A:V(-47,-20,17)}","A:V(-47,-20,16)}"),
("l.rod=rod(V(0,0,0),V(0,1,0),4,M.steel,shank,nm('발목 로드 Ø8'),{dyn:true});","l.rod=rod(V(0,0,0),V(0,1,0),3,M.steel,shank,nm('발목 로드 Ø6'),{dyn:true});"),
("'발목 로드 Ø8'","'발목 로드 Ø6'"),
("const n='발목 볼 '+l.n;ell(5,M.steel,foot,l.A.clone(),n);","const n='발목 볼 '+l.n;ell(4.5,M.steel,foot,l.A.clone(),n);"),
("rows.push(['발목 로드 강 Ø8 인장',`${fmt(Fmax,0)} N`,Fmax/(Math.PI*16),'강 250',250]);","rows.push(['발목 로드 강 Ø6 인장 (그림)',`${fmt(Fmax,0)} N`,Fmax/(Math.PI*9),'강 400 (고장력, 가정)',400]);"),
("V(26,yl,lz),V(36,yl,lz),V(44,yl,lerp(lz,st.z,0.5)),V(56,yl,st.z),","V(26,yl,lz),V(34,yl,lerp(lz,st.z,0.15)),V(46,yl,lerp(lz,st.z,0.55)),V(58,yl,lerp(lz,st.z,0.9)),"),
("lz:-7.2,","lz:-7.6,"),("lz:-3.6,","lz:-3.8,"),("lz:3.6,","lz:3.8,"),("lz:7.2,","lz:7.6,"),
("V(lerp(o.lx,0,0.85),-290,lerp(38.5,lz,0.85))","V(lerp(o.lx,0,0.8),-290,lerp(38.5,lz,0.85))"),
("lk:[1.6,3.0]","lk:[1.6,2.6]"),
("const slider=box(4,3,44,M.steel,foot,V(84,-59.5,8)","const slider=box(4,3,44,M.steel,foot,V(84,-58.8,8)"),
]
for a,b in R:
  n=s.count(a)
  assert n>=1,a[:70]
  s=s.replace(a,b)
s=s.replace("lk:[1.0,2.2]","lk:[1.0,1.8]")
open(p,'w',encoding='utf-8').write(s);print('ok')
