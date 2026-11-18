import sys; sys.path.insert(0,sys.argv[1]); from ld import *
from scipy.spatial import cKDTree
from collections import defaultdict
def stl(p):
    d=np.fromfile(p,dtype=np.dtype([('n','<f4',3),('v','<f4',(3,3)),('a','<u2')]),offset=84); return d['v'].astype(float)
class Solid:
    def __init__(s,v,h=3.0):
        s.v=v; s.h=h; s.lo=v.reshape(-1,3).min(0); s.hi=v.reshape(-1,3).max(0)
        yz=v[:,:,1:]; mn=np.floor((yz.min(1)-s.lo[1:])/h).astype(int); mx=np.floor((yz.max(1)-s.lo[1:])/h).astype(int)
        s.cells=defaultdict(list)
        for t in range(len(v)):
            for a in range(mn[t,0],mx[t,0]+1):
                for b in range(mn[t,1],mx[t,1]+1): s.cells[(a,b)].append(t)
        s.cells={k:np.array(x) for k,x in s.cells.items()}
    def contains(s,P):
        P=np.atleast_2d(P)+np.array([0,1.37e-4,2.11e-4]); r=np.zeros(len(P),bool)
        for i,p in enumerate(P):
            if (p<s.lo).any() or (p>s.hi).any(): continue
            k=tuple(np.floor((p[1:]-s.lo[1:])/s.h).astype(int)); ts=s.cells.get(k)
            if ts is None: continue
            T=s.v[ts]; a,b,c=T[:,0],T[:,1],T[:,2]
            d=(b[:,1]-a[:,1])*(c[:,2]-a[:,2])-(c[:,1]-a[:,1])*(b[:,2]-a[:,2])
            ok=np.abs(d)>1e-12; dd=np.where(ok,d,1)
            u=((p[1]-a[:,1])*(c[:,2]-a[:,2])-(c[:,1]-a[:,1])*(p[2]-a[:,2]))/dd
            w=((b[:,1]-a[:,1])*(p[2]-a[:,2])-(p[1]-a[:,1])*(b[:,2]-a[:,2]))/dd
            hit=ok&(u>=0)&(w>=0)&(u+w<=1); x=a[:,0]+u*(b[:,0]-a[:,0])+w*(c[:,0]-a[:,0])
            r[i]=(np.sum(hit&(x>p[0]))%2)==1
        return r
R=ROOT+'build/print_v3/'
MS={k:Solid(stl(R+k+'.stl')) for k in ['lid','face','base','mandible']}
# self-test: volume by monte carlo for lid
rng=np.random.default_rng(0)
for k in ['lid','mandible']:
    m=MS[k]; P=rng.uniform(m.lo,m.hi,(20000,3)); f=m.contains(P).mean(); print('selftest',k,'MC volume cm3',round(f*np.prod(m.hi-m.lo)/1000,1),flush=True)
def incran(P): return MS['lid'].contains(P)|MS['face'].contains(P)|MS['base'].contains(P)
SRV=[a for a in ACT if a.get('srv')]; byid={a['id']:a for a in ACT}
def dense(p,h=0.5):
    d=np.linalg.norm(np.diff(p,axis=0),axis=1); s=np.r_[0,np.cumsum(d)]; t=np.arange(0,s[-1],h); return np.c_[[np.interp(t,s,p[:,k]) for k in range(3)]].T
print('--- sheath: centreline pts (0.5 mm) inside printed STL; and tube wall (r=1.25, 8 dirs) inside')
tot=0; totw=0; nb=0; rows=[]
for i,c in enumerate(CAB):
    if not c['ok']: continue
    q=dense(cpts(i)); n=int(incran(q).sum())
    # tube wall samples
    tg=np.gradient(q,axis=0); tg/=np.linalg.norm(tg,axis=1)[:,None]+1e-12
    e1=np.cross(tg,[0.3,0.5,0.81]); e1/=np.linalg.norm(e1,axis=1)[:,None]+1e-12; e2=np.cross(tg,e1)
    W=np.vstack([q[::2]+1.25*(np.cos(a)*e1[::2]+np.sin(a)*e2[::2]) for a in np.arange(8)*np.pi/4]); nw=int(incran(W).sum())
    n2=0
    if c['frame']=='mand': q2=dense(cpts(i,True)); n2=int(MS['mandible'].contains(q2).sum())
    tot+=n+n2; totw+=nw
    if n+n2>0 or nw>0: rows.append(f"{c['act']}{c['sign']:+d}: centre {n}+{n2} pts ({(n+n2)*0.5:.0f} mm), wall {nw}/{len(W)}")
print(' total centreline pts in solid',tot,'(=%.0f mm)'%(tot*0.5),' wall pts in solid',totw); print('  '+'\n  '.join(rows),flush=True)
print('--- jaw rod vs printed STL')
for s in 'LR':
    a=byid['jaw_'+s]; r=J['jawrod'][s]; Q=np.array(r['Q']); sh=np.array(a['srv']['shaft'])
    for k in (0,0.3,0.6,0.87):
        th=r['dir']*k*np.deg2rad(a['deg']); H=sh+hornu(a,th)*a['horn']
        ps=np.arange(-15,76,0.1); v=np.array([np.linalg.norm(H-rotV(Q,p)[0])-r['L0'] for p in ps]); z=np.where(np.sign(v[:-1])!=np.sign(v[1:]))[0]; ph=ps[z[0]]
        Qw=rotV(Q,ph)[0]; P=H+np.outer(np.linspace(0.02,0.98,150),Qw-H)
        print(f'  {s} servo {np.rad2deg(th):5.1f} jaw {ph:4.1f}: rod pts in cranium STL {int(incran(P).sum())}/150, in mandible STL(rotated) {int(MS["mandible"].contains(rotV(P,-ph)).sum())}/150',flush=True)
print('--- servo boxes 9^3 inside STL (checked box) and real MG90S height 32.5 (추정) top slab')
g=np.linspace(-0.5,0.5,9); G=np.array([[i,j,k] for i in g for j in g for k in g])
for a in SRV:
    c,ex,ey,ez,d=srvframe(a); P=c+np.outer(G[:,0]*d[0],ex)+np.outer(G[:,1]*d[1],ey)+np.outer(G[:,2]*d[2],ez)
    n=int(incran(P).sum())
    if n: print('  ',a['id'],'pts in solid',n)
print('  servo done',flush=True)
u=rng.normal(size=(2000,3)); u/=np.linalg.norm(u,axis=1)[:,None]
for s in 'LR':
    for rr in (12.0,13.0,14.5,15.8):
        P=eyeC[s]+u*rr; print(f'  eye {s} sphere r={rr}: pts inside cranium STL {int(incran(P).sum())}/2000',flush=True)
mv=MS['mandible'].v.reshape(-1,3); mv=mv[rng.choice(len(mv),8000,replace=False)]
for ph in (0,9,18,27):
    P=rotV(mv,ph); print(f'  mandible STL verts rotated {ph} deg inside cranium STL: {int(incran(P).sum())}/8000',flush=True)
# mount cylinders (drawn Ø6) vs sheaths, other servos
allq=[(c['act'],dense(cpts(i))) for i,c in enumerate(CAB) if c['ok']]
al=np.vstack([q for _,q in allq]); own=np.concatenate([[a]*len(q) for a,q in allq]); ts=cKDTree(al)
hit=[]
for a in SRV:
    m=a['srv'].get('mount')
    if not m: continue
    A0,B0=np.array(m['a']),np.array(m['b']); P=A0+np.outer(np.linspace(0,1,40),B0-A0)
    sh=sorted({own[j] for l in ts.query_ball_point(P,3+1.25) for j in l}); sv=[b['id'] for b in SRV if b is not a and inbox(b,P,3.0).any()]
    if sh or sv: hit.append(f"{a['id']} mount(L={np.linalg.norm(B0-A0):.0f}): sheath {sh} servo {sv}")
print('--- mounts (Ø6 cylinder) intersecting sheaths / other servo boxes:',len(hit)); print('  '+'\n  '.join(hit))
