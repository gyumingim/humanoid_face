ed('04_frames_pelvis.js',[
 ("const sp=[];for(let i=0;i<=8;i++){const t=i/8;sp.push(V(0,lerp(-40,74,t),zs(lerp(-40,74,t))+lerp(-4,8,t)));}","const sp=[];for(let i=0;i<=8;i++){const t=i/8;sp.push(V(0,lerp(-46,22,t),zs(lerp(-46,22,t))+lerp(-2,4,t)));}"),
 ("pBox('리니어 아래 받침 앞 막대',96,24,20,M.alu,'T',V(0,146,22));","pBox('리니어 아래 받침 앞 막대',80,24,20,M.alu,'T',V(0,146,22));"),
 ("""  const ro=kind==='L'?22:r;
  pBox(name+' 가시돌기',spW,spH,spL,M.bone,fr,V(0,-Math.sin(spAng)*spL/2,-ro-4-Math.cos(spAng)*spL/2),{deco:true,vert:true,rot:[-spAng,0,0]},g);
  const tw=kind==='L'?60:kind==='T'?46:40;
  pBox(name+' 가로돌기',tw,6,8,M.bone,fr,V(0,2,-ro-2),{deco:true,vert:true},g);""","""  const ro=kind==='L'?28:r;
  pBox(name+' 가시돌기',spW,spH,spL,M.bone,fr,V(0,-Math.sin(spAng)*spL/2,-ro-4-Math.cos(spAng)*spL/2),{deco:true,vert:true,rot:[-spAng,0,0]},g);
  if(kind!=='L'){const tw=kind==='T'?46:40;pBox(name+' 가로돌기',tw,6,8,M.bone,fr,V(0,2,-ro-2),{deco:true,vert:true},g);}"""),
 ("vertebra('T',124,'L','L5');vertebra('T',152,'L','L4');vertebra('R',192,'L','L3');","vertebra('T',124,'L','L5');vertebra('T',152,'L','L4');"),
])
ed('03_shape.js',[
 ("const ZS=[[-20,-78],[40,-72],[100,-48],[150,-27],[190,-18],[240,-22],[290,-33],[350,-42],[410,-46],[470,-43],[530,-35],[565,-27],[610,-18]];",
  "const ZS=[[-20,-78],[40,-72],[100,-48],[150,-27],[190,-18],[240,-26],[290,-38],[350,-45],[410,-47],[470,-44],[530,-35],[565,-27],[610,-18]];"),
 ("function rdLobe(y){return (y<=418||y>=538)?0:spl([[418,0],[428,26],[440,40],[466,42],[490,39],[508,31],[524,19],[538,0]],1,y);}",
  "function rdLobe(y){return (y<=418||y>=534)?0:spl([[418,0],[428,26],[440,40],[466,41],[488,36],[500,30],[512,21],[524,11],[534,0]],1,y);}"),
 ("return l>0?smax(a,l,14):a;}","return l>0?smax(a,l,22):a;}"),
])
ed('06_dyn.js',[
 ("const o=V(0,0,-1).applyMatrix4(RT);","const o=V(i?-0.75:0.75,0,-0.66).applyMatrix4(RT);"),
 ("['T',V(18,150,-50)],['T',V(20,128,-38)],['P',V(52,112,-30)]","['T',V(21,150,-50)],['T',V(22,128,-40)],['P',V(55,122,-30)]"),
 ("['T',V(-18,150,-50)],['T',V(-20,128,-38)],['P',V(-52,112,-30)]","['T',V(-21,150,-50)],['T',V(-22,128,-40)],['P',V(-55,122,-30)]"),
 ("['C',V(20,300,-38)],['C',V(18,240,-44)],['R',V(14,192,-55)]","['C',V(21,300,-40)],['C',V(21,240,-46)],['R',V(21,192,-56)]"),
 ("['C',V(-20,300,-38)],['C',V(-18,240,-44)],['R',V(-14,192,-55)]","['C',V(-21,300,-40)],['C',V(-21,240,-46)],['R',V(-21,192,-56)]"),
])
ed('04b_specs.js',[
 ("""const BATT=(function(){const z0=-22.65,z1=47.65,y0=228,pitch=21.6,rows=10,cells=[];
  for(let i=0;i<rows;i++)for(const x of[-10.7,10.7])cells.push(V(x,y0+pitch*(i+0.5),(z0+z1)/2));
  return {z0,z1,y0,y1:y0+pitch*rows,cells,""","""const BATT=(function(){const y0=246,pitch=21.6,rows=10,cells=[],rowZ=[];
  for(let i=0;i<rows;i++){const y=y0+pitch*(i+0.5);const zb=Math.max(-23,zs(y)+16+3.4);rowZ.push(zb);for(const x of[-10.7,10.7])cells.push(V(x,y,zb+1.5+35.15));}
  return {z0:Math.min(...rowZ)+1.5,z1:Math.max(...rowZ)+1.5+70.3,rowZ,pitch,y0,y1:y0+pitch*rows,cells,"""),
])
ed('05_chest.js',[
 ("  for(const z of[BATT.z0-1.6,BATT.z1+1.6])pBox('배터리 끝판 '+(z>0?'앞':'뒤'),47,BATT.y1-BATT.y0,3,M.plaGrey,'C',V(0,(BATT.y0+BATT.y1)/2,z));",
  "  BATT.rowZ.forEach((zb,i)=>{const y=BATT.y0+BATT.pitch*(i+0.5);pBox('배터리 끝판 뒤 '+(i+1),47,BATT.pitch,3,M.plaGrey,'C',V(0,y,zb));pBox('배터리 끝판 앞 '+(i+1),47,BATT.pitch,3,M.plaGrey,'C',V(0,y,zb+3+70.3));});"),
 ("pBox('배터리 케이지 옆판 '+sd+' Al 5t',5,BATT.y1-BATT.y0+4,BATT.z1-BATT.z0+10,M.alu,'C',V(s*26.5,(BATT.y0+BATT.y1)/2,(BATT.z0+BATT.z1)/2));",
  "pBox('배터리 케이지 옆판 '+sd+' Al 5t',5,BATT.y1-BATT.y0+4,BATT.z1-BATT.z0+3,M.alu,'C',V(s*26.5,(BATT.y0+BATT.y1)/2,(BATT.z0+BATT.z1)/2));"),
 ("""    pBox('어깨 보 '+sd+' (Al, 플랜지→척추)',100,20,24,M.alu,'C',V(s*80,513,-22));
    pBox('어깨 보 탭 '+sd,5,4,16,M.alu,'C',V(s*126.5,501,-22));""",
  """    // shoulder frame: flange rim clamps outside the box (|z| 36..44), down the side wall, under the box to the battery cage
    for(const zz of[1,-1])pBox('어깨 프레임 기둥 '+sd+(zz>0?' 앞':' 뒤'),6,206,8,M.alu,'C',V(s*126.5,393,zz*40));
    pBox('어깨 프레임 바닥판 '+sd,100,8,88,M.alu,'C',V(s*79,275,0));"""),
 ("pTube('목 기둥 Al Ø24 (속 Ø20 = 머리 배선)',[c0(540),V(0,566,-26),V(0,594,-14)],12,M.alu,'C');","pTube('목 기둥 Al Ø24 (속 Ø20 = 머리 배선)',[c0(540).add(V(0,0,10)),V(0,566,-19),V(0,594,-12)],12,M.alu,'C');"),
 ("const pts=[V(26*s,512,-4),V(28*s,530,-14),V(28*s,556,-16),V(28*s,588,-12)];\n    const d=pTube((s<0?'흡기':'배기')+' 덕트 Ø26',pts,13,","const pts=[V(26*s,514,-4),V(29*s,532,-14),V(29*s,556,-16),V(29*s,588,-12)];\n    const d=pTube((s<0?'흡기':'배기')+' 덕트 Ø28',pts,14,"),
 ("label('흡기 덕트 Ø26 (목 왼쪽, 머리 피부 이음 틈으로)',d);else label('배기 덕트 Ø26 (목 오른쪽)',d);","label('흡기 덕트 Ø28 (목 왼쪽, 머리 피부 이음 틈으로)',d);else label('배기 덕트 Ø28 (목 오른쪽)',d);"),
 ("const inBox=sstep(272,290,y)*(1-sstep(492,506,y));\n  return 13+11*sstep(1.6,2.5,a)+(1-inBox)*((10*sstep(380,450,y)+10*sstep(450,510,y))*lat)-inBox*lat*4+8*sstep(470,530,y)*(1-lat)+8*(1-sstep(250,320,y))*sstep(1.4,2.2,a);};",
  "return 12+11*sstep(1.6,2.5,a)+8*sstep(470,530,y)*(1-lat)+8*(1-sstep(250,320,y))*sstep(1.4,2.2,a);};\nconst inBoxZone=p=>Math.abs(p.x)>BOXR.x0-6&&Math.abs(p.z)<BOXR.z+8&&p.y>BOXR.y0-8&&p.y<BOXR.y1+8;"),
 ("""    const bony=[];for(let i=0;i<=16;i++)bony.push(ribPath(k,s,tb*i/16));
    const rm=pTube('갈비뼈 '+k+sd,bony.slice(1),k<=2?4.5:4,M.bone,'C',{rib:true,deco:true});if(k===6&&s>0)label('갈비뼈 (PLA, 피부 받침)',rm,bony[10].clone());""",
  """    const bony=[];for(let i=1;i<=32;i++)bony.push(ribPath(k,s,tb*i/32));
    // ribs stop at the shoulder reserve box (side wall there = arm-module housing + shoulder frame)
    const segs=[[]];bony.forEach(p=>{if(inBoxZone(p)){if(segs[segs.length-1].length)segs.push([]);}else segs[segs.length-1].push(p);});
    segs.filter(g=>g.length>=3).forEach((g,gi)=>{const rm=pTube('갈비뼈 '+k+sd+(gi?' 앞':''),g,k<=2?4.5:4,M.bone,'C',{rib:true,deco:true});if(k===6&&s>0&&gi===0)label('갈비뼈 (PLA, 피부 받침; 어깨 상자 구간은 끊김)',rm,g[Math.floor(g.length/2)].clone());});"""),
 ("clav.push(wallPt(lerp(507,515,t),s*lerp(0.2,1.38,t),lerp(8,9,t)));","clav.push(wallPt(lerp(507,513,t),s*lerp(0.2,1.30,t),lerp(8,11,t)));"),
 ("const spn=[wallPt(452,s*(Math.PI-0.47),9),wallPt(478,s*(Math.PI-0.95),8),wallPt(500,s*(Math.PI-1.4),9.5),wallPt(511,s*1.62,11)];","const spn=[wallPt(452,s*(Math.PI-0.47),9),wallPt(478,s*(Math.PI-0.95),8),wallPt(498,s*(Math.PI-1.22),9.5)];"),
])
ed('09_ana.js',[
 ("const kF=SKINRES.f*f/50,kS=SKINRES.s*s/25; // skin resists bending (always opposes) → adds to the load\n    const QF=gF+kF,QS=gS+kS;",
  "const kF=SKINRES.f*Math.abs(f)/50,kS=SKINRES.s*Math.abs(s)/25; // skin resists moving away from upright; worst case: adds to |gravity| (보수적)\n    const QF=gF+Math.sign(gF||1)*kF,QS=gS+Math.sign(gS||1)*kS;"),
 ("['어깨 보 ×2 + 팔 플랜지 ×2','C',0.45,V(0,490,-12)],","['어깨 프레임 ×2 (기둥 4 + 바닥판 2) + 팔 플랜지 ×2','C',0.55,V(0,360,0)],"),
])
ed('12_tables2.js',[
 ("  const sBeam=Marm*1000/(24*20*20/6);","  const sBeam=(Marm*1000/80)/(6*8)+(Marm*1000/2)/(6*206*206/6); // 기둥 2개: 짝힘 (앞뒤 간격 80) → 축력/단면 6×8 + 굽힘 몫 (추정)"),
 ("['어깨 보 Al 20×24 (그림)',`팔 ${BODY.armOut} kg+1 kg × 2 g + 어깨 구동기 피크 57 N·m = ${f0(Marm)} N·m`,sBeam,'Al 6061-T6 / 100'],",
  "['어깨 프레임 기둥 Al 6×8 ×2 (앞뒤 간격 80)',`팔 ${BODY.armOut} kg+1 kg × 2 g + 어깨 구동기 피크 57 N·m = ${f0(Marm)} N·m → 짝힘`,sBeam,'Al 6061-T6 / 100'],"),
 ("const shW=2*Math.max(...[495,500,505,510].map(","const shW=2*Math.max(...[505,508,512].map("),
 ("['어깨 폭 (피부, 견봉 바깥 y~505)'","['어깨 폭 (피부, 견봉 높이 y 505~512)'"),
])
