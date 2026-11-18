def ed(p,reps):
    s=open(p,encoding='utf8').read()
    for a,b in reps:
        assert a in s,(p,a[:70]); s=s.replace(a,b)
    open(p,'w',encoding='utf8').write(s)
ed('src/03_hand.js',[
("  const root=new THREE.Group();root.position.set(...f.mcp);root.rotation.y=f.yaw*D2R;hand.add(root);root.userData.joint=null;root.userData.finger=true;",
 "  const root=new THREE.Group();root.position.set(...f.mcp);root.rotation.y=f.yaw*D2R;hand.add(root);root.userData.joint=null;root.userData.finger=true;root.userData.fkey=f.key;"),
])
ed('src/02_arm.js',[
("const ELB_BELT=16/13; // elbow belt reduction 16:13","const ELB_BELT=1; // v4: elbow belt 1:1 (pulleys r14, keeps the elbow pulley inside the skin)"),
("part(cyl(13,5,M.metal,rotG,V(150,27,0),'y',32,undefined,'벨트 풀리(소)','part'),0);\n(function(){const c1=[150,0],r1=13,c2=[UA_LEN,HE],r2=16;",
 "part(cyl(14,5,M.metal,rotG,V(150,27,0),'y',32,undefined,'벨트 풀리(구동)','part'),0);\n(function(){const c1=[150,0],r1=14,c2=[UA_LEN,HE],r2=14;"),
("part(cyl(16,5,M.metal,elbowG,V(0,27,0),'y',40,undefined,'팔꿈치 풀리','part'),0);","part(cyl(14,5,M.metal,elbowG,V(0,27,0),'y',40,undefined,'팔꿈치 풀리','part'),0);"),
("label('팔꿈치 QDD + 벨트 16:13',elbAct,V(0,0,40));","label('팔꿈치 QDD + 벨트 1:1',elbAct,V(0,0,40));"),
])
ed('src/11_main.js',[("· 팔꿈치: ${ACTS.RS02.name} + 벨트 16:13,","· 팔꿈치: ${ACTS.RS02.name} + 벨트 1:1 (풀리 r14),")])
ed('src/07_check.js',[
("function sdUA(p){const l=rotG.worldToLocal(p.clone());if(l.x<-14||l.x>335)return 99;const e=envAt(UA_KEYS,l.x);const r=Math.hypot(l.y,l.z);if(r<1e-6)return -Math.min(e.a,e.b);const k=Math.pow(Math.pow(Math.abs(l.z)/e.a,UA_N)+Math.pow(Math.abs(l.y)/e.b,UA_N),1/UA_N);return r-r/k;}",
 """function sdUA(p){const l=rotG.worldToLocal(p.clone());if(l.x<-14||l.x>335)return 99;const e=envAt(UA_KEYS,l.x);const r=Math.hypot(l.y,l.z);if(r<1e-6)return -Math.min(e.a,e.b);const kb=1+uaBump(l.x,Math.atan2(l.y/e.b,l.z/e.a))/Math.max(e.a,e.b);const k=Math.pow(Math.pow(Math.abs(l.z)/(e.a*kb),UA_N)+Math.pow(Math.abs(l.y)/(e.b*kb),UA_N),1/UA_N);return r-r/k;}
// fingers / thumb: union of per-phalanx tubes with the drawn skin radius (LBS folds at flexed joints make nearest-vertex tests unreliable)
function tubeSd(g,p,x0,x1,Rf){const l=g.worldToLocal(p.clone());const x=clamp(l.x,x0,x1);const dx=l.x-x;const [ry,rz]=Rf(x);const r=Math.hypot(l.y,l.z);const c=r>1e-6?l.z/r:1,s=r>1e-6?l.y/r:0;const R=1/Math.sqrt((c/rz)**2+(s/ry)**2);
  return dx===0?r-R:Math.hypot(dx,Math.max(r,0))-R;}
function thumbSkinR(x){const L=[THUMB.Lmc,THUMB.L[0],THUMB.L[1]],r=THUMB.rS;let base;if(x<L[0])base=lerp(15.5,r[1]*1.05,sstep(-4,L[0],x));else if(x<L[0]+L[1])base=lerp(r[1],r[2]*1.02,(x-L[0])/L[1])-0.4*Math.sin(Math.PI*(x-L[0])/L[1]);else base=lerp(r[2],r[2]*0.93,(x-L[0]-L[1])/L[2]);return [base*0.88,base];}
function sdFingerKey(p,key){const F=FG[key],f=F.f;const L=f.L;const R=x=>fingerSkinR(f,x);
  return Math.min(tubeSd(F.root,p,-16,0,x=>R(Math.min(x,0))),tubeSd(F.mcp,p,0,L[0],x=>R(x)),tubeSd(F.pip,p,0,L[1],x=>R(L[0]+x)),tubeSd(F.dip,p,0,L[2],x=>R(L[0]+L[1]+x)));}
function sdThumbA(p){const L=[THUMB.Lmc,THUMB.L[0],THUMB.L[1]];return Math.min(tubeSd(TH.mc,p,4,L[0],x=>thumbSkinR(x)),tubeSd(TH.mcpG,p,0,L[1],x=>thumbSkinR(L[0]+x)),tubeSd(TH.ip,p,0,L[2],x=>thumbSkinR(L[0]+L[1]+x)));}
function fingerKeyOf(o){let a=o.m.parent;while(a){if(a.userData.fkey)return a.userData.fkey;a=a.parent;}const f=FINGERS.find(f=>o.body.startsWith(f.name));return f?f.key:null;}"""),
("      let s=FORE_BODIES.test(o.body)?sdFore(_v):99;for(const C of covs){",
 "      if(isF){const fk=fingerKeyOf(o);const pal=get('palm');let s=/엄지/.test(o.body)?sdThumbA(_v):fk?sdFingerKey(_v,fk):99;if(pal)s=Math.min(s,sdCover(pal,_v));w=Math.max(w,s+mg);continue;}\n      let s=FORE_BODIES.test(o.body)?sdFore(_v):99;for(const C of covs){"),
])
