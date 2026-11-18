ed('10_chk.js',[
 ("    for(let n=0;n<pts.length;n+=3*stride){_w.set(pts[n],pts[n+1],pts[n+2]).applyMatrix4(W[i].Mw);c.skinPts++;const g=skinGapWorld(_w);\n      if(g<inset)bad++;worst=Math.min(worst,g-inset);}\n    if(bad){c.skinOutN+=bad;c.skinOut.push(o.name+' '+f1(worst));}",
  "    let wp=null;for(let n=0;n<pts.length;n+=3*stride){_w.set(pts[n],pts[n+1],pts[n+2]).applyMatrix4(W[i].Mw);c.skinPts++;const g=skinGapWorld(_w);\n      if(g<inset)bad++;if(g-inset<worst){worst=g-inset;wp=_w.clone();}}\n    if(bad){c.skinOutN+=bad;c.skinOut.push(o.name+' '+f1(worst)+(window.DBG?' @'+wp.toArray().map(f0).join(','):''));}"),
 ("    c.tri++;if(r<0.6)c.below06++;c.strainMin=Math.min(c.strainMin,r);c.strainMax=Math.max(c.strainMax,r);}",
  "    c.tri++;if(r<0.6)c.below06++;if(r<c.strainMin){c.strainMin=r;c.sminAt=[y,Math.round((i0%NT)/NT*360)];}if(r>c.strainMax){c.strainMax=r;c.smaxAt=[y,Math.round((i0%NT)/NT*360)];}}"),
 (" [/^쇄골/,/^(흉골|견갑가시)/,'관절'],"," [/^쇄골/,/^(흉골|견갑가시)/,'관절'],[/^늑연골 1/,/^쇄골/,'흉쇄관절 부근 접촉'],[/^어깨 상자 탭/,/^(어깨 예약 상자|배터리 케이지 옆판)/,'볼트 (팔 모듈 하우징 안쪽 면)'],"),
])
ed('11_tables.js',[("area=Math.PI*13*13*1e-6,Dh=0.026","area=Math.PI*14*14*1e-6,Dh=0.028")])
ed('14_ui.js',[("  if(h.fold==='0')FOLD.on=false;","  if(h.fold==='0')FOLD.on=false;if(h.dbg==='1')window.DBG=1;"),
 ("bow:BOW,","bow:BOW,bowAt:window.BOWAT,"),
 ("if(!BOW){setPose({flex:45});const c=runChecks();BOW=[c.strainMin,c.strainMax];setPose({});}","if(!BOW){setPose({flex:45});const c=runChecks();BOW=[c.strainMin,c.strainMax];window.BOWAT=[c.sminAt,c.smaxAt,c.fold];setPose({});}")])
ed('04_frames_pelvis.js',[
 ("sp.push(V(0,lerp(-46,22,t),zs(lerp(-46,22,t))+lerp(-2,4,t)));","sp.push(V(0,lerp(-46,22,t),zs(lerp(-46,22,t))+lerp(-4,-6,t)));"),
 ("const ro=kind==='L'?28:r;","const ro=kind==='L'?20:r;"),
 ("vertebra('C',232,'L','L2');vertebra('C',264,'L','L1');","vertebra('C',266,'L','L1');"),
])
ed('05_chest.js',[
 ("""    for(const zz of[1,-1])pBox('어깨 프레임 기둥 '+sd+(zz>0?' 앞':' 뒤'),6,206,8,M.alu,'C',V(s*126.5,393,zz*40));
    pBox('어깨 프레임 바닥판 '+sd,100,8,88,M.alu,'C',V(s*79,275,0));""",
  """    // arm-module housing (box) bolts to the battery cage through 2 tabs on its inner face x ±35 (y 290, 470) — hand3d 쪽 대응 자리 필요
    for(const ty of[289,478])pBox('어깨 상자 탭 '+sd+' y'+ty,6,14,50,M.alu,'C',V(s*32,ty,4));"""),
 ("const comp=pBox('메인 컴퓨터 (방열판 포함)',64,32,52,M.comp,'C',V(0,484,6));label('메인 컴퓨터 (Orin NX급 모듈 + 소형 캐리어 + 방열판, 가정 64×32×52)',comp);",
  "const comp=pBox('메인 컴퓨터 (방열판 포함)',56,32,52,M.comp,'C',V(0,484,6));label('메인 컴퓨터 (Orin NX급 모듈 + 소형 캐리어 + 방열판, 가정 56×32×52)',comp);"),
 ("const pts=[V(26*s,514,-4),V(29*s,532,-14),V(29*s,556,-16),V(29*s,588,-12)];","const pts=[V(26*s,514,-4),V(30*s,532,-14),V(31*s,556,-16),V(31*s,578,-14)];"),
 ("clav.push(wallPt(lerp(507,513,t),s*lerp(0.2,1.30,t),lerp(8,11,t)));","clav.push(wallPt(lerp(507,513,t),s*lerp(0.2,1.30,t),lerp(9.5,13,t)));"),
 ("    pTube('견갑가시 '+sd,spn,4,M.bone,'C',{deco:true});\n","    // scapular spine dropped (v2): conflicted with rib 2 and skin; the plate edge already shows through the skin\n"),
 ("return 12+11*sstep(1.6,2.5,a)+","return 12+3*(1-sstep(480,500,y)*0)*sstep(495,520,y)+11*sstep(1.6,2.5,a)+"),
])
ed('06_dyn.js',[
 ("['C',V(31,300,-14)],['C',V(28,262,-20)],['R',V(22,205,-44)],['T',V(48,160,-14)]","['C',V(31,300,-14)],['C',V(22,262,-34)],['R',V(21,205,-50)],['T',V(36,165,-45)],['T',V(66,150,-18)]"),
 ("['C',V(-31,300,-14)],['C',V(-28,262,-20)],['R',V(-22,205,-44)],['T',V(-48,160,-14)]","['C',V(-31,300,-14)],['C',V(-22,262,-34)],['R',V(-21,205,-50)],['T',V(-36,165,-45)],['T',V(-66,150,-18)]"),
])
ed('09_ana.js',[("['어깨 프레임 ×2 (기둥 4 + 바닥판 2) + 팔 플랜지 ×2','C',0.55,V(0,360,0)],","['어깨 상자 탭 4 + 팔 플랜지 ×2','C',0.25,V(0,400,0)],")])
ed('12_tables2.js',[
 ("  const sBeam=(Marm*1000/80)/(6*8)+(Marm*1000/2)/(6*206*206/6); // 기둥 2개: 짝힘 (앞뒤 간격 80) → 축력/단면 6×8 + 굽힘 몫 (추정)",
  "  const sBeam=(Marm*1000/189)/(6*50)+(Marm*1000/189)*6/(14*50*50/6); // 탭 2개 (위아래 간격 189): 짝힘 → 탭 인장 + 휨 (추정)"),
 ("['어깨 프레임 기둥 Al 6×8 ×2 (앞뒤 간격 80)',`팔 ${BODY.armOut} kg+1 kg × 2 g + 어깨 구동기 피크 57 N·m = ${f0(Marm)} N·m → 짝힘`,sBeam,'Al 6061-T6 / 100'],",
  "['어깨 상자 탭 Al 6×14×50 ×2 (위아래 간격 189)',`팔 ${BODY.armOut} kg+1 kg × 2 g + 어깨 구동기 피크 57 N·m = ${f0(Marm)} N·m → 짝힘`,sBeam,'Al 6061-T6 / 100'],"),
])
