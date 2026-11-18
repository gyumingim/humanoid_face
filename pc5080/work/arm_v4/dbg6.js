(function(){const o={errs:window.ERRS};try{const save=Object.assign({},S);
const pairsB=()=>{const it=COL.items;it.forEach(x=>{x.m.updateMatrixWorld();x.wb=x.bb.clone().applyMatrix4(x.m.matrixWorld);x.inv=null;});const out=[];
 for(let i=0;i<it.length;i++)for(let j=i+1;j<it.length;j++){const a=it[i],b=it[j];const same=a.body===b.body;if(a.role==='pin'||b.role==='pin'){const p=a.role==='pin'?a:b,q=p===a?b:a;if(same||adjacent(p,q)||p.linkOf===q.m||q.role==='pin'&&same)continue;}else if(same&&a.role!=='part'&&b.role!=='part')continue;if(!a.wb.intersectsBox(b.wb))continue;
 let dep=0;const test=(x,y)=>{if(!y.inv)y.inv=new THREE.Matrix4().copy(y.m.matrixWorld).invert();for(const l of x.loc){_v.copy(l).applyMatrix4(x.m.matrixWorld);if(!y.wb.containsPoint(_v))continue;_v.applyMatrix4(y.inv);const d=primInside(y.pr,_v);if(d>dep)dep=d;}};test(a,b);test(b,a);if(dep>TOL)out.push(a.name+'['+a.body+']↔'+b.name+'['+b.body+'] '+dep.toFixed(2));}return out;};
const P=(k,ex)=>{Object.assign(S,save);applyHandRaw(k);Object.assign(S,ex||{});update(true);scene.updateMatrixWorld(true);return pairsB();};
o.cup=P('cup');o.fist=P('fist');o.point=P('point');
}catch(e){o.err=e.message+' '+e.stack;}
const pre=document.createElement('pre');pre.textContent='VERIFY_BEGIN'+JSON.stringify(o)+'VERIFY_END';document.body.appendChild(pre);})();
