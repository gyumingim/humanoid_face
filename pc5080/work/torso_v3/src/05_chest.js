
// ================= chest (C) =================
const CF=FR.C;
const TABY=[365,455], SHO={x:165,y:466,z:0}, AF={x0:124,x1:129,r:40}, BOXR={x0:47,x1:129,y0:353,y1:501,z:35};
(function(){
  // upper fork of the gimbal (z pins = side-bend axis)
  pBox('위 포크 바닥',30,8,74,M.alu,'C',V(0,220,-20));
  for(const s of[1,-1])pBox('위 포크 팔 '+(s>0?'앞':'뒤'),24,36,8,M.alu,'C',V(0,202,-20+31*s));
  // spine tube (Al Ø14, load path chest → fork) — vertebral bodies are PLA covers around it
  const sp=[];for(let y=236;y<=548;y+=12)sp.push(c0(y));sp[0]=V(0,224,-22);pTube('척추관 Al Ø14',sp,7,M.alu,'C');
  // shoulder reserve boxes (hand3d_progress 갱신: one side x 47..129, y 353..501, z ±35, 스프링 없음) + arm flange Ø80 at |x| 124..129
  for(const s of[1,-1]){const sd=s>0?'우':'좌';
    const bx=resBox('어깨 예약 상자 '+sd+' (팔 모듈: 굽힘·벌림 하모닉, 스프링 없음)',BOXR.x1-BOXR.x0,BOXR.y1-BOXR.y0,2*BOXR.z,'C',V(s*(BOXR.x0+BOXR.x1)/2,(BOXR.y0+BOXR.y1)/2,0),'hand3d_progress "몸통 예약 상자 갱신" 82×148×70');
    PARTS[PARTS.length-1].noSkin=true;
    // actual hand3d shapes inside the box (for the skin check only): two harmonic drives Ø70×68
    resCyl('팔 하모닉 굽힘 '+sd+' (hand3d Ø70×68)',35,68,'C',V(s*90,466,0),'x','hand3d 19:20');PARTS[PARTS.length-1].inBox=true;
    resCyl('팔 하모닉 벌림 '+sd+' (hand3d Ø70×68)',35,68,'C',V(s*90,388,0),'x','hand3d 19:20');PARTS[PARTS.length-1].inBox=true;
    const af=pAnn('팔 플랜지 '+sd+' Ø80 (가운데 Ø14 = 팔 벌림 속축)',7,AF.r,AF.x1-AF.x0,M.alu,'C',V(s*(AF.x0+AF.x1)/2,SHO.y,SHO.z),'x');
    for(let i=0;i<6;i++){const a=i/6*Math.PI*2;addM(new THREE.CylinderGeometry(2.6,2.6,6,10),M.dark,null,V(34*Math.cos(a),0,34*Math.sin(a)),af);}
    for(const a of[Math.PI/2,-Math.PI/2])addM(new THREE.CylinderGeometry(7,7,5.6,20),M.dark,null,V(22*Math.cos(a),0,22*Math.sin(a)),af); // wiring holes Ø14 ×2, r 22 (front / back of the shaft)
    if(s>0)label('팔 연결 Ø80 플랜지 (면 x ±124~129, 볼트원 Ø68 ×6, 가운데 Ø14 속축, 배선 Ø14 ×2 앞·뒤 r22) + 예약 상자',af);
    // shoulder frame: flange rim clamps outside the box (|z| 36..44), down the side wall, under the box to the battery cage
    // arm-module housing (box) bolts to the battery cage through 2 tabs on its inner face x ±35 (y 290, 470) — hand3d 쪽 대응 자리 필요
    for(const ty of[TABY[0],TABY[1]])pBox('어깨 상자 탭 '+sd+' y'+ty,18,14,50,M.alu,'C',V(s*38,ty,4)); // x 29..47: cage side plate → box inner face
  }
  // battery: 10S2P 21700 (Molicel P50B 급, 가정) cells along z, 2 across, 10 rows; holder end plates + Al cage side plates
  BATT.cells.forEach((c,i)=>{const m=pCyl('셀 '+(i+1),10.7,70.3,M.battery,'C',c,'z');if(i===0)label('배터리 10S2P 21700 ×20 (36 V, 360 Wh, 가정 셀 5 Ah)',m);});
  BATT.rowZ.forEach((zb,i)=>{const y=BATT.y0+BATT.pitch*(i+0.5);pBox('배터리 끝판 뒤 '+(i+1),47,BATT.pitch,3,M.plaGrey,'C',V(0,y,zb));pBox('배터리 끝판 앞 '+(i+1),47,BATT.pitch,3,M.plaGrey,'C',V(0,y,zb+3+70.3));});
  for(const s of[1,-1]){const sd=s>0?'우':'좌';
    pBox('배터리 케이지 옆판 '+sd+' Al 5t',5,BATT.y1-BATT.y0+4,BATT.z1-BATT.z0+3,M.alu,'C',V(s*26.5,(BATT.y0+BATT.y1)/2,(BATT.z0+BATT.z1)/2));
    pBox('BMS·드라이버 보드 '+sd+' 아래',4,55,44,M.pcb,'C',V(s*31.5,327.5,8));pBox('BMS·드라이버 보드 '+sd+' 위',4,70,44,M.pcb,'C',V(s*31.5,410,8)); // split around the box tab
    // upper pivot bracket for the linear (fixed to cage side plate)
    pBox('리니어 위 받침 '+sd,7,24,14,M.alu,'C',V(s*24.5,LIN.B[0].y,LIN.B[0].z-4));
    pCyl('리니어 위 핀 Ø12 '+sd,6,10,M.steel,'C',V(s*31,LIN.B[0].y,LIN.B[0].z),'x'); // bracket face x 28 → into the trunnion side (x 32..36)
  }
  label('BMS + 모터 드라이버 보드 (케이지 양옆)',FR.C,V(32,370,40));
  // computer + blower above the pack, between the shoulder boxes
  const comp=pBox('메인 컴퓨터 (방열판 포함)',56,32,52,M.comp,'C',V(0,484,6));label('메인 컴퓨터 (Orin NX급 모듈 + 소형 캐리어 + 방열판, 가정 56×32×52)',comp);
  const bl=pBox('송풍기 50 mm급',50,13,48,M.dark,'C',V(0,507.5,4));label('송풍기 50 mm급 (가정: 최대 4 L/s, 정압 300 Pa)',bl);
  // breathing: sternum swings about the manubrium top, servo + cam
  const bs=pBox('숨쉬기 서보',23,12,22,M.servo,'C',V(0,396,63));label('숨쉬기 서보 (MG90S급, 장식 기능)',bs);
  // neck column (Al tube Ø24, bore Ø20 = head harness) + head flange Ø60
  pTube('목 기둥 Al Ø24 (속 Ø20 = 머리 배선)',[c0(540).add(V(0,0,10)),V(0,566,-19),V(0,594,-12)],12,M.alu,'C');
  const nf=pCyl('목 플랜지 Ø60',30,8,M.alu,'C',V(0,598,-12),'y');label('머리 연결 Ø60 플랜지 (y 598, 4×M4)',nf);
  // cooling ducts OD 32 / ID 28 (intake left, exhaust right) on TPU adapters on the blower top, open ends under the head-skin seam
  for(const s of[-1,1]){pCyl((s<0?'흡기':'배기')+' 덕트 이음 (TPU)',16,10,M.tpu,'C',V(18*s,519,4),'y');
    const pts=[V(18*s,525,4),V(24*s,536,-8),V(30*s,553,-16),V(31*s,568,-15)];
    const d=pTube((s<0?'흡기':'배기')+' 덕트 Ø32 (안 Ø28)',pts,16,s<0?M.airIn:M.airOut,'C',{duct:true});
    if(s<0)label('흡기 덕트 바깥 Ø32 / 안 Ø28 (목 왼쪽, 머리 피부 이음 아래로)',d);else label('배기 덕트 Ø32 / 안 Ø28 (목 오른쪽)',d);}
})();
// ribs + sternum + cartilage (C), ribs pass outside the shoulder boxes
const yFront=[0,505,478,458,438,418,398,380];
const ribInset=(y,th)=>{const a=Math.abs(wrapA(th)),lat=sstep(0.5,1.3,a)*(1-sstep(1.9,2.4,a));
  return 12+4.5*sstep(495,520,y)+7*(1-sstep(250,300,y))+11*sstep(1.6,2.5,a)+8*sstep(470,530,y)*(1-lat)+8*(1-sstep(250,320,y))*sstep(1.4,2.2,a);};
const inBoxZone=p=>(Math.abs(p.x)>BOXR.x0-6&&Math.abs(p.z)<BOXR.z+8&&p.y>BOXR.y0-8&&p.y<BOXR.y1+8)||(Math.abs(p.x)>28&&Math.abs(p.x)<84&&p.y>286&&p.y<440&&p.z>34)||(Math.abs(p.x)>40&&p.y<300&&p.z>-20); // + window for the linear screw path + costal margin over the linear pods
function ribPath(k,s,t){const yb=YT(k)+3;const yf=k<=7?yFront[k]:YT(k)-55-(k-8)*12;const dip=10+4*k;
  const y=yb+(yf-yb)*t-dip*Math.pow(Math.sin(Math.PI*Math.min(t,1)),1.5);const th=s*lerp(Math.PI-0.33,0.14,t);
  return wallPt(y,th,ribInset(y,th));}
const stG=new THREE.Group();CF.add(stG);stG.matrixAutoUpdate=false;
const cartG=new THREE.Group();CF.add(cartG);cartG.matrixAutoUpdate=false;
const ST_PIV=V(0,522,52);let breathV=0;
function breathMat(f){return rotAbout(ST_PIV,new THREE.Matrix4().makeRotationX(-f*4.5*breathV/150));}
(function(){
  for(let k=1;k<=12;k++)for(const s of[1,-1]){const sd=s>0?'우':'좌';
    const tb=k<=7?0.8:k<=9?0.7:(k===10?0.5:k===11?0.26:0.2);
    const bony=[];for(let i=1;i<=32;i++)bony.push(ribPath(k,s,tb*i/32));
    // ribs stop at the shoulder reserve box (side wall there = arm-module housing + shoulder frame)
    const segs=[[]];bony.forEach(p=>{if(inBoxZone(p)){if(segs[segs.length-1].length)segs.push([]);}else segs[segs.length-1].push(p);});
    segs.filter(g=>g.length>=3).forEach((g,gi)=>{const rm=pTube('갈비뼈 '+k+sd+(gi?' 앞':''),g,k<=2?4.5:4,M.bone,'C',{rib:true,deco:true});if(k===6&&s>0&&gi===0)label('갈비뼈 (PLA, 피부 받침; 어깨 상자 구간은 끊김)',rm,g[Math.floor(g.length/2)].clone());});
    if(k<=9){let cart=[];
      if(k<=7){for(let i=0;i<=12;i++)cart.push(ribPath(k,s,tb+(1-tb)*i/12));}
      else{const a=ribPath(k,s,tb),b=ribPath(k-1,s,0.9);const mid=a.clone().lerp(b,0.5).add(V(0,6,4));cart=[a,mid,b];}
      if(cart.some(inBoxZone)){const keep=[];cart.forEach(p=>{if(!inBoxZone(p))keep.push(p);});cart=keep.filter((p,i)=>i===keep.length-1||true);if(cart.length<3||cart.some((p,i)=>i&&p.distanceTo(cart[i-1])>20))cart=cart.filter(p=>Math.abs(p.x)<=25);}
      if(cart.length>=2){if(cart.length===2)cart.splice(1,0,cart[0].clone().lerp(cart[1],0.5));
      const cm=pTube('늑연골 '+k+sd+' (TPU)',cart,3.5,M.tpu,'C',{rib:true,cart:true,deco:true},cartG);if(k===8&&s>0)label('늑연골 (TPU, 숨쉬기 때 휨)',cm,cart[1].clone());}}
  }
  const wid=y=>y>476?lerp(30,46,(y-476)/47):y>378?lerp(24,31,(y-378)/98):lerp(10,22,(y-350)/28);
  for(let y=352;y<=508;y+=8){const e=sect(y);const z=e.zc+rBase(e,0)+rBump(y,0)-13;pBox('흉골 y'+y,wid(y),8.6,8,M.bone,'C',V(0,y,z),{thin:true,deco:true},stG);}
  label('흉골판 (숨쉬기: 서보로 4.5 mm 앞으로)',stG,V(0,420,90));
  // clavicles + scapulae (fixed to the chest now: no shrug)
  for(const s of[1,-1]){const sd=s>0?'우':'좌';
    const clav=[];for(let i=0;i<=12;i++){const t=i/12;clav.push(wallPt(lerp(507,513,t),s*lerp(0.2,1.30,t),lerp(12.5,16,t)));}
    pTube('쇄골 '+sd,clav,5,M.bone,'C',{thin:true,deco:true});
    const corners=[[Math.PI-0.42,488],[Math.PI-0.52,362],[Math.PI-1.12,468]];
    const pos=[],idx=[],N=10;const id=(i,j)=>i*(N+1)-i*(i-1)/2+j;
    for(let i=0;i<=N;i++)for(let j=0;j<=N-i;j++){const a=i/N,b=j/N,c=1-a-b;
      const th=s*(corners[0][0]*c+corners[1][0]*a+corners[2][0]*b),y=corners[0][1]*c+corners[1][1]*a+corners[2][1]*b;
      const p=wallPt(y,th,10.5);pos.push(p.x,p.y,p.z);}
    for(let i=0;i<N;i++)for(let j=0;j<N-i;j++){idx.push(id(i,j),id(i+1,j),id(i,j+1));if(j<N-i-1)idx.push(id(i+1,j),id(i+1,j+1),id(i,j+1));}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
    const sc=pShell('견갑골 '+sd+' (PLA 판)',g,M.bone,'C',2,{deco:true});if(s>0)label('견갑골 (PLA 판, 등 피부로 비침)',sc,wallPt(430,s*(Math.PI-0.7),10));
    const spn=[wallPt(452,s*(Math.PI-0.47),9),wallPt(478,s*(Math.PI-0.95),8),wallPt(498,s*(Math.PI-1.22),9.5)];
    // scapular spine dropped (v2): conflicted with rib 2 and skin; the plate edge already shows through the skin
  }
})();
