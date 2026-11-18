// my own re-measurement of the v2 critique findings (read-only on the design)
(function(){
const OUT={};const r2=v=>+(+v).toFixed(2);
const base={index:0,middle:0,ring:0,little:0,tflex:0,topp:0,wflex:0,wdev:0,pron:0,sflex:15,sabd:0,srot:0,elbow:85};
const set=o=>{Object.assign(S,base,o||{});setJoints();scene.updateMatrixWorld(true);updateCables();deformSkin();};
const sect=(n,f)=>{try{OUT[n]=f();}catch(e){OUT[n]='ERR '+e.message+' '+(e.stack||'').split('\n')[1];}};
// mesh-vertex vs box-geometry penetration (exact box from geometry.parameters)
const boxDepth=(bm,w)=>{const p=bm.geometry.parameters;const l=bm.worldToLocal(w.clone());const d=[p.width/2-Math.abs(l.x),p.height/2-Math.abs(l.y),p.depth/2-Math.abs(l.z)];return Math.min(...d);};
const verts=m=>{const a=m.geometry.attributes.position;const P=[];for(let i=0;i<a.count;i++)P.push(m.localToWorld(V(a.getX(i),a.getY(i),a.getZ(i))));return P;};
const findMesh=(parent,pred)=>{let r=null;parent.traverse(o=>{if(!r&&o.isMesh&&pred(o))r=o;});return r;};
// 1. tip force with coupling (my own: central difference 0.2°, tip = distal end + pad)
sect('tipForce',()=>{set();const o={};FINGERS.forEach(f=>{const F=FG[f.key];const a=ACT.find(c=>c.key===f.key);const {tau}=tipForce(a);
  const tip=th=>{setFinger(F,th*D2R);F.root.updateMatrixWorld(true);return F.dip.localToWorld(V(f.L[2],0,0));};
  const row={};[1,30,60,90].forEach(d=>{const p=tip(d-0.1),q=tip(d+0.1);const J=p.distanceTo(q)/(0.2*D2R);row['N@'+d]=r2(tau/(J/1000));});
  row.page=r2(tau/((f.L[0]+f.L[1]+f.L[2]+f.rS[2]*0.5)/1000));setFinger(F,0);o[f.key]=row;});return o;});
// 2. ring gear (elbowG) mesh vertices vs forearm boxes; outer race vs upper-arm plates over elbow angle
sect('ringGear',()=>{const res={};const rg=ringGear;
  const boxes=[...WSERVO.wflex.b?[WSERVO.wflex.b,WSERVO.wdev.b]:[],pronServo];
  [-80,0,80].forEach(pr=>{set({pron:pr});const P=verts(rg);boxes.forEach(b=>{let m=0;P.forEach(w=>{m=Math.max(m,boxDepth(b,w));});if(m>0)res[b.uuid.slice(0,4)+' pron'+pr]=r2(m);});
    // spine cylinder
    let ms=0;P.forEach(w=>{const l=spine.worldToLocal(w.clone());const rr=Math.hypot(l.x,l.z);if(Math.abs(l.y)<spine.userData.cylL/2)ms=Math.max(ms,5-rr);});if(ms>0)res['spine pron'+pr]=r2(ms);});
  return res;});
sect('outerRace',()=>{const race=findMesh(fore,o=>o.geometry.type==='ExtrudeGeometry'&&Math.abs(o.position.x+250)<1);const plates=[];rotG.children.forEach(c=>{if(c.isMesh&&c.geometry.type==='BoxGeometry'&&c.geometry.parameters.width===210)plates.push(c);});
  const res={};for(let el=0;el<=100;el+=10){set({elbow:el});const P=verts(race);let m=0,n=0;plates.forEach(b=>P.forEach(w=>{const d=boxDepth(b,w);if(d>0){n++;m=Math.max(m,d);}}));res['el'+el]=n?n+'v '+r2(m)+'mm':0;}return res;});
// 3. regCyl half extents vs geometry bbox
sect('cylAxis',()=>{set();const o=[];OBB.forEach(b=>{if(!b.cyl)return;b.m.geometry.computeBoundingBox();const s=b.m.geometry.boundingBox.getSize(V(0,0,0)).multiplyScalar(0.5);if(Math.abs(s.x-b.half.x)>0.5||Math.abs(s.y-b.half.y)>0.5||Math.abs(s.z-b.half.z)>0.5)o.push(b.name+' reg('+[b.half.x,b.half.y,b.half.z].map(r2)+') geo('+[s.x,s.y,s.z].map(r2)+')');});return o;});
// 4. registration coverage
sect('coverage',()=>{const reg=new Set(OBB.map(o=>o.m));return {mech:mechMeshes.length,registered:mechMeshes.filter(m=>reg.has(m)).length};});
// 5. elbow skin-skin: forearm skin verts vs upper-arm skin mesh (nearest vertex + normal, my own method)
const sdMesh=(m,w)=>{const a=m.geometry.attributes.position.array,n=m.geometry.attributes.normal.array;let best=1e9,bi=0;for(let k=0;k<a.length;k+=3){const d=(a[k]-w.x)**2+(a[k+1]-w.y)**2+(a[k+2]-w.z)**2;if(d<best){best=d;bi=k;}}return (w.x-a[bi])*n[bi]+(w.y-a[bi+1])*n[bi+1]+(w.z-a[bi+2])*n[bi+2];};
sect('elbowSkin',()=>{const res={};const fa=LBS[0].m,ua=LBS[1].m;[85,100,110,120,130].forEach(el=>{set({elbow:el});const a=fa.geometry.attributes.position.array;let mx=0;
  for(let k=0;k<a.length;k+=3*3){const lx=LBS[0].loc[k];if(lx<-245||lx>-110)continue;const w=V(a[k],a[k+1],a[k+2]);const s=sdMesh(ua,w);if(s<0)mx=Math.max(mx,-s);}res['el'+el]=r2(mx);});return res;});
// 6. torso: real skin depth into the drawn torso ellipsoid
sect('torso',()=>{const res={};[['down',ARM_PRE.down[1]],['default',{}]].forEach(([n,p])=>{set(p);let mx=0;[0,1].forEach(i=>{const a=LBS[i].m.geometry.attributes.position.array;for(let k=0;k<a.length;k+=6){const l=torso.worldToLocal(V(a[k],a[k+1],a[k+2])).sub(torsoShell.position);const q=Math.sqrt(sq(l.x/torsoShell.scale.x)+sq(l.y/torsoShell.scale.y)+sq(l.z/torsoShell.scale.z));if(q<1)mx=Math.max(mx,(1-q)*Math.min(torsoShell.scale.x,torsoShell.scale.z));}});const c=runChecks();res[n]={realDepth:r2(mx),pageC8:c.torso};});return res;});
// 7. drawn sheath: length and min bend radius (3-point circle on 2 mm resample)
const shStat=P=>{const c=new THREE.CatmullRomCurve3(P,false,'centripetal');const L=c.getLength();const n=Math.max(10,Math.round(L/2));const pts=c.getSpacedPoints(n);let minR=1e9;
  for(let i=1;i<pts.length-1;i++){const a=pts[i-1],b=pts[i],cc=pts[i+1];const ab=a.distanceTo(b),bc=b.distanceTo(cc),ca=cc.distanceTo(a);const s=(ab+bc+ca)/2;const A=Math.sqrt(Math.max(s*(s-ab)*(s-bc)*(s-ca),0));if(A>1e-6)minR=Math.min(minR,ab*bc*ca/(4*A));}return {L,minR};};
sect('sheath',()=>{const res={};const poses=[[0,0],[70,0],[-55,0],[0,30],[0,-20],[70,30],[-55,-20]];const ref={};
  poses.forEach(([fl,dv],i)=>{set({wflex:fl,wdev:dv});SH.forEach(o=>{const k=o.name;const st=shStat(o.world);if(!i){ref[k]=st.L;res[k]={dLmax:0,minR:r2(st.minR)};}else{const r=res[k];const d=st.L-ref[k];if(Math.abs(d)>Math.abs(r.dLmax))r.dLmax=r2(d);r.minR=Math.min(r.minR,r2(st.minR));}});});
  let dl=0,mr=1e9;Object.values(res).forEach(r=>{dl=Math.max(dl,Math.abs(r.dLmax));mr=Math.min(mr,r.minR);});return {maxAbsdL:r2(dl),minR:r2(mr),detail:res};});
// 8. thumb pads (page solver)
sect('pads',()=>{const o={};['pinch','t_middle','t_ring','t_little'].forEach(k=>{set();applyHandRaw(k);o[k]=PINCH_CACHE[k].map(r2);});return o;});
// 9. random poses, page checks (my seed)
sect('random',()=>{let seed=4242;const rnd=()=>{seed=(seed*1103515245+12345)>>>0;return seed/4294967296;};const lim=Object.fromEntries(SL.map(([k,,a,b])=>[k,[a,b]]));
  const run=(keys,N)=>{let bad=0;for(let i=0;i<N;i++){const p={};keys.forEach(k=>p[k]=lerp(lim[k][0],lim[k][1],rnd()));set(p);const c=runChecks();if(c.rigid.length+c.ring+c.caps.length+c.pins+c.outside+c.shOut+c.cHit+c.elbowSkin+c.torso+c.fbFail)bad++;}return bad+'/'+N;};
  return {arm:run(['sflex','sabd','srot','elbow','pron','wflex','wdev'],150),hand:run(['index','middle','ring','little','tflex','topp'],150)};});
// 10. elbow100+pron40 page rigid
sect('elbowPron',()=>{set({elbow:100,pron:40});return runChecks().rigid;});
// 11. reach: palm center to shoulder at elbow 100 (max flex) with best shoulder
sect('reach',()=>{let best=1e9;for(const el of[100]){for(let sf=0;sf<=160;sf+=10)for(let sr=-70;sr<=60;sr+=10){set({elbow:el,sflex:sf,srot:sr});const d=hand.localToWorld(V(50,-15,0)).length();best=Math.min(best,d);}}return r2(best);});
// 12. spring geometry: pulley vs shoulder axis
sect('spring',()=>{set({sflex:90,elbow:0});const W=worstLoads();const a=jointLoads(true,true),b=jointLoads(false,true),c=jointLoads(true,false);return {worst_sflex:r2(W.sflex[0]+W.sflex[1]*ALPHA),horiz1kg_spring:r2(a[0].t),horiz1kg_nospring:r2(b[0].t),horiz0_spring:r2(c[0].t)};});
set();
const pre=document.createElement('pre');pre.textContent='VERIFY_BEGIN'+JSON.stringify(OUT)+'VERIFY_END';document.body.appendChild(pre);
})();
