def ed(p,reps):
    s=open(p,encoding='utf8').read()
    for a,b in reps:
        assert a in s,(p,a[:70]); s=s.replace(a,b)
    open(p,'w',encoding='utf8').write(s)
ed('src/02_arm.js',[
("const FRAME={hy:8.5,hz:9.5,iy:5.0,iz:6.5,t:4};","const FRAME={hy:11,hz:9.5,iy:7.5,iz:6.5,t:3.5}; // window 13×15: cables leave the comb at up to 70° without touching the bars"),
("  cyl(2,5,M.steel,wristDevG,V(0,s*(FRAME.hy+2.5),0),'y',12,undefined,'옆굽힘 핀'+s,'pin');","  cyl(2,4,M.steel,wristDevG,V(0,s*(FRAME.hy+2),0),'y',12,undefined,'옆굽힘 핀'+s,'pin');"),
("[1,-1].forEach(s=>{box(6,3,8,M.alu,fore,V(-6,s*12,0),'손목 포크'+(s>0?'+':'-'),'struct');});","[1,-1].forEach(s=>{box(6,3,8,M.alu,fore,V(-6,s*14.5,0),'손목 포크'+(s>0?'+':'-'),'struct');});"),
])
ed('src/06_cables.js',[("const pre=[[W2(hand,30,-0.5,12),'eye'],[C,'eye'],","const pre=[[W2(hand,26,0.3,10),'eye'],[W2(hand,32,-9,21.5),'eye'],[C,'eye'],")])
ed('src/09_report.js',[("const starts=[[50,40,10,20],[70,60,20,30],[40,70,0,40],[85,75,30,30],[60,30,30,50]];","const starts=[[50,40,10,20],[70,60,20,30],[40,70,0,40],[85,75,30,30],[60,30,30,50],[30,48,-7,0],[35,56,2.5,0],[40,57,18,1],[38,71,34,12],[25,35,-14,2.5],[33,54,-13,0],[33,43,13,0]];")])
ed('src/10_ui.js',[("{const Fb=(WL.elbow[0]+WL.elbow[1]*ALPHA)/0.016*ELB_BELT;","{const Fb=(WL.elbow[0]+WL.elbow[1]*ALPHA)/0.014;")])
