import sys,os,numpy as np,trimesh
from scipy.interpolate import RBFInterpolator
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from objio import *
from wind import winding
R=os.path.abspath(sys.argv[1]); OUT=os.path.abspath(sys.argv[2]); os.makedirs(OUT,exist_ok=True)
V,VT,F,FT,M=load_obj(R+'/ict/generic_neutral_mesh.obj')
SC=np.array([150/158.2,230/233.0,190/194.5])*10
H=V*SC
tri=[]
for f in F:
    if max(f)>11247: continue
    for i in range(1,len(f)-1): tri.append([f[0],f[i],f[i+1]])
skin=trimesh.Trimesh(H[:11248],np.array(tri),process=False)
N=skin.vertex_normals
BONES={'FJ3200':'frontal','FJ3274':'parietal_L','FJ3380':'parietal_R','FJ3309':'occipital','FJ3281':'temporal_L','FJ3386':'temporal_R',
'FJ3394':'sphenoid','FJ3199':'ethmoid','FJ3287':'zygomatic_L','FJ3392':'zygomatic_R','FJ3269':'maxilla_L','FJ3375':'maxilla_R',
'FJ3272':'nasal_L','FJ3378':'nasal_R','FJ3265':'lacrimal_L','FJ3371':'lacrimal_R','FJ3273':'palatine_L','FJ3379':'palatine_R',
'FJ3263':'concha_L','FJ3369':'concha_R','FJ3395':'vomer','FJ3289':'mandible'}
def bpm(fj):
    m=trimesh.load(R+'/bp3d/skull/%s.obj'%fj,process=False,force='mesh')
    v=m.vertices; m.vertices=np.c_[v[:,0],v[:,2],-v[:,1]]; m.invert() if False else None
    return m
B={n:bpm(f) for f,n in BONES.items()}
def cat(names): return np.vstack([B[n].vertices for n in names])
mid=lambda P,w=3: P[np.abs(P[:,0])<w]
# skull landmarks
L={}
vault=cat(['parietal_L','parietal_R','frontal']); L['vertex']=vault[vault[:,1].argmax()]
nas=cat(['nasal_L','nasal_R']); nas=mid(nas,3); L['nasion']=nas[nas[:,1].argmax()]
fr=mid(B['frontal'].vertices,3); g=fr[(fr[:,1]>L['nasion'][1]+5)&(fr[:,1]<L['nasion'][1]+30)]; L['glabella']=g[g[:,2].argmax()]
oc=mid(B['occipital'].vertices,4); L['opistho']=oc[oc[:,2].argmin()]
side=cat(['parietal_L','temporal_L','parietal_R','temporal_R'])
L['euryonL']=side[side[:,0].argmax()]; L['euryonR']=side[side[:,0].argmin()]
md=B['mandible'].vertices; mm=mid(md,4); L['menton']=mm[mm[:,1].argmin()]
s=md[md[:,0]>25]; L['gonionL']=s[(-s[:,1]-s[:,2]).argmax()]; s=md[md[:,0]<-25]; L['gonionR']=s[(-s[:,1]-s[:,2]).argmax()]
mx=mid(cat(['maxilla_L','maxilla_R']),4); lo=mx[mx[:,1]<mx[:,1].min()+6]; L['prosthion']=lo[lo[:,2].argmax()]
up=mm[mm[:,1]>mm[:,1].max()-8]; L['infradent']=up[up[:,2].argmax()]
eL=trimesh.load(R+'/bp3d/skull/FJ1317.obj',process=False,force='mesh').vertices; eL=np.c_[eL[:,0],eL[:,2],-eL[:,1]]
cL=(eL.min(0)+eL.max(0))/2; L['eyeL']=cL; L['eyeR']=cL*np.array([-1,1,1])
# skin targets (point, thickness along -normal)
Hm=H[:11248]
def midS(P,idx,w=2.5): k=np.abs(P[:,0])<w; return idx[k]
ids=np.arange(11248)
T={}
def vt(i,t): return H[i]-N[i]*t
i=midS(Hm,ids); T['vertex']=vt(i[Hm[i,1].argmax()],6)
ey=H[21451:22221]; eyec=(ey.min(0)+ey.max(0))/2
k=i[(Hm[i,1]>eyec[1]-5)&(Hm[i,1]<eyec[1]+15)&(Hm[i,2]>0)]; inas=k[Hm[k,2].argmin()]; T['nasion']=vt(inas,6.5)
k=i[(Hm[i,1]>Hm[inas,1]+5)&(Hm[i,1]<Hm[inas,1]+30)&(Hm[i,2]>0)]; T['glabella']=vt(k[Hm[k,2].argmax()],5.5)
k=i[(Hm[i,1]>10)&(Hm[i,1]<90)]; T['opistho']=vt(k[Hm[k,2].argmin()],6)
k=ids[(Hm[:,1]>40)&(Hm[:,1]<100)]; T['euryonL']=vt(k[Hm[k,0].argmax()],6); T['euryonR']=vt(k[Hm[k,0].argmin()],6)
T['menton']=vt(966,7); T['gonionL']=vt(2608,12); T['gonionR']=vt(367,12)
inc=H[18067:18143]; ye=inc[:,1].min()+11; pt=inc[np.abs(inc[:,1]-ye)<1.5]; pt=pt[pt[:,2].argmax()]; T['prosthion']=pt+np.array([0,0,-1.0])
inc=H[20263:20349]; ye=inc[:,1].max()-9; pt=inc[np.abs(inc[:,1]-ye)<1.5]; pt=pt[pt[:,2].argmax()]; T['infradent']=pt+np.array([0,0,-1.0])
T['eyeL']=eyec; T['eyeR']=eyec*np.array([-1,1,1])
keys=[k for k in L.keys() if k not in ('menton','gonionL','gonionR','infradent')]; S=np.array([L[k] for k in keys]); D=np.array([T[k] for k in keys])
for k in keys: print('%-10s skull %s  target %s'%(k,L[k].round(1),T[k].round(1)))
# affine LSQ
A=np.c_[S,np.ones(len(S))]; X,_,_,_=np.linalg.lstsq(A,D,rcond=None)
aff=lambda P: np.c_[P,np.ones(len(P))]@X
res=D-aff(S); print('affine residual mm',np.linalg.norm(res,axis=1).round(1)); print('affine matrix\n',X.T.round(3))
U,s,Vt=np.linalg.svd(X[:3]); print('scales',s.round(3))
rbf=RBFInterpolator(aff(S),res,kernel='thin_plate_spline',smoothing=2.0)
warp=lambda P: (lambda Q: Q+rbf(Q))(aff(P))
print('after rbf residual',np.linalg.norm(D-warp(S),axis=1).round(1))
for k in ('menton','gonionL','gonionR','infradent'): print('mandible lm',k,'warped',warp(L[k][None])[0].round(1),'target',T[k].round(1))
md=B['mandible'].vertices
c=md[md[:,1]>md[:,1].max()-12]
for sg in (1,-1):
  cc=c[c[:,0]*sg>20]; cc=cc[cc[:,1]>cc[:,1].max()-6]; print('condyle',sg,warp(cc.mean(0)[None])[0].round(1))

W={n:warp(m.vertices) for n,m in B.items()}
allv=np.vstack(list(W.values()))
print('skull bbox',allv.min(0).round(1),allv.max(0).round(1))
# thickness
closed=skin.copy(); trimesh.repair.fill_holes(closed); print('watertight',closed.is_watertight)
sk=trimesh.Trimesh(skin.vertices,skin.faces).simplify_quadric_decimation(face_count=6000) if hasattr(skin,'simplify_quadric_decimation') and False else closed
for n in W:
    P=W[n][::6]; ins=np.abs(winding(closed.vertices,closed.faces,P,100))>0.5; cp,dist,tid=trimesh.proximity.closest_point(skin,P)
    print('%-12s outside %5.2f%%  mindist(inside) %.1f  p50 %.1f'%(n,100*(~ins).mean(),dist[ins].min(),np.percentile(dist,50)))
cp,dist,tid=trimesh.proximity.closest_point(skin,allv[::5])
inside=skin.ray.contains_points(allv[::5]) if False else None
sgn=np.einsum('ij,ij->i',allv[::5]-cp,skin.face_normals[tid])
print('signed dist (neg=inside skin) percentiles',np.percentile(sgn,[0,1,5,50,95,99,100]).round(1),'n outside',(sgn>-1.0).sum())
np.savez(OUT+'/fit.npz',X=X,S=S,D=D,keys=keys,**{'b_'+n:W[n] for n in W})
for n,m in B.items():
    trimesh.Trimesh(W[n],m.faces,process=False).export(OUT+'/bone_%s.ply'%n)
