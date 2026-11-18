import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from ld import *
# independent: exact segment-triangle intersections of the v2 cable curves with all bone meshes
allb=trimesh.util.concatenate([m for _,_,m in bones if _ not in ()])
labels=np.concatenate([[bn]*len(m.faces) for _,bn,m in bones])
from trimesh.ray.ray_triangle import RayMeshIntersector
R=RayMeshIntersector(allb)
tot=0;multi=0
for a in M['acts']:
    if not a.get('curve'): continue
    C=np.array(a['curve']); o=C[:-1]; d=C[1:]-C[:-1]; L=np.linalg.norm(d,axis=1); d=d/L[:,None]
    loc,ri,ti=R.intersects_location(o,d,multiple_hits=True)
    ok=np.linalg.norm(loc-o[ri],axis=1)<=L[ri]
    n=ok.sum(); bn=sorted(set(labels[ti[ok]]))
    # wall crossings ~ surface hits/2 (enter+exit)
    tot+=n; multi+= (n>2)
    print(f"{a['id']:10s} surface hits {n:3d} (~{n/2:.1f} walls) bones {bn}")
print('total hits',tot,'cables with >1 wall',multi)
