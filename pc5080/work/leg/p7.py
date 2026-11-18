p=r'C:\Users\a3162\Desktop\humanoid_face\reports\leg3d.html';s=open(p,encoding='utf-8').read()
rep=[
# ankle blend: front/back of the ankle follow the foot less (skin folds instead of collapsing onto the fork/rods)
("    if(y>=462)return [J_KNEE,sstep(552,462,y)];if(y>=128)return [J_KNEE,1];return [J_ANK,sstep(128,64,y),y<70];}",
 "    if(y>=462)return [J_KNEE,sstep(552,462,y)];if(y>=128)return [J_KNEE,1];\n  const e=legEnv(y);const c=(v.x-e.xc)/Math.max(1,Math.hypot(v.x-e.xc,v.z-e.zc));const f=1-(c<0?0.65:0.45)*c*c*sstep(48,92,y);\n  return [J_ANK,sstep(128,64,y)*f,y<70];}"),
# trunk side of the cut is inside the body
("  if(p.z<zMinLeg(p.y)+inset)return false;\n","  if(p.y<850&&p.z<zMinLeg(p.y)+inset)return false;\n"),
# fuller foot top, higher forefoot
("const sv=v<0?-Math.pow(-v,0.42):Math.pow(v,0.85);","const sv=v<0?-Math.pow(-v,0.42):Math.pow(v,0.6);"),
("[105,41],[130,32],[152,25]];","[105,42],[130,34],[152,26]];"),
("TOES.forEach((t,i)=>{const head=V(t.mtp[0]-4,t.mtp[1]+1,t.mtp[2]);","TOES.forEach((t,i)=>{const head=V(t.mtp[0]-5,t.mtp[1]-1,t.mtp[2]);"),
# wider talus top slot (U channel)
("hole(ankleP,V(0,7,0),V(15,8,9));","hole(ankleP,V(0,7,0),V(20,8,9));"),
# smoother extensor route through the cross centre
("].concat(o.ext?[V(-2+ox*0.3,-408,-3+oz*0.6)]:[V(1+ox*0.6,-408,-3+oz*0.6)]);",
 "].concat(o.ext?[V(-3+ox*0.3,-408,-3+oz*0.6),V(-6+ox*0.5,-419,-1+oz*0.8)]:[V(1+ox*0.6,-408,-3+oz*0.6)]);"),
("ft=[V(7,-13,oz*0.7),V(19,-21,lerp(oz,zs,0.7)),V(34,-27,zs),V(52,-32,lerp(zs,st.z,0.5)),V(68,-35,lerp(zs,st.z,0.85)),st.clone()];}",
 "ft=[V(6,-11,oz*0.8),V(16,-19,lerp(oz,zs,0.6)),V(30,-26,zs),V(48,-31,lerp(zs,st.z,0.5)),V(66,-35,lerp(zs,st.z,0.85)),st.clone()];}"),
# bend radius over a 20 mm chord
("for(let i=2;i<pts.length-2;i++){const a=pts[i-2],b=pts[i],c=pts[i+2];","for(let i=4;i<pts.length-4;i++){const a=pts[i-4],b=pts[i],c=pts[i+4];"),
]
for a,b in rep:
    assert a in s, a[:80]
    s=s.replace(a,b)
open(p,'w',encoding='utf-8').write(s)
print('ok')
