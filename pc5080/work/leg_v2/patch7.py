p='C:/Users/a3162/Desktop/humanoid_face/reports/leg3d.html';s=open(p,encoding='utf-8').read()
R=[
("'대퇴 바깥판 (큰돌기) 80×6'","'대퇴 바깥판 (큰돌기) 60×6'"),
("'대퇴 경사판 (넙다리 목) 80×6'","'대퇴 경사판 (넙다리 목) 60×6'"),
("bx(-30,30,-64,20,68,74,M.alu,thighU,'대퇴 바깥판 (큰돌기) 60×6',{grp:'thU'});","bx(-30,30,-58,20,68,74,M.alu,thighU,'대퇴 바깥판 (큰돌기) 60×6',{grp:'thU'});"),
("const st=box(60,63,6,M.alu,thighU,V(0,-84,49),'대퇴 경사판 (넙다리 목) 60×6',{grp:'thU'});st.rotation.x=Math.atan2(0.715,0.699);",
 "const st=box(60,66,6,M.alu,thighU,V(0,-82,48.5),'대퇴 경사판 (넙다리 목) 60×6',{grp:'thU'});st.rotation.x=Math.atan2(0.684,0.729);"),
("bx(s>0?28:-35,s>0?35:-28,-45,6,-10,10,M.alu,foot,f,{grp:'foot0'});","bx(s>0?28:-35,s>0?35:-28,-45,6,-7,7,M.alu,foot,f,{grp:'foot0'});"),
("else{const zs=o.k==='he'?-13:14;ft=[V(0,-9,lz),V(0,-12,lz),V(1.3,-18.5,lerp(lz,zs,0.1)),V(5.3,-24.2,lerp(lz,zs,0.35)),V(11,-27.9,lerp(lz,zs,0.7)),V(18,-29.4,zs),V(28,-29.6,zs),",
 "else{const zs=o.k==='he'?-13:14,zm=Math.sign(zs)*9.6;ft=[V(0,-9,lz),V(0,-12,lz),V(1.3,-18.5,lz),V(5.3,-24.2,lerp(lz,zm,0.3)),V(11,-27.9,lerp(lz,zm,0.6)),V(18,-29.4,lerp(lz,zm,0.85)),V(27,-29.6,zm),V(36,-29.5,lerp(zm,zs,0.6)),"),
("const d=A[a].distanceTo(B[b]);if(d<R.shGap){R.shGap=d;R.shGapAt=ks[i]+'/'+ks[j];}","const d=A[a].distanceTo(B[b]);if(d<R.shGap){R.shGap=d;R.shGapAt=ks[i]+'/'+ks[j]+'@'+A[a].toArray().map(v=>v.toFixed(0)).join(',');}"),
]
for a,b in R:
  n=s.count(a)
  assert n>=1,a[:70]
  s=s.replace(a,b)
open(p,'w',encoding='utf-8').write(s);print('ok')
