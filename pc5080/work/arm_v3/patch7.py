# INTERFACES.md (female 165 cm): upper arm 290 / forearm 235 / hand 175, flange Ø80, shoulder actuators + springs inside the torso
import os,re
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'src'))
def rd(p): return open(p,encoding='utf-8').read()
def wr(p,s): open(p,'w',encoding='utf-8').write(s)
def rep(p,pairs):
    s=rd(p)
    for a,b in pairs:
        if a not in s: print('MISSING',p,a[:100]); continue
        s=s.replace(a,b)
    wr(p,s)
HS=0.89
s=rd('02_arm.js')
s=s.replace("const UA_LEN=300, FA_LEN=268;","const UA_LEN=290, FA_LEN=235, HS=0.89; // INTERFACES.md: upper arm 290 / forearm 235 / hand 175 (female 165 cm)")
s=s.replace("const SHEATH={od:4.5,","const SHEATH={od:4.0,")
# fingers: lengths & positions ×0.89, radii ×0.95, bones/linkage ×0.92
def fscale(m):
    t=m.group(0)
    def num(a,f): return ','.join(('%.2f'%(float(v)*f)).rstrip('0').rstrip('.') for v in a.split(','))
    t=re.sub(r"L:\[([^\]]+)\]",lambda q:'L:['+num(q.group(1),HS)+']',t)
    t=re.sub(r"mcp:\[([^\]]+)\]",lambda q:'mcp:['+num(q.group(1),HS)+']',t)
    t=re.sub(r"rS:\[([^\]]+)\]",lambda q:'rS:['+num(q.group(1),0.95)+']',t)
    t=re.sub(r"rB:\[([^\]]+)\]",lambda q:'rB:['+num(q.group(1),0.92)+']',t)
    t=re.sub(r"([ab]):\[([-0-9.,]+)\]",lambda q:q.group(1)+':['+num(q.group(2),0.92)+']',t)
    return t
a=s.index("const FINGERS=[");b=s.index("];",a)+2
s=s[:a]+re.sub(r"\{key:[^\n]+\}",fscale,s[a:b])+s[b:]
a=s.index("let THUMB={");b=s.index("};",a)+2
t=s[a:b]
t=re.sub(r"C:\[([^\]]+)\]",lambda q:'C:['+','.join('%.1f'%(float(v)*HS) for v in q.group(1).split(','))+']',t)
t=re.sub(r"Lmc:([0-9.]+)",lambda q:'Lmc:%.1f'%(float(q.group(1))*HS),t)
t=re.sub(r"L:\[([^\]]+)\]",lambda q:'L:['+','.join('%.1f'%(float(v)*HS) for v in q.group(1).split(','))+']',t)
t=re.sub(r"rS:\[([^\]]+)\]",lambda q:'rS:['+','.join('%.1f'%(float(v)*0.95) for v in q.group(1).split(','))+']',t)
t=re.sub(r"fb:\{a:\[([^\]]+)\],b:\[([^\]]+)\]\}",lambda q:'fb:{a:['+','.join('%.2f'%(float(v)*0.92) for v in q.group(1).split(','))+'],b:['+','.join('%.2f'%(float(v)*0.92) for v in q.group(2).split(','))+']}',t)
s=s[:a]+t+s[b:]
# upper arm keys: x ×0.967, a,b ×0.92
a=s.index("const UA_KEYS=[");b=s.index("];",a)+2
s=s[:a]+re.sub(r"\{x:([-0-9.]+),a:([0-9.]+),b:([0-9.]+)\}",lambda q:'{x:%.0f,a:%.1f,b:%.1f}'%(float(q.group(1))*0.967,float(q.group(2))*0.92,float(q.group(3))*0.92),s[a:b])+s[b:]
s=s.replace("4.0*Math.exp(-sq((x-170)/48))","3.6*Math.exp(-sq((x-165)/46))").replace("3.5*Math.exp(-sq((x-130)/60))","3.2*Math.exp(-sq((x-126)/58))")
# forearm keys (female): max girth ~254 at 30 %, wrist ~149
a=s.index("const FA_KEYS=[");b=s.index("];",a)+2
s=s[:a]+"const FA_KEYS=[{x:-266,a:20,b:22},{x:-255,a:32,b:35},{x:-235,a:39,b:38},{x:-200,a:43.5,b:36.5},{x:-165,a:45,b:35.5},{x:-121,a:43.3,b:32.8},{x:-77,a:38.7,b:28.6},{x:-33,a:32.8,b:23},{x:0,a:28,b:19},{x:12,a:27,b:16.5},{x:23,a:25.5,b:14.5},{x:34,a:19.5,b:9},{x:41,a:5,b:3.5}];"+s[b:]
s=s.replace("2.2*Math.exp(-sq((x+215)/45))","2.0*Math.exp(-sq((x+188)/40))").replace("1.6*Math.exp(-sq((x+190)/55))","1.4*Math.exp(-sq((x+166)/48))").replace("Math.exp(-sq((x+120)/120))","Math.exp(-sq((x+105)/105))")
s=s.replace("FA_KEYS.filter(k=>k.x>-240&&k.x<-20)","FA_KEYS.filter(k=>k.x>-212&&k.x<-15)")
s=s.replace("label('아래팔 외골격 셸 (PLA 2 mm)',faShell,V(-150,34,0));","label('아래팔 외골격 셸 (PLA 2 mm)',faShell,V(-130,30,0));")
# yoke / bearings
s=s.replace("const yShaft=cyl(10,52,M.steel,elbowG,V(36+26,0,-HE),'x',24,undefined,'요크 축 Ø20','struct');","const yShaft=cyl(10,44,M.steel,elbowG,V(50,0,-HE),'x',24,undefined,'요크 축 Ø20','struct');")
s=s.replace("[46,74].forEach((x,i)=>{part(ringMesh(10,12.6,7,M.metal,elbowG,V(x,0,-HE),'x','베어링 내륜'+(i+1),'part'),0.004);});","[40,60].forEach((x,i)=>{part(ringMesh(10,12.6,7,M.metal,elbowG,V(x,0,-HE),'x','베어링 내륜'+(i+1),'part'),0.004);});")
s=s.replace("part(cyl(9,3,M.steel,elbowG,V(89.5,0,-HE),'x',24,undefined,'회전 커플링','part'),0.006);","part(cyl(9,3,M.steel,elbowG,V(73.5,0,-HE),'x',24,undefined,'회전 커플링','part'),0.006);")
s=s.replace("label('아래팔 회전: 6804 베어링 ×2 (팔꿈치 축에서 46·74 mm) + 서보 직결',yShaft);","label('아래팔 회전: 6804 베어링 ×2 (팔꿈치 축에서 40·60 mm) + 서보 직결',yShaft);")
s=s.replace("[46,74].forEach((d,i)=>{const x=d-FA_LEN;","[40,60].forEach((d,i)=>{const x=d-FA_LEN;")
s=s.replace("box(28,4,6,M.pla,fore,V(-208,19*s,0),'하우징 연결'","box(20,4,6,M.pla,fore,V(-185,19*s,0),'하우징 연결'")
# servos
s=s.replace("V(-157,10,0),'아래팔 회전 서보'","V(-139,10,0),'아래팔 회전 서보'")
s=s.replace("servoStd('index','검지',-158,22,true,RS_F);\nservoStd('middle','중지',-158,-22,true,RS_F);\nservoStd('ringlittle','약지·소지',-117,11,false,RS_RL);\nservoStd('tflex','엄지 MCP·IP',-117,-11,false,RS_T);\nservoSm('wP','손목 P',-80,8.5,true,RS_W,4);\nservoSm('wQ','손목 Q',-80,-8.5,false,RS_W,-4);\nservoMicro('tA','엄지 CMC A',-50.5,17,true,RS_TA);\nservoMicro('tB','엄지 CMC B',-50.5,-17,false,RS_TA);",
 "servoStd('index','검지',-140,22,true,RS_F);\nservoStd('middle','중지',-140,-22,true,RS_F);\nservoStd('ringlittle','약지·소지',-97,11,false,RS_RL);\nservoStd('tflex','엄지 MCP·IP',-97,-11,false,RS_T);\nservoSm('wP','손목 P',-60,8.5,true,RS_W,4);\nservoSm('wQ','손목 Q',-60,-8.5,false,RS_W,-4);\nservoMicro('tA','엄지 CMC A',-32.5,15,true,RS_TA);\nservoMicro('tB','엄지 CMC B',-32.5,-15,false,RS_TA);")
s=s.replace("const x=s<0?-99:-89,z=22;","const x=s<0?-74:-66,z=22;")
s=s.replace("const stopPlate=box(4,24,38,M.pla,fore,V(-24,0,0),'시스 멈춤판','struct');","const stopPlate=box(4,22,34,M.pla,fore,V(-16,0,0),'시스 멈춤판','struct');")
s=s.replace("[1,-1].forEach(s=>{box(30,3,10,M.alu,fore,V(-15,15*s,0),'손목 포크'+(s>0?'+':'-'),'struct');});","[1,-1].forEach(s=>{box(12,3,10,M.alu,fore,V(-6,13.5*s,0),'손목 포크'+(s>0?'+':'-'),'struct');});")
s=s.replace("V(-20,15.5*sy,15*sz)","V(-12,14*sy,13.5*sz)")
s=s.replace("const FRAME={hy:12,hz:21.5,iy:8.5,iz:18.5,t:8};","const FRAME={hy:11,hz:19,iy:8,iz:16,t:8};")
s=s.replace("V(0,14.2*sy,15*sz),'z',12,undefined,'손목 줄 롤러'","V(0,13.2*sy,13.5*sz),'z',12,undefined,'손목 줄 롤러'")
s=s.replace("V(0,(FRAME.hy+0.4)*sy,15*sz+(sz>0?-3.6:3.6)),'롤러 받침'","V(0,(FRAME.hy+0.4)*sy,13.5*sz+(sz>0?-3.6:3.6)),'롤러 받침'")
# shoulder: flange Ø80; roll actuator parallel below the flexion actuator, belt to the inner shaft (torso width for two arms)
s=s.replace("ringMesh(14,36,5,M.plaGrey,torso,V(0,0,FLZ+2.5),'z','몸통 플랜지 Ø72 (몸통 쪽, 참고)','struct');","ringMesh(10,40,5,M.plaGrey,torso,V(0,0,FLZ+2.5),'z','몸통 플랜지 Ø80 (몸통 쪽, 참고)','struct');")
s=s.replace("const abdAct=part(cyl(ACTS.HD70.r,ACTS.HD70.h,M.dark,torso,V(0,0,FLZ+7+ACTS.HD70.h*1.5),'z',40,undefined,'어깨 벌림 하모닉','part'),ACTS.HD70.mass);",
 "const ROLLY=-78,BELTZ=FLZ+5+ACTS.HD70.h+6;\nconst abdAct=part(cyl(ACTS.HD70.r,ACTS.HD70.h,M.dark,torso,V(0,ROLLY,FLZ+5+ACTS.HD70.h/2),'z',40,undefined,'어깨 벌림 하모닉','part'),ACTS.HD70.mass);\npart(cyl(18,6,M.metal,torso,V(0,ROLLY,BELTZ),'z',32,undefined,'벌림 벨트 풀리(구동)','part'),0.02);\n(function(){const pts=[];for(let i=0;i<=24;i++){const a=Math.PI*i/24;pts.push(V(18*Math.cos(a),18*Math.sin(a),BELTZ));}for(let i=0;i<=24;i++){const a=Math.PI+Math.PI*i/24;pts.push(V(18*Math.cos(a),ROLLY+18*Math.sin(a),BELTZ));}const m=mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,true),120,1.2,6,true),M.belt,torso);m.userData.role='flex';m.name='벌림 벨트';})();")
s=s.replace("cyl(5,FLZ+8+ACTS.HD70.h*2,M.steel,flexG,V(0,0,(FLZ+8+ACTS.HD70.h*2)/2),'z',12,undefined,'벌림 속축 Ø10 (중공 통과)','pin');",
 "cyl(5,BELTZ+12,M.steel,flexG,V(0,0,(BELTZ+12)/2),'z',12,undefined,'벌림 속축 Ø10 (중공 통과)','pin');\ncyl(18,6,M.metal,flexG,V(0,0,BELTZ),'z',32,undefined,'벌림 벨트 풀리(속축)','pin');")
s=s.replace("const camA=part(cyl(GC.camR,5,M.brass,flexG,V(0,0,FLZ+12+ACTS.HD70.h*2),'z',36,undefined,'벌림 보상 캠 (속축 끝)','part'),0.03);",
 "const camA=part(cyl(GC.camR,5,M.brass,flexG,V(0,0,BELTZ+8),'z',36,undefined,'벌림 보상 캠 (속축 끝)','part'),0.03);")
s=s.replace("const elbAct=part(cyl(ACTS.RS02.r","const elbAct=part(cyl(ACTS.RS02.r")
wr('02_arm.js',s)

rep('03_hand.js',[
("const palmStop=box(4,16,37,M.pla,hand,V(46,0,-4.5),'손바닥 시스 멈춤판','struct');","const palmStop=box(4,16,33,M.pla,hand,V(41,0,-4),'손바닥 시스 멈춤판','struct');"),
("[1,-1].forEach(s=>box(26,3,4,M.pla,hand,V(33,6.5*s,-18),","[1,-1].forEach(s=>box(21,3,4,M.pla,hand,V(30,6.5*s,-16),"),
("const handPlate=box(32,3,44,M.pla,hand,V(66,0,-2)","const handPlate=box(26,3,38,M.pla,hand,V(59,0,-2)"),
("[1,-1].forEach(s=>box(20,12,2.2,M.alu,hand,V(8,0,24.6*s)","[1,-1].forEach(s=>box(18,10,2.2,M.alu,hand,V(7,0,22.6*s)"),
("[1,-1].forEach(s=>box(4,3,42,M.pla,hand,V(18,7.5*s,0),","[1,-1].forEach(s=>box(4,3,38,M.pla,hand,V(17,7*s,0),"),
("part(box(3,3,3,M.steel,hand,V(26,10.5*sy,15*sz)","part(box(3,3,3,M.steel,hand,V(24,9.5*sy,13.5*sz)"),
])
rep('04_skin.js',[
("    p.setXYZ(i,X,Y,Z);\n  }\n  g.computeVertexNormals();return g;","    p.setXYZ(i,X*HS,Y*0.93,Z*HS);\n  }\n  g.computeVertexNormals();return g;"),
("  if(p.x>=-200)return [fore,fore,1];\n  if(p.x>=-262)return [fore,elbowG,sstep(-262,-200,p.x)];\n  return [elbowG,rotG,sstep(-312,-258,p.x)];},",
 "  if(p.x>=-175)return [fore,fore,1];\n  if(p.x>=-229)return [fore,elbowG,sstep(-229,-175,p.x)];\n  return [elbowG,rotG,sstep(-275,-226,p.x)];},"),
("tint(c,0.05,-0.01,-0.01,Math.exp(-sq((p.x+285)/14))*dors);","tint(c,0.05,-0.01,-0.01,Math.exp(-sq((p.x+250)/13))*dors);"),
("  if(p.x<=268)return [rotG,rotG,1];\n  return [elbowG,rotG,sstep(268,342,p.x)];},","  if(p.x<=259)return [rotG,rotG,1];\n  return [elbowG,rotG,sstep(259,331,p.x)];},"),
("u=>hand.localToWorld(V(lerp(34,84,u),lerp(-9,-6,u),lerp(22,30,u))),TH.mc,hand,14,8,2.5);","u=>hand.localToWorld(V(lerp(30,75,u),lerp(-8,-5.5,u),lerp(19.5,26.5,u))),TH.mc,hand,14,8,2.2);"),
])
rep('05_kin.js',[
("[['forearm',-1,x=>x<-120&&x>-262],['upper',1,x=>x>180&&x<300]]","[['forearm',-1,x=>x<-105&&x>-229],['upper',1,x=>x>175&&x<290]]"),
("const o={name,key,a:{p:V(-22,rowY,colZ)","const o={name,key,a:{p:V(-14,rowY,colZ)"),
("const PALMZ={index:13.8,middle:4.6,ring:-4.6,little:-13.8};","const PALMZ={index:12.3,middle:4.1,ring:-4.1,little:-12.3};"),
("if(PALMZ[k]!==undefined){body=hand;p=V(46,s*3.2,PALMZ[k]);t=V(1,0,0);}","if(PALMZ[k]!==undefined){body=hand;p=V(41,s*3.2,PALMZ[k]);t=V(1,0,0);}"),
])
s=rd('05_kin.js')
a=s.index("const LAYOUT=[");b=s.index("];",a)+2
s=s[:a]+re.sub(r"(-?[0-9.]+)\](?=,|\])",lambda q:('%.1f'%(float(q.group(1))*4.2/4.6))+']',s[a:b])+s[b:]
wr('05_kin.js',s)
rep('06_cables.js',[
("if(sv.cls!=='mi')P.push(V(Math.max(sv.xs+20,-100),ly,lerp(zt,col,0.5)));}","if(sv.cls!=='mi')P.push(V(Math.max(sv.xs+20,-82),ly,lerp(zt,col,0.5)));}"),
("  if(sv.cls!=='mi'){P.push(V(-64,ly,col));P.push(V(-41,(up?1:-1)*16.5,col));}\n  else P.push(V(-34,lerp(sv.py,row,0.5),col));\n  P.push(V(-29,row,col),V(-24,row,col));return P;",
 "  if(sv.cls!=='mi'){P.push(V(-46,ly*0.85,col));P.push(V(-24,(up?1:-1)*14.5,col));}\n  else P.push(V(-20,lerp(sv.py,row,0.5),col));\n  P.push(V(-19,row,col),V(-16,row,col));return P;"),
("P.push(V(-60,sv.py*0.4,sz*(k==='wP'?26:28.5)));P.push(V(-36,sy*17,sz*(Math.sign(sv.py)!==sy?24:15)),V(-20,sy*15.5,sz*15));this.nFore=P.length;P.push(V(0,sy*16.95,sz*15),V(26,sy*10.5,sz*15));return P;",
 "P.push(V(-42,sv.py*0.4,sz*(k==='wP'?24:26)));P.push(V(-24,sy*15,sz*(Math.sign(sv.py)!==sy?21:13.5)),V(-12,sy*14,sz*13.5));this.nFore=P.length;P.push(V(0,sy*15.95,sz*13.5),V(24,sy*9.5,sz*13.5));return P;"),
])
s=rd('06_cables.js')
a=s.index("  [[FLZ-15.5,S.sflex,0],");b=s.index("  springCable.geometry.dispose();")
s=s[:a]+"""  [[FLZ+24,S.sflex,0,15],[BELTZ+8,S.sabd,1,-15]].forEach(([zc,ang,i,x])=>{const L=110+30*Math.sin(ang*D2R);
    const pts=[];const turns=24;for(let j=0;j<=turns*10;j++){const t=j/(turns*10),a=t*turns*Math.PI*2;pts.push(V(x+5*Math.cos(a),-40-L+t*L,zc+5*Math.sin(a)));}
    springMesh[i].geometry.dispose();springMesh[i].geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),turns*16,0.9,5,false);});
  const c1=[V(15,-GC.camR,FLZ-15.5),V(15,-GC.camR-4,FLZ+4),V(15,-38,FLZ+24)].map(p=>torso.localToWorld(p));
"""+s[b:]
wr('06_cables.js',s)
rep('07_check.js',[("res.elbow=pen('forearm','upper',x=>x<-150&&x>-262,2);","res.elbow=pen('forearm','upper',x=>x<-130&&x>-229,2);")])
s=rd('08_analysis.js')
s=s.replace("{n:'손',m:g['손'],g:hand,p:V(50,-2,4)},{n:'아래팔',m:g['아래팔'],g:fore,p:V(-150,2,0)},{n:'위팔',m:g['위팔'],g:rotG,p:V(160,0,0)}","{n:'손',m:g['손'],g:hand,p:V(45,-2,4)},{n:'아래팔',m:g['아래팔'],g:fore,p:V(-130,2,0)},{n:'위팔',m:g['위팔'],g:rotG,p:V(155,0,0)}")
s=s.replace("function shapeStudy(){const pr=[];for(let x=-268;x<=0;x+=2){const e=faEnv(x);pr.push({d:x+268,","function shapeStudy(){const pr=[];for(let x=-FA_LEN;x<=0;x+=2){const e=faEnv(x);pr.push({d:x+FA_LEN,")
s=s.replace("let step=0,stepAt=0;const all=[];for(let x=-300;x<=30;x+=1)","let step=0,stepAt=0;const all=[];for(let x=-270;x<=30;x+=1)")
s=s.replace("if(all[i][0]>-268&&all[i][0]<20&&d>step)","if(all[i][0]>-FA_LEN&&all[i][0]<20&&d>step)")
s=s.replace("for(let x=200;x<=330;x+=1){const e0=envAt(UA_KEYS,x-5),e1=envAt(UA_KEYS,x);const d=Math.max(Math.abs(e1.a-e0.a),Math.abs(e1.b-e0.b));if(d>ua&&x<=318)","for(let x=190;x<=320;x+=1){const e0=envAt(UA_KEYS,x-5),e1=envAt(UA_KEYS,x);const d=Math.max(Math.abs(e1.a-e0.a),Math.abs(e1.b-e0.b));if(d>ua&&x<=UA_LEN+8)")
wr('08_analysis.js',s)
rep('09_report.js',[("const PALM_CORE={c:V(52,-1,0),h:V(40,9.5,33)};","const PALM_CORE={c:V(46,-1,0),h:V(35.6,8.8,29.4)};")])
rep('10_ui.js',[
("<tr><td>아래팔 최대 둘레</td><td>${sh.maxC.toFixed(0)} mm @ ${(100*sh.maxAt).toFixed(0)}%</td><td>250–290 @ 25–35%</td>${okc(sh.maxC>=250&&sh.maxC<=290&&sh.maxAt>=0.25&&sh.maxAt<=0.35)}</tr>\n   <tr><td>손목 둘레</td><td>${sh.wristC.toFixed(0)} mm</td><td>160–180</td>${okc(sh.wristC>=160&&sh.wristC<=180)}</tr>",
 "<tr><td>아래팔 최대 둘레</td><td>${sh.maxC.toFixed(0)} mm @ ${(100*sh.maxAt).toFixed(0)}%</td><td>230–260 @ 25–35% (여성, 가정)</td>${okc(sh.maxC>=230&&sh.maxC<=260&&sh.maxAt>=0.25&&sh.maxAt<=0.35)}</tr>\n   <tr><td>손목 둘레</td><td>${sh.wristC.toFixed(0)} mm</td><td>145–160 (여성, 가정)</td>${okc(sh.wristC>=145&&sh.wristC<=160)}</tr>"),
])
print('ok')
