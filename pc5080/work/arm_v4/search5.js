// thumb CMC position / axes search: minimise worst normalised pad gap to the four fingers (targets 3/3/5/8 mm), pads facing, no core penetration
(function(){const T0=performance.now();const out={};
function applyP(p){Object.assign(THUMB,{C:[p.cx,p.cy,p.cz],aA:{az:p.aaz,el:p.ael},bAng:p.b,d0:{az:p.daz,el:p.del},roll:p.roll,Lmc:p.L,L:[31*p.sc,25*p.sc]});TH.ip.position.x=THUMB.L[0];TH.c=fbInit(THUMB.L[0],THUMB.fb.a,THUMB.fb.b);
  TH.root.position.set(p.cx,p.cy,p.cz);const ax=thumbAxes();TH.ax=ax;const X=ax.d0.clone();let tt=V(0,-0.4,-1).normalize();tt.addScaledVector(X,-tt.dot(X)).normalize();const Y=tt.clone().negate(),Z=new THREE.Vector3().crossVectors(X,Y);
  TH.mc.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,Y,Z).multiply(new THREE.Matrix4().makeRotationX(p.roll*D2R)));TH.mcpG.position.set(p.L,0,0);}
const TGT={index:3,middle:3,ring:5,little:8};let seed=99;const R=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
function inner(k){const lim=[[10,95],[0,80],[-20,50],[0,65]];let best=null;const ev=x=>{const r=pinchEval(k,...x);return r;};
  const starts=[[50,40,10,20],[70,60,20,30],[40,70,0,40],[85,75,30,30],[60,30,30,50]];for(let q=0;q<14;q++)starts.push(lim.map(([a,b])=>lerp(a,b,R())));
  starts.forEach(s=>{let b=ev(s);for(let it=0;it<5;it++){const st=8/(it+1);let imp=true,g=0;while(imp&&g++<12){imp=false;for(let d=0;d<4;d++)for(const sg of[-1,1]){const x=b.x.slice();x[d]=clamp(x[d]+sg*st,lim[d][0],lim[d][1]);const r=ev(x);if(r.c<b.c-1e-4){b=r;imp=true;}}}}if(!best||b.c<best.c)best=b;});
  return best;}
function score(p){applyP(p);hand.updateMatrixWorld(true);let w=0;const det={};for(const k of['index','middle','ring','little']){const b=inner(k);const pen=b.c-b.d-3*Math.max(0,b.dot+0.5);det[k]=[+b.d.toFixed(2),+b.dot.toFixed(2),+pen.toFixed(2),b.x.map(v=>+v.toFixed(1))];w=Math.max(w,b.c/TGT[k]);}
  return {w,det};}
const B={cx:[24,42],cy:[-20,-4],cz:[12,28],aaz:[-60,60],ael:[-60,30],b:[-90,90],daz:[0,80],del:[-50,10],roll:[-180,180],L:[32,46],sc:[0.95,1.06]};
const cur={cx:THUMB.C[0],cy:THUMB.C[1],cz:THUMB.C[2],aaz:THUMB.aA.az,ael:THUMB.aA.el,b:THUMB.bAng,daz:THUMB.d0.az,del:THUMB.d0.el,roll:THUMB.roll,L:THUMB.Lmc,sc:THUMB.L[0]/31};
const save=Object.assign({},S);let best={p:cur,...score(cur)};out.start={w:best.w,det:best.det};
const N=160;
for(let i=0;i<N;i++){const p={};for(const k in B)p[k]=lerp(B[k][0],B[k][1],R());const s=score(p);if(s.w<best.w)best={p,...s};}
for(let it=0;it<4;it++){const sc=0.25/(it+1);for(let j=0;j<N/2;j++){const p={};for(const k in B)p[k]=clamp(best.p[k]+(R()-0.5)*2*sc*(B[k][1]-B[k][0]),B[k][0],B[k][1]);const s=score(p);if(s.w<best.w)best={p,...s};}}
out.best={p:Object.fromEntries(Object.entries(best.p).map(([k,v])=>[k,+v.toFixed(1)])),w:best.w,det:best.det};out.ms=Math.round(performance.now()-T0);
applyP(cur);Object.assign(S,save);
const pre=document.createElement('pre');pre.textContent='VERIFY_BEGIN'+JSON.stringify(out)+'VERIFY_END';document.body.appendChild(pre);})();
