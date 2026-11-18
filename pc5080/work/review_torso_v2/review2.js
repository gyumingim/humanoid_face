// Independent review harness for torso3d v2 (scratch copy only)
(function(){
const OUT={};const T0=Date.now();
const RV=(location.hash.match(/rv=([a-z0-9,]+)/)||[,'none'])[1].split(',');
const want=k=>RV.includes(k);
let seed=4242;function rnd(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
function randPose(){return {twist:-35+70*rnd(),flex:-20+70*rnd(),side:-25+50*rnd(),breath:100*rnd()};}
const r1=v=>Math.round(v*10)/10;
const side=n=>n.replace(/ [우좌앞뒤]$/,'').replace(/\d+/g,'#');
function P(e){setPose(e);scene.updateMatrixWorld(true);}
const poseStr=()=>Object.values(S).map(v=>Math.round(v)).join('/');
// ---------- geometry ----------
function worldTris(m){const g=m.geometry,pa=g.attributes.position,ix=g.index?g.index.array:null;const n=ix?ix.length:pa.count;const out=new Float64Array(n*3);const v=V(0,0,0);
  for(let i=0;i<n;i++){const k=ix?ix[i]:i;v.fromBufferAttribute(pa,k).applyMatrix4(m.matrixWorld);out[3*i]=v.x;out[3*i+1]=v.y;out[3*i+2]=v.z;}return out;}
function par(T,px,py,pz,ax){const a=(ax+1)%3,b=(ax+2)%3;const p=[px,py,pz];const pa=p[a]+1.37e-4,pb=p[b]+2.11e-4,pc=p[ax];let c=0;
  for(let i=0;i<T.length;i+=9){const a0=T[i+a],b0=T[i+b],a1=T[i+3+a],b1=T[i+3+b],a2=T[i+6+a],b2=T[i+6+b];
    const d=(b1-b2)*(a0-a2)+(a2-a1)*(b0-b2);if(Math.abs(d)<1e-12)continue;
    const l0=((b1-b2)*(pa-a2)+(a2-a1)*(pb-b2))/d,l1=((b2-b0)*(pa-a2)+(a0-a2)*(pb-b2))/d,l2=1-l0-l1;
    if(l0<0||l1<0||l2<0)continue;if(l0*T[i+ax]+l1*T[i+3+ax]+l2*T[i+6+ax]>pc)c++;}
  return c&1;}
const _tri=new THREE.Triangle(),_cp=V(0,0,0),_p=V(0,0,0);
function distT(T,p){let d=1e18;for(let i=0;i<T.length;i+=9){_tri.a.set(T[i],T[i+1],T[i+2]);_tri.b.set(T[i+3],T[i+4],T[i+5]);_tri.c.set(T[i+6],T[i+7],T[i+8]);_tri.closestPointToPoint(p,_cp);const q=_cp.distanceToSquared(p);if(q<d)d=q;}return Math.sqrt(d);}
function snapshot(){
  scene.updateMatrixWorld(true);
  return PARTS.map(o=>{const Mw=partMat(o);const n=o.pts.length/3;const W=new Float64Array(n*3);const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];
    for(let i=0;i<n;i++){_p.set(o.pts[3*i],o.pts[3*i+1],o.pts[3*i+2]).applyMatrix4(Mw);W[3*i]=_p.x;W[3*i+1]=_p.y;W[3*i+2]=_p.z;
      if(_p.x<lo[0])lo[0]=_p.x;if(_p.y<lo[1])lo[1]=_p.y;if(_p.z<lo[2])lo[2]=_p.z;if(_p.x>hi[0])hi[0]=_p.x;if(_p.y>hi[1])hi[1]=_p.y;if(_p.z>hi[2])hi[2]=_p.z;}
    return {o,W,lo,hi,T:null,Mw,inv:Mw.clone().invert()};});}
function depthIn(A,B){const k=B.o.kind;if(k==='shell')return 0;const W=A.W;let depth=0;
  if(k==='caps'){const q=B.o.prm;for(let i=0;i<W.length;i+=3){_p.set(W[i],W[i+1],W[i+2]).applyMatrix4(B.inv);const d=-sdCaps(_p,q.pts,q.r);if(d>depth)depth=d;}return depth;}
  if(!B.T)B.T=worldTris(B.o.m);
  for(let i=0;i<W.length;i+=3){const x=W[i],y=W[i+1],z=W[i+2];if(x<B.lo[0]-1||x>B.hi[0]+1||y<B.lo[1]-1||y>B.hi[1]+1||z<B.lo[2]-1||z>B.hi[2]+1)continue;
    if(par(B.T,x,y,z,0)&&par(B.T,x,y,z,2)&&par(B.T,x,y,z,1)){_p.set(x,y,z);const d=distT(B.T,_p);if(d>depth)depth=d;}}
  return depth;}
function pairScan(opt){
  const SN=snapshot();const hits=[],al=[],skip=[];
  for(let i=0;i<SN.length;i++)for(let j=i+1;j<SN.length;j++){const A=SN[i],B=SN[j];if(A.o.alt||B.o.alt)continue;
    if(A.lo[0]>B.hi[0]+1||B.lo[0]>A.hi[0]+1||A.lo[1]>B.hi[1]+1||B.lo[1]>A.hi[1]+1||A.lo[2]>B.hi[2]+1||B.lo[2]>A.hi[2]+1)continue;
    const isAl=allowed(A.o.name,B.o.name);const isSkip=(A.o.res&&B.o.res)||A.o.inBox||B.o.inBox;
    if(isAl&&!opt.allow)continue;if(isSkip&&!opt.skip)continue;
    const d=Math.max(depthIn(A,B),depthIn(B,A));if(d<(opt.min||1))continue;
    (isSkip?skip:isAl?al:hits).push([A.o.name,B.o.name,r1(d)]);}
  return {hits,al,skip};}
// ---------- independent skin (actual deformed skin mesh, parity along +x, yz grid) ----------
function buildSkin(){const T=worldTris(skin);const CY=8,grid=new Map();
  for(let i=0;i<T.length;i+=9){const y0=Math.floor(Math.min(T[i+1],T[i+4],T[i+7])/CY),y1=Math.floor(Math.max(T[i+1],T[i+4],T[i+7])/CY),z0=Math.floor(Math.min(T[i+2],T[i+5],T[i+8])/CY),z1=Math.floor(Math.max(T[i+2],T[i+5],T[i+8])/CY);
    for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++){const k=y*4096+z;let a=grid.get(k);if(!a){a=[];grid.set(k,a);}a.push(i);}}
  const CD=14,h3=new Map();
  for(let i=0;i<T.length;i+=9){const lo=[0,1,2].map(c=>Math.floor(Math.min(T[i+c],T[i+3+c],T[i+6+c])/CD)),hi=[0,1,2].map(c=>Math.floor(Math.max(T[i+c],T[i+3+c],T[i+6+c])/CD));
    for(let x=lo[0];x<=hi[0];x++)for(let y=lo[1];y<=hi[1];y++)for(let z=lo[2];z<=hi[2];z++){const k=(x+500)*1e6+(y+500)*1e3+(z+500);let a=h3.get(k);if(!a){a=[];h3.set(k,a);}a.push(i);}}
  function inside(p){const py=p.y+1.37e-3,pz=p.z+2.11e-3;const a=grid.get(Math.floor(py/CY)*4096+Math.floor(pz/CY));if(!a)return false;let c=0;
    for(const i of a){const a0=T[i+1],b0=T[i+2],a1=T[i+4],b1=T[i+5],a2=T[i+7],b2=T[i+8];const d=(b1-b2)*(a0-a2)+(a2-a1)*(b0-b2);if(Math.abs(d)<1e-12)continue;
      const l0=((b1-b2)*(py-a2)+(a2-a1)*(pz-b2))/d,l1=((b2-b0)*(py-a2)+(a0-a2)*(pz-b2))/d,l2=1-l0-l1;if(l0<0||l1<0||l2<0)continue;if(l0*T[i]+l1*T[i+3]+l2*T[i+6]>p.x)c++;}
    return !!(c&1);}
  function dist(p){const cx=Math.floor(p.x/CD),cy=Math.floor(p.y/CD),cz=Math.floor(p.z/CD);let d=CD*CD;
    for(let x=cx-1;x<=cx+1;x++)for(let y=cy-1;y<=cy+1;y++)for(let z=cz-1;z<=cz+1;z++){const a=h3.get((x+500)*1e6+(y+500)*1e3+(z+500));if(!a)continue;
      for(const i of a){_tri.a.set(T[i],T[i+1],T[i+2]);_tri.b.set(T[i+3],T[i+4],T[i+5]);_tri.c.set(T[i+6],T[i+7],T[i+8]);_tri.closestPointToPoint(p,_cp);const q=_cp.distanceToSquared(p);if(q<d)d=q;}}
    return Math.sqrt(d);}
  return {inside,dist,T};}
function skinReport(){const sk=buildSkin();const SN=snapshot();const res=[];
  SN.forEach(s=>{const o=s.o;if(o.alt||o.inBox)return;let out=0,maxOut=0,minIn=99;const W=s.W;
    for(let i=0;i<W.length;i+=3){_p.set(W[i],W[i+1],W[i+2]);const ins=sk.inside(_p),d=sk.dist(_p);if(!ins){out++;if(d>maxOut)maxOut=d;}else if(d<minIn)minIn=d;}
    res.push({n:o.name,np:W.length/3,out,maxOut:r1(maxOut),minIn:r1(minIn),res:!!o.res,noSkin:!!o.noSkin});});
  return res;}
window.RVH={pairScan,skinReport,snapshot,P,buildSkin,worldTris};
const NARG=+(location.hash.match(/n=(\d+)/)||[0,0])[1];
// =================== TESTS ===================
if(want('base')){
  P({});const c=runChecks();
  let nMesh=0;world.traverse(o=>{if(o.isMesh&&!skinMeshes.includes(o)&&o!==cgM&&o!==cgM2)nMesh++;});
  const kinds={};PARTS.forEach(o=>{kinds[o.kind]=(kinds[o.kind]||0)+1;});
  const uniq=new Set(ALLOW.map(a=>a[0].source+'|'+a[1].source));
  OUT.counts={parts:PARTS.length,meshInWorld:nMesh,unreg:unregistered(),deco:PARTS.filter(o=>o.deco).length,res:PARTS.filter(o=>o.res).length,alt:PARTS.filter(o=>o.alt).length,inBox:PARTS.filter(o=>o.inBox).length,noSkin:PARTS.filter(o=>o.noSkin).length,harn:PARTS.filter(o=>o.harn).length,kinds,allowLen:ALLOW.length,allowUniq:uniq.size};
  OUT.stand={hit:c.hit,skinOut:c.skinOut,strain:[c.strainMin,c.strainMax,c.bandMin,c.bandMax].map(v=>+v.toFixed(2)),worstGap:r1(c.worstGap)};
  runAudit();OUT.audit={tot:lastAudit.tot,n:lastAudit.n,iss:lastAudit.iss};
  const ids=['accTbl','stressTbl','heatTbl','massTbl','ifTbl','dimTbl','linTbl','torqueTbl','checks'];
  OUT.tbl={};
  ids.forEach(id=>{const el=document.getElementById(id);OUT.tbl[id]=[...el.querySelectorAll('tr')].map(tr=>[...tr.children].map(td=>td.textContent.trim().slice(0,260)).join(' | '));});
  OUT.num={Lmin:LIN.Lmin,Lmax:LIN.Lmax,Fc:LIN.Fc,Fp:LIN.Fp,v:LIN.vmax,Tsc:LIN.Tscrew_cont,A:ANA.A,B:ANA.B,mass:MASS,ifv:IFV,dims:DIMS,stress:STRESS,heat:HEAT.sc.map(s=>({n:s.n,tot:s.tot,v:s.v,dp:s.dp,Tb:s.Tb,flow:s.flow,qSkin:s.qSkin,pFan:s.pFan})),bow:BOW,items:massList(null).map(i=>[i[0],+i[2].toFixed(3)])};
  P({});const pa=skinGeo.attributes.position.array;let hip=0,sh=0,bid=0,hipY=0;
  for(let k=0;k<NR*NT;k++){const x=Math.abs(pa[3*k]),y=pa[3*k+1];if(y>=-70&&y<=30&&x>hip){hip=x;hipY=y;}if(y>=495&&y<=515&&x>sh)sh=x;if(y>=400&&y<=500&&x>bid)bid=x;}
  let zf=-1e9,zb=1e9;for(let k=0;k<NR*NT;k++){const y=pa[3*k+1];if(Math.abs(y-hipY)<4){zf=Math.max(zf,pa[3*k+2]);zb=Math.min(zb,pa[3*k+2]);}}
  let zb0=1e9,zf0=-1e9,w0=0;for(let k=0;k<NR*NT;k++){const y=pa[3*k+1];if(Math.abs(y)<4){zf0=Math.max(zf0,pa[3*k+2]);zb0=Math.min(zb0,pa[3*k+2]);w0=Math.max(w0,Math.abs(pa[3*k]));}}
  OUT.meas={hipW:r1(2*hip),hipY:r1(hipY),hipDepth:r1(zf-zb),hipBack:r1(zb),hipFront:r1(zf),y0:{w:r1(2*w0),back:r1(zb0),front:r1(zf0)},shW:r1(2*sh),bideltoid:r1(2*bid),waistP:r1(DIMS.waist),hipP:r1(DIMS.hip)};
  const K={Lmin:1e9,Lmax:-1e9,armF:1e9,armS:1e9,at:'',ats:''};
  for(let f=-20;f<=50;f+=1.25)for(let s=-25;s<=25;s+=1.25){if(Math.abs(s)>sideLim(f)+1e-9)continue;const Pp={tw:0,f,s};const Ls=linLenP(Pp);K.Lmin=Math.min(K.Lmin,...Ls);K.Lmax=Math.max(K.Lmax,...Ls);const Jc=linJac(Pp);
    const af=Math.min(Math.abs(Jc.f[0]),Math.abs(Jc.f[1]))*1000,as=Math.min(Math.abs(Jc.s[0]),Math.abs(Jc.s[1]))*1000;if(af<K.armF){K.armF=af;K.at=f+','+s;}if(as<K.armS){K.armS=as;K.ats=f+','+s;}}
  const L0=linLenP({tw:0,f:20,s:10}),L1=linLenP({tw:35,f:20,s:10});K.twistDL=Math.max(Math.abs(L0[0]-L1[0]),Math.abs(L0[1]-L1[1]));
  Object.keys(K).forEach(k=>{if(typeof K[k]==='number')K[k]=r1(K[k]);});OUT.kin=K;
  const L=massList('B');const F=frameMats({tw:0,f:50,s:0});const jw=J.clone().applyMatrix4(F.T);let tq=0,mUp=0;L.forEach(([,f,m,p])=>{if(f==='C'||f==='R'){const w=p.clone().applyMatrix4(F[f]);tq+=m*G*(w.z-jw.z)/1000;mUp+=m;}});
  OUT.grav={direct:r1(tq),page:r1(dPot({tw:0,f:50,s:0},L,'f',0.5)),mUp:r1(mUp)};
  OUT.alt=altCheck();
}
if(want('prand')){const r=runRandom(500,2);OUT.prand={any:r.any,hit:r.hit,skin:r.skin,strain:r.strain,smin:r.smin,smax:r.smax,sec:r.sec,ex:r.ex};}
if(want('myrand')){
  const N=NARG||300;const t={N,any:0,hit:0,skin:0,strain:0};const nm={};const ex=[];let smin=9,smax=0;
  for(let i=0;i<N;i++){P(randPose());const c=runChecks({stride:1,depth:true});if(c.hitN)t.hit++;if(c.skinOut.length)t.skin++;if(!c.strainOK)t.strain++;
    if(c.bad){t.any++;if(ex.length<12)ex.push(poseStr()+': '+[].concat(c.hit,c.skinOut).slice(0,3).join(' · ')+(c.strainOK?'':' 면적비 '+c.strainMin.toFixed(2)+'~'+c.strainMax.toFixed(2)+' 띠 '+c.bandMin.toFixed(2)+'~'+c.bandMax.toFixed(2)));}
    smin=Math.min(smin,c.strainMin);smax=Math.max(smax,c.strainMax);
    c.hit.forEach(h=>{const k=h.replace(/ [\d.]+$/,'');const d=+h.match(/([\d.]+)$/)[1];nm[k]=nm[k]||[0,0];nm[k][0]++;nm[k][1]=Math.max(nm[k][1],d);});
    c.skinOut.forEach(h=>{const k='피부: '+h.replace(/ -?[\d.]+$/,'');nm[k]=nm[k]||[0,0];nm[k][0]++;});}
  OUT.myrand={t,smin,smax,names:Object.entries(nm).sort((a,b)=>b[1][0]-a[1][0]).slice(0,25),ex};
  const ct={N:0,any:0,hit:0,skin:0,strain:0};const cn={};
  for(const tw of[-35,0,35])for(const fl of[-20,0,25,50])for(const sd of[-25,0,25])for(const br of[0,100]){P({twist:tw,flex:fl,side:sd,breath:br});const c=runChecks();ct.N++;if(c.bad)ct.any++;if(c.hitN)ct.hit++;if(c.skinOut.length)ct.skin++;if(!c.strainOK)ct.strain++;c.hit.concat(c.skinOut).forEach(h=>{const k=h.replace(/ -?[\d.]+$/,'');cn[k]=(cn[k]||0)+1;});}
  OUT.corners={ct,names:Object.entries(cn).sort((a,b)=>b[1]-a[1]).slice(0,12)};
}
if(want('allow')){
  const poses=[{}];Object.keys(PRE).forEach(k=>poses.push(PRE[k][1]));
  [{flex:50,side:25},{flex:-20,side:-15},{twist:35,flex:50},{twist:-35,flex:-20,side:-15},{twist:35,side:25},{twist:35,flex:50,side:25},{flex:25,side:25,twist:-35}].forEach(e=>poses.push(e));
  seed=99;for(let i=0;i<(NARG||12);i++)poses.push(randPose());
  const cls={},skp={};let standAl=null;
  poses.forEach((e,pi)=>{P(e);const r=pairScan({allow:true,skip:true,min:0.3});
    const add=(M,arr)=>arr.forEach(([a,b,d])=>{const k=side(a)+' ↔ '+side(b);const c=M[k]=M[k]||{n:0,max:0,min:1e9,ex:''};c.n++;if(d>c.max){c.max=d;c.ex=a+' ↔ '+b+' @'+poseStr();}if(d<c.min)c.min=d;});
    add(cls,r.al);add(skp,r.skip);if(pi===0)standAl=r.al.length;});
  OUT.allow={poses:poses.length,standPairs:standAl,cls:Object.entries(cls).sort((a,b)=>b[1].max-a[1].max).map(([k,c])=>[k,c.n,c.min,c.max,c.ex]),skip:Object.entries(skp).sort((a,b)=>b[1].max-a[1].max).map(([k,c])=>[k,c.n,c.min,c.max,c.ex])};
}
if(want('mech')){
  const poses=[['stand',{}]];Object.keys(PRE).forEach(k=>poses.push([k,PRE[k][1]]));
  const N=NARG||60;seed=777;for(let i=0;i<N;i++)poses.push(['r'+i,randPose()]);
  let fail=0,failR=0,pageFailR=0;const nm={};const per=[];
  poses.forEach(([n,e])=>{P(e);const r=pairScan({min:1});const isR=/^r\d/.test(n);if(r.hits.length){fail++;if(isR)failR++;}
    if(isR){const c=runChecks({stride:1});if(c.hitN)pageFailR++;}
    if(r.hits.length&&per.length<14)per.push(n+' '+poseStr()+': '+r.hits.slice(0,4).map(h=>h[0]+' ↔ '+h[1]+' '+h[2]).join(' · '));
    r.hits.forEach(([a,b,d])=>{const k=a+' ↔ '+b;nm[k]=nm[k]||[0,0];nm[k][0]++;nm[k][1]=Math.max(nm[k][1],d);});});
  OUT.mech={poses:poses.length,fail,failR,pageFailR,N,names:Object.entries(nm).sort((a,b)=>b[1][0]-a[1][0]).slice(0,30),per};
}
if(want('skin')){
  const poses=[['stand',{}],['bow45',{flex:45}],['flex50',{flex:50}],['back',{flex:-20}],['side25',{side:25}],['twist35',{twist:35}],['breath100',{breath:100}],['tw35f50',{twist:35,flex:50}],['f50s5',{flex:50,side:5}],['f-20s15tw35',{twist:35,flex:-20,side:15}],['f25s25tw-35',{flex:25,side:25,twist:-35}]];
  OUT.skin={};
  poses.forEach(([n,e])=>{P(e);const r=skinReport();const out=r.filter(x=>x.out>0&&x.maxOut>=0.5&&!x.noSkin).sort((a,b)=>b.maxOut-a.maxOut);const thin=r.filter(x=>x.out===0&&x.minIn<3).sort((a,b)=>a.minIn-b.minIn);
    OUT.skin[n]={out:out.length,outTop:out.slice(0,10).map(x=>x.n+' '+x.out+'/'+x.np+' max '+x.maxOut),thinLt3:thin.length,thinTop:thin.slice(0,n==='stand'?16:6).map(x=>x.n+' '+x.minIn)};});
  seed=31;const N=NARG||40;let fail=0;const nm={};
  for(let i=0;i<N;i++){P(randPose());const r=skinReport().filter(x=>x.out>0&&x.maxOut>=1&&!x.noSkin);if(r.length)fail++;r.forEach(x=>{nm[x.n]=nm[x.n]||[0,0];nm[x.n][0]++;nm[x.n][1]=Math.max(nm[x.n][1],x.maxOut);});}
  OUT.skinRand={N,fail,names:Object.entries(nm).sort((a,b)=>b[1][0]-a[1][0]).slice(0,15)};
}
OUT.ms=Date.now()-T0;
const pre=document.createElement('pre');pre.id='rv';pre.textContent='RVBEGIN'+JSON.stringify(OUT)+'RVEND';document.body.appendChild(pre);
})();
