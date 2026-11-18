(function(){const o={errs:window.ERRS};try{
const C=['forearm','palm','thumb'].concat(FINGERS.map(f=>'finger_'+f.key));
function worstPts(){const cv=C.map(coverData).filter(Boolean);const r={};CAB.forEach(c=>{if(c.pts.length<2)return;const P=densePts(c.pts,1.5);let w=-99,wp=null;P.forEach(p=>{let s=sdFore(p);for(const q of cv)s=Math.min(s,sdCover(q,p));if(s>w){w=s;wp=p;}});if(w>-c.r-1){const h=hand.worldToLocal(wp.clone());r[c.name]=[+w.toFixed(1),+h.x.toFixed(0),+h.y.toFixed(1),+h.z.toFixed(1)];}});return r;}
const pose=p=>{Object.assign(S,p);update(true);deformSkin();};
o.rest=worstPts();pose({wflex:70,wdev:-20});o.a=worstPts();pose({wflex:-55,wdev:30});o.b=worstPts();pose({wflex:-55,wdev:-20});o.c=worstPts();pose({wflex:5,wdev:3});
const D=CAB.filter(c=>c.pts.length>1).map(c=>({c,P:densePts(c.pts,1.5)}));o.clr=cableClear(D);
// pairwise list
const L=[];for(let i=0;i<D.length;i++)for(let j=i+1;j<D.length;j++){if(D[i].c.ent===D[j].c.ent)continue;const r=cableClear([D[i],D[j]]);if(r.min<1)L.push([r.n,+r.min.toFixed(2)]);}o.pairs=L;
}catch(e){o.err=e.message+' '+e.stack;}
const pre=document.createElement('pre');pre.textContent='VERIFY_BEGIN'+JSON.stringify(o)+'VERIFY_END';document.body.appendChild(pre);})();
