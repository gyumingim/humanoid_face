def ed(p,reps):
    s=open(p,encoding='utf8').read()
    for a,b in reps:
        assert a in s,(p,a[:70]); s=s.replace(a,b)
    open(p,'w',encoding='utf8').write(s)
ed('src/02_arm.js',[("const RF=7.5, RF_T=7.5, R_CMC=7;","const RF=7.5, RF_T=7, R_CMC=7;\nconst RPUL=k=>k==='little'?6.5:RF; // MCP pulley radius per finger (little finger is thinner)")])
ed('src/03_hand.js',[("const pul=part(cyl(RF,1.5,M.metal,mcp,V(0,0,-0.95),'z',36,undefined,'MCP 풀리 r7.5','part'),0.002);","const pul=part(cyl(RPUL(f.key),1.5,M.metal,mcp,V(0,0,-0.95),'z',36,undefined,'MCP 풀리 r'+RPUL(f.key),'part'),0.002);")])
s=open('src/03_hand.js',encoding='utf8').read();s=s.replace("'엄지 MCP 풀리 r7.5'","'엄지 MCP 풀리 r7'");open('src/03_hand.js','w',encoding='utf8').write(s)
ed('src/06_cables.js',[
("V(0,0,-0.95),V(0,0,1),RF+0.3,DSIGN[key+(s<0?'_f':'_r')]","V(0,0,-0.95),V(0,0,1),RPUL(key)+0.3,DSIGN[key+(s<0?'_f':'_r')]"),
("const disp=F.th[0]*(RF+0.3);","const disp=F.th[0]*(RPUL(key)+0.3);"),
("  if(key==='tflex'){const C=W2(hand,...THUMB.C);const pre=[[W2(hand,22,-7.5,-1),'eye'],[W2(hand,30,-8.5,10),'eye'],[C,'eye'],","  if(key==='tflex'){const C=W2(hand,...THUMB.C);const pre=[[W2(hand,30,-1,12),'eye'],[C,'eye'],"),
("  const pre=[isA?[W2(hand,22,-3,8),'eye']:[W2(hand,24,-5.5,3),'eye']];","  const pre=[isA?[W2(hand,24,1,15),'eye']:[W2(hand,26,0,13.5),'eye']];"),
])
ed('src/08_analysis.js',[
("row['f'+d]=(T0*e0[f.key].e*share*RF-sprT(d,RF))/J;row['c'+d]=(Tc*e0[f.key].e*share*RF-sprT(d,RF))/J;row['w'+d]=(T0*e70[f.key].e*share*RF-sprT(d,RF))/J;",
 "const rp=RPUL(f.key);row['f'+d]=(T0*e0[f.key].e*share*rp-sprT(d,rp))/J;row['c'+d]=(Tc*e0[f.key].e*share*rp-sprT(d,rp))/J;row['w'+d]=(T0*e70[f.key].e*share*rp-sprT(d,rp))/J;"),
])
