// independent review measurements for hand3d v2 (runs after the page script; read-only on the design)
(function(){
const OUT={};const T0=performance.now();const r_last={};
const base={index:0,middle:0,ring:0,little:0,tflex:0,topp:0,wflex:0,wdev:0,pron:0,sflex:15,sabd:0,srot:0,elbow:85};
const set=(o)=>{Object.assign(S,base,o||{});setJoints();scene.updateMatrixWorld(true);updateCables();deformSkin();};
const r2=v=>+v.toFixed(2);
const sect=(name,fn)=>{try{OUT[name]=fn();}catch(e){OUT[name]='ERR '+e.message+' '+(e.stack||'').split('\n').slice(0,3).join(' | ');}};
const bad=c=>c.rigid.length+c.ring+c.caps.length+c.pins+c.outside+c.shOut+c.cHit+c.elbowSkin+c.torso+c.fbFail;

// ---------- A. baseline ----------
sect('A_default',()=>{set();const c=runChecks();return {rigid:c.rigid,ring:c.ring,caps:c.caps,pins:c.pins,pinWorst:r2(Math.sqrt(c.pinWorst)),outside:c.outside,shOut:c.shOut,cHit:c.cHit,elbowSkin:c.elbowSkin+'/'+c.elbowSkinTot,torso:c.torso,fbErr:c.fbErr,cpl:r2(c.cpl),tmin:r2(c.tmin)};});
sect('A_audit',()=>{runAudit();return {audit:lastAudit,pads:Object.fromEntries(Object.entries(PINCH_CACHE).map(([k,v])=>[k,v.map(r2)]))};});
sect('A_counts',()=>({OBB:OBB.length,mech:mechMeshes.length,names:OBB.map(o=>o.name+(o.cyl?'(cyl)':''))}));

// ---------- B. Bowden: page model vs drawn sheath ----------
sect('B_bowden',()=>{
  const stats=P=>{const c=new THREE.CatmullRomCurve3(P,false,'centripetal');const pts=c.getSpacedPoints(500);let L=0,turn=0;const seg=[],ang=[0];
    for(let i=1;i<pts.length;i++){const d=pts[i].distanceTo(pts[i-1]);L+=d;seg.push(d);}
    for(let i=1;i<pts.length-1;i++){const a=pts[i].clone().sub(pts[i-1]),b=pts[i+1].clone().sub(pts[i]);const t=a.angleTo(b);turn+=t;ang.push(t);}
    const ds=L/500,w=Math.max(2,Math.round(6/ds));let minR=1e9;for(let i=1;i+w<ang.length;i++){let s=0;for(let j=0;j<w;j++)s+=ang[i+j];if(s>1e-6)minR=Math.min(minR,w*ds/s);}
    return {L,turn,minR};};
  const poses=[[0,0],[70,0],[-55,0],[0,30],[0,-20],[70,30],[-55,-20],[70,-20],[-55,30]];
  const res={};let model={};
  ACT.forEach(c=>{let mx=0;for(let fl=-55;fl<=70;fl+=5)for(let dv=-20;dv<=30;dv+=5)mx=Math.max(mx,Math.abs(bowden(c,fl,dv).dlf));model[c.key]={dL:r2(mx),play:r2(2*mx/c.r*R2D)};});
  const ref={};
  poses.forEach(([fl,dv],pi)=>{set({wflex:fl,wdev:dv});SH.forEach(o=>{const k=o.key+(o.s<0?'_F':'_E');const st=stats(o.world);if(pi===0){ref[k]=st;res[k]={L0:r2(st.L),turn0:r2(st.turn),dLsheath:0,dTurnMax:0,minR:r2(st.minR),minRpose:'0,0'};}
    else{const r=res[k];const dl=st.L-ref[k].L;if(Math.abs(dl)>Math.abs(r.dLsheath)){r.dLsheath=r2(dl);r.dLpose=fl+','+dv;}const dt=st.turn-ref[k].turn;if(Math.abs(dt)>Math.abs(r.dTurnMax)){r.dTurnMax=r2(dt);}
      if(st.minR<r.minR){r.minR=r2(st.minR);r.minRpose=fl+','+dv;}}
    r_last[k]=r_last[k]||{};r_last[k][fl+','+dv]=st.turn;});});
  // differential (flexor vs extensor) turning change → drift in my geometric reading of the drawn path
  const drift={};ACT.forEach(c=>{let mx=0,at='';poses.forEach(([fl,dv])=>{const p=fl+','+dv;const dF=r_last[c.key+'_F'][p]-r_last[c.key+'_F']['0,0'],dE=r_last[c.key+'_E'][p]-r_last[c.key+'_E']['0,0'];
    const slack=BOWDEN.c*(dF+dE),diff=BOWDEN.c*(dF-dE);const v=Math.abs(slack)/c.r*R2D;if(v>mx){mx=v;at=p+' slack '+r2(slack)+' mm diff '+r2(diff)+' mm';}});drift[c.key]={playDeg:r2(mx),at};});
  return {model,drawn:res,drawnPlay:drift,wristAngleMaxDeg:r2(wristAngle(70,30)*R2D)};
});

// ---------- C. tip force with the coupled-linkage Jacobian ----------
sect('C_tipforce',()=>{
  set();const res={};
  FINGERS.forEach(f=>{const F=FG[f.key];const a=ACT.find(c=>c.key===f.key);const {T,tau}=tipForce(a);
    const tip=()=>{hand.updateMatrixWorld(true);return F.dip.localToWorld(V(f.L[2]+f.rS[2]*0.5,0,0));};
    const J=th=>{setFinger(F,(th-0.25)*D2R);const p=tip();const t2a=F.th[1];setFinger(F,(th+0.25)*D2R);const q=tip();return [p.distanceTo(q)/(0.5*D2R),(F.th[1]-t2a)/(0.5*D2R)];};
    const page=tau/((f.L[0]+f.L[1]+f.L[2]+f.rS[2]*0.5)/1000);
    const o={cableN:r2(T),tauMCP:r2(tau),pageN:r2(page)};[0.5,30,60,90].forEach(th=>{const [j,k]=J(th);o['J'+th]=r2(j);o['N'+th]=r2(tau/(j/1000));o['pipRatio'+th]=r2(k);});
    setFinger(F,0);res[f.key]=o;});
  {const {T,tau}=tipForce(ACT[4]);const tip=()=>{hand.updateMatrixWorld(true);return TH.ip.localToWorld(V(THUMB.L[1]+4,0,0));};
   const J=th=>{setThumb(th-0.25,0);const p=tip();setThumb(th+0.25,0);const q=tip();return p.distanceTo(q)/(0.5*D2R);};
   const o={tauMCP:r2(tau),pageN:r2(tau/((THUMB.L[0]+THUMB.L[1]+4)/1000))};[0.5,30,55].forEach(th=>{const j=J(th);o['J'+th]=r2(j);o['N'+th]=r2(tau/(j/1000));});setThumb(0,0);res.thumb=o;}
  return res;
});

// ---------- D. wrist ----------
sect('D_wrist',()=>{const W=wristArms();const wl=worstLoads();return {minFlex:W.minFlex,minDev:r2(W.minDev),devSlack:W.devSlack.map(r2),capFlex:wristCap(W.minFlex),capDev:wristCap(W.minDev),need2:r2(2*(wl.wflex[0]+wl.wflex[1]*ALPHA)),
  cableStallN:r2(SER0062.stall/(WR_DRUM.rs/1000)),servoDegFlex:r2(125*WR_DRUM.flex/WR_DRUM.rs),drumMeshR:flexDrum.geometry.parameters.radiusTop};});

// ---------- E1. unregistered rings (ring gear, bearing races) vs registered boxes ----------
sect('E1_rings',()=>{
  const ann=(frame,x0,x1,r0,r1)=>{const P=[];for(let i=0;i<=4;i++)for(let j=0;j<=4;j++)for(let a=0;a<90;a++){const x=lerp(x0,x1,i/4),r=lerp(r0,r1,j/4),t=a/90*2*Math.PI;P.push(V(x,r*Math.cos(t),r*Math.sin(t)));}return {frame,P};};
  const parts={'링기어(요크)':ann(elbowG,21.5,26.5,24,28),'크로스롤러 내륜(요크)':ann(elbowG,14,22,22,30),'크로스롤러 외륜(아래팔)':ann(fore,-254,-246,30,36)};
  const res={};
  [-80,0,80].forEach(pr=>{set({pron:pr});Object.entries(parts).forEach(([n,a])=>{const W=a.P.map(p=>a.frame.localToWorld(p.clone()));
    OBB.forEach(o=>{if(o.cyl&&!/척추/.test(o.name))return;const inSame=(a.frame===fore)===(!!fore.getObjectById(o.m.id));if(inSame&&a.frame===fore)return; // same rigid body
      if(a.frame===elbowG&&!fore.getObjectById(o.m.id))return;
      const b=obbOf(o);let n2=0,deep=0;W.forEach(w=>{if(pointInOBB(b,w,0.2)){n2++;const d=new THREE.Vector3().subVectors(w,b.c);let m=1e9;for(let i=0;i<3;i++)m=Math.min(m,b.e[i]-Math.abs(d.dot(b.u[i])));deep=Math.max(deep,m);}});
      if(n2){const k=n+'↔'+o.name;res[k]=res[k]||{};res[k]['pron'+pr]=n2+' pts, depth '+r2(deep)+' mm';}});});});
  return res;
});
// ---------- E2. checker self-test: wrong OBB axes for x/z cylinders, ALLOWED list ----------
sect('E2_obbAxis',()=>{set();const res=[];OBB.forEach(o=>{if(!o.cyl)return;o.m.geometry.computeBoundingBox();const s=o.m.geometry.boundingBox.getSize(new THREE.Vector3()).multiplyScalar(0.5);
    const mism=Math.abs(s.x-o.half.x)>0.5||Math.abs(s.y-o.half.y)>0.5||Math.abs(s.z-o.half.z)>0.5;if(mism)res.push(o.name+': 등록 반치수 ('+[o.half.x,o.half.y,o.half.z].map(r2)+') vs 실제 ('+[s.x,s.y,s.z].map(r2)+')');});
  const sv=ALLOWED.splice(0,ALLOWED.length);const c=runChecks();const withNoAllowed=c.rigid.slice();sv.forEach(a=>ALLOWED.push(a));
  // re-run rigid check with corrected half extents
  const saveH=OBB.map(o=>o.half.clone());OBB.forEach(o=>{if(!o.cyl)return;o.m.geometry.computeBoundingBox();const s=o.m.geometry.boundingBox.getSize(new THREE.Vector3()).multiplyScalar(0.5);o.half=s;});
  const fixed={};ALLOWED.splice(0,ALLOWED.length);
  [['default',{}],['pron80',{pron:80}],['elbow100',{elbow:100}],['down',{sflex:0,elbow:0}],['sabd150',{sabd:150}],['sflex160',{sflex:160,elbow:0}],['srot60',{srot:60,elbow:90}],['srot-70',{srot:-70,elbow:90}]].forEach(([n,p])=>{set(p);const cc=runChecks();fixed[n]={rigid:cc.rigid,outside:cc.outNames};});
  OBB.forEach((o,i)=>o.half=saveH[i]);sv.forEach(a=>ALLOWED.push(a));
  return {mismatch:res,rigidWithoutAllowed:withNoAllowed,withCorrectedBoxes:fixed};
});

// ---------- E3. real skin vs torso ----------
const torsoDepth=w=>{const l=torso.worldToLocal(w.clone()).sub(torsoShell.position);const sx=torsoShell.scale.x,sy=torsoShell.scale.y,sz=torsoShell.scale.z;const q=Math.sqrt(sq(l.x/sx)+sq(l.y/sy)+sq(l.z/sz));return q<1?(1-q)*Math.min(sx,sy,sz):0;};
const skinTorso=()=>{const o={};[['아래팔',0],['위팔',1],['손바닥',2],['검지',3],['중지',4],['약지',5],['소지',6],['엄지',7]].forEach(([n,i])=>{const a=LBS[i].m.geometry.attributes.position.array;let cnt=0,mx=0,tot=0;const v=new THREE.Vector3();
    for(let k=0;k<a.length;k+=9){tot++;v.set(a[k],a[k+1],a[k+2]);const d=torsoDepth(v);if(d>0){cnt++;mx=Math.max(mx,d);}}if(cnt)o[n]=r2(100*cnt/tot)+'% , 최대 '+r2(mx)+' mm';});return o;};
sect('E3_torso',()=>{const res={};
  const P={down:ARM_PRE.down[1],default:{},reach:ARM_PRE.reach[1],cuplift:ARM_PRE.cuplift[1],wave:ARM_PRE.wave[1],'srot60,elbow90':{srot:60,elbow:90},'srot60,elbow100,sflex0':{srot:60,elbow:100,sflex:0},'srot-70,elbow90':{srot:-70,elbow:90},'sflex-30':{sflex:-30,elbow:0},'sflex45,srot60,elbow100':{sflex:45,srot:60,elbow:100},'sabd0,sflex0,elbow100,srot30':{sflex:0,elbow:100,srot:30}};
  Object.entries(P).forEach(([n,p])=>{set(p);const c=runChecks();res[n]={pageTorso:c.torso,pageBad:bad(c),real:skinTorso()};});return res;});

// ---------- E4. elbow skin-skin ----------
sect('E4_elbow',()=>{const res={};const L=LBS[0];
  [0,85,100,110,120,130,140].forEach(el=>{set({elbow:el});const c=runChecks();const a=L.m.geometry.attributes.position.array;let tot=0,n0=0,n6=0,mx=0,totP=0,nP=0;const v=new THREE.Vector3();
    for(let k=0;k<L.loc.length;k+=3){const lx=L.loc[k];if(lx<-240||lx>-100)continue;tot++;v.set(a[k],a[k+1],a[k+2]);const l=rotG.worldToLocal(v);if(!insideEnv(UA_KEYS,UA_N,l,0))continue;n0++;if(insideEnv(UA_KEYS,UA_N,l,6))n6++;let d=0;while(d<40&&insideEnv(UA_KEYS,UA_N,l,d+1))d++;mx=Math.max(mx,d);}
    res['elbow'+el]={page:c.elbowSkin+'/'+c.elbowSkinTot,'안쪽(0mm)%':r2(100*n0/tot),'6mm넘게%':r2(100*n6/tot),'최대 깊이mm':mx};});return res;});

// ---------- E5/E6. hand skin: real palm mesh depth + full-radius capsules ----------
const palmDepth=l=>{if(l.x<14)return 0;const a=PALM_REST.p,n=PALM_REST.n;let best=1e9,bi=0;for(let i=0;i<a.length;i+=3){const d=(a[i]-l.x)**2+(a[i+1]-l.y)**2+(a[i+2]-l.z)**2;if(d<best){best=d;bi=i;}}
  const s=(l.x-a[bi])*n[bi]+(l.y-a[bi+1])*n[bi+1]+(l.z-a[bi+2])*n[bi+2];return s<0?-s:0;};
const handSkin=()=>{const o={};const v=new THREE.Vector3();
  FINGERS.forEach((f,i)=>{const L=LBS[3+i];const a=L.m.geometry.attributes.position.array;let mx=0,cnt=0,tot=0;for(let k=0;k<L.loc.length;k+=3*4){if(L.loc[k]<f.L[0]+3)continue;tot++;v.set(a[k],a[k+1],a[k+2]);const d=palmDepth(hand.worldToLocal(v));if(d>0.5){cnt++;mx=Math.max(mx,d);}}if(cnt)o[f.name+'↔손바닥 피부']=r2(mx)+' mm ('+cnt+'/'+tot+')';});
  {const L=LBS[7];const a=L.m.geometry.attributes.position.array;let mx=0,cnt=0,tot=0;for(let k=0;k<L.loc.length;k+=3*4){if(L.loc[k]<THUMB.Lmc-4)continue;tot++;v.set(a[k],a[k+1],a[k+2]);const d=palmDepth(hand.worldToLocal(v));if(d>0.5){cnt++;mx=Math.max(mx,d);}}if(cnt)o['엄지(MCP 이후)↔손바닥 피부']=r2(mx)+' mm ('+cnt+'/'+tot+')';}
  const C=capsules();let worst=0,wn='';const list=[];for(let i=0;i<C.length;i++)for(let j=i+1;j<C.length;j++){if(C[i].f===C[j].f)continue;const d=segSegDist(C[i].p,C[i].q,C[j].p,C[j].q);const ov=(C[i].r+C[j].r)/(CORE*0.95)-d;if(ov>1.5)list.push([ov,C[i].n+'↔'+C[j].n]);}
  list.sort((a,b)=>b[0]-a[0]);o['피부끼리 겹침(실제 반경)']=list.slice(0,5).map(([ov,n])=>n+' '+r2(ov)).join(' · ');
  // thumb metacarpal (not in page capsules) vs finger capsules
  {const p=TH.mc.localToWorld(V(THUMB.Lmc*0.5,0,0)),q=TH.mc.localToWorld(V(THUMB.Lmc,0,0));let m=0,mn='';C.forEach(c=>{if(c.f==='thumb')return;const d=segSegDist(p,q,c.p,c.q);const ov=THUMB.rS[0]*0.95+c.r/(CORE*0.95)-d;if(ov>m){m=ov;mn=c.n;}});if(m>1.5)o['엄지 중수(미검사)↔'+mn]=r2(m)+' mm';}
  return o;};
sect('E5_hand',()=>{const res={};
  const P={open:{}};Object.keys(HAND_PRE).forEach(k=>{if(!HAND_PRE[k][2])P[k]=HAND_PRE[k][1];});
  Object.assign(P,{all95:{index:95,middle:95,ring:95,little:95},'all95+thumb60/90':{index:95,middle:95,ring:95,little:95,tflex:60,topp:90},'topp90,tflex60':{topp:90,tflex:60},'topp90':{topp:90},'index95만':{index:95},'middle95만':{middle:95}});
  Object.entries(P).forEach(([n,p])=>{set(p);const c=runChecks();res[n]={pageCaps:c.caps,real:handSkin()};});
  ['pinch','t_middle','t_ring','t_little'].forEach(k=>{Object.assign(S,base);applyHandRaw(k);setJoints();scene.updateMatrixWorld(true);updateCables();deformSkin();const c=runChecks();res[k]={pose:[S[HAND_PRE[k][2]],S.tflex,S.topp],pageCaps:c.caps,real:handSkin()};});
  return res;});

// ---------- G. links / pins / pulleys vs deformed finger skin ----------
sect('G_links',()=>{const res={};
  [0,45,93].forEach(th=>{set({index:th,middle:th,ring:th,little:th});
    FINGERS.forEach((f,i)=>{const F=FG[f.key];const g=LBS[3+i].m.geometry;const a=g.attributes.position.array,n=g.attributes.normal.array;
      const sd=w=>{let best=1e9,bi=0;for(let k=0;k<a.length;k+=3){const d=(a[k]-w.x)**2+(a[k+1]-w.y)**2+(a[k+2]-w.z)**2;if(d<best){best=d;bi=k;}}return (w.x-a[bi])*n[bi]+(w.y-a[bi+1])*n[bi+1]+(w.z-a[bi+2])*n[bi+2];};
      const sgn=sd(F.mcp.localToWorld(V(f.L[0]*0.5,0,0)))<0?1:-1; // calibrate: axis point must be inside
      const o={};const test=(name,pts)=>{let m=-1e9;pts.forEach(p=>{m=Math.max(m,sgn*sd(p));});if(m>0.2)o[name]=r2(m);};
      [['링크1',F.bar1],['링크2',F.bar2]].forEach(([nm,b])=>{const P=[];for(let u=-0.5;u<=0.5;u+=0.1)for(const y of[-1.5,1.5])for(const z of[-0.75,0.75])P.push(b.localToWorld(V(u,y,z)));test(nm,P);});
      F.pins.forEach(([gr,p,z],j)=>{const P=[];for(let t=0;t<8;t++)for(const dz of[-2,2])P.push(gr.localToWorld(V(p[0]+Math.cos(t*Math.PI/4),p[1]+Math.sin(t*Math.PI/4),z+dz)));test('링크핀'+j,P);});
      [F.mcp,F.pip,F.dip].forEach((gr,j)=>{test('관절핀'+j,[gr.localToWorld(V(0,0,5.1)),gr.localToWorld(V(0,0,-5.1))]);});
      // MCP pulley rim: inside finger skin OR inside palm skin
      {let out=0,m=0;for(let t=0;t<24;t++)for(const z of[-4.9,-1.9]){const w=F.mcp.localToWorld(V(RF*Math.cos(t*Math.PI/12),RF*Math.sin(t*Math.PI/12),z));const d1=sgn*sd(w);const d2=palmDepth(hand.worldToLocal(w.clone()));if(d1>0&&d2<=0){out++;m=Math.max(m,d1);}}if(out)o['MCP 풀리 r8 림']=out+'/48 밖, 최대 '+r2(m)+' mm';}
      if(Object.keys(o).length)res[f.name+'@'+th]=o;});});
  return res;});

// ---------- E7. random sweeps inside the slider limits (page's own checks) ----------
sect('E7_random',()=>{let seed=12345;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  const lim=Object.fromEntries(SL.map(([k,,a,b])=>[k,[a,b]]));const pick=k=>Math.round(lerp(lim[k][0],lim[k][1],rnd()));
  const run=(keys,N)=>{let nbad=0;const cat={rigid:0,ring:0,caps:0,outside:0,shOut:0,cHit:0,elbowSkin:0,torso:0};const ex=[];const names={};let realTorso=0;
    for(let i=0;i<N;i++){const p={};keys.forEach(k=>p[k]=pick(k));set(p);const c=runChecks();const b=bad(c);
      if(keys.includes('sflex')){const rt=skinTorso();if(Object.keys(rt).length)realTorso++;}
      if(b){nbad++;if(c.rigid.length)cat.rigid++;if(c.ring)cat.ring++;if(c.caps.length)cat.caps++;if(c.outside)cat.outside++;if(c.shOut)cat.shOut++;if(c.cHit)cat.cHit++;if(c.elbowSkin)cat.elbowSkin++;if(c.torso)cat.torso++;
        [].concat(c.rigid,c.caps.map(s=>s.replace(/ [\d.]+$/,'')),c.outNames,c.cHitN).forEach(n=>names[n]=(names[n]||0)+1);if(ex.length<4)ex.push(JSON.stringify(p));}}
    return {N,badPoses:nbad,cat,top:Object.entries(names).sort((a,b)=>b[1]-a[1]).slice(0,8),examples:ex,realSkinInTorsoPoses:realTorso};};
  return {arm:run(['sflex','sabd','srot','elbow','pron','wflex','wdev'],150),hand:run(['index','middle','ring','little','tflex','topp'],200),wristHand:run(['wflex','wdev','pron','index','middle','ring','little','tflex','topp'],100)};});

// ---------- F. thumb: would a 3rd DOF (CMC flexion / abduction) close the pad gaps? ----------
sect('F_thumb',()=>{set();const res={};
  const mcCap=()=>({p:TH.mc.localToWorld(V(THUMB.Lmc*0.55,0,0)),q:TH.mc.localToWorld(V(THUMB.Lmc,0,0)),r:CORE*THUMB.rS[0]*0.95});
  const solve=(k,axis,range)=>{const F=FG[k];let best=[1e9];
    const ev=(fi,tf,to,cf)=>{setFinger(F,fi*D2R);setThumb(tf,to);TH.mc.rotation.set(0,0,0);if(axis==='z')TH.mc.rotation.z=-cf*D2R;else if(axis==='y')TH.mc.rotation.y=cf*D2R;hand.updateMatrixWorld(true);const d=pinchDist(k);
      const C=capsules();let pen=0;const m=mcCap();C.forEach(a=>{if(a.f!=='thumb'){const dd=segSegDist(m.p,m.q,a.p,a.q);pen+=Math.max(0,m.r+a.r-0.3-dd);return;}C.forEach(b=>{if(b.f===a.f)return;const dd=segSegDist(a.p,a.q,b.p,b.q);pen+=Math.max(0,a.r+b.r-0.3-dd);});pen+=Math.max(0,capVsPalm(a)-0.3);});
      return [d+1*(1+padNormalDot(k))+40*pen,fi,tf,to,cf,d,pen,padNormalDot(k)];};
    const cfs=axis?range:[0];
    for(let fi=20;fi<=95;fi+=5)for(let tf=0;tf<=60;tf+=10)for(let to=0;to<=90;to+=10)for(const cf of cfs){const r=ev(fi,tf,to,cf);if(r[0]<best[0])best=r;}
    for(let it=0;it<4;it++){const [c0,f0,t0,o0,c1]=best;const st=4/(it+1);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(let c=-1;c<=1;c++)for(let e=-1;e<=1;e++){if(!axis&&e)continue;
      const r=ev(clamp(f0+a*st,0,95),clamp(t0+b*st,0,60),clamp(o0+c*st,0,90),axis?clamp(c1+e*st,range[0],range[range.length-1]):0);if(r[0]<best[0])best=r;}}
    return best;};
  const fmt=b=>({finger:r2(b[1]),tflex:r2(b[2]),topp:r2(b[3]),cmc:r2(b[4]),gap:r2(b[5]),pen:r2(b[6]),padDot:r2(b[7])});
  ['index','middle','ring','little'].forEach(k=>{res[k]={'2DOF(현재)':fmt(solve(k,null)),'+CMC 굽힘(mc z축)':fmt(solve(k,'z',[-30,-20,-10,0,10,20,30,40,50])),'+CMC 벌림(mc y축)':fmt(solve(k,'y',[-40,-30,-20,-10,0,10,20,30,40]))};});
  TH.mc.rotation.set(0,0,0);set();return res;});

// ---------- H. torque sanity ----------
sect('H_torque',()=>{const W=worstLoads();set({sflex:90,elbow:0});const sp=jointLoads(true,true),ns=jointLoads(false,true),sp0=jointLoads(true,false),ns0=jointLoads(false,false);
  const g=(a)=>Object.fromEntries(a.map(x=>[x.j.k,r2(x.t)]));
  return {worst:Object.fromEntries(Object.entries(W).map(([k,[w,I]])=>[k,[r2(w),r2(I),r2(w+I*ALPHA)]])),CAP,horiz_1kg_spring:g(sp),horiz_1kg_nospring:g(ns),horiz_0kg_spring:g(sp0),horiz_0kg_nospring:g(ns0)};});

set();OUT.ms=Math.round(performance.now()-T0);
const pre=document.createElement('pre');pre.id='REVIEW';pre.textContent='REVIEW_BEGIN'+JSON.stringify(OUT)+'REVIEW_END';document.body.appendChild(pre);
})();
