(function(){
// thumb CMC re-search for pad contact (index/middle ≤3, ring ≤5, little ≤8 mm, facing ≤ −0.5), capsule model (same as page pinchEval)
const o={};const T0=performance.now();
try{window.__save=Object.assign({},S);
 const KEYS=['index','middle','ring','little'],TGT={index:3,middle:3,ring:5,little:8};
 const OTH={index:{middle:12,ring:15,little:18},middle:{index:5,ring:15,little:18},ring:{index:5,middle:8,little:25},little:{index:5,middle:8,ring:15}};
 const setOthers=k=>{Object.assign(S,OTH[k]);KEYS.forEach(q=>{if(q!==k)setFinger(FG[q],S[q]*D2R);});};
 function setP(p){Object.assign(THUMB,{C:p.C.slice(),Lmc:p.Lmc,aA:{az:p.aAz,el:p.aEl},bAng:p.bAng,d0:{az:p.dAz,el:p.dEl},roll:p.roll});
   TH.root.position.set(...THUMB.C);const ax=thumbAxes();TH.ax=ax;const X=ax.d0.clone();let tt=V(0,-0.4,-1).normalize();tt.addScaledVector(X,-tt.dot(X)).normalize();
   const Y=tt.clone().negate(),Z=new THREE.Vector3().crossVectors(X,Y);TH.mc.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,Y,Z).multiply(new THREE.Matrix4().makeRotationX(THUMB.roll*D2R)));
   TH.mcpG.position.set(THUMB.Lmc,0,0);TH.ip.position.set(THUMB.L[0],0,0);TH.c=fbInit(THUMB.L[0],THUMB.fb.a,THUMB.fb.b);}
 function setPF(p){setP(p);TH.build();placeCmcBracket();buildCollision();}
 const lim7=Object.fromEntries(SL.map(([k,,a,b])=>[k,[a,b]]));const RP=rnd(555);const HK=['index','middle','ring','little','tA','tB','tflex'];const POS=Array.from({length:40},()=>Object.fromEntries(HK.map(k=>[k,lerp(lim7[k][0],lim7[k][1],RP())])));
 POS.push(Object.assign({},HAND_PRE.fist[1]),Object.assign({},HAND_PRE.cup[1]),Object.assign({},HAND_PRE.rest[1]));
 function colN(){let n=0;POS.forEach((p,i)=>{Object.assign(S,window.__save,p);setJoints();scene.updateMatrixWorld(true);if(rigidPairs(1).count)n+=i>=40?5:1;});return n;}
 const cur=()=>({C:THUMB.C.slice(),Lmc:THUMB.Lmc,aAz:THUMB.aA.az,aEl:THUMB.aA.el,bAng:THUMB.bAng,dAz:THUMB.d0.az,dEl:THUMB.d0.el,roll:THUMB.roll});
 const lim=[[10,95],[0,80],[-20,50],[0,65]];
 function solveK(k,starts,its){let best=null;starts.forEach(s0=>{let b=pinchEval(k,...s0);for(let it=0;it<its;it++){const st=8/(it+1);let imp=true,g=0;while(imp&&g++<10){imp=false;for(let d=0;d<4;d++)for(const sg of[-1,1]){const x=b.x.slice();x[d]=clamp(x[d]+sg*st,lim[d][0],lim[d][1]);const r=pinchEval(k,...x);if(r.c<b.c-1e-4){b=r;imp=true;}}}}if(!best||b.c<best.c)best=b;});return best;}
 let seed=99;const R=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 const ST=[[50,40,10,20],[70,60,20,30],[40,70,0,40],[85,75,30,30],[60,30,30,50],[30,48,-7,0],[40,57,18,1],[33,54,-13,0]];
 function score(p,starts,its){setPF(p);const cn=colN();let sc=0.15*cn;const det={};KEYS.forEach(k=>{setOthers(k);const b=solveK(k,starts,its);det[k]=[+b.d.toFixed(2),+b.dot.toFixed(2)];sc+=Math.max(0,b.d-TGT[k])*(k==='index'||k==='middle'?2:1)+3*Math.max(0,b.dot+0.5)+(b.c-b.d-3*Math.max(0,b.dot+0.5));});det.col=cn;return {sc,det};}
 const p0=cur();const PB={C:[40.9,-9.5,21.2],Lmc:41.2,aAz:-10.1,aEl:-3.4,bAng:63.2,dAz:17.3,dEl:-23.6,roll:104.5};let best={p:p0,...score(p0,ST,5)};o.start={sc:+best.sc.toFixed(2),det:best.det};{const r=score(PB,ST,5);o.pb={sc:+r.sc.toFixed(2),det:r.det};if(r.sc<best.sc)best={p:PB,...r};}
 const sig={C:4,Lmc:3,ang:8};const budget=+(new URLSearchParams(location.hash.slice(1)).get('tb')||150)*1000;let n=0;
 while(performance.now()-T0<budget){n++;const f=n<60?1:0.5;const q=JSON.parse(JSON.stringify(best.p));q.C=q.C.map(v=>v+(R()-0.5)*2*sig.C*f);q.Lmc=clamp(q.Lmc+(R()-0.5)*2*sig.Lmc*f,34,46);
   ['aAz','aEl','bAng','dAz','dEl','roll'].forEach(k=>{if(R()<0.6)q[k]+=(R()-0.5)*2*sig.ang*f;});const r=score(q,ST,5);if(r.sc<best.sc)best={p:q,...r};}
 o.n=n;o.best={sc:+best.sc.toFixed(2),det:best.det,p:best.p};
 // stability: 3 different start sets with the full page solver settings
 setPF(best.p);const mk=()=>Array.from({length:16},()=>lim.map(([a,b])=>lerp(a,b,R())));const sets=[ST.concat(mk().slice(0,8)),mk(),mk()];
 o.stab=sets.map(s=>Object.fromEntries(KEYS.map(k=>{setOthers(k);const b=solveK(k,s,7);return [k,[+b.d.toFixed(2),+b.dot.toFixed(2),b.x.map(v=>+v.toFixed(1))]];})));
 setPF(p0);
}catch(e){o.err=e.message+' '+e.stack;}
o.ms=Math.round(performance.now()-T0);o.errs=window.ERRS;
const pre=document.createElement('pre');pre.textContent='VERIFY_BEGIN'+JSON.stringify(o)+'VERIFY_END';document.body.appendChild(pre);
})();
