import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from scipy.interpolate import RBFInterpolator
H,VT,F,FT,M=load_head()
skin=trimesh.Trimesh(H[:11248],tri_of(F,0,11248),process=False)
N=skin.vertex_normals
B={}
for f,n in BONES.items(): B[n]=bp_raw(f)
def cat(names): return np.vstack([B[n][0] for n in names])
mid=lambda P,w=3: P[np.abs(P[:,0])<w]
L={}
vault=cat(['parietal_L','parietal_R','frontal']); L['vertex']=vault[vault[:,1].argmax()]
nas=mid(cat(['nasal_L','nasal_R']),3); L['nasion']=nas[nas[:,1].argmax()]
fr=mid(B['frontal'][0],3); g=fr[(fr[:,1]>L['nasion'][1]+5)&(fr[:,1]<L['nasion'][1]+30)]; L['glabella']=g[g[:,2].argmax()]
oc=mid(B['occipital'][0],4); L['opistho']=oc[oc[:,2].argmin()]
side=cat(['parietal_L','temporal_L','parietal_R','temporal_R'])
L['euryonL']=side[side[:,0].argmax()]; L['euryonR']=side[side[:,0].argmin()]
mx=mid(cat(['maxilla_L','maxilla_R']),4); lo=mx[mx[:,1]<mx[:,1].min()+6]; L['prosthion']=lo[lo[:,2].argmax()]
eL,_=bp_raw('FJ1317'); cL=(eL.min(0)+eL.max(0))/2; L['eyeL']=cL; L['eyeR']=cL*np.array([-1,1,1])
zy=cat(['zygomatic_L']); L['zygL']=zy[zy[:,0].argmax()]; zy=cat(['zygomatic_R']); L['zygR']=zy[zy[:,0].argmin()]
md=B['mandible'][0]; mm=mid(md,4)
L['menton']=mm[mm[:,1].argmin()]; up=mm[mm[:,1]>mm[:,1].max()-8]; L['infradent']=up[up[:,2].argmax()]
ids=np.arange(11248); Hm=H[:11248]
def vt(i,t): return H[i]-N[i]*t
im=ids[np.abs(Hm[:,0])<2.5]
T={}
T['vertex']=vt(im[Hm[im,1].argmax()],6)
ey=H[21451:22221]; eyec=(ey.min(0)+ey.max(0))/2
k=im[(Hm[im,1]>eyec[1]-5)&(Hm[im,1]<eyec[1]+15)&(Hm[im,2]>0)]; inas=k[Hm[k,2].argmin()]; T['nasion']=vt(inas,6.5)
k=im[(Hm[im,1]>Hm[inas,1]+5)&(Hm[im,1]<Hm[inas,1]+30)&(Hm[im,2]>0)]; T['glabella']=vt(k[Hm[k,2].argmax()],5.5)
k=im[(Hm[im,1]>10)&(Hm[im,1]<90)]; T['opistho']=vt(k[Hm[k,2].argmin()],6)
k=ids[(Hm[:,1]>55)&(Hm[:,1]<120)]; T['euryonL']=vt(k[Hm[k,0].argmax()],6); T['euryonR']=vt(k[Hm[k,0].argmin()],6)
inc=H[18067:18143]; ye=inc[:,1].min()+11; pt=inc[np.abs(inc[:,1]-ye)<1.5]; pt=pt[pt[:,2].argmax()]; T['prosthion']=pt+np.array([0,0,-1.0])
T['eyeL']=eyec; T['eyeR']=eyec*np.array([-1,1,1])
# zygion skin: lateral-most skin point at zyg landmark height, in front of the ear (z > ear front)
CR=['vertex','nasion','glabella','opistho','euryonL','euryonR','prosthion','eyeL','eyeR']
S=np.array([L[k] for k in CR]); D=np.array([T[k] for k in CR])
A=np.c_[S,np.ones(len(S))]; X,_,_,_=np.linalg.lstsq(A,D,rcond=None)
aff=lambda P: np.c_[P,np.ones(len(P))]@X
print('affine scales',np.linalg.svd(X[:3])[1].round(3),'resid',np.linalg.norm(D-aff(S),axis=1).round(1))
rbf=RBFInterpolator(aff(S),D-aff(S),kernel='thin_plate_spline',smoothing=1.0)
warp0=lambda P: (lambda Q: Q+rbf(Q))(aff(P))
W={n:warp0(v) for n,(v,f) in B.items()}
# mandible: own similarity so incisors sit under ICT lower incisors, condyles stay put
md=W['mandible']; raw=B['mandible'][0]
CI={}
for sg,k in ((1,'L'),(-1,'R')):
    ii=np.where((raw[:,0]*sg>25)&(raw[:,2]<np.median(raw[:,2])))[0]; ii=ii[raw[ii,1]>raw[ii,1].max()-4]; CI[k]=ii
cond={k:md[CI[k]].mean(0) for k in CI}
print('raw condyles',{k:raw[CI[k]].mean(0).round(1) for k in CI})
inc=H[20263:20349]; ye=inc[:,1].max()-9; pt=inc[np.abs(inc[:,1]-ye)<1.5]; pt=pt[pt[:,2].argmax()]; tInf=pt+np.array([0,0,-1.0])
im2=ids[np.abs(Hm[:,0])<2.5]; k=im2[(Hm[im2,2]>70)&(Hm[im2,1]<-50)]; tMen=vt(k[Hm[k,1].argmin()],7)
src=np.array([cond['L'],cond['R'],warp0(L['infradent'][None])[0],warp0(L['menton'][None])[0]])
dst=np.array([cond['L'],cond['R'],tInf,tMen])
print('mandible before',np.linalg.norm(dst-src,axis=1).round(1))
rbm=RBFInterpolator(src,dst-src,kernel='linear',smoothing=0.0,degree=1)
W['mandible']=md+rbm(md)
# push-in correction: keep min soft tissue
def tissue_min(p):
    y=p[:,1]; z=p[:,2]
    t=np.full(len(p),4.0)
    t[(np.abs(p[:,0])<12)&(y>0)&(y<45)&(z>95)]=2.5   # nasal dorsum
    return t
names=[n for n in W]
for it in range(3):
    allv=np.vstack([W[n] for n in names]); sel=np.arange(0,len(allv),4); P=allv[sel]
    cp,dist,tid=trimesh.proximity.closest_point(skin,P)
    sg=np.einsum('ij,ij->i',P-cp,skin.face_normals[tid])   # >0 outside
    inside=np.abs(winding(skin.vertices,skin.faces,P[dist<12],200))>0.5
    th=np.full(len(P),99.0); th[dist<12]=np.where(inside,dist[dist<12],-dist[dist<12])
    need=tissue_min(P)-th
    bad=need>0
    print('iter',it,'points too close',bad.sum(),'max deficit',need.max().round(2))
    if bad.sum()==0: break
    nrm=skin.face_normals[tid]
    ctrl=P[bad]; disp=-nrm[bad]*(need[bad][:,None]+0.5)
    far=P[(th>15)][::20]
    rb=RBFInterpolator(np.r_[ctrl,far],np.r_[disp,np.zeros_like(far)],kernel='thin_plate_spline',smoothing=5.0,neighbors=80)
    for n in names: W[n]=W[n]+rb(W[n])
cond={k:W['mandible'][CI[k]].mean(0) for k in CI}
print('condyles',cond)
allv=np.vstack([W[n] for n in names]); print('skull bbox',allv.min(0).round(1),allv.max(0).round(1),'size',(allv.max(0)-allv.min(0)).round(1))
np.savez(BUILD+'/skull.npz',names=np.array(names),condL=cond['L'],condR=cond['R'],eyeL=T['eyeL'],eyeR=T['eyeR'],
  **{'v_'+n:W[n] for n in names},**{'f_'+n:B[n][1] for n in names})
