(function(){const o={errs:window.ERRS};try{const save=Object.assign({},S);
const LIM=[[0,80],[-20,50],[0,65]];
const score=()=>{update(true);scene.updateMatrixWorld(true);const r=rigidPairs(3);const F=FG.index,G2=FG.middle;const tgt=F.pip.localToWorld(V(F.f.L[1]*0.5,F.f.rS[1]+9,0)).add(G2.pip.localToWorld(V(G2.f.L[1]*0.5,G2.f.rS[1]+9,0))).multiplyScalar(0.5);const tp=TH.ip.localToWorld(V(THUMB.L[1]*0.7,-THUMB.rS[2]*0.85,0));return {c:r.count*100+thumbPen()*2+tp.distanceTo(tgt),rig:r.count,d:tp.distanceTo(tgt),pen:thumbPen()};};
let best=null;for(let a=0;a<=80;a+=8)for(let b=-20;b<=50;b+=7)for(let t=0;t<=65;t+=8){Object.assign(S,save);applyHandRaw('fist');Object.assign(S,{tA:a,tB:b,tflex:t});const c=score();if(!best||c.c<best.c)best={...c,x:[a,b,t]};}
for(let st of[4,2,1]){let imp=true;while(imp){imp=false;for(let d=0;d<3;d++)for(const sg of[-1,1]){const x=best.x.slice();x[d]=clamp(x[d]+sg*st,LIM[d][0],LIM[d][1]);Object.assign(S,save);applyHandRaw('fist');Object.assign(S,{tA:x[0],tB:x[1],tflex:x[2]});const c=score();if(c.c<best.c-1e-6){best={...c,x};imp=true;}}}}
o.fist=best;Object.assign(S,save);update();
}catch(e){o.err=e.message+' '+e.stack;}
const pre=document.createElement('pre');pre.textContent='VERIFY_BEGIN'+JSON.stringify(o)+'VERIFY_END';document.body.appendChild(pre);})();
