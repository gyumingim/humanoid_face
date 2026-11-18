import sys; sys.path.insert(0,sys.argv[1]); from ld import *
import trimesh
from scipy.spatial import cKDTree
R=ROOT+'build/print_v3/'
MS={k:trimesh.load(R+k+'.stl',process=True) for k in ['lid','face','base','mandible']}
def inside(k,P):
    m=MS[k]; P=np.atleast_2d(P); r=np.zeros(len(P),bool); b=m.bounds
    ok=np.all((P>b[0])&(P<b[1]),axis=1)
    if ok.any(): r[ok]=m.contains(P[ok])
    return r
def incran(P): return inside('lid',P)|inside('face',P)|inside('base',P)
SRV=[a for a in ACT if a.get('srv')]; byid={a['id']:a for a in ACT}
# 1 sheaths: centreline points every ~1 mm inside printed solids?
print('--- sheath centreline points inside printed STL (should be 0 if channels are really cut)',flush=True)
tot=0;bad=[]
for i,c in enumerate(CAB):
    if not c['ok']: continue
    p=cpts(i); d=np.linalg.norm(np.diff(p,axis=0),axis=1); s=np.r_[0,np.cumsum(d)]; t=np.arange(0,s[-1],1.0); q=np.c_[[np.interp(t,s,p[:,k]) for k in range(3)]].T
    n=int(incran(q).sum()); n2=0
    if c['frame']=='mand':
        p2=cpts(i,True); d=np.linalg.norm(np.diff(p2,axis=0),axis=1); s=np.r_[0,np.cumsum(d)]; t=np.arange(0,s[-1],1.0); q2=np.c_[[np.interp(t,s,p2[:,k]) for k in range(3)]].T
        n2=int(inside('mandible',q2).sum())
    # tube wall: 6 points at radius 1.25 around a few centre points -> wall clearance in channel (r 1.7)
    tot+=n+n2
    if n+n2: bad.append((c['act'],c['sign'],n,n2))
print(' cables with centreline inside solid:',bad,'total pts',tot,flush=True)
# 2 jaw rod over sweep
print('--- jaw rod vs printed STL',flush=True)
for s in 'LR':
    a=byid['jaw_'+s]; r=J['jawrod'][s]; Q=np.array(r['Q']); sh=np.array(a['srv']['shaft'])
    for k in (0,0.5,0.9):
        th=r['dir']*k*np.deg2rad(a['deg']); H=sh+hornu(a,th)*a['horn']
        ps=np.arange(-15,76,0.1); v=np.array([np.linalg.norm(H-rotV(Q,p)[0])-r['L0'] for p in ps]); z=np.where(np.sign(v[:-1])!=np.sign(v[1:]))[0]; ph=ps[z[0]]
        Qw=rotV(Q,ph)[0]; P=H+np.outer(np.linspace(0.02,0.98,120),Qw-H)
        print(f'  {s} servo {np.rad2deg(th):5.1f} jaw {ph:4.1f}: rod pts in cranium STL {int(incran(P).sum())}/120, in mandible STL {int(inside("mandible",rotV(P,-ph)).sum())}/120 (Q end is on mandible)',flush=True)
# 3 servo boxes vs STL
print('--- servo box 7^3 grid inside STL solids',flush=True)
g=np.linspace(-0.5,0.5,7); G=np.array([[i,j,k] for i in g for j in g for k in g])
for a in SRV:
    c,ex,ey,ez,d=srvframe(a); P=c+np.outer(G[:,0]*d[0],ex)+np.outer(G[:,1]*d[1],ey)+np.outer(G[:,2]*d[2],ez)
    n=int(incran(P).sum())
    # real MG90S height incl. output boss ~32.5 along +ez from bottom: extra slab
    if n: print('  ',a['id'],n)
print('  done',flush=True)
# 4 eyeball R=12 (+1 clearance) sphere pts vs face STL
u=np.random.default_rng(0).normal(size=(1500,3)); u/=np.linalg.norm(u,axis=1)[:,None]
for s in 'LR':
    for rr in (12.0,13.0,15.2):
        P=eyeC[s]+u*rr; print(f'  eye {s} sphere r={rr}: pts inside cranium STL {int(incran(P).sum())}/1500',flush=True)
# 5 mandible sweep vs cranium
mv=MS['mandible'].vertices; mv=mv[np.random.default_rng(1).choice(len(mv),6000,replace=False)]
for ph in (0,9,18,27):
    P=rotV(mv,ph); print(f'  mandible STL verts rotated {ph} deg inside cranium STL: {int(incran(P).sum())}/6000',flush=True)
# 6 malar sheath end vs skin
skin=base[:SK]; tk=cKDTree(skin)
for i,c in enumerate(CAB):
    if c['kind']!='plate': continue
    E=np.array(c['E']); d,j=tk.query(E); dep=(skin[j]-E)@nrm0[j]
    if dep<1.25 or d<1.25: print(f"  sheath end {c['act']}{c['sign']:+d}: nearest skin vertex {d:.1f} mm, normal depth {dep:.1f}")
