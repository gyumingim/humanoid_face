def ed(p,reps):
    s=open(p,encoding='utf8').read()
    for a,b in reps:
        assert a in s,(p,a[:70]); s=s.replace(a,b)
    open(p,'w',encoding='utf8').write(s)
ed('src/05_kin.js',[
("        const vm=v.dot(m);if(vm<0)v.addScaledVector(m,-2*vm); // LBS-collapsed skin that passed behind the hinge is mirrored back to the crease side",
 "        const vm=v.dot(m);if(vm<0)v.addScaledVector(m,-2*vm); // LBS-collapsed skin that passed behind the hinge is mirrored back to the crease side"),
("        a[k]=E.x+v.x+yax.x*ay;a[k+1]=E.y+v.y+yax.y*ay;a[k+2]=E.z+v.z+yax.z*ay;}});}",
 """        a[k]=E.x+v.x+yax.x*ay;a[k+1]=E.y+v.y+yax.y*ay;a[k+2]=E.z+v.z+yax.z*ay;}
      // posterior (olecranon) side: stretched LBS skin kept ≥ ELB_KP from the hinge axis (covers hub r12, pulley r16 + skin)
      for(let k=0;k<a.length;k+=3){if(!inZone(L.loc[k])||L.loc[k+2]>0)continue;v.set(a[k]-E.x,a[k+1]-E.y,a[k+2]-E.z);const ay=v.dot(yax);if(Math.abs(ay)>34)continue;v.addScaledVector(yax,-ay);const rr=v.length();
        if(rr<ELB_KP&&rr>1e-6){v.multiplyScalar(ELB_KP/rr);a[k]=E.x+v.x+yax.x*ay;a[k+1]=E.y+v.y+yax.y*ay;a[k+2]=E.z+v.z+yax.z*ay;}}});
    ELB.E=E;ELB.m=m;ELB.n=n;ELB.yax=yax;}else ELB.E=null;"""),
("const ELB={comp:0,raw:0};const ELB_KO=20;","const ELB={comp:0,raw:0};const ELB_KO=20,ELB_KP=22;"),
])
s=open('src/05_kin.js',encoding='utf8').read()
# the original block closes with '}});}' after flatten loop; ensure structure: find "if(S.elbow>20&&mode!=='exploded'){" exists
assert "if(S.elbow>20&&mode!=='exploded'){" in s
ed('src/07_check.js',[
("const FORE_BODIES=/아래팔|손목링|캐리지|^손$/;",
"""const FORE_BODIES=/아래팔|손목링|캐리지|^손$/;
function sdUA(p){const l=rotG.worldToLocal(p.clone());if(l.x<-14||l.x>335)return 99;const e=envAt(UA_KEYS,l.x);const r=Math.hypot(l.y,l.z);if(r<1e-6)return -Math.min(e.a,e.b);const k=Math.pow(Math.pow(Math.abs(l.z)/e.a,UA_N)+Math.pow(Math.abs(l.y)/e.b,UA_N),1/UA_N);return r-r/k;}
// elbow region (upper arm, yoke, proximal forearm): analytic skin = union of the two limb envelopes, cut by the 135° contact plane,
// with the crease kept ELB_KO (anterior) / ELB_KP (posterior) from the hinge axis. The LBS mesh folds here, so nearest-vertex tests give garbage.
function sdElbow(p,side){let s=Math.min(sdUA(p),sdFore(p));if(!ELB.E)return s;const v=p.clone().sub(ELB.E);const ay=v.dot(ELB.yax);v.addScaledVector(ELB.yax,-ay);const rr=v.length();const vm=v.dot(ELB.m),d=v.dot(ELB.n);
  if(vm>0){if(rr>ELB_KO){if(side<0)s=Math.max(s,d);else if(side>0)s=Math.max(s,-d);}else s=Math.max(s,rr-ELB_KO);}
  return s;}"""),
("const mg=marginFor(o,isF,_v);let s=FORE_BODIES.test(o.body)?sdFore(_v):99;\n    ","const mg=marginFor(o,isF,_v);const elb=/위팔|팔꿈치요크/.test(o.body)?-1:0;let s=FORE_BODIES.test(o.body)?sdFore(_v):99;\n    if(elb||o.body==='아래팔'){const se=sdElbow(_v,elb?-1:1);if(elb){w=Math.max(w,se+mg);continue;}const l=fore.worldToLocal(_v.clone());if(l.x<-150){w=Math.max(w,Math.max(Math.min(s,se),se)+mg);continue;}}\n    "),
])
