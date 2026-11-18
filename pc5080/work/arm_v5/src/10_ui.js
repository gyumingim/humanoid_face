
// ================= tables =================
let TIPR=null,WRR=null,SHR=null,WL=null,STR=null;
const okc=(ok,t1,t2)=>`<td class="${ok?'ok':'bad'}">${ok?(t1||'통과'):(t2||'실패')}</td>`;
function computeStatic(){computeBOM();TIPR=tipForces();CABR=cableStudy();stretchStudy();twistStudy();WRR=wristStudy();WL=worstLoads();SHR=shapeStudy();STR=stressRows();}
function stressRows(){const R=[];const f=FINGERS[1];
  const F10=Math.max(10,TIPR[1].f0);
  [[0,'기절골'],[1,'중절골']].forEach(([i,n])=>{const hy=plateHy(i?f.rS[1]:f.rS[0]*0.98);const I=2*0.75*(2*hy)**3/12;const Mb=F10*(f.L.slice(i).reduce((a,b)=>a+b,0));R.push([`중지 ${n} 옆판 알루미늄 6061 2×0.75×${(2*hy).toFixed(1)} (손바닥 방향)`,`손끝 ${F10.toFixed(0)} N`,Mb*hy/I,'6061 / 150',150]);});
  {const hy=plateHy(f.rS[0]*0.98);const zc=2.875;const I=2*((2*hy)*0.75**3/12+(2*hy)*0.75*zc*zc);const Mb=5*(f.L[0]+f.L[1]+f.L[2]);R.push(['중지 기절골 옆판 옆 하중 (옆으로 5 N, 가정)','5 N',Mb*(zc+0.375)/I,'6061 / 150',150]);
   const Lp=f.L[0],E=69000,Ip=2*(2*hy)*0.75*zc*zc;const Pcr=Math.PI**2*E*Ip/(4*Lp*Lp);const lev=Math.hypot(f.fb1.b[0],f.fb1.b[1]);const Fl=F10*(f.L[1]+f.L[2])/(lev*0.8);R.push(['중지 옆판 2장 좌굴 (핀·스페이서로 묶임 가정, 외팔 '+Lp.toFixed(0)+' mm)',`링크 힘 ${Fl.toFixed(0)} N`,Fl/(2*2*hy*0.75),'좌굴 한계 '+(Pcr/(2*2*hy*0.75)).toFixed(0)+' MPa',Pcr/(2*2*hy*0.75)]);}
  FINGERS.forEach(fg=>{const lev=Math.hypot(fg.fb1.b[0],fg.fb1.b[1]);const tP=F10*(fg.L[1]+fg.L[2]);const Fc=tP/(lev*0.8);R.push([`${fg.name} 링크1 강 1.2×3 / 핀 Ø2`,`${Fc.toFixed(0)} N`,Fc/(1.2*3),'강 / 150',150,Fc/(Math.PI*1*1)]);});
  // gimbal frame top/bottom bars: two wrist cables at full carriage force, beam span 2·hz
  {const Tw=2*WRR.Fc;const b=FRAME.t,h=FRAME.hy-FRAME.iy;const Mb=Tw*2*FRAME.hz/4;R.push(['손목 틀 위아래 막대 7075 '+b+'×'+h.toFixed(1),`줄 2개 ${Tw.toFixed(0)} N`,Mb*(h/2)/(b*h**3/12),'7075 / 250',250]);}
  {const Fw=(BOMR.g['손']+1)*G*3+2*WRR.Fc;R.push(['손목 핀 Ø4 강 (전단, 4개 중 2개 부담)',`${Fw.toFixed(0)} N`,Fw/2/(Math.PI*4),'강 / 150',150]);}
  {const Fw=2*WRR.Fc;R.push(['손목 줄 바퀴 = 굽힘 핀 보스 (핀 Ø4 지압, 폭 2.2)',`${Fw.toFixed(0)} N`,Fw/(4*2.2),'6061 / 150',150]);}
  // elbow pin: hub fills the clevis span (45 mm) → uniformly loaded simply supported pin, M = F·L/8 (no arbitrary share factor)
  {const Fb=(WL.elbow[0]+WL.elbow[1]*ALPHA)/0.014;const Fw=(BOMR.g['손']+BOMR.g['아래팔']+1)*G;const F=Fw+Fb;R.push(['팔꿈치 축 Ø8 강 굽힘 (등분포, 지간 45)',`${F.toFixed(0)} N (무게 ${Fw.toFixed(0)} + 벨트 ${Fb.toFixed(0)})`,(F*45/8)/(Math.PI*8**3/32),'강 / 300',300]);
   R.push(['팔꿈치 축 Ø8 전단 (2면)',`${F.toFixed(0)} N`,F/2/(Math.PI*16),'강 / 150',150]);}
  {const Mf=(BOMR.g['손']+1.0)*G*300;const e=faEnv(-200);const a=e.a-4,b=e.b-4,tw=2;const I=Math.PI/4*(a*b**3-(a-tw)*(b-tw)**3);R.push(['아래팔 셸 PLA 2 mm (팔꿈치 쪽)','손+1 kg, 300 mm',Mf*b/I,'PLA / 20',20]);}
  {const Mf=(BOMR.g['손']+BOMR.g['아래팔']+1.0)*G*420;const I=2*Math.PI/64*(10**4-8**4)+2*Math.PI*(10**2-8**2)/4*12**2;R.push(['위팔 카본관 Ø10×8 ×2 (굽힘)','팔 수평+1 kg',Mf*16/I,'카본 / 300',300]);}
  {const T=XC_USE*XC.stall5/(R_SPC/1000);R.push(['손가락 줄 UHMWPE Ø1.0 (인장 @5 V 50%, 스풀 심 r2: D/d 4 — 굽힘 피로 위험, 가정)',`${T.toFixed(0)} N`,T/(Math.PI*0.25),'파단 '+(CABLE.brk/(Math.PI*0.25)).toFixed(0)+' (안전율 '+(CABLE.brk/T).toFixed(1)+')',CABLE.brk/(Math.PI*0.25)/3]);}
  return R;}
function updateTables(){if(!TIPR)return;
  // 1 cables through the wrist
  const C=CABR;let h='<table><tr><th>줄 (손목 통과)</th><th>ΔL 최대</th><th>보정 전°</th><th>보정 후 잔차</th><th>표류°</th><th>손목 굽힘°</th><th>r8 맞음</th></tr>';
  C.rows.forEach(r=>{h+=`<tr><td>${r.n}</td><td>${r.dL.toFixed(2)}</td><td>${r.raw.toFixed(1)}</td><td>${r.res.toFixed(3)}</td><td class="${r.drift<=2?'ok':'bad'}">${r.drift.toFixed(2)}</td><td>${r.bend.toFixed(0)}</td><td class="${r.fit?'ok':'bad'}">${r.fit?'예':'아니오'}</td></tr>`;});
  h+=`</table><div class="note">시스 없음. 손가락 줄 6가닥이 손목 두 축 교점의 2×3 빗(간격 3 mm: 축에서 ≤1.5 / ≤3 mm)을 지남. ΔL = 그린 경로(스풀→롤러→아일릿판→빗→손 아일릿) 길이 변화, 꺾이는 곳은 감김 반경 r8 (손목) / r2.5 (롤러) 원호로 계산 (손목 격자 5×5, 굽힘 −55…70 × 옆굽힘 −20…30). 보정 = 서보가 5×5 표(쌍선형)로 미리 감음, 잔차 = 11×11 격자에서 표와의 차. 표류 = 잔차 / MCP 풀리 r${RF}. 실제 마찰·늘어남은 안 넣음 (가정).<br>
  줄끼리 최소 간격 (손목 5×5, 표면): <b class="${C.clear>=0.5?'ok':'bad'}">${C.clear.toFixed(2)} mm</b> (${C.clearN}). 줄 고체 관통 ${C.hit}${C.hit?' ('+C.hitN.slice(0,4).join(', ')+')':''}, 피부 밖·얕음 ${C.out}${C.out?' ('+Object.keys(C.outN).slice(0,4).join(', ')+')':''}.<br>
  엄지 CMC 움직임에 따른 줄 길이 변화 (3×3, 소프트웨어 보정 대상): MCP 줄 ${C.th.tflex[0].toFixed(1)}…${C.th.tflex[1].toFixed(1)}, CMC A ${C.th.tA[0].toFixed(1)}…${C.th.tA[1].toFixed(1)}, CMC B ${C.th.tB[0].toFixed(1)}…${C.th.tB[1].toFixed(1)} mm (자기 축 감김 제외). MCP 줄은 CMC 십자 블록 가운데 Ø3 구멍(교점)을 지남.</div>`;
  document.getElementById('cableTbl').innerHTML=h;updateV5Tables();
  // 2 tip force
  let f='<table><tr><th>손가락</th><th>줄 N</th><th>효율</th><th>편 0°</th><th>30°</th><th>60°</th><th>90°</th><th>손목70° 0°</th><th>연속25%</th><th>6 V 참고</th><th>판정 (5 V)</th></tr>';
  const lim={검지:9,중지:9,엄지:12};const rl=TIPR.filter(r=>r.n==='약지'||r.n==='소지');const rlSum=rl.reduce((a,r)=>a+r.f0,0);
  TIPR.forEach(r=>{const L=lim[r.n];const ok=L?r.f0>=L:rlSum>=9;f+=`<tr><td>${r.n}</td><td>${r.T.toFixed(0)}</td><td>${r.eff.toFixed(2)}</td><td>${r.f0.toFixed(1)}</td><td>${r.f30.toFixed(1)}</td><td>${r.f60.toFixed(1)}</td><td>${isNaN(r.f90)?'-':r.f90.toFixed(1)}</td><td>${r.w0.toFixed(1)}</td><td>${r.c0.toFixed(1)}</td><td>${r.f6.toFixed(1)}</td>${okc(ok)}</tr>`;});
  f+=`</table><div class="note">손끝 힘 = (줄 장력 × MCP 풀리 r${RF} − 복귀 스프링 토크) / (MCP 1 rad 당 패드 점 이동 = 4절 연동 자코비안, 수치 미분). <b>v5 기준 = 5 V (권장 전압)</b>: 줄 장력 = ${XC.name} 정지토크 ${XC.stall5} N·m (5 V) × ${XC_USE*100}% / 줄 중심 반경 r${R_SPC} (스풀 심 r${R_SP} + 줄 Ø1 반; D/d 4 → 굽힘 피로 위험, 시험 필요) × 경로 효율 (롤러 ${FRIC.roller}, 아일릿 e^(−${FRIC.mu}·꺾임각) — 가정). 약지·소지: 서보 1개 + 손바닥 차동 풀리 → 둘이 같이 누를 때 각 절반 (합 ${rlSum.toFixed(1)} N, 하나만 닿으면 그쪽에 전부). 복귀 스프링: ${RSPR.name}. 연속 = 정지 ${XC_CONT*100}%.<br>
  6 V 열은 참고 (입력 상한, 판정에 안 씀). 주먹 시간 (0→95°, 무부하): 스풀 ${TIPR.fist.spoolDeg.toFixed(0)}° / 81 rpm (5 V) = <b>${TIPR.fist.t5.toFixed(2)} s</b> (6 V ${TIPR.fist.t.toFixed(2)} s; 약지·소지 한쪽이 막히면 5 V ${TIPR.fist.tRL.toFixed(2)} s).</div>`;
  document.getElementById('forceTbl').innerHTML=f;
  // 3 wrist
  const W=WRR,need=2*(WL.wflex[0]+WL.wflex[1]*ALPHA),needD=2*(WL.wdev[0]+WL.wdev[1]*ALPHA);
  document.getElementById('wristTbl').innerHTML=`<table><tr><th>축</th><th>최소 모멘트 팔</th><th>능력 (60%)</th><th>필요×2</th><th>판정</th></tr>
   <tr><td>굽힘 (+/−)</td><td>${W.minArmF.toFixed(1)} mm</td><td>${W.cap.fp.toFixed(2)} / ${W.cap.fn.toFixed(2)}</td><td>${need.toFixed(2)}</td>${okc(W.capFl>=need,'통과','부족')}</tr>
   <tr><td>옆굽힘 (+/−)</td><td>${W.minArmD.toFixed(1)} mm</td><td>${W.cap.dp.toFixed(2)} / ${W.cap.dn.toFixed(2)}</td><td>${needD.toFixed(2)}</td>${okc(W.capDv>=needD,'통과','부족')}</tr></table>
   <div class="note">손목 = 7075 카르단 틀 (창 ${2*FRAME.iz}×${2*FRAME.iy}) + 손 쪽 줄 바퀴 2개 (r${WHEEL.rc}, 엄지쪽·새끼쪽) + 대각 줄 4개. 구동: ${N20.name} (${N20.spec}) + ${SCREW.name} ×2, 캐리지 힘 ${W.Fc.toFixed(0)} N (정지 ${SCREW.use*100}%). 캐리지 1개 = 대각 한 쌍 (A 직접, B 는 아이들러 넘어 되돌림). 캐리지 위치 ${W.xc[0].toFixed(1)}…${W.xc[1].toFixed(1)} mm (가능 −51…−24.5), B 줄 남는 길이 ${W.slack[0].toFixed(1)}…${W.slack[1].toFixed(1)} mm → 캐리지 안 스프링 텐셔너 행정. 무부하 굽힘 전 범위 ${W.tFull.toFixed(1)} s (${W.v.toFixed(1)} mm/s) — 느림, 손 흔들기는 아래팔 회전으로. 스크류 자체 잠김 → 전원 없이 손 무게 버팀. 줄 안전율 ${W.sf.toFixed(1)} (${CABLE_W.name}).</div>`;
  // torque table (no gravity springs in v4)
  const cur=jointLoads(false,document.getElementById('ckLoad').checked);
  const CAP={sflex:[ACTS.HD70.rated,ACTS.HD70.peak],sabd:[ACTS.HD70.rated,ACTS.HD70.peak],srot:[6,17],elbow:[6*ELB_BELT,17*ELB_BELT],pron:[0.5*XC.stall*PRON_GEAR,XC.stall*PRON_GEAR],wflex:[W.capFl,W.capFl/SCREW.use],wdev:[W.capDv,W.capDv/SCREW.use]};
  let t='<table><tr><th>관절</th><th>현재</th><th>최악 정적</th><th>+가속</th><th>×2</th><th>연속/피크</th><th>판정</th></tr>';
  const rowT=(n,tc,w,acc,cap)=>{const need=w+acc;let cls='ok',txt='OK';if(cap[1]<2*need){cls='bad';txt='부족';}else if(cap[0]<need){cls='warn';txt='연속 부족';}
    return `<tr><td>${n}</td><td>${tc}</td><td>${w.toFixed(2)}</td><td>${acc.toFixed(2)}</td><td>${(2*need).toFixed(1)}</td><td>${cap[0].toFixed(1)}/${cap[1].toFixed(1)}</td><td class="${cls}">${txt}</td></tr>`;};
  cur.forEach(({j,t:tc})=>{const [w,I]=WL[j.k];t+=rowT(j.n,tc.toFixed(2),w,I*ALPHA,CAP[j.k]);});
  t+=rowT('어깨 굽힘 구동기 (베벨 연동: 굽힘+벌림)','-',WL.bevel[0],WL.bevel[1]*ALPHA,CAP.sflex);
  t+=`</table><div class="note">N·m. 최악 = 팔 쭉 편 수평 + 1 kg. 가속 = 점질량 관성 × α ${ALPHA} rad/s² (가정). 질량은 부품표 합 (손 ${BOMR.g['손'].toFixed(2)}, 아래팔 ${BOMR.g['아래팔'].toFixed(2)}, 위팔 ${BOMR.g['위팔'].toFixed(2)} kg). 어깨: ${ACTS.HD70.name} ×2 (몸통 안).<br>
  <b>중력보상 없음 (v4)</b>: v3 의 축별 캠·스프링은 식이 틀려 (굽힘축은 sin(굽힘)·cos(벌림), 벌림축은 cos(굽힘)·sin(벌림) 이어야 함) 잔여 184–199% 로 없는 것보다 나빴고, 옳은 식의 이상적 보상기도 팔꿈치 90°에서 잔여 42% (내 측정) → 삭제. 하모닉 정격 ${ACTS.HD70.rated} N·m 가 최악(정적+가속)보다 큼. 베벨 연동: 벌림 반력이 굽힘 구동기에 더해짐 → 굽힘 구동기 최악 = |굽힘|+|벌림| (어깨 격자 굽힘 −30…160 × 벌림 0…150 × 팔꿈치 0/90, +1 kg; 최악 자세 ${WL.bevel[2]}). 전원 꺼짐 때 팔 처짐은 하모닉 입력축 전자 브레이크로 (추가 예정, 그림 없음). 아래팔 회전: XC330 + 기어 ${PRON_GEAR}:1.</div>`;
  document.getElementById('torqueTbl').innerHTML=t;
  let s='<table><tr><th>부품 (그림 단면)</th><th>하중</th><th>응력 MPa</th><th>재료/허용</th><th>판정</th></tr>';
  STR.forEach(r=>{s+=`<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2].toFixed(1)}${r[5]?' / 핀 '+r[5].toFixed(0):''}</td><td>${r[3]}</td>${okc(r[2]<r[4]&&(!r[5]||r[5]<150),'OK','NG')}</tr>`;});
  s+='</table><div class="note">단면은 그린 치수. 허용 응력·재료값은 가정. 손가락 뼈판은 알루미늄 6061 0.75 mm 2장. 피로·충격·체결 미검토. 응력은 정지 50% 기준 (정지 100% 면 2배).</div>';document.getElementById('stressTbl').innerHTML=s;
  let b='<table><tr><th>묶음</th><th>kg</th></tr>';Object.entries(BOMR.g).forEach(([k,v])=>b+=`<tr><td>${k}</td><td>${v.toFixed(3)}</td></tr>`);
  const arm=['손','아래팔','위팔','어깨'].reduce((a,k)=>a+(BOMR.g[k]||0),0);b+=`<tr><td><b>팔 (손+아래팔+위팔+어깨)</b></td><td class="${arm<=2.8?'ok':'bad'}">${arm.toFixed(3)}</td></tr>`;
  const big=BOMR.items.filter(i=>i.m>0.012).sort((a,c)=>c.m-a.m).slice(0,22);b+='</table><div class="note">큰 항목: '+big.map(i=>`${i.n} ${(i.m*1000).toFixed(0)} g (${i.src})`).join(' · ')+'. 출력물 밀도 PLA 1.24×채움 0.6, 피부 실리콘 1.1 g/cm³ × 3 mm (가정). 기준: 아래팔 ≤0.65, 팔 ≤2.8 kg.</div>';document.getElementById('bomTbl').innerHTML=b;
  const sh=SHR;document.getElementById('shapeTbl').innerHTML=`<table><tr><th>항목</th><th>값</th><th>목표</th><th></th></tr>
   <tr><td>아래팔 최대 둘레</td><td>${sh.maxC.toFixed(0)} mm @ ${(100*sh.maxAt).toFixed(0)}%</td><td>≤245 @ 25–35% (여성, 가정)</td>${okc(sh.maxC<=245&&sh.maxAt>=0.25&&sh.maxAt<=0.35)}</tr>
   <tr><td>손목 둘레</td><td>${sh.wristC.toFixed(0)} mm</td><td>145–155 (여성, 가정)</td>${okc(sh.wristC>=145&&sh.wristC<=155)}</tr>
   <tr><td>최대 이후 단조 감소</td><td>${sh.mono?'예':'아니오'}</td><td>예</td>${okc(sh.mono)}</tr>
   <tr><td>아래팔 단면 급변 (5 mm 당)</td><td>${sh.step.toFixed(2)} mm @ x ${sh.stepAt}</td><td>≤ 2</td>${okc(sh.step<=2)}</tr>
   <tr><td>위팔 끝 급변 (5 mm 당)</td><td>${sh.uaStep.toFixed(2)} mm</td><td>≤ 2</td>${okc(sh.uaStep<=2)}</tr></table>
   <div class="note">값은 그린 피부 단면식(초타원)에서 계산. 근육 볼록(범프 ≤2 mm)은 둘레 계산에서 뺌.</div>`;
}
// ================= v5 tables: cable stretch, pronation twist skin, torso interface =================
function updateV5Tables(){const f1=v=>v.toFixed(1);
  if(STR5){let h='<table><tr><th>줄</th><th>자유 길이</th><th>장력 50%</th><th>늘어남</th><th>관절°</th><th>기하 표류°</th><th>보정 후 합°</th><th>자유 움직임°</th><th>크리프 여유</th></tr>';
    STR5.forEach(r=>{h+=`<tr><td>${r.n}</td><td>${r.L.toFixed(0)}</td><td>${r.T.toFixed(0)} N</td><td>${r.dL.toFixed(2)}</td><td class="${r.drift+r.deg<=5?'ok':'bad'}">${f1(r.deg)}</td><td>${r.drift.toFixed(2)}</td><td class="${r.comp<=5?'ok':'bad'}">${f1(r.comp)}</td><td>${r.free.toFixed(2)}</td><td>${r.creep.toFixed(1)} mm</td></tr>`;});
    h+=`</table><div class="note">늘어남 = 장력 × 그린 줄 길이(스풀 접점→MCP·CMC 드럼, 쉬는 자세) / EA ${(CABLE.EA/1000).toFixed(0)} kN (가정). 관절° = 늘어남 / (풀리 반경+줄 반). 장력 = 5 V 정지 50% (약지·소지는 차동이라 반씩). <b>보정 후</b> = 서보 전류로 장력을 추정해 늘어남만큼 더 감는 보정, 잔차 ±${STRETCH.comp*100}% (가정, 시험 전) + 손목 기하 표류. 자유 움직임 = 복귀 스프링 장력 ~${STRETCH.Tfree} N 일 때.<br>
    <b>텐셔너</b>: 줄 1가닥 + 복귀 스프링 구조라 줄은 늘 당겨져 있음 (느슨함 없음). 크리프(길이 ${STRETCH.creep*100}% 가정)는 XC330 다회전 스풀이 흡수 — 켤 때마다 손가락을 편 끝(복귀 스프링 + 기계 멈춤)까지 보내 스풀 영점을 다시 잡음 (소프트웨어 텐셔너, 행정 제한 없음). 조립 초기 길이 맞춤용으로 MCP 풀리 쪽 줄 끝은 M2 나사 고정점 (행정 3 mm, 그림 생략). 크리프로 줄이 늘어도 복귀 스프링 초기 장력 ${RSPR.F0} N 은 변하지 않음 (스프링은 손가락 각에만 의존).</div>`;
    document.getElementById('stretchTbl').innerHTML=h;}
  if(TWR){let t='<table><tr><th>항목</th><th>값</th><th>기준</th><th></th></tr>';
    t+=`<tr><td>비틀림 구간 (아래팔 d)</td><td>${(TW.x0+FA_LEN).toFixed(0)} … ${(TW.x1+FA_LEN).toFixed(0)} mm (${(TW.x1-TW.x0)} mm)</td><td>-</td><td></td></tr>`;
    t+=`<tr><td>구간 안 단면 둥근 정도 (a/b 최대)</td><td>${TWR.ovalMax.toFixed(3)} @ d ${TWR.ovalAt.toFixed(0)}</td><td>≤ 1.05</td>${okc(TWR.ovalMax<=1.05)}</td></tr>`;
    t+=`<tr><td>최대 전단 변형 γ (±80°)</td><td>${TWR.gamma.toFixed(2)} → 주변형 ${(100*TWR.eps).toFixed(0)}%</td><td>실리콘 파단 연신 ~900% (가정)</td><td class="warn">참고</td></tr>`;
    t+=`<tr><td>단면 최소 반경 (그린 메쉬) 쉬는 / ±80°</td><td>${TWR.r0.toFixed(1)} / ${TWR.rp.toFixed(1)} mm (${(100*TWR.rp/TWR.r0).toFixed(0)}%)</td><td>≥ 90%</td>${okc(TWR.rp>=0.9*TWR.r0)}</tr></table>`;
    t+=`<div class="note">설계: 아래팔 피부는 팔꿈치 덮개(d ${(TW.x0+FA_LEN).toFixed(0)})와 셸(d ${(TW.x1+FA_LEN).toFixed(0)} 부터)에만 붙음. 그 사이 셸 겉에 미끄럼 천(PTFE 섞인 라이크라, 가정) → 피부가 셸 위에서 미끄러지며 길게 비틀림. 구간 안 단면은 거의 원 (a≈b) 이라 비틀려도 겉모양이 같고, 둥근 셸이 피부를 뚫지 않음. 정점마다 회전축 둘레로 회전각 × t(d) 만큼 강체 회전 (선형 혼합 아님 → 반경 안 줄어듦). 팔꿈치 주름 코드는 v5 부터 "현재 비틀린 위치"로 앞/뒤를 판정 (v4 패임 원인 제거).</div>`;
    document.getElementById('twistTbl').innerHTML=t;}
  document.getElementById('ifTbl').innerHTML=`<table><tr><th>항목 (왼팔, 몸통 좌표, 오른팔은 x 부호 반대)</th><th>팔 v5 값</th></tr>
   <tr><td>예약 상자</td><td>x −129 … −35, y 280 … 501, z ±35 (몸통 v2 예약 그대로 — 몸통 쪽 변경 없음)</td></tr>
   <tr><td>플랜지</td><td>Ø80 × 5, 면 x −129 … −124, 볼트원 Ø68 M4 ×6 (60° 간격, 그림). M4×6 은 5 mm 판에 나사 1 mm 만 물림 → M4×10 권장 (확인 필요)</td></tr>
   <tr><td>가운데 Ø20 구멍</td><td>굽힘 출력 관 Ø19 (안지름 11) + 그 안 벌림 속축 Ø10. 배선 없음</td></tr>
   <tr><td>배선 구멍</td><td>Ø14 ×2, 플랜지 중심에서 위·아래 22 mm (몸통 y 488 / 444, z 0). 고무링. 플랜지 뒤 3 mm 스페이서 링의 방사 홈으로 하모닉 바깥(r>35)으로 나감. 팔 쪽은 어깨 덮개 안 서비스 루프 (굽힘 −30…160°)</td></tr>
   <tr><td>몸통 고정 탭 (x 29–35, y 289 / 478)</td><td>팔 모듈 안쪽 판 Al 3 mm (x −38 … −35, y 280 … 501, z ±25) 에 M4 ×2씩 체결. 안쪽 판은 Ø6 연결봉 2개 (z ±30, y 427)로 플랜지와 묶임</td></tr>
   <tr><td>몸통 안 팔 쪽 질량</td><td>하모닉 2 × ${ACTS.HD70.mass} + 벨트·풀리 0.04 + 안쪽 판·봉·스페이서·볼트 ~0.09 ≈ ${(2*ACTS.HD70.mass+0.13).toFixed(2)} kg (브레이크형이면 +0.04)</td></tr>
   <tr><td>몸통 상자 설명</td><td>"하모닉 2개 + 벌림 벨트 + 체결판" — <b>중력보상 스프링 없음</b> (v4 부터 삭제)</td></tr>
   <tr><td>어깨 피부</td><td>팔이 삼각근 전체 소유 (견봉 위 몸통 y ≈ 508). 안쪽 가장자리 = 몸통 |x| ≈ 117 … 140, 몸통 피부가 그 밑으로 3 mm 겹쳐 들어감 (턱 0)</td></tr></table>`;}
