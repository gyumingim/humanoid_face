ed('10_chk.js',[(" [/^T 기둥/,/^(비틀기 출력 허브|아래 포크 바닥|리니어 아래 받침 팔)/,'용접'],"," [/^T 기둥/,/^(비틀기 출력 허브|아래 포크 바닥|리니어 아래 받침 팔)/,'용접'],[/^아래 포크 바닥/,/^리니어 아래 받침 팔/,'용접'],")])
ed('04b_specs.js',[("B:[V(55,306,51),V(-55,306,51)],","B:[V(57,306,52),V(-57,306,52)],")])
ed('06_dyn.js',[
 ("LIN.stroke=LIN.Lmax-LIN.Lmin;LIN.screwLen=LIN.Lmax+24+15;","LIN.stroke=LIN.Lmax-LIN.Lmin;LIN.screwLen=LIN.Lmax+26;"),
 ("const o=V(i?-0.45:0.45,0,-0.89).applyMatrix4(RT);","const o=V(i?-0.6:0.6,0,-0.8).applyMatrix4(RT);"),
 ("placeD(D.gear,at(-6,1),at(2,1));placeD(D.motor,at(2,1),at(45,1));placeD(D.brake,at(-6,1),at(-28,1));",
  "placeD(D.gear,at(-2,1),at(2,1));placeD(D.motor,at(-2,1),at(-45,1));placeD(D.brake,at(2,1),at(24,1));"),
 ("placeD(D.nut,b.clone().addScaledVector(d,-20),b.clone().addScaledVector(d,20));placeD(D.guard,b.clone().addScaledVector(d,21),tipP.clone().addScaledVector(d,4));",
  "placeD(D.nut,b.clone().addScaledVector(d,-16),b.clone().addScaledVector(d,16));placeD(D.guard,b.clone().addScaledVector(d,17),tipP.clone().addScaledVector(d,3));"),
 ("['C',V(21,240,-46)],['R',V(21,192,-56)],['T',V(21,150,-50)],['T',V(22,128,-40)],['P',V(55,122,-30)]","['C',V(21,240,-48)],['R',V(21,192,-60)],['T',V(21,150,-52)],['T',V(22,128,-44)],['P',V(48,112,-52)]"),
 ("['C',V(-21,240,-46)],['R',V(-21,192,-56)],['T',V(-21,150,-50)],['T',V(-22,128,-40)],['P',V(-55,122,-30)]","['C',V(-21,240,-48)],['R',V(-21,192,-60)],['T',V(-21,150,-52)],['T',V(-22,128,-44)],['P',V(-48,112,-52)]"),
 ("['R',V(30,205,-52)],['T',V(36,175,-56)],['T',V(52,165,-62)]","['R',V(33,205,-46)],['T',V(48,178,-40)],['T',V(66,168,-34)]"),
 ("['R',V(-30,205,-52)],['T',V(-36,175,-56)],['T',V(-52,165,-62)]","['R',V(-33,205,-46)],['T',V(-48,178,-40)],['T',V(-66,168,-34)]"),
])
ed('05_chest.js',[
 ("pBox('리니어 위 받침 '+sd,18,24,14,M.alu,'C',V(s*38,LIN.B[0].y,49));","pBox('리니어 위 받침 '+sd,14,24,14,M.alu,'C',V(s*36,LIN.B[0].y,LIN.B[0].z-3));"),
 ("for(let y=352;y<=516;y+=8){","for(let y=352;y<=508;y+=8){"),
 ("lerp(10.5,14,t)));","lerp(11.5,15,t)));"),
])
ed('03_shape.js',[("[505,141, 66, 76,-10,2.15]","[505,143, 70, 77,-10,2.2]")])
ed('04_frames_pelvis.js',[("const nu=22,nv=10,pos=[],idx=[];\n    for(let i=0;i<=nu;i++){const u=i/nu;const th=s*lerp(0.72,2.45,u);const yc=lerp(100,94,u)+18*Math.sin(Math.PI*u);",
  "const nu=22,nv=10,pos=[],idx=[];\n    for(let i=0;i<=nu;i++){const u=i/nu;const th=s*lerp(0.72,2.45,u);const yc=lerp(92,88,u)+6*Math.sin(Math.PI*u);")])
ed('08_deform.js',[("const FOLD={y:[150,245],w:26,zoneA:60,zoneB:320,on:true,cu:0.78};","const FOLD={y:[150,245],w:40,zoneA:60,zoneB:320,on:true,cu:0.72};")])
ed('12_tables2.js',[("const sBr=Fp*(55-29)/(14*24*24/6)","const sBr=Fp*(57-29)/(14*24*24/6)"),("['리니어 위 받침 Al 14×24 (그림), 팔 26'","['리니어 위 받침 Al 14×24 (그림), 팔 28'")])
ed('11_tables.js',[
 ("<td>Ø40×36</td>","<td>Ø79×43 (나사 옆 58.5 mm, 아래로)</td>"),("<td>Ø42×55</td>","<td>풀리 Ø28 (벨트 덮개)</td>"),("<td>Ø40×20 (빨강)</td>","<td>Ø50×22 (빨강, 모터와 같은 축 위쪽)</td>"),
 ("<tr><td>감속기</td>","<tr><td>전달</td>"),
 ("모터+감속기+브레이크 묶음은 나사와 나란히 40 mm 뒤(벨트 1:1).","모터는 나사와 나란히 바깥-뒤 58.5 mm (벨트 1:1), 모터 아래·브레이크 위."),
 ("연속 능력 = 모터 정격 ${LIN.motor.Tn*1000} mN·m × 밀폐 ${LIN.derate} (가정) × ${LIN.gear.i}:1 × η ${LIN.gear.eta}","연속 능력 = 모터 정격 ${LIN.motor.Tn} N·m × 밀폐 ${LIN.derate} (가정) × 벨트 ${LIN.gear.i}:1 × η ${LIN.gear.eta}"),
])
