import os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'src'))
def rd(p): return open(p,encoding='utf-8').read()
def wr(p,s): open(p,'w',encoding='utf-8').write(s)

p='02_arm.js';s=rd(p)
a=s.index("const flexAct=part(cyl(ACTS.RS03.r");b=s.index("// ===== upper arm (rotG) =====")
s=s[:a]+r"""// v3 (female-shoulder interface): torso flange Ø72 at torso x=±144 (= this z=+36, O sits 36 mm lateral of it, torso y 466).
// Both shoulder actuators sit INSIDE the torso, coaxial on the flexion axis: flexion drives the yoke directly, abduction (roll) drives an inner shaft
// through the flexion actuator's hollow bore to a 1:1 bevel pair at O. Only a Ø40 bevel housing + yoke sit inside the (female, r≈53) deltoid.
const FLZ=36;
ringMesh(14,36,5,M.plaGrey,torso,V(0,0,FLZ+2.5),'z','몸통 플랜지 Ø72 (몸통 쪽, 참고)','struct');
const flexAct=part(cyl(ACTS.HD70.r,ACTS.HD70.h,M.dark,torso,V(0,0,FLZ+5+ACTS.HD70.h/2),'z',40,undefined,'어깨 굽힘 하모닉','part'),ACTS.HD70.mass);
const abdAct=part(cyl(ACTS.HD70.r,ACTS.HD70.h,M.dark,torso,V(0,0,FLZ+7+ACTS.HD70.h*1.5),'z',40,undefined,'어깨 벌림 하모닉','part'),ACTS.HD70.mass);
label('어깨 굽힘·벌림 하모닉 2개 (몸통 안, 같은 축)',flexAct);
cyl(5,FLZ+8+ACTS.HD70.h*2,M.steel,flexG,V(0,0,(FLZ+8+ACTS.HD70.h*2)/2),'z',12,undefined,'벌림 속축 Ø10 (중공 통과)','pin');
cyl(30,4,M.alu,flexG,V(0,0,FLZ-3),'z',36,undefined,'굽힘 출력 허브','struct');
box(26,26,8,M.alu,flexG,V(0,0,FLZ-9),'굽힘 목','struct');
const bevel=cyl(20,44,M.alu,flexG,V(0,0,0),'x',36,undefined,'베벨 하우징 (O)','struct');
label('어깨 중심 O: 베벨 1:1 하우징 Ø40',bevel);
// gravity compensation (v3): cam + extension spring on each input shaft (torque ≈ c·sin(angle) per axis, 가정)
const GC={frac:0.9,c:0,camR:24};
const camF=part(cyl(GC.camR,5,M.brass,flexG,V(0,0,FLZ-15.5),'z',36,undefined,'굽힘 보상 캠','part'),0.03);
const camA=part(cyl(GC.camR,5,M.brass,flexG,V(0,0,FLZ+12+ACTS.HD70.h*2),'z',36,undefined,'벌림 보상 캠 (속축 끝)','part'),0.03);
camF.userData.role='pin';camA.userData.role='pin';
const springMesh=[0,1].map(i=>{const m=mesh(new THREE.BufferGeometry(),M.spring,torso);m.frustumCulled=false;m.userData.role='flex';m.name='중력보상 스프링'+(i+1);return m;});
const springCable=mesh(new THREE.BufferGeometry(),M.belt,dyn);springCable.frustumCulled=false;springCable.userData.role='flex';springCable.name='중력보상 줄';
label('중력보상 캠·스프링 (축마다 1개)',camA);
[1,-1].forEach(s=>box(4,52,24,M.alu,abdG,V(25*s,-16,0),'벌림 포크'+(s>0?'앞':'뒤'),'struct'));
cyl(41,4,M.alu,abdG,V(0,-44,0),'y',40,undefined,'회전 구동기 받침','struct');
const rotAct=part(cyl(ACTS.RS02.r,ACTS.RS02.h,M.dark,restG,V(47+ACTS.RS02.h/2,0,0),'x',48,undefined,'어깨 회전 QDD','part'),ACTS.RS02.mass);
label('어깨 회전 QDD',rotAct);

"""+s[b:]
s=s.replace("const ACTS={RS03:","const ACTS={HD70:{name:'EYOU RHU20L-70 급 하모닉 일체형 (Ø70×68 mm, 100:1, 판매처 표기 정격 28 / 피크 57 N·m, 중공 13 mm; 질량 0.75 kg 가정)',rated:28,peak:57,mass:0.75,r:35,h:68},\n  RS03:")
wr(p,s)

p='04_skin.js';s=rd(p)
s=s.replace("x=x<0?x*86:x*66;y=y>0?y*80:y*64;z=z>0?z*66:z*72;p.setXYZ(i,x-46,y+4,z);","x=x*54;y=y>0?y*58:y*54;z=z>0?z*48:z*55;p.setXYZ(i,x,y+2,z);")
wr(p,s)

p='06_cables.js';s=rd(p)
a=s.index("// gravity spring (inside torso)");b=s.index("function update(light){")
s=s[:a]+r"""// gravity springs (inside the torso): cam on the flexion hub / on the roll inner shaft -> cable -> vertical extension spring
function updateSpring(){
  const on=document.getElementById('ckSpring').checked&&explode<0.01;springMesh.forEach(m=>m.visible=on);springCable.visible=on;if(!on)return;
  [[FLZ-15.5,S.sflex,0],[FLZ+12+ACTS.HD70.h*2,S.sabd,1]].forEach(([z,ang,i])=>{const L=95+30*Math.sin(ang*D2R);const x=GC.camR*0.6;const zc=i?z+9:z+45;
    const pts=[];const turns=24;for(let j=0;j<=turns*10;j++){const t=j/(turns*10),a=t*turns*Math.PI*2;pts.push(V(x+5*Math.cos(a),-GC.camR-14-L+t*L,zc+5*Math.sin(a)));}
    springMesh[i].geometry.dispose();springMesh[i].geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),turns*16,0.9,5,false);});
  const c1=[V(GC.camR*0.6,-GC.camR,FLZ-15.5),V(GC.camR*0.6,-GC.camR-6,FLZ+20),V(GC.camR*0.6,-GC.camR-14,FLZ+30)].map(p=>torso.localToWorld(p));
  springCable.geometry.dispose();springCable.geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c1,false,'centripetal'),30,0.9,5,false);
}
"""+s[b:]
wr(p,s)

p='08_analysis.js';s=rd(p)
a=s.index("function gcTorque(){");b=s.index("function jointLoads(")
s=s[:a]+r"""function gcTorque(){ // per-axis cam springs: c*sin(flex) about the flexion axis, c*sin(abd) about the abduction axis (가정: cam gives exact sine)
  const xa=V(1,0,0).transformDirection(flexG.matrixWorld);return V(0,0,GC.c*Math.sin(S.sflex*D2R)).addScaledVector(xa,GC.c*Math.sin(S.sabd*D2R));}
"""+s[b:]
a=s.index("function initGC(){");b=s.index("function worstLoads(){")
s=s[:a]+r"""function initGC(){const save=Object.assign({},S);Object.assign(S,ZERO,{sflex:90});setJoints();scene.updateMatrixWorld(true);GC.c=0;
  GC.c=GC.frac*jointLoads(false,false)[0].t;Object.assign(S,save);setJoints();scene.updateMatrixWorld(true);}
"""+s[b:]
wr(p,s)

p='10_ui.js';s=rd(p)
s=s.replace("const CAP={sflex:[20,60],sabd:[20,60],","const CAP={sflex:[ACTS.HD70.rated,ACTS.HD70.peak],sabd:[ACTS.HD70.rated,ACTS.HD70.peak],")
s=s.replace("구동기: ${ACTS.RS03.name} (어깨 굽힘·벌림)","구동기: ${ACTS.HD70.name} ×2 (어깨 굽힘·벌림, 몸통 안)")
a=s.index("  <b>중력보상</b>:");b=s.index("  document.getElementById('torqueTbl').innerHTML=t;")
s=s[:a]+"""  <b>중력보상</b>: 축마다 캠+인장 스프링 (몸통 안). 굽힘 축 c·sin(굽힘), 벌림 축 c·sin(벌림), c = ${GC.c.toFixed(2)} N·m (팔꿈치 0°, 팔 수평 모멘트의 ${GC.frac*100}%). 실제 중력 모멘트는 sin·cos 로 두 축이 엮여 있어 축별 보상은 어긋남 — 굽힘×벌림 격자 (−30…160 × 0…150) 잔여 토크 / 최대 중력 토크: 팔꿈치 0° ${(100*GCR.e0.resid).toFixed(0)}%, 90° ${(100*GCR.e90.resid).toFixed(0)}%. (0길이 스프링 1개 방식은 줄이 O 를 지나 어깨 기구와 부딪혀, 여성 어깨 크기에선 못 씀.) 1 kg 물체는 보상 안 함.</div>`;
"""+s[b:]
wr(p,s)

p='11_main.js';s=rd(p)
old=s[s.index("· 어깨: 굽힘 = "):]
old=old[:old.index("<br>")+4]
s=s.replace(old,"· 어깨: 굽힘·벌림 = ${ACTS.HD70.name} 2개, 몸통 안 같은 축 (벌림은 중공 속축 + O 의 베벨 1:1). 회전 = ${ACTS.RS02.name}. 셔츠로 덮음. 몸통 연결: 몸통 플랜지 Ø72 (torso3d 기준 x ±144, y 466), 어깨 중심 O 는 플랜지에서 36 mm 바깥.<br>")
s=s.replace("<b>출처 (판매처 표기, 구매 전 공식 데이터시트 확인 필요)</b>: RobStride 03","<b>출처 (판매처 표기, 구매 전 공식 데이터시트 확인 필요)</b>: EYOU RHU20L-70 — Ø70×68, 100:1 정격 28 / 피크 57 N·m (입력 2000 rpm 기준 표기), 중공 13 mm (rcdrone.top 판매 페이지). RobStride 03")
wr(p,s)
print('ok')
