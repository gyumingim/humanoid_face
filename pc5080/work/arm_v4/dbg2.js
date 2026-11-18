(function(){const o={errs:window.ERRS};try{
const C=['forearm','palm','thumb'].concat(FINGERS.map(f=>'finger_'+f.key));
function worstPts(){const cv=C.map(coverData).filter(Boolean);const r={};CAB.forEach(c=>{if(c.pts.length<2)return;const P=densePts(c.pts,1.5);let w=-99,wp=null;P.forEach(p=>{let s=99;for(const q of cv)s=Math.min(s,sdCover(q,p));if(s>w){w=s;wp=p;}});if(w>-1.5){const l=fore.worldToLocal(wp.clone()),h=hand.worldToLocal(wp.clone());r[c.name]=[+w.toFixed(1),'f',+l.x.toFixed(0),+l.y.toFixed(1),+l.z.toFixed(1),'h',+h.x.toFixed(0),+h.y.toFixed(1),+h.z.toFixed(1)];}});return r;}
o.rest=worstPts();
Object.assign(S,{wflex:70,wdev:-20});update(true);deformSkin();o.f70=worstPts();
Object.assign(S,{wflex:-55,wdev:30});update(true);deformSkin();o.fm55=worstPts();
// thumb drum centres in hand frame
const ax=TH.ax;o.drA=hand.worldToLocal(TH.root.localToWorld(ax.A.clone().multiplyScalar(-10))).toArray().map(v=>+v.toFixed(1));o.drB=hand.worldToLocal(TH.stB.localToWorld(ax.B.clone().multiplyScalar(10))).toArray().map(v=>+v.toFixed(1));o.C=THUMB.C;o.A=ax.A.toArray().map(v=>+v.toFixed(2));o.B=ax.B.toArray().map(v=>+v.toFixed(2));
}catch(e){o.err=e.message+' '+e.stack;}
const pre=document.createElement('pre');pre.textContent='VERIFY_BEGIN'+JSON.stringify(o)+'VERIFY_END';document.body.appendChild(pre);})();
