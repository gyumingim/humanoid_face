
// ================= dynamic parts: linear actuators + harness (world coords, re-placed each pose) =================
let FM=frameMats(poseOf(S)),FMinv={};
function linLenP(P){const F=frameMats(P);return [0,1].map(i=>LIN.A[i].clone().applyMatrix4(F.T).distanceTo(LIN.B[i].clone().applyMatrix4(F.C)));}
LIN.Lmin=1e9;LIN.Lmax=-1e9;
for(let f=-20;f<=50;f+=2.5)for(let s=-25;s<=25;s+=2.5){if(Math.abs(s)>sideLim(f))continue;linLenP({tw:0,f,s}).forEach(L=>{LIN.Lmin=Math.min(LIN.Lmin,L);LIN.Lmax=Math.max(LIN.Lmax,L);});}
LIN.stroke=LIN.Lmax-LIN.Lmin;LIN.screwLen=LIN.Lmax+20;  // screw from lower bearing to tip margin
const LD=[0,1].map(i=>{const sd=i?'좌':'우';return {
  house:dCyl('리니어 아래 베어링 하우징 '+sd,M.linA,16,{lin:i}),
  gear:dCyl('리니어 감속기 '+sd,M.dark,21,{lin:i}),motor:dCyl('리니어 모터 '+sd,M.linA,20,{lin:i}),brake:dCyl('리니어 브레이크 '+sd,M.brake,20,{lin:i}),
  belt:dCyl('리니어 벨트 덮개 '+sd,M.dark,9,{lin:i}),screw:dCyl('볼스크류 '+sd,M.steel,6,{lin:i}),
  nut:dCyl('너트 트러니언 '+sd,M.alu,14,{lin:i}),pin2a:dCyl('리니어 아래 십자핀2 Ø9 '+sd+' a',M.steel,4.5,{lin:i}),pin2b:dCyl('리니어 아래 십자핀2 Ø9 '+sd+' b',M.steel,4.5,{lin:i}),guard:dCyl('나사 끝 보호관 '+sd,M.ghost,9,{lin:i})};});
label('리니어 (볼스크류 SFU1204 + maxon EC-i 40 + 26:1 + 벨트 + 브레이크), 나사가 위 너트를 관통',LD[0].house.m);
label('무여자 브레이크 (전원 꺼지면 잠김, 모터 뒤끝)',LD[0].brake.m);
let LINW=[];
function updateActuators(){
  const RT=new THREE.Matrix4().extractRotation(FM.T);
  LINW=[0,1].map(i=>{const a=LIN.A[i].clone().applyMatrix4(FM.T),b=LIN.B[i].clone().applyMatrix4(FM.C);const L=a.distanceTo(b);const d=b.clone().sub(a).normalize();
    const o=V(i?-0.65:0.65,0,-0.76).applyMatrix4(RT);o.addScaledVector(d,-o.dot(d)).normalize().multiplyScalar(40);
    const at=(t,off)=>a.clone().addScaledVector(d,t).add(off?o:V(0,0,0));
    const D=LD[i];placeD(D.house,at(-6),at(24));placeD(D.gear,at(-36,1),at(19,1));placeD(D.motor,at(19,1),at(55,1));placeD(D.brake,at(56,1),at(76,1)); // v3: brake on the motor's far end (was under the gearbox → hit the pelvis plate at the back-bend corner)
    {const xa=LPIV[i].clone().applyMatrix4(RT);const ax=xa.clone().cross(d).normalize();placeD(D.pin2a,a.clone().addScaledVector(ax,12),a.clone().addScaledVector(ax,22));placeD(D.pin2b,a.clone().addScaledVector(ax,-12),a.clone().addScaledVector(ax,-22));}
    placeD(D.belt,at(-1),at(-1,1));const tip=LIN.screwLen-(LIN.Lmax-L)*0;const tipP=at(24+LIN.screwLen-24);
    placeD(D.screw,at(24),tipP);placeD(D.nut,b.clone().addScaledVector(d,-16),b.clone().addScaledVector(d,16));placeD(D.guard,b.clone().addScaledVector(d,17),tipP.clone().addScaledVector(d,3));
    return {a,b,L,d,tip:tipP};});
}
// harness: flexible cables, registered as capsules whose points follow the frames
const LEGW=[['C',V(21,300,-40)],['C',V(21,240,-42)],['R',V(21,192,-58)],['T',V(21,150,-52)],['T',V(38,142,-62)],['P',V(56,118,-50)],['P',V(72,96,-30)],['P',V(77.4,84,-13.5)],['P',V(77.4,70,-13.5)],['P',V(77.4,56,-13.5)]]; // → plate hole → leg flange hole R2c (x 77.4, z −13.5)
const LEGWL=LEGW.map(([f,p])=>[f,V(-p.x,p.y,p.z)]);
const HARN=[
 {name:'다리 배선 우',r:3.5,mat:M.wire,pts:LEGW.map(([f,p])=>[f,p.clone()])},
 {name:'다리 배선 좌',r:3.5,mat:M.wire,pts:LEGWL},
 {name:'팔 배선 우',r:3,mat:M.wire2,pts:[['C',V(31,430,24)],['C',V(40,440,22)],['C',V(52,446,20)]]},
 {name:'팔 배선 좌',r:3,mat:M.wire2,pts:[['C',V(-31,430,24)],['C',V(-40,440,22)],['C',V(-52,446,20)]]},
 {name:'리니어 배선 우',r:2.5,mat:M.wire3,pts:[['C',V(31,302,-18)],['C',V(31,283,-34)],['C',V(30,250,-40)],['R',V(36,205,-50)],['T',V(52,196,-46)],['T',V(64,192,-40)]]},
 {name:'리니어 배선 좌',r:2.5,mat:M.wire3,pts:[['C',V(-31,302,-18)],['C',V(-31,283,-34)],['C',V(-30,250,-40)],['R',V(-36,205,-50)],['T',V(-52,196,-46)],['T',V(-64,192,-40)]]},
];
HARN.forEach(h=>{const m=new THREE.Mesh(new THREE.BufferGeometry(),h.mat);m.frustumCulled=false;dyn.add(m);h.part=reg(m,h.name,'D','caps',{pts:[V(0,0,0),V(0,1,0)],r:h.r},{harn:true});h.part.pts=new Float32Array(3);});
label('배선: 다리(노랑)·팔(분홍)·리니어(보라), 관절 중심 가까이',HARN[0].part.m);
function harnWorld(h){return h.pts.map(([f,p])=>p.clone().applyMatrix4(FM[f]));}
function polyLen(P){let s=0;for(let i=1;i<P.length;i++)s+=P[i].distanceTo(P[i-1]);return s;}
function updateHarness(){HARN.forEach(h=>{const P=harnWorld(h);const m=h.part.m;m.geometry.dispose();
  const cv=new THREE.CatmullRomCurve3(P);m.geometry=new THREE.TubeGeometry(cv,P.length*8,h.r,8,false);
  const sp=cv.getPoints(P.length*4);h.part.prm.pts=sp;h.part.pts=new Float32Array(sCaps(sp,h.r,ST));
  let cx=0,cy=0,cz=0;sp.forEach(p=>{cx+=p.x;cy+=p.y;cz+=p.z;});h.part.bc.set(cx/sp.length,cy/sp.length,cz/sp.length);h.part.br=Math.max(...sp.map(p=>p.distanceTo(h.part.bc)))+h.r;h.len=polyLen(sp);});}
// CG markers (not parts)
const cgM=new THREE.Mesh(new THREE.SphereGeometry(9,16,12),M.cg);cgM.renderOrder=10;world.add(cgM);
const cgM2=new THREE.Mesh(new THREE.SphereGeometry(9,16,12),M.cg2);cgM2.renderOrder=10;world.add(cgM2);
label('무게중심: 몸통만 (빨강)',cgM);label('몸통+머리+팔 (노랑)',cgM2);
