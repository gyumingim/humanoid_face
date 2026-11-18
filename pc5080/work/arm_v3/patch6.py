import os,re
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'src'))
def rd(p): return open(p,encoding='utf-8').read()
def wr(p,s): open(p,'w',encoding='utf-8').write(s)
def rep(p,pairs):
    s=rd(p)
    for a,b in pairs:
        if a not in s: print('MISSING',p,a[:90]); continue
        s=s.replace(a,b)
    wr(p,s)
s=rd('02_arm.js')
# finger / thumb radii +0.6 mm (skin over the linkage)
def bump(m):
    vals=[float(v)+0.6 for v in m.group(1).split(',')]
    return 'rS:['+','.join(('%.1f'%v) for v in vals)+']'
s=re.sub(r'rS:\[([0-9.,]+)\]',bump,s)
s=s.replace("const x=s<0?-99:-89,z=24;","const x=s<0?-99:-89,z=22;")
s=s.replace("RS_W=15,","RS_W=16.5,")
wr('02_arm.js',s)
rep('03_hand.js',[
("const palmStop=box(4,22,37,M.pla,hand,V(36,0,-4.5),'손바닥 시스 멈춤판','struct');","const palmStop=box(4,16,37,M.pla,hand,V(46,0,-4.5),'손바닥 시스 멈춤판','struct');"),
("[1,-1].forEach(s=>box(16,3,4,M.pla,hand,V(28,7.5*s,-18),","[1,-1].forEach(s=>box(26,3,4,M.pla,hand,V(33,6.5*s,-18),"),
("const handPlate=box(40,3,44,M.pla,hand,V(62,0,-2)","const handPlate=box(32,3,44,M.pla,hand,V(66,0,-2)"),
("box(4,3,8.8,M.pla,root,V(-22,4.6,0),'중수 브릿지','struct');","box(4,3,7.6,M.pla,root,V(-22,3.6,0),'중수 브릿지','struct');"),
])
rep('05_kin.js',[
("if(PALMZ[k]!==undefined){body=hand;p=V(36,s*3.2,PALMZ[k]);t=V(1,0,0);}","if(PALMZ[k]!==undefined){body=hand;p=V(46,s*3.2,PALMZ[k]);t=V(1,0,0);}"),
("SHE.forEach(o=>{const [A,B]=endWorld(o);const D=A.p.distanceTo(B.p);o.L0=polyLen(bez(A,B,D/3,D/3,96));",
 "const dmax={};const PS=[];for(const fl of[-55,0,70])for(const dv of[-20,0,30])PS.push({wflex:fl,wdev:dv});for(const a of[0,80])for(const b of[-20,50])PS.push({tA:a,tB:b,tflex:30});\n  PS.forEach(p=>{Object.assign(S,ZERO,p);setJoints();scene.updateMatrixWorld(true);SHE.forEach(o=>{const [A,B]=endWorld(o);dmax[o.name]=Math.max(dmax[o.name]||0,A.p.distanceTo(B.p));});});\n  Object.assign(S,ZERO);setJoints();scene.updateMatrixWorld(true);\n  SHE.forEach(o=>{const [A,B]=endWorld(o);const D=A.p.distanceTo(B.p);o.L0=Math.max(polyLen(bez(A,B,D/3,D/3,96)),1.04*dmax[o.name]);"),
])
rep('06_cables.js',[("tail.push(F.root.localToWorld(V(-14,y*0.85,-0.95)),","tail.push(F.root.localToWorld(V(-20,y*0.7,-0.95)),")])
print('ok')
