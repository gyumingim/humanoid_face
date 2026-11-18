
function updateStress(){
  const A=ANA.A,B=ANA.B;
  const upper=comOf(FM,massList('B').filter(i=>i[1]==='C'||i[1]==='R'));const Wup=upper.m*G;
  const Fj=2*LIN.Fp+Wup*2.5;                                   // joint reaction: both linears at peak + upper body 2.5 g
  const ring={R:20,d:10};const Mring=Fj*ring.R/4;const sRing=Mring/(Math.PI*Math.pow(ring.d,3)/32);
  const tauPin=(Fj/2)/(Math.PI*5*5);
  const Fp=LIN.Fp;
  const sBar=Fp*38/(20*24*24/6), sArm=Fp*40/(6*36*36/6), sBr=Fp*(46-22)/(14*24*24/6);
  // pelvis plate: section at x=40 (depth from polygon) — hip peak 180 N·m + one-foot 2.5 g of (body − one leg)
  const poly=PLATE.prm.poly;let zmin=1e9,zmax=-1e9;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[0]-40)*(b[0]-40)<=0&&a[0]!==b[0]){const t=(40-a[0])/(b[0]-a[0]);const z=a[1]+t*(b[1]-a[1]);zmin=Math.min(zmin,z);zmax=Math.max(zmax,z);}}
  const depth=zmax-zmin;const Fhip=(BODY.target-BODY.leg)*G*2.5;const Mpl=180e3+Fhip*(HIPX-40);const sPl=Mpl/(depth*14*14/6);
  // crossed roller: moment = 2.5 × worst static bending (B incl. skin), axial = upper 2.5 g; P0 = 2M/dp + 0.44 Fa ≤ C0/1.5
  const Mx=2.5*Math.max(B.gfSk,B.gs);const P0=2*Mx*1000/XR.dp+0.44*Wup*2.5;
  const Mneck=4.5*G*3*0.1, Fbolt=Mneck/(2*0.024)/2+4.5*G*3/4, sBolt=Fbolt/8.78;
  const Marm=(BODY.armOut*0.30+1*0.62)*G*2+57; // arm out + 1 kg × 2 g + shoulder actuator peak reaction 57 N·m (hand3d RHU20L 피크)
  const sBeam=(Marm*1000/189)/(6*50)+(Marm*1000/189)*6/(14*50*50/6); // 탭 2개 (위아래 간격 189): 짝힘 → 탭 인장 + 휨 (추정)
  const Fbarm=2*(Marm*1000)/(6*34);const sAbolt=Fbarm/8.78;
  const screwLife=Math.pow(LIN.screw.Ca/Math.max(300,B.worstFs*0.6),3)*1e6*LIN.screw.lead/1e6; // km (mean load = 60 % of worst static, 가정)
  const rows=[
   ['짐벌 링 강 R20, 단면 Ø10 (그림)',`이음 반력 = 2×리니어 피크 + 윗몸 ${f1(upper.m)} kg × 2.5 g = ${f0(Fj)} N, M ≈ F·R/4`,sRing,'SCM440 조질 / 400'],
   ['짐벌 핀 Ø10 (그림) ×2, 전단',`F/2 씩`,tauPin,'SCM440 / 240'],
   ['리니어 아래 받침 앞 막대 Al 24×20 (그림), 팔 38',`리니어 피크 ${Fp} N`,sBar,'Al 6061-T6 / 100'],
   ['리니어 아래 받침 팔 Al 6×36 ×2 (그림), 팔 40',`리니어 피크 ${Fp} N (한쪽씩)`,sArm,'Al 6061-T6 / 100'],
   ['리니어 위 받침 Al 14×24 (그림, 배터리 끝판 앞에 고정), 팔 24',`리니어 피크 ${Fp} N`,sBr,'Al 6061-T6 / 100'],
   [`골반 주판 Al 14t, x 40 단면 (깊이 ${f0(depth)})`,`고관절 피크 180 N·m + 한 발 2.5 g ${f0(Fhip)} N × ${HIPX-40} mm`,sPl,'Al 6061-T6 / 100'],
   ['어깨 상자 탭 Al 6×14×50 ×2 (위아래 간격 189)',`팔 ${BODY.armOut} kg+1 kg × 2 g + 어깨 구동기 피크 57 N·m = ${f0(Marm)} N·m → 짝힘`,sBeam,'Al 6061-T6 / 100'],
   ['팔 플랜지 M4 ×6 (볼트원 Ø68)',`볼트 1개 ${f0(Fbarm)} N`,sAbolt,'8.8급 M4 / 400'],
   ['목 플랜지 M4 ×4 (머리 4.5 kg × 3 g, 레버 100)',`볼트 1개 ${f0(Fbolt)} N`,sBolt,'8.8급 M4 / 400'],
  ];
  let st='<table><tr><th>부재</th><th>하중 (추정)</th><th>MPa</th><th>재료 / 허용 (항복÷1.5)</th></tr>';
  rows.forEach(([n,ld,s,mat])=>{const lim=+mat.split('/ ')[1];st+=`<tr><td>${n}</td><td class="note">${ld}</td><td class="${s<=lim?'ok':'bad'}">${f0(s)}</td><td>${mat}</td></tr>`;});
  const C0lim=XR.C0/1.5;
  st+=`<tr><td>크로스롤러 ${XR.name}</td><td class="note">M = 2.5 × 최악 정적 굽힘 ${f0(Mx)} N·m, 축 ${f0(Wup*2.5)} N → P0 = 2M/dp + 0.44Fa</td><td class="${P0<=C0lim?'ok':'bad'}">${f0(P0)} N</td><td>C0/1.5 = ${f0(C0lim)} N (${XR.src})</td></tr>`;
  st+=`<tr><td>볼스크류 SFU1204</td><td class="note">피크 ${Fp} N vs C0a ${f1(LIN.screw.C0a/1000)} kN · 수명 (평균 하중 = 정적 최악의 60 %, 가정)</td><td class="${Fp<LIN.screw.C0a/2?'ok':'bad'}">${f1(LIN.screw.C0a/Fp)} 배</td><td>L10 ≈ ${f0(screwLife)} km 이동</td></tr>`;
  st+='</table><div class="note">단순 보 공식 σ = M/Z (Z = b·h²/6, 원 πd³/32), τ = F/A. 짐벌 링: 면 밖 하중 4점 지지 → M ≈ F·R/4 (추정 계수). 피로·충격·나사산·PLA 층간 강도 미검토. 하중 = 구동기 피크(전류 제한)로 잡음 → 실제 필요 피크보다 큼(보수적).</div>';
  document.getElementById('stressTbl').innerHTML=st;STRESS={sRing,tauPin,sPl,P0,C0lim,all:rows.map(r=>[r[0],r[2],+r[3].split('/ ')[1]])};
}
function updateHeat(){const H=HEAT;
  let h='<table><tr><th>열원 (W, 추정)</th>'+H.sc.map(s=>`<th>${s.n} ${s.P} W</th>`).join('')+'</tr>';
  H.sc[0].items.forEach((it,i)=>{h+=`<tr><td>${it[0]}</td>${H.sc.map(s=>`<td>${f1(s.items[i][1])}</td>`).join('')}</tr>`;});
  h+=`<tr><th>합</th>${H.sc.map(s=>`<th>${f0(s.tot)}</th>`).join('')}</tr>`;
  h+=`<tr><td>피부로 빠짐 (UA ${f2(H.UA)} W/K × 15 K)</td>${H.sc.map(s=>`<td>${f0(s.qSkin)}</td>`).join('')}</tr>`;
  h+=`<tr><td>공기로 뺄 몫 → 풍량 (ΔT 공기 15 K)</td>${H.sc.map(s=>`<td>${f0(s.qAir)} W → ${f2(s.flow*1000)} L/s</td>`).join('')}</tr>`;
  h+=`<tr><td>덕트 Ø26 유속 (≤ 6 m/s)</td>${H.sc.map(s=>`<td class="${okc(s.v<=6)}">${f1(s.v)} m/s</td>`).join('')}</tr>`;
  h+=`<tr><td>압력 손실 vs 송풍기 최대 정압 50 % (${H.fan.pmax/2} Pa)</td>${H.sc.map(s=>`<td class="${okc(s.dp<=H.fan.pmax/2)}">${f0(s.dp)} Pa</td>`).join('')}</tr>`;
  h+=`<tr><td>배터리 온도 (≤ 45 °C)</td>${H.sc.map(s=>`<td class="${okc(s.Tb<=45)}">${f1(s.Tb)} °C</td>`).join('')}</tr></table>`;
  h+=`<div class="note">배터리: ${BATT.S}S${BATT.P}P ${BATT.name}, ${f0(BATT.V)} V · ${f0(BATT.Wh)} Wh. 셀은 길이 방향 z, 2열 × 10단 = 그린 셀 20개 (홀더 47×${f0(BATT.y1-BATT.y0)}×77 mm). 런타임: 서기 ${f1(BATT.Wh/120)} h, 걷기 ${f1(BATT.Wh/350)} h (평균 전력 가정). 배터리 온도 = 실내 25 + 공기 상승 절반 + 발열 ÷ (h 15 W/m²K × 팩 표면 ${f2(H.sc[0].Apack)} m²) — h 와 공기 경로(흡기 → 가슴 공간 배터리 둘레 → 송풍기 → 컴퓨터 → 배기)는 가정, 단락 흐름 미검증.
  흡·배기 = 목 좌·우 Ø26 덕트, 머리 피부 이음 틈 (머리 모듈과 조율 필요). 덕트 길이 각 ~0.2 m, 마찰 + 부차 손실 K 5.5 + 방열판 40 Pa (가정). 송풍기 50 mm 급 (최대 4 L/s, 300 Pa, 가정). 피부 경로: 실리콘 4 mm(k 0.2) + 폼 6 mm(k 0.04) + 바깥 대류 8 W/m²K, 속 40 °C 가정.
  골반 속 고관절 회전 구동기 열은 가슴 공기 경로 밖 → 골반 피부·구조로만 빠짐 (미검토). 안전: 배터리 칸 = Al 케이지 + 끝판 (방화 격벽 대용, 가정), 온도 센서는 BMS 보드에 (가정), 배기 경로 = 배기 덕트.</div>`;
  document.getElementById('heatTbl').innerHTML=h;}
function updateIF(){
  const hipW=2*Math.max(...[-60,-40,-25,-10,0,15].map(y=>{const e=sect(y);return rBase(e,Math.PI/2,y)+rBump(y,Math.PI/2);}));
  const shW=2*Math.max(...[505,508,512].map(y=>{const e=sect(y);return rBase(e,Math.PI/2,y)+rBump(y,Math.PI/2);}));
  const bdW=2*(LOBE.x+rdLobe(466));
  const rows=[['고관절 중심 높이','840','840 (바닥 y −840)','ok'],['고관절 중심 x','±85','±'+HIPX,'ok'],
   ['엉덩이 전체 폭 (피부)','350~380',f0(hipW),hipW>=350&&hipW<=380?'ok':'bad'],
   ['어깨 관절 중심','x ±165, y 466','('+SHO.x+', '+SHO.y+', '+SHO.z+') — z 는 INTERFACES 에 없음, 0 가정','ok'],
   ['어깨 폭 (피부, 견봉 높이 y 505~512)','360~380',f0(shW),shW>=360&&shW<=380?'ok':'bad'],
   ['삼각근 너비 (참고)','-',f0(bdW),''],
   ['팔 플랜지','Ø80, 볼트원 Ø68, M4×6','Ø80 면 |x| 124~129 (hand3d), 볼트원 Ø68 ×6','ok'],
   ['다리 플랜지','Ø80, 볼트원 Ø68, M4×6','Ø80 y 20~26 (고관절 회전 출력면, 가정 위치), Ø68 ×6','ok'],
   ['목 플랜지','Ø60, y 598','Ø60, y 598 (z −12)','ok'],
   ['어깨 예약 상자','x 35~129, y 280~501, z ±35','그대로 등록 (몸통 부품 안 들어감 = C1)','ok'],
   ['고관절 회전 구동기','골반 안 (본 표) / leg3d v2 요청: 허벅지 위로, 플랜지 (±85,66,−84)','본 표대로 예약 Ø90×50 (x ±85, y 28~78, 크기 가정). v2 요청 공간은 X-ray 주황 "다리 v2 제안" 으로 따로 검사: 몸통 기구와 겹침 0 (옛 플랜지·장식 장골만 겹침), 그러나 엉덩이 피부 밖으로 24~59 mm → 코디네이터 결정 필요','warn'],
   ['배선','플랜지 중심 Ø20','다리: 골반 주판 구멍 → 회전 구동기 중공 / 팔: 플랜지 중공 / 머리: 목 기둥 속 Ø20','ok']];
  document.getElementById('ifTbl').innerHTML='<table><tr><th>항목</th><th>INTERFACES</th><th>몸통 v2</th></tr>'+rows.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td class="${r[3]}">${r[2]}</td></tr>`).join('')+'</table><div class="note">어깨 폭 = 몸통 피부 y 495~510 최대 너비 (어깨 끝 둥근 곳). 세 모듈을 한 장면에 합친 겹침 검사는 아직 안 함 (팔·다리 초안이 고쳐지는 중).</div>';
  IFV={hipW,shW};}
let IFV=null;
function perimeter(y){let p=0,prev=null;for(let j=0;j<=256;j++){const th=j/256*Math.PI*2;const e=sect(y);const r=rSE(e,th)+rBump(y,th);let x=r*Math.sin(th),z=e.zc+r*Math.cos(th);z+=bustDz(x,y)*sstep(-0.15,0.55,Math.cos(th));const q=V(x,0,z);if(prev)p+=q.distanceTo(prev);prev=q;}return p;}
let DIMS=null;
function renderDims(){
  let wmin=1e9,wy=0;for(let y=120;y<=260;y+=4){const p=perimeter(y);if(p<wmin){wmin=p;wy=y;}}
  let hmax=0,hy=0;for(let y=-60;y<=30;y+=3){const p=perimeter(y);if(p>hmax){hmax=p;hy=y;}}
  const bust=perimeter(372),under=perimeter(318);
  const tilt=Math.atan2(sect(607).zc-sect(556).zc,51)*R2D;
  DIMS={waist:wmin,hip:hmax,tilt};
  const rows=[['키 (참고 머리 꼭대기)','1650','참고 머리 위끝 y '+f0(707+108)+' + 840'],['허리둘레 (최소, y '+wy+')',f0(wmin),'기준 680~720'],['엉덩이둘레 (최대, y '+hy+')',f0(hmax),'기준 920~960'],
   ['가슴둘레 (y 372)',f0(bust),'마네킹식 (가정 850~900 보다 작음)'],['밑가슴둘레 (y 318)',f0(under),''],['목 기울기 (y 556→607 중심선)',f1(tilt)+'° 앞으로','사람 10~15° (가정)'],
   ['허리 너비 / 엉덩이 너비',f0(2*sect(wy).W)+' / '+f0(IFV?IFV.hipW:0),''],['배꼽 높이','y 150 (0.60 H)','']];
  let h='<table><tr><th>항목</th><th>모델 mm</th><th>비고</th></tr>';rows.forEach(r=>h+=`<tr><td>${r[0]}</td><td>${r[1]}</td><td class="note">${r[2]}</td></tr>`);
  h+=`</table><div class="note"><b>피부 접힘 설계 (가정)</b>: 실리콘 3~5 mm 한 장. 골반(y&lt;40)과 가슴(y&gt;330)에만 붙이고, 그 사이는 미끄럼 층(얇은 PTFE 천 + 실리콘 오일 겔) 위에서 미끄러짐. 몰드에 얇은 접힘 홈 2줄(y ${FOLD.y.join(', ')}, 배 앞~옆): 숙일 때 줄어든 길이가 홈 두 곳으로 모여 살 주름처럼 바깥으로 접힘 (그림의 주름 = 이 모델). 늘어나는 쪽(등)은 미끄럼으로 구간 전체에 고르게 퍼짐. 기하 모델일 뿐, 실리콘 좌굴·끼임은 시제품으로 확인 필요.</div>`;
  document.getElementById('dimTbl').innerHTML=h;}
