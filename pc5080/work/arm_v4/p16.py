def ed(p,reps):
    s=open(p,encoding='utf8').read()
    for a,b in reps:
        assert a in s,(p,a[:70]); s=s.replace(a,b)
    open(p,'w',encoding='utf8').write(s)
ed('src/06_cables.js',[
("const F=FG[key];const pz=PALMZ[key];const y=s<0?-3.2:3.2;\n  const pre=[[W2(hand,s<0?41:47,y,pz),'eye'],","const F=FG[key];const pz=PALMZ[key];const y=s<0?-3.2:4.5;\n  const pre=[[W2(hand,s<0?41:50,y,pz),'eye'],"),
("const pz=PALMZ[key];const x1=16+16+disp;\n    return {cable:[W2(hand,x1,3.2,pz)].concat(t.pre.map(p=>p[0]),t.w.pts),spring:[W2(hand,16,3.2,pz),W2(hand,x1,3.2,pz)],ext:disp};}",
 "const pz=PALMZ[key];const x1=20+15+disp;\n    return {cable:[W2(hand,x1,4.5,pz)].concat(t.pre.map(p=>p[0]),t.w.pts),spring:[W2(hand,20,4.5,pz),W2(hand,x1,4.5,pz)],ext:disp};}"),
("const s=cabMesh((ACTN[k]||k)+' 복귀 스프링','spring',1.8);","const s=cabMesh((ACTN[k]||k)+' 복귀 스프링','spring',1.5);"),
("c.m.geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helix(c.pts[0],c.pts[1],1.5,14)),220,0.3,5,false);","c.m.geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helix(c.pts[0],c.pts[1],1.2,14)),220,0.3,5,false);"),
("const pre=[[W2(hand,30,-1,12),'eye'],[C,'eye'],","const pre=[[W2(hand,30,-0.5,12),'eye'],[C,'eye'],"),
("  const pre=[isA?[W2(hand,24,1,15),'eye']:[W2(hand,26,0,13.5),'eye']];","  const pre=[isA?[W2(hand,24,0.6,15),'eye']:[W2(hand,26,0,13.5),'eye']];"),
])
ed('src/02_arm.js',[("const RSPR={F0:3.0,k:0.35,name:'손바닥 안 복귀 인장 스프링 Ø3.6 (초기 3 N, 0.35 N/mm, 행정 13 mm — 가정)'};","const RSPR={F0:3.0,k:0.35,name:'손바닥 안 복귀 인장 스프링 Ø3 (자유 길이 15, 초기 3 N, 0.35 N/mm, 행정 ~14 mm = 90% — 가정, 수명 확인 필요)'};")])
