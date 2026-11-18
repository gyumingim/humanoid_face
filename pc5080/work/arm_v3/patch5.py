import os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'src'))
def rd(p): return open(p,encoding='utf-8').read()
def wr(p,s): open(p,'w',encoding='utf-8').write(s)
def rep(p,pairs):
    s=rd(p)
    for a,b in pairs:
        if a not in s: print('MISSING',p,a[:90]); continue
        s=s.replace(a,b)
    wr(p,s)
rep('02_arm.js',[
("let THUMB={C:[22,-13,24],Lmc:42,L:[31,25],rS:[12.2,10.6,9.8],rB:[6.2,5.2,4.4],fb:{a:[-2.5,-5.2],b:[-6.5,3]},\n  aA:{az:0,el:-25},bAng:0,d0:{az:38,el:-18},roll:-55};",
 "// CMC position/axes from a random + local search (search.js, 400+800 candidates): worst normalised pad gap; see progress notes\nlet THUMB={C:[39.7,-11.5,19.9],Lmc:42.2,L:[34.1,27.5],rS:[12.2,10.6,9.8],rB:[6.2,5.2,4.4],fb:{a:[-2.5,-5.2],b:[-6.5,3]},\n  aA:{az:-13.9,el:29.6},bAng:90,d0:{az:31.1,el:-31.1},roll:116.5};"),
("const TORSO_KEYS=[{x:-92,a:30,b:30},{x:-85,a:82,b:50},{x:-76,a:120,b:72},{x:-40,a:128,b:92},{x:60,a:128,b:108},",
 "const TORSO_KEYS=[{x:-92,a:30,b:30},{x:-85,a:90,b:50},{x:-76,a:150,b:72},{x:-40,a:152,b:92},{x:40,a:150,b:104},{x:95,a:128,b:108},"),
("const DIFF={};[[-1,'굴곡'],[1,'신전']].forEach(([s,n])=>{const x=s<0?-99:-89,z=27;","const DIFF={};[[-1,'굴곡'],[1,'신전']].forEach(([s,n])=>{const x=s<0?-99:-89,z=24;"),
("const flexG=new THREE.Group();world.add(flexG);","const flexG=new THREE.Group();world.add(flexG);flexG.userData.parentBody=torso;"),
])
s=rd('02_arm.js')
s=s.replace("label('손목 카르단 틀 (7075 알루미늄, 속으로 시스 14줄)',wristDevG,V(0,FRAME.hy,0));",
"label('손목 카르단 틀 (7075 알루미늄, 속으로 시스 14줄)',wristDevG,V(0,FRAME.hy,0));\n// carpi cable rollers on the frame (keep the wrist moment arm at large flexion)\nconst WR=[[1,1],[1,-1],[-1,1],[-1,-1]].map(([sy,sz])=>{const r=part(cyl(2,4,M.metal,wristDevG,V(0,14.2*sy,15*sz),'z',12,undefined,'손목 줄 롤러'+sy+sz,'part'),0.001);box(4,2.6,3,M.alu,wristDevG,V(0,(FRAME.hy+0.4)*sy,15*sz+(sz>0?-3.6:3.6)),'롤러 받침'+sy+sz,'struct');return r;});")
wr('02_arm.js',s)
rep('04_skin.js',[("x=x*54;y=y>0?y*58:y*54;z=z>0?z*48:z*55;","x=x*54;y=y>0?y*58:y*54;z=z>0?z*64:z*55;")])
rep('05_kin.js',[
("  if(key==='tB'){const p=ax.B.clone().multiplyScalar(10).addScaledVector(ax.A,-16).add(perpTo(ax.B,ax.A).multiplyScalar(s*3.5));return [TH.root,p,ax.A.clone()];}\n  const p=ax.A.clone().multiplyScalar(-26).add(perpTo(ax.A,V(0,1,0)).multiplyScalar(s*R_CMC));return [hand,p.add(V(...THUMB.C)),ax.A.clone()];",
 "  const C=V(...THUMB.C);const u=C.clone().sub(V(0,-2,6)).normalize();const w=perpTo(u,V(0,1,0));\n  if(key==='tB')return [TH.root,u.clone().multiplyScalar(-15).addScaledVector(w,s*3),u.clone()];\n  return [hand,C.clone().addScaledVector(u,-21).addScaledVector(w,s*3).add(V(0,2,0)),u.clone()];"),
])
rep('07_check.js',[
("function adjacent(a,b){if(!a.node||!b.node)return false;return a.node.parent&&(bodyNode(a.node)===b.node||bodyNode(b.node)===a.node||a.node===b.node);}",
 "function pBody(n){return n.userData.parentBody||bodyNode(n);}\nfunction adjacent(a,b){if(!a.node||!b.node)return false;return pBody(a.node)===b.node||pBody(b.node)===a.node||a.node===b.node;}"),
])
rep('08_analysis.js',[
("  GC.c=GC.frac*jointLoads(false,false)[0].t;Object.assign(S,save);",
 "  GC.c=GC.frac*jointLoads(false,false)[0].t;const t1=jointLoads(true,false)[0].t;GC.c=-GC.c;const t2=jointLoads(true,false)[0].t;if(t1<t2)GC.c=-GC.c;Object.assign(S,save);"),
])
s=rd('06_cables.js')
old=s[s.index("const WCAB="):s.index("function carpiLen(w)")]
new="""const WCAB=[[-1,1,'wP'],[1,-1,'wP'],[-1,-1,'wQ'],[1,1,'wQ']].map(([sy,sz,k])=>({sy,sz,k,name:'손목 줄 '+(sy<0?'손바닥':'손등')+(sz>0?'·엄지쪽':'·새끼쪽'),nFore:4,
  path(){const sv=SV[k];const zt=sv.zc+sz*sv.rs;const P=[V(sv.xs,sv.py,zt),V(sv.xs+8,sv.py,zt)];if(Math.sign(sv.py)!==sy)P.push(V(-60,sv.py*0.4,sz*(k==='wP'?26:28.5)));P.push(V(-36,sy*17,sz*(Math.sign(sv.py)!==sy?24:15)),V(-20,sy*15.5,sz*15));this.nFore=P.length;P.push(V(0,sy*16.95,sz*15),V(26,sy*10.5,sz*15));return P;},
  world(){const p=this.path();const n=p.length;return p.map((q,i)=>i<n-2?fore.localToWorld(q.clone()):i===n-2?wristDevG.localToWorld(q.clone()):hand.localToWorld(q.clone()));}}));
"""
s=s.replace(old,new)
s=s.replace("function carpiLen(w){const p=w.path();const n=p.length;return fore.localToWorld(p[n-2].clone()).distanceTo(hand.localToWorld(p[n-1].clone()));}",
 "function carpiLen(w){const W=w.world();const n=W.length;const G=W[n-3],R=W[n-2],B=W[n-1];const fr=wristDevG.localToWorld(V(0,0,0));\n  // roller acts only when the straight line would pass inside it (cable wraps); otherwise straight\n  const dir=B.clone().sub(G);const t=clamp(R.clone().sub(G).dot(dir)/dir.lengthSq(),0,1);const C=G.clone().addScaledVector(dir,t);const rad=R.clone().sub(fr);const cRad=C.clone().sub(fr);\n  const ax=V(0,0,1).transformDirection(wristDevG.matrixWorld);rad.addScaledVector(ax,-rad.dot(ax));cRad.addScaledVector(ax,-cRad.dot(ax));\n  return cRad.length()<rad.length()?G.distanceTo(R)+R.distanceTo(B):G.distanceTo(B);}")
s=s.replace("  WCAB.forEach(w=>{w.c.pts=w.path().map((p,i)=>i<w.nFore?fore.localToWorld(p):hand.localToWorld(p));});","  WCAB.forEach(w=>{w.c.pts=w.world();});")
wr('06_cables.js',s)
print('ok')
