import sys; sys.path.insert(0,sys.argv[1]); from ld import *
from scipy.spatial import cKDTree
src=open(sys.argv[1]+'/a6b.py',encoding='utf-8').read().split("R=ROOT+'build/print_v3/'")[0].split('from collections import defaultdict')[1]
from collections import defaultdict
exec(src)
R=ROOT+'build/print_v3/'
V={k:stl(R+k+'.stl') for k in ['lid','face','base','mandible']}
MS={k:Solid(V[k]) for k in ['lid','face','base']}
def incran(P): return MS['lid'].contains(P)|MS['face'].contains(P)|MS['base'].contains(P)
inC,gC=occ(J['occC'],'occC')
def dense(p,h=0.5):
    d=np.linalg.norm(np.diff(p,axis=0),axis=1); s=np.r_[0,np.cumsum(d)]; t=np.arange(0,s[-1],h); return np.c_[[np.interp(t,s,p[:,k]) for k in range(3)]].T
cv=np.vstack([V[k].reshape(-1,3) for k in ['lid','face','base']]); cv=np.unique(cv.round(2),axis=0); tk=cKDTree(cv)
Lv=0;Ls=0;deep=[];nrun=0
for i,c in enumerate(CAB):
    if not c['ok']: continue
    q=dense(cpts(i)); a=inC(q); b=incran(q); Lv+=a.sum()*0.5; Ls+=b.sum()*0.5
    if b.any():
        d,_=tk.query(q[b]); deep.append(d)
        # distance from in-solid points to nearest modelled channel axis
        runs=c.get('runs') or []
        if runs:
            dm=np.full(b.sum(),1e9)
            for r in runs:
                p0,p1=np.array(r[0]),np.array(r[1]); v=p1-p0; t=np.clip(((q[b]-p0)@v)/(v@v),0,1); dm=np.minimum(dm,np.linalg.norm(q[b]-(p0+np.outer(t,v)),axis=1))
            nrun+=int((dm>1.7).sum())
deep=np.concatenate(deep)
print(f'sheath length inside pre-channel voxels {Lv:.0f} mm; inside final STL {Ls:.0f} mm ({100*Ls/max(Lv,1):.0f}%)')
print('in-STL centreline pts: distance to nearest STL surface vertex: median %.2f p90 %.2f max %.2f ; pts deeper than 1.25 mm: %d (%.0f mm)'%(np.median(deep),np.percentile(deep,90),deep.max(),(deep>1.25).sum(),(deep>1.25).sum()*0.5))
print('in-STL pts farther than channel radius 1.7 from every modelled channel axis:',nrun,'of',len(deep))
mv=V['mandible'].reshape(-1,3); mv=np.unique(mv.round(2),axis=0); rng=np.random.default_rng(1); mv=mv[rng.choice(len(mv),8000,replace=False)]
for ph in (0,9,18,27):
    P=rotV(mv,ph); b=incran(P); d,_=tk.query(P[b]); 
    print(f'mandible {ph:2d} deg: verts inside cranium STL {b.sum()}/8000; depth median {np.median(d):.2f} p90 {np.percentile(d,90):.2f} max {d.max():.2f}; deeper than 1.0 mm: {(d>1.0).sum()}; centroid of deep pts {P[b][d>1.0].mean(0).round(0) if (d>1.0).any() else None}')
    dd,_=tk.query(P); print(f'      mandible verts within 0.3 mm of cranium surface: {(dd<0.3).sum()}/8000, within 1.0: {(dd<1.0).sum()}')
