
function unregistered(){const reg=new Set(PARTS.map(o=>o.m)),sk=new Set(skinMeshes);const out={};
  world.traverse(o=>{if(!o.isMesh||reg.has(o)||sk.has(o)||o===cgM||o===cgM2)return;let p=o.parent,cat='기타';while(p){if(reg.has(p)){cat='볼트·구멍 표시 ('+p.name.split(' ')[0]+' 위)';break;}p=p.parent;}
    if(o.material===M.cg2)cat='고관절 중심 표시';out[cat]=(out[cat]||0)+1;});return out;}
function updateAcc(){
  const A=ANA.A,B=ANA.B,c=CHK,H=HEAT;const ur=unregistered();const urN=Object.values(ur).reduce((s,v)=>s+v,0);
  const twYaw=TWA.y0-LEGR.fl.y; // twist drive bottom vs leg flange top (leg reserve R2)
  const linOK=LIN.Fc>=1.5*Math.max(A.worstFs,B.worstFs);
  const fNeed=B.gfSk+B.If*ACC.bend,fCap=LIN.Fp*(A.armMin/1000)*2;
  const bow=BOW;
  const S2=STRESS;const stressOK=S2.all.every(r=>r[1]<=r[2])&&S2.P0<=S2.C0lim;
  const rnd=lastRand;
  const rows=[
   ['1 접속 통일',`고관절 840·±85, 어깨 (±165,466), 플랜지 Ø80/Ø68, 목 Ø60 y598 = INTERFACES. 엉덩이 폭 ${f0(IFV.hipW)} (350~380), 어깨 폭 ${f0(IFV.shW)} (360~380). 예약 상자 겹침 = C1 에 포함. 세 모듈 합친 장면 검사는 안 함`, IFV.hipW>=350&&IFV.hipW<=380&&IFV.shW>=360&&IFV.shW<=380?null:false],
   ['2 요추 연동',`관절 자유도 3 (비틀기 1 + 짐벌 2) − 구동기 3 − 구속 0 = 0. 연동 케이블 없음 (관절 1개로 단순화) → 지름비·장력 기준 해당 없음`,true],
   ['3 리니어 실물',`그린 치수 = 표 (SFU1204 카탈로그, maxon 449470 카탈로그, 감속기·브레이크 가정). 전원 꺼짐 브레이크 ${LIN.brake.T} N·m vs 필요 ${f3(B.holdMax)}. 밀폐 연속 ${f0(LIN.Fc)} N vs B 정적 ${f0(B.worstFs)} × 1.5 = ${f0(1.5*B.worstFs)}`,linOK&&LIN.brake.T>=1.5*B.holdMax],
   ['4 점검 정직화',`등록 ${PARTS.length} / 미등록 ${urN} (${Object.entries(ur).map(([k,v])=>k+' '+v).join(', ')}). 허용은 부품 쌍 단위 ${ALLOW.length}종. 면적비 실패 포함한 합계. 무작위 ${rnd?rnd.N:'-'} 자세 실패 ${rnd?rnd.any:'(미실행)'}. 독립 메쉬 검사는 다른 에이전트 몫`,rnd?(rnd.any===0?true:false):null],
   ['5 피부 접힘',`숙이기 45°: 접힘 띠 밖 면적비 ${bow?f2(bow[0]):'-'}~${bow?f2(bow[1]):'-'}, 압축은 설계된 접힘선 2줄에 모임 (띠 안 길이비 ${bow?f2(bow[2]):'-'}~${bow?f2(bow[3]):'-'}). 균일 압축 하한 ${FOLD.cu} (가정). 으쓱 삭제 (어깨 고정) → 해당 없음. 피부 저항 포함 굽힘 피크 여유 ${f1(fCap/fNeed)}`,bow?(bow[0]>=0.6&&bow[1]<=1.6&&bow[2]>=0.6&&bow[3]<=1.6&&fCap/fNeed>=1.5):null],
   ['6 골반 구조',`주판 끝 x ±${f0(Math.max(...PLATE.prm.poly.map(q=>q[0])))} (플랜지 ±85 넘음). 응력 ${f0(S2.sPl)} MPa ≤ 100. 비틀기↔고관절 회전 자리 간격 ${f1(twYaw)} mm (≥3)`,S2.sPl<=100&&twYaw>=3],
   ['7 배터리·냉각',`셀 20개 그림 = 상자. 유속 ${H.sc.map(s=>f1(s.v)).join('/')} m/s (≤6), 압력 ${H.sc.map(s=>f0(s.dp)).join('/')} Pa (≤150), 배터리 ${H.sc.map(s=>f1(s.Tb)).join('/')} °C (≤45, h 가정)`,H.sc.every(s=>s.v<=6&&s.dp<=150&&s.Tb<=45)],
   ['8 질량 예산',`몸 전체 ${f1(MASS.tot)} kg vs 목표 ${BODY.target} ±2 (다리 초안 토크는 ${BODY.legCalc} kg 기준 → 다리 쪽이 보수적)`,Math.abs(MASS.tot-BODY.target)<=2],
   ['9 외형',`허리 ${f0(DIMS.waist)} (680~720), 엉덩이 ${f0(DIMS.hip)} (920~960), 목 기울기 ${f1(DIMS.tilt)}°. 어깨 = 몸통 피부 한 장(삼각근 포함). 사타구니·팔 = 참고 외형과 맞닿음 (이음선은 스크린샷으로 확인)`,DIMS.waist>=680&&DIMS.waist<=720&&DIMS.hip>=920&&DIMS.hip<=960?null:false],
   ['10 응력 표',`짐벌 링 ${f0(S2.sRing)} / 핀 ${f0(S2.tauPin)} MPa (그림 지름), 크로스롤러 P0 ${f0(S2.P0)} ≤ ${f0(S2.C0lim)} N (C0 가정), 전 항목 ${stressOK?'허용 안':'초과 있음'}`,stressOK],
  ];
  document.getElementById('accTbl').innerHTML='<table><tr><th>기준</th><th>v2 값</th><th>판정</th></tr>'+rows.map(r=>`<tr><td>${r[0]}</td><td class="note" style="text-align:left">${r[1]}</td><td class="${r[2]===true?'ok':r[2]===false?'bad':'warn'}">${r[2]===true?'통과':r[2]===false?'실패':'부분'}</td></tr>`).join('')+'</table>';
  window.ACC_ROWS=rows.map(r=>[r[0],r[2],r[1]]);
}
