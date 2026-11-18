const o={};const T0=performance.now();
try{window.__save=Object.assign({},S);
 function scan(pairs,tag,filt){const D=CAB.filter(c=>c.pts.length>1&&(!filt||filt(c))).map(c=>({c,P:c.kind==='spring'?densePts(c.pts,1):densePts(c.pts,1.5)}));const all=CAB.filter(c=>c.pts.length>1).map(c=>({c,P:c.kind==='spring'?densePts(c.pts,1):densePts(c.pts,1.5)}));
   for(const A of D)for(const B of all){if(A.c===B.c||A.c.ent===B.c.ent)continue;let mn=99,at=null;
     for(let p=0;p<A.P.length-1;p++)for(let q=0;q<B.P.length-1;q++){const a=A.P[p],a2=A.P[p+1],b=B.P[q],b2=B.P[q+1];if(a.distanceTo(b)>8)continue;const d=segDist(a.x,a.y,a.z,a2.x,a2.y,a2.z,b.x,b.y,b.z,b2.x,b2.y,b2.z)-A.c.r-B.c.r;if(d<mn){mn=d;at=a;}}
     if(mn<0.5){const n=[A.c.name,B.c.name].sort().join(' / ');if(!pairs[n]||mn<pairs[n][0]){const h=hand.worldToLocal(at.clone());pairs[n]=[+mn.toFixed(2),tag,+h.x.toFixed(1),+h.y.toFixed(1),+h.z.toFixed(1)];}}}}
 // thumb return spring placement candidates
 const cand=[[4,-0.95],[4,1.5],[4,-3],[5.5,-0.95],[5.5,2],[5.5,-3],[3,2.5],[3,-3.5]];o.thsp=[];
 for(const [y,z] of cand){THSP.y=y;THSP.z=z;const pr={};for(const p of[{},{tA:0,tB:-20,tflex:0},{tA:80,tB:50,tflex:65},{tA:40,tB:15,tflex:30},{tA:80,tB:-20,tflex:65},{tA:0,tB:50,tflex:0}]){pose(p);scan(pr,JSON.stringify(p),c=>/엄지 MCP 복귀/.test(c.name));}
   const v=Object.values(pr).map(x=>x[0]);o.thsp.push([y,z,v.length?Math.min(...v):'≥0.5',Object.keys(pr).slice(0,3)]);}
 THSP.y=4;THSP.z=-0.95;
 // all pairs over wrist corners × thumb 3×3 + wrist 5x5 at rest hand
 const pairs={};const W=[[-55,-20],[-55,30],[70,-20],[70,30],[0,0],[-55,5],[70,5],[8,-20],[8,30]];
 for(const [f,d] of W)for(const a of[0,40,80])for(const b of[-20,15,50]){pose({wflex:f,wdev:d,tA:a,tB:b});scan(pairs,f+'/'+d+'/'+a+'/'+b);}
 o.pairs=pairs;o.n=W.length*9;
 pose({});
}catch(e){o.err=e.message+' '+e.stack;}
o.ms=Math.round(performance.now()-T0);o.errs=window.ERRS;
const pre=document.createElement('pre');pre.textContent='VERIFY_BEGIN'+JSON.stringify(o)+'VERIFY_END';document.body.appendChild(pre);
