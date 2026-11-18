ed('04b_specs.js',[
 ("const LIN={A:[V(52,160,35),V(-52,160,35)],B:[V(46,300,64),V(-46,300,64)],","const LIN={A:[V(52,160,32),V(-52,160,32)],B:[V(46,300,58),V(-46,300,58)],"),
 ("""  motor:{name:'CubeMars AK60-6 V3.0 KV80 (6:1 유성 내장 QDD)',D:79,Len:43,m:0.38,Tn:3.0,Tp:9.0,nN:350,Vn:36,src:'[판매처 표기] cubemars.com·openelab: Ø79×43, 380 g, 정격 3 / 피크 9 N·m, 정격 233/490 rpm @24/48 V. 36 V 에서 350 rpm 은 [가정] (직선 보간)'},
  gear:{name:'벨트 1:1 (HTD 3M 9 mm)',i:1,eta:0.95,D:0,Len:0,m:0.05,src:'[가정]'},
  brake:{name:'무여자 작동(스프링) 브레이크 Ø50×22, 1.0 N·m',T:1.0,D:50,Len:22,m:0.12,P:8,src:'[가정] 형번 미정, 전원 켜야 풀림 (꺼지면 잠김), 나사와 같은 축 회전 (벨트 1:1)'},""",
  """  motor:{name:'maxon EC-i 40 70 W (449470)',D:40,Len:36,m:0.24,Tn:0.0848,Tst:0.728,nN:8720,Vn:36,src:'[카탈로그] maxon 449470: Ø40, 240 g, 정격 84.8 mN·m, 정지 728 mN·m, 정격 8720 rpm @36 V. 길이 36 mm 는 [가정]'},
  gear:{name:'유성 감속기 26:1 2단 (maxon GP 42 C 급) + 벨트 1:1',i:26,eta:0.81*0.95,D:42,Len:55,m:0.31,src:'[가정] 치수·효율·질량 미확인 (GP 42 C 카탈로그 확인 필요)'},
  brake:{name:'무여자 작동(스프링) 브레이크 Ø40×20, 0.10 N·m (모터 축)',T:0.10,D:40,Len:20,m:0.07,P:4,src:'[가정] 형번 미정, 전원 켜야 풀림 (꺼지면 잠김)'},"""),
 ("LIN.holdF=F=>F*(LIN.screw.lead/1000)*LIN.screw.etaB/(2*Math.PI)/LIN.gear.i; // N·m at brake (brake on the motor output = screw speed, belt 1:1)",
  "LIN.holdF=F=>F*(LIN.screw.lead/1000)*LIN.screw.etaB/(2*Math.PI)/LIN.gear.i*0.7; // N·m at brake on motor shaft (감속기 역구동 η 0.7 가정)"),
])
ed('06_dyn.js',[
 ("const o=V(i?-0.6:0.6,0,-0.8).applyMatrix4(RT);o.addScaledVector(d,-o.dot(d)).normalize().multiplyScalar(16+39.5+3);",
  "const o=V(i?-0.75:0.75,0,-0.66).applyMatrix4(RT);o.addScaledVector(d,-o.dot(d)).normalize().multiplyScalar(40);"),
 ("placeD(D.gear,at(-2,1),at(2,1));placeD(D.motor,at(2,1),at(45,1));placeD(D.brake,at(-2,1),at(-24,1));",
  "placeD(D.gear,at(-6,1),at(49,1));placeD(D.motor,at(49,1),at(85,1));placeD(D.brake,at(85,1),at(105,1));"),
 ("gear:dCyl('리니어 벨트 풀리 '+sd,M.dark,14,{lin:i}),motor:dCyl('리니어 모터 '+sd,M.linA,39.5,{lin:i}),brake:dCyl('리니어 브레이크 '+sd,M.brake,25,{lin:i}),",
  "gear:dCyl('리니어 감속기 '+sd,M.dark,21,{lin:i}),motor:dCyl('리니어 모터 '+sd,M.linA,20,{lin:i}),brake:dCyl('리니어 브레이크 '+sd,M.brake,20,{lin:i}),"),
 ("label('리니어 (볼스크류 SFU1204 + AK60-6 + 벨트 1:1 + 브레이크), 나사가 위 너트를 관통',LD[0].house.m);","label('리니어 (볼스크류 SFU1204 + maxon EC-i 40 + 26:1 + 벨트 + 브레이크), 나사가 위 너트를 관통',LD[0].house.m);"),
])
ed('10_chk.js',[(" [/^리니어 벨트 풀리/,/^(리니어 모터|리니어 브레이크)/,'같은 구동기 안'],"," [/^리니어 감속기/,/^리니어 모터/,'같은 구동기 안'],[/^리니어 모터/,/^리니어 브레이크/,'같은 구동기 안'],"),
 ("[/^리니어 벨트 덮개/,/^(리니어 벨트 풀리|리니어 브레이크|리니어 모터)/,'같은 구동기 안'],","[/^리니어 벨트 덮개/,/^(리니어 감속기|리니어 브레이크|리니어 모터)/,'같은 구동기 안'],")])
ed('09_ana.js',[("['리니어 구동부 ×2 (AK60 0.38 + 벨트 0.05 + 브레이크 0.12 + 하우징 0.12)','T',2*LINSIDE,V(0,170,-20)],","['리니어 구동부 ×2 (모터 0.24 + 감속기·벨트 0.31 + 브레이크 0.07 + 하우징 0.12)','T',2*LINSIDE,V(0,200,0)],")])
ed('11_tables.js',[("<td>Ø79×43 (나사 옆 58.5 mm, 아래로)</td>","<td>Ø40×36</td>"),("<td>풀리 Ø28 (벨트 덮개)</td>","<td>Ø42×55</td>"),("<td>Ø50×22 (빨강, 모터와 같은 축 위쪽)</td>","<td>Ø40×20 (빨강, 묶음 맨 위)</td>"),("<tr><td>전달</td>","<tr><td>감속기</td>"),
 ("모터는 나사와 나란히 바깥-뒤 58.5 mm (벨트 1:1), 모터 아래·브레이크 위.","감속기+모터+브레이크 묶음(Ø42×111)은 나사와 나란히 바깥-뒤 40 mm (벨트 1:1)."),
 ("연속 능력 = 모터 정격 ${LIN.motor.Tn} N·m × 밀폐 ${LIN.derate} (가정) × 벨트 ${LIN.gear.i}:1 × η ${LIN.gear.eta}","연속 능력 = 모터 정격 ${LIN.motor.Tn*1000} mN·m × 밀폐 ${LIN.derate} (가정) × ${LIN.gear.i}:1 × η ${f2(LIN.gear.eta)}")])
