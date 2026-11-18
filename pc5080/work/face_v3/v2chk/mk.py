import sys
src=open(r'C:\Users\a3162\Desktop\humanoid_face\reports\draft3d_v2.html',encoding='utf-8').read()
inj=r'''
// ===== REVIEW MEASURE =====
{const b64=f=>{const u=new Uint8Array(f.buffer,f.byteOffset,f.byteLength);let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s);};
const v3=v=>v?[v.x,v.y,v.z]:null;
const OUT={acts:[],presets:{}};
ACT.forEach(a=>{const o={id:a.id,n:a.n,grp:a.grp,pi:a.pi,horn:a.horn,deg:a.deg,need:a.need,can:a.can,canP:a.canP,canN:a.canN,axis:v3(a.axis),reqP:v3(a.reqP),reqN:v3(a.reqN),shaftW:v3(a.shaftW),u0:v3(a.u0),t0:v3(a.t0),Ein:v3(a.Ein),Eout:v3(a.Eout),A0:v3(a.A0),hole:v3(a.hole),L0:a.L0,sheathLen:a.sheathLen,jdir:a.jdir,onJaw:a.onJaw};
 if(a.path){o.path=a.path.map(v3);const c=new THREE.CatmullRomCurve3(a.path,false,'centripetal');o.curve=c.getSpacedPoints(80).map(v3);}
 o.tips=[-1,-0.5,0,0.5,1].map(f=>a.tipAt?v3(a.tipAt(f*a.deg*D2R)):null);
 OUT.acts.push(o);});
OUT.plates=PL.map(p=>({k:p.k,ncore:p.ncore,onjaw:p.onjaw,A0:v3(p.A0),rest:b64(p.rest),wv:b64(p.wv)}));
OUT.table=[...document.querySelectorAll('#tbl tr')].map(tr=>tr.innerText.replace(/\s+/g,' '));
const run=(name,fn)=>{fn();ACT.forEach(a=>a.v=a.t);apply();checkCollisions(phiNow);updStats();
 OUT.presets[name]={P:b64(P),phi:phiNow,rodErr,coll:collInfo,stats:$('stats').innerText.replace(/\n+/g,' | '),v:Object.fromEntries(ACT.map(a=>[a.id,[a.v,a.x]])),plates:PL.map(p=>b64(p.pos)),Tl:PL.map(p=>v3(p.Tlast))};};
['neutral','smile','frown','surprise','pucker'].forEach(k=>run(k,()=>setPreset(k,true)));
run('blink',()=>{setPreset('neutral',true);['lidU_L','lidU_R'].forEach(id=>{const a=actBy(id);a.t=intensityToV(a,1);});});
run('jawmax',()=>{setPreset('neutral',true);actBy('jaw').t=1;});
run('allpos',()=>{ACT.forEach(a=>a.t=1);});
run('allneg',()=>{ACT.forEach(a=>a.t=a.id==='jaw'?0:-1);});
OUT.irisInfo={L:{re:irisInfo.L.re,ax:v3(irisInfo.L.ax)},R:{re:irisInfo.R.re,ax:v3(irisInfo.R.ax)}};
OUT.holeCount=holeCount;
const pre=document.createElement('pre');pre.id='MEAS';pre.textContent='@@@'+JSON.stringify(OUT)+'@@@';document.body.appendChild(pre);
// restore per hash
applyHash();ACT.forEach(a=>a.v=a.t);apply();checkCollisions(phiNow);updStats();
}
'''
out=src.replace('<title>','<base href="http://127.0.0.1:8765/"><title>',1)
m=out.replace('window.__ready=true;',inj+'\nwindow.__ready=true;',1)
assert m!=out
open('meas.html','w',encoding='utf-8').write(m)
print('ok')
