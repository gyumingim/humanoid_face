
// ================= tables =================
let TIPR=null,WRR=null,GCR=null,SHR=null,WL=null,STR=null;
const okc=(ok,t1,t2)=>`<td class="${ok?'ok':'bad'}">${ok?(t1||'통과'):(t2||'실패')}</td>`;
function computeStatic(){computeBOM();initGC();TIPR=tipForces();CABR=cableStudy();WRR=wristStudy();WL=worstLoads();GCR=gcStudy();SHR=shapeStudy();STR=stressRows();}
function stressRows(){const R=[];const f=FINGERS[1];const T=cableT('middle',0.5);const tau=T*RF;  // N·mm at MCP
  // phalanx side plates (drawn): two plates 1.8 thick, height 2·hy, bending by fingertip force (worst = straight finger, tip force from the table)
  const F10=Math.max(10,TIPR[1].f0);[[0,'기절골'],[1,'중절골']].forEach(([i,n])=>{const hy=plateHy(i?f.rS[1]:f.rS[0]*0.98);const I=2*0.75*(2*hy)**3/12;const Mb=F10*(f.L.slice(i).reduce((a,b)=>a+b,0));R.push([`중지 ${n} 옆판 알루미늄 6061 2×0.75×${(2*hy).toFixed(1)}`,`손끝 ${F10.toFixed(0)} N`,Mb*hy/I,'6061 / 150',150]);});
  // coupler link 1 and pins (steel 1.2×3), force from PIP torque / lever
  FINGERS.forEach(fg=>{const lev=Math.hypot(fg.fb1.b[0],fg.fb1.b[1]);const tP=F10*(fg.L[1]+fg.L[2]);const Fc=tP/(lev*0.8);R.push([`${fg.name} 링크1 강 1.2×3 / 핀 Ø2`,`${Fc.toFixed(0)} N`,Fc/(1.2*3),'강 / 150',150,Fc/(Math.PI*1*1)]);});
  // gimbal frame (7075, top/bottom bars 3.5×8 section) — wrist cable load: 2 cables at 50 % stall, carried as a beam of span 43 mm
  {const Tw=2*0.5*SERVO_SM.stall/(RS_W/1000);const b=FRAME.t,h=FRAME.hy-FRAME.iy;const Mb=Tw*2*FRAME.hz/4;const sig=Mb*(h/2)/(b*h**3/12);R.push(['손목 틀 위아래 막대 7075 '+b+'×'+h,`줄 2개 ${Tw.toFixed(0)} N`,sig,'7075 / 250',250]);}
  {const Fw=(BOMR.g['손']+1)*G*3+2*0.5*SERVO_SM.stall/(RS_W/1000);R.push(['손목 핀 Ø4 강 (전단, 4개 중 2개 부담)',`${Fw.toFixed(0)} N`,Fw/2/(Math.PI*4),'강 / 150',150]);}
  {const Mel=(WL.elbow[0]+WL.elbow[1]*ALPHA)*2*1000;const Fp=Mel/19.5*2;R.push(['팔꿈치 축 Ø8 강 (전단, 벨트+하중)',`${Fp.toFixed(0)} N`,Fp/2/(Math.PI*16),'강 / 150',150]);
   const Mbend=(BOMR.g['손']+BOMR.g['아래팔']+1)*G*300;R.push(['팔꿈치 축 Ø8 굽힘 (팔 수평+1 kg, 클레비스 간격 45)',`${Mbend.toFixed(0)} N·mm 중 축 몫 1/8`,(Mbend/45*45/8)/(Math.PI*8**3/32),'강 / 300',300]);}
  {const Mf=(BOMR.g['손']+1.0)*G*300;const a=48-5,b=36.5-5,tw=2;const I=Math.PI/4*(a*b**3-(a-tw)*(b-tw)**3);R.push(['아래팔 셸 PLA 2 mm (팔꿈치 쪽)','손+1 kg, 300 mm',Mf*b/I,'PLA / 20',20]);}
  {const Mf=(BOMR.g['손']+BOMR.g['아래팔']+1.0)*G*420;const I=2*Math.PI/64*(12**4-10**4)+2*Math.PI*(12**2-10**2)/4*14**2;R.push(['위팔 카본관 Ø12×10 ×2 (굽힘)','팔 수평+1 kg',Mf*16/I,'카본 / 300',300]);}
  return R;}
function updateTables(){if(!TIPR)return;
  // 1 cables
  let h='<table><tr><th>시스</th><th>L0</th><th>ΔL</th><th>최소R</th><th>Δ굽힘°</th><th>유격° 기하/+탄성</th><th>안전율</th></tr>';
  CABR.forEach(r=>{const ok=r.dL<=0.5&&r.minR>=SHEATH.rmin&&r.play<=5&&r.sf>=4;h+=`<tr><td>${r.n}</td><td>${r.L0.toFixed(0)}</td><td class="${r.dL<=0.5?'ok':'bad'}">${r.dL.toFixed(2)}</td><td class="${r.minR>=SHEATH.rmin?'ok':'bad'}">${r.minR.toFixed(0)}</td><td>${r.dT.toFixed(0)}</td><td class="${r.play<=5?'ok':'bad'}">${r.playGeo.toFixed(1)} / ${r.play.toFixed(1)}</td><td class="${r.sf>=4?'ok':'bad'}">${r.sf.toFixed(1)}</td></tr>`;});
  h+=`</table><div class="note">시스 = 길이 고정 막대(위치 기반 이완, 30마디), 아래팔 멈춤판 → 손목 틀 창 → 손바닥/엄지 멈춤. 손목 15자세 + 엄지 CMC 9자세. ΔL = 그린 시스 길이 − L0 (늘어나야 하면 +). 유격: 기하 = 라이너 간극 ${SHEATH.c} mm × 굽힘각 변화 ×2 (가정), 탄성 = 50% 정지토크 장력에서 케이블 늘어남(EA ${CABLE.EA/1000} kN, 가정) + 시스 압축(가정). 안전율 = ${CABLE.name} 파단 / 서보 쪽 장력(50% 전류 제한, 가정). 최소 굽힘 반경 기준 ${SHEATH.rmin} mm 는 가정.</div>`;
  document.getElementById('cableTbl').innerHTML=h;
  // 2 tip force
  let f='<table><tr><th>손가락</th><th>줄 N</th><th>편 0°</th><th>30°</th><th>60°</th><th>90°</th><th>연속30% 0°</th><th>판정</th></tr>';
  TIPR.forEach(r=>{f+=`<tr><td>${r.n}</td><td>${r.T.toFixed(0)}</td><td>${r.f0.toFixed(1)}</td><td>${r.f30.toFixed(1)}</td><td>${r.f60.toFixed(1)}</td><td>${isNaN(r.f90)?'-':r.f90.toFixed(1)}</td><td>${r.c0.toFixed(1)}</td>${okc(r.f0>=10)}</tr>`;});
  f+=`</table><div class="note">손끝 힘 = MCP 토크 / (MCP 1 rad 당 손끝 이동 = 4절 연동 자코비안, 수치 미분). 정지토크 50% (전류 제한), 시스 효율 ${SHEATH.eff} (가정). 검지·중지: ${SERVO_STD.name}, 풀리 r${RS_F}. 약지·소지: 같은 서보 1개, 풀리 r${RS_RL}, 차동 풀리로 장력 반씩 (둘이 같이 누를 때 값). 엄지: 풀리 r${RS_T}. MCP 풀리 r${RF}.</div>`;
  document.getElementById('forceTbl').innerHTML=f;
  // 3 wrist
  const W=WRR,need=2*(WL.wflex[0]+WL.wflex[1]*ALPHA),needD=2*(WL.wdev[0]+WL.wdev[1]*ALPHA);
  document.getElementById('wristTbl').innerHTML=`<table><tr><th>축</th><th>최소 모멘트 팔</th><th>50% 토크</th><th>필요×2</th><th>판정</th></tr>
   <tr><td>굽힘</td><td>${W.minFl.toFixed(1)} mm</td><td>${W.capFl.toFixed(2)}</td><td>${need.toFixed(2)}</td>${okc(W.capFl>=need,'통과','부족')}</tr>
   <tr><td>옆굽힘</td><td>${W.minDv.toFixed(1)} mm</td><td>${W.capDv.toFixed(2)}</td><td>${needD.toFixed(2)}</td>${okc(W.capDv>=needD,'통과','부족')}</tr></table>
   <div class="note">손목 = 7075 카르단 틀 + 손등·손바닥 × 엄지쪽·새끼쪽 줄 4개 (사람 손목 굽힘·폄근 자리). 서보 P·Q 각각 대각선 한 쌍을 당겼다 풂 (굽힘 = P+Q, 옆굽힘 = P−Q). ${SERVO_SM.name}, 풀리 r${RS_W}. 서보 행정 ${W.travDeg.toFixed(0)}° / 270° (여유 ${(100*(1-W.travDeg/270)).toFixed(0)}%). 한 쌍 길이 합 변화 ${W.sum[0].toFixed(1)}…${W.sum[1].toFixed(1)} mm → 스프링 텐셔너 행정. 케이블 안전율 (정지 50%) ${W.sf.toFixed(1)}.</div>`;
  // torque + gravity compensation
  const cur=jointLoads(document.getElementById('ckSpring').checked,document.getElementById('ckLoad').checked);
  const CAP={sflex:[ACTS.HD70.rated,ACTS.HD70.peak],sabd:[ACTS.HD70.rated,ACTS.HD70.peak],srot:[6,17],elbow:[6*ELB_BELT,17*ELB_BELT],pron:[0.5*SERVO_STD.stall,SERVO_STD.stall],wflex:[W.capFl,W.capFl*2],wdev:[W.capDv,W.capDv*2]};
  const gc=gcStudy0();
  let t='<table><tr><th>관절</th><th>현재</th><th>최악 정적</th><th>+가속</th><th>보상 후</th><th>×2</th><th>연속/피크</th><th>판정</th></tr>';
  cur.forEach(({j,t:tc})=>{const [w,I]=WL[j.k];const acc=I*ALPHA;let st=w;if(j.k==='sflex'||j.k==='sabd')st=w-gc.comp;const need=st+acc;const cap=CAP[j.k];
    let cls='ok',txt='OK';if(cap[1]<2*need){cls='bad';txt='부족';}else if(cap[0]<need){cls='warn';txt='연속 부족';}
    t+=`<tr><td>${j.n}</td><td>${tc.toFixed(2)}</td><td>${w.toFixed(2)}</td><td>${acc.toFixed(2)}</td><td>${(st).toFixed(2)}</td><td>${(2*need).toFixed(1)}</td><td>${cap[0].toFixed(1)}/${cap[1].toFixed(1)}</td><td class="${cls}">${txt}</td></tr>`;});
  t+=`</table><div class="note">N·m. 최악 = 팔 쭉 편 수평 + 1 kg. 가속 = 점질량 관성 × α ${ALPHA} rad/s² (가정). 질량은 부품표 합 (손 ${BOMR.g['손'].toFixed(2)}, 아래팔 ${BOMR.g['아래팔'].toFixed(2)}, 위팔 ${BOMR.g['위팔'].toFixed(2)} kg). 구동기: ${ACTS.HD70.name} ×2 (어깨 굽힘·벌림, 몸통 안), ${ACTS.RS02.name} (어깨 회전, 팔꿈치는 벨트 ${ELB_BELT}:1).<br>
  <b>중력보상</b>: 축마다 캠+인장 스프링 (몸통 안). 굽힘 축 c·sin(굽힘), 벌림 축 c·sin(벌림), c = ${GC.c.toFixed(2)} N·m (팔꿈치 0°, 팔 수평 모멘트의 ${GC.frac*100}%). 실제 중력 모멘트는 sin·cos 로 두 축이 엮여 있어 축별 보상은 어긋남 — 굽힘×벌림 격자 (−30…160 × 0…150) 잔여 토크 / 최대 중력 토크: 팔꿈치 0° ${(100*GCR.e0.resid).toFixed(0)}%, 90° ${(100*GCR.e90.resid).toFixed(0)}%. (0길이 스프링 1개 방식은 줄이 O 를 지나 어깨 기구와 부딪혀, 여성 어깨 크기에선 못 씀.) 1 kg 물체는 보상 안 함.</div>`;
  document.getElementById('torqueTbl').innerHTML=t;
  // stress
  let s='<table><tr><th>부품 (그림 단면)</th><th>하중</th><th>응력 MPa</th><th>재료/허용</th><th>판정</th></tr>';
  STR.forEach(r=>{s+=`<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2].toFixed(1)}${r[5]?' / 핀 '+r[5].toFixed(0):''}</td><td>${r[3]}</td>${okc(r[2]<r[4]&&(!r[5]||r[5]<150),'OK','NG')}</tr>`;});
  s+='</table><div class="note">단면은 페이지에 그린 치수 그대로. 허용 응력·재료값은 가정. 피로·충격·접착/나사 체결 미검토.</div>';document.getElementById('stressTbl').innerHTML=s;
  // BOM
  let b='<table><tr><th>묶음</th><th>kg</th></tr>';Object.entries(BOMR.g).forEach(([k,v])=>b+=`<tr><td>${k}</td><td>${v.toFixed(3)}</td></tr>`);
  const big=BOMR.items.filter(i=>i.m>0.015).sort((a,c)=>c.m-a.m).slice(0,22);b+='</table><div class="note">큰 항목: '+big.map(i=>`${i.n} ${(i.m*1000).toFixed(0)} g (${i.src})`).join(' · ')+'. 출력물 밀도 PLA 1.24×채움 0.6, 피부 실리콘 1.1 g/cm³ × 3 mm (가정).</div>';document.getElementById('bomTbl').innerHTML=b;
  // shape
  const sh=SHR;document.getElementById('shapeTbl').innerHTML=`<table><tr><th>항목</th><th>값</th><th>목표</th><th></th></tr>
   <tr><td>아래팔 최대 둘레</td><td>${sh.maxC.toFixed(0)} mm @ ${(100*sh.maxAt).toFixed(0)}%</td><td>230–260 @ 25–35% (여성, 가정)</td>${okc(sh.maxC>=230&&sh.maxC<=260&&sh.maxAt>=0.25&&sh.maxAt<=0.35)}</tr>
   <tr><td>손목 둘레</td><td>${sh.wristC.toFixed(0)} mm</td><td>145–160 (여성, 가정)</td>${okc(sh.wristC>=145&&sh.wristC<=160)}</tr>
   <tr><td>최대 이후 단조 감소</td><td>${sh.mono?'예':'아니오'}</td><td>예</td>${okc(sh.mono)}</tr>
   <tr><td>아래팔 단면 급변 (5 mm 당)</td><td>${sh.step.toFixed(2)} mm @ x ${sh.stepAt}</td><td>≤ 2</td>${okc(sh.step<=2)}</tr>
   <tr><td>위팔 끝 급변 (5 mm 당, 팔꿈치 축까지)</td><td>${sh.uaStep.toFixed(2)} mm</td><td>≤ 2</td>${okc(sh.uaStep<=2)}</tr></table>
   <div class="note">값은 그린 피부 단면식(초타원)에서 계산. 팔꿈치·손목은 한 장 피부(LBS)라 이음매 없음. 근육 볼록(범프)은 ≤2 mm 라 둘레 계산에서 뺌.</div>`;
}
let _gc0=null;function gcStudy0(){if(_gc0)return _gc0;const save=Object.assign({},S);Object.assign(S,ZERO,{sflex:90});setJoints();scene.updateMatrixWorld(true);
  const a=jointLoads(false,false)[0].t,b=jointLoads(true,false)[0].t;Object.assign(S,save);setJoints();scene.updateMatrixWorld(true);return _gc0={comp:a-b};}
