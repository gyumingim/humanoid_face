p='C:/Users/a3162/Desktop/humanoid_face/reports/leg3d.html';s=open(p,encoding='utf-8').read()
R=[
# A: inverse-skinning consistency by level adjacency (not only by distance)
("    if(x*x+y*y+z*z>0.36)continue;const d=-sdSkin(_q.x,_q.y,_q.z);",
 "    const lw=Math.round(clamp(w[1],0,1)*(NL-1));if(x*x+y*y+z*z>0.36&&!(w[0]===J&&Math.abs(lw-l)<=1))continue;const d=-sdSkin(_q.x,_q.y,_q.z);"),
# B: ring narrower in z, upper forks outside the ring
("bx(12,24,-10,10,-24,24,M.alu,ankleP,'거골 링 앞',{grp:'ring'});bx(-24,-12,-10,10,-24,24,M.alu,ankleP,'거골 링 뒤',{grp:'ring'});\nbx(-12,12,-10,10,-24,-12,M.alu,ankleP,'거골 링 안',{grp:'ring'});bx(-12,12,-10,10,12,24,M.alu,ankleP,'거골 링 밖',{grp:'ring'});",
 "bx(12,24,-10,10,-20,20,M.alu,ankleP,'거골 링 앞',{grp:'ring'});bx(-24,-12,-10,10,-20,20,M.alu,ankleP,'거골 링 뒤',{grp:'ring'});\nbx(-12,12,-10,10,-20,-10.5,M.alu,ankleP,'거골 링 안',{grp:'ring'});bx(-12,12,-10,10,10.5,20,M.alu,ankleP,'거골 링 밖',{grp:'ring'});"),
("bx(-12,12,-372,-344,-27,-20,M.alu,shank,'안쪽 포크 위',{grp:'forkM'});","bx(-12,12,-372,-344,-27,-21,M.alu,shank,'안쪽 포크 위',{grp:'forkM'});"),
("bx(-12,12,-372,-344,20,27,M.alu,shank,'바깥 포크 위',{grp:'forkL'});","bx(-12,12,-372,-344,21,27,M.alu,shank,'바깥 포크 위',{grp:'forkL'});"),
("cyl(5,13,M.steel,shank,V(0,-LS,24*s),'z',n);","cyl(5,18,M.steel,shank,V(0,-LS,21*s),'z',n);"),
("label('거골 링 (속 빈 십자: 핀 4개는 바깥, 가운데 Ø24 통로)',ankleP,V(0,14,0));","label('거골 링 (속 빈 십자: 핀 4개는 바깥, 가운데 24×21 통로)',ankleP,V(0,14,0));"),
("const Mr=F*17;rows.push(['거골 링 막대 Al7075 12×20 (그림)',`${fmt(F,0)} N × 17 mm`,Mr/(12*20*20/6),","const Mr=F*17;rows.push(['거골 링 막대 Al7075 9.5×20 (그림, 가장 얇은 쪽)',`${fmt(F,0)} N × 17 mm`,Mr/(9.5*20*20/6),"),
# F: metatarsal 1 shorter, yoke smaller swing, coupler/rocker higher
("TOES.forEach((t,i)=>{const head=V(t.mtp[0]-6*FX,t.mtp[1]-(i===0?2:0),t.mtp[2]);","TOES.forEach((t,i)=>{const head=V(t.mtp[0]-(i===0?11:6*FX),t.mtp[1]-(i===0?2:0),t.mtp[2]);"),
("box(3,2,2,M.steel,root,V(-6,ti===0?-9.5:-5.5,0),t.name+' 벌림 요크',{grp:G0});","box(3,2,2,M.steel,root,V(-3.5,ti===0?-9.5:-5.5,0),t.name+' 벌림 요크',{grp:G0});"),
("T.root.localToWorld(V(-6,r.k==='t1'?-9.5:-5.5,0))","T.root.localToWorld(V(-3.5,r.k==='t1'?-9.5:-5.5,0))"),
("zC:43,zR:36};","zC:43,zR:41};"),
("cyl(5,14,M.steel,shank,V(R_S.x,R_S.y,KL.zR),'z','로커 핀');","cyl(5,20,M.steel,shank,V(R_S.x,R_S.y,KL.zR-2),'z','로커 핀');"),
]
for a,b in R:
  n=s.count(a)
  assert n>=1,a[:70]
  s=s.replace(a,b)
s=s.replace("T.root.localToWorld(V(-3.5,r.k==='t1'?-9.5:-5.5,0))","T.root.localToWorld(V(-3.5,r.k==='t1'?-9.5:-5.5,0))")
# E: mirrored standing left leg as rigid parts
a="function prepCollision(){scene.updateMatrixWorld(true);PAIRS_DYN=[];STATIC_OVL=[];PARTS.forEach(p=>partCache(p));"
b="""const LEFT=[];   // left leg standing (mirror of the right leg at rest) — rigid copies for C13
function buildLeft(){scene.updateMatrixWorld(true);PARTS.forEach(p=>{if(p.ghost)return;const o=new THREE.Object3D();o.matrixAutoUpdate=false;o.matrix.multiplyMatrices(MIRROR,p.m.matrixWorld);o.matrixWorld.copy(o.matrix);
  const q=Object.assign({},p,{m:o,name:'왼다리 '+p.name,grp:null,dyn:false,left:true,_S:null,_I:null});LEFT.push(q);});}
function prepCollision(){scene.updateMatrixWorld(true);PAIRS_DYN=[];STATIC_OVL=[];PARTS.forEach(p=>partCache(p));"""
assert s.count(a)==1;s=s.replace(a,b)
# pairs with left parts: every right part vs every left part (sphere-culled at run time)
a="    if(frameOf(a)===frameOf(b)&&!a.dyn&&!b.dyn){const r=pairOverlap(a,b,true);if(r)STATIC_OVL.push(a.name+'↔'+b.name+' '+r.d.toFixed(1));}else PAIRS_DYN.push([a,b]);}}"
b="    if(frameOf(a)===frameOf(b)&&!a.dyn&&!b.dyn){const r=pairOverlap(a,b,true);if(r)STATIC_OVL.push(a.name+'↔'+b.name+' '+r.d.toFixed(1));}else PAIRS_DYN.push([a,b]);}\n  LEFT.forEach(q=>partCache(q));PAIRS_LEFT=[];PARTS.forEach(a=>{if(a.ghost)return;LEFT.forEach(q=>PAIRS_LEFT.push([a,q]));});}\nlet PAIRS_LEFT=[];\nfunction leftCheck(){const out=new Set();for(const [a,q] of PAIRS_LEFT){if(a._c.distanceTo(q._c)>a._R+q._R)continue;const r=pairOverlap(a,q,true);if(r)out.add(a.name);}return [...out];}"
assert s.count(a)==1;s=s.replace(a,b)
a="  R.mid=[];PARTS.forEach(p=>{if(p.ghost)return;partCache(p);if(p._c.z+p._R<MIDZ+0.5)return;let n=0;for(const q of p._S){_v2.copy(q).applyMatrix4(p._W);if(_v2.z<MIDZ)n++;}if(n)R.mid.push(p.name);});"
b="  R.mid=leftCheck();"
assert s.count(a)==1;s=s.replace(a,b)
a="poseRigid();const rc=rigidCheck();const md=midQuick();"
b="poseRigid();const rc=rigidCheck();const md=leftCheck();"
assert s.count(a)==1;s=s.replace(a,b)
a="updateCables();scene.updateMatrixWorld(true);\nprepCollision();"
b="updateCables();scene.updateMatrixWorld(true);\nbuildLeft();prepCollision();"
assert s.count(a)==1;s=s.replace(a,b)
s=s.replace("'C13 몸 중심선 넘음 (왼다리와 충돌)'","'C13 왼다리(서 있는 거울)와 부품 겹침'")
s=s.replace("'같은 자세의 거울 다리 기준. 다른 자세 조합은 무작위 점검에서.'","'왼다리는 서기 자세의 거울 복사본(부품 196개 전부). 두 다리 모두 움직이는 조합은 안 봄.'")
s=s.replace("pairs['중심선:'+x]","pairs['왼다리:'+x]")
open(p,'w',encoding='utf-8').write(s);print('ok')
