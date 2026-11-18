(function(){const o={errs:window.ERRS};try{const save=Object.assign({},S);
const ev=(name,fn)=>{Object.assign(S,save);fn();update(true);updateCables(false);deformSkin();scene.updateMatrixWorld(true);const r=rigidPairs(10),c=containCheck(),cb=cableCheck(),ss=skinSkin();
 o[name]={rig:r.count,rl:r.list.slice(0,5).map(p=>p.n+' '+p.d.toFixed(2)),con:c.fails,out:c.outside,cl:Object.entries(c.failN).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([n,s])=>n+' '+s.toFixed(1)),outN:Object.entries(c.outN).slice(0,6).map(([n,s])=>n+' '+s.toFixed(1)),cab:[cb.hit,cb.hitN.slice(0,4),cb.out,Object.keys(cb.outN).slice(0,4),+cb.clear.toFixed(2),cb.clearN],ss:Object.fromEntries(Object.entries(ss).map(([k,v])=>[k,+v.toFixed(1)]))};};
ev('rest',()=>applyHandRaw('rest'));
Object.keys(HAND_PRE).forEach(k=>{if(k!=='rest')ev(k,()=>applyHandRaw(k));});
ev('elb135',()=>{applyHandRaw('rest');S.elbow=135;});ev('elb135p80',()=>{applyHandRaw('rest');S.elbow=135;S.pron=80;});ev('elb135m80',()=>{applyHandRaw('rest');S.elbow=135;S.pron=-80;});
ev('w70',()=>{applyHandRaw('rest');S.wflex=70;});ev('wm55',()=>{applyHandRaw('rest');S.wflex=-55;});ev('wd30',()=>{applyHandRaw('rest');S.wdev=30;S.wflex=70;});ev('wdm20',()=>{applyHandRaw('rest');S.wdev=-20;S.wflex=-55;});
o.pinch={};['pinch','t_middle','t_ring','t_little'].forEach(k=>{const b=PINCH[k];o.pinch[k]=b?[+b.d.toFixed(2),+b.dot.toFixed(2),b.x.map(v=>+v.toFixed(1))]:null;});
Object.assign(S,save);update();
}catch(e){o.err=e.message+' '+e.stack;}
const pre=document.createElement('pre');pre.textContent='VERIFY_BEGIN'+JSON.stringify(o)+'VERIFY_END';document.body.appendChild(pre);})();
