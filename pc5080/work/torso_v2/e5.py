ed('10_chk.js',[(" [/^골반 주판/,/^장골/,'결합'],"," [/^골반 주판/,/^장골/,'결합'],[/^늑연골 1/,/^쇄골/,'흉쇄관절 부근 접촉'],[/^(리니어|팔) 배선/,/^BMS·드라이버 보드/,'커넥터'],[/^리니어 배선/,/^리니어 모터/,'커넥터'],")])
ed('14_ui.js',[("bow:BOW,bowAt:window.BOWAT,","bow:BOW,bowAt:window.BOWAT,col:(window.DBG?(()=>{setPose({flex:45});const pa=skinGeo.attributes.position.array;const o=[];for(let i=iA;i<=iB;i++){const k=i*NT+0;o.push([f1(rowY[i]),f1(pa[3*k+1]),f1(pa[3*k+2]),f1(pa[3*(k+1)]),f1(pa[3*(k+1)+2])]);}setPose({});return o;})():null),")])
ed('04_frames_pelvis.js',[
 ("pRod('T 기둥 (Al 관 Ø28)',V(0,117,TWZ),V(0,159,-22),14,M.alu,'T');","pRod('T 기둥 (Al 관 Ø28)',V(0,117,TWZ),V(0,147,-22),14,M.alu,'T');"),
 ("pBox('아래 포크 바닥',70,8,30,M.alu,'T',V(0,164,-20));","pBox('아래 포크 바닥',70,8,30,M.alu,'T',V(0,152,-20));"),
 ("for(const s of[1,-1])pBox('아래 포크 팔 '+(s>0?'우':'좌'),8,36,26,M.alu,'T',V(30*s,186,-20));","for(const s of[1,-1])pBox('아래 포크 팔 '+(s>0?'우':'좌'),8,50,26,M.alu,'T',V(30*s,181,-20));"),
 ("pBox('리니어 아래 받침 앞 막대',80,24,20,M.alu,'T',V(0,146,22));","pBox('리니어 아래 받침 앞 막대',80,24,20,M.alu,'T',V(0,144,22));"),
 ("pBox('리니어 아래 받침 팔',30,28,22,M.alu,'T',V(0,146,1));","pBox('리니어 아래 받침 팔',30,26,22,M.alu,'T',V(0,143,1));"),
])
ed('04b_specs.js',[
 ("const LIN={A:[V(50,150,30),V(-50,150,30)],B:[V(55,310,55),V(-55,310,55)],","const LIN={A:[V(50,148,30),V(-50,148,30)],B:[V(55,306,51),V(-55,306,51)],"),
 ("""  motor:{name:'maxon EC-i 40 70 W (449470)',D:40,Len:36,m:0.24,Tn:0.0848,Tst:0.728,nN:8720,Vn:36,src:'[카탈로그] maxon 449470: Ø40, 240 g, 정격 84.8 mN·m, 정지 728 mN·m, 정격 8720 rpm @36 V. 길이 36 mm 는 [가정]'},
  gear:{name:'유성 감속기 26:1 2단 (maxon GP 42 C 급)',i:26,eta:0.81,D:42,Len:55,m:0.26,src:'[가정] 치수·효율·질량 미확인'},
  brake:{name:'무여자 작동(스프링) 브레이크 Ø40×20, 0.30 N·m',T:0.30,D:40,Len:20,m:0.07,P:4,src:'[가정] 형번 미정, 전원 켜야 풀림 (꺼지면 잠김)'},""",
  """  motor:{name:'CubeMars AK60-6 V3.0 KV80 (6:1 유성 내장 QDD)',D:79,Len:43,m:0.38,Tn:3.0,Tp:9.0,nN:350,Vn:36,src:'[판매처 표기] cubemars.com·openelab: Ø79×43, 380 g, 정격 3 / 피크 9 N·m, 정격 233/490 rpm @24/48 V. 36 V 에서 350 rpm 은 [가정] (직선 보간)'},
  gear:{name:'벨트 1:1 (HTD 3M 9 mm)',i:1,eta:0.95,D:0,Len:0,m:0.05,src:'[가정]'},
  brake:{name:'무여자 작동(스프링) 브레이크 Ø50×22, 1.0 N·m',T:1.0,D:50,Len:22,m:0.12,P:8,src:'[가정] 형번 미정, 전원 켜야 풀림 (꺼지면 잠김), 나사와 같은 축 회전 (벨트 1:1)'},"""),
 ("LIN.Tscrew_cont=LIN.motor.Tn*LIN.derate*LIN.gear.i*LIN.gear.eta;           // N·m at screw (sealed continuous)",
  "LIN.Tscrew_cont=LIN.motor.Tn*LIN.derate*LIN.gear.i*LIN.gear.eta;           // N·m at screw (sealed continuous, AK60 output → belt 1:1)"),
 ("LIN.holdF=F=>F*(LIN.screw.lead/1000)*LIN.screw.etaB/(2*Math.PI)/LIN.gear.i*0.7; // N·m at brake (gear backdrive η 0.7 가정)",
  "LIN.holdF=F=>F*(LIN.screw.lead/1000)*LIN.screw.etaB/(2*Math.PI)/LIN.gear.i; // N·m at brake (brake on the motor output = screw speed, belt 1:1)"),
])
ed('06_dyn.js',[
 ("const o=V(i?-0.75:0.75,0,-0.66).applyMatrix4(RT);o.addScaledVector(d,-o.dot(d)).normalize().multiplyScalar(40);",
  "const o=V(i?-0.45:0.45,0,-0.89).applyMatrix4(RT);o.addScaledVector(d,-o.dot(d)).normalize().multiplyScalar(16+39.5+3);"),
 ("placeD(D.gear,at(-8,1),at(47,1));placeD(D.motor,at(47,1),at(83,1));placeD(D.brake,at(83,1),at(103,1));",
  "placeD(D.gear,at(-6,1),at(2,1));placeD(D.motor,at(2,1),at(45,1));placeD(D.brake,at(-6,1),at(-28,1));"),
 ("gear:dCyl('리니어 감속기 '+sd,M.dark,21,{lin:i}),motor:dCyl('리니어 모터 '+sd,M.linA,20,{lin:i}),brake:dCyl('리니어 브레이크 '+sd,M.brake,20,{lin:i}),",
  "gear:dCyl('리니어 벨트 풀리 '+sd,M.dark,14,{lin:i}),motor:dCyl('리니어 모터 '+sd,M.linA,39.5,{lin:i}),brake:dCyl('리니어 브레이크 '+sd,M.brake,25,{lin:i}),"),
 ("['C',V(31,302,-18)],['C',V(31,283,-30)],['C',V(30,250,-38)],['R',V(30,205,-50)],['T',V(40,165,-45)],['T',V(66,150,-18)]","['C',V(31,302,-18)],['C',V(31,283,-34)],['C',V(30,250,-40)],['R',V(30,205,-52)],['T',V(36,175,-56)],['T',V(52,165,-62)]"),
 ("['C',V(-31,302,-18)],['C',V(-31,283,-30)],['C',V(-30,250,-38)],['R',V(-30,205,-50)],['T',V(-40,165,-45)],['T',V(-66,150,-18)]","['C',V(-31,302,-18)],['C',V(-31,283,-34)],['C',V(-30,250,-40)],['R',V(-30,205,-52)],['T',V(-36,175,-56)],['T',V(-52,165,-62)]"),
 ("label('리니어 (볼스크류 SFU1204 + maxon EC-i 40 + 26:1 + 브레이크), 나사가 위 너트를 관통',LD[0].house.m);","label('리니어 (볼스크류 SFU1204 + AK60-6 + 벨트 1:1 + 브레이크), 나사가 위 너트를 관통',LD[0].house.m);"),
])
ed('10_chk.js',[
 (" [/^리니어 감속기/,/^리니어 모터/,'같은 구동기 안'],[/^리니어 모터/,/^리니어 브레이크/,'같은 구동기 안'],"," [/^리니어 벨트 풀리/,/^(리니어 모터|리니어 브레이크)/,'같은 구동기 안'],"),
 ("[/^리니어 벨트 덮개/,/^리니어 감속기/,'같은 구동기 안'],","[/^리니어 벨트 덮개/,/^(리니어 벨트 풀리|리니어 브레이크|리니어 모터)/,'같은 구동기 안'],"),
])
ed('09_ana.js',[("const LINSIDE=LIN.motor.m+LIN.gear.m+LIN.brake.m+0.12; // + 하우징·베어링·벨트 (가정 0.12)","const LINSIDE=LIN.motor.m+LIN.gear.m+LIN.brake.m+0.12; // + 하우징·베어링 (가정 0.12)"),
 ("['리니어 구동부 ×2 (모터 0.24+감속기 0.26+브레이크 0.07+하우징 0.12)','T',2*LINSIDE,V(0,200,10)],","['리니어 구동부 ×2 (AK60 0.38 + 벨트 0.05 + 브레이크 0.12 + 하우징 0.12)','T',2*LINSIDE,V(0,170,-20)],")])
