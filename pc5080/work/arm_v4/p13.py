def ed(p,reps):
    s=open(p,encoding='utf8').read()
    for a,b in reps:
        assert a in s,(p,a[:70]); s=s.replace(a,b)
    open(p,'w',encoding='utf8').write(s)
ed('src/02_arm.js',[
("const RF=8, RF_T=8, R_CMC=8;","const RF=7.5, RF_T=7.5, R_CMC=7;"),
("[1,-1].forEach(s=>cylBetween(V(106,-30,12*s),V(UA_LEN-38,-30,12*s),6,M.carbon,rotG,undefined,'위팔 카본관'+(s>0?'앞':'뒤'),'struct'));",
 "[1,-1].forEach(s=>cylBetween(V(106,-28.5,12*s),V(UA_LEN-38,-28.5,12*s),5,M.carbon,rotG,undefined,'위팔 카본관 Ø10'+(s>0?'앞':'뒤'),'struct'));"),
("const guideRise=box(4,2,30,M.pla,fore,V(-47,-18,0),'줄 가이드 롤러대 (손가락 6줄)','struct');","const guideRise=box(4,2,28,M.pla,fore,V(-47,-14.5,0),'줄 가이드 롤러대 (손가락 6줄, 줄 위쪽)','struct');"),
])
ed('src/03_hand.js',[
("const palmStop=box(4,10,33,M.pla,hand,V(41,0,-3),'손바닥 줄 가이드판','struct');","const palmStop=box(4,10,32,M.pla,hand,V(41,0,-3.5),'손바닥 줄 가이드판','struct');"),
("const handPlate=box(22,3,34,M.pla,hand,V(57,0,-2),'손바닥 판 (가운데)','struct');","const handPlate=box(22,3,32,M.pla,hand,V(57,0,-3),'손바닥 판 (가운데)','struct');"),
("const dB=cyl(R_CMC,3,M.metal,stB,ax.B.clone().multiplyScalar(10),'y',32,undefined,'엄지 드럼 B','part');","const dB=cyl(R_CMC,3,M.metal,stB,ax.B.clone().multiplyScalar(5),'y',32,undefined,'엄지 드럼 B','part');"),
("const cmcBracket=box(8,8,12,M.pla,hand,null,'엄지 CMC 브래킷','struct');\nfunction placeCmcBracket(){const A=TH.ax.A;const p=V(...THUMB.C).addScaledVector(A,-16);",
 "const cmcBracket=box(6,7,10,M.pla,hand,null,'엄지 CMC 브래킷','struct');\nfunction placeCmcBracket(){const A=TH.ax.A;const p=V(...THUMB.C).addScaledVector(A,-13);"),
("label('MCP 풀리 r8',pul);","label('MCP 풀리 r7.5',pul);"),
])
s=open('src/03_hand.js',encoding='utf8').read();s=s.replace("'MCP 풀리 r8'","'MCP 풀리 r7.5'").replace("'엄지 MCP 풀리 r8'","'엄지 MCP 풀리 r7.5'");open('src/03_hand.js','w',encoding='utf8').write(s)
ed('src/06_cables.js',[
("const c0=isA?ax.A.clone().multiplyScalar(-10):ax.B.clone().multiplyScalar(10);","const c0=isA?ax.A.clone().multiplyScalar(-10):ax.B.clone().multiplyScalar(5);"),
])
ed('src/07_check.js',[
("function containCheck(){","// analytic forearm envelope (fore frame, no bumps): robust where LBS folds the wrist skin (nearest-vertex test unreliable there)\nfunction sdFore(p){const l=fore.worldToLocal(p.clone());if(l.x<-262||l.x>40)return 99;const e=faEnv(l.x);const r=Math.hypot(l.y-e.yc,l.z-e.zc);if(r<1e-6)return -Math.min(e.a,e.b);const k=Math.pow(Math.pow(Math.abs(l.z-e.zc)/e.a,FA_N)+Math.pow(Math.abs(l.y-e.yc)/e.b,FA_N),1/FA_N);return r-r/k;}\nconst FORE_BODIES=/아래팔|손목링|캐리지|^손$/;\nfunction containCheck(){"),
("for(let i=0;i<o.loc.length;i+=step){_v.copy(o.loc[i]).applyMatrix4(o.m.matrixWorld);const mg=marginFor(o,isF,_v);let s=99;","for(let i=0;i<o.loc.length;i+=step){_v.copy(o.loc[i]).applyMatrix4(o.m.matrixWorld);const mg=marginFor(o,isF,_v);let s=FORE_BODIES.test(o.body)?sdFore(_v):99;"),
("    let s=99;for(const cv of C){s=Math.min(s,sdCover(cv,p));if(s<-6)break;}const l=fore.worldToLocal(p.clone());","    let s=sdFore(p);for(const cv of C){if(s<-6)break;s=Math.min(s,sdCover(cv,p));}const l=fore.worldToLocal(p.clone());"),
])
ed('src/10_ui.js',[("const I=2*Math.PI/64*(12**4-10**4)+2*Math.PI*(12**2-10**2)/4*14**2;R.push(['위팔 카본관 Ø12×10 ×2 (굽힘)'","const I=2*Math.PI/64*(10**4-8**4)+2*Math.PI*(10**2-8**2)/4*12**2;R.push(['위팔 카본관 Ø10×8 ×2 (굽힘)'")])
