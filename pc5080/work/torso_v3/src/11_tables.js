
// ================= tables =================
let ANA=null,HEAT=null,STRESS=null,MASS=null;
function ratioCell(need,cap){const r=cap/need;return `<td class="${r>=1.5?'ok':r>=1?'warn':'bad'}">${r>=99?'≫':f1(r)}</td>`;}
function okc(b){return b?'ok':'bad';}
function heatModel(){
  // electrical power scenarios (가정): standing 120 W, walking 350 W average from the pack
  const sc=[['서기',120,{tw:1,lin:0,brake:0,sh:2*4,hip:2*2}],['걷기',350,{tw:4,lin:2*3,brake:2*4,sh:2*7,hip:2*5}]];
  const out=sc.map(([n,P,a])=>{const I=P/BATT.V;const Ic=I/BATT.P;const qb=BATT.S*BATT.P*Ic*Ic*BATT.Rc;
    const items=[['컴퓨터 (가정)',25],['드라이버·PDB (통과 전력 4 %)',0.04*P],['배터리 내부저항 ('+f1(Ic)+' A/셀 × 16 mΩ)',qb],['비틀기 구동기',a.tw],['리니어 모터 2 (브레이크 있어 정지 시 0)',a.lin],['브레이크 풀림 코일 2 × 4 W (움직일 때)',a.brake],['어깨 구동기 2 (몸통 속, 팔 모듈)',a.sh],['고관절 회전 2 (골반 속, 다리 모듈)',a.hip],['숨쉬기 서보',1]];
    const tot=items.reduce((s,i)=>s+i[1],0);return {n,P,items,tot,qb,I};});
  // passive skin path (가정): silicone 4 mm k 0.2 + foam 6 mm k 0.04 + outside h 8 W/m²K
  const Rsk=0.004/0.2+0.006/0.04+1/8,UA=SKINAREA*1e-6/Rsk,dTin=15; // inside 40 °C, room 25 °C
  const qSkin=UA*dTin;
  const rho=1.2,cp=1005,dTa=15,area=Math.PI*14*14*1e-6,Dh=0.028,Lduct=0.20;
  const fan={Qmax:4.0e-3,pmax:300};
  out.forEach(o=>{o.qSkin=qSkin;o.qAir=Math.max(0,o.tot-qSkin);o.flow=o.qAir/(rho*cp*dTa);o.v=o.flow/area;
    const Re=o.v*Dh/1.6e-5,f=0.316*Math.pow(Math.max(Re,2000),-0.25);const dyn=0.5*rho*o.v*o.v;
    o.dp=2*f*(Lduct/Dh)*dyn+5.5*dyn+40;  // 2 덕트 마찰 + 부차 손실 K 5.5 (굽힘 4·그릴 2 = 가정) + 방열판 40 Pa (가정)
    o.pFan=fan.pmax*(1-o.flow/fan.Qmax);
    const Apack=2*(47*(BATT.y1-BATT.y0)+74*(BATT.y1-BATT.y0)+47*74)*1e-6;o.Tb=25+dTa/2+o.qb/(15*Apack);o.Apack=Apack;});
  return {sc:out,UA,qSkin,fan,area};}
function updateTables(){
  if(!ANA)ANA={A:analyse('A'),B:analyse('B')};if(!HEAT)HEAT=heatModel();
  const A=ANA.A,B=ANA.B;
  // ---- torque table
  let t='<table><tr><th>축 · 시나리오</th><th>정적</th><th>+피부</th><th>가속</th><th>필요 피크</th><th>능력 연속/피크</th><th>피크 여유</th></tr>';
  const capF=(R,F)=>F*(R.armMin/1000)*2; // both linears, smallest arm
  for(const [nm,R] of [['A 팔 내림',A],['B 팔 앞+1 kg',B]]){
    const twNeed=R.gtw+R.Itw*ACC.tw+TW.fric;
    t+=`<tr><td>비틀기 ${nm}</td><td>${f1(R.gtw+TW.fric)}</td><td>-</td><td>${f1(R.Itw*ACC.tw)}</td><td>${f1(twNeed)}</td><td>${TW.Tc} / ${TW.Tp}</td>${ratioCell(twNeed,TW.Tp)}</tr>`;
    const fNeed=R.gfSk+R.If*ACC.bend;
    t+=`<tr><td>굽힘 ${nm}</td><td>${f1(R.gf)}</td><td>${f1(R.gfSk)}</td><td>${f1(R.If*ACC.bend)}</td><td>${f1(fNeed)}</td><td>${f0(capF(R,LIN.Fc))} / ${f0(capF(R,LIN.Fp))}</td>${ratioCell(fNeed,capF(R,LIN.Fp))}</tr>`;}
  t+='</table><div class="note">N·m. 정적 = 전 범위(굽힘 −20~50°, 옆 ±25°, 젖힐수록 옆 한계 감소) 최악 중력 토크 (수치 미분). +피부 = 피부·폼 저항 굽힘 '+SKINRES.f+' / 옆 '+SKINRES.s+' N·m (최대 각에서, 가정). 가속 = 관성 × α (굽힘·옆 '+ACC.bend+', 비틀기 '+ACC.tw+' rad/s², 가정). 굽힘 능력 = 리니어 2 × 힘 × 최소 모멘트 팔.</div>';
  t+='<table><tr><th>리니어 1개 힘 (전 범위 조합)</th><th>A</th><th>B</th><th>능력</th><th>여유</th></tr>';
  const Bst=Math.max(A.worstFs,B.worstFs);
  t+=`<tr><td>정적 + 피부 (연속 필요)</td><td>${f0(A.worstFs)}</td><td>${f0(B.worstFs)}</td><td>${f0(LIN.Fc)} N 밀폐 연속</td>${ratioCell(Bst,LIN.Fc)}</tr>`;
  t+=`<tr><td>+ 가속 (피크)</td><td>${f0(A.worstFp)}</td><td>${f0(B.worstFp)}</td><td>${LIN.Fp} N (전류 제한)</td>${ratioCell(Math.max(A.worstFp,B.worstFp),LIN.Fp)}</tr>`;
  t+=`<tr><td colspan="5" class="note">최악 자세: A ${A.worstFsAt} / B ${B.worstFsAt}. 연속 능력 = 모터 정격 ${LIN.motor.Tn*1000} mN·m × 밀폐 ${LIN.derate} (가정) × ${LIN.gear.i}:1 × η ${f2(LIN.gear.eta)} → 나사 ${f2(LIN.Tscrew_cont)} N·m → ${f0(LIN.Fc)} N (볼스크류 η 0.9, 리드 4).</div></tr></table>`;
  document.getElementById('torqueTbl').innerHTML=t;
  // ---- linear BOM / arm / holding
  const hold=B.holdMax,holdOK=LIN.brake.T>=hold*1.5;
  let l='<table><tr><th>부품 (리니어 1개)</th><th>사양</th><th>그림 치수</th><th>출처</th></tr>';
  l+=`<tr><td>볼스크류·너트</td><td>${LIN.screw.name}, Ca ${f1(LIN.screw.Ca/1000)} kN, C0a ${f1(LIN.screw.C0a/1000)} kN</td><td>나사 Ø12, 너트 트러니언 Ø28×40 (너트 Ø24 + 벽 2)</td><td class="note">${LIN.screw.src}</td></tr>`;
  l+=`<tr><td>모터</td><td>${LIN.motor.name}</td><td>Ø40×36</td><td class="note">${LIN.motor.src}</td></tr>`;
  l+=`<tr><td>감속기</td><td>${LIN.gear.name}</td><td>Ø42×55</td><td class="note">${LIN.gear.src}</td></tr>`;
  l+=`<tr><td>브레이크</td><td>${LIN.brake.name}</td><td>Ø40×20 (빨강, 묶음 맨 위)</td><td class="note">${LIN.brake.src}</td></tr>`;
  l+=`<tr><td>배치</td><td colspan="3" class="note">감속기+모터+브레이크 묶음(Ø42×111)은 나사와 나란히 바깥-뒤 40 mm (벨트 1:1). 나사는 위 너트 트러니언을 관통 → 짧아지면 나사 끝이 위로 나옴(보호관 Ø18). 몸체 길이 제한 없음.</td></tr></table>`;
  l+='<table><tr><th>항목</th><th>값</th><th>판정</th></tr>';
  l+=`<tr><td>길이 범위 (전 범위 격자)</td><td>${f0(LIN.Lmin)} ~ ${f0(LIN.Lmax)} mm (행정 ${f0(LIN.stroke)})</td><td class="note">나사 길이 ${f0(LIN.screwLen)}</td></tr>`;
  l+=`<tr><td>굽힘 / 옆굽힘 모멘트 팔 최소 (|dL/dθ|)</td><td>${f1(A.armMin)} / ${f1(A.armMinS)} mm</td><td class="${A.armMin>=30&&A.armMinS>=30?'ok':'bad'}">≥ 30 (v1 목표 복귀)</td></tr>`;
  l+=`<tr><td>속도 (모터 정격 회전)</td><td>${f1(LIN.vmax)} mm/s → 굽힘 약 ${f0(LIN.vmax/A.armMin*R2D)} °/s</td><td class="note">사람 일상 30~60 °/s (가정)</td></tr>`;
  l+=`<tr><td><b>전원 꺼짐 유지</b>: 정적 최악 ${f0(B.worstFs)} N 을 브레이크가 잡는 토크</td><td>필요 ${f3(hold)} N·m vs 브레이크 ${LIN.brake.T}</td><td class="${okc(holdOK)}">${holdOK?'유지 (여유 '+f1(LIN.brake.T/hold)+'배)':'부족'}</td></tr>`;
  l+=`<tr><td>비틀기 전원 꺼짐</td><td colspan="2" class="note">수직 축이라 중력 토크 작음 (굽힌 채 비틀기 ${f1(B.gtw)} N·m). 사이클로이드 30:1 마찰 + 낮은 역구동 → 정지 유지 (가정, 미검증).</td></tr></table>`;
  document.getElementById('linTbl').innerHTML=l;
  // ---- mass
  const L=massList(null);const tor=comOf(FM,L);
  let m='<table><tr><th>몸통 부품 (추정)</th><th>kg</th><th>위치</th></tr>';
  L.forEach(([n,f,mm,p])=>{m+=`<tr><td>${n} <span class="note">[${FRN[f]}]</span></td><td>${f2(mm)}</td><td>${f0(p.x)},${f0(p.y)},${f0(p.z)}</td></tr>`;});
  m+=`<tr><th>몸통 합계 (몸통 초안 부품만)</th><th>${f1(tor.m)}</th><th></th></tr></table>`;
  const whole=[['몸통 (위 표)',tor.m],['몸통 속 어깨 구동기 ×2 쪽 (팔 모듈, EYOU 0.811 ×2 + 벨트)',2*BODY.armIn],['팔 ×2 (몸통 밖, hand3d v4)',2*BODY.armOut],['다리 ×2 (leg3d v2 부품표, 골반 속 굽힘 구동기 포함)',2*BODY.leg],['머리 (목표값)',BODY.head]];
  const tot=whole.reduce((s,w)=>s+w[1],0);MASS={tor:tor.m,tot};
  m+='<table><tr><th>몸 전체</th><th>kg</th></tr>'+whole.map(w=>`<tr><td>${w[0]}</td><td>${f1(w[1])}</td></tr>`).join('')+`<tr><th>합계</th><th class="${Math.abs(tot-BODY.target)<=BODY.tol?'ok':'bad'}">${f1(tot)}</th></tr></table>`;
  m+=`<div class="note">목표 ${BODY.target} ±${BODY.tol} kg (INTERFACES 메인 결정 2). 토크 계산 하중은 ${BODY.legCalc} kg 유지 (여유). 출처: ${BODY.src}. 무게중심 (몸통만, 현재 자세) (${f0(tor.c.x)}, ${f0(tor.c.y)}, ${f0(tor.c.z)}). 피부 면적 ${f2(SKINAREA/1e6)} m² × (실리콘 4 mm + 폼 6 mm, 가정).</div>`;
  document.getElementById('massTbl').innerHTML=m;
  updateStress();updateHeat();updateIF();updateAcc();
}
const f3=v=>v.toFixed(3);
