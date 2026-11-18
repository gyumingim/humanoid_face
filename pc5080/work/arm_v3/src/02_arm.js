
// ================= data =================
// materials density (g/cm³): PLA printed 1.24×0.6 infill (가정), steel 7.85, aluminium 2.7, carbon 1.6
const DENS={pla:0.75,plaGrey:0.75,shell:1.24,steel:7.85,metal:7.85,alu:2.7,brass:8.5,carbon:1.6,dark:0,servoBlue:0,servoBlack:0};
const HE=10;            // elbow flexion axis sits 10 mm toward the flexion side (human trochlea is anterior to the humeral shaft)
const UA_LEN=290, FA_LEN=235, HS=0.89; // INTERFACES.md: upper arm 290 / forearm 235 / hand 175 (female 165 cm)
const RS_F=10, RS_RL=6, RS_T=10, RS_W=13, RS_TA=4.5, RF=8, RF_T=8, R_CMC=8; // servo pulleys, MCP pulley, thumb MCP pulley, CMC drums (mm)
const SERVO_STD={name:'표준 크기 서보 70 kg·cm급 (40×20×38 mm, 8.4 V, 270°, 판매자 표기 정지토크 6.9 N·m — 가정)',stall:6.86,mass:0.078,L:40,W:20,H:38};
const SERVO_MI={name:'마이크로 서보 13 kg·cm급 (23×12×26 mm, 정지 1.27 N·m, 180° — 가정 사양)',stall:1.27,mass:0.022,L:23,W:12,H:26};
const SERVO_SM={name:'소형 서보 20 kg·cm급 (30×15×32 mm, 정지 2.0 N·m, 270° — 가정 사양)',stall:1.96,mass:0.038,L:30,W:15,H:32};
const ACTS={HD70:{name:'EYOU RHU20L-70 급 하모닉 일체형 (Ø70×68 mm, 100:1, 판매처 표기 정격 28 / 피크 57 N·m, 중공 13 mm; 질량 0.75 kg 가정)',rated:28,peak:57,mass:0.75,r:35,h:68},
  RS03:{name:'RobStride 03 급 QDD (정격 20 / 피크 60 N·m, 106×106×56 mm, 0.88 kg; 판매처 표기)',rated:20,peak:60,mass:0.88,r:53,h:56},
            RS02:{name:'RobStride 02 급 QDD (정격 6 / 피크 17 N·m, Ø78.5×45.5 mm, 0.405 kg; 판매처 표기)',rated:6,peak:17,mass:0.405,r:39.25,h:45.5}};
const ELB_BELT=16/13; // elbow belt reduction 16:13
const CABLE={d:1.5,brk:1400,EA:97000,name:'스테인리스 7×19 Ø1.5 (파단 ~1.4 kN, EA ~97 kN — 가정)'};
const CABLE_MAIN={d:2.0,brk:2500,name:'약지·소지 주 케이블 7×19 Ø2.0 (파단 ~2.5 kN, 가정)'};
const SHEATH={od:4.0,rmin:25,c:0.15,eff:0.7,kComp:0.0025}; // OD mm, min bend radius (가정), liner clearance mm, efficiency, compression mm per N per 100 mm (가정)
const FINGERS=[
 {key:'index',name:'검지',L:[35.6,22.25,17.8],mcp:[81.88,0,24.03],yaw:-6,rS:[9.69,8.93,8.17],rB:[4.97,4.32,3.77],fb1:{a:[-2.76,-5.52],b:[-5.52,2.76]},fb2:{a:[-2.3,-4.23],b:[-7.36,2.3]}},
 {key:'middle',name:'중지',L:[40.05,24.92,18.69],mcp:[84.55,0.45,8.01],yaw:0,rS:[9.97,9.21,8.46],rB:[5.24,4.6,3.96],fb1:{a:[-3.22,-5.52],b:[-5.52,3.22]},fb2:{a:[-2.3,-4.23],b:[-6.9,3.22]}},
 {key:'ring',name:'약지',L:[37.38,24.03,17.8],mcp:[80.99,-1.33,-8.01],yaw:5,rS:[9.4,8.64,7.89],rB:[4.88,4.23,3.68],fb1:{a:[-3.22,-5.52],b:[-5.52,3.22]},fb2:{a:[-2.3,-4.23],b:[-6.9,3.22]}},
 {key:'little',name:'소지',L:[29.37,17.8,16.02],mcp:[73.87,-3.56,-23.14],yaw:12,rS:[8.74,8.07,7.41],rB:[4.23,3.77,3.31],fb1:{a:[-2.76,-5.52],b:[-5.52,2.76]},fb2:{a:[-2.3,-4.05],b:[-7.36,1.38]}},
];
// thumb (v3): CMC = 2 intersecting axes (A: opposition/palmar abduction, B: flexion-adduction across the palm) + MCP input with IP by four-bar
// CMC position/axes from a random + local search (search.js, 400+800 candidates): worst normalised pad gap; see progress notes
let THUMB={C:[35.3,-10.2,17.7],Lmc:37.6,L:[30.3,24.5],rS:[12.2,10.6,9.9],rB:[6.2,5.2,4.4],fb:{a:[-2.30,-4.78],b:[-5.98,2.76]},
  aA:{az:-13.9,el:29.6},bAng:90,d0:{az:31.1,el:-31.1},roll:116.5};
// state
const S={index:15,middle:18,ring:21,little:24,tA:15,tB:5,tflex:10,wflex:5,wdev:3,pron:0,sflex:12,sabd:4,srot:0,elbow:25};
const SL=[
 ['index','검지',0,95],['middle','중지',0,95],['ring','약지',0,95],['little','소지',0,95],
 ['tA','엄지 맞섬 (CMC A)',0,80],['tB','엄지 굽힘·모음 (CMC B)',-20,50],['tflex','엄지 MCP·IP',0,65],
 ['wflex','손목 굽힘',-55,70],['wdev','손목 옆굽힘',-20,30],['pron','아래팔 회전',-80,80],
 ['elbow','팔꿈치',0,135],['sflex','어깨 굽힘',-30,160],['sabd','어깨 벌림',0,150],['srot','어깨 회전',-70,70],
];
let mode='skin',explode=0,waving=false,showCup=false;

// ================= scene graph =================
const world=new THREE.Group();scene.add(world);
const torso=new THREE.Group();world.add(torso);
const flexG=new THREE.Group();world.add(flexG);flexG.userData.parentBody=torso;
const abdG=new THREE.Group();flexG.add(abdG);
const restG=new THREE.Group();abdG.add(restG);
restG.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0,-1,0),V(0,0,-1),V(1,0,0)));
const rotG=new THREE.Group();restG.add(rotG);
const elbowG=new THREE.Group();elbowG.position.set(UA_LEN,0,HE);rotG.add(elbowG);
const pronG=new THREE.Group();pronG.position.set(0,0,-HE);elbowG.add(pronG);
const fore=new THREE.Group();fore.position.set(FA_LEN,0,0);pronG.add(fore);
const wristDevG=new THREE.Group();fore.add(wristDevG);
const wristFlexG=new THREE.Group();wristDevG.add(wristFlexG);
const hand=new THREE.Group();wristFlexG.add(hand);
const dyn=new THREE.Group();scene.add(dyn);
[torso,flexG,abdG,restG,rotG,elbowG,pronG,fore,wristDevG,wristFlexG,hand].forEach((g,i)=>g.userData.joint=['몸통','어깨굽힘','어깨벌림','어깨회전전','위팔','팔꿈치요크','회전','아래팔','손목링','손목굽힘','손'][i]);
pronG.userData.joint=null; // pronG and fore are the same rigid body
wristFlexG.userData.joint=null; // wristFlexG and hand are the same rigid body

const explodeList=[];function regExplode(o,off){explodeList.push([o,o.position.clone(),off]);}
const labels=[];function label(txt,obj,p){labels.push({txt,obj,p:p||V(0,0,0)});}
const BOM=[]; // purchased items without a mesh-derived mass: {n, m(kg), g(body), p(local)}
function part(m,mass){m.userData.mass=mass;return m;}

// ===== torso (shirt) + shoulder =====
// shoulder centre O = world origin. torso midline at z=+188. QDD actuators: flexion inside the torso, abduction behind the shoulder, rotation at the top of the upper arm.
const TORSO_KEYS=[{x:-92,a:30,b:28},{x:-85,a:80,b:46},{x:-76,a:132,b:66},{x:-40,a:135,b:84},{x:40,a:132,b:94},{x:95,a:117,b:98},{x:180,a:112,b:100},{x:320,a:104,b:92},{x:466,a:118,b:90},{x:500,a:115,b:88}];
TORSO_KEYS.forEach(k=>{k.zc=165;}); // midline 165 mm medial of O (INTERFACES.md)
const torsoGeo=loftGeo(TORSO_KEYS,2.6,8,72,(x,th)=>{const c=Math.cos(th),s=Math.sin(th);return -8*Math.exp(-sq((x+25)/30))*Math.max(0,c)**4 + 6*Math.exp(-sq((x-90)/60))*Math.max(0,s)**2;},envAtM);
torsoGeo.rotateZ(-Math.PI/2); // loft x → world -y ; loft y → world x (depth) ; loft z → world z (width)
const torsoShell=mesh(torsoGeo,M.shirt,torso,null,true);torsoShell.userData.cover='torso';
torsoShell.position.set(0,0,0);
// v3 (female-shoulder interface): torso flange Ø72 at torso x=±144 (= this z=+36, O sits 36 mm lateral of it, torso y 466).
// Both shoulder actuators sit INSIDE the torso, coaxial on the flexion axis: flexion drives the yoke directly, abduction (roll) drives an inner shaft
// through the flexion actuator's hollow bore to a 1:1 bevel pair at O. Only a Ø40 bevel housing + yoke sit inside the (female, r≈53) deltoid.
const FLZ=36;
ringMesh(10,40,5,M.plaGrey,torso,V(0,0,FLZ+2.5),'z','몸통 플랜지 Ø80 (몸통 쪽, 참고)','struct');
const flexAct=part(cyl(ACTS.HD70.r,ACTS.HD70.h,M.dark,torso,V(0,0,FLZ+5+ACTS.HD70.h/2),'z',40,undefined,'어깨 굽힘 하모닉','part'),ACTS.HD70.mass);
const ROLLY=-78,BELTZ=FLZ+5+ACTS.HD70.h+6;
const abdAct=part(cyl(ACTS.HD70.r,ACTS.HD70.h,M.dark,torso,V(0,ROLLY,FLZ+5+ACTS.HD70.h/2),'z',40,undefined,'어깨 벌림 하모닉','part'),ACTS.HD70.mass);
part(cyl(18,6,M.metal,torso,V(0,ROLLY,BELTZ),'z',32,undefined,'벌림 벨트 풀리(구동)','part'),0.02);
(function(){const pts=[];for(let i=0;i<=24;i++){const a=Math.PI*i/24;pts.push(V(18*Math.cos(a),18*Math.sin(a),BELTZ));}for(let i=0;i<=24;i++){const a=Math.PI+Math.PI*i/24;pts.push(V(18*Math.cos(a),ROLLY+18*Math.sin(a),BELTZ));}const m=mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,true),120,1.2,6,true),M.belt,torso);m.userData.role='flex';m.name='벌림 벨트';})();
label('어깨 굽힘·벌림 하모닉 2개 (몸통 안, 같은 축)',flexAct);
cyl(5,BELTZ+12,M.steel,flexG,V(0,0,(BELTZ+12)/2),'z',12,undefined,'벌림 속축 Ø10 (중공 통과)','pin');
cyl(18,6,M.metal,flexG,V(0,0,BELTZ),'z',32,undefined,'벌림 벨트 풀리(속축)','pin');
cyl(30,4,M.alu,flexG,V(0,0,FLZ-3),'z',36,undefined,'굽힘 출력 허브','struct');
box(26,26,8,M.alu,flexG,V(0,0,FLZ-9),'굽힘 목','struct');
const bevel=cyl(20,44,M.alu,flexG,V(0,0,0),'x',36,undefined,'베벨 하우징 (O)','struct');
label('어깨 중심 O: 베벨 1:1 하우징 Ø40',bevel);
// gravity compensation (v3): cam + extension spring on each input shaft (torque ≈ c·sin(angle) per axis, 가정)
const GC={frac:0.9,c:0,camR:24};
const camF=part(cyl(GC.camR,5,M.brass,flexG,V(0,0,FLZ-15.5),'z',36,undefined,'굽힘 보상 캠','part'),0.03);
const camA=part(cyl(GC.camR,5,M.brass,flexG,V(0,0,BELTZ+8),'z',36,undefined,'벌림 보상 캠 (속축 끝)','part'),0.03);
camF.userData.role='pin';camA.userData.role='pin';
const springMesh=[0,1].map(i=>{const m=mesh(new THREE.BufferGeometry(),M.spring,torso);m.frustumCulled=false;m.userData.role='flex';m.name='중력보상 스프링'+(i+1);return m;});
const springCable=mesh(new THREE.BufferGeometry(),M.belt,dyn);springCable.frustumCulled=false;springCable.userData.role='flex';springCable.name='중력보상 줄';
label('중력보상 캠·스프링 (축마다 1개)',camA);
[1,-1].forEach(s=>box(4,52,24,M.alu,abdG,V(25*s,-16,0),'벌림 포크'+(s>0?'앞':'뒤'),'struct'));
cyl(41,4,M.alu,abdG,V(0,-44,0),'y',40,undefined,'회전 구동기 받침','struct');
const rotAct=part(cyl(ACTS.RS02.r,ACTS.RS02.h,M.dark,restG,V(47+ACTS.RS02.h/2,0,0),'x',48,undefined,'어깨 회전 QDD','part'),ACTS.RS02.mass);
label('어깨 회전 QDD',rotAct);

// ===== upper arm (rotG) =====
const UA_KEYS=[{x:-14,a:27.6,b:27.6},{x:6,a:43.2,b:43.2},{x:44,a:46.9,b:46.0},{x:97,a:46.0,b:43.2},{x:145,a:45.5,b:41.4},{x:193,a:42.3,b:39.6},{x:237,a:39.1,b:38.6},{x:276,a:36.3,b:39.1},{x:302,a:34.0,b:37.7},{x:321,a:27.6,b:30.4},{x:335,a:7.4,b:7.4}];
const UA_N=2.15;
function uaBump(x,th){ // biceps front (+z: th~0), triceps back, deltoid
  const c=Math.cos(th);
  return 3.6*Math.exp(-sq((x-165)/46))*Math.max(0,c)**2 + 3.2*Math.exp(-sq((x-126)/58))*Math.max(0,-c)**2 + 3*Math.exp(-sq((x-40)/35));
}
part(cyl(36,4,M.alu,rotG,V(104,0,0),'x',40,undefined,'위팔 상단 플랜지','struct'),0);
[1,-1].forEach(s=>cylBetween(V(106,-30,12*s),V(UA_LEN-38,-30,12*s),6,M.carbon,rotG,undefined,'위팔 카본관'+(s>0?'앞':'뒤'),'struct'));
box(5,52,32,M.alu,rotG,V(UA_LEN-35,-6,0),'위팔 가로판','struct');
[1,-1].forEach(s=>box(36,3,30,M.alu,rotG,V(UA_LEN-16,22.5*s,0),'팔꿈치 클레비스'+(s>0?'+':'-'),'struct'));
const elbAct=part(cyl(ACTS.RS02.r,ACTS.RS02.h,M.dark,rotG,V(150,0,0),'y',48,undefined,'팔꿈치 QDD','part'),ACTS.RS02.mass);
box(30,8,30,M.alu,rotG,V(150,-27,0),'팔꿈치 구동기 받침','struct');
label('팔꿈치 QDD + 벨트 1.5:1',elbAct,V(0,0,40));
const actPul=part(cyl(13,5,M.metal,rotG,V(150,27,0),'y',32,undefined,'벨트 풀리(소)','part'),0);
(function(){const c1=[150,0],r1=13,c2=[UA_LEN,HE],r2=16;const dx=c2[0]-c1[0],dz=c2[1]-c1[1],D=Math.hypot(dx,dz),base=Math.atan2(dz,dx);const b=Math.asin((r2-r1)/D);const pts=[];
  for(let i=0;i<=24;i++){const a=base+Math.PI/2+b+(Math.PI-2*b)*i/24;pts.push(V(c1[0]+r1*Math.cos(a),27,c1[1]+r1*Math.sin(a)));}
  for(let i=0;i<=24;i++){const a=base-Math.PI/2-b+(Math.PI+2*b)*i/24;pts.push(V(c2[0]+r2*Math.cos(a),27,c2[1]+r2*Math.sin(a)));}
  const m=mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,true),160,1.4,6,true),M.belt,rotG);m.userData.role='flex';m.name='팔꿈치 벨트';m.userData.curve=pts;})();

// ===== elbow yoke (elbowG) + pronation unit =====
// yoke: hub on the elbow pin between the clevis plates, neck, Ø20 steel shaft on the forearm axis carrying two 6804 bearings (20×32×7);
// the pronation servo in the forearm drives the shaft end directly (1:1, 270° servo; pronation range 160°).
const elbPul=part(cyl(16,5,M.metal,elbowG,V(0,27,0),'y',40,undefined,'팔꿈치 풀리','part'),0);
cyl(12,40,M.pla,elbowG,V(0,0,0),'y',32,undefined,'팔꿈치 허브(요크)','struct');
const elbowPin=cyl(4,52,M.steel,elbowG,V(0,0,0),'y',20,undefined,'팔꿈치 축 Ø8','pin');
box(28,20,14,M.pla,elbowG,V(20,0,-7),'요크 목','struct');
const yShaft=cyl(10,44,M.steel,elbowG,V(50,0,-HE),'x',24,undefined,'요크 축 Ø20','struct');
[40,60].forEach((x,i)=>{part(ringMesh(10,12.6,7,M.metal,elbowG,V(x,0,-HE),'x','베어링 내륜'+(i+1),'part'),0.004);});
part(cyl(9,3,M.steel,elbowG,V(73.5,0,-HE),'x',24,undefined,'회전 커플링','part'),0.006);
label('아래팔 회전: 6804 베어링 ×2 (팔꿈치 축에서 40·60 mm) + 서보 직결',yShaft);

// ===== forearm (fore) =====
// skin profile: max girth at ~30 % from the elbow, monotone taper to the wrist (target 270–290 / 160–180 mm)
const FA_KEYS=[{x:-266,a:20,b:22},{x:-255,a:32,b:35},{x:-235,a:39,b:38},{x:-200,a:43.5,b:36.5},{x:-165,a:44.4,b:35.3},{x:-121,a:43.3,b:32.8},{x:-77,a:38.7,b:28.6},{x:-33,a:32.8,b:23},{x:0,a:28,b:19},{x:12,a:27,b:16.5},{x:23,a:25.5,b:14.5},{x:34,a:19.5,b:9},{x:41,a:5,b:3.5}];
const FA_N=2.3;
const faEnv=x=>envAtM(FA_KEYS,x);
function faBump(x,th){const c=Math.cos(th),s=Math.sin(th); // brachioradialis (radial, proximal), flexor mass (palmar), ulna ridge (dorsal-ulnar)
  return 2.0*Math.exp(-sq((x+188)/40))*Math.max(0,c)**2 + 1.4*Math.exp(-sq((x+166)/48))*Math.max(0,-s)**2 - 0.8*Math.exp(-sq((x+105)/105))*Math.max(0,s*(-c))*1.5;}
const faShellKeys=FA_KEYS.filter(k=>k.x>-212&&k.x<-15).map(k=>({x:k.x,a:k.a-3,b:k.b-3}));
const faShell=mesh(loftGeo(faShellKeys,FA_N,6,40,null,envAtM),M.shell,fore);faShell.castShadow=false;faShell.userData.role='shellEnv';faShell.name='아래팔 셸';
faShell.userData.mass=0; // computed from area below
label('아래팔 외골격 셸 (PLA 2 mm)',faShell,V(-130,30,0));
// bearing outer races + bulkheads (forearm side)
[40,60].forEach((d,i)=>{const x=d-FA_LEN;part(ringMesh(13.4,16,7,M.metal,fore,V(x,0,0),'x','베어링 외륜'+(i+1),'part'),0.004);ringMesh(16,22,7,M.pla,fore,V(x,0,0),'x','베어링 하우징'+(i+1),'struct');});
[1,-1].forEach(s=>box(20,4,6,M.pla,fore,V(-185,19*s,0),'하우징 연결'+(s>0?'+':'-'),'struct'));
// spine (carbon) from the bearing housings to the wrist stop plate, dorsal-ulnar
// servo layout: R1 (d 84-122): pronation servo (axial shaft, centre) + index + middle ; R2 (d 126-164): ring/little + thumb flexion ;
// R3 (d 170-200): wrist P,Q (small, pulleys r15 up/down) ; R4 (d 208-231): thumb CMC A,B (micro, at the sides so the cable lane stays free in the middle)
const SV={};
function servoStd(key,name,cx,cz,up,rs){const b=part(box(40,38,20,M.servoBlue,fore,V(cx,0,cz),'서보 '+name,'part'),SERVO_STD.mass);
  const xs=cx+10,py=up?22:-22;const pul=part(cyl(rs,3,M.metal,fore,V(xs,py,cz),'y',36,undefined,'서보 풀리 '+name,'part'),0.004);
  cyl(3,2.5,M.dark,fore,V(xs,up?19.75:-19.75,cz),'y',12,undefined,'서보 축 '+name,'pin');
  SV[key]={b,pul,xs,zc:cz,py,rs,up,name,cls:'std'};label('서보 '+name,b);return SV[key];}
function servoSm(key,name,cx,cz,up,rs,dy){dy=dy||0;const b=part(box(30,32,15,M.servoBlack,fore,V(cx,(up?-2:2)+dy,cz),'서보 '+name,'part'),SERVO_SM.mass);
  const xs=cx+7.5,py=(up?17:-17)+dy;const pul=part(cyl(rs,3,M.metal,fore,V(xs,py,cz),'y',32,undefined,'서보 풀리 '+name,'part'),0.003);
  cyl(2.5,1.5,M.dark,fore,V(xs,(up?14.75:-14.75)+dy,cz),'y',12,undefined,'서보 축 '+name,'pin');
  SV[key]={b,pul,xs,zc:cz,py,rs,up,name,cls:'sm'};label('서보 '+name,b);return SV[key];}
function servoMicro(key,name,cx,cz,up,rs){const b=part(box(23,26,12,M.servoBlack,fore,V(cx,up?-2:2,cz),'서보 '+name,'part'),SERVO_MI.mass);
  const xs=cx+6,py=up?14:-14;const pul=part(cyl(rs,2.5,M.metal,fore,V(xs,py,cz),'y',24,undefined,'서보 풀리 '+name,'part'),0.002);
  cyl(2,1.5,M.dark,fore,V(xs,up?11.75:-11.75,cz),'y',12,undefined,'서보 축 '+name,'pin');
  SV[key]={b,pul,xs,zc:cz,py,rs,up,name,cls:'mi'};label('서보 '+name,b);return SV[key];}
const pronServo=part(box(38,40,20,M.servoBlack,fore,V(-139,10,0),'아래팔 회전 서보','part'),SERVO_STD.mass);
label('아래팔 회전 서보 (축 직결)',pronServo);
servoStd('index','검지',-140,22,true,RS_F);
servoStd('middle','중지',-140,-22,true,RS_F);
servoStd('ringlittle','약지·소지',-97,11,false,RS_RL);
servoStd('tflex','엄지 MCP·IP',-97,-11,false,RS_T);
servoSm('wP','손목 P',-60,8.5,true,RS_W,2);
servoSm('wQ','손목 Q',-60,-8.5,false,RS_W,-2);
servoMicro('tA','엄지 CMC A',-32.5,15,true,RS_TA);
servoMicro('tB','엄지 CMC B',-32.5,-15,false,RS_TA);
// differential (whiffletree) for ring + little: floating pulleys on the main cable, flexor and extensor sides
const DIFF={};[[-1,'굴곡'],[1,'신전']].forEach(([s,n])=>{const x=s<0?-74:-66,z=22;const g=new THREE.Group();g.position.set(x,-21,z);fore.add(g);
  const p=part(cyl(5,3,M.metal,g,V(0,0,0),'y',24,undefined,'차동 풀리 '+n,'part'),0.003);box(9,3,3,M.pla,fore,V(x,-21,z+6.5),'차동 슬롯 '+n,'struct');DIFF[s]={g,p,x0:x,z};});
label('약지·소지 차동 풀리 (균등기)',DIFF[-1].p);
// wrist stop plate (sheath stops), wrist carpi guides, forearm fork arms
const stopPlate=box(4,22,30,M.pla,fore,V(-16,0,0),'시스 멈춤판','struct');
label('시스 멈춤판 (아래팔)',stopPlate);
[1,-1].forEach(s=>{box(12,3,10,M.alu,fore,V(-6,13.5*s,0),'손목 포크'+(s>0?'+':'-'),'struct');});
const WG=[[1,1],[1,-1],[-1,1],[-1,-1]].map(([sy,sz])=>part(cyl(2.5,4,M.metal,fore,V(-12,14*sy,13.5*sz),'z',12,undefined,'손목 줄 가이드'+sy+sz,'part'),0.001));

// ===== wrist: Cardan frame (7075 aluminium) — dev axis = y (pins top/bottom), flex axis = z (pins on the sides) =====
const FRAME={hy:11,hz:19,iy:8,iz:16,t:8};
[1,-1].forEach(s=>{box(FRAME.t,FRAME.hy-FRAME.iy,2*FRAME.hz,M.alu,wristDevG,V(0,s*(FRAME.hy+FRAME.iy)/2,0),'짐벌 틀 위아래'+s,'struct');
  box(FRAME.t,2*FRAME.iy,FRAME.hz-FRAME.iz,M.alu,wristDevG,V(0,0,s*(FRAME.hz+FRAME.iz)/2),'짐벌 틀 옆'+s,'struct');
  cyl(2,5,M.steel,wristDevG,V(0,s*(FRAME.hy+2.5),0),'y',12,undefined,'옆굽힘 핀'+s,'pin');
  cyl(2,5,M.steel,wristDevG,V(0,0,s*(FRAME.hz+2)),'z',12,undefined,'굽힘 핀'+s,'pin');});
label('손목 카르단 틀 (7075 알루미늄, 속으로 시스 14줄)',wristDevG,V(0,FRAME.hy,0));
// carpi cable rollers on the frame (keep the wrist moment arm at large flexion)
const WR=[[1,1],[1,-1],[-1,1],[-1,-1]].map(([sy,sz])=>{const r=part(cyl(2,4,M.metal,wristDevG,V(0,13.2*sy,13.5*sz),'z',12,undefined,'손목 줄 롤러'+sy+sz,'part'),0.001);box(4,2.6,3,M.alu,wristDevG,V(0,(FRAME.hy+0.4)*sy,13.5*sz+(sz>0?-3.6:3.6)),'롤러 받침'+sy+sz,'struct');return r;});
