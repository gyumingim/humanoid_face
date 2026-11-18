def ed(p,reps):
    s=open(p,encoding='utf8').read()
    for a,b in reps:
        assert a in s,(p,a[:70]); s=s.replace(a,b)
    open(p,'w',encoding='utf8').write(s)
ed('src/05_kin.js',[
("""      for(let k=0;k<a.length;k+=3){if(!inZone(L.loc[k]))continue;v.set(a[k]-E.x,a[k+1]-E.y,a[k+2]-E.z);if(v.dot(m)<0)continue;const ay=v.dot(yax);if(Math.abs(ay)>32)continue;v.addScaledVector(yax,-ay);const rr=v.length();
        if(rr<ELB_KO&&rr>1e-6){v.multiplyScalar(ELB_KO/rr-1);a[k]+=v.x;a[k+1]+=v.y;a[k+2]+=v.z;}}});}""",
"""      for(let k=0;k<a.length;k+=3){if(!inZone(L.loc[k])||L.loc[k+2]<=0)continue; // anterior skin only (rest-pose side)
        v.set(a[k]-E.x,a[k+1]-E.y,a[k+2]-E.z);const ay=v.dot(yax);if(Math.abs(ay)>34)continue;v.addScaledVector(yax,-ay);
        const vm=v.dot(m);if(vm<0)v.addScaledVector(m,-2*vm); // LBS-collapsed skin that passed behind the hinge is mirrored back to the crease side
        let rr=v.length();if(rr<1e-6){v.copy(m);rr=1;}if(rr<ELB_KO)v.multiplyScalar(ELB_KO/rr);
        a[k]=E.x+v.x+yax.x*ay;a[k+1]=E.y+v.y+yax.y*ay;a[k+2]=E.z+v.z+yax.z*ay;}});}"""),
])
ed('src/02_arm.js',[
("const idl=part(cyl(2.5,3,M.metal,fore,V(-51,10,z),'z',16,undefined,'손목 줄 아이들러 '+k,'part'),0.001);","const idl=part(cyl(2.5,3,M.metal,fore,V(-51,k==='P'?11:13,z),'z',16,undefined,'손목 줄 아이들러 '+k,'part'),0.001);"),
("[1,-1].forEach(s=>{box(10,3,8,M.alu,fore,V(-5,s*12,0),'손목 포크'+(s>0?'+':'-'),'struct');});","[1,-1].forEach(s=>{box(6,3,8,M.alu,fore,V(-6,s*12,0),'손목 포크'+(s>0?'+':'-'),'struct');});"),
])
ed('src/03_hand.js',[("box(3,6,10,M.pla,hand,V(12,0,0),'손 줄 아일릿판','struct');","box(2,5,9,M.pla,hand,V(13,0,0),'손 줄 아일릿판','struct');")])
ed('src/06_cables.js',[("[W2(hand,12,cb[0],cb[1]),'wrist']]);return P;}","[W2(hand,13,cb[0],cb[1]),'wrist']]);return P;}")])
ed('src/09_report.js',[("for(let q=0;q<14;q++)starts.push","for(let q=0;q<40;q++)starts.push"),("for(let it=0;it<5;it++){const st=8/(it+1);","for(let it=0;it<7;it++){const st=8/(it+1);")])
