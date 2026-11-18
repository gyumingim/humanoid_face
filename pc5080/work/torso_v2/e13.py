ed('04b_specs.js',[("const LIN={A:[V(50,160,35),V(-50,160,35)],B:[V(38,300,64),V(-38,300,64)],","const LIN={A:[V(52,160,35),V(-52,160,35)],B:[V(46,300,64),V(-46,300,64)],")])
ed('04_frames_pelvis.js',[
 ("for(const s of[1,-1])pBox('리니어 아래 받침 팔 '+(s>0?'우':'좌'),6,22,40,M.alu,'T',V(38*s,157,10));","for(const s of[1,-1])pBox('리니어 아래 받침 팔 '+(s>0?'우':'좌'),6,22,40,M.alu,'T',V(31*s,157,10));"),
 ("const ro=kind==='L'?20:r;","const ro=kind==='L'?17:r;"),
])
ed('05_chest.js',[("pBox('리니어 위 받침 '+sd,6,24,14,M.alu,'C',V(s*21,LIN.B[0].y,LIN.B[0].z-4));","pBox('리니어 위 받침 '+sd,10,24,14,M.alu,'C',V(s*27,LIN.B[0].y,LIN.B[0].z-4));")])
ed('06_dyn.js',[("placeD(D.gear,at(-2,1),at(2,1));placeD(D.motor,at(-2,1),at(-45,1));placeD(D.brake,at(2,1),at(24,1));","placeD(D.gear,at(-2,1),at(2,1));placeD(D.motor,at(2,1),at(45,1));placeD(D.brake,at(-2,1),at(-24,1));")])
ed('08_deform.js',[("const st=sstep(96,132,y),","const st=sstep(84,128,y),"),("const FOLD={y:[150,245],w:40,zoneA:60,","const FOLD={y:[168,252],w:40,zoneA:128,")])
ed('10_chk.js',[("[/^아래 포크 바닥/,/^리니어 아래 받침 팔/,'용접'],","[/^아래 포크 (바닥|팔)/,/^리니어 아래 받침 팔/,'용접'],")])
ed('12_tables2.js',[("sBr=Fp*(38-21)/(14*24*24/6)","sBr=Fp*(46-22)/(14*24*24/6)"),("팔 17'","팔 24'")])
