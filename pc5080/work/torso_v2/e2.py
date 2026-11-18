ed('05_chest.js',[
 ("    resBox('어깨 예약 상자 '+sd+' (팔 모듈: 굽힘·벌림 하모닉 + 중력보상 스프링)',BOXR.x1-BOXR.x0,BOXR.y1-BOXR.y0,2*BOXR.z,'C',V(s*(BOXR.x0+BOXR.x1)/2,(BOXR.y0+BOXR.y1)/2,0),'hand3d_progress 19:20');",
  """    const bx=resBox('어깨 예약 상자 '+sd+' (팔 모듈: 굽힘·벌림 하모닉 + 중력보상 스프링)',BOXR.x1-BOXR.x0,BOXR.y1-BOXR.y0,2*BOXR.z,'C',V(s*(BOXR.x0+BOXR.x1)/2,(BOXR.y0+BOXR.y1)/2,0),'hand3d_progress 19:20');
    PARTS[PARTS.length-1].noSkin=true;
    // actual hand3d shapes inside the box (for the skin check only): two harmonic drives Ø70×68
    resCyl('팔 하모닉 굽힘 '+sd+' (hand3d Ø70×68)',35,68,'C',V(s*90,466,0),'x','hand3d 19:20');PARTS[PARTS.length-1].inBox=true;
    resCyl('팔 하모닉 벌림 '+sd+' (hand3d Ø70×68)',35,68,'C',V(s*90,388,0),'x','hand3d 19:20');PARTS[PARTS.length-1].inBox=true;"""),
])
ed('10_chk.js',[
 ("    if(W[i].c.distanceTo(W[j].c)>A.br+B.br+TOL)continue;if(A.res&&B.res)continue;",
  "    if(W[i].c.distanceTo(W[j].c)>A.br+B.br+TOL)continue;if(A.res&&B.res)continue;if(A.inBox||B.inBox)continue; // box itself stands for its contents in C1"),
 ("  PARTS.forEach((o,i)=>{const pts=o.pts;let bad=0,worst=1e9;","  PARTS.forEach((o,i)=>{if(o.noSkin)return;const pts=o.pts;let bad=0,worst=1e9;"),
 (" [/^팔 플랜지/,/^어깨 예약 상자/,'플랜지는 상자의 바깥면 (hand3d 정의)'],",
  " [/^팔 플랜지/,/^어깨 예약 상자/,'플랜지는 상자의 바깥면 (hand3d 정의)'],[/^어깨 프레임 기둥/,/^팔 플랜지/,'플랜지 테두리 볼트'],[/^어깨 프레임 바닥판/,/^(어깨 프레임 기둥|배터리 케이지 옆판)/,'볼트'],"),
])
ed('08_deform.js',[
 ("const FOLD={y:[150,245],w:18,zoneA:60,zoneB:320,on:true};","const FOLD={y:[150,245],w:26,zoneA:60,zoneB:320,on:true,cu:0.78};"),
 ("""      const S0=RS[iB*NT+j],E=S0-L;if(Math.abs(E)<0.8)continue;
      const sf=FOLD.y.map(yf=>{const i=rowY.findIndex(y=>y>=yf);return RS[i*NT+j];});
      const dl=E/2,mw=FOLD.w+Math.max(0,dl);const H=E>0?(2/Math.PI)*Math.sqrt(FOLD.w*dl)*1.15:0;""",
  """      const S0=RS[iB*NT+j];if(Math.abs(S0-L)<0.8)continue;
      // uniform in-plane compression down to cu (silicone fine wrinkles / thickening, 가정); the rest gathers into the 2 fold lines
      const cu=Math.max(FOLD.cu,Math.min(1,L/S0)),E=S0*cu-L; // E in compressed-material units
      const sf=FOLD.y.map(yf=>{const i=rowY.findIndex(y=>y>=yf);return RS[i*NT+j]*cu;});
      const dl=E/2,mw=FOLD.w+Math.max(0,dl);const H=E>0.5?(2/Math.PI)*Math.sqrt(FOLD.w*dl):0;"""),
 ("""        if(E>0){lt=s;let u=-1;""","""        if(S0>L){const sc=s*cu;lt=sc;let u=-1;const s_=sc;"""),
 ("""for(let f=0;f<2;f++){const s0=sf[f]-mw/2,s1=sf[f]+mw/2;if(s>=s1)lt-=(mw-FOLD.w);else if(s>s0){lt-=(s-s0)*(1-FOLD.w/mw);u=(s-s0)/mw;}}""",
  """if(E>0.5)for(let f=0;f<2;f++){const s0=sf[f]-mw/2,s1=sf[f]+mw/2;if(s_>=s1)lt-=(mw-FOLD.w);else if(s_>s0){lt-=(s_-s0)*(1-FOLD.w/mw);u=(s_-s0)/mw;}}"""),
])
