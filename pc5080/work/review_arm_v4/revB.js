(function(){const o={};const T0=performance.now();
try{const save=Object.assign({},S);const lim=Object.fromEntries(SL.map(([k,,a,b])=>[k,[a,b]]));const pose=p=>{Object.assign(S,save,p);setJoints();scene.updateMatrixWorld(true);};
 o.self=window.SELFTEST;
 o.col={items:COL.items.length,flex:COL.flex,shell:COL.shell,none:COL.none,total:COL.total,mech:mechMeshes.length,skin:skinMeshes.length,cab:CAB.length};
 const known=new Set([...mechMeshes,...skinMeshes,...CAB.map(c=>c.m)]);const other=[];let allMesh=0;scene.traverse(x=>{if(x.isMesh){allMesh++;if(!known.has(x))other.push((x.name||'?')+':'+x.geometry.type+':'+(x.visible?1:0));}});o.allMesh=allMesh;o.other=other.slice(0,40);o.otherN=other.length;
 const roles={};COL.items.forEach(i=>roles[i.role]=(roles[i.role]||0)+1);o.roles=roles;const bodies={};COL.items.forEach(i=>bodies[i.body]=(bodies[i.body]||0)+1);o.bodies=bodies;
 // prim vs geometry bbox
 const mism=[];COL.items.forEach(it=>{const pr=it.pr,bb=it.bb;let e;if(pr.t==='box')e=[pr.hx,pr.hy,pr.hz];else if(pr.t==='cyl'||pr.t==='ring'){const r=pr.t==='ring'?pr.ro:Math.max(pr.r,pr.r2),h=pr.h/2,ax=pr.ax||(pr.t==='ring'?'z':'y');e=ax==='x'?[h,r,r]:ax==='z'?[r,r,h]:[r,h,r];}else return;
   const g=[(bb.max.x-bb.min.x)/2,(bb.max.y-bb.min.y)/2,(bb.max.z-bb.min.z)/2];const d=Math.max(Math.abs(g[0]-e[0]),Math.abs(g[1]-e[1]),Math.abs(g[2]-e[2]));const c=Math.max(Math.abs(bb.max.x+bb.min.x),Math.abs(bb.max.y+bb.min.y),Math.abs(bb.max.z+bb.min.z))/2;if(d>0.6||c>0.6)mism.push(it.name+' d'+d.toFixed(1)+' c'+c.toFixed(1));});o.primMismatch=mism;
 const ARMK=['wflex','wdev','pron','elbow','sflex','sabd','srot'],HANDK=['index','middle','ring','little','tA','tB','tflex'];
 const run=(keys,N,seed,extra)=>{const R=rnd(seed);let bad=0;const pairs={};let maxd=0;const ex=[];for(let i=0;i<N;i++){const p=Object.assign({},extra||{});keys.forEach(k=>p[k]=lerp(lim[k][0],lim[k][1],R()));pose(p);const r=rigidPairs(8);if(r.count){bad++;if(ex.length<2)ex.push(p);}r.list.forEach(q=>{pairs[q.n]=(pairs[q.n]||0)+1;maxd=Math.max(maxd,q.d);});}
   return {bad,N,maxd:+maxd.toFixed(1),pairs:Object.entries(pairs).sort((a,b)=>b[1]-a[1]).slice(0,12),ex};};
 // presets
 o.pre={};Object.keys(HAND_PRE).forEach(k=>{Object.assign(S,save);applyHandRaw(k);setJoints();scene.updateMatrixWorld(true);const r=rigidPairs(5);o.pre[k]=[r.count,r.list.slice(0,3).map(p=>p.n+' '+p.d.toFixed(2)),{index:S.index,middle:S.middle,ring:S.ring,little:S.little,tA:S.tA,tB:S.tB,tflex:S.tflex}];});
 o.armPre={};Object.keys(ARM_PRE).forEach(k=>{Object.assign(S,save);applyArmRaw(k);setJoints();scene.updateMatrixWorld(true);const r=rigidPairs(5);o.armPre[k]=[r.count,r.list.slice(0,3).map(p=>p.n+' '+p.d.toFixed(2))];});
 Object.assign(S,save);
 o.armOnly=run(ARMK,1000,777);
 o.handOnly=run(HANDK,600,4242);
 o.all=run(ARMK.concat(HANDK),400,99);
 {const R=rnd(31);let bad=0;const N=300;const pairs={};for(let i=0;i<N;i++){const c=R()*95;const p={index:c,middle:c,ring:c,little:c,tA:lerp(0,80,R()),tB:lerp(-20,50,R()),tflex:lerp(0,65,R())};pose(p);const r=rigidPairs(5);if(r.count)bad++;r.list.forEach(q=>pairs[q.n]=(pairs[q.n]||0)+1);}o.grasp={bad,N,pairs:Object.entries(pairs).sort((a,b)=>b[1]-a[1]).slice(0,8)};}
 o.fingersOnly=run(['index','middle','ring','little'],300,5,{tA:0,tB:0,tflex:0});
 {let bad=0;const pairs={};for(const k of['index','middle','ring','little'])for(let d=0;d<=95;d+=5){pose({index:0,middle:0,ring:0,little:0,tA:0,tB:0,tflex:0,[k]:d});const r=rigidPairs(5);if(r.count)bad++;r.list.forEach(q=>pairs[k+':'+q.n]=(pairs[k+':'+q.n]||0)+1);}o.singleFinger={bad,N:80,pairs:Object.entries(pairs).slice(0,10)};}
 {let bad=0;const pairs={};for(let d=0;d<=95;d+=5){pose({index:d,middle:d,ring:d,little:d,tA:0,tB:0,tflex:0});const r=rigidPairs(5);if(r.count)bad++;r.list.forEach(q=>pairs[d+':'+q.n+' '+q.d.toFixed(1)]=1);}o.equalCurl={bad,N:20,pairs:Object.keys(pairs).slice(0,14)};}
 // neighbour fingers differing by <=30 deg (natural use): failure rate
 {const R=rnd(808);let bad=0;const N=300;const pairs={};for(let i=0;i<N;i++){const c=R()*95;const j=()=>clamp(c+(R()-0.5)*40,0,95);const p={index:j(),middle:j(),ring:j(),little:j(),tA:0,tB:0,tflex:0};pose(p);const r=rigidPairs(5);if(r.count)bad++;r.list.forEach(q=>pairs[q.n]=(pairs[q.n]||0)+1);}o.nearCurl={bad,N,pairs:Object.entries(pairs).sort((a,b)=>b[1]-a[1]).slice(0,6)};}
 // independent method: mesh vertices vs primitives
 const vcache=new Map();const verts=it=>{let v=vcache.get(it);if(!v){const pa=it.m.geometry.attributes.position;v=[];const st=Math.max(1,Math.floor(pa.count/150));for(let i=0;i<pa.count;i+=st)v.push(new THREE.Vector3().fromBufferAttribute(pa,i));vcache.set(it,v);}return v;};
 const rp2=()=>{const it=COL.items;it.forEach(x=>{x.m.updateMatrixWorld();x.wb=x.bb.clone().applyMatrix4(x.m.matrixWorld);x.inv=null;});let count=0;const out=[];const _w=new THREE.Vector3();
   for(let i=0;i<it.length;i++){const a=it[i];for(let j=i+1;j<it.length;j++){const b=it[j];if(a.body===b.body)continue;if(a.role==='pin'||b.role==='pin'){const p=a.role==='pin'?a:b,q=p===a?b:a;if(adjacent(p,q)||p.linkOf===q.m)continue;}
     if(!a.wb.intersectsBox(b.wb))continue;let dep=0;const test=(x,y)=>{if(!y.inv)y.inv=new THREE.Matrix4().copy(y.m.matrixWorld).invert();for(const l of verts(x)){_w.copy(l).applyMatrix4(x.m.matrixWorld);if(!y.wb.containsPoint(_w))continue;_w.applyMatrix4(y.inv);const d=primInside(y.pr,_w);if(d>dep)dep=d;}};test(a,b);test(b,a);if(dep>0.3){count++;out.push(a.name+'↔'+b.name+' '+dep.toFixed(1));}}}return {count,out};};
 {const R=rnd(1234);let bad=0,bad1=0,dis=0;const pairs={};for(let i=0;i<200;i++){const p={};ARMK.forEach(k=>p[k]=lerp(lim[k][0],lim[k][1],R()));pose(p);const r=rp2();const r1=rigidPairs(5);if(r.count)bad++;if(r1.count)bad1++;if(!!r.count!==!!r1.count)dis++;r.out.forEach(q=>{const n=q.replace(/ [\d.]+$/,'');pairs[n]=(pairs[n]||0)+1;});}o.indepArm={bad,bad1,dis,N:200,pairs:Object.entries(pairs).sort((a,b)=>b[1]-a[1]).slice(0,12)};}
 {o.indepPre={};Object.keys(HAND_PRE).forEach(k=>{Object.assign(S,save);applyHandRaw(k);setJoints();scene.updateMatrixWorld(true);const r=rp2();o.indepPre[k]=[r.count,r.out.slice(0,3)];});Object.assign(S,save);}
 // same-body pairs that the page skips: struct-struct overlaps inside one body at rest (information only)
 {pose(ZERO);const it=COL.items;it.forEach(x=>{x.m.updateMatrixWorld();x.wb=x.bb.clone().applyMatrix4(x.m.matrixWorld);x.inv=null;});let skipped=0,tot=0;const ov=[];const _w=new THREE.Vector3();
  for(let i=0;i<it.length;i++)for(let j=i+1;j<it.length;j++){tot++;const a=it[i],b=it[j];const same=a.body===b.body;let sk=false;if(a.role==='pin'||b.role==='pin'){const p=a.role==='pin'?a:b,q=p===a?b:a;if(same||adjacent(p,q)||p.linkOf===q.m)sk=true;}else if(same&&a.role!=='part'&&b.role!=='part')sk=true;if(!sk)continue;skipped++;
    if(!same||a.role==='pin'||b.role==='pin')continue;if(!a.wb.intersectsBox(b.wb))continue;let dep=0;const test=(x,y)=>{if(!y.inv)y.inv=new THREE.Matrix4().copy(y.m.matrixWorld).invert();for(const l of x.loc){_w.copy(l).applyMatrix4(x.m.matrixWorld);if(!y.wb.containsPoint(_w))continue;_w.applyMatrix4(y.inv);const d=primInside(y.pr,_w);if(d>dep)dep=d;}};test(a,b);test(b,a);if(dep>1.0)ov.push(a.body+': '+a.name+'↔'+b.name+' '+dep.toFixed(1));}
  o.pairStats={tot,skipped,sameBodyStructOverlaps:ov.length,list:ov.slice(0,40)};}
 // skin-skin random
 {const R=rnd(2024);let fail=0;const mx={th:0,ff:0,fp:0,to:0,el:0,elc:0};const N=60;for(let i=0;i<N;i++){const p={};SL.forEach(([k])=>p[k]=lerp(lim[k][0],lim[k][1],R()));pose(p);deformSkin();const s=skinSkin();mx.th=Math.max(mx.th,s.thumbFinger);mx.ff=Math.max(mx.ff,s.fingerFinger);mx.fp=Math.max(mx.fp,s.fingerPalm);mx.to=Math.max(mx.to,s.torso);mx.el=Math.max(mx.el,s.elbow);mx.elc=Math.max(mx.elc,s.elbowComp);if(s.thumbFinger>3||s.fingerFinger>3||s.fingerPalm>8||s.torso>3||s.elbow>8)fail++;}o.skinRand={fail,N,mx};}
 pose(Object.assign({},HAND_PRE.fist[1]));deformSkin();o.ssFist=skinSkin();
 pose(ARM_PRE.down[1]);deformSkin();o.ssDown=skinSkin();
 // reach: palm centre to shoulder
 {let best=1e9,bp=null;for(let f=-30;f<=160;f+=10)for(let a=0;a<=150;a+=15)for(const r of[-70,-35,0,35,70])for(const e of[100,120,135]){Object.assign(S,save,{sflex:f,sabd:a,srot:r,elbow:e,pron:0,wflex:0,wdev:0});setJoints();scene.updateMatrixWorld(true);const d=hand.localToWorld(V(45,-2,4)).length();if(d<best){best=d;bp={sflex:f,sabd:a,srot:r,elbow:e};}}pose(bp);const rr=rigidPairs(5);o.reach={d:+best.toFixed(1),pose:bp,rigid:rr.count};}
 pose({});deformSkin();
}catch(e){o.err=e.message+' '+e.stack;}
o.ms=performance.now()-T0;
const pre=document.createElement('pre');pre.textContent='REVIEW_BEGIN'+JSON.stringify(o)+'REVIEW_END';document.body.appendChild(pre);})();
