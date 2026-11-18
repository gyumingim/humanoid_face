// ===== pelvis (v3, 고관절 A안 — 메인 결정 2). 몸통 좌표 ↔ 다리 골반 좌표: leg x = torso z, leg y = torso y, leg z = torso x − 85 =====
// 몸통 예약 (leg3d_progress.md "몸통 예약" 절): R1 굽힘 구동기 원통 r52 x5…73, R2 받침·플랜지, R3 굽힘 출력이 도는 원통 r52 x70…145, R4 허벅지 공간
const TORSO=[];
TORSO.push(bx(-60,60,80,94,-205,35,M.ghost,pelvis,'몸통 골반 주판 (v2, 근사 상자)',{grp:'torso'}));
TORSO.push(cyl(45,13,M.ghost,pelvis,V(-30,101.5,-85),'y','몸통 크로스롤러 (v2)',{grp:'torso'}));
const twOld=cyl(40,50,M.ghostOld,pelvis,V(-30,53,-85),'y');   // torso v2 twist actuator — inside reservation R1 → torso moves it (메인 결정 2)
label('몸통 v2 비틀기 구동기 자리 (예약 R1 과 겹침 → 몸통이 옮김, 검사 제외)',twOld);
const RESV=[];{const mk=(r,x0,x1)=>{const g=new THREE.CylinderGeometry(r,r,x1-x0,36,1,true);g.rotateX(Math.PI/2);const m=new THREE.Mesh(g,M.resv);m.position.set(0,0,(x0+x1)/2-85);pelvis.add(m);RESV.push(m);return m;};
  label('예약 R1 (굽힘 구동기, r52)',mk(52,5,73));label('예약 R3 (굽힘 출력이 도는 공간, r52)',mk(52,73,145));}
// hip flexion actuator (pelvis fixed, on the hip axis, medial of the hip centre)
const flexAct=cyl(49,62,M.rs,pelvis,V(0,0,-46),'z','고관절 굽힘 구동기 AK80-64',{mass:ACT.AK80.mass,cat:'AK80'});
label('고관절 굽힘 AK80-64급 Ø98×62 (골반 안, 고관절 축)',flexAct);
bx(-42,42,-45,61,-83,-77,M.alu,pelvis,'다리 받침 뒤판 Al 6t',{grp:'hipB'});
bx(-30,30,53,61,-83,-65,M.alu,pelvis,'다리 받침 이음판',{grp:'hipB'});
const legFlange=cyl(40,8,M.alu,pelvis,V(0,57,-31),'y','다리 플랜지 Ø80 (몸통 접속면 y61)',{grp:'hipB'});
allow('다리 받침 뒤판 Al 6t','고관절 굽힘 구동기 AK80-64');
label('다리 플랜지 Ø80 (윗면 = 몸통 접속, 볼트원 Ø68 M4×6, 배선 Ø14×2)',legFlange);
const BOLTS=[[0,3],[29.4,-14],[-29.4,-14],[29.4,-48],[-29.4,-48],[0,-65]];   // (leg x, leg z) = torso (z, x−85)
BOLTS.forEach(([x,z],i)=>{const n='플랜지 볼트 M4 #'+(i+1);cyl(2,14,M.steel,pelvis,V(x,60,z),'y',n,{grp:'hipB'});});
const WIRE_H=[[13.5,-7.6],[-13.5,-7.6]];   // Ø14 wiring holes, off-centre (torso x 77.4, z ±13.5)
const markMeshes=[];WIRE_H.forEach(([x,z])=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(7,7,8.6,24),M.hole);m.position.set(x,57,z);pelvis.add(m);markMeshes.push(m);
  rod(V(x,62,z),V(x,47,z+1.5),4,M.wire,pelvis,'배선 묶음 Ø8 (플랜지 구멍 '+(x>0?'앞':'뒤')+')',{grp:'hipB'});});
label('배선 Ø14 구멍 2개 (중심 아님) → 굽힘 축 둘레 배선 고리 (고리 그림 생략)',pelvis,V(13.5,64,-7.6));
// ===== flexion output (rollG): yoke plate, lugs, abduction pin, posterior outrigger with the abduction-linear top pivot =====
cyl(42,4,M.alu2,rollG,V(0,0,-13),'z','굽힘 출력 요크판',{grp:'yoke'});allow('굽힘 출력 요크판','고관절 굽힘 구동기 AK80-64');
bx(23,30,-14,14,-11,11,M.alu,rollG,'요크 귀 앞',{grp:'yoke'});bx(-30,-23,-14,14,-11,11,M.alu,rollG,'요크 귀 뒤',{grp:'yoke'});
bx(-40,-22,14,22,-11,44,M.alu,rollG,'요크 바깥 팔',{grp:'yoke'});
bx(-40,-36,-24,14,28,44,M.alu,rollG,'벌림 리니어 위 포크 a',{grp:'yoke'});bx(-24,-20,-24,14,28,44,M.alu,rollG,'벌림 리니어 위 포크 b',{grp:'yoke'});
cyl(4,22,M.steel,rollG,V(-30,-15,36),'x','벌림 리니어 위 핀 Ø8',{grp:'yoke'});
cyl(5,62,M.steel,rollG,V(0,0,0),'x','벌림 핀 강 Ø10',{grp:'yoke'});
label('굽힘 출력 요크 + 벌림 핀 (고관절 중심, 앞뒤 방향)',rollG,V(26,16,0));
// ===== thigh upper (thighU = abduction stage): hub on the pin, femoral neck plate (lateral first: clears the flex output when adducting), shaft, yaw RS02 =====
cyl(10,44,M.alu,thighU,V(0,0,0),'x','허벅지 허브 (벌림 베어링)',{grp:'thU',rin:5});
{const nk=box(28,56,14,M.alu,thighU,V(0,-27,16.5),'넙다리 목 판 Al 14t',{grp:'thU'});nk.rotation.x=-0.531;}
bx(-16,16,-60,-42,14,36,M.alu,thighU,'큰돌기 블록',{grp:'thU'});
rod(V(3,-50,22),V(0,-170,0),13,M.alu,thighU,'넙다리 관 Al7075 Ø26×3',{grp:'thU',rin:10});
bx(-40,40,-175,-168,-40,40,M.alu,thighU,'대퇴 아래판 Al 7t',{grp:'thU'});
bx(-64,4,-175,-168,24,48,M.alu,thighU,'벌림 리니어 받침 바닥',{grp:'thU'});
bx(-64,-58,-168,-138,26,46,M.alu,thighU,'벌림 리니어 트러니언 판 a',{grp:'thU'});bx(-2,4,-168,-138,26,46,M.alu,thighU,'벌림 리니어 트러니언 판 b',{grp:'thU'});
const yawAct=cyl(39.25,45.5,M.rs,thighU,V(0,-198,0),'y','고관절 회전 구동기 RS02',{mass:ACT.RS02.mass,cat:'RS02'});
allow('대퇴 아래판 Al 7t','고관절 회전 구동기 RS02');
label('고관절 회전 RobStride 02 (허벅지 위 y −175…−221)',yawAct);
// abduction linear (outer-back thigh): 1× ILM50x14 + ball screw Ø12 lead 2, forward type (nut + rod tube move, nothing above the top pivot)
const ABL={B:V(-30,-145,36),T:V(-30,-15,36),r:27,body:44,tube:52,Lrod:66,arm0:0};
ABL.bodyM=cyl(ABL.r,ABL.body,M.dark,thighU,V(0,0,0),'y','벌림 리니어 몸체',{dyn:true,mass:ABL_SPEC.mass,cat:'LINA'});
ABL.tubeM=cyl(12,ABL.tube,M.alu,thighU,V(0,0,0),'y','벌림 리니어 관 Ø24',{dyn:true,rin:10});
ABL.screwM=cyl(6,ABL.tube-2,M.steel,thighU,V(0,0,0),'y','벌림 볼나사 Ø12',{dyn:true});
ABL.rodM=rod(V(0,0,0),V(0,1,0),8,M.steel,thighU,'벌림 로드 관 Ø16',{dyn:true,rin:6.5});
ABL.eyeM=cyl(7,12,M.steel,thighU,V(0,0,0),'x','벌림 로드 눈',{dyn:true});
ABL.stub=[cyl(4,6,M.steel,thighU,V(-60.5,-145,36),'x','벌림 트러니언 핀 a',{grp:'thU'}),cyl(4,6,M.steel,thighU,V(0.5,-145,36),'x','벌림 트러니언 핀 b',{grp:'thU'})];
[['벌림 리니어 몸체','벌림 리니어 관 Ø24'],['벌림 리니어 몸체','벌림 볼나사 Ø12'],['벌림 리니어 관 Ø24','벌림 로드 관 Ø16'],['벌림 볼나사 Ø12','벌림 로드 관 Ø16'],['벌림 로드 관 Ø16','벌림 로드 눈'],
 ['벌림 로드 눈','벌림 리니어 위 핀 Ø8'],['벌림 리니어 몸체','벌림 트러니언 핀 a'],['벌림 리니어 몸체','벌림 트러니언 핀 b'],['벌림 리니어 관 Ø24','벌림 볼나사 Ø12']].forEach(([a,b])=>allow(a,b));
allow('허벅지 허브 (벌림 베어링)','벌림 핀 강 Ø10');allow('허벅지 허브 (벌림 베어링)','요크 귀 앞');allow('허벅지 허브 (벌림 베어링)','요크 귀 뒤');
label('고관절 벌림 리니어 (ILM50x14 + 볼나사 리드 2, 허벅지 바깥 뒤)',ABL.bodyM);
function updateAbd(){const T=thighU.worldToLocal(rollG.localToWorld(ABL.T.clone()));const d=T.clone().sub(ABL.B);const L=d.length(),u=d.multiplyScalar(1/L);ABL.L=L;ABL.Tl=T;
  const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),u);
  const at=(s)=>ABL.B.clone().addScaledVector(u,s);
  ABL.bodyM.quaternion.copy(q);ABL.bodyM.position.copy(at(-6+ABL.body/2));
  ABL.tubeM.quaternion.copy(q);ABL.tubeM.position.copy(at(ABL.body-6+ABL.tube/2));
  ABL.screwM.quaternion.copy(q);ABL.screwM.position.copy(at(ABL.body-6+ABL.tube/2));
  const nut=at(L-ABL.Lrod);ABL.nut=L-ABL.Lrod;placeRod(ABL.rodM,nut,at(L-7));ABL.eyeM.position.copy(T);}
// ===== thigh (lower, after yaw): knee AK80-64 forward/up, medial side plate, knee block =====
cyl(32,4,M.alu2,thighL,V(0,-223,0),'y','회전 출력판');allow('회전 출력판','고관절 회전 구동기 RS02');
bx(-30,24,-231,-225,-42,0,M.alu,thighL,'무릎 모터 위 이음',{grp:'thL'});allow('회전 출력판','무릎 모터 위 이음');
bx(-44,30,-360,-225,-42,-36,M.alu,thighL,'무릎 모터 안쪽 판 Al 6t',{grp:'thL'});
const kneeAct=cyl(49,62,M.rs,thighL,V(KL.O[0],KL.O[1],-5),'z','무릎 구동기 AK80-64',{mass:ACT.AK80.mass,cat:'AK80'});
allow('무릎 모터 안쪽 판 Al 6t','무릎 구동기 AK80-64');
label('무릎 AK80-64급 (허벅지 속, 무릎 위 106) + 4절 링크',kneeAct);
bx(-20,20,-372,-340,-36,-19,M.alu,thighL,'넙다리 무릎 버팀',{grp:'thL'});
bx(-24,24,-405,-358,-19,19,M.alu,thighL,'넙다리 무릎 블록',{grp:'thL'});
cyl(6,58,M.steel,thighL,V(0,-LT,0),'z','무릎 축 핀 Ø12');allow('무릎 축 핀 Ø12','넙다리 무릎 블록');
// femur (visual)
ell(1,M.bone,thighU,V(0,0,0),null,null,22,22,22);rod(V(0,-40,24),V(0,-380,0),12,M.bone,thighU);
[-1,1].forEach(s=>ell(1,M.bone,thighL,V(-2,-LT+2,s*20),null,null,25,22,15));
// knee four-bar: crank on the knee motor (lateral face z 26), coupler rod, rocker on the shank
const crank=bx(-10,KL.a+9,-11,11,26.5,33.5,M.alu,crankG,'무릎 크랭크 Al7075 22×7',{dyn:true});allow('무릎 크랭크 Al7075 22×7','무릎 구동기 AK80-64');
cyl(5,14,M.steel,crankG,V(KL.a,0,KL.zC-3),'z','크랭크 핀',{dyn:true});allow('크랭크 핀','무릎 크랭크 Al7075 22×7');
const coupler=rod(V(0,0,0),V(0,-100,0),6,M.steel,thighL,'무릎 연결봉 강 Ø12',{dyn:true});
allow('크랭크 핀','무릎 연결봉 강 Ø12');
label('무릎 4절: 크랭크 '+KL.a+' / 연결봉 '+KL.b+' / 로커 '+KL.c,coupler);
