(function(){const o={};const T0=performance.now();
try{
 o.self=window.SELFTEST;
 // 1 registration
 o.col={items:COL.items.length,flex:COL.flex,shell:COL.shell,none:COL.none,total:COL.total,mech:mechMeshes.length,skin:skinMeshes.length,sheath:sheathMeshes.length};
 const known=new Set([...mechMeshes,...skinMeshes,...sheathMeshes]);const other=[];let allMesh=0;scene.traverse(x=>{if(x.isMesh){allMesh++;if(!known.has(x))other.push((x.name||'?')+':'+x.geometry.type+':'+(x.visible?1:0));}});o.allMesh=allMesh;o.other=other.slice(0,40);o.otherN=other.length;
 const roles={};COL.items.forEach(i=>roles[i.role]=(roles[i.role]||0)+1);o.roles=roles;
 // prim vs geometry bbox
 const mism=[];COL.items.forEach(it=>{const pr=it.pr,bb=it.bb;let e;if(pr.t==='box')e=[pr.hx,pr.hy,pr.hz];else if(pr.t==='cyl'||pr.t==='ring'){const r=pr.t==='ring'?pr.ro:Math.max(pr.r,pr.r2),h=pr.h/2,ax=pr.ax||(pr.t==='ring'?'z':'y');e=ax==='x'?[h,r,r]:ax==='z'?[r,r,h]:[r,h,r];}else if(pr.t==='cap'){return;}
   const g=[(bb.max.x-bb.min.x)/2,(bb.max.y-bb.min.y)/2,(bb.max.z-bb.min.z)/2];const d=Math.max(Math.abs(g[0]-e[0]),Math.abs(g[1]-e[1]),Math.abs(g[2]-e[2]));const c=Math.max(Math.abs(bb.max.x+bb.min.x),Math.abs(bb.max.y+bb.min.y),Math.abs(bb.max.z+bb.min.z))/2;if(d>0.6||c>0.6)mism.push(it.name+' d'+d.toFixed(1)+' c'+c.toFixed(1));});o.primMismatch=mism;
 // pose helper
 const save=Object.assign({},S);const pose=p=>{Object.assign(S,save,p);setJoints();scene.updateMatrixWorld(true);};
 o.restPose=save;
 // 3 tip force (own)
 const tipF={};FINGERS.forEach(f=>{const F=FG[f.key];const pt=d=>{setFinger(F,d*D2R);F.root.updateMatrixWorld(true);return F.dip.localToWorld(V(f.L[2]*0.72,-f.rS[2]*0.85,0));};
   const T=(f.key==='ring'||f.key==='little')?0.5*6.86/0.006*0.7/2:0.5*6.86/0.010*0.7;const row={T:+T.toFixed(0)};[0,30,60,90].forEach(d=>{const J=pt(d-0.5).distanceTo(pt(d+0.5))/(1*D2R);row['J'+d]=+J.toFixed(1);row['F'+d]=+(T*8/J).toFixed(1);row['F35_'+d]=+(T*8/J*3.43/6.86).toFixed(1);row['Fc'+d]=+(T*8/J*0.6).toFixed(1);});
   setFinger(F,0);F.root.updateMatrixWorld(true);row.tipLen=+F.dip.localToWorld(V(f.L[2],0,0)).distanceTo(F.root.localToWorld(V(0,0,0))).toFixed(1);tipF[f.key]=row;});
 o.tipF=tipF;o.tipPage=TIPR.map(r=>[r.n,+r.T.toFixed(0),+r.f0.toFixed(1),+r.f30.toFixed(1),+r.f60.toFixed(1),+(r.f90||0).toFixed(1),+r.c0.toFixed(1),+r.J0.toFixed(1)]);pose({});
 // 4 pinch
 const pin={};['index','middle','ring','little'].forEach(k=>{const sv=Object.assign({},S);const b=solvePinch(k);pinchEval(k,...b.x);pin[k]={d:+b.d.toFixed(2),dot:+b.dot.toFixed(2),c:+b.c.toFixed(2),x:b.x,pen:+thumbPen().toFixed(2)};Object.assign(S,sv);});pose({});o.pinch=pin;
 // 5 sheath
 const shr={};SHE.forEach(s=>shr[s.name]={L0:+s.L0.toFixed(1),dL:0,minR:1e9,Dmin:1e9,Dmax:0,hmax:0,minRrest:0});
 pose({wflex:0,wdev:0,tA:0,tB:0,tflex:0});SHE.forEach(s=>{solveSheath(s);shr[s.name].minRrest=+s.minR.toFixed(1);});
 let ssMin=1e9,ssPose=null,ssPair='',winOut=0,winWorst=0;const P=[];for(let fl=-55;fl<=70;fl+=12.5)for(let dv=-20;dv<=30;dv+=10)P.push({wflex:fl,wdev:dv,tA:15,tB:5,tflex:10});for(const a of[0,40,80])for(const b of[-20,15,50])P.push({wflex:0,wdev:0,tA:a,tB:b,tflex:30});
 const ssAt={};
 P.forEach(p=>{pose(p);SHE.forEach(s=>{solveSheath(s);const r=shr[s.name];const [A,B]=endWorld(s);const D=A.p.distanceTo(B.p);r.dL=Math.max(r.dL,Math.abs(s.len-s.L0));r.minR=Math.min(r.minR,s.minR);r.Dmin=Math.min(r.Dmin,D);r.Dmax=Math.max(r.Dmax,D);r.hmax=Math.max(r.hmax,s.h/D);});
   let m=1e9,mp='';for(let i=0;i<SHE.length;i++)for(let j=i+1;j<SHE.length;j++){const a=SHE[i].nodes,b=SHE[j].nodes;for(let u=0;u<a.length;u++)for(let v=0;v<b.length;v++){const d=a[u].distanceTo(b[v]);if(d<m){m=d;mp=SHE[i].name+'~'+SHE[j].name;}}}
   ssAt[p.wflex+'/'+p.wdev+'/'+p.tA+'/'+p.tB]=+m.toFixed(2);if(m<ssMin){ssMin=m;ssPose=p;ssPair=mp;}
   SHE.forEach(s=>s.nodes.forEach(n=>{const l=wristDevG.worldToLocal(n.clone());if(Math.abs(l.x)<4){const ex=Math.max(Math.abs(l.y)+2-FRAME.iy,Math.abs(l.z)+2-FRAME.iz);if(ex>0){winOut++;winWorst=Math.max(winWorst,ex);}}}));});
 Object.values(shr).forEach(r=>{r.dL=+r.dL.toFixed(3);r.minR=+r.minR.toFixed(1);r.Dmin=+r.Dmin.toFixed(1);r.Dmax=+r.Dmax.toFixed(1);r.hmax=+r.hmax.toFixed(2);});
 o.sheath=shr;o.sheathSS={min:+ssMin.toFixed(2),pose:ssPose,pair:ssPair,at:ssAt};o.sheathWin={out:winOut,worst:+winWorst.toFixed(1)};pose({});SHE.forEach(s=>solveSheath(s));
 o.cabr=CABR.map(r=>[r.n,+r.dL.toFixed(2),+r.minR.toFixed(1),+r.play.toFixed(1),+r.playGeo.toFixed(1),+r.sf.toFixed(1),+r.T.toFixed(0)]);
 // 6 gravity compensation
 const gcGrid=(el,load)=>{let mx=0,worst=0,wp=null,sum=0,n=0;for(let f=-30;f<=160;f+=10)for(let a=0;a<=150;a+=15){Object.assign(S,ZERO,{sflex:f,sabd:a,elbow:el});setJoints();scene.updateMatrixWorld(true);const g0=jointLoads(false,load),g1=jointLoads(true,load);mx=Math.max(mx,g0[0].t,g0[1].t);const w=Math.max(g1[0].t,g1[1].t);sum+=w;n++;if(w>worst){worst=w;wp=[f,a,+g0[0].t.toFixed(2),+g0[1].t.toFixed(2),+g1[0].t.toFixed(2),+g1[1].t.toFixed(2)];}}return {max:+mx.toFixed(2),worstNm:+worst.toFixed(2),resid:+(worst/mx).toFixed(3),mean:+(sum/n).toFixed(2),wp};};
 o.gc={c:GC.c,frac:GC.frac,builder:{e0:gcGrid(0,false),e90:gcGrid(90,false),e0load:gcGrid(0,true)},page:GCR};
 const orig=gcTorque;const c0=Math.abs(GC.c);const variants={};
 [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([s1,s2])=>{gcTorque=function(){const xa=V(1,0,0).transformDirection(flexG.matrixWorld);const f=S.sflex*D2R,a=S.sabd*D2R;return V(0,0,s1*c0*Math.sin(f)*Math.cos(a)).addScaledVector(xa,s2*c0*Math.cos(f)*Math.sin(a));};variants[s1+','+s2]={e0:gcGrid(0,false),e90:gcGrid(90,false),e0load:gcGrid(0,true)};});
 [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([s1,s2])=>{gcTorque=function(){const xa=V(1,0,0).transformDirection(flexG.matrixWorld);const f=S.sflex*D2R,a=S.sabd*D2R;return V(0,0,s1*c0*Math.sin(f)).addScaledVector(xa,s2*c0*Math.sin(a));};variants['B'+s1+','+s2]={e0:gcGrid(0,false)};});
 gcTorque=orig;o.gc.variants=variants;pose({});
 // 7 reach
 let best=1e9,bp=null;for(let f=-30;f<=160;f+=10)for(let a=0;a<=150;a+=15)for(const r of[-70,-35,0,35,70])for(const e of[100,120,135]){Object.assign(S,save,{sflex:f,sabd:a,srot:r,elbow:e,pron:0,wflex:0,wdev:0});setJoints();scene.updateMatrixWorld(true);const d=hand.localToWorld(V(45,-2,4)).length();if(d<best){best=d;bp={sflex:f,sabd:a,srot:r,elbow:e,pron:0,wflex:0,wdev:0};}}
 pose(bp);deformSkin();const rr=rigidPairs(5);const ssk=skinSkin();o.reach={d:+best.toFixed(1),pose:bp,rigid:rr.count,rl:rr.list.map(p=>p.n+' '+p.d.toFixed(1)),skin:ssk};
 pose(ARM_PRE.face[1]);deformSkin();{const rr2=rigidPairs(5);const p=hand.localToWorld(V(45,-2,4));o.face={palm:[+p.x.toFixed(0),+p.y.toFixed(0),+p.z.toFixed(0)],d:+p.length().toFixed(0),rigid:rr2.count,skin:skinSkin()};}
 // 8 containment
 const cc=(p)=>{pose(p);deformSkin();const c=containCheck();const byBody={};COL.items.forEach(it=>{if(c.failN[it.name]!==undefined){byBody[it.body]=(byBody[it.body]||0)+1;}});return {fails:c.fails,tot:c.tot,byBody,worst:Object.entries(c.failN).sort((a,b)=>b[1]-a[1]).slice(0,45).map(([n,s])=>n+' '+s.toFixed(1)),out:Object.values(c.failN).filter(v=>v>0).length};};
 o.conRest=cc({});o.conZero=cc(ZERO);o.conElb135=cc({elbow:135});o.elbComp135=ELB.comp;o.conFist=cc(Object.assign({},HAND_PRE.fist[1]));o.conWr70=cc({wflex:70});
 pose({});deformSkin();
 o.ssRest=skinSkin();pose({elbow:135});deformSkin();o.ss135=skinSkin();pose({});deformSkin();
 o.bom=BOMR.g;o.bomItems=BOMR.items.filter(i=>i.m>0.015).map(i=>i.grp+'|'+i.n+'|'+i.m.toFixed(3));o.wr=WRR;o.wl=WL;o.shape={maxC:SHR.maxC,maxAt:SHR.maxAt,wristC:SHR.wristC,mono:SHR.mono,step:SHR.step,pr:SHR.pr.filter((p,i)=>i%10===0).map(p=>[p.d,+p.c.toFixed(0),+(2*p.a).toFixed(0),+(2*p.b).toFixed(0)])};o.str=STR.map(r=>[r[0],r[1],+r[2].toFixed(1),r[4]]);
 o.servoBoxes=COL.items.filter(i=>/^서보 [^풀축]|회전 서보|차동/.test(i.name)&&i.body==='아래팔').map(i=>{const p=i.m.position;const e=faEnv(p.x);return i.name+' x'+p.x+' y'+p.y+' z'+p.z+' h['+[i.pr.hx,i.pr.hy,i.pr.hz].join(',')+'] env a'+e.a.toFixed(1)+' b'+e.b.toFixed(1);});
}catch(e){o.err=e.message+' '+e.stack;}
o.ms=performance.now()-T0;
const pre=document.createElement('pre');pre.textContent='REVIEW_BEGIN'+JSON.stringify(o)+'REVIEW_END';document.body.appendChild(pre);})();
