(function(){const o={errs:window.ERRS};try{
Object.assign(S,{elbow:135});update(true);deformSkin();scene.updateMatrixWorld(true);
const covs=['upper','sleeve','forearm'].map(n=>coverData(n));
['위팔 가로판','팔꿈치 클레비스-','팔꿈치 축 Ø8','팔꿈치 풀리','팔꿈치 허브(요크)'].forEach(nm=>{const it=COL.items.find(i=>i.name===nm);let w=-99,info=null;
 it.loc.forEach(l=>{const p=l.clone().applyMatrix4(it.m.matrixWorld);const ss=covs.map(C=>C?sdCover(C,p):99);const s=Math.min(...ss);if(s>w){w=s;const r=rotG.worldToLocal(p.clone());
   // nearest vertex in upper
   const C=covs[0];let best=1e9,bi=-1;for(let q=0;q<C.P.length/3;q++){const d=(C.P[q*3]-p.x)**2+(C.P[q*3+1]-p.y)**2+(C.P[q*3+2]-p.z)**2;if(d<best){best=d;bi=q;}}
   const nv=rotG.worldToLocal(V(C.P[bi*3],C.P[bi*3+1],C.P[bi*3+2]));const L=LBSN.upper;
   info={s:ss.map(v=>+v.toFixed(1)),pt:r.toArray().map(v=>+v.toFixed(1)),nearUpper:nv.toArray().map(v=>+v.toFixed(1)),dist:+Math.sqrt(best).toFixed(1),restLoc:[L.loc[bi*3],L.loc[bi*3+1],L.loc[bi*3+2]].map(v=>+v.toFixed(1))};}});
 o[nm]=info;});
}catch(e){o.err=e.message+' '+e.stack;}
const pre=document.createElement('pre');pre.textContent='VERIFY_BEGIN'+JSON.stringify(o)+'VERIFY_END';document.body.appendChild(pre);})();
