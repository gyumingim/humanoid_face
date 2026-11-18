// step-1 re-check of hand3d_critique_v4 findings (builder's own script, v4 copy). Appended after meshlib.js.
const o={};const T0=performance.now();
try{
 window.__save=Object.assign({},S);
 // (1) forearm section min radius from the drawn forearm mesh (fore frame), d 0..130
 function secR(){const L=LBSN.forearm;const a=L.m.geometry.attributes.position.array;const inv=new THREE.Matrix4().copy(fore.matrixWorld).invert();const v=new THREE.Vector3();const bins={};
   for(let k=0;k<a.length;k+=3){v.set(a[k],a[k+1],a[k+2]).applyMatrix4(inv);const d=v.x+FA_LEN;if(d<-10||d>140)continue;const b=Math.round(d/10)*10;const r=Math.hypot(v.y,v.z);if(bins[b]===undefined||r<bins[b])bins[b]=r;}
   return Object.fromEntries(Object.entries(bins).map(([k,r])=>[k,+r.toFixed(1)]));}
 o.sec={};for(const p of[0,80,-80]){pose({pron:p});o.sec[p]=secR();}
 o.secE135={};for(const p of[0,80]){pose({pron:p,elbow:135});o.secE135[p]=secR();}
 const flt=it=>/위팔|팔꿈치요크|아래팔|캐리지/.test(it.body);
 const sm=r=>({tot:r.tot,nOut:r.nOut,nShort:r.nShort,worst:r.worst.slice(0,6).map(w=>w[0]+' '+w[2]+'/'+w[3]+' @x'+w[4])});
 o.pron80=sm(runPose('a',{pron:80},flt,16));o.pronm80=sm(runPose('b',{pron:-80},flt,16));
 o.wrm55=sm(runPose('c',{wflex:-55,wdev:30},it=>/아래팔|손목|손$|캐리지|차동/.test(it.body),16));
 // (2) tip force at 5 V, cable-centre radius 3.5 (same formula as page)
 pose({});const tf=(stall,rc)=>TIPR.map(r=>{const k=r.n;return k;});
 const T5=(stall,rc)=>XC_USE*stall/(rc/1000);
 o.tipPage=TIPR.map(r=>[r.n,+r.f0.toFixed(2)]);
 const recomp=(stall,rc)=>TIPR.map(r=>{const rp=r.n==='엄지'?RF_T:r.n==='소지'?6.5:RF;const share=(r.n==='약지'||r.n==='소지')?0.5:1;const T=T5(stall,rc)*r.eff*share;return [r.n,+((T*rp-sprT(0,rp))/r.J0).toFixed(2)];});
 o.tip5=recomp(XC.stall5,3.0);o.tip6c=recomp(XC.stall,3.5);o.tip5c=recomp(XC.stall5,3.5);
 // (3) free cable length spool -> MCP drum (drawn polyline) and stretch at 50 % tension
 o.free=FC.map(fc=>{const t=fingerFull(fc);return t.map(tt=>{let L=0;for(let i=1;i<tt.pts.length;i++)L+=tt.pts[i].distanceTo(tt.pts[i-1]);return [FCN[fc.k]+(tt.branch?'/'+tt.branch:''),+L.toFixed(0)];});});
 const Tn=XC_USE*XC.stall/(R_SP/1000);o.Tn=+Tn.toFixed(0);
 // (4) cable clearance pairs < 0.5 mm over rest + wrist 5x5 (pair, min, hand-local point)
 const pairs={};const scan=()=>{const D=CAB.filter(c=>c.pts.length>1).map(c=>({c,P:c.kind==='spring'?densePts(c.pts,1):densePts(c.pts,1.5)}));
   for(let i=0;i<D.length;i++)for(let j=i+1;j<D.length;j++){const A=D[i],B=D[j];if(A.c.ent===B.c.ent)continue;let mn=99,at=null;
     for(let p=0;p<A.P.length-1;p++)for(let q=0;q<B.P.length-1;q++){const a=A.P[p],a2=A.P[p+1],b=B.P[q],b2=B.P[q+1];if(a.distanceTo(b)>8)continue;const d=segDist(a.x,a.y,a.z,a2.x,a2.y,a2.z,b.x,b.y,b.z,b2.x,b2.y,b2.z)-A.c.r-B.c.r;if(d<mn){mn=d;at=a;}}
     if(mn<0.5){const n=A.c.name+' / '+B.c.name;if(!pairs[n]||mn<pairs[n][0]){const h=hand.worldToLocal(at.clone());pairs[n]=[+mn.toFixed(2),+h.x.toFixed(1),+h.y.toFixed(1),+h.z.toFixed(1)];}}}};
 pose({});scan();for(const fl of[-55,0,70])for(const dv of[-20,30]){pose({wflex:fl,wdev:dv});scan();}
 o.pairs=pairs;
 // (5) hand random: failures involving thumb vs not
 const lim=Object.fromEntries(SL.map(([k,,a,b])=>[k,[a,b]]));const R=rnd(4711);let bad=0,th=0,nonth=0;const HK=['index','middle','ring','little','tA','tB','tflex'];
 for(let i=0;i<400;i++){const p={};HK.forEach(k=>p[k]=lerp(lim[k][0],lim[k][1],R()));Object.assign(S,window.__save,p);setJoints();scene.updateMatrixWorld(true);const r=rigidPairs(30);if(r.count){bad++;if(r.list.some(q=>/엄지/.test(q.n)))th++;if(r.list.some(q=>!/엄지/.test(q.n)))nonth++;}}
 o.handRand={n:400,bad,withThumb:th,withNonThumb:nonth};
 pose({});
}catch(e){o.err=e.message+' '+e.stack;}
o.ms=Math.round(performance.now()-T0);o.errs=window.ERRS;
const pre=document.createElement('pre');pre.textContent='VERIFY_BEGIN'+JSON.stringify(o)+'VERIFY_END';document.body.appendChild(pre);
