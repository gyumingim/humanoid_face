(function(){
const o={};const T0=performance.now();
try{window.__save=Object.assign({},S);const KEYS=['index','middle','ring','little'];const PRE={index:'pinch',middle:'t_middle',ring:'t_ring',little:'t_little'};
 o.pad={};KEYS.forEach(k=>{o.pad[k]=[4242,777,31337].map(sd=>{Object.assign(S,window.__save,HAND_PRE[PRE[k]][1]);KEYS.forEach(q=>setFinger(FG[q],S[q]*D2R));const b=solvePinch(k,sd);return [+b.d.toFixed(2),+b.dot.toFixed(2),+thumbPen().toFixed(2),b.x.map(v=>+v.toFixed(1))];});});
 const clr=()=>{const C=capsAll();FINGERS.forEach(f=>{const F=FG[f.key];C.push({f:f.key,i:-1,p:F.root.localToWorld(V(-20,0,0)),q:F.root.localToWorld(V(0,0,0)),r:plateHy(f.rS[0]*1.05)});});let m=99;C.forEach(a=>{if(a.f!=='thumb')return;C.forEach(b=>{if(b.f==='thumb')return;m=Math.min(m,segSegDist(a.p,a.q,b.p,b.q)-a.r-b.r);});if(a.i>0)m=Math.min(m,-capPalm(a));});return m;};
 const lim=Object.fromEntries(SL.map(([k,,a,b])=>[k,[a,b]]));const HK=['index','middle','ring','little','tA','tB','tflex'];const R=rnd(2468);const smp=[];
 for(let i=0;i<1500;i++){const p={};HK.forEach(k=>p[k]=lerp(lim[k][0],lim[k][1],R()));Object.assign(S,window.__save,p);setJoints();scene.updateMatrixWorld(true);const r=rigidPairs(3);smp.push([clr(),r.count>0,r.list.map(q=>q.n).join('|')]);}
 const col=smp.filter(s=>s[1]);o.n=smp.length;o.bad=col.length;o.thr=Math.max(...col.map(s=>s[0]));o.colTop=col.sort((a,b)=>b[0]-a[0]).slice(0,4).map(s=>[+s[0].toFixed(2),s[2].slice(0,80)]);
 const qs=[-6,-4,-3,-2,-1,0,1];o.allow=qs.map(t=>{const A=smp.filter(s=>s[0]>=t);return [t,A.length,A.filter(s=>s[1]).length];});
 o.preset={};Object.keys(HAND_PRE).forEach(k=>{Object.assign(S,window.__save);applyHandRaw(k);setJoints();scene.updateMatrixWorld(true);const r=rigidPairs(3);o.preset[k]=[+clr().toFixed(2),r.count,r.list.map(q=>q.n+' '+q.d.toFixed(2)).slice(0,2)];});
 Object.assign(S,window.__save);setJoints();scene.updateMatrixWorld(true);
}catch(e){o.err=e.message+' '+e.stack;}
o.ms=Math.round(performance.now()-T0);o.errs=window.ERRS;
const pre=document.createElement('pre');pre.textContent='VERIFY_BEGIN'+JSON.stringify(o)+'VERIFY_END';document.body.appendChild(pre);
})();
