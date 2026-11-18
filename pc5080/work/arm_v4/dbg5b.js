(function(){const o={errs:window.ERRS};try{const save=Object.assign({},S);
const LIM=[[0,80],[-20,50],[0,65]];let X0=null;const score=(x)=>{update(true);scene.updateMatrixWorld(true);const r=rigidPairs(3);return r.count*100+thumbPen()*5+0.3*(Math.abs(x[0]-X0[0])+Math.abs(x[1]-X0[1])+Math.abs(x[2]-X0[2]));};
['fist','point','cup'].forEach(k=>{let best=null;Object.assign(S,save);applyHandRaw(k);X0=[S.tA,S.tB,S.tflex];for(let a=0;a<=80;a+=8)for(let b=-20;b<=50;b+=7)for(let t=0;t<=65;t+=8){Object.assign(S,save);applyHandRaw(k);Object.assign(S,{tA:a,tB:b,tflex:t});const c=score([a,b,t]);if(!best||c<best.c)best={c,x:[a,b,t]};}
  // refine
  for(let st of[4,2,1]){let imp=true;while(imp){imp=false;for(let d=0;d<3;d++)for(const sg of[-1,1]){const x=best.x.slice();x[d]=clamp(x[d]+sg*st,LIM[d][0],LIM[d][1]);Object.assign(S,save);applyHandRaw(k);Object.assign(S,{tA:x[0],tB:x[1],tflex:x[2]});const c=score(x);if(c<best.c-1e-6){best={c,x};imp=true;}}}}
  Object.assign(S,save);applyHandRaw(k);Object.assign(S,{tA:best.x[0],tB:best.x[1],tflex:best.x[2]});update(true);const r=rigidPairs(5);o[k]={x0:X0,x:best.x,c:best.c,rig:r.count,l:r.list.map(p=>p.n+' '+p.d.toFixed(2)),pen:thumbPen()};});
Object.assign(S,save);update();
}catch(e){o.err=e.message+' '+e.stack;}
const pre=document.createElement('pre');pre.textContent='VERIFY_BEGIN'+JSON.stringify(o)+'VERIFY_END';document.body.appendChild(pre);})();
