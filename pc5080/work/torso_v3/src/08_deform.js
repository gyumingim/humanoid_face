
// ================= deformation: spine-curve skinning + skin sliding with 2 designed fold lines =================
const Y0=40,Y1=330,DYS=2,NS=(Y1-Y0)/DYS+1;const STZ=(location.hash.match(/stz=(\d+),(\d+)/)||[0,44,220]).slice(1).map(Number);
const SQ=[],SC=[];for(let i=0;i<NS;i++){SQ.push(new THREE.Quaternion());SC.push(V(0,0,0));}
const qI=new THREE.Quaternion();
function buildSpine(F,P){
  const qC=new THREE.Quaternion().setFromRotationMatrix(F.C);
  const qTw=new THREE.Quaternion().setFromAxisAngle(V(0,1,0),P.tw*D2R);
  const qB=qTw.clone().invert().multiply(qC);
  let c=c0(Y0);const tmp=V(0,0,0);
  for(let i=0;i<NS;i++){const y=Y0+i*DYS;const st=sstep(STZ[0],STZ[1],y),sb=0.6*sstep(140,255,y)+0.4*clamp((y-140)/115,0,1);
    const q=new THREE.Quaternion().setFromAxisAngle(V(0,1,0),P.tw*D2R*st).multiply(qI.clone().slerp(qB,sb));
    if(i>0){tmp.copy(c0(y)).sub(c0(y-DYS)).applyQuaternion(SQ[i-1].clone().slerp(q,0.5));c=c.clone().add(tmp);}
    SQ[i].copy(q);SC[i].copy(c);}
  const r=c0(Y1).applyMatrix4(F.C).sub(SC[NS-1]);
  for(let i=0;i<NS;i++)SC[i].addScaledVector(r,sstep(Y0,Y1,Y0+i*DYS));
}
const _q=new THREE.Quaternion(),_c=V(0,0,0);
function sliceAt(y){const u=(y-Y0)/DYS,i=Math.min(NS-2,Math.max(0,Math.floor(u))),t=u-i;_c.copy(SC[i]).lerp(SC[i+1],t);_q.copy(SQ[i]).slerp(SQ[i+1],t);return _c;}
function mapRest(p,out){ // rest point → world (slice skinning only)
  const y=p.y;if(y<=Y0)return out.copy(p);if(y>=Y1)return out.copy(p).applyMatrix4(FM.C);
  sliceAt(y);return out.set(p.x,0,p.z-zs(y)).applyQuaternion(_q).add(_c);}
// fold design (가정): skin is glued only at pelvis (y<40) and chest (y>330); between it slides on a low-friction layer.
// When a skin column gets shorter, the extra length gathers into two designed fold lines (thin grooves in the mould) at y 150 (navel) and y 245.
const FOLD={y:[168,252],w:40,zoneA:128,zoneB:320,on:true,cu:0.72};
const iA=rowY.findIndex(y=>y>=FOLD.zoneA),iB=rowY.findIndex(y=>y>=FOLD.zoneB);
const RS=new Float32Array(NR*NT); // rest arclength per vertex within its column (from row iA)
(function(){for(let j=0;j<NT;j++){let s=0;for(let i=iA;i<=iB;i++){const k=i*NT+j;if(i>iA){const q=k-NT;s+=Math.hypot(REST[3*k]-REST[3*q],REST[3*k+1]-REST[3*q+1],REST[3*k+2]-REST[3*q+2]);}RS[k]=s;}}})();
let FOLDINFO={Emax:0,Hmax:0,col:0,stretchMax:0};
const DEF=new Float32Array(nSV*3);const FOLDV=new Uint8Array(NR*NT);
function deformSkin(){
  const pos=skinGeo.attributes.position.array;const p=V(0,0,0),o=V(0,0,0);
  for(let i=0;i<NR;i++){const y=rowY[i];
    for(let j=0;j<NT;j++){const k=i*NT+j;p.set(REST[3*k],REST[3*k+1],REST[3*k+2]);
      if(breathV>0&&BAMP[k]>0.01)p.add(V(BDIR[3*k],BDIR[3*k+1],BDIR[3*k+2]).multiplyScalar(BAMP[k]*breathV));
      mapRest(p,o);DEF[3*k]=o.x;DEF[3*k+1]=o.y;DEF[3*k+2]=o.z;}}
  pos.set(DEF.subarray(0,NR*NT*3));
  FOLDINFO={Emax:0,Hmax:0,col:0,stretchMax:0};FOLDV.fill(0);
  if(FOLD.on){const lam=new Float64Array(iB-iA+1),cen=V(0,0,0),a=V(0,0,0),b=V(0,0,0);
    for(let j=0;j<NT;j++){let L=0;lam[0]=0;
      for(let i=iA+1;i<=iB;i++){const k=i*NT+j,q=k-NT;L+=Math.hypot(DEF[3*k]-DEF[3*q],DEF[3*k+1]-DEF[3*q+1],DEF[3*k+2]-DEF[3*q+2]);lam[i-iA]=L;}
      const S0=RS[iB*NT+j];if(Math.abs(S0-L)<0.8)continue;
      // uniform in-plane compression down to cu (silicone fine wrinkles / thickening, 가정); the rest gathers into the 2 fold lines
      const cu=Math.max(FOLD.cu,Math.min(1,L/S0)),E=S0*cu-L; // E in compressed-material units
      const sf=FOLD.y.map(yf=>{const i=rowY.findIndex(y=>y>=yf);return RS[i*NT+j]*cu;});
      const dl=E/2,mw=FOLD.w+Math.max(0,dl);let H=0,tab=null;const NB=24;
      if(E>0.5){const w=FOLD.w;const arc=h=>{let s=0,px=0,py=0;for(let q=1;q<=NB;q++){const x=q/NB*w,y=h*sq(Math.sin(Math.PI*q/NB));s+=Math.hypot(x-px,y-py);px=x;py=y;}return s;};
        let lo=0,hi=mw;for(let it=0;it<30;it++){const m=(lo+hi)/2;if(arc(m)<mw)lo=m;else hi=m;}H=(lo+hi)/2; // fold height so that the bump arc = gathered skin length
        tab=[0];let s=0,px=0,py=0;for(let q=1;q<=NB;q++){const x=q/NB*w,y=H*sq(Math.sin(Math.PI*q/NB));s+=Math.hypot(x-px,y-py);tab.push(s);px=x;py=y;}}
      const bandXY=u=>{const aa=u*tab[NB];let q=1;while(q<NB&&tab[q]<aa)q++;const t=(aa-tab[q-1])/Math.max(1e-9,tab[q]-tab[q-1]);const xq=(q-1+t)/NB;return [xq*FOLD.w,H*sq(Math.sin(Math.PI*xq))];};
      if(E>FOLDINFO.Emax){FOLDINFO.Emax=E;FOLDINFO.Hmax=H;FOLDINFO.col=j;}if(E<0)FOLDINFO.stretchMax=Math.max(FOLDINFO.stretchMax,L/S0);
      for(let i=iA+1;i<iB;i++){const k=i*NT+j,s=RS[k];let lt,hb=0;
        if(S0>L){const sc=s*cu;lt=sc;let u=-1;const s_=sc;if(E>0.5)for(let f=0;f<2;f++){const s0=sf[f]-mw/2,s1=sf[f]+mw/2;if(s_>=s1)lt-=(mw-FOLD.w);else if(s_>s0){u=(s_-s0)/mw;const bxy=bandXY(u);lt-=(s_-s0)-bxy[0];hb=bxy[1];FOLDV[k]=1;}}}
        else lt=s*L/S0;
        let m=1;while(m<iB-iA&&lam[m]<lt)m++;const t=clamp((lt-lam[m-1])/Math.max(1e-6,lam[m]-lam[m-1]),0,1);
        const k0=(iA+m-1)*NT+j,k1=(iA+m)*NT+j;a.set(DEF[3*k0],DEF[3*k0+1],DEF[3*k0+2]);b.set(DEF[3*k1],DEF[3*k1+1],DEF[3*k1+2]);a.lerp(b,t);
        if(hb>0){const yr=lerp(rowY[iA+m-1],rowY[iA+m],t);sliceAt(clamp(yr,Y0,Y1));const n=a.clone().sub(_c);const tg=b.clone().sub(V(DEF[3*k0],DEF[3*k0+1],DEF[3*k0+2])).normalize();n.addScaledVector(tg,-n.dot(tg)).normalize();a.addScaledVector(n,hb);}
        pos[3*k]=a.x;pos[3*k+1]=a.y;pos[3*k+2]=a.z;}}}
  const kb=NR*NT,kt=kb+1;p.set(REST[3*kt],REST[3*kt+1],REST[3*kt+2]).applyMatrix4(FM.C);pos[3*kt]=p.x;pos[3*kt+1]=p.y;pos[3*kt+2]=p.z;
  pos[3*kb]=REST[3*kb];pos[3*kb+1]=REST[3*kb+1];pos[3*kb+2]=REST[3*kb+2];
  skinGeo.attributes.position.needsUpdate=true;skinGeo.computeVertexNormals();
  buildInv();
}
// world → rest (inverse slice skinning)
function toRest(q,out){out=out||V(0,0,0);let y=q.y;
  for(let it=0;it<8;it++){if(y<=Y0)out.copy(q);else if(y>=Y1)out.copy(q).applyMatrix4(FMinv.C);
    else{sliceAt(y);const qi=_q.clone().invert();out.copy(q).sub(_c).applyQuaternion(qi);out.z+=zs(y);out.y=y+out.y;}
    if(Math.abs(out.y-y)<0.05)break;y=out.y;}
  return out;}
// actual deformed skin surface in rest-equivalent coords: radius per column, as function of y (handles sliding + folds)
const INVY=new Float32Array(NR*NT),INVR=new Float32Array(NR*NT);
function buildInv(){const pos=skinGeo.attributes.position.array,q=V(0,0,0),r=V(0,0,0);
  for(let i=0;i<NR;i++)for(let j=0;j<NT;j++){const k=i*NT+j;q.set(pos[3*k],pos[3*k+1],pos[3*k+2]);toRest(q,r);const e=sect(r.y);INVY[k]=r.y;
    // radius along the column direction th_j (project on that ray)
    const th=j/NT*Math.PI*2;INVR[k]=r.x*Math.sin(th)+(r.z-e.zc)*Math.cos(th);}}
function skinR(j,y){j=((j%NT)+NT)%NT;let lo=0,hi=NR-1;if(y<=INVY[j])return INVR[j];if(y>=INVY[(NR-1)*NT+j])return INVR[(NR-1)*NT+j];
  while(hi-lo>1){const m=(lo+hi)>>1;if(INVY[m*NT+j]<=y)lo=m;else hi=m;}const k0=lo*NT+j,k1=hi*NT+j;const t=(y-INVY[k0])/Math.max(1e-6,INVY[k1]-INVY[k0]);return lerp(INVR[k0],INVR[k1],clamp(t,0,1));}
const _rp=V(0,0,0);
function skinGapWorld(q){ // + = inside by this many mm (actual deformed torso skin); bust volume not counted (conservative)
  const p=toRest(q,_rp);if(p.y<Y_BOT+2||p.y>Y_TOP)return -99;const e=sect(p.y);const dx=p.x,dz=p.z-e.zc;let th=Math.atan2(dx,dz);if(th<0)th+=2*Math.PI;
  const u=th/(2*Math.PI)*NT,j=Math.floor(u),t=u-j;const rs=lerp(skinR(j,p.y),skinR(j+1,p.y),t);return rs-Math.hypot(dx,dz);}
const SKIN_T=5, SKIN_THIN=3; // silicone 4 mm + 1 mm clearance; over collarbone/sternum 3 mm (가정)
