p=r'C:\Users\a3162\Desktop\humanoid_face\reports\leg3d.html';s=open(p,encoding='utf-8').read()
rep=[
("function insideSkin(p,inset){for(let mi=0;mi<SKINS.length;mi++){const r=nearestSkin(p,null,mi);if(r&&r.depth>=inset&&r.d<160)return true;}return false;}",
"""const REGF={pel:(li,i)=>li===0&&SKINS[0].rest[i*3+1]>780,thigh:(li,i)=>li===0&&SKINS[0].rest[i*3+1]>440&&SKINS[0].rest[i*3+1]<960,
  shank:(li,i)=>(li===0&&SKINS[0].rest[i*3+1]<570)||li===1,foot:(li,i)=>(li===0&&SKINS[0].rest[i*3+1]<150)||li>=1};
function regionOf(o){while(o){if(o===foot)return ['foot'];if(o===shank||o===ankleP)return ['shank'];if(o===thigh||o===patG)return ['thigh'];if(o===pelvis)return ['pel'];o=o.parent;}return ['pel'];}
function insideSkin(p,inset,regs){const f=regs?(li,i)=>regs.some(r=>REGF[r](li,i)):null;
  for(let mi=0;mi<SKINS.length;mi++){if(regs&&mi>=1&&!regs.includes('foot')&&!(mi===1&&regs.includes('shank')))continue;const r=nearestSkin(p,f,mi);if(r&&r.depth>=inset&&r.d<160)return true;}return false;}
function pointInPart(o,p,shrink){if(!o.cyl){const b=obbOf(o);return pointInOBB(b,p,shrink);}
  const l=o.m.worldToLocal(p.clone());const ax=o.cyl;const al=ax==='x'?l.x:ax==='z'?l.z:l.y;const hl=ax==='x'?o.half.x:ax==='z'?o.half.z:o.half.y;
  const rr=ax==='x'?Math.hypot(l.y,l.z):ax==='z'?Math.hypot(l.x,l.y):Math.hypot(l.x,l.z);const sc=(ax==='y'?(o.m.scale.y||1):1);
  return Math.abs(al)*sc<=hl*sc-shrink&&rr<=o.r-shrink;}"""),
("""  else{for(const sx of[-1,1])for(const sy of[-1,1])for(const sz of[-1,1])pts.push(V(sx*h.x,sy*h.y,sz*h.z));}
  return pts.map(p=>o.m.localToWorld(p));}""",
"""  else{const n=[h.x,h.y,h.z].map(v=>Math.max(1,Math.ceil(2*v/(step||1e9))));
    for(let i=0;i<=n[0];i++)for(let j=0;j<=n[1];j++)for(let k=0;k<=n[2];k++){const u=-1+2*i/n[0],v=-1+2*j/n[1],w=-1+2*k/n[2];
      if(Math.abs(u)<1&&Math.abs(v)<1&&Math.abs(w)<1)continue;pts.push(V(u*h.x,v*h.y,w*h.z));}}
  return pts.map(p=>o.m.localToWorld(p));}"""),
("function partPoints(o){const h=o.half,pts=[];","function partPoints(o,step){const h=o.half,pts=[];"),
("const ns=Math.max(1,Math.ceil(2*hl/25));","const ns=Math.max(1,Math.ceil(2*hl*(ax==='y'?1:1)/(step||25)));const na=step?20:16;"),
("    for(let a=0;a<16;a++){const c=Math.cos(a/16*Math.PI*2)*o.r,s=Math.sin(a/16*Math.PI*2)*o.r;\n      for(let k=0;k<=ns;k++)",
 "    for(let a=0;a<na;a++){const c=Math.cos(a/na*Math.PI*2)*o.r,s=Math.sin(a/na*Math.PI*2)*o.r;\n      for(let k=0;k<=ns;k++)"),
("""function partsOverlap(A,B,a,b,tol){
  if(A.cyl&&B.cyl){""","""function partsOverlap(A,B,a,b,tol){
  if(!obbOverlap(a,b,tol))return false;           // broad phase (OBB of the cylinders)
  if(!A.cyl&&!B.cyl)return true;
  const pa=A._pts||(A._pts=partPoints(A,10)),pb=B._pts||(B._pts=partPoints(B,10));
  if(pa.some(p=>pointInPart(B,p,tol))||pb.some(p=>pointInPart(A,p,tol)))return true;
  if(A.cyl&&B.cyl){"""),
("""      if(longA&&longB)return segSegDist(p1,q1,p2,q2)<A.r+B.r-tol;}
    else if(A.half.y>A.r*1.5&&B.half.y>B.r*1.5)return segSegDist(p1,q1,p2,q2)<A.r+B.r-tol;}
  return obbOverlap(a,b,tol);}""","""      if(longA&&longB)return segSegDist(p1,q1,p2,q2)<A.r+B.r-tol;}
    else if(A.half.y>A.r*1.5&&B.half.y>B.r*1.5)return segSegDist(p1,q1,p2,q2)<A.r+B.r-tol;}
  return false;}"""),
("  const ob=OBB.map(obbOf);\n  // C1","  const ob=OBB.map(obbOf);OBB.forEach(o=>o._pts=null);\n  // C1"),
("R.outside=0;const outN=new Set();OBB.forEach(o=>{partPoints(o).forEach(p=>{if(!insideSkin(p,2)){R.outside++;outN.add(o.name);}});});",
 "R.outside=0;const outN=new Set();OBB.forEach(o=>{const rg=o.dynamic?['shank','foot']:regionOf(o.m);partPoints(o).forEach(p=>{if(!insideSkin(p,2,rg)){R.outside++;outN.add(o.name);if(window.DBG2)console.log('OUTP',o.name,p.toArray().map(v=>v.toFixed(0)).join(','));}});});"),
("if(!insideSkin(p,0.8)){R.outside++;outN.add(t.name+' 풀리');","if(!insideSkin(p,0.8,['foot'])){R.outside++;outN.add(t.name+' 풀리');"),
("pts.forEach((p,pi)=>{if(pi%3===0&&!insideSkin(p,0.5))R.shOut++;","pts.forEach((p,pi)=>{if(pi%3===0&&!insideSkin(p,0.5,['shank','foot']))R.shOut++;"),
("['knee','무릎 굽힘',0,140]","['knee','무릎 굽힘',0,130]"),
("['hipAbd','고관절 벌림',-25,45]","['hipAbd','고관절 벌림',-25,35]"),
("SERVOS.forEach(s=>{s.b=rbox(40,38,20,M.servo,shank,V(-22,-67,s.zc),'서보 '+s.n);\n  s.p=rcyl(SERVO.rs,3,M.metal,shank,V(-32,-90,s.zc),'y','서보 풀리 '+s.n);",
 "SERVOS.forEach(s=>{s.b=rbox(40,38,20,M.servo,shank,V(-22,-79,s.zc),'서보 '+s.n);\n  s.p=rcyl(SERVO.rs,3,M.metal,shank,V(-32,-102,s.zc),'y','서보 풀리 '+s.n);"),
("const LIN=[{n:'안쪽',P:V(-18,-100,-18),","const LIN=[{n:'안쪽',P:V(-18,-112,-18),"),
("{n:'바깥쪽',P:V(-18,-100,18),","{n:'바깥쪽',P:V(-18,-112,18),"),
("const S0=SERVOS[o.sv];const a=shank.localToWorld(V(-32,-90,S0.zc+o.side*SERVO.rs));","const S0=SERVOS[o.sv];const a=shank.localToWorld(V(-32,-102,S0.zc+o.side*SERVO.rs));"),
("  const sh=[V(-16,-90,z0),V(-6,-92,lerp(z0,-14,0.4)),V(2,-99,lerp(z0,-14,0.8)+oz*0.3),V(6,-113,-14+oz*0.6),V(8,-150,-13.3+oz*0.6),V(7,-300,-13.6+oz*0.6),V(6,-385,-13.8+oz*0.6)].concat(o.ext?[V(1,-405,-9+oz*0.5),V(-2+ox*0.3,-419,-4+oz*0.6)]:[V(4,-404,-9+oz*0.5),V(2+ox*0.6,-418,-4+oz*0.6)]);",
 "  const sh=[V(-16,-102,z0),V(-6,-104,lerp(z0,-14,0.4)),V(2,-111,lerp(z0,-14,0.8)+oz*0.3),V(6,-126,-14+oz*0.6),V(8,-165,-13.3+oz*0.6),V(7,-300,-13.4+oz*0.6),V(6,-372,-12.6+oz*0.6),V(4,-394,-8+oz*0.5)].concat(o.ext?[V(-2+ox*0.3,-408,-3+oz*0.6)]:[V(1+ox*0.6,-408,-3+oz*0.6)]);"),
("hole(shank,V(3,-106,-14),V(10,13,10));","hole(shank,V(3,-118,-14),V(10,13,10));"),
("if(!o.ext){const st=STOPS[o.k];ft=[V(ox+1,-16,oz),V(5+ox*0.5,-35,-4+oz*0.6),V(24,-50,-8+oz),V(55,-55,lerp(-8+oz,st.z,0.5)),st.clone()];}",
 "if(!o.ext){const st=STOPS[o.k];ft=[V(ox+1,-22,oz),V(6+ox*0.5,-37,-4+oz*0.6),V(22,-50,-8+oz),V(48,-56,lerp(-8+oz,st.z,0.5)),st.clone()];}"),
("ft=[V(6,-9,oz*0.7),V(16,-17,lerp(oz,zs,0.7)),V(30,-24,zs),V(48,-30,lerp(zs,st.z,0.5)),V(66,-34,lerp(zs,st.z,0.85)),st.clone()];}",
 "ft=[V(7,-13,oz*0.7),V(19,-21,lerp(oz,zs,0.7)),V(34,-27,zs),V(52,-32,lerp(zs,st.z,0.5)),V(68,-35,lerp(zs,st.z,0.85)),st.clone()];}"),
("hole(ankleP,V(2,0,-2),V(8,14,8));         // vertical sheath channel through the cross centre",
 "hole(ankleP,V(0,7,0),V(15,8,9));hole(ankleP,V(2,-7,-2),V(9,8,11));  // flared vertical sheath channel through the cross centre"),
("[-1,1].forEach(s=>{rbox(6,32,18,M.pla,foot,V(27*s,-14,0),'발 포크'+(s>0?'앞':'뒤'));","[-1,1].forEach(s=>{rbox(6,s>0?32:24,s>0?18:12,M.pla,foot,V(27*s,s>0?-14:-10,0),'발 포크'+(s>0?'앞':'뒤'));"),
("mtp:[138,-59,-30],yaw0:-4,","mtp:[138,-59,-30],yaw0:-3,"),
("fb:[{a:[0,-4.75],b:[-3.5,4.75],k:0.8}],spread:-0.8}","fb:[{a:[0,-4.75],b:[-3.5,4.75],k:0.8}],spread:0.8}"),
("mtp:[126,-63,8],yaw0:3,","mtp:[126,-63,8],yaw0:-3,"),
("spread:0.35},","spread:-0.35},"),
("mtp:[116,-64,22],yaw0:6,","mtp:[116,-64,22],yaw0:-6,"),
("spread:0.7},","spread:-0.7},"),
("mtp:[102,-65,35],yaw0:11,","mtp:[102,-65,35],yaw0:-10,"),
("spread:1.0},\n];","spread:-1.0},\n];"),
("T.root.rotation.y=(t.yaw0*-1+S.spread*t.spread*-1)*D2R*-1;","T.root.rotation.y=(t.yaw0+S.spread*t.spread)*D2R;"),
("squat:['쪼그려 앉기',{hipFlex:100,knee:125,ankle:25},{f:0.5}],","squat:['쪼그려 앉기',{hipFlex:90,knee:115,ankle:25},{f:0.5}],"),
("const ext=[{hipFlex:120,knee:140,ankle:20},{hipFlex:-20},{hipAbd:45},{hipAbd:-25},{hipRot:40,hipFlex:30},{hipRot:-40,hipFlex:30},{knee:140},{knee:140,hipFlex:60},",
 "const ext=[{hipFlex:120,knee:130,ankle:20},{hipFlex:-20},{hipAbd:35},{hipAbd:-25},{hipRot:40,hipFlex:30},{hipRot:-40,hipFlex:30},{knee:130},{knee:130,hipFlex:60},"),
("const pitchAct=rcyl(50,46,M.dark,rollG,V(0,0,86),'z','고관절 굽힘 구동기',{});","const pitchAct=rcyl(47,44,M.dark,rollG,V(0,0,84),'z','고관절 굽힘 구동기',{});"),
]
for a,b in rep:
    assert a in s, a[:80]
    s=s.replace(a,b)
open(p,'w',encoding='utf-8').write(s)
print('ok')
