(function(){
const tag=(location.hash.match(/rv=(\w+)/)||[])[1];if(!tag)return;const O={tag};
const done=()=>{const pre=document.createElement('pre');pre.id='RV';pre.textContent=JSON.stringify(O);document.body.appendChild(pre);};
const r1=v=>+(+v).toFixed(1);
// ---- torso v2 skin port (rest pose) : torso (x right,y up,z fwd) ; leg world (X fwd, Y up(+840), Z lateral) -> torso = (Z+85, Y-840, X)
const sq=v=>v*v,g1=(x,c,s)=>Math.exp(-sq((x-c)/s)),wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));
const sst=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
const BK=[[-97,30,24,30,-6,2.0],[-85,100,56,78,-8,2.1],[-60,160,74,108,-10,2.3],[-25,180,82,116,-12,2.4],[15,176,84,108,-10,2.4],[60,164,84,96,-7,2.35],[100,148,85,85,-4,2.3],[140,140,86,84,-2,2.25],[180,134,86,81,0,2.2],[220,134,87,79,0,2.2],[260,136,88,80,0,2.25],[300,142,91,84,0,2.3]];
function spl(keys,col,x){const n=keys.length;if(x<=keys[0][0])return keys[0][col];if(x>=keys[n-1][0])return keys[n-1][col];let i=0;while(keys[i+1][0]<x)i++;
  const x0=keys[i][0],x1=keys[i+1][0],h=x1-x0,t=(x-x0)/h,v0=keys[i][col],v1=keys[i+1][col];
  const m=j=>{if(j<=0)return (keys[1][col]-keys[0][col])/(keys[1][0]-keys[0][0]);if(j>=n-1)return (keys[n-1][col]-keys[n-2][col])/(keys[n-1][0]-keys[n-2][0]);return (keys[j+1][col]-keys[j-1][col])/(keys[j+1][0]-keys[j-1][0]);};
  const m0=m(i)*h,m1=m(i+1)*h,t2=t*t,t3=t2*t;return (2*t3-3*t2+1)*v0+(t3-2*t2+t)*m0+(-2*t3+3*t2)*v1+(t3-t2)*m1;}
function tRad(y,th){const e={W:spl(BK,1,y),F:spl(BK,2,y),B:spl(BK,3,y),n:spl(BK,5,y)};const s=Math.abs(Math.sin(th)),c=Math.cos(th);const D=c>=0?e.F:e.B;
  let r=1/Math.pow(Math.pow(s/e.W,e.n)+Math.pow(Math.abs(c)/D,e.n),1/e.n);const tw=wrapA(th),at=Math.abs(tw),db=Math.PI-at;let d=0;
  d-=(5.5*g1(y,205,65))*Math.exp(-sq(db/0.10));if(y<75)d+=17*Math.exp(-sq((db-0.55)/0.48)-sq((y+20)/46))*(1-sst(45,75,y));
  d+=3*Math.exp(-sq(tw/0.9)-sq((y-95)/28));d+=2.2*Math.exp(-sq((at-0.55)/0.30)-sq((y-62)/14));d-=2.0*Math.exp(-sq((at-1.45)/0.35)-sq((y-115)/30));return r+d;}
function tGap(x,y,z){if(y<-95||y>300)return -99;const zc=spl(BK,4,y);const dx=x,dz=z-zc;return tRad(y,Math.atan2(dx,dz))-Math.hypot(dx,dz);}   // + inside (radial mm)
const tGapLeg=(p)=>tGap(Math.abs(p.z+85),p.y-840,p.x);
const legIn=(p)=>-sdSkin(p.x,p.y,p.z);
O.torsoW={};[-60,-40,-25,-10,0,15,40,60,100].forEach(y=>O.torsoW[y]=r1(2*tRad(y,Math.PI/2)));
function setP(e,noSkin){Object.keys(S).forEach(q=>S[q]=0);Object.assign(S,e);groundSolve=false;support={f:0};if(noSkin)poseRigid();else{pose();updateLin();scene.updateMatrixWorld(true);}}
try{
if(tag==='a'){
  let nMesh=0;scene.traverse(o=>{if(o.isMesh){nMesh++;}});
  O.census={sceneMesh:nMesh,mech:mechMeshes.length,mechReg:mechMeshes.filter(m=>m.userData.part).length,bone:boneMeshes.length,ghost:ghostMeshes.length,skin:skinMeshes.length,PARTS:PARTS.length,ghostParts:PARTS.filter(p=>p.ghost).length,left:LEFT.length,
    mechUnreg:mechMeshes.filter(m=>!m.userData.part).map(m=>m.name||m.geometry.type).slice(0,20),kinds:PARTS.reduce((a,p)=>{a[p.kind]=(a[p.kind]||0)+1;return a;},{})};
  const known=new Set([].concat(mechMeshes,boneMeshes,ghostMeshes,skinMeshes));const other={};scene.traverse(o=>{if(o.isMesh&&!known.has(o)){const k=o.geometry.type+'/'+(matKey(o.material)||'?')+(o.visible?'':'/hidden');other[k]=(other[k]||0)+1;}});O.census.otherMeshes=other;
  O.self=SELF;
  const g=new THREE.Group();scene.add(g);const mk=f=>{const n0=PARTS.length;f();return PARTS.splice(n0);};
  const e1=mk(()=>{box(40,2,40,M.steel,g,V(0,0,0),'E1a');cyl(10,30,M.steel,g,V(0,0,0),'y','E1b');});
  const e2=mk(()=>{cyl(15,40,M.steel,g,V(0,100,0),'y','E2a',{rin:12});cyl(5,60,M.steel,g,V(0,100,0),'y','E2b');});
  const e3=mk(()=>{cyl(15,40,M.steel,g,V(0,200,0),'y','E3a',{rin:12});cyl(5,60,M.steel,g,V(13,200,0),'y','E3b');});
  const e4=mk(()=>{box(1.2,30,1.2,M.steel,g,V(0,300,0),'E4a');box(30,1.2,1.2,M.steel,g,V(0,300,0.6),'E4b');});
  const e5=mk(()=>{cyl(1.5,60,M.steel,g,V(0,400,0),'x','E5a');cyl(28,66,M.steel,g,V(0,400,0),'y','E5b');});
  const e6=mk(()=>{cyl(28,66,M.steel,g,V(0,500,0),'y','E6a',{rin:12});cyl(6,60,M.steel,g,V(0,500,0),'y','E6b');});   // screw Ø12 inside bore Ø24 : clear
  scene.updateMatrixWorld(true);O.extraSelf={thinPlateInCyl:!!pairOverlap(e1[0],e1[1]),rodInBoreClear:!pairOverlap(e2[0],e2[1]),rodThroughWall:!!pairOverlap(e3[0],e3[1]),thinBars:!!pairOverlap(e4[0],e4[1]),thinRodInCyl:!!pairOverlap(e5[0],e5[1]),screwInBoreClear:!pairOverlap(e6[0],e6[1])};
  [e1,e2,e3,e4,e5,e6].flat().forEach(p=>{const k=mechMeshes.indexOf(p.m);if(k>=0)mechMeshes.splice(k,1);});scene.remove(g);
  const byName={};PARTS.forEach(p=>byName[p.name]=p);const cross=[];let nAllow=0,missing=[];
  ALLOW.forEach(k=>{const [a,b]=k.split('|');const A=byName[a],B=byName[b];nAllow++;if(!A||!B){missing.push(k);return;}if(frameOf(A)!==frameOf(B)||A.dyn||B.dyn)cross.push([A,B]);});
  const grp={};PARTS.forEach(p=>{if(p.grp)grp[p.grp]=(grp[p.grp]||0)+1;});
  const poses=[{},{hipFlex:110},{hipFlex:-20},{hipAbd:30},{hipAbd:-20},{hipRot:35},{hipRot:-35},{knee:60},{knee:125},{ankle:25},{ankle:-40},{inv:15},{inv:-15},{ankle:25,inv:15},{ankle:-40,inv:-15},{hallux:40,toes:40},{hallux:-55,toes:-55,spread:15}];
  const worst={};poses.forEach(e=>{setP(e,true);PARTS.forEach(p=>partCache(p));cross.forEach(([A,B])=>{const r=pairOverlap(A,B,true);if(r){const k=A.name+'|'+B.name;if(!worst[k]||worst[k][0]<r.d)worst[k]=[r1(r.d),r.n,JSON.stringify(e)];}});});
  O.allow={nAllow,missing:missing.slice(0,10),missingN:missing.length,crossFrame:cross.length,grpN:Object.keys(grp).length,deep:Object.entries(worst).filter(([k,v])=>v[0]>3&&!/엄지|둘째|셋째|넷째|새끼/.test(k)).sort((a,b)=>b[1][0]-a[1][0]).slice(0,30)};
  const gx=[];for(let i=0;i<PARTS.length;i++)for(let j=i+1;j<PARTS.length;j++){const a=PARTS[i],b=PARTS[j];if(a.grp&&a.grp===b.grp&&(frameOf(a)!==frameOf(b)))gx.push(a.name+'|'+b.name);}O.allow.grpCrossFrame=gx.slice(0,12);O.allow.grpCrossN=gx.length;
  O.allow.nonToeGroups=Object.entries(grp).filter(([k])=>!k.startsWith('toe:'));
  setP({},false);
  function per(y){const e=legEnv(y);let px=null,pz=null,L=0,zmax=-1e9,zmin=1e9,xmax=-1e9,xmin=1e9;for(let i=0;i<=720;i++){const a=i/720*2*Math.PI,c=Math.cos(a),s=Math.sin(a);let lo=0,hi=260;
      for(let k=0;k<40;k++){const m=(lo+hi)/2;if(sdSkin(e.xc+c*m,y,e.zc+s*m)<0)lo=m;else hi=m;}const x=e.xc+c*lo,z=e.zc+s*lo;if(px!==null)L+=Math.hypot(x-px,z-pz);px=x;pz=z;zmax=Math.max(zmax,z);zmin=Math.min(zmin,z);xmax=Math.max(xmax,x);xmin=Math.min(xmin,x);}return {L,zmax,zmin,xmax,xmin};}
  const P={};for(let y=140;y<=960;y+=5){const p=per(y);P[y]=[r1(p.L),r1(p.xmax-p.xmin),r1(p.zmax-p.zmin),r1(p.zmax)];}
  O.per=P;O.dimsPage=dims();
  let calf=[0,0],ank=[1e9,0];for(let y=140;y<=400;y+=5){const L=P[y][0];if(y>=250&&L>calf[0])calf=[L,y];if(y<=220&&L<ank[0])ank=[L,y];}
  O.dimsMine={calfMax:calf,ankMin:ank,per750:P[750],per450:P[450],per175:P[175]};
  let zmax=-1e9,zy=0;for(let y=700;y<=960;y+=5){if(P[y][3]>zmax){zmax=P[y][3];zy=y;}}O.dimsMine.hipHalf=[r1(zmax+85),zy];
  computeBOM();O.bom={tot:BOM.tot,parts:BOM.parts,cats:BOM.cats,skin:BOM.mSkin,foam:BOM.mFoam,area:BOM.area,vin:BOM.vin,vparts:BOM.vparts,seg:Object.fromEntries(Object.entries(BOM.seg).map(([k,v])=>[k,r1(v.m*1000)]))};
  const pm=PARTS.filter(p=>!p.ghost).map(p=>[p.name,+partMass(p).toFixed(3),matKey(p.m.material),p.mass?'cat':'vol']).sort((a,b)=>b[1]-a[1]);O.bomTop=pm.slice(0,30);O.bomN=pm.length;
  let noPocket=0;PARTS.forEach(p=>{if(p.ghost)return;if(p.mass){noPocket+=p.mass;return;}const k=matKey(p.m.material);noPocket+=partVol(p)*(DENS[k]||2.8)/1e6;});O.bom.partsNoPocket=noPocket;
  const TRW=torqueRows();O.torque=TRW.rows.map(r=>({n:r.n,cont:r1(r.cont),Tc:r.Tc,peak:r1(r.peak),Tp:r.Tp,w:r.wneed,wa:r1(r.wavail),cc:r.contCase,pc:r.peakCase}));O.st=TRW.st;O.LIN_SPEC=LIN_SPEC;O.ACT=ACT;
  function arms(ap0,ap1,iv0,iv1){let pmin=1e9,imin=1e9,at,ati;for(let ap=ap0;ap<=ap1;ap++)for(let iv=iv0;iv<=iv1;iv++){const a=linArms(ap,iv);const pp=Math.min(Math.abs(a[0].p),Math.abs(a[1].p)),ii=Math.min(Math.abs(a[0].i),Math.abs(a[1].i));if(pp<pmin){pmin=pp;at=[ap,iv];}if(ii<imin){imin=ii;ati=[ap,iv];}}return {pmin:r1(pmin),at,imin:r1(imin),ati};}
  O.ank={claim:arms(-40,25,-15,15),wide:arms(-42,34,-20,20),a0:linArms(0,0),cases:ankleCases().map(c=>[c.n,ankleForces(c.ap,c.iv,c.tp,c.ti).map(v=>Math.round(v))]),
    L:LIN.map(l=>({Lmin:r1(l.Lmin),Lmax:r1(l.Lmax),L0:r1(l.L0),Lr:r1(l.Lr),P:l.P.toArray(),A:l.A.toArray()}))};
  O.ank.mine=LIN.map(l=>{const A=l.A.clone().add(V(0,-LS,0));const u=l.P.clone().sub(A).normalize();const r=A.clone().sub(V(0,-LS,0));const m=V().crossVectors(r,u);return {p:r1(m.z),i:r1(m.x)};});
  const gg=BW*G/1000;O.ank.extra=[[0,0],[10,0],[10,10],[10,-10],[-10,10],[0,15]].map(([ap,iv])=>[ap,iv,ankleForces(ap,iv,gg*50,gg*40).map(v=>Math.round(v)),ankleForces(ap,iv,gg*50,-gg*40).map(v=>Math.round(v))]);
  const K=[];let muMin=1e9,cl=0;for(let t=0;t<=128;t+=1){const k=kneeSolve(t*D2R);const b=Math.hypot(k.C[0]-k.R[0],k.C[1]-k.R[1]);cl=Math.max(cl,Math.abs(b-KL.b));muMin=Math.min(muMin,k.mu);if(t%8===0||t>=120)K.push([t,+kneeG(t).toFixed(2),r1(k.mu),k.ok,r1(k.phi*R2D)]);}
  O.knee={K,muMin:r1(muMin),closureErr:cl,ok130:kneeSolve(130*D2R).ok,ok135:kneeSolve(135*D2R).ok,mu130:r1(kneeSolve(130*D2R).mu)};
  O.stress=stressRows().map(r=>[r[0],r[1],Math.round(r[2]),r[4]]);
  O.partNames=PARTS.filter(p=>!p.ghost&&!/엄지|둘째|셋째|넷째|새끼/.test(p.name)).map(p=>p.name+(p.kind==='box'?` [${(2*p.h.x).toFixed(0)}x${(2*p.h.y).toFixed(0)}x${(2*p.h.z).toFixed(0)}]`:p.kind==='cyl'?` [D${(2*p.r).toFixed(0)} L${(2*p.hl).toFixed(0)}]`:''));
}
if(tag==='b'||tag==='b2'||tag==='b3'){
  const sets=tag==='b'?[['walk',400,7771]]:tag==='b2'?[['daily',200,8882]]:[['full',200,9993]];O.rand={};
  sets.forEach(([rk,N,seed])=>{const r=rng(seed);let fail=0,failNoLeft=0;const pairs={};const ex=[];
    for(let i=0;i<N;i++){Object.keys(S).forEach(q=>{const [a,b]=RANGES[rk][q];S[q]=a+(b-a)*r();});groundSolve=false;support={f:0};poseRigid();const rc=rigidCheck();const md=leftCheck();
      if(rc.length)failNoLeft++;if(rc.length||md.length){fail++;rc.forEach(x=>{const k2=x.a+'↔'+x.b;pairs[k2]=(pairs[k2]||0)+1;});md.forEach(x=>{pairs['왼다리:'+x]=(pairs['왼다리:'+x]||0)+1;});if(ex.length<8)ex.push(Object.entries(S).map(([k,v])=>k+'='+v.toFixed(0)).join(','));}}
    O.rand[rk]={N,fail,failNoLeft,pairs:Object.entries(pairs).sort((a,b)=>b[1]-a[1]).slice(0,12),ex,range:RANGES[rk]};});
}
if(tag==='c'){
  O.knee=[];for(let a=80;a<=130;a+=2){setP({knee:a},true);const rc=rigidCheck();O.knee.push([a,rc.map(x=>x.a+'↔'+x.b+' '+r1(x.d)).slice(0,4)]);}
  O.knee95=[];for(let a=90;a<=130;a+=4){setP({knee:a,hipFlex:95,ankle:20},true);const rc=rigidCheck();O.knee95.push([a,rc.map(x=>x.a+'↔'+x.b+' '+r1(x.d)).slice(0,4)]);}
  const kA=PARTS.find(p=>p.name==='무릎 구동기 RS04');O.kneeGap=[];for(let a=60;a<=130;a+=10){setP({knee:a},true);const c=kA.m.getWorldPosition(V());const row=[a];LIN.forEach(l=>{const p=l.body.getWorldPosition(V());const ax=V(0,1,0).applyQuaternion(l.body.getWorldQuaternion(new THREE.Quaternion()));let dmin=1e9;for(let t=-33;t<=33;t+=3){const q=p.clone().addScaledVector(ax,t);dmin=Math.min(dmin,Math.hypot(q.x-c.x,q.y-c.y)-60-28);}row.push(r1(dmin));});O.kneeGap.push(row);}
  O.kneeSkin=[];for(let a=80;a<=130;a+=5){setP({knee:a},false);const c=runChecks({noSkin:true});O.kneeSkin.push([a,r1(c.kneeS.mx),c.kneeS.n]);}
  O.full={};[['stand',{}],['swing',{hipFlex:25,knee:60}],['tiptoe',{ankle:-40}],['plant20',{ankle:-20}],['plant30',{ankle:-30}],['sit',{hipFlex:90,knee:90}],['knee30',{knee:30}],['knee90',{knee:90}],['abd20',{hipAbd:20}],['ext15',{hipFlex:-15}],['flex35',{hipFlex:35}]].forEach(([n,e])=>{setP(e,false);const c=runChecks();
    const isToe=k=>/엄지|둘째|셋째|넷째|새끼/.test(k);const notToe=Object.entries(c.outN).filter(([k])=>!isToe(k)).sort((a,b)=>a[1]-b[1]).slice(0,10);
    O.full[n]={rigid:c.rigid.map(x=>x.a+'↔'+x.b+' '+r1(x.d)),mid:c.mid.slice(0,5),out:notToe,toeOutParts:Object.keys(c.outN).filter(isToe).length,toeMin:Math.min(...Object.entries(c.outN).filter(([k])=>isToe(k)).map(x=>x[1]).concat([99])),shOut:c.shOut,cHit:c.cHitN,skin:[c.hipS.mx,c.kneeS.mx,c.ankS.mx].map(r1),bend:r1(c.bendMin)};});
  O.range={};[['hipFlex',1,120],['hipFlex',-1,-30],['hipAbd',1,40],['hipAbd',-1,-30],['hipRot',1,45],['hipRot',-1,-45],['knee',1,134],['ankle',1,35],['ankle',-1,-50],['inv',1,25],['inv',-1,-25]].forEach(([k,sg,lim])=>{let ok=0,why='';for(let a=0;Math.abs(a)<=Math.abs(lim);a+=2*sg){setP({[k]:a},true);const rc=rigidCheck(),md=leftCheck();if(rc.length||md.length){why=rc.length?rc[0].a+'↔'+rc[0].b:'왼다리:'+md[0];break;}ok=a;}O.range[k+(sg>0?'+':'-')]=[ok,why];});
}
if(tag==='d'){
  setP({},true);
  const hipParts=PARTS.filter(p=>!p.ghost&&[pelvis,rollG,thighU].includes(p.m.parent)&&!p.dyn);
  function partVsSkin(p,inset){partCache(p);let wT=1e9,wL=1e9,wU=1e9,nT=0,nU=0,n=0,at=null;for(const q of p._S){const w=q.clone().applyMatrix4(p._W);const t=tGapLeg(w),l=legIn(w);const u=Math.max(t,l);n++;if(t<inset)nT++;if(u<inset)nU++;if(t<wT){wT=t;}if(l<wL)wL=l;if(u<wU){wU=u;at=[Math.round(w.z+85),Math.round(w.y-840),Math.round(w.x)];}}return {n,torsoMin:r1(wT),legMin:r1(wL),unionMin:r1(wU),fracOutTorso:+(nT/n).toFixed(2),fracOutUnion:+(nU/n).toFixed(2),worstAtTorsoXYZ:at};}
  O.builderStand={};hipParts.forEach(p=>O.builderStand[p.name]=partVsSkin(p,5));
  O.builderAbd={};[30,-20].forEach(a=>{setP({hipAbd:a},true);const o={};hipParts.filter(p=>p.m.parent!==pelvis).forEach(p=>{partCache(p);let w=1e9;for(const q of p._S){const ww=q.clone().applyMatrix4(p._W);w=Math.min(w,tGapLeg(ww));}o[p.name]=r1(w);});O.builderAbd[a]=o;});
  setP({},true);
  const bis=(f)=>{let lo=0,hi=260;for(let i=0;i<40;i++){const m=(lo+hi)/2;if(f(m))lo=m;else hi=m;}return r1(lo);};
  O.sect={};[-80,-60,-40,-20,0,20,40,60,80,100,140,180].forEach(y=>{const row={};[[0,'latZ0'],[-40,'latZ-40'],[40,'latZ40']].forEach(([z,k])=>{row[k]=bis(m=>tGap(m,y,z)>0);});
    [[85,'backX85'],[120,'backX120'],[40,'backX40']].forEach(([x,k])=>{row[k]=-bis(m=>tGap(x,y,-m)>0);});
    [[85,'frontX85'],[120,'frontX120'],[40,'frontX40']].forEach(([x,k])=>{row[k]=bis(m=>tGap(x,y,m)>0);});O.sect[y]=row;});
  O.legSect={};[840,800,780,760,740,720,700,680,660,640,620,600,560,520].forEach(y=>{const f=(dx,dz)=>bis(m=>sdSkin(dx*m,y,dz*m)<0);O.legSect[y]={front:f(1,0),back:f(-1,0),lat:f(0,1),med:f(0,-1)};});
  function cylPts(c,ax,r,L,st){const P=[];const a=V(...ax).normalize();const u=Math.abs(a.y)<0.9?V(0,1,0).cross(a).normalize():V(1,0,0).cross(a).normalize();const v=a.clone().cross(u);const cc=V(...c);
    for(let t=-L/2;t<=L/2+1e-6;t+=st)for(let k=0;k<48;k++){const an=k/48*2*Math.PI;[r,r*0.5].forEach(rr=>P.push(cc.clone().addScaledVector(a,t).addScaledVector(u,rr*Math.cos(an)).addScaledVector(v,rr*Math.sin(an))));}return P;}
  function boxPts(c,h,st){const P=[];for(let x=-h[0];x<=h[0]+1e-6;x+=st)for(let y=-h[1];y<=h[1]+1e-6;y+=st)for(let z=-h[2];z<=h[2]+1e-6;z+=st)P.push(V(c[0]+x,c[1]+y,c[2]+z));return P;}
  const T2L=p=>V(p.z,p.y+840,p.x-85);
  function evalPts(P,rot){let wT=1e9,wL=1e9,wU=1e9,at=null,nU=0;for(const p of P){let q=p;if(rot)q=rot(p);const t=tGap(Math.abs(q.x),q.y,q.z);const lw=T2L(q);const l=legIn(lw);const u=Math.max(t,l);if(t<wT)wT=t;if(l<wL)wL=l;if(u<5)nU++;if(u<wU){wU=u;at=[Math.round(q.x),Math.round(q.y),Math.round(q.z)];}}return {torsoMin:r1(wT),legMin:r1(wL),unionMin:r1(wU),fracOut:+(nU/P.length).toFixed(3),worstAt:at};}
  // abduction about the AP axis through the hip centre (85,0): positive = distal thigh moves lateral (+x)
  const rotAbd=(deg)=>p=>{const a=deg*D2R;const dx=p.x-85,dy=p.y;return V(85+dx*Math.cos(a)-dy*Math.sin(a),dx*Math.sin(a)+dy*Math.cos(a),p.z);};
  const C={};
  C['ref 빌더 벌림 RS04 D120x56 (85,0,-96) 축 z']=evalPts(cylPts([85,0,-96],[0,0,1],60,56,4));
  C['ref 빌더 굽힘 RS04 D120x56 (125,0,0) 축 x']=evalPts(cylPts([125,0,0],[1,0,0],60,56,4));
  [[76,72,42],[80,80,42],[90,62,45],[98,62,47],[106,50,53],[120,56,50]].forEach(([D,L,xc])=>{C[`L1 굽힘 안쪽 D${D}x${L} 중심x${xc}`]=evalPts(cylPts([xc,0,0],[1,0,0],D/2,L,4));});
  [0,30,-20].forEach(ab=>{C['L1 벌림 십자 요크 44x50x60 (85,0,0) 벌림 '+ab]=evalPts(boxPts([85,0,0],[30,25,22],4),rotAbd(ab));});
  [[125,-10],[130,-10],[135,-10],[125,-30],[130,-30],[120,-25]].forEach(([x,z])=>{[0,30,-20].forEach(ab=>{C[`L1 허벅지 벌림 리니어 D50x150 x${x} z${z} y-30..-180 벌림${ab}`]=evalPts(cylPts([x,-105,z],[0,1,0],25,150,5),rotAbd(ab));});});
  [[135,35,105,170,-15],[130,30,100,165,-25],[130,30,95,160,-40],[125,25,90,150,-45],[125,20,80,150,-60]].forEach(([x0,y0,x1,y1,z])=>{const c=[(x0+x1)/2,(y0+y1)/2,z],ax=[x1-x0,y1-y0,0];const L=Math.hypot(ax[0],ax[1]);const arm=Math.abs((x0-85)*(y1-y0)-(y0)*(x1-x0))/L;C[`L2 골반 리니어 D50x${Math.round(L)} (${x0},${y0})-(${x1},${y1}) z${z} 팔${Math.round(arm)}`]=evalPts(cylPts(c,ax,25,L,5));});
  [[76,72,133],[76,60,127],[90,62,128],[98,62,128],[106,50,122]].forEach(([D,L,xc])=>{[0,30,-20].forEach(ab=>{C[`L2 굽힘 바깥 D${D}x${L} 중심x${xc} 벌림${ab}`]=evalPts(cylPts([xc,0,0],[1,0,0],D/2,L,4),rotAbd(ab));});});
  [[76,72,-68],[70,70,-65],[90,62,-63],[106,50,-57]].forEach(([D,L,zc])=>{C[`L3 벌림 뒤 D${D}x${L} 중심z${zc}`]=evalPts(cylPts([85,0,zc],[0,0,1],D/2,L,4));});
  [[120,56,-115],[106,50,-105],[98,62,-100]].forEach(([D,L,yc])=>{[0,30,-20].forEach(ab=>{C[`L1b 허벅지 벌림 팬케이크 D${D}x${L} y${yc} 벌림${ab}`]=evalPts(cylPts([85,yc,-5],[0,0,1],D/2,L,4),rotAbd(ab));});});
  O.cand=C;
  const dTw=(c,r,L)=>{let mn=1e9;cylPts(c,[1,0,0],r,L,3).forEach(p=>{const rad=Math.hypot(p.x,p.z+30)-40,ay=Math.max(28-p.y,p.y-78);const d=Math.max(rad,ay);mn=Math.min(mn,d);});return r1(mn);};
  O.twistGap={'D76x72 x42':dTw([42,0,0],38,72),'D80x80 x42':dTw([42,0,0],40,80),'D90x62 x45':dTw([45,0,0],45,62),'D98x62 x47':dTw([47,0,0],49,62)};
}

if(tag==='e'){
  O.kneeVsAnkle={};[-40,-30,-20,-10,0,10,25].forEach(an=>{let ok=0,why='';for(let a=0;a<=134;a+=2){setP({knee:a,ankle:an},true);const rc=rigidCheck();if(rc.length){why=rc[0].a+'↔'+rc[0].b+' '+r1(rc[0].d);break;}ok=a;}O.kneeVsAnkle[an]=[ok,why];});
  setP({},false);
  O.perLow={};for(let y=80;y<=140;y+=5){const e=legEnv(y);let px=null,pz=null,L=0;for(let i=0;i<=720;i++){const a=i/720*2*Math.PI,c=Math.cos(a),s=Math.sin(a);let lo=0,hi=260;for(let k=0;k<40;k++){const m=(lo+hi)/2;if(sdSkin(e.xc+c*m,y,e.zc+s*m)<0)lo=m;else hi=m;}const x=e.xc+c*lo,z=e.zc+s*lo;if(px!==null)L+=Math.hypot(x-px,z-pz);px=x;pz=z;}O.perLow[y]=r1(L);}
  // what sits in the calf / ankle neck: parts' max radial extent from the leg centre at y=140..200 and 330..370 (rest)
  const ext=(y0,y1)=>{const o={};PARTS.forEach(p=>{if(p.ghost)return;partCache(p);let mx=0,dmin=1e9;for(const q of p._S){const w=q.clone().applyMatrix4(p._W);if(w.y<y0||w.y>y1)continue;const e=legEnv(w.y);mx=Math.max(mx,Math.hypot(w.x-e.xc,w.z-e.zc));dmin=Math.min(dmin,-sdSkin(w.x,w.y,w.z));}if(mx>0)o[p.name]=[r1(mx),r1(dmin)];});return Object.entries(o).sort((a,b)=>a[1][1]-b[1][1]).slice(0,10);};
  O.neck=ext(125,200);O.calf=ext(300,400);
  // candidate round 2 (rest pose, thigh parts move with the thigh so only rest matters)
  const cyl=(c,ax,r,L)=>{const P=[];const a=V(...ax).normalize();const u=Math.abs(a.y)<0.9?V(0,1,0).cross(a).normalize():V(1,0,0).cross(a).normalize();const v=a.clone().cross(u);const cc=V(...c);for(let t=-L/2;t<=L/2+1e-6;t+=4)for(let k=0;k<48;k++){const an=k/48*2*Math.PI;P.push(cc.clone().addScaledVector(a,t).addScaledVector(u,r*Math.cos(an)).addScaledVector(v,r*Math.sin(an)));}return P;};
  const ev=(P)=>{let wT=1e9,wL=1e9,wU=1e9,at;for(const q of P){const t=tGap(Math.abs(q.x),q.y,q.z);const l=legIn(V(q.z,q.y+840,q.x-85));const u=Math.max(t,l);wT=Math.min(wT,t);wL=Math.min(wL,l);if(u<wU){wU=u;at=[Math.round(q.x),Math.round(q.y),Math.round(q.z)];}}return {torso:r1(wT),leg:r1(wL),union:r1(wU),at};};
  const C={};
  C['굽힘 안쪽 eRob80급 D80x64 x14..78']=ev(cyl([46,0,0],[1,0,0],40,64));
  C['굽힘 안쪽 AK80-64 D98x62 x16..78']=ev(cyl([47,0,0],[1,0,0],49,62));
  C['굽힘 안쪽 RS04 D120x56 x22..78']=ev(cyl([50,0,0],[1,0,0],60,56));
  [[40,-10],[40,-25],[36,-10],[44,-10],[40,10]].forEach(([lat,z])=>{C[`허벅지 벌림 리니어 D56x130 바깥 ${lat} z${z} y-40..-170`]=ev(cyl([85+lat,-105,z],[0,1,0],28,130));});
  C['회전 RS02 D78.5x46 y-175..-221']=ev(cyl([85,-198,0],[0,1,0],39.25,46));
  C['회전 RS02 D78.5x46 y-114..-160 (빌더)']=ev(cyl([85,-137,0],[0,1,0],39.25,46));
  C['무릎 RS04 D120x56 축 x, y-290 (z-6)']=ev(cyl([85,-290,-6],[1,0,0],60,56));
  C['무릎 RS04 D120x56 축 x, y-260 (빌더)']=ev(cyl([85,-260,-6],[1,0,0],60,56));
  C['무릎 AK80-64 D98x62 y-290']=ev(cyl([85,-290,-6],[1,0,0],49,62));
  C['허벅지 앞 무릎 리니어 D56x200 앞 38 y-120..-320']=ev(cyl([85,-220,38],[0,1,0],28,200));
  C['허벅지 앞 무릎 리니어 D56x200 앞 30 y-120..-320']=ev(cyl([85,-220,30],[0,1,0],28,200));
  O.cand2=C;
  // gap between lateral thigh linear (leg z=+lat, x=zt) and yaw RS02 at axis: radial distance - radii
  O.linYaw=[[40,-10],[40,-25],[44,-10]].map(([lat,z])=>[lat,z,r1(Math.hypot(lat,z)-39.25-28)]);
}
}catch(e){O.err=String(e)+'\n'+e.stack;}
done();})();
