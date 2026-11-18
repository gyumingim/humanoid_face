def ed(p,reps):
    s=open(p,encoding='utf8').read()
    for a,b in reps:
        assert a in s,(p,a[:70]); s=s.replace(a,b)
    open(p,'w',encoding='utf8').write(s)
ed('src/02_arm.js',[
("[1,-1].forEach(s=>cylBetween(V(106,-30,12*s-4),V(UA_LEN-40,-30,12*s-4),6,M.carbon,rotG,undefined,'위팔 카본관'+(s>0?'앞':'뒤'),'struct'));",
 "[1,-1].forEach(s=>cylBetween(V(106,-30,12*s),V(UA_LEN-38,-30,12*s),6,M.carbon,rotG,undefined,'위팔 카본관'+(s>0?'앞':'뒤'),'struct'));"),
("box(5,52,20,M.alu,rotG,V(UA_LEN-40,-6,-8),'위팔 가로판','struct');","box(5,46,26,M.alu,rotG,V(UA_LEN-37,-10,-5),'위팔 가로판','struct');"),
("const guideRise=box(4,4,40,M.pla,fore,V(-38,-19,0),'줄 가이드 롤러대 (손가락 6줄)','struct');","const guideRise=box(4,2,30,M.pla,fore,V(-47,-18,0),'줄 가이드 롤러대 (손가락 6줄)','struct');"),
("const WG={};[[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([sy,sz])=>{WG[sy+','+sz]=part(ringMesh(0.8,2.2,3,M.metal,fore,V(-12,10.7*sy,11.3*sz),'x','손목 줄 가이드'+sy+sz,'part'),0.001);});\n[1,-1].forEach(s=>{box(10,3,8,M.alu,fore,V(-5,s*10.7,0),'손목 포크'+(s>0?'+':'-'),'struct');});",
 "const WGY=6.1;const WG={};[[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([sy,sz])=>{WG[sy+','+sz]=part(ringMesh(0.8,2.2,3,M.metal,fore,V(-12,WGY*sy,11.3*sz),'x','손목 줄 가이드'+sy+sz,'part'),0.001);});\n[1,-1].forEach(s=>{box(10,3,8,M.alu,fore,V(-5,s*12,0),'손목 포크'+(s>0?'+':'-'),'struct');});\n[1,-1].forEach(s=>part(cyl(1.5,3,M.metal,fore,V(-19.5,-0.8-1.5,17*s),'z',12,undefined,'손목 줄 방향 롤러 '+(s>0?'P':'Q'),'part'),0.001));"),
("const FRAME={hy:7.2,hz:9.5,iy:4.2,iz:6.5,t:7};","const FRAME={hy:8.5,hz:9.5,iy:5.0,iz:6.5,t:4};"),
])
ed('src/03_hand.js',[
("const WHEEL={rc:10.7,z:11.3};[1,-1].forEach(s=>part(ringMesh(9.0,10.1,2.2,M.alu,hand,V(0,0,WHEEL.z*s),'z','손목 줄 바퀴'+(s>0?'(엄지쪽)':'(새끼쪽)'),'struct'),0));",
 "const WHEEL={rc:6.1,z:11.3};[1,-1].forEach(s=>part(ringMesh(2.05,5.5,2.2,M.alu,hand,V(0,0,WHEEL.z*s),'z','손목 줄 바퀴 = 굽힘 핀 보스'+(s>0?'(엄지쪽)':'(새끼쪽)'),'struct'),0));"),
("const palmStop=box(4,16,33,M.pla,hand,V(41,0,-4),'손바닥 줄 가이드판','struct');","const palmStop=box(4,10,33,M.pla,hand,V(41,0,-3),'손바닥 줄 가이드판','struct');"),
("[1,-1].forEach(s=>box(21,3,4,M.pla,hand,V(30,6.5*s,-20),'가이드판 기둥'+s,'struct'));\n",""),
("[1,-1].forEach(s=>box(4,3,38,M.pla,hand,V(17,7*s,0),'손목뼈 다리'+(s>0?'(손등)':'(손바닥)'),'struct'));","[1,-1].forEach(s=>box(4,3,30,M.pla,hand,V(17,7*s,-1),'손목뼈 다리'+(s>0?'(손등)':'(손바닥)'),'struct'));"),
])
ed('src/06_cables.js',[
("[W2(fore,sv.xs+6,sv.ys,lerp(sv.zc+fc.side*R_SP,fc.lane,0.25)),'free']].concat(sv.xs+6<-60?[[W2(fore,-58,-16.5,fc.lane),'free']]:[],[[W2(fore,-38,-16.5,fc.lane),'roller'],",
 "[W2(fore,sv.xs+6,sv.ys,lerp(sv.zc+fc.side*R_SP,fc.lane,0.25)),'free']].concat(sv.xs+6<-64?[[W2(fore,-62,-16.5,fc.lane),'free']]:[],[[W2(fore,-47,-16.5,fc.lane*0.9),'roller'],"),
(" {k:'index',sv:'index',side:-1,lane:16,c:2},{k:'middle',sv:'middle',side:1,lane:5.5,c:1},{k:'ringlittle',sv:'ringlittle',side:1,lane:-16,c:0},\n {k:'tflex',sv:'tflex',side:-1,lane:11,c:5},{k:'tB',sv:'tB',side:-1,lane:-3,c:4},{k:'tA',sv:'tA',side:1,lane:-11,c:3}];",
 " {k:'index',sv:'index',side:-1,lane:13.5,c:2},{k:'middle',sv:'middle',side:1,lane:5.5,c:1},{k:'ringlittle',sv:'ringlittle',side:1,lane:-13.5,c:0},\n {k:'tflex',sv:'tflex',side:-1,lane:9.5,c:5},{k:'tB',sv:'tB',side:-1,lane:-3,c:4},{k:'tA',sv:'tA',side:1,lane:-9.5,c:3}];"),
("  const G=W2(fore,-12,10.7*c.sy,11.3*c.sz);const w=drumWrap(","  const G=W2(fore,-12,WGY*c.sy,11.3*c.sz);const w=drumWrap("),
("  const z=WS[c.w].z;const G=W2(fore,-12,10.7*c.sy,11.3*c.sz);\n  if(c.r==='A'){const Ca=W2(fore,xc+4,0.8,z);return {pts:[Ca,G],len:Ca.distanceTo(G),Ca};}",
 "  const z=WS[c.w].z;const G=W2(fore,-12,WGY*c.sy,11.3*c.sz);\n  if(c.r==='A'){const Ca=W2(fore,xc+4,-0.8,z),Rd=W2(fore,-19.5,-0.8,z);return {pts:[Ca,Rd,G],len:Ca.distanceTo(Rd)+Rd.distanceTo(G),Ca};}"),
("    const wA=wristSide(cA),wB=wristSide(cB);const need=st.LA-wA.len;const G=fore.worldToLocal(wA.G.clone());const z=WS[k].z;\n    const dy=G.y-0.8,dz=G.z-z;const dx=Math.sqrt(Math.max(need*need-dy*dy-dz*dz,0));st.xc=G.x-4-dx;",
 "    const wA=wristSide(cA),wB=wristSide(cB);const z=WS[k].z;const Rd=W2(fore,-19.5,-0.8,z);const need=st.LA-wA.len-Rd.distanceTo(wA.G);st.xc=-19.5-4-need;"),
])
ed('src/07_check.js',[
("if(w>0){fails++;failN[o.name]=Math.max(failN[o.name]||-99,w);}});\n  return {fails,tot,worst,failN,torsoN};}",
 "if(w>0){fails++;failN[o.name]=Math.max(failN[o.name]||-99,w);}if(w>mgOf(o,isF)){outside++;outN[o.name]=w-mgOf(o,isF);}});\n  return {fails,tot,worst,failN,torsoN,outside,outN};}\nfunction mgOf(o,isF){return isF?2:(o.body==='아래팔'||/캐리지/.test(o.body))?5:3;}"),
("const worst={};let fails=0,tot=0;const failN={},torsoN={};","const worst={};let fails=0,tot=0,outside=0;const failN={},torsoN={},outN={};"),
])
