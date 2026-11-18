p='C:/Users/a3162/Desktop/humanoid_face/reports/leg3d.html';s=open(p,encoding='utf-8').read()
R=[
("bx(-56,38,-35,35,6,16,M.alu,rollG,'벌림 캐리지 팔',{grp:'carr'});","bx(-56,38,-35,35,2,12,M.alu,rollG,'벌림 캐리지 팔',{grp:'carr'});"),
("bx(-64,-56,-45,45,-48,16,M.alu,rollG,'벌림 캐리지 뒤판',{grp:'carr'});","bx(-64,-56,-45,45,-48,12,M.alu,rollG,'벌림 캐리지 뒤판',{grp:'carr'});"),
("const pitchAct=cyl(60,56,M.rs,rollG,V(0,0,46),'z'","const pitchAct=cyl(60,56,M.rs,rollG,V(0,0,42),'z'"),
("cyl(45,4,M.alu2,thighU,V(0,0,76),'z','굽힘 출력판');","cyl(45,4,M.alu2,thighU,V(0,0,72),'z','굽힘 출력판');"),
("bx(-40,40,-114,20,78,88,M.alu,thighU,'대퇴 바깥판 (큰돌기)',{grp:'thU'});allow('굽힘 출력판','대퇴 바깥판 (큰돌기)');\nbx(-40,40,-114,-102,-40,78,M.alu,thighU,'대퇴 아래판',{grp:'thU'});",
 "bx(-40,40,-40,20,74,82,M.alu,thighU,'대퇴 바깥판 (큰돌기) 80×8',{grp:'thU'});allow('굽힘 출력판','대퇴 바깥판 (큰돌기) 80×8');\n{const st=box(80,80,8,M.alu,thighU,V(0,-72,54),'대퇴 경사판 (넙다리 목) 80×8',{grp:'thU'});st.rotation.x=Math.atan2(0.6,0.8);}\nbx(-40,40,-114,-102,-40,40,M.alu,thighU,'대퇴 아래판',{grp:'thU'});"),
("bx(-24,30,-345,-337,-37,37,M.alu,shank,'발목 천장판');","bx(-24,30,-345,-337,-29,29,M.alu,shank,'발목 천장판');"),
("bx(-14,14,-395,-345,-38,-30,M.alu,shank,'안쪽 복사 포크');bx(-14,14,-395,-345,30,38,M.alu,shank,'바깥 복사 포크');",
 "bx(-14,14,-395,-368,-35,-28,M.alu,shank,'안쪽 복사 포크',{grp:'forkM'});bx(-14,14,-372,-345,-29,-22,M.alu,shank,'안쪽 포크 위',{grp:'forkM'});\nbx(-14,14,-395,-368,28,35,M.alu,shank,'바깥 복사 포크',{grp:'forkL'});bx(-14,14,-372,-345,22,29,M.alu,shank,'바깥 포크 위',{grp:'forkL'});allow('안쪽 포크 위','발목 천장판');allow('바깥 포크 위','발목 천장판');"),
("cyl(5,18,M.steel,shank,V(0,-LS,29*s),'z',n);","cyl(5,17,M.steel,shank,V(0,-LS,26.5*s),'z',n);"),
("const tibia=rod(TIB[0],TIB[1],17,M.alu,shank,'정강 관 Al7075 Ø34×3',{rin:14});",
 "const tibia=rod(TIB[0],V(17,-250,-17),17,M.alu,shank,'정강 관 Al7075 Ø34×3',{rin:14});\nrod(V(17,-250,-17),TIB[1],13,M.alu,shank,'정강 관 아래 Al7075 Ø26×3',{rin:10});allow('정강 관 Al7075 Ø34×3','정강 관 아래 Al7075 Ø26×3');allow('정강 관 아래 Al7075 Ø26×3','발목 천장판');"),
("const TIB=[V(14,-56,-16),V(16,-337,-22)];","const TIB=[V(14,-56,-16),V(14,-337,-12)];"),
("{y:415,a:54,b:51,xc:0,zc:-1},{y:370,a:61,b:56,xc:-12,zc:0},{y:320,a:61,b:55,xc:-13,zc:1},{y:270,a:56,b:51,xc:-12,zc:0},\n {y:215,a:48,b:43,xc:-9,zc:-1},{y:160,a:41,b:33,xc:-6,zc:-2},{y:112,a:41,b:32,xc:-6,zc:-1},{y:85,a:44,b:35,xc:-4,zc:0},\n {y:60,a:40,b:32,xc:-2,zc:0}",
 "{y:415,a:56,b:52,xc:-6,zc:-1},{y:370,a:61,b:56,xc:-12,zc:0},{y:320,a:61,b:56,xc:-13,zc:1},{y:270,a:58,b:54,xc:-12,zc:0},\n {y:215,a:50,b:45,xc:-10,zc:-1},{y:160,a:43,b:34,xc:-11,zc:-2},{y:112,a:44,b:33,xc:-11,zc:-1},{y:85,a:46,b:36,xc:-7,zc:0},\n {y:60,a:41,b:32,xc:-3,zc:0}"),
("P:V(-36,-72,-19),A:V(-50,-20,-21)},{n:'바깥쪽',k:'l',P:V(-34,-152,18),A:V(-50,-20,21)}","P:V(-36,-80,-19),A:V(-47,-20,-17)},{n:'바깥쪽',k:'l',P:V(-36,-152,18),A:V(-47,-20,17)}"),
("bx(-7,-1,-84,-60,-28,-8,M.alu,shank,'리니어 받침 안쪽');","bx(-8,-2,-92,-68,-28,-8,M.alu,shank,'리니어 받침 안쪽');"),
("bx(-7,-1,-164,-140,-2,24,M.alu,shank,'리니어 받침 바깥쪽');","bx(-8,-1,-164,-140,-2,24,M.alu,shank,'리니어 받침 바깥쪽');"),
("const LIN_SPEC={nm:2,body:72,r:29,","const LIN_SPEC={nm:2,body:66,r:28,"),
("bx(-58,-42,-42,-25,-26,26,M.alu,foot,'발꿈치 레버',{grp:'foot0'});","bx(-55,-39,-42,-25,-22,22,M.alu,foot,'발꿈치 레버',{grp:'foot0'});"),
("bx(-60,-34,-58,-42,-17,17,M.alu,foot,'발꿈치뼈 블록',{grp:'foot0'});","bx(-52,-30,-56,-42,-16,16,M.alu,foot,'발꿈치뼈 블록',{grp:'foot0'});"),
("const footFront=z=>137-0.46*(clamp(z,-42,48)+28),HEELX=-60;","const footFront=z=>137-0.46*(clamp(z,-42,48)+28),HEELX=-63;"),
("SERVOS.forEach(s=>{s.b=bx(0,35,s.yc-22.5,s.yc+22.5,7.5,32.5,M.servo,shank,'서보 '+s.n,{mass:ACT.STS.mass,cat:'STS'});",
 "SERVOS.forEach(s=>{const sm=s.key==='spr';s.b=sm?bx(8,31,s.yc-12.5,s.yc+12.5,14,26,M.servo,shank,'서보 '+s.n,{mass:0.013,cat:'SCS'}):bx(0,35,s.yc-22.5,s.yc+22.5,7.5,32.5,M.servo,shank,'서보 '+s.n,{mass:ACT.STS.mass,cat:'STS'});"),
("const SERVOS=[{key:'hal',n:'엄지발가락',yc:-82},{key:'les',n:'발가락2–5',yc:-130},{key:'spr',n:'벌림',yc:-178}];","const SERVOS=[{key:'hal',n:'엄지발가락',yc:-82},{key:'les',n:'발가락2–5',yc:-130},{key:'spr',n:'벌림',yc:-168}];"),
("allow('서보 엄지발가락','서보 발가락2–5');allow('서보 발가락2–5','서보 벌림');","allow('서보 엄지발가락','서보 발가락2–5');"),
("const PUL=[{sv:0,x:17.5,r:10},{sv:1,x:17.5,r:6.5},{sv:2,x:11,r:6.5}];","const PUL=[{sv:0,x:17.5,r:10},{sv:1,x:17.5,r:6.5},{sv:2,x:12.5,r:5}];"),
("  s.p=cyl(q.r,3,M.metal,shank,V(q.x,s.yc-6,34.5),'z','서보 풀리 '+s.n);","  s.p=cyl(q.r,3,M.metal,shank,V(q.x,s.yc-6,s.key==='spr'?27.5:34.5),'z','서보 풀리 '+s.n);"),
("if(d<2){R.outside++;R.outN[p.name]=Math.min(R.outN[p.name]??99,+d.toFixed(1));}","if(d<2){R.outside++;if(d<(R.outN[p.name]??99)){R.outN[p.name]=+d.toFixed(1);(R.outP=R.outP||{})[p.name]=_v1.toArray().map(v=>+v.toFixed(0));}}"),
("chk:{rigid:","outP:c.outP,chk:{rigid:"),
]
for a,b in R:
  assert s.count(a)==1,a[:70]
  s=s.replace(a,b)
open(p,'w',encoding='utf-8').write(s);print('ok')
