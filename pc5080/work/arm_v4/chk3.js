(function(){const o={};try{
o.col={items:COL.items.length,flex:COL.flex,shell:COL.shell,none:COL.none,total:COL.total};
const save=Object.assign({},S);
const pose=p=>{Object.assign(S,p);update(true);deformSkin();scene.updateMatrixWorld(true);};
// fist preset rigid
applyHandRaw('fist');pose({});let r=rigidPairs(60);o.fist={n:r.count,list:r.list.slice(0,8).map(p=>p.n+' '+p.d.toFixed(2))};
// all hand presets
o.pre={};Object.keys(HAND_PRE).forEach(k=>{Object.assign(S,save);applyHandRaw(k);pose({});o.pre[k]=rigidPairs(5).count;});
// elbow 135 containment
Object.assign(S,save);applyHandRaw('rest');pose({elbow:135});updateCables(false);deformSkin();let c=containCheck();o.elb135={fails:c.fails,top:Object.entries(c.failN).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([n,s])=>n+' '+s.toFixed(1))};
// pads
o.pads={};['pinch','t_middle','t_ring','t_little'].forEach(k=>{Object.assign(S,save);applyHandRaw(k);const b=PINCH[k];o.pads[k]=[b.d.toFixed(2),b.dot.toFixed(2)];});
// sheath-sheath min centre distance at rest + 4 wrist poses
let mn=1e9,mnN='';[{},{wflex:70},{wflex:-55},{wdev:30},{wdev:-20}].forEach(p=>{Object.assign(S,save,{wflex:0,wdev:0},p);applyHandRaw('rest');pose(p);SHE.forEach(o=>solveSheath(o));
 for(let i=0;i<SHE.length;i++)for(let j=i+1;j<SHE.length;j++){const A=SHE[i].nodes,B=SHE[j].nodes;for(let a=2;a<A.length-3;a++)for(let b=2;b<B.length-3;b++){const d=segSegDist(A[a],A[a+1],B[b],B[b+1]);if(d<mn){mn=d;mnN=SHE[i].name+'/'+SHE[j].name;}}}});o.sheathMin=[mn.toFixed(2),mnN];
// gravity: correct ideal formula c*sin f*cos a , c*cos f*sin a
const res={};[0,90].forEach(el=>{let mx=0,wr=0,wi=0;for(let f=-30;f<=160;f+=10)for(let a=0;a<=150;a+=15){Object.assign(S,ZERO,{sflex:f,sabd:a,elbow:el});setJoints();scene.updateMatrixWorld(true);const g=jointLoads(false,false);mx=Math.max(mx,g[0].t,g[1].t);}
 Object.assign(S,ZERO,{sflex:90});setJoints();scene.updateMatrixWorld(true);const c0=jointLoads(false,false)[0].t;
 for(let f=-30;f<=160;f+=10)for(let a=0;a<=150;a+=15){Object.assign(S,ZERO,{sflex:f,sabd:a,elbow:el});setJoints();scene.updateMatrixWorld(true);
  // signed gravity torques
  const bodies=bodiesNow();const sg=[flexG,abdG].map((J,i)=>{const pv=J.getWorldPosition(V(0,0,0));const ax=(i?V(1,0,0):V(0,0,1)).applyQuaternion(J.getWorldQuaternion(new THREE.Quaternion()));let t=new THREE.Vector3();bodies.forEach(b=>{const rr=b.g.localToWorld(b.p.clone()).sub(pv).multiplyScalar(0.001);t.add(new THREE.Vector3().crossVectors(rr,V(0,-b.m*G,0)));});return t.dot(ax);});
  const F=f*D2R,A=a*D2R;const id=[c0*Math.sin(F)*Math.cos(A),c0*Math.cos(F)*Math.sin(A)];
  // choose sign that cancels
  const r0=Math.min(Math.abs(sg[0]-id[0]),Math.abs(sg[0]+id[0])),r1=Math.min(Math.abs(sg[1]-id[1]),Math.abs(sg[1]+id[1]));wi=Math.max(wi,r0/mx,r1/mx);}
 res['e'+el]={max:mx.toFixed(2),idealResid:(100*wi).toFixed(0)+'%'};});o.gcIdeal=res;
o.gcPage=GCR;
o.tip35=TIPR.map(r=>[r.n,(r.f0*3.43/6.86).toFixed(1)]);
Object.assign(S,save);update();
}catch(e){o.err=e.message+' '+e.stack;}
const pre=document.createElement('pre');pre.textContent='VERIFY_BEGIN'+JSON.stringify(o)+'VERIFY_END';document.body.appendChild(pre);})();
