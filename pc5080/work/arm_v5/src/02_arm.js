
// ================= data =================
// materials density (g/cm³): PLA printed 1.24×0.6 infill (가정), steel 7.85, aluminium 2.7, carbon 1.6
const DENS={pla:0.75,plaGrey:0.75,shell:1.24,steel:7.85,metal:7.85,alu:2.7,brass:8.5,carbon:1.6,dark:0,servoBlue:0,servoBlack:0};
const HE=10;            // elbow flexion axis sits 10 mm toward the flexion side
const UA_LEN=290, FA_LEN=235, HS=0.89; // INTERFACES.md: upper arm 290 / forearm 235 / hand 175 (female 165 cm)
const RF=7.5, RF_T=7, R_CMC=7;
const RPUL=k=>k==='little'?6.5:RF; // MCP pulley radius per finger (little finger is thinner) // MCP pulley, thumb MCP pulley, CMC drums (mm)
// v4 actuators (catalogue values with source; everything else 가정)
const XC={name:'Dynamixel XC330-M288-T',spec:'20×34×26 mm, 23 g, 288.35:1, 정지 1.10 N·m·97 rpm @6 V / 0.93 N·m·81 rpm @5 V, 다회전 모드 (ROBOTIS e-Manual)',stall:1.10,stall5:0.93,rpm:97,mass:0.023,W:20,H:34,D:26};
const R_SP=2.0, R_SPC=2.5;       // v5: spool core r2.0 on the XC330 horn, cable centre r2.5 (Ø1.0 cable) — 5 V force target (D/d 4: 굽힘 피로 위험, 가정)
const XC_HORN=7;                 // horn axis offset from body centre along H (가정 — 도면 확인 필요)
const N20={name:'N20 마이크로 기어모터 HPCB 6 V 100:1',spec:'단면 10×12 mm, 정지 1.6 kg·cm = 0.157 N·m (외삽), 무부하 330 rpm (Pololu 표기); 길이 24 mm·질량 10 g 는 가정',stall:0.157,rpm:330,mass:0.010};
const SCREW={name:'M4×0.7 나사봉 + 황동 너트 (리드 0.7 mm, 효율 0.3, 자체 잠김 — 가정)',lead:0.7,eff:0.3,use:0.5};
const ACTS={HD70:{name:'EYOU RHU20L-70 급 하모닉 일체형 (Ø70×68 mm, 100:1, 판매처 표기 정격 28 / 피크 57 N·m, 중공 13 mm; 질량 0.811 kg 판매처 표기, 브레이크형 0.832)',rated:28,peak:57,mass:0.811,r:35,h:68},
            RS02:{name:'RobStride 02 급 QDD (정격 6 / 피크 17 N·m, Ø78.5×45.5 mm, 0.405 kg; 판매처 표기)',rated:6,peak:17,mass:0.405,r:39.25,h:45.5}};
const ELB_BELT=1; // v4: elbow belt 1:1 (pulleys r14, keeps the elbow pulley inside the skin)
const PRON_GEAR=3;    // pronation spur pair r18 : r6
const CABLE={d:1.0,brk:900,EA:20000,name:'UHMWPE 꼰 줄 Ø1.0 (파단 ~0.9 kN, EA ~20 kN, 크리프 있음 — 가정)'};
const CABLE_W={d:1.2,brk:1200,name:'손목 줄 UHMWPE Ø1.2 (파단 ~1.2 kN, 가정)'};
const FRIC={mu:0.10,roller:0.97}; // eyelet friction (UHMWPE on polished steel) and mini roller efficiency (가정)
const RSPR={F0:3.0,k:0.35,name:'손바닥 안 복귀 인장 스프링 Ø3 (자유 길이 15, 초기 3 N, 0.35 N/mm, 행정 ~14 mm = 90% — 가정, 수명 확인 필요)'};
const FINGERS=[
 {key:'index',name:'검지',L:[35.6,22.25,17.8],mcp:[81.88,0,24.03],yaw:-6,rS:[9.69,8.93,8.17],rB:[4.97,4.32,3.77],fb1:{a:[-2.76,-5.52],b:[-5.52,2.76]},fb2:{a:[-2.3,-4.23],b:[-7.36,2.3]}},
 {key:'middle',name:'중지',L:[40.05,24.92,18.69],mcp:[84.55,0.45,8.01],yaw:0,rS:[9.97,9.21,8.46],rB:[5.24,4.6,3.96],fb1:{a:[-3.22,-5.52],b:[-5.52,3.22]},fb2:{a:[-2.3,-4.23],b:[-6.9,3.22]}},
 {key:'ring',name:'약지',L:[37.38,24.03,17.8],mcp:[80.99,-1.33,-8.01],yaw:5,rS:[9.4,8.64,7.89],rB:[4.88,4.23,3.68],fb1:{a:[-3.22,-5.52],b:[-5.52,3.22]},fb2:{a:[-2.3,-4.23],b:[-6.9,3.22]}},
 {key:'little',name:'소지',L:[29.37,17.8,16.02],mcp:[73.87,-3.56,-23.14],yaw:12,rS:[8.74,8.07,7.41],rB:[4.23,3.77,3.31],fb1:{a:[-2.76,-5.52],b:[-5.52,2.76]},fb2:{a:[-2.3,-4.05],b:[-7.36,1.38]}},
];
// thumb: CMC = 2 intersecting axes (A: opposition, B: flexion-adduction) + MCP input with IP by four-bar
// v4: CMC position/axes re-searched (scratchpad search5.js: 19 starts per pinch, 160 candidates + local refine)
// v5: re-searched for pad contact with the preset finger poses (scratchpad arm_v5 ths2.js: 1901 candidates, capsule pad model + rigid collisions on 40 random hand poses + fist/cup/rest)
let THUMB={C:[50.18,-2.34,31.13],Lmc:45.46,L:[31,25],rS:[12.2,10.6,9.9],rB:[6.2,5.2,4.4],fb:{a:[-2.30,-4.78],b:[-5.98,2.76]},
  aA:{az:-13.59,el:-8.28},bAng:70.12,d0:{az:7.42,el:-15.76},roll:104.16};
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
pronG.userData.joint=null; wristFlexG.userData.joint=null;

const explodeList=[];function regExplode(o,off){explodeList.push([o,o.position.clone(),off]);}
const labels=[];function label(txt,obj,p){labels.push({txt,obj,p:p||V(0,0,0)});}
function part(m,mass){m.userData.mass=mass;return m;}

// ===== torso (shirt) + shoulder =====
const TORSO_KEYS=[{x:-92,a:30,b:28},{x:-85,a:80,b:46},{x:-76,a:132,b:66},{x:-40,a:135,b:84},{x:40,a:132,b:94},{x:95,a:117,b:98},{x:180,a:112,b:100},{x:320,a:104,b:92},{x:466,a:118,b:90},{x:500,a:115,b:88}];
TORSO_KEYS.forEach(k=>{k.zc=165;});
const torsoGeo=loftGeo(TORSO_KEYS,2.6,8,72,(x,th)=>{const c=Math.cos(th),s=Math.sin(th);return -8*Math.exp(-sq((x+25)/30))*Math.max(0,c)**4 + 6*Math.exp(-sq((x-90)/60))*Math.max(0,s)**2;},envAtM);
torsoGeo.rotateZ(-Math.PI/2);
const torsoShell=mesh(torsoGeo,M.shirt,torso,null,true);torsoShell.userData.cover='torso';
// torso flange Ø80 at torso x=±129; both shoulder harmonic actuators INSIDE the torso, coaxial: flexion drives the yoke,
// abduction drives an inner shaft (through the flexion actuator's hollow bore) to a 1:1 bevel pair at O.
// v4: gravity-compensation cams and springs removed (actuator rating suffices, see torque table).
const FLZ=36;
ringMesh(10,40,5,M.plaGrey,torso,V(0,0,FLZ+2.5),'z','몸통 플랜지 Ø80 (몸통 쪽, 참고)','struct');
const SPC=3; // v5: 3 mm spacer between flange and flexion harmonic (radial wiring grooves)
const flexAct=part(cyl(ACTS.HD70.r,ACTS.HD70.h,M.dark,torso,V(0,0,FLZ+5+SPC+ACTS.HD70.h/2),'z',40,undefined,'어깨 굽힘 하모닉','part'),ACTS.HD70.mass);
const ROLLY=-78,BELTZ=FLZ+5+SPC+ACTS.HD70.h+6;
const abdAct=part(cyl(ACTS.HD70.r,ACTS.HD70.h,M.dark,torso,V(0,ROLLY,FLZ+5+SPC+ACTS.HD70.h/2),'z',40,undefined,'어깨 벌림 하모닉','part'),ACTS.HD70.mass);
// v5 torso interface: flange bolt circle Ø68 6×M4 (button heads drawn), 2 off-centre wiring holes Ø14 (r22, up/down), spacer ring,
// arm-module housing = inner Al plate at torso |x| 35–38 (bolted to the torso tabs at y 289 / 478) + 2 tie rods Ø6 to the flange.
for(let i=0;i<6;i++){const a=i*Math.PI/3;cyl(3.8,2.2,M.steel,torso,V(34*Math.cos(a),34*Math.sin(a),FLZ-1.1),'z',16,undefined,'플랜지 볼트 M4 (볼트원 Ø68)','struct');}
[1,-1].forEach(s=>ringMesh(7,8.2,5,M.dark,torso,V(0,22*s,FLZ+2.5),'z','배선 구멍 Ø14 고무링 '+(s>0?'위':'아래'),'struct'));
ringMesh(10,40,SPC,M.plaGrey,torso,V(0,0,FLZ+5+SPC/2),'z','스페이서 링 3 mm (배선 홈)','struct');
const HOUSE={z0:127,z1:130,y0:-186,y1:35};
part(box(50,HOUSE.y1-HOUSE.y0,HOUSE.z1-HOUSE.z0,M.alu,torso,V(0,(HOUSE.y0+HOUSE.y1)/2,(HOUSE.z0+HOUSE.z1)/2),'팔 모듈 안쪽 판 Al 3 mm (몸통 탭 체결면)','struct'),0.055);
[1,-1].forEach(s=>part(cyl(3,HOUSE.z0-FLZ-5,M.alu,torso,V(30*s,-39,(HOUSE.z0+FLZ+5)/2),'z',12,undefined,'팔 모듈 연결봉 Ø6','struct'),0.007));
[-177,12].forEach(y=>box(50,14,6,M.plaGrey,torso,V(4,y,HOUSE.z1+3),'몸통 고정 탭 (참고, torso3d)','struct'));
part(cyl(18,6,M.metal,torso,V(0,ROLLY,BELTZ),'z',32,undefined,'벌림 벨트 풀리(구동)','part'),0.02);
(function(){const pts=[];for(let i=0;i<=24;i++){const a=Math.PI*i/24;pts.push(V(18*Math.cos(a),18*Math.sin(a),BELTZ));}for(let i=0;i<=24;i++){const a=Math.PI+Math.PI*i/24;pts.push(V(18*Math.cos(a),ROLLY+18*Math.sin(a),BELTZ));}const m=mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,true),120,1.2,6,true),M.belt,torso);m.userData.role='flex';m.name='벌림 벨트';})();
label('어깨 굽힘·벌림 하모닉 2개 (몸통 안, 같은 축)',flexAct);
cyl(5,BELTZ+4,M.steel,flexG,V(0,0,(BELTZ+4)/2),'z',12,undefined,'벌림 속축 Ø10 (중공 통과)','pin');
cyl(18,6,M.metal,flexG,V(0,0,BELTZ),'z',32,undefined,'벌림 벨트 풀리(속축)','pin');
cyl(27,4,M.alu,flexG,V(0,0,FLZ-7),'z',36,undefined,'굽힘 출력 허브','struct');ringMesh(5.6,9.5,12,M.alu,flexG,V(0,0,FLZ+1),'z','굽힘 출력 관 (플랜지 Ø20 통과)','struct');
box(26,26,8,M.alu,flexG,V(0,0,FLZ-9),'굽힘 목','struct');
const bevel=cyl(20,44,M.alu,flexG,V(0,0,0),'x',36,undefined,'베벨 하우징 (O)','struct');
label('어깨 중심 O: 베벨 1:1 하우징 Ø40',bevel);
[1,-1].forEach(s=>box(4,52,24,M.alu,abdG,V(25*s,-16,0),'벌림 포크'+(s>0?'앞':'뒤'),'struct'));
cyl(41,4,M.alu,abdG,V(0,-44,0),'y',40,undefined,'회전 구동기 받침','struct');
const rotAct=part(cyl(ACTS.RS02.r,ACTS.RS02.h,M.dark,restG,V(47+ACTS.RS02.h/2,0,0),'x',48,undefined,'어깨 회전 QDD','part'),ACTS.RS02.mass);
label('어깨 회전 QDD',rotAct);

// ===== upper arm (rotG) =====
// v5: female upper arm : shoulder end slimmed; mid-arm girth is set by the two Ø78.5 QDDs (shoulder rotation x 47–92, elbow x 111–189) + 3 mm
const UA_KEYS=[{x:-14,a:27.6,b:27.6},{x:6,a:42.6,b:42.6},{x:44,a:43.4,b:43.0},{x:97,a:46.0,b:43.2},{x:145,a:45.5,b:41.4},{x:193,a:42.3,b:39.6},{x:237,a:39.1,b:38.6},{x:276,a:36.3,b:39.1},{x:302,a:35.6,b:39.0},{x:321,a:27.6,b:30.4},{x:335,a:7.4,b:7.4}];
const UA_N=2.15;
function uaBump(x,th){const c=Math.cos(th);
  return 3.6*Math.exp(-sq((x-165)/46))*Math.max(0,c)**2 + 3.2*Math.exp(-sq((x-126)/58))*Math.max(0,-c)**2 + 1.0*Math.exp(-sq((x-40)/35));}
part(cyl(36,4,M.alu,rotG,V(104,0,0),'x',40,undefined,'위팔 상단 플랜지','struct'),0);
[1,-1].forEach(s=>cylBetween(V(106,-28.5,12*s),V(UA_LEN-38,-28.5,12*s),5,M.carbon,rotG,undefined,'위팔 카본관 Ø10'+(s>0?'앞':'뒤'),'struct'));
// v4: cross plate and clevis pulled to the posterior (−z) half so nothing sits in the inner-elbow contact zone at 135°
box(5,42,26,M.alu,rotG,V(UA_LEN-37,-8,-5),'위팔 가로판','struct');
[1,-1].forEach(s=>box(38,3,22,M.alu,rotG,V(UA_LEN-17,22.5*s,-3),'팔꿈치 클레비스'+(s>0?'+':'-'),'struct'));
const elbAct=part(cyl(ACTS.RS02.r,ACTS.RS02.h,M.dark,rotG,V(150,0,0),'y',48,undefined,'팔꿈치 QDD','part'),ACTS.RS02.mass);
box(30,8,30,M.alu,rotG,V(150,-27,0),'팔꿈치 구동기 받침','struct');
label('팔꿈치 QDD + 벨트 1:1',elbAct,V(0,0,40));
part(cyl(14,5,M.metal,rotG,V(150,27,0),'y',32,undefined,'벨트 풀리(구동)','part'),0);
(function(){const c1=[150,0],r1=14,c2=[UA_LEN,HE],r2=14;const dx=c2[0]-c1[0],dz=c2[1]-c1[1],base=Math.atan2(dz,dx),D=Math.hypot(dx,dz);const b=Math.asin((r2-r1)/D);const pts=[];
  for(let i=0;i<=24;i++){const a=base+Math.PI/2+b+(Math.PI-2*b)*i/24;pts.push(V(c1[0]+r1*Math.cos(a),27,c1[1]+r1*Math.sin(a)));}
  for(let i=0;i<=24;i++){const a=base-Math.PI/2-b+(Math.PI+2*b)*i/24;pts.push(V(c2[0]+r2*Math.cos(a),27,c2[1]+r2*Math.sin(a)));}
  const m=mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,true),160,1.4,6,true),M.belt,rotG);m.userData.role='flex';m.name='팔꿈치 벨트';m.userData.curve=pts;})();

// ===== elbow yoke (elbowG) + pronation =====
// v4: hub on the elbow pin, short neck (ends at d 21), Ø12 shaft on the forearm axis (d 12–56) in two 6801 bearings (12×21×5) at d 25 / 45,
// spur gear r18 (on the yoke) driven by an r6 pinion on the pronation XC330 (3:1). Everything near the elbow stays within the 135° contact limit.
part(cyl(14,5,M.metal,elbowG,V(0,27,0),'y',40,undefined,'팔꿈치 풀리','part'),0);
cyl(12,40,M.pla,elbowG,V(0,0,0),'y',32,undefined,'팔꿈치 허브(요크)','struct');
cyl(4,52,M.steel,elbowG,V(0,0,0),'y',20,undefined,'팔꿈치 축 Ø8','pin');
box(12,20,14,M.pla,elbowG,V(15,0,-7),'요크 목','struct');
const yShaft=cyl(6,44,M.steel,elbowG,V(34,0,-HE),'x',24,undefined,'요크 축 Ø12','struct');
[25,45].forEach((x,i)=>{part(ringMesh(6,8,5,M.metal,elbowG,V(x,0,-HE),'x','베어링 내륜'+(i+1),'part'),0.002);});
part(cyl(18,3,M.brass,elbowG,V(54,0,-HE),'x',48,undefined,'회전 기어 r18 (요크)','struct'),0.02);
label('아래팔 회전: 6801 베어링 ×2 + 기어 3:1 + XC330',yShaft);

// ===== forearm (fore) =====
// v4 skin: female, max girth ≤245 mm at ~30 %, wrist ~150 mm (가정 치수)
// v5: d −31…50 is the pronation twist zone → sections nearly round there (a≈b), oval (brachioradialis) only from d ~60 where the skin is bonded to the shell
const FA_KEYS=[{x:-266,a:21,b:21},{x:-255,a:33,b:33},{x:-235,a:36.4,b:35.2},{x:-200,a:37.2,b:36.4},{x:-180,a:39.6,b:35.4},{x:-160,a:41.9,b:33.6},{x:-121,a:41.1,b:31.2},{x:-77,a:37.4,b:27.3},{x:-33,a:31.5,b:22.0},{x:0,a:27.5,b:18.6},{x:12,a:26.0,b:14.8},{x:23,a:24.5,b:12.4},{x:34,a:19.5,b:8},{x:41,a:5,b:3.5}];
const FA_N=2.3;
const faEnv=x=>envAtM(FA_KEYS,x);
function faBump(x,th){const c=Math.cos(th),s=Math.sin(th);
  return 1.6*Math.exp(-sq((x+188)/40))*Math.max(0,c)**2 + 1.2*Math.exp(-sq((x+166)/48))*Math.max(0,-s)**2 - 0.4*Math.exp(-sq((x+105)/105))*Math.max(0,s*(-c));}
// exoskeleton shell: PLA 2 mm between skin −3 and −5 mm (d 23–220). Parts inside the shell region must sit ≥5 mm under the skin.
const faShellKeys=FA_KEYS.filter(k=>k.x>-212&&k.x<-15).map(k=>({x:k.x,a:k.a-3,b:k.b-3}));
const faShell=mesh(loftGeo(faShellKeys,FA_N,6,40,null,envAtM),M.shell,fore);faShell.castShadow=false;faShell.userData.role='shellEnv';faShell.name='아래팔 셸';
faShell.userData.mass=0;
label('아래팔 외골격 셸 (PLA 2 mm, 피부 아래 3–5 mm)',faShell,V(-130,30,0));
// bearing outer races (6801) + housings + posterior ribs to the shell
[25,45].forEach((d,i)=>{const x=d-FA_LEN;part(ringMesh(8.6,10.5,5,M.metal,fore,V(x,0,0),'x','베어링 외륜'+(i+1),'part'),0.002);ringMesh(10.5,13.5,5,M.pla,fore,V(x,0,0),'x','베어링 하우징'+(i+1),'struct');
  box(5,8,13,M.pla,fore,V(x,0,-20),'하우징 리브'+(i+1),'struct');});
// XC330 servos. orientation: 'y' = horn axis along y (body x34 × y26 × z20, horn on the palmar face), 'x' = horn axis along x (body x26 × y20 × z34)
const SV={};
function xc330(key,name,cx,cy,cz){const b=part(box(XC.H,XC.D,XC.W,M.servoBlue,fore,V(cx,cy,cz),'XC330 '+name,'part'),XC.mass);
  const xh=cx+XC_HORN,yh=cy-XC.D/2;
  cyl(5,1,M.dark,fore,V(xh,yh-0.5,cz),'y',20,undefined,'혼 '+name,'pin');
  const sp=part(cyl(R_SP,3.5,M.metal,fore,V(xh,yh-1-1.75,cz),'y',24,undefined,'스풀 r2 '+name,'part'),0.001);
  SV[key]={b,sp,xs:xh,ys:yh-2.75,zc:cz,name};label('XC330 '+name,b);return SV[key];}
// pronation: horn axis along x, horn face toward the elbow, pinion r6 at z −24 meshing the yoke gear r18
const pronServo=part(box(XC.D,XC.W,XC.H,M.servoBlue,fore,V(-166,0,-17),'XC330 아래팔 회전','part'),XC.mass);
cyl(6,3,M.brass,fore,V(-181,0,-24),'x',24,undefined,'회전 피니언 r6','pin').userData.mass=0.002;
label('XC330 아래팔 회전 (기어 3:1)',pronServo);
// P row (d 84–118): index, middle, ring+little ; Q row (d 120–154): thumb MCP, CMC A ; R row (d 156–190): CMC B
xc330('index','검지',-134,0,21);xc330('middle','중지',-134,0,0);xc330('ringlittle','약지·소지',-134,0,-21);
xc330('tA','엄지 CMC A',-98,0,10.5);xc330('tflex','엄지 MCP·IP',-98,0,-10.5);
xc330('tB','엄지 CMC B',-62,0,0);
// wrist drive: 2 × N20 100:1 + lead screw (beside CMC-B servo), nut carriage pulls one diagonal cable pair (pull-pull loop over an idler)
const WS={};
[[1,'P'],[-1,'Q']].forEach(([s,k])=>{const z=17*s;
  part(box(24,10,12,M.dark,fore,V(-68.5,4,z),'N20 손목 '+k,'part'),N20.mass);
  part(cyl(3.5,3,M.metal,fore,V(-55,4,z),'x',16,undefined,'스러스트 베어링 F3-7M '+k,'part'),0.001);
  box(23,8,1.5,M.pla,fore,V(-32.5,4,z-s*4.95),'너트 회전 방지 레일 '+k,'struct');
  const scr=cyl(2,38,M.steel,fore,V(-39,4,z),'x',12,undefined,'M4 나사봉 '+k,'pin');part(scr,0.003);
  box(3,8,8,M.pla,fore,V(-18.5,4,z),'스크류 끝 받침 '+k,'struct');
  const idl=part(cyl(2.5,3,M.metal,fore,V(-51,k==='P'?11:13,z),'z',16,undefined,'손목 줄 아이들러 '+k,'part'),0.001);
  const car=part(box(8,8,8,M.alu,fore,V(-35,4,z),'너트 캐리지 '+k,'part'),0.003);car.userData.ownBody='캐리지 '+k;scr.userData.linkOf=car;
  WS[k]={s,z,car,scr,idl,x0:-36.5};});
label('손목 구동: N20 100:1 + 리드스크류 2개 (캐리지가 대각 줄 한 쌍)',WS.P.car);
// cable guides near the wrist (holes; cables pass through): finger-cable rollers (rise) and eyelet plate, carpi cable eyelets
const guideRise=box(4,2,28,M.pla,fore,V(-47,-14.5,0),'줄 가이드 롤러대 (손가락 6줄, 줄 위쪽)','struct');
const guideEye=box(3,8,12,M.pla,fore,V(-14,0,0),'줄 가이드판 (손가락 6줄 아일릿)','struct');
const WGY=6.1;const WG={};[[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([sy,sz])=>{WG[sy+','+sz]=part(ringMesh(0.8,2.2,3,M.metal,fore,V(-12,WGY*sy,11.3*sz),'x','손목 줄 가이드'+sy+sz,'part'),0.001);});
[1,-1].forEach(s=>{box(6,2.5,8,M.alu,fore,V(-6,s*14.25,0),'손목 포크'+(s>0?'+':'-'),'struct');}); // v5: thinner, 0.5 mm inward
[1,-1].forEach(s=>part(cyl(1.5,3,M.metal,fore,V(-19.5,-0.8-1.5,17*s),'z',12,undefined,'손목 줄 방향 롤러 '+(s>0?'P':'Q'),'part'),0.001));
label('줄 6가닥: 손목 두 축 교점 ±3 mm 통과',guideEye);

// ===== wrist: Cardan frame (7075) — dev axis = y (pins top/bottom), flex axis = z (pins on the sides); smaller window (only 6 bare cables) =====
const FRAME={hy:11.5,hz:9.5,iy:7.5,iz:6.5,t:4}; // v5: bars 4×4 (carriage force up with M4×0.7) // window 13×15: cables leave the comb at up to 70° without touching the bars
[1,-1].forEach(s=>{box(FRAME.t,FRAME.hy-FRAME.iy,2*FRAME.hz,M.alu,wristDevG,V(0,s*(FRAME.hy+FRAME.iy)/2,0),'짐벌 틀 위아래'+s,'struct');
  box(FRAME.t,2*FRAME.iy,FRAME.hz-FRAME.iz,M.alu,wristDevG,V(0,0,s*(FRAME.hz+FRAME.iz)/2),'짐벌 틀 옆'+s,'struct');
  cyl(2,3.5,M.steel,wristDevG,V(0,s*(FRAME.hy+1.75),0),'y',12,undefined,'옆굽힘 핀'+s,'pin');
  cyl(2,5,M.steel,wristDevG,V(0,0,s*(FRAME.hz+2)),'z',12,undefined,'굽힘 핀'+s,'pin');});
// cable comb (2×3 eyelets, 3 mm pitch) in the frame window at the axes intersection
const COMB=[];[-2,2].forEach(y=>[-3,0,3].forEach(z=>COMB.push([y,z])));
const combPlate=box(2,2*FRAME.iy,2*FRAME.iz,M.metal,wristDevG,V(0,0,0),'줄 빗 (2×3 아일릿, 축 교점)','struct');combPlate.userData.holes=true;
label('손목 카르단 틀 (7075) + 줄 빗',wristDevG,V(0,FRAME.hy,0));
