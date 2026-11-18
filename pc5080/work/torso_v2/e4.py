ed('08_deform.js',[
 ("""      const dl=E/2,mw=FOLD.w+Math.max(0,dl);const H=E>0.5?(2/Math.PI)*Math.sqrt(FOLD.w*dl):0;""",
  """      const dl=E/2,mw=FOLD.w+Math.max(0,dl);let H=0,tab=null;const NB=24;
      if(E>0.5){const w=FOLD.w;const arc=h=>{let s=0,px=0,py=0;for(let q=1;q<=NB;q++){const x=q/NB*w,y=h*sq(Math.sin(Math.PI*q/NB));s+=Math.hypot(x-px,y-py);px=x;py=y;}return s;};
        let lo=0,hi=mw;for(let it=0;it<30;it++){const m=(lo+hi)/2;if(arc(m)<mw)lo=m;else hi=m;}H=(lo+hi)/2; // fold height so that the bump arc = gathered skin length
        tab=[0];let s=0,px=0,py=0;for(let q=1;q<=NB;q++){const x=q/NB*w,y=H*sq(Math.sin(Math.PI*q/NB));s+=Math.hypot(x-px,y-py);tab.push(s);px=x;py=y;}}
      const bandXY=u=>{const aa=u*tab[NB];let q=1;while(q<NB&&tab[q]<aa)q++;const t=(aa-tab[q-1])/Math.max(1e-9,tab[q]-tab[q-1]);const xq=(q-1+t)/NB;return [xq*FOLD.w,H*sq(Math.sin(Math.PI*xq))];};"""),
 ("""if(s_>=s1)lt-=(mw-FOLD.w);else if(s_>s0){lt-=(s_-s0)*(1-FOLD.w/mw);u=(s_-s0)/mw;}}
          if(u>=0)hb=H*sq(Math.sin(Math.PI*u));}""",
  """if(s_>=s1)lt-=(mw-FOLD.w);else if(s_>s0){u=(s_-s0)/mw;const bxy=bandXY(u);lt-=(s_-s0)-bxy[0];hb=bxy[1];}}}"""),
])
ed('03_shape.js',[
 ("[485,149, 74, 83,-7,2.25],[505,139, 63, 75,-10,2.1]","[485,151, 80, 84,-7,2.3],[505,141, 66, 76,-10,2.15]"),
])
ed('05_chest.js',[("lerp(9.5,13,t)));","lerp(10.5,14,t)));")])
ed('06_dyn.js',[
 ("['C',V(31,300,-14)],['C',V(22,262,-34)],['R',V(21,205,-50)],['T',V(36,165,-45)],['T',V(66,150,-18)]","['C',V(31,302,-18)],['C',V(31,283,-30)],['C',V(30,250,-38)],['R',V(30,205,-50)],['T',V(40,165,-45)],['T',V(66,150,-18)]"),
 ("['C',V(-31,300,-14)],['C',V(-22,262,-34)],['R',V(-21,205,-50)],['T',V(-36,165,-45)],['T',V(-66,150,-18)]","['C',V(-31,302,-18)],['C',V(-31,283,-30)],['C',V(-30,250,-38)],['R',V(-30,205,-50)],['T',V(-40,165,-45)],['T',V(-66,150,-18)]"),
])
ed('10_chk.js',[(" [/^늑연골 1/,/^쇄골/,'흉쇄관절 부근 접촉'],"," [/^늑연골 1/,/^쇄골/,'흉쇄관절 부근 접촉'],[/^(리니어|팔) 배선/,/^BMS·드라이버 보드/,'커넥터'],")])
