
// ================= mass budget (부품표 합, 추정) =================
let SKINAREA=0,SKINC=[V(0,0,0),V(0,0,0)],SKINA2=[0,0];
(function(){const ix=skinGeo.index.array,a=V(0,0,0),b=V(0,0,0),c=V(0,0,0);
  for(let t=0;t<ix.length;t+=3){a.fromArray(REST,3*ix[t]);b.fromArray(REST,3*ix[t+1]);c.fromArray(REST,3*ix[t+2]);
    const ar=b.clone().sub(a).cross(c.clone().sub(a)).length()/2;const cen=a.clone().add(b).add(c).multiplyScalar(1/3);const k=cen.y<110?0:1;
    SKINAREA+=ar;SKINA2[k]+=ar;SKINC[k].addScaledVector(cen,ar);}
  SKINC[0].multiplyScalar(1/SKINA2[0]);SKINC[1].multiplyScalar(1/SKINA2[1]);})();
const SKIN_KG=A=>A*1e-6*(0.004*1070+0.006*450); // silicone 4 mm ×1.07 + gel/foam 6 mm × 0.45 (가정), per m²
function polyArea(P){let a=0;for(let i=0,j=P.length-1;i<P.length;j=i++)a+=(P[j][0]+P[i][0])*(P[j][1]-P[i][1]);return Math.abs(a/2);}
const PLATE=PARTS.find(o=>o.name.indexOf('골반 주판')===0);const PLATE_KG=polyArea(PLATE.prm.poly)*16*2.7e-6*0.55; // 포켓 가공 55 % 남김 (가정)
const LINSIDE=LIN.motor.m+LIN.gear.m+LIN.brake.m+0.12; // + 하우징·베어링 (가정 0.12)
const ITEMS=[
 ['골반 주판 Al 16t (포켓 55 %)','P',PLATE_KG,V(0,69,-20)],
 ['비틀기 구동기 (가정 Ø80×42)','P',0.85,V(0,98,TWZ)],
 ['크로스롤러 RB6013 급 [판매처 0.3]','P',0.3,V(0,XRY,TWZ)],
 ['비틀기 하우징 Al 관 Ø96 + 다리 접속 볼트 12','P',0.25,V(0,98,TWZ)],
 ['장골·치골·천골 PLA 외형','P',0.35,V(0,40,-30)],
 ['피부+폼 (골반 구간, 면적 계산)','P',SKIN_KG(SKINA2[0]),SKINC[0]],
 ['T 허브·기둥·아래 포크·받침 Al + 아래 클레비스·핀','T',0.75,V(0,145,0)],
 ['리니어 구동부 ×2 (모터 0.24 + 감속기·벨트 0.31 + 브레이크 0.07 + 하우징 0.12)','T',2*LINSIDE,V(0,200,0)],
 ['L5·L4 뒤 덮개 PLA','T',0.05,V(0,140,-55)],
 ['짐벌 링 Ø12 + 핀 4 (강)','R',0.1,J.clone()],
 ['L3 덮개','R',0.02,V(0,192,-50)],
 ['볼스크류·너트·보호관 ×2','C',0.6,V(0,300,52)],
 ['위 포크 + 척추관 Al','C',0.4,V(0,330,-35)],
 ['흉곽 (PLA 갈비뼈 + TPU 연골 + 흉골)','C',0.75,V(0,410,0)],
 ['흉추·L1·L2 덮개 PLA','C',0.25,V(0,420,-50)],
 ['배터리 셀 20 × 70 g','C',BATT.S*BATT.P*BATT.mCell,V(0,(BATT.y0+BATT.y1)/2,12)],
 ['셀 홀더 + Al 케이지 + BMS·드라이버 보드','C',0.5,V(0,336,12)],
 ['메인 컴퓨터 + 방열판','C',0.35,V(0,484,6)],
 ['송풍기 + 덕트 2 (Ø32) + TPU 이음','C',0.2,V(0,530,-10)],
 ['숨쉬기 서보 + 흉골판','C',0.08,V(0,396,63)],
 ['목 기둥 + Ø60 플랜지','C',0.18,V(0,575,-22)],
 ['어깨 상자 탭 4 + 팔 플랜지 ×2','C',0.25,V(0,400,0)],
 ['쇄골·견갑골 PLA','C',0.3,V(0,470,-30)],
 ['배선 (몸통 안)','C',0.45,V(0,350,-10)],
 ['피부+폼 (허리·가슴·목·어깨, 면적 계산)','C',SKIN_KG(SKINA2[1]),SKINC[1]],
];
const SUB=ITEMS.reduce((s,i)=>s+i[2],0);ITEMS.push(['볼트·브래킷·접착 여유 10 %','C',0.1*SUB,V(0,300,0)]);
// other modules (whole-body table). 값 출처: INTERFACES 목표 + hand3d_progress (몸통 속 팔 쪽 1.65 kg/쪽)
const BODY={armOut:2.53,armIn:1.66,leg:10.9,head:4.5,target:50,tol:3,legCalc:55,
  src:'팔(몸통 밖) 2.53 = hand3d v4 부품표 (몸통 속 구동기 제외로 읽음 — 불확실), 몸통 속 팔 쪽 1.66 = EYOU 하모닉 0.811 ×2 (판매처 값, hand3d v5) + 벨트·풀리 0.04, 다리 10.9 = leg3d v2 부품표 (골반 속 고관절 굽힘 구동기 포함 — 다리 몫; v3 값 나오면 교체), 머리 4.5 = INTERFACES 목표'};
const EXT={head:['머리+목 기구 (목표 4.5)','C',4.5,V(0,700,10)],
  armIn:[['몸통 속 어깨 구동기 우 (EYOU ×2, 1.66)','C',BODY.armIn,V(90,427,0)],['몸통 속 어깨 구동기 좌','C',BODY.armIn,V(-90,427,0)]],
  armA:[['오른팔 (내림, hand3d v4 2.53)','C',BODY.armOut,V(180,300,0)],['왼팔 (내림)','C',BODY.armOut,V(-180,300,0)]],
  armB:[['오른팔 (앞으로 수평)','C',BODY.armOut,V(165,466,260)],['왼팔 (앞으로 수평)','C',BODY.armOut,V(-165,466,260)],['오른손 물체 1 kg','C',1,V(165,466,620)],['왼손 물체 1 kg','C',1,V(-165,466,620)]]};
function massList(scen){const L=ITEMS.slice();if(scen){L.push(EXT.head);EXT.armIn.forEach(a=>L.push(a));(scen==='B'?EXT.armB:EXT.armA).forEach(a=>L.push(a));}return L;}
function comOf(F,L){let m=0;const c=V(0,0,0);L.forEach(([,f,mm,p])=>{m+=mm;c.addScaledVector(p.clone().applyMatrix4(F[f]),mm);});return {m,c:c.multiplyScalar(1/m)};}
function potential(P,L){const F=frameMats(P);let v=0;L.forEach(([,f,m,p])=>{v+=m*G*p.clone().applyMatrix4(F[f]).y/1000;});return v;}
function dP(P,k,h){const a=Object.assign({},P),b=Object.assign({},P);a[k]+=h;b[k]-=h;return [a,b];}
function dPot(P,L,k,h){const [a,b]=dP(P,k,h);return (potential(a,L)-potential(b,L))/(2*h*D2R);}
function inertia(P,L,k){const h=0.5;const [a,b]=dP(P,k,h);const Fa=frameMats(a),Fb=frameMats(b);let I=0;
  L.forEach(([,f,m,p])=>{const d=p.clone().applyMatrix4(Fa[f]).sub(p.clone().applyMatrix4(Fb[f])).length()/1000/(2*h*D2R);I+=m*d*d;});return I+(k==='tw'?0.06:0.08);}
function linJac(P){const h=0.5,out={};for(const k of['f','s']){const [a,b]=dP(P,k,h);const La=linLenP(a),Lb=linLenP(b);out[k]=[0,1].map(i=>(La[i]-Lb[i])/1000/(2*h*D2R));}return out;}
const ACC={tw:15,bend:8}; // rad/s² (가정)
const SKINRES={f:15,s:8}; // 피부·폼 저항 토크 N·m (굽힘 50° / 옆 25° 에서, 선형, 가정)
function linForces(J,Qf,Qs){const a=J.f[0],b=J.f[1],c=J.s[0],d=J.s[1];const det=a*d-b*c;return [(Qf*d-b*Qs)/det,(a*Qs-c*Qf)/det];}
function analyse(scen){
  const L=massList(scen);const res={worstFs:0,worstFp:0,worstFsAt:'',worstFpAt:'',gf:0,gs:0,If:0,Is:0,Lmin:1e9,Lmax:-1e9,armMin:1e9,armMinS:1e9,gfSk:0,holdMax:0,vNeed:0};
  for(let f=-20;f<=50;f+=10)for(let s0=-25;s0<=25;s0+=12.5){const s=clamp(s0,-sideLim(f),sideLim(f));const P={tw:0,f,s};/* tw 0: 비틀기는 리니어 길이에 영향 없음 */
    const gF=dPot(P,L,'f',0.5),gS=dPot(P,L,'s',0.5);const If=inertia(P,L,'f'),Is=inertia(P,L,'s');
    const kF=SKINRES.f*Math.abs(f)/50,kS=SKINRES.s*Math.abs(s)/25; // skin resists moving away from upright; worst case: adds to |gravity| (보수적)
    const QF=gF+Math.sign(gF||1)*kF,QS=gS+Math.sign(gS||1)*kS;
    res.gf=Math.max(res.gf,Math.abs(gF));res.gs=Math.max(res.gs,Math.abs(gS));res.gfSk=Math.max(res.gfSk,Math.abs(QF));res.If=Math.max(res.If,If);res.Is=Math.max(res.Is,Is);
    const J=linJac(P);const Fs=linForces(J,QF,QS);
    let Fp=0;for(const sa of[-1,1])for(const sb of[-1,1]){const F=linForces(J,QF+sa*If*ACC.bend,QS+sb*Is*ACC.bend);Fp=Math.max(Fp,Math.abs(F[0]),Math.abs(F[1]));}
    const fsm=Math.max(Math.abs(Fs[0]),Math.abs(Fs[1]));
    if(fsm>res.worstFs){res.worstFs=fsm;res.worstFsAt=`굽힘 ${f}°, 옆 ${f1(s)}°`;}
    if(Fp>res.worstFp){res.worstFp=Fp;res.worstFpAt=`굽힘 ${f}°, 옆 ${f1(s)}°`;}
    const Ls=linLenP(P);res.Lmin=Math.min(res.Lmin,...Ls);res.Lmax=Math.max(res.Lmax,...Ls);
    res.armMin=Math.min(res.armMin,Math.abs(J.f[0])*1000,Math.abs(J.f[1])*1000);res.armMinS=Math.min(res.armMinS,Math.abs(J.s[0])*1000,Math.abs(J.s[1])*1000);
    res.holdMax=Math.max(res.holdMax,LIN.holdF(fsm));}
  res.Itw=Math.max(inertia({tw:0,f:0,s:0},L,'tw'),inertia({tw:0,f:50,s:0},L,'tw'));
  res.gtw=Math.abs(dPot({tw:20,f:50,s:0},L,'tw',0.5));
  return res;
}
