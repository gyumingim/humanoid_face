def ed(p,reps):
    s=open(p,encoding='utf8').read()
    for a,b in reps:
        assert a in s,(p,a[:70]); s=s.replace(a,b)
    open(p,'w',encoding='utf8').write(s)
ed('src/07_check.js',[
("const FORE_BODIES=/아래팔|손목링|캐리지|^손$/;",
"""const FORE_BODIES=/아래팔|손목링|캐리지|^손$/;
// palm skin in the hand frame at rest (the palm is rigid with the hand; only its wrist edge is LBS-blended and folds at large wrist angles)
let PALM_REST=null;function sdPalm(p){if(!PALM_REST){const L=LBSN.palm;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(L.loc),3));g.setIndex(L.m.geometry.index);g.computeVertexNormals();
  const n=g.attributes.position.count,P=g.attributes.position.array,N=g.attributes.normal.array;const cs=6,grid=new Map();const key=(x,y,z)=>x+','+y+','+z;for(let i=0;i<n;i++){const k=key(Math.floor(P[i*3]/cs),Math.floor(P[i*3+1]/cs),Math.floor(P[i*3+2]/cs));let a=grid.get(k);if(!a)grid.set(k,a=[]);a.push(i);}PALM_REST={P,N,grid,cs,key};}
  return sdCover(PALM_REST,hand.worldToLocal(p.clone()));}"""),
("      if(isF){const fk=fingerKeyOf(o);const pal=get('palm');let s=/엄지/.test(o.body)?sdThumbA(_v):fk?sdFingerKey(_v,fk):99;if(pal)s=Math.min(s,sdCover(pal,_v));w=Math.max(w,s+mg);continue;}",
 "      if(isF){const fk=fingerKeyOf(o);let s=/엄지/.test(o.body)?sdThumbA(_v):fk?sdFingerKey(_v,fk):99;s=Math.min(s,sdPalm(_v));w=Math.max(w,s+mg);continue;}\n      if(o.body==='손'||o.body==='차동 풀리'){const s=Math.min(sdPalm(_v),sdFore(_v),sdThumbA(_v));w=Math.max(w,s+mg);continue;}"),
("    let s=Math.min(sdFore(p),sdThumbA(p));for(const f of FINGERS){if(s<-6)break;s=Math.min(s,sdFingerKey(p,f.key));}for(const cv of C){if(s<-6)break;s=Math.min(s,sdCover(cv,p));}",
 "    let s=Math.min(sdFore(p),sdThumbA(p),sdPalm(p));for(const f of FINGERS){if(s<-6)break;s=Math.min(s,sdFingerKey(p,f.key));}"),
])
ed('src/10_ui.js',[
("  {const Fw=2*WRR.Fc;R.push(['손목 줄 바퀴 링 2.2×1.1 (줄 2개 감김, 굽힘 추정)',`${Fw.toFixed(0)} N`,Fw*10/(2.2*1.1**2/6)/8,'6061 / 150',150]);}",
 "  {const Fw=2*WRR.Fc;R.push(['손목 줄 바퀴 = 굽힘 핀 보스 (핀 Ø4 지압, 폭 2.2)',`${Fw.toFixed(0)} N`,Fw/(4*2.2),'6061 / 150',150]);}"),
("   const Lp=f.L[0],E=69000,Ip=(2*hy)*0.75**3/12;const Pcr=Math.PI**2*E*Ip/(4*Lp*Lp);R.push(['중지 옆판 1장 좌굴 (외팔, 길이 '+Lp.toFixed(0)+' mm)',`줄 장력 ${(TIPR[1].T/2).toFixed(0)} N / 판`,(TIPR[1].T/2)/(2*hy*0.75),'좌굴 한계 '+(Pcr/(2*hy*0.75)).toFixed(0)+' MPa',Pcr/(2*hy*0.75)]);}",
 "   const Lp=f.L[0],E=69000,Ip=2*(2*hy)*0.75*zc*zc;const Pcr=Math.PI**2*E*Ip/(4*Lp*Lp);const lev=Math.hypot(f.fb1.b[0],f.fb1.b[1]);const Fl=F10*(f.L[1]+f.L[2])/(lev*0.8);R.push(['중지 옆판 2장 좌굴 (핀·스페이서로 묶임 가정, 외팔 '+Lp.toFixed(0)+' mm)',`링크 힘 ${Fl.toFixed(0)} N`,Fl/(2*2*hy*0.75),'좌굴 한계 '+(Pcr/(2*2*hy*0.75)).toFixed(0)+' MPa',Pcr/(2*2*hy*0.75)]);}"),
])
