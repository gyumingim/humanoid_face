import os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'src'))
def rd(p): return open(p,encoding='utf-8').read()
def wr(p,s): open(p,'w',encoding='utf-8').write(s)
def rep(p,pairs):
    s=rd(p)
    for a,b in pairs:
        if a not in s: print('MISSING',p,a[:100]); continue
        s=s.replace(a,b)
    wr(p,s)
rep('07_check.js',[("const t4=box(4,4,4,M.test,rotG,V(280+8,0,40+4.5),'시험상자4','struct');","const t4=box(4,4,4,M.test,rotG,V(UA_LEN-12,0,HE+34.5),'시험상자4','struct');")])
rep('02_arm.js',[
("box(30,20,14,M.pla,elbowG,V(22,0,-7),'요크 목','struct');","box(28,20,14,M.pla,elbowG,V(20,0,-7),'요크 목','struct');"),
("box(5,62,40,M.alu,rotG,V(264.5,-5,0),'위팔 가로판','struct');","box(5,52,32,M.alu,rotG,V(UA_LEN-35,-6,0),'위팔 가로판','struct');"),
("[1,-1].forEach(s=>cylBetween(V(106,-30,14*s),V(262,-30,14*s),6,M.carbon,rotG,undefined,","[1,-1].forEach(s=>cylBetween(V(106,-27,12*s),V(UA_LEN-38,-27,12*s),6,M.carbon,rotG,undefined,"),
("[1,-1].forEach(s=>box(38,3,32,M.alu,rotG,V(285,22.5*s,0),'팔꿈치 클레비스'","[1,-1].forEach(s=>box(36,3,30,M.alu,rotG,V(UA_LEN-16,22.5*s,0),'팔꿈치 클레비스'"),
("const elbPul=part(cyl(19.5,5,M.metal,elbowG,V(0,27,0)","const elbPul=part(cyl(16,5,M.metal,elbowG,V(0,27,0)"),
("const c1=[150,0],r1=13,c2=[UA_LEN,HE],r2=19.5;","const c1=[150,0],r1=13,c2=[UA_LEN,HE],r2=16;"),
("const ELB_BELT=1.5; // elbow belt reduction 19.5:13","const ELB_BELT=16/13; // elbow belt reduction 16:13"),
("RS_W=16.5,","RS_W=13,"),
("const SERVO_SM={name:'소형 서보 20 kg·cm급 (30×15×32 mm, 정지 2.0 N·m, 180° — 가정 사양)'","const SERVO_SM={name:'소형 서보 20 kg·cm급 (30×15×32 mm, 정지 2.0 N·m, 270° — 가정 사양)'"),
("servoSm('wP','손목 P',-60,8.5,true,RS_W,4);\nservoSm('wQ','손목 Q',-60,-8.5,false,RS_W,-4);","servoSm('wP','손목 P',-60,8.5,true,RS_W,0);\nservoSm('wQ','손목 Q',-60,-8.5,false,RS_W,0);"),
("{x:-165,a:45,b:35.5}","{x:-165,a:44.4,b:35.3}"),
("part(box(3,3,3,M.steel,hand,V(24,9.5*sy,13.5*sz)","part(box(3,3,3,M.steel,hand,V(sy<0?18:24,9.5*sy,13.5*sz)"),
])
rep('03_hand.js',[("part(box(3,3,3,M.steel,hand,V(24,9.5*sy,13.5*sz)","part(box(3,3,3,M.steel,hand,V(sy<0?18:24,9.5*sy,13.5*sz)")])
rep('06_cables.js',[("P.push(V(0,sy*15.95,sz*13.5),V(24,sy*9.5,sz*13.5));return P;","P.push(V(0,sy*15.95,sz*13.5),V(sy<0?18:24,sy*9.5,sz*13.5));return P;")])
rep('10_ui.js',[("const T=0.5*SERVO_SM.stall/(RS_W/1000)*0.9;const travDeg","const T=0.5*SERVO_SM.stall/(RS_W/1000)*0.9;const travDeg"),
 ("서보 행정 ${W.travDeg.toFixed(0)}° / 180° (여유 ${(100*(1-W.travDeg/180)).toFixed(0)}%)","서보 행정 ${W.travDeg.toFixed(0)}° / 270° (여유 ${(100*(1-W.travDeg/270)).toFixed(0)}%)")])
print('ok')
