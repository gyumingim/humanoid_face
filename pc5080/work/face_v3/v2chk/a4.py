import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from ld import *
from scipy.spatial import cKDTree
np.set_printoptions(precision=1,suppress=True)
def wind(V,F,P):
    out=np.zeros(len(P)); A_,B_,C_=V[F[:,0]],V[F[:,1]],V[F[:,2]]
    for i,p in enumerate(P):
        a,b,c=A_-p,B_-p,C_-p
        la,lb,lc=np.linalg.norm(a,axis=1),np.linalg.norm(b,axis=1),np.linalg.norm(c,axis=1)
        num=np.einsum('ij,ij->i',a,np.cross(b,c)); den=la*lb*lc+np.einsum('ij,ij->i',a,b)*lc+np.einsum('ij,ij->i',b,c)*la+np.einsum('ij,ij->i',c,a)*lb
        out[i]=np.arctan2(num,den).sum()/(2*np.pi)
    return out
E=skin.edges_unique; L0=np.linalg.norm(base[E[:,0]]-base[E[:,1]],axis=1)
used=np.unique(skinT)
fn0=np.cross(base[skinT[:,1]]-base[skinT[:,0]],base[skinT[:,2]]-base[skinT[:,0]])
UT=np.arange(17039,19247); LT=np.arange(19247,21451)
print('upper teeth bbox',base[UT].min(0),base[UT].max(0)); print('lower teeth bbox',base[LT].min(0),base[LT].max(0))
tU=cKDTree(base[UT]); d,_=tU.query(base[LT]); print('neutral upper-lower teeth min dist',d.min(),'n<0.3',(d<0.3).sum())
for k,v in PRE.items():
    P=v['P']; L=np.linalg.norm(P[E[:,0]]-P[E[:,1]],axis=1); r=L/np.maximum(L0,1e-6)
    fn=np.cross(P[skinT[:,1]]-P[skinT[:,0]],P[skinT[:,2]]-P[skinT[:,0]]); flip=(np.einsum('ij,ij->i',fn,fn0)<0).sum()
    # teeth outside skin
    tv=np.r_[UT[::6],LT[::6]]; front=tv[P[tv,2]>75]
    sk=trimesh.Trimesh(P[:SK],skinT,process=False)
    cp,dist,tid=trimesh.proximity.closest_point(sk,P[front]); w=wind(P[:SK],skinT,P[front])
    out=(np.abs(w)<0.5)&(dist>0.5)
    # upper incisor edge vs lips
    ui=UT[np.abs(P[UT,0])<6]; li=LT[np.abs(P[LT,0])<6]
    ulip=P[LM[62],1]; llip=P[LM[66],1]
    # eyelid vs eyeball
    lidn=0;deep=0
    for s in 'LR':
        dd=np.linalg.norm(P[:SK]-eyeC[s],axis=1); lidn+=(dd<16.0).sum(); deep=max(deep,16.23-dd.min())
    print(f"{k:9s} edge stretch max {r.max():.2f} p99.9 {np.percentile(r,99.9):.2f} min {r.min():.2f} flips {flip} | teeth(front) outside skin {out.sum()}/{len(front)} maxd {dist[out].max() if out.any() else 0:.1f} | upper incisor edge y {P[ui,1].min():.1f} upper-lip inner y {ulip:.1f} lower-lip inner y {llip:.1f} lower incisor top y {P[li,1].max():.1f} | skin verts inside eyeball {lidn} depth {deep:.1f}")
# skin vs bone under deformation (cranium only)
BS=[]
for part,bn,m in bones:
    if part=='mandible': continue
    p,_=trimesh.sample.sample_surface(m,int(m.area)+100); BS.append(np.vstack([p,m.vertices]))
tC=cKDTree(np.vstack(BS))
face=used[(base[used,2]>30)&(base[used,1]>-80)]
for k in ('neutral','smile','frown','pucker','blink','allpos','allneg'):
    d,_=tC.query(PRE[k]['P'][face]); print(k,'skin-cranium dist: min',d.min().round(2),'n<1.5mm',(d<1.5).sum(),'n<2.5',(d<2.5).sum())
d,_=tC.query(base[face]); thin=face[d<2.5]; print('neutral thin (<2.5) region bbox',base[thin].min(0),base[thin].max(0))
for part,bn,m in bones:
    mm=m.copy(); mm.merge_vertices(); print(part,bn,'merged watertight',mm.is_watertight,'bodies',len(mm.split(only_watertight=False)) if len(mm.faces)<30000 else '?', 'vol' ,round(mm.volume/1000,1) if mm.is_watertight else '-')
# crossbar vs mouth
A0=np.array([a for a in M['acts'] if a['id']=='jaw'][0]['A0']); xs=np.linspace(-38,38,39); bar=np.c_[xs,np.full(39,A0[1]),np.full(39,A0[2])]
for nm,(lo,hi) in (('socket',(11248,13294)),('gums/tongue',(14062,17039)),('teeth',(17039,21451))):
    d,_=cKDTree(base[lo:hi]).query(bar); print('crossbar vs',nm,'min',d.min().round(1), 'bbox',base[lo:hi].min(0),base[lo:hi].max(0))
sd=wind(base[:SK],skinT,bar[::6]); print('crossbar winding',sd.round(2))
# wJaw sanity
print('wJaw chin',wJ[LM[8]],'lower lip',wJ[LM[57]],'upper lip',wJ[LM[51]],'corner',wJ[LM[54]],'under chin',wJ[used[(np.abs(base[used,0])<3)&(base[used,1]<-85)&(base[used,2]>40)]].round(2)[:10])
