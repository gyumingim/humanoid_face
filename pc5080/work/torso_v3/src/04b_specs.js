
// ================= specs (출처 표시: [카탈로그] 판매처·제조사 표기값, [가정] 내 가정) =================
const BATT=(function(){const y0=246,pitch=21.6,rows=10,cells=[],rowZ=[];
  for(let i=0;i<rows;i++){const y=y0+pitch*(i+0.5);const zb=Math.max(-23,zs(y)+16+3.4);rowZ.push(zb);for(const x of[-10.7,10.7])cells.push(V(x,y,zb+1.5+35.15));}
  return {z0:Math.min(...rowZ)+1.5,z1:Math.max(...rowZ)+1.5+70.3,rowZ,pitch,y0,y1:y0+pitch*rows,cells,S:10,P:2,Ah:5.0,Vn:3.6,Rc:0.016,mCell:0.070,
    name:'21700 5.0 Ah 고전류 셀 (Molicel P50B 급, 판매처 표기 기준 5 Ah·연속 60 A·70 g — 가정)'};})();
BATT.Wh=BATT.S*BATT.P*BATT.Ah*BATT.Vn; BATT.V=BATT.S*BATT.Vn;
// lumbar linear actuators: through-screw (screw passes the upper nut trunnion; no body-length limit)
const LIN={A:[V(52,160,32),V(-52,160,32)],B:[V(46,300,56),V(-46,300,56)],
  screw:{name:'SFU1204 볼스크류 Ø12 리드 4',d:12,lead:4,eta:0.9,etaB:0.8,nutD:24,nutFl:40,nutL:40,Ca:902*9.81,C0a:1884*9.81,src:'[카탈로그] Anaheim Automation SFU 시트: d12 l4, 너트 D24·플랜지 40·L40, Ca 902 kgf, C0a 1884 kgf'},
  motor:{name:'maxon EC-i 40 70 W (449470)',D:40,Len:36,m:0.24,Tn:0.0848,Tst:0.728,nN:8720,Vn:36,src:'[카탈로그] maxon 449470: Ø40, 240 g, 정격 84.8 mN·m, 정지 728 mN·m, 정격 8720 rpm @36 V. 길이 36 mm 는 [가정]'},
  gear:{name:'유성 감속기 26:1 2단 (maxon GP 42 C 급) + 벨트 1:1',i:26,eta:0.81*0.95,D:42,Len:55,m:0.31,src:'[가정] 치수·효율·질량 미확인 (GP 42 C 카탈로그 확인 필요)'},
  brake:{name:'무여자 작동(스프링) 브레이크 Ø40×20, 0.10 N·m (모터 축)',T:0.10,D:40,Len:20,m:0.07,P:4,src:'[가정] 형번 미정, 전원 켜야 풀림 (꺼지면 잠김)'},
  derate:0.7, // 폼·실리콘 속 밀폐 연속 토크 비율 [가정]
};
const LPIV=[V(0.76,0,0.65),V(-0.76,0,0.65)]; // lower pivot pin-1 axes (T frame)
LIN.FcScrew=T=>T*2*Math.PI*LIN.screw.eta/(LIN.screw.lead/1000);           // N from screw torque
LIN.Tscrew_cont=LIN.motor.Tn*LIN.derate*LIN.gear.i*LIN.gear.eta;           // N·m at screw (sealed continuous, AK60 output → belt 1:1)
LIN.Fc=LIN.FcScrew(LIN.Tscrew_cont);
LIN.Fp=2500;  // 피크 전류 제한으로 정함 (볼스크류 Ca 의 28 %), [가정]
LIN.vmax=LIN.motor.nN/LIN.gear.i/60*LIN.screw.lead;                          // mm/s at nominal speed
// power-off holding: brake on motor shaft, screw back-driving torque through gearhead
LIN.holdF=F=>F*(LIN.screw.lead/1000)*LIN.screw.etaB/(2*Math.PI)/LIN.gear.i*0.7; // N·m at brake on motor shaft (감속기 역구동 η 0.7 가정)
const TW={name:'프레임리스 BLDC 7010 급 + 사이클로이드 30:1 (가정 Ø80×50, 중공 Ø36)',Tc:24,Tp:66,fric:1.5,src:'[가정] 모터 연속 1.0 / 피크 2.75 N·m × 30 × η 0.8'};
const XR={name:'크로스롤러 RB6013 급 (60×90×13, 0.3 kg)',C0:9000,dp:76,src:'치수·질량 [판매처 표기], C0 9 kN 은 [가정] (카탈로그 미확인)'};
