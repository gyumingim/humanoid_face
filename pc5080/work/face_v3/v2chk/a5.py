import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from ld import *
np.set_printoptions(precision=1,suppress=True)
E=skin.edges_unique; L0=np.linalg.norm(base[E[:,0]]-base[E[:,1]],axis=1)
for k in ('smile','surprise','pucker','blink'):
    P=PRE[k]['P']; L=np.linalg.norm(P[E[:,0]]-P[E[:,1]],axis=1); r=L/L0
    for lab,sel in (('stretch>2.5',r>2.5),('compress<0.3',r<0.3)):
        e=E[sel]; 
        if len(e)==0: print(k,lab,0); continue
        mid=(base[e[:,0]]+base[e[:,1]])/2
        print(k,lab,len(e),'bbox',mid.min(0),mid.max(0),'len0 med',np.median(L0[sel]).round(2),'len med',np.median(L[sel]).round(2),'maxlen',L[sel].max().round(1))
        # clusters: neck (y<-100), mouth(|x|<35,-70<y<-15,z>70), eye
        print('    neck',(mid[:,1]<-100).sum(),'mouth',((np.abs(mid[:,0])<35)&(mid[:,1]>-70)&(mid[:,1]<-15)&(mid[:,2]>60)).sum(),'eye',((mid[:,1]>20)&(mid[:,1]<55)&(mid[:,2]>60)).sum())
# bone outside skin by winding
def wind(V,F,P):
    out=np.zeros(len(P)); A_,B_,C_=V[F[:,0]],V[F[:,1]],V[F[:,2]]
    for i,p in enumerate(P):
        a,b,c=A_-p,B_-p,C_-p
        la,lb,lc=np.linalg.norm(a,axis=1),np.linalg.norm(b,axis=1),np.linalg.norm(c,axis=1)
        num=np.einsum('ij,ij->i',a,np.cross(b,c)); den=la*lb*lc+np.einsum('ij,ij->i',a,b)*lc+np.einsum('ij,ij->i',b,c)*la+np.einsum('ij,ij->i',c,a)*lb
        out[i]=np.arctan2(num,den).sum()/(2*np.pi)
    return out
tot=0
for part,bn,m in bones:
    v=m.vertices[::7]; cp,dist,tid=trimesh.proximity.closest_point(skin,v); nr=dist<6
    if nr.sum()==0: continue
    w=wind(base[:SK],skinT,v[nr]); out=np.abs(w)<0.5
    if out.sum(): print(part,bn,'verts outside skin',out.sum(),'of near',nr.sum(),'bbox',v[nr][out].min(0),v[nr][out].max(0),'max dist',dist[nr][out].max().round(1))
# iris / cornea numbers
print('iris disc radius 7.5 (ri 5.9+1.6), visible iris r = 0.79*7.5 =',0.79*7.5)
