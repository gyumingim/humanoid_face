(function(){const o={errs:window.ERRS};try{const save=Object.assign({},S);
const score=()=>{update(true);scene.updateMatrixWorld(true);const r=rigidPairs(3);return r.count*100+thumbPen()*5;};
['fist','point'].forEach(k=>{let best=null;for(let a=0;a<=80;a+=8)for(let b=-20;b<=50;b+=7)for(let t=0;t<=65;t+=8){Object.assign(S,save);applyHandRaw(k);Object.assign(S,{tA:a,tB:b,tflex:t});const c=score();if(!best||c<best.c)best={c,x:[a,b,t]};}
  // refine
  for(let st of[4,2,1]){let imp=true;while(imp){imp=false;for(let d=0;d<3;d++)for(const sg of[-1,1]){const x=best.x.slice();x[d]+=sg*st;Object.assign(S,save);applyHandRaw(k);Object.assign(S,{tA:x[0],tB:x[1],tflex:x[2]});const c=score();if(c<best.c-1e-6){best={c,x};imp=true;}}}}
  Object.assign(S,save);applyHandRaw(k);Object.assign(S,{tA:best.x[0],tB:best.x[1],tflex:best.x[2]});update(true);const r=rigidPairs(5);o[k]={x:best.x,c:best.c,rig:r.count,l:r.list.map(p=>p.n+' '+p.d.toFixed(2)),pen:thumbPen()};});
// cup: finger angle search
{let best=null;for(let i=36;i<=52;i+=4)for(let m=40;m<=56;m+=4)for(let r=44;r<=60;r+=4)for(let l=48;l<=66;l+=6){Object.assign(S,save);applyHandRaw('cup');Object.assign(S,{index:i,middle:m,ring:r,little:l});update(true);const rr=rigidPairs(3);const c=rr.count*100+Math.abs(i-42)+Math.abs(m-46)+Math.abs(r-50)+Math.abs(l-55);if(!best||c<best.c)best={c,x:[i,m,r,l],rig:rr.count,l:rr.list.map(p=>p.n)};}o.cup=best;}
Object.assign(S,save);update();
}catch(e){o.err=e.message+' '+e.stack;}
const pre=document.createElement('pre');pre.textContent='VERIFY_BEGIN'+JSON.stringify(o)+'VERIFY_END';document.body.appendChild(pre);})();
