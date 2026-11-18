
// ================= torso skin: one seamless shell incl. deltoid caps =================
const NR=141,NT=160,Y_BOT=-97,Y_TOP=607;
const rowY=[];for(let i=0;i<NR;i++)rowY.push(Y_BOT+(Y_TOP-Y_BOT)*i/(NR-1));
const nSV=NR*NT+2;
const REST=new Float32Array(nSV*3),BAMP=new Float32Array(nSV),BDIR=new Float32Array(nSV*3),SUITM=new Float32Array(nSV);
const skinGeo=new THREE.BufferGeometry();
(function(){
  const col=new Float32Array(nSV*3);
  for(let i=0;i<NR;i++){const y=rowY[i],e=sect(y);
    for(let j=0;j<NT;j++){const th=j/NT*Math.PI*2,k=i*NT+j;const c=Math.cos(th),s=Math.sin(th);
      const r=rBase(e,th,y)+rBump(y,th);let x=r*s,z=e.zc+r*c;z+=bustDz(x,y)*sstep(-0.15,0.55,c);
      REST[3*k]=x;REST[3*k+1]=y;REST[3*k+2]=z;
      BAMP[k]=4.5*g1(y,388,55)*Math.pow(Math.max(0,c),1.5)+1.3*g1(y,470,40)*Math.max(0,c);
      const dl=Math.hypot(s*0.6,0.25,c);BDIR[3*k]=s*0.6/dl;BDIR[3*k+1]=0.25/dl;BDIR[3*k+2]=c/dl;
      const fr=Math.pow(Math.max(0,c),0.7);
      const yb=lerp(58,66,1-Math.abs(c)),lo=lerp(338,322,fr),hi=lerp(386,420,fr);
      const briefs=1-sstep(yb-4,yb+4,y);
      const lobeSide=Math.abs(x)>132?1:0;
      const top=sstep(lo-5,lo+5,y)*(1-sstep(hi-5,hi+5,y))*(1-lobeSide);
      SUITM[k]=Math.max(briefs,top);
    }}
  const kb=NR*NT,kt=kb+1;const eb=sect(Y_BOT),et=sect(Y_TOP);
  REST.set([0,Y_BOT-2,eb.zc],3*kb);REST.set([0,Y_TOP+0.5,et.zc],3*kt);SUITM[kb]=1;SUITM[kt]=-1;
  const idx=[];
  for(let i=0;i<NR-1;i++)for(let j=0;j<NT;j++){const a=i*NT+j,b=i*NT+(j+1)%NT,c=(i+1)*NT+j,d=(i+1)*NT+(j+1)%NT;idx.push(a,b,c,b,d,c);}
  for(let j=0;j<NT;j++){idx.push(kb,(j+1)%NT,j);idx.push(kt,(NR-1)*NT+j,(NR-1)*NT+(j+1)%NT);}
  skinGeo.setAttribute('position',new THREE.Float32BufferAttribute(REST.slice(),3));
  skinGeo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  skinGeo.setIndex(idx);
})();
const skin=smesh(skinGeo,M.skin,world);skin.frustumCulled=false;
// ---------- reference shapes of the other modules (visual only, not checked) ----------
const REFG=new THREE.Group();world.add(REFG);const REFC=new THREE.Group();FR.C.add(REFC); // arms·head follow the chest frame
function lathe(prof,seg){const pts=prof.map(([t,r])=>new THREE.Vector2(Math.max(r,0.01),-t));const g=new THREE.LatheGeometry(pts,seg||48);
  const cols=[];for(let i=0;i<g.attributes.position.count;i++)cols.push(1,1,1);g.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));return g;}
const ARM_ABD=7;
(function(){
  const armP=[[-34,0],[-30,22],[-20,34],[0,41],[40,42],[150,37],[285,32],[300,33],[340,35],[430,29],[520,23],[560,25],[610,27],[660,20],[690,10],[700,0]];
  for(const s of[1,-1]){const a=smesh(lathe(armP,40),M.ref,REFC);a.position.set(s*SHO.x,SHO.y,SHO.z);a.rotation.z=s*ARM_ABD*D2R;a.userData.ref='arm';}
  const legP=[[-26,0],[-20,40],[-8,66],[20,80],[70,84],[200,72],[330,60],[405,52],[440,50],[520,54],[650,42],[760,32],[795,30],[800,0]];
  for(const s of[1,-1]){const l=smesh(lathe(legP,48),M.ref,REFG);l.position.set(s*88,0,4);l.userData.ref='leg';l.userData.suitY=-42;
    const f=smesh(new THREE.SphereGeometry(1,24,16),M.ref,REFG);f.scale.set(40,24,122);f.position.set(s*86,-816,46);
    const fc=[];for(let i=0;i<f.geometry.attributes.position.count;i++)fc.push(1,1,1);f.geometry.setAttribute('color',new THREE.Float32BufferAttribute(fc,3));}
  // head-module neck skin (reference): from the seam y 573 up, at the un-tucked torso radius → covers the torso skin by 3 mm
  {const pos=[],idx=[],cols=[],NY=14,NA=48;for(let i=0;i<=NY;i++){const y=NECK.seam-4+i*6;const ye=Math.min(y,607);const e=sect(ye);for(let j=0;j<NA;j++){const th=j/NA*Math.PI*2;const r=rBase(e,th,ye)+rBump(ye,th,true);pos.push(r*Math.sin(th),y,e.zc+r*Math.cos(th)+(y-ye)*0.15);cols.push(1,1,1);}}
   for(let i=0;i<NY;i++)for(let j=0;j<NA;j++){const a=i*NA+j,b=i*NA+(j+1)%NA,c=a+NA,d=b+NA;idx.push(a,c,b,b,c,d);}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));g.setIndex(idx);g.computeVertexNormals();
   const nk=smesh(g,M.ref,REFC);nk.userData.ref='neck';}
  // arm-module deltoid skin (reference): the v2 lobe surface the torso now tucks 3 mm under
  for(const s of[1,-1]){const prof=[];for(let y=522;y>=412;y-=3)prof.push([-(y-466),rdLobe(Math.min(521.9,Math.max(412.1,y)))]);const g=lathe(prof,40);const dm=smesh(g,M.ref,REFC);dm.position.set(s*LOBE.x,466,LOBE.z);dm.userData.ref='delt';}
  const hd=smesh(new THREE.SphereGeometry(1,40,28),M.ref,REFC);hd.scale.set(72,108,92);hd.position.set(0,707,16);
  const hc=[];for(let i=0;i<hd.geometry.attributes.position.count;i++)hc.push(1,1,1);hd.geometry.setAttribute('color',new THREE.Float32BufferAttribute(hc,3));
  label('참고 외형 (팔·다리·머리 단순형 — 각 모듈 초안이 실제 모양)',hd,V(0,1.1,0));
})();
function paintSkin(suit){
  const col=skinGeo.attributes.color.array;
  const cc=new THREE.Color();for(let k=0;k<nSV;k++){const m=SUITM[k];const c=m<0?CUT_RGB:cc.copy(SKIN_RGB).lerp(SUIT_RGB,suit?m:0);col[3*k]=c.r;col[3*k+1]=c.g;col[3*k+2]=c.b;}
  skinGeo.attributes.color.needsUpdate=true;
  REFG.children.concat(REFC.children).forEach(m=>{const g=m.geometry,pa=g.attributes.position,ca=g.attributes.color;if(!ca)return;const leg=m.userData.ref==='leg';
    for(let i=0;i<pa.count;i++){const yl=-pa.getY(i)*-1;const yw=leg?pa.getY(i):0;const c=(suit&&leg&&yw>-42)?SUIT_RGB:SKIN_RGB;ca.setXYZ(i,c.r,c.g,c.b);}ca.needsUpdate=true;});
}
