# prototype: plate-driven linear elastic skin vs scan (ideal plate poses = Kabsch of target on plate core)
import sys,pickle,numpy as np,scipy.sparse as sp,scipy.sparse.linalg as spl,time
sys.stdout.reconfigure(encoding='utf-8')
D=pickle.load(open(sys.path[0]+'/state3.pkl','rb')); globals().update(D)
SK=11248; X=BASE[:SK]; LM68=[int(i) for i in np.load(sys.path[0]+'/lm.npy')] if False else None
sys.path.insert(0,'C:/Users/a3162/Desktop/humanoid_face/tools'); from common import LM68
T=tri
def cot_lap(V,T):
    i,j,k=T[:,0],T[:,1],T[:,2]; L=sp.csr_matrix((len(V),len(V)))
    rows=[];cols=[];vals=[]
    for a,b,c in ((i,j,k),(j,k,i),(k,i,j)):
        u=V[a]-V[c]; v=V[b]-V[c]; cot=np.einsum('ij,ij->i',u,v)/np.maximum(np.linalg.norm(np.cross(u,v),axis=1),1e-9)
        cot=np.clip(cot,-1,10)*0.5; rows+= [a,b]; cols+=[b,a]; vals+=[cot,cot]
    W=sp.csr_matrix((np.concatenate(vals),(np.concatenate(rows),np.concatenate(cols))),shape=(len(V),len(V)))
    L=sp.diags(np.asarray(W.sum(1)).ravel())-W
    ar=np.linalg.norm(np.cross(V[j]-V[i],V[k]-V[i]),axis=1)/2; M=np.zeros(len(V)); np.add.at(M,i,ar/3);np.add.at(M,j,ar/3);np.add.at(M,k,ar/3)
    return L.tocsc(),np.maximum(M,1e-3)
L,Mm=cot_lap(X,T)
def kabsch(P,Q):
    cp=P.mean(0);cq=Q.mean(0);H=(P-cp).T@(Q-cq);U,S,Vt=np.linalg.svd(H);d=np.sign(np.linalg.det(Vt.T@U.T));Dg=np.diag([1,1,d]);R=Vt.T@Dg@U.T
    return R,cq-R@cp
def core(P_): return P_['vs'][:P_['ncore']]
PRE={'smile':{'modA_L':1,'modA_R':1,'naso_L':1,'naso_R':1,'malar_L':1,'malar_R':1,'lidL_L':0.8,'lidL_R':0.8,'modB_L':0.25,'modB_R':0.25,'lipU':0.75,'lipL':0.5},
 'frown':{'browIn_L':-1,'browIn_R':-1,'browOut_L':-.7,'browOut_R':-.7,'modA_L':-.9,'modA_R':-.9,'lidL_L':.35,'lidL_R':.35,'naso_L':-.4,'naso_R':-.4},
 'surprise':{'browIn_L':1,'browIn_R':1,'browOut_L':1,'browOut_R':1,'lidU_L':-1,'lidU_R':-1,'jaw':1,'lipU':.35,'modB_L':-.2,'modB_R':-.2},
 'pucker':{'modB_L':-1,'modB_R':-1},'blink':{'lidU_L':1,'lidU_R':1}}
CK={}
for s in 'LR':
    CK['browIn_'+s]={1:['browInnerUp_'+s],-1:['browDown_'+s]}; CK['browOut_'+s]={1:['browOuterUp_'+s],-1:['browDown_'+s]}
    CK['lidU_'+s]={1:['eyeBlink_'+s],-1:['eyeWide_'+s]}; CK['lidL_'+s]={1:['eyeSquint_'+s]}
    CK['malar_'+s]={1:['cheekSquint_'+s,'cheekRaiser_'+s]}; CK['naso_'+s]={1:['mouthSmile_'+s],-1:['mouthUpperUp_'+s,'noseSneer_'+s]}
    CK['modA_'+s]={1:['mouthSmile_'+s],-1:['mouthFrown_'+s]}; CK['modB_'+s]={1:['mouthStretch_'+s],-1:['mouthPucker']}
CK['lipU']={1:['mouthUpperUp_L','mouthUpperUp_R']}; CK['lipL']={1:['mouthLowerDown_L','mouthLowerDown_R']}
def target(pre):
    kc={}
    for a,c in pre.items():
        if a=='jaw': kc['jawOpen']=c; continue
        sg=1 if c>0 else -1
        for k in CK[a].get(sg,[]): kc.setdefault(k,[]).append(min(abs(c),1.0))
    d=np.zeros_like(BASE)
    for k,v in kc.items(): d+=BS[k]*(np.mean(v) if isinstance(v,list) else v)
    return d[:SK],kc
# Dirichlet groups
anch=np.array(anchor_idx)
def solve(params,pre,verbose=False):
    a_b,k0,kscalp=params
    tg,kc=target(pre)
    fixed=np.zeros(SK,bool); val=np.zeros((SK,3))
    for P_ in PL:
        cv=core(P_); fixed[cv]=True
        R,t=kabsch(X[cv],X[cv]+tg[cv]); val[cv]=X[cv]@R.T+t-X[cv]
    jz=np.where(wJ[:SK]>0.9)[0]; fixed[jz]=True; val[jz]=tg[jz] if 'jawOpen' in kc else 0   # jaw rigid ~ scan here
    fixed[anch]=True; val[anch]=0
    scalp=(X[:,2]<-10)|(X[:,1]>95);
    kb=np.full(SK,k0); kb[scalp]=kscalp
    Mi=sp.diags(1/Mm)
    K=(L + a_b*(L@Mi@L) + sp.diags(kb*Mm)).tocsr()
    fr=np.where(~fixed)[0]; fx=np.where(fixed)[0]
    Kff=K[fr][:,fr].tocsc(); Kfx=K[fr][:,fx]
    u=val.copy(); lu=spl.splu(Kff)
    u[fr]=lu.solve(-(Kfx@val[fx]))
    e=np.linalg.norm(u[LM68]-tg[LM68],axis=1)
    mv=np.linalg.norm(tg,axis=1)>1.0
    rms=np.sqrt(np.mean(np.sum((u[mv]-tg[mv])**2,1))) if mv.any() else 0
    return e,rms,u,tg
for prm in []:
    out=[]
    for k,pre in PRE.items():
        e,rms,u,tg=solve(prm,pre); out.append(f'{k}: mean {e.mean():.2f} max {e.max():.2f} (LM{LM68.index(LM68[int(e.argmax())]) if False else int(e.argmax())}) rms {rms:.2f}')
    print(prm,' | '.join(out),flush=True)
print('---diag')
for k in ('smile','pucker','surprise'):
    e,rms,u,tg=solve((5.0,0.002,1.0),PRE[k])
    m=np.linalg.norm(tg[LM68],axis=1); o=np.argsort(-e)[:10]
    print(k,' '.join(f'LM{i}:e{e[i]:.1f}/t{m[i]:.1f}/u{np.linalg.norm(u[LM68[i]]):.1f}' for i in o))
    print('  wJ at LM8',wJ[LM68[8]].round(2),'anch',[ (n,round(float(np.linalg.norm(tg[i])),1)) for n,i in zip(ANCH,anchor_idx)])
