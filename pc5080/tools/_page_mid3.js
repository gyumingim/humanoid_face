// ---------------- checks (re-measured here on the print occupancy / sdf; build-side numbers are in J.meas) ----------------
function obbOf(a,m){return {c:a.c,ax:[a.ex,a.ey,a.ez],h:[a.dims[0]/2+m,a.dims[1]/2+m,a.dims[2]/2+m]};}
function obbSep(A_,B_){const t=B_.c.clone().sub(A_.c);const axes=[...A_.ax,...B_.ax];for(const u of A_.ax)for(const v of B_.ax){const w=new V3().crossVectors(u,v);if(w.lengthSq()>1e-8)axes.push(w.normalize());}
  for(const L of axes){const ra=A_.h[0]*Math.abs(A_.ax[0].dot(L))+A_.h[1]*Math.abs(A_.ax[1].dot(L))+A_.h[2]*Math.abs(A_.ax[2].dot(L));const rb=B_.h[0]*Math.abs(B_.ax[0].dot(L))+B_.h[1]*Math.abs(B_.ax[1].dot(L))+B_.h[2]*Math.abs(B_.ax[2].dot(L));if(Math.abs(t.dot(L))>ra+rb)return true;}return false;}
function inBox(a,p,m){const d=p.clone().sub(a.c);return Math.abs(d.dot(a.ex))<a.dims[0]/2+m&&Math.abs(d.dot(a.ey))<a.dims[1]/2+m&&Math.abs(d.dot(a.ez))<a.dims[2]/2+m;}
const SRV=ACT.filter(a=>a.srv);
const ST={};
const sample=(pts,fn,h=0.3)=>{for(let k=0;k<pts.length-1;k++){const a=pts[k],b=pts[k+1];const L=a.distanceTo(b);const n=Math.max(1,Math.ceil(L/h));for(let q=0;q<n;q++)fn(a.clone().lerp(b,q/n));}};
function staticChecks(){
  let gap=[];for(let i=0;i<SRV.length;i++)for(let j=i+1;j<SRV.length;j++)if(!obbSep(obbOf(SRV[i],1.0),obbOf(SRV[j],1.0)))gap.push(SRV[i].id+'·'+SRV[j].id);ST.gap=gap;
  let out=[];SRV.forEach(a=>{let open=0;for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)for(let dz=-1;dz<=1;dz++){if(!dx&&!dy&&!dz)continue;const l=Math.hypot(dx,dy,dz);let hit=false;for(let t=2;t<160;t+=0.6){if(inC(a.c.x+dx/l*t,a.c.y+dy/l*t,a.c.z+dz/l*t)){hit=true;break;}}if(!hit)open++;}a.open=open;if(open)out.push(a.id+'('+open+')');});ST.out=out;
  ST.nomount=SRV.filter(a=>!a.srv.mount).map(a=>a.id);
  // drum (full disc r+1.5, 4 mm thick) / jaw horn arc vs other servo bodies, bone, every sheath
  let hs=[],hsh=[];SRV.forEach(a=>{const r=(a.kind==='jaw'?J.jawd.h+2.5:(a.srv.r||a.horn)+1.5);let bad=false;const ths=a.kind==='jaw'?[...Array(13).keys()].map(k=>JR.L.dir*k/12*a.deg*D2R):[...Array(24).keys()].map(k=>k/24*2*Math.PI);
    for(const th of ths){const u=hornFrame(a,th).u;for(let rr=3;rr<=r;rr+=1){for(const dz of [-1.5,0,1.5]){const p=a.shaft.clone().addScaledVector(u,rr).addScaledVector(a.ez,dz);if(inC(p.x,p.y,p.z)){bad='뼈';break;}for(const b of SRV){if(b!==a&&inBox(b,p,0.3)){bad=b.id;break;}}if(bad)break;}if(bad)break;}if(bad)break;}if(bad)hs.push(a.id+'→'+bad);
    CAB.forEach(c=>{if(!c.ok)return;let hit=false;c.pts.forEach((p,k)=>{if(hit||(c.act===a.id&&k<4))return;const d=p.clone().sub(a.shaft);const ax=d.dot(a.ez);const rad=d.addScaledVector(a.ez,-ax).length();if(Math.abs(ax)<2+1.25&&rad<r+1.25)hit=true;});if(hit)hsh.push(a.id+'→'+c.act+(c.sign>0?'+':'−'));});});ST.horn=hs;ST.hornSheath=hsh;
  // sheaths: eye / oral / servo body, sheath-sheath centre distance (rest pose)
  let eye=[],oral=[],thru=[],bendBad=[];let minR=1e9;
  CAB.forEach(c=>{if(!c.ok)return;let e=false,o=false,t=false;const chkP=p=>{for(const s of ['L','R'])if(p.distanceTo(eyeC[s])<RE+0.5)e=true;if(inOral(p.x,p.y,p.z))o=true;for(const b of SRV)if(inBox(b,p,0))t=true;};
    sample(c.pts,chkP);if(c.pts2)sample(c.pts2,chkP);if(e)eye.push(c.act);if(o)oral.push(c.act);if(t)thru.push(c.act);minR=Math.min(minR,c.bend);if(c.bend<J.bendMin)bendBad.push(c.act+(c.sign>0?'+':'−')+' '+c.bend.toFixed(1));});
  const SP=[];CAB.forEach(c=>{if(!c.ok)return;sample(c.pts,p=>SP.push([c.i,p]),0.5);if(c.pts2)sample(c.pts2,p=>SP.push([c.i,p]),0.5);});
  const cell=new Map(),key=p=>Math.floor(p.x/3)+','+Math.floor(p.y/3)+','+Math.floor(p.z/3);SP.forEach((e,k)=>{const q=key(e[1]);if(!cell.has(q))cell.set(q,[]);cell.get(q).push(k);});
  const prs=new Set();let dmin=99;SP.forEach(([ci,p])=>{const bx=Math.floor(p.x/3),by=Math.floor(p.y/3),bz=Math.floor(p.z/3);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){const L=cell.get((bx+i)+','+(by+j)+','+(bz+k));if(!L)continue;for(const m of L){const [cj,q]=SP[m];if(cj<=ci)continue;const d=p.distanceTo(q);if(d<2.5){prs.add(ci+'-'+cj);dmin=Math.min(dmin,d);}}}});
  ST.eye=eye;ST.oral=oral;ST.thru=thru;ST.minR=minR;ST.bendBad=bendBad;ST.ss=[...prs].map(s=>s.split('-').map(i=>CAB[+i].act+(CAB[+i].sign>0?'+':'−')).join('·'));ST.ssMin=dmin;
}
const skinIdx=[];for(let i=0;i<SK;i++)if(base[3*i+2]>-20&&base[3*i+1]>-110)skinIdx.push(i);
function skinDepth(p){let best=1e9,bi=-1;for(const i of skinIdx){const d=(P[3*i]-p.x)**2+(P[3*i+1]-p.y)**2+(P[3*i+2]-p.z)**2;if(d<best){best=d;bi=i;}}return (P[3*bi]-p.x)*nrmR0[3*bi]+(P[3*bi+1]-p.y)*nrmR0[3*bi+1]+(P[3*bi+2]-p.z)*nrmR0[3*bi+2];}
// near plate pairs (rest distance < 15 mm) for plate-plate contact
const PP=[];for(let a=0;a<PL.length;a++)for(let b=a+1;b<PL.length;b++){let d=1e9;for(let i=0;i<PL[a].vs.length;i+=3)for(let j=0;j<PL[b].vs.length;j+=3){const dx=PL[a].ro[3*i]-PL[b].ro[3*j],dy=PL[a].ro[3*i+1]-PL[b].ro[3*j+1],dz=PL[a].ro[3*i+2]-PL[b].ro[3*j+2];d=Math.min(d,dx*dx+dy*dy+dz*dz);}if(d<225)PP.push([a,b]);}
const triF=[];for(let k=0;k<triSkin.length;k+=3){const a=triSkin[k],b=triSkin[k+1],c=triSkin[k+2];if((base[3*a+2]+base[3*b+2]+base[3*c+2])/3>40)triF.push(a,b,c);}
const triN0=new Float32Array(triF.length);for(let k=0;k<triF.length;k+=3){const a=triF[k]*3,b=triF[k+1]*3,c=triF[k+2]*3;const ux=base[b]-base[a],uy=base[b+1]-base[a+1],uz=base[b+2]-base[a+2],vx=base[c]-base[a],vy=base[c+1]-base[a+1],vz=base[c+2]-base[a+2];triN0[k]=uy*vz-uz*vy;triN0[k+1]=uz*vx-ux*vz;triN0[k+2]=ux*vy-uy*vx;}
const mandS=(()=>{const v=A('part_mandible_v');const o=[];for(let k=0;k<v.length;k+=3*7)o.push([v[k],v[k+1],v[k+2]]);return o;})();
const DYN={};
function plateChecks(){let pb=0,pe=0,po=0,pp=0,ptot=0;const W={};
  PL.forEach(pl=>{const n=pl.vs.length;pl.bad=0;const R_=pl.TT.R;const wr=[];
    for(let j=0;j<n;j++){const o=xf(pl.TT,pl.ro[3*j],pl.ro[3*j+1],pl.ro[3*j+2]),ii=xf(pl.TT,pl.ri[3*j],pl.ri[3*j+1],pl.ri[3*j+2]);ptot++;wr.push(o,ii);
      const ib=q=>inC(q[0],q[1],q[2])||inM(q[0],q[1],q[2]);if(ib(o)||ib(ii)){pb++;pl.bad++;}
      if(!pl.lid)for(const s of ['L','R']){const C=eyeC[s];if(Math.hypot(ii[0]-C.x,ii[1]-C.y,ii[2]-C.z)<RE+0.2){pe++;pl.bad++;break;}}
      const v=pl.vs[j];const nw=m3v(R_,[nrm0[3*v],nrm0[3*v+1],nrm0[3*v+2]]);const cl=(P[3*v]-o[0])*nw[0]+(P[3*v+1]-o[1])*nw[1]+(P[3*v+2]-o[2])*nw[2];if(cl<0.5){po++;pl.bad++;}}
    W[pl.i]=wr;});
  PP.forEach(([a,b])=>{const A_=W[a],B_=W[b];let hit=0;for(let i=0;i<A_.length;i+=2)for(let j=0;j<B_.length;j+=2){const d=(A_[i][0]-B_[j][0])**2+(A_[i][1]-B_[j][1])**2+(A_[i][2]-B_[j][2])**2;if(d<0.09)hit++;}pp+=hit;});
  let lid=0;for(const s of ['L','R']){const C=eyeC[s];for(let i=0;i<SK;i++){const dx=P[3*i]-C.x,dy=P[3*i+1]-C.y,dz=P[3*i+2]-C.z;if(dx*dx+dy*dy+dz*dz<(RE-0.05)**2)lid++;}}
  let flip=0;for(let k=0;k<triF.length;k+=3){const a=triF[k]*3,b=triF[k+1]*3,c=triF[k+2]*3;const ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2];if((uy*vz-uz*vy)*triN0[k]+(uz*vx-ux*vz)*triN0[k+1]+(ux*vy-uy*vx)*triN0[k+2]<0)flip++;}
  return {pb,pe,po,pp,ptot,lid,flip};}
function lmErr(){let s=0,mx=0,am=-1;for(let k=0;k<68;k++){const i=LM[k];const e=Math.hypot(U[3*i]-T[3*i],U[3*i+1]-T[3*i+1],U[3*i+2]-T[3*i+2]);s+=e;if(e>mx){mx=e;am=k;}}return {mean:s/68,max:mx,am};}
function dynChecks(){
  let pen=[];SRV.forEach(a=>{let hit=0;for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)for(let k=-3;k<=3;k++){const p=a.c.clone().addScaledVector(a.ex,i/6*a.dims[0]).addScaledVector(a.ey,j/6*a.dims[1]).addScaledVector(a.ez,k/6*a.dims[2]);if(inC(p.x,p.y,p.z)||inM(p.x,p.y,p.z))hit++;}if(hit)pen.push(a.id);});DYN.pen=pen;
  let mj=[];CAB.forEach(c=>{if(!c.ok)return;let bad=false;for(const p of c.pts)if(inM(p.x,p.y,p.z)){bad=true;break;}if(c.pts2&&!bad)for(const q of c.pts2){const p=rotV(q,phiNow);if(inC(p.x,p.y,p.z)){bad=true;break;}}if(bad)mj.push(c.act);});DYN.mand=mj;
  let so=[];CAB.forEach(c=>{if(!c.ok||c.kind!=='plate')return;const d=skinDepth(c.Ew||v3a(c.E));c.Edepth=d;if(d<1.0)so.push(c.act+(c.sign>0?'+':'−')+' '+d.toFixed(1));});DYN.skinOut=so;
  let ew=[];CAB.forEach(c=>{if(!c.ok||!c.Aw||c.kind!=='plate')return;for(let t=0.15;t<=0.85;t+=0.1){const p=c.Ew.clone().lerp(c.Aw,t);if(inC(p.x,p.y,p.z)||inM(p.x,p.y,p.z)){ew.push(c.act+(c.sign>0?'+':'−'));break;}}});DYN.wire2=ew;
  let bb=0;for(const q of mandS){const p=rotV(new V3(q[0],q[1],q[2]),phiNow);if(inC(p.x,p.y,p.z))bb++;}DYN.bb=bb;
  Object.assign(DYN,plateChecks(),{lm:lmErr()});}
// random poses in the page (same model): plate / skin problems
function randomTest(n){const keep=ACT.map(a=>a.v);let s=1;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647;};const agg={pb:0,pe:0,po:0,pp:0,lid:0,flip:0,bb:0};const cnt={pb:0,pe:0,po:0,pp:0,lid:0,flip:0,bb:0};
  for(let k=0;k<n;k++){ACT.forEach(a=>{if(!a.srv)return;a.v=a.kind==='jaw'?rnd():(rnd()*2-1);});apply();const r=plateChecks();let bb=0;for(const q of mandS){const p=rotV(new V3(q[0],q[1],q[2]),phiNow);if(inC(p.x,p.y,p.z))bb++;}r.bb=bb;
    for(const key in agg){if(r[key]>0)cnt[key]++;agg[key]=Math.max(agg[key],r[key]);}}
  ACT.forEach((a,i)=>a.v=keep[i]);apply();return {n,cnt,agg};}
// ---------------- expression measures ----------------
const UT=[17039,19247],LT=[19247,21451];
let upperEdge=1e9;for(let i=UT[0];i<UT[1];i++)if(Math.abs(base[3*i])<6)upperEdge=Math.min(upperEdge,base[3*i+1]);
const lidPairs=[[37,41],[38,40],[43,47],[44,46]];
const d3=(i,j)=>Math.hypot(P[3*i]-P[3*j],P[3*i+1]-P[3*j+1],P[3*i+2]-P[3*j+2]);
let lid0=null;
function exprMeasure(){
  const E={};const lu=P[3*LM[62]+1],ll=P[3*LM[66]+1];
  E.lipGap=[[61,67],[62,66],[63,65]].map(([a,b])=>P[3*LM[a]+1]-P[3*LM[b]+1]).reduce((s,v)=>s+v,0)/3;
  let lowerTop=-1e9;for(let i=LT[0];i<LT[1];i++)if(Math.abs(base[3*i])<6)lowerTop=Math.max(lowerTop,P[3*i+1]);
  E.upTeeth=Math.max(0,lu-Math.max(upperEdge,ll));E.loTeeth=Math.max(0,Math.min(lowerTop,upperEdge,lu)-ll);
  const cn=v=>[P[3*v]-base[3*v],P[3*v+1]-base[3*v+1],P[3*v+2]-base[3*v+2]];const cL=cn(LM[54]),cR=cn(LM[48]);
  E.cornerUp=(cL[1]+cR[1])/2;E.cornerBack=-(cL[2]+cR[2])/2;E.cornerSide=((Math.abs(base[3*LM[54]]+cL[0])-Math.abs(base[3*LM[54]]))+(Math.abs(base[3*LM[48]]+cR[0])-Math.abs(base[3*LM[48]])))/2;
  E.scanUp=(T[3*LM[54]+1]+T[3*LM[48]+1])/2;
  let bul=0;for(let i=0;i<SK;i++){const x=Math.abs(base[3*i]),y=base[3*i+1],z=base[3*i+2];if(x>25&&x<60&&y>-25&&y<25&&z>50){const d=(P[3*i]-base[3*i])*nrm0[3*i]+(P[3*i+1]-base[3*i+1])*nrm0[3*i+1]+(P[3*i+2]-base[3*i+2])*nrm0[3*i+2];bul=Math.max(bul,d);}}E.bulge=bul;
  const lg=lidPairs.map(([a,b])=>d3(LM[a],LM[b]));if(!lid0)lid0=lg;E.eye=lg.reduce((s,v)=>s+v,0)/4;E.eyeRed=1-E.eye/(lid0.reduce((s,v)=>s+v,0)/4);
  E.phi=phiNow;return E;}
