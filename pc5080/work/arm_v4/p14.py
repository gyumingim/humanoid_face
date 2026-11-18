def ed(p,reps):
    s=open(p,encoding='utf8').read()
    for a,b in reps:
        assert a in s,(p,a[:70]); s=s.replace(a,b)
    open(p,'w',encoding='utf8').write(s)
ed('src/02_arm.js',[
("box(5,46,26,M.alu,rotG,V(UA_LEN-37,-10,-5),'위팔 가로판','struct');","box(5,42,26,M.alu,rotG,V(UA_LEN-37,-8,-5),'위팔 가로판','struct');"),
("xc330('tflex','엄지 MCP·IP',-98,0,10.5);xc330('tA','엄지 CMC A',-98,0,-10.5);","xc330('tA','엄지 CMC A',-98,0,10.5);xc330('tflex','엄지 MCP·IP',-98,0,-10.5);"),
])
ed('src/03_hand.js',[
("const cmcBracket=box(6,7,10,M.pla,hand,null,'엄지 CMC 브래킷','struct');\nfunction placeCmcBracket(){const A=TH.ax.A;const p=V(...THUMB.C).addScaledVector(A,-13);",
 "const cmcBracket=box(6,6,9,M.pla,hand,null,'엄지 CMC 브래킷','struct');\nfunction placeCmcBracket(){const A=TH.ax.A;const p=V(...THUMB.C).addScaledVector(A,-15.5);"),
("const palmStop=box(4,10,32,M.pla,hand,V(41,0,-3.5),'손바닥 줄 가이드판','struct');","const palmStop=box(4,8,32,M.pla,hand,V(41,0,-3.5),'손바닥 줄 가이드판','struct');"),
])
ed('src/06_cables.js',[
(" {k:'tflex',sv:'tflex',side:-1,lane:9.5,c:5},{k:'tB',sv:'tB',side:-1,lane:-3,c:4},{k:'tA',sv:'tA',side:1,lane:-9.5,c:3}];",
 " {k:'tA',sv:'tA',side:-1,lane:9.5,c:5},{k:'tB',sv:'tB',side:-1,lane:-3,c:4},{k:'tflex',sv:'tflex',side:1,lane:-9.5,c:3}];"),
("const PALMZ={index:12.3,middle:4.1,ring:-4.1,little:-12.3};","const PALMZ={index:12.3,middle:4.1,ring:-4.1,little:-11.3};"),
("  if(key==='tflex'){const C=W2(hand,...THUMB.C);const pre=[[W2(hand,24,-6,9),'eye'],[C,'eye'],","  if(key==='tflex'){const C=W2(hand,...THUMB.C);const pre=[[W2(hand,22,-7.5,-1),'eye'],[W2(hand,30,-8.5,10),'eye'],[C,'eye'],"),
("  const pre=[[W2(hand,22,-6,isA?6:3),'eye']];","  const pre=[isA?[W2(hand,22,-3,8),'eye']:[W2(hand,24,-5.5,3),'eye']];"),
])
