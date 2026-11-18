# prototype 2: bone springs (depth-based; mandible springs follow the jaw), data-driven anchors, central lip plates
import sys,os,pickle,numpy as np,scipy.sparse as sp,scipy.sparse.linalg as spl,time
sys.stdout.reconfigure(encoding='utf-8')
HERE=sys.path[0]; exec(open(HERE+'/proto.py',encoding='utf-8').read().split('# Dirichlet groups')[0])
from scipy import ndimage as ndi
Z=np.load('C:/Users/a3162/Desktop/humanoid_face/build/v3_solid.npz'); h=float(Z['h']); o=Z['o']; shp=tuple(int(v) for v in Z['shape']); NV=int(np.prod(shp))
CR=np.unpackbits(Z['cran'])[:NV].reshape(shp).astype(bool); MD=np.unpackbits(Z['mand'])[:NV].reshape(shp).astype(bool)
def look(S,P):
    I=np.round((P-o)/h).astype(int); ok=(I>=0).all(1)&(I<np.array(shp)).all(1); r=np.zeros(len(P),bool); r[ok]=S[I[ok,0],I[ok,1],I[ok,2]]; return r
nrm=NRM[:SK]
depth=np.full(SK,np.nan); onM=np.zeros(SK,bool)
for t in np.arange(0.4,30,0.4):
    q=X-nrm*t; c=look(CR,q); m=look(MD,q); hit=np.isnan(depth)&(c|m)
    depth[hit]=t; onM[hit&m&~c]=True
print('depth: no bone',np.isnan(depth).sum(),'median',np.nanmedian(depth).round(1),'on mandible',onM.sum())
# data-driven anchors: per original anchor, min over 31 keys max motion within 12 mm
mx=np.max([np.linalg.norm(BS[k][:SK],axis=1) for k in BS if k!='jawOpen'],axis=0)
newA=[]
for n,i in zip(ANCH,anchor_idx):
    if '턱끝' in n or '하악' in n: continue
    c=np.where(np.linalg.norm(X-X[i],axis=1)<12)[0]; j=c[np.argmin(mx[c])]
    newA.append((n,j,mx[j]));
print('anchors',[(n,round(float(m),2)) for n,j,m in newA])
anch=np.array([j for n,j,m in newA if m<1.5])
LIPX=12.0
def solve2(params,pre,lipx=LIPX):
    beta,a_b,k0,p,kfree=params
    tg,kc=target(pre)
    fixed=np.zeros(SK,bool); val=np.zeros((SK,3))
    for P_ in PL:
        cv=core(P_)
        if P_['k'] in ('lipU','lipL'): cv=cv[np.abs(X[cv,0])<lipx]
        fixed[cv]=True
        R,t=kabsch(X[cv],X[cv]+tg[cv]); val[cv]=X[cv]@R.T+t-X[cv]
    fixed[anch]=True; val[anch]=0
    d=np.where(np.isnan(depth),np.inf,depth)
    kb=np.where(np.isfinite(d),k0/np.maximum(d,1.5)**p,kfree)
    scalp=(X[:,2]<-10)|(X[:,1]>95); kb[scalp]=np.maximum(kb[scalp],1.0)
    # spring rest motion: mandible -> scan jaw rigid part (use target where on mandible & jawOpen)
    rest=np.zeros((SK,3))
    if 'jawOpen' in kc:
        a=np.radians(ang_c*kc['jawOpen']); c_,s_=np.cos(a),np.sin(a); dd=X-p_c
        rig=np.c_[dd[:,0],dd[:,1]*c_-dd[:,2]*s_,dd[:,1]*s_+dd[:,2]*c_]+p_c-X
        rest[onM]=rig[onM]
    Mi=sp.diags(1/Mm)
    K=(beta*L + a_b*(L@Mi@L) + sp.diags(kb*Mm)).tocsr()
    rhs=(kb*Mm)[:,None]*rest
    fr=np.where(~fixed)[0]; fx=np.where(fixed)[0]
    lu=spl.splu(K[fr][:,fr].tocsc()); u=val.copy(); u[fr]=lu.solve(rhs[fr]-K[fr][:,fx]@val[fx])
    e=np.linalg.norm(u[LM68]-tg[LM68],axis=1); mv=np.linalg.norm(tg,axis=1)>1.0
    rms=np.sqrt(np.mean(np.sum((u[mv]-tg[mv])**2,1))) if mv.any() else 0
    return e,rms,u,tg
if __name__=='__main__':
    for prm in [(1,5,0.05,1,0.0005),(1,5,0.2,1,0.0005),(1,5,0.05,2,0.0005),(1,20,0.05,1,0.0005),(1,5,0.02,1,0.0001)]:
        out=[]
        for k,pre in PRE.items():
            e,rms,u,tg=solve2(prm,pre); out.append(f'{k}: {e.mean():.2f}/{e.max():.1f}(LM{int(e.argmax())}) r{rms:.2f}')
        print(prm,' | '.join(out),flush=True)
