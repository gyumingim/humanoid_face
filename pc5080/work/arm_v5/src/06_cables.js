
// ================= v4 bare cables (no sheaths anywhere) =================
// Finger cables: XC330 spool → palmar lane → rise roller → eyelet plate → 2×3 comb at the wrist-axes intersection → hand eyelet → palm → MCP pulley / thumb.
// Return: extension springs in the palm (fingers) / thumb metacarpal (thumb MCP), clock springs inside the CMC drums (not drawn).
// Wrist: 2 lead-screw carriages, each pulling one diagonal cable pair over the hand wheels (r 10.7 at the cable centre).
const CAB=[];
function cabMesh(name,kind,r){const mat=kind==='spring'?M.spring:kind==='wrist'?M.extensor:M.flexor;const m=new THREE.Mesh(new THREE.BufferGeometry(),mat);m.frustumCulled=false;dyn.add(m);
  const o={name,m,pts:[],kind,r:r||CABLE.d/2,ent:name};CAB.push(o);return o;}
const tube=(m,pts,r,seg)=>{m.geometry.dispose();m.geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,false,'centripetal'),seg||Math.max(8,pts.length*6),r,6,false);};
const W2=(g,x,y,z)=>g.localToWorld(V(x,y,z));
// ---- drum / pulley wrap: external point P → tangent T → arc to an anchor fixed in the drum frame ----
const DRUM={};
function drumGeom(g,c0L,axL){const C0=g.localToWorld(c0L.clone());const a=axL.clone().transformDirection(g.matrixWorld).normalize();return {C0,a};}
function rotAbout(v,a,ang){return v.clone().applyAxisAngle(a,ang);}
function drumWrap(key,P,g,c0L,axL,R,s,wrap0,n){ // returns {pts, len, T}; anchor stored at first call (rest pose)
  const {C0,a}=drumGeom(g,c0L,axL);const u=P.clone().sub(C0);u.addScaledVector(a,-u.dot(a));const d=Math.max(u.length(),R*1.0001);const uh=u.clone().normalize();
  const beta=Math.acos(R/d);const Tdir=rotAbout(uh,a,s*beta);const T=C0.clone().addScaledVector(Tdir,R);
  let D=DRUM[key];if(!D){const Ad=rotAbout(Tdir,a,s*wrap0*D2R);D=DRUM[key]={loc:g.worldToLocal(C0.clone().addScaledVector(Ad,R))};}
  const A=g.localToWorld(D.loc.clone());const Av=A.clone().sub(C0);Av.addScaledVector(a,-Av.dot(a)).normalize();
  let ang=Math.atan2(new THREE.Vector3().crossVectors(Tdir,Av).dot(a),Tdir.dot(Av))*s;if(ang<0)ang+=2*Math.PI;if(ang>1.9*Math.PI)ang-=2*Math.PI;
  const pts=[T];const k=n||6;for(let i=1;i<=k;i++)pts.push(C0.clone().addScaledVector(rotAbout(Tdir,a,s*ang*i/k),R));
  return {pts,len:P.distanceTo(T)+R*Math.max(ang,0),T,ang};}
// ---- finger cables ----
const FC=[ // key, spool key, spool side (z), lane z, comb index
 {k:'index',sv:'index',side:-1,lane:13.5,c:2},{k:'middle',sv:'middle',side:1,lane:5.5,c:1},{k:'ringlittle',sv:'ringlittle',side:1,lane:-13.5,c:0},
 {k:'tA',sv:'tA',side:-1,lane:9.5,c:5},{k:'tB',sv:'tB',side:-1,lane:-3,c:4},{k:'tflex',sv:'tflex',side:1,lane:-9.5,c:3}];
const FCN={index:'검지',middle:'중지',ringlittle:'약지·소지 주',tflex:'엄지 MCP',tA:'엄지 CMC A',tB:'엄지 CMC B'};
const PALMZ={index:12.3,middle:4.1,ring:-4.1,little:-11.3};
const RAD={roller:2.5,eye:3,wrist:8}; // wrap radius at each guide type (mm): Ø5 rollers, palm eyelets r3, wrist eyelets/comb saddle r8 (가정)
// forearm + wrist part of a finger cable as [point(world), guide type] list
function foreWrist(fc){const sv=SV[fc.sv];const cb=COMB[fc.c];
  const P=[[W2(fore,sv.xs,sv.ys,sv.zc+fc.side*R_SPC),'spool'],[W2(fore,sv.xs+6,sv.ys,lerp(sv.zc+fc.side*R_SPC,fc.lane,0.25)),'free']].concat(sv.xs+6<-64?[[W2(fore,-62,-16.5,fc.lane),'free']]:[],[[W2(fore,-47,-16.5,fc.lane*0.9),'roller'],
    [W2(fore,-14,cb[0],cb[1]),'wrist'],[W2(wristDevG,0,cb[0],cb[1]),'wrist'],[W2(hand,13,cb[0],cb[1]),'wrist']]);return P;}
function fingerTail(key,P0,s){ // hand-side route of finger `key` from point P0 (world) to its MCP pulley; s=-1 flexor (palmar), +1 return (dorsal)
  const F=FG[key];const pz=PALMZ[key];const y=s<0?-3.2:4.5;
  const pre=[[W2(hand,s<0?41:50,y,pz),'eye'],[W2(F.root,-20,s*5.8,-0.95),'eye']];
  const w=drumWrap(key+(s<0?'_f':'_r'),pre[1][0],F.mcp,V(0,0,-0.95),V(0,0,1),RPUL(key)+0.3,DSIGN[key+(s<0?'_f':'_r')]||1,s<0?115:20);return {pre,w};}
function thumbTail(key,P0){ // thumb cables from the hand eyelet
  if(key==='tflex'){const C=W2(hand,...THUMB.C);const pre=[[W2(hand,26,0.3,10),'eye'],[W2(hand,33,-8,16),'eye'],[C,'eye'],[W2(TH.mc,14,-3,-0.95),'eye']];
    const w=drumWrap('tflex_f',W2(TH.mc,THUMB.Lmc-12,-(RF_T+0.3)*0.7,-0.95),TH.mcpG,V(0,0,-0.95),V(0,0,1),RF_T+0.3,DSIGN.tflex_f||1,90);pre.push([W2(TH.mc,THUMB.Lmc-12,-(RF_T+0.3)*0.7,-0.95),'eye']);return {pre,w};}
  const isA=key==='tA';const ax=TH.ax;const g=isA?TH.root:TH.stB;const c0=isA?ax.A.clone().multiplyScalar(-10):ax.B.clone().multiplyScalar(-5);
  const pre=isA?[[W2(hand,24,0.6,15),'eye']]:[[W2(hand,26,0,13.5),'eye'],[W2(hand,33,-1.5,26),'eye']];const w=drumWrap(key+'_f',pre[pre.length-1][0],g,c0,isA?ax.A:ax.B,R_CMC+0.3,DSIGN[key]||1,100);return {pre,w};}
const DSIGN={};
// ring/little differential (floating pulley in the palm)
const DIFF={x0:32,z:-8.2,shift:0};
// ---- wrist carpi cables ----
const WC=[ // name, screw, role (A pulls when carriage goes proximal), sy, sz
 {n:'손목 줄 손바닥·엄지쪽',w:'P',r:'A',sy:-1,sz:1},{n:'손목 줄 손등·새끼쪽',w:'P',r:'B',sy:1,sz:-1},
 {n:'손목 줄 손바닥·새끼쪽',w:'Q',r:'A',sy:-1,sz:-1},{n:'손목 줄 손등·엄지쪽',w:'Q',r:'B',sy:1,sz:1}];
function wristSide(c){ // guide G (fore) → wheel tangent → anchor on the wheel; returns {pts,len}
  const G=W2(fore,-12,WGY*c.sy,11.3*c.sz);const w=drumWrap('wc'+c.sy+c.sz,G,hand,V(0,0,11.3*c.sz),V(0,0,1),WHEEL.rc,(DSIGN['wc'+c.sy+c.sz]||1),c.sy<0?85:70,8);
  return {G,pts:[G].concat(w.pts),len:w.len};}
function foreSide(c,xc){ // carriage → G (world points) ; B goes over the idler and crosses dorsally
  const z=WS[c.w].z;const G=W2(fore,-12,WGY*c.sy,11.3*c.sz);
  if(c.r==='A'){const Ca=W2(fore,xc+4,-0.8,z),Rd=W2(fore,-19.5,-0.8,z);return {pts:[Ca,Rd,G],len:Ca.distanceTo(Rd)+Rd.distanceTo(G),Ca};}
  const iy=c.w==='P'?11:13;const It=W2(fore,-51,iy+2.5,z),Ib=W2(fore,-51,iy-2.5,z);const X=W2(fore,-28,c.w==='P'?9.2:12.8,0);const Cb=W2(fore,xc-4,7.5,z);
  const arc=[];for(let i=0;i<=6;i++){const a=Math.PI/2+Math.PI*i/6;arc.push(W2(fore,-51+2.5*Math.cos(a),iy+2.5*Math.sin(a),z));}
  return {pts:[G,X].concat(arc,[Cb]),len:G.distanceTo(X)+X.distanceTo(It)+Math.PI*2.5+Ib.distanceTo(Cb),Cb};}
const WST={P:{xc:-35,LA:0,LB:0,slack:0},Q:{xc:-35,LA:0,LB:0,slack:0}};
function solveCarriages(){ // carriage x from cable A (driver); B slack = spring-tensioner stroke
  ['P','Q'].forEach(k=>{const st=WST[k];const cA=WC.find(c=>c.w===k&&c.r==='A'),cB=WC.find(c=>c.w===k&&c.r==='B');
    const wA=wristSide(cA),wB=wristSide(cB);const z=WS[k].z;const Rd=W2(fore,-19.5,-0.8,z);const need=st.LA-wA.len-Rd.distanceTo(wA.G);st.xc=-19.5-4-need;
    st.slack=st.LB-(wB.len+foreSide(cB,st.xc).len);st.wA=wA;st.wB=wB;});}
function initCables(){ // at the rest (zero) pose: anchors, total lengths, drum winding signs
  const save=Object.assign({},S);Object.assign(S,ZERO);setJoints();scene.updateMatrixWorld(true);
  for(const k in DRUM)delete DRUM[k];
  // winding signs: pulling (shorter) must move the joint in + direction
  const sgn=(key,fn,set,inc)=>{DSIGN[key]=1;delete DRUM[key];Object.assign(S,ZERO);setJoints();scene.updateMatrixWorld(true);const l0=fn();Object.assign(S,ZERO,set);setJoints();scene.updateMatrixWorld(true);const l1=fn();
    if(inc?l1<l0:l1>l0)DSIGN[key]=-1;delete DRUM[key];Object.assign(S,ZERO);setJoints();scene.updateMatrixWorld(true);};
  FINGERS.forEach(f=>{sgn(f.key+'_f',()=>fingerTail(f.key,null,-1).w.len,{[f.key]:20});sgn(f.key+'_r',()=>fingerTail(f.key,null,1).w.len,{[f.key]:20},true);});
  sgn('tflex_f',()=>thumbTail('tflex').w.len,{tflex:20});sgn('tflex_r',()=>springPath('tflex').cable.length&&drumWrap('tflex_r',W2(TH.mc,THUMB.Lmc-8,(RF_T+0.3)*0.7,-0.95),TH.mcpG,V(0,0,-0.95),V(0,0,1),RF_T+0.3,DSIGN.tflex_r||1,20).len,{tflex:20},true);
  sgn('tA',()=>thumbTail('tA').w.len,{tA:20});sgn('tB',()=>thumbTail('tB').w.len,{tB:20});
  WC.forEach(c=>{const key='wc'+c.sy+c.sz;sgn(key,()=>wristSide(c).len,c.sy<0?{wflex:20}:{wflex:-20});});
  Object.assign(S,ZERO);setJoints();scene.updateMatrixWorld(true);
  ['P','Q'].forEach(k=>{const st=WST[k];st.xc=WS[k].x0;const cA=WC.find(c=>c.w===k&&c.r==='A'),cB=WC.find(c=>c.w===k&&c.r==='B');
    st.LA=wristSide(cA).len+foreSide(cA,st.xc).len;st.LB=wristSide(cB).len+foreSide(cB,st.xc).len;});
  FL0={};FC.forEach(fc=>{FL0[fc.k]=fingerWristLen(fc);fingerFull(fc);});for(const k of FINGERS.map(f=>f.key).concat(['tflex']))springPath(k);
  Object.assign(S,save);setJoints();scene.updateMatrixWorld(true);}
let FL0={};
// path length with fillets: at each guide of wrap radius R the straight corner is replaced by an arc (len − 2R·tan(α/2) + R·α)
function filletLen(P){let L=0;for(let i=1;i<P.length;i++)L+=P[i][0].distanceTo(P[i-1][0]);const bends=[];
  for(let i=1;i<P.length-1;i++){const a=P[i][0].clone().sub(P[i-1][0]),b=P[i+1][0].clone().sub(P[i][0]);const al=a.angleTo(b);const R=RAD[P[i][1]]||0;
    if(R>0){const cut=R*Math.tan(al/2);L+=-2*cut+R*al;bends.push({t:P[i][1],al,fit:cut<=Math.min(a.length(),b.length())*0.98});}else bends.push({t:P[i][1],al,fit:true});}
  return {L,bends};}
function fingerWristLen(fc){return filletLen(foreWrist(fc)).L;} // forearm spool → hand eyelet (wrist-dependent part)
// efficiency along a finger cable: rollers η each, eyelets/comb e^(−μ·α)
function pathEff(P){const {bends}=filletLen(P);let e=1,turn=0;bends.forEach(b=>{if(b.t==='roller')e*=FRIC.roller;else if(b.t!=='free'&&b.t!=='spool'){e*=Math.exp(-FRIC.mu*b.al);turn+=b.al;}});return {e,turn,bends};}
function fingerFull(fc){ // complete guide list for drawing / efficiency (world)
  const P=foreWrist(fc);let tails=[];
  if(fc.k==='index'||fc.k==='middle'){const t=fingerTail(fc.k,P[P.length-1][0],-1);tails.push({pts:P.map(p=>p[0]).concat(t.pre.map(p=>p[0]),t.w.pts),guides:P.concat(t.pre)});}
  else if(fc.k==='ringlittle'){const pc=W2(hand,DIFF.x0+DIFF.shift,-3.2,DIFF.z);const main=P.map(p=>p[0]).concat([W2(hand,DIFF.x0+DIFF.shift-3,-3.2,DIFF.z)]);
    tails.push({pts:main,guides:P.concat([[pc,'eye']]),main:true});
    ['ring','little'].forEach((k,i)=>{const t=fingerTail(k,pc,-1);const st=W2(hand,DIFF.x0+DIFF.shift,-3.2,DIFF.z+(i?-3:3));tails.push({pts:[st].concat(t.pre.map(p=>p[0]),t.w.pts),guides:P.concat([[pc,'eye']],t.pre),branch:k});});}
  else{const t=thumbTail(fc.k,P[P.length-1][0]);tails.push({pts:P.map(p=>p[0]).concat(t.pre.map(p=>p[0]),t.w.pts),guides:P.concat(t.pre)});}
  return tails;}
// return springs (fingers: palm; thumb MCP: in the metacarpal)
function springPath(key){const F=FG[key];if(F){const t=fingerTail(key,null,1);const disp=F.th[0]*(RPUL(key)+0.3);const pz=PALMZ[key];const x1=20+15+disp;
    return {cable:[W2(hand,x1,4.5,pz)].concat(t.pre.map(p=>p[0]),t.w.pts),spring:[W2(hand,20,4.5,pz),W2(hand,x1,4.5,pz)],ext:disp};}
  const th=TH.th?TH.th[0]:0;const disp=th*(RF_T+0.3);const x1=10+12+disp;const w=drumWrap('tflex_r',W2(TH.mc,THUMB.Lmc-8,(RF_T+0.3)*0.7,-0.95),TH.mcpG,V(0,0,-0.95),V(0,0,1),RF_T+0.3,DSIGN.tflex_r||1,20);
  return {cable:[W2(TH.mc,x1,THSP.y,THSP.z),W2(TH.mc,THUMB.Lmc-8,(RF_T+0.3)*0.7,-0.95)].concat(w.pts),spring:[W2(TH.mc,10,THSP.y,THSP.z),W2(TH.mc,x1,THSP.y,THSP.z)],ext:disp};}
let THSP={y:4,z:1.5}; // v5: moved from z −0.95 (0.03 mm to the CMC-B cable) // thumb MCP return spring line in the metacarpal frame
function helix(a,b,r,turns){const d=b.clone().sub(a);const L=d.length();const u=d.clone().normalize();const p=perpTo(u,V(0,1,0)),q=new THREE.Vector3().crossVectors(u,p);const P=[];
  const n=turns*8;for(let i=0;i<=n;i++){const t=i/n,ang=t*turns*2*Math.PI;P.push(a.clone().addScaledVector(u,t*L).addScaledVector(p,r*Math.cos(ang)).addScaledVector(q,r*Math.sin(ang)));}return P;}
function perpTo(a,hint){const p=new THREE.Vector3().crossVectors(a,hint);if(p.lengthSq()<1e-6)p.crossVectors(a,V(1,0,0));return p.normalize();}
let CABS=null; // built once
function buildCables(){CABS={fing:{},spr:{},wr:{}};
  FC.forEach(fc=>{CABS.fing[fc.k]=fc.k==='ringlittle'?[cabMesh('약지·소지 주 줄','flex'),cabMesh('약지 줄','flex'),cabMesh('소지 줄','flex')]:[cabMesh(FCN[fc.k]+' 줄','flex')];});
  CABS.fing.ringlittle[1].ent=CABS.fing.ringlittle[2].ent=CABS.fing.ringlittle[0].ent='약지·소지 주 줄';
  FINGERS.map(f=>f.key).concat(['tflex']).forEach(k=>{const c=cabMesh((ACTN[k]||k)+' 복귀 줄','wrist',0.4);const s=cabMesh((ACTN[k]||k)+' 복귀 스프링','spring',1.5);s.ent=c.ent=c.name;CABS.spr[k]=[c,s];});
  WC.forEach(c=>{const a=cabMesh(c.n,'wrist',CABLE_W.d/2);CABS.wr[c.n]=a;});}
const ACTN={index:'검지',middle:'중지',ring:'약지',little:'소지',tflex:'엄지 MCP',tA:'엄지 CMC A',tB:'엄지 CMC B'};
function updateCables(full){if(!CABS)return;const vis=explode<0.01;
  // differential carriage: moves with the mean ring/little displacement
  DIFF.shift=clamp(-0.5*(S.ring+S.little)*D2R*(RF+0.3)*0.5,-8,8);diffPul.position.x=DIFF.x0+DIFF.shift;diffPul.updateMatrixWorld();
  FC.forEach(fc=>{const t=fingerFull(fc);t.forEach((tt,i)=>{CABS.fing[fc.k][i].pts=tt.pts;});});
  for(const k in CABS.spr){const sp=springPath(k);CABS.spr[k][0].pts=sp.cable;CABS.spr[k][1].pts=sp.spring;CABS.spr[k][1].ext=sp.ext;}
  solveCarriages();['P','Q'].forEach(k=>{WS[k].car.position.x=WST[k].xc;WS[k].car.updateMatrixWorld();});
  WC.forEach(c=>{const st=WST[c.w];const ws=c.r==='A'?st.wA:st.wB;const fs=foreSide(c,st.xc);CABS.wr[c.n].pts=c.r==='A'?[fs.Ca].concat(ws.pts):fs.pts.slice().reverse().concat(ws.pts.slice(1));});
  if(full!==false)CAB.forEach(c=>{c.m.visible=vis&&c.pts.length>1;if(!c.m.visible)return;
    if(c.kind==='spring'){c.m.geometry.dispose();c.m.geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helix(c.pts[0],c.pts[1],1.2,14)),220,0.3,5,false);}
    else tube(c.m,c.pts,c.r);});}
function update(light){
  explodeList.forEach(([o,b])=>o.position.copy(b));
  setJoints();scene.updateMatrixWorld(true);
  updateCables(!light);
  if(explode>0){explodeList.forEach(([o,b,off])=>o.position.copy(b).addScaledVector(off,explode));scene.updateMatrixWorld(true);}
  if(mode!=='exploded')deformSkin();
  cup.visible=showCup&&explode<0.01;
  if(!light)scheduleChecks();
}
