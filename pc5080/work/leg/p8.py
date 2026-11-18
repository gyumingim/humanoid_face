p=r'C:\Users\a3162\Desktop\humanoid_face\reports\leg3d.html';s=open(p,encoding='utf-8').read()
rep=[
("].concat(o.ext?[V(-3+ox*0.3,-408,-3+oz*0.6),V(-6+ox*0.5,-419,-1+oz*0.8)]:[V(1+ox*0.6,-408,-3+oz*0.6)]);",
 "].concat([V(1+ox*0.6,-408,-3+oz*0.6)]);"),
("ft=[V(6,-11,oz*0.8),V(16,-19,lerp(oz,zs,0.6)),V(30,-26,zs),V(48,-31,lerp(zs,st.z,0.5)),V(66,-35,lerp(zs,st.z,0.85)),st.clone()];}",
 "ft=[V(4+ox*0.3,-14,oz),V(11,-23,lerp(oz,zs,0.6)),V(22,-27.5,zs),V(36,-31,zs),V(52,-34,lerp(zs,st.z,0.5)),V(68,-36,lerp(zs,st.z,0.85)),st.clone()];}"),
("hole(ankleP,V(2,-7,-2),V(9,8,11));","hole(ankleP,V(2,-7,0),V(11,8,13));"),
("hole(ankleP,V(13,-5,0),V(11,8,20));       // forward channel for extensor sheaths\n",""),
("mtp:[138,-59,-30],yaw0:-3,railZ:4.6,linkZ:1.3,pr:7,","mtp:[138,-59,-30],yaw0:-3,railZ:4.6,linkZ:1.3,pr:6.5,"),
("TOES.forEach((t,i)=>{const head=V(t.mtp[0]-5,t.mtp[1]-1,t.mtp[2]);","TOES.forEach((t,i)=>{const head=V(t.mtp[0]-6,t.mtp[1]-2,t.mtp[2]);"),
("const f=1-(c<0?0.65:0.45)*c*c*sstep(48,92,y);","const f=1-(c<0?0.8:0.45)*c*c*sstep(48,92,y);"),
]
for a,b in rep:
    assert a in s, a[:80]
    s=s.replace(a,b)
open(p,'w',encoding='utf-8').write(s)
print('ok')
