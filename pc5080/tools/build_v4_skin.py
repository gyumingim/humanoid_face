# exec'd from build_v4_mech.py: plate-driven linear elastic skin model (fields), presets, landmark errors, random poses
import scipy.sparse as sps, scipy.sparse.linalg as spsl
X=BASE[:SK]; NS=NRM[:SK]
# ---- soft-tissue depth to the PRINT bone along -normal, and which bone (mandible springs follow the jaw) ----
depth=np.full(SK,np.nan); onM=np.zeros(SK,bool)
for tt in np.arange(0.4,30,0.4):
    q=X-NS*tt; c_=gs_at(CRAN,q); m_=gs_at(MAND,q); hit=np.isnan(depth)&(c_|m_); depth[hit]=tt; onM[hit&m_&~c_]=True
# ---- anchors (ligaments): v3 sites relocated within 12 mm to the vertex that moves least in ALL 30 scan shapes ----
mxmot=np.max([np.linalg.norm(BS[k][:SK],axis=1) for k in BS if k!='jawOpen'],axis=0)
ANCH4=[]
for (n_,_),i_ in zip(ANCH,anchor_idx):
    if '턱끝' in n_ or '하악' in n_: continue          # on the mandible: not a fixed point when the jaw moves
    cnd=np.where(np.linalg.norm(X-X[i_],axis=1)<12)[0]; j_=int(cnd[np.argmin(mxmot[cnd])])
    ANCH4.append(dict(n=n_,v=j_,scanmax=float(mxmot[j_]),used=bool(mxmot[j_]<1.5)))
log('anchors v4',[(a['n'],round(a['scanmax'],2),a['used']) for a in ANCH4])
# ---- operators ----
def cot_lap(V,T):
    i,j,k=T[:,0],T[:,1],T[:,2]; rows=[];cols=[];vals=[]
    for a,b,c in ((i,j,k),(j,k,i),(k,i,j)):
        u=V[a]-V[c]; v=V[b]-V[c]; cot=np.einsum('ij,ij->i',u,v)/np.maximum(np.linalg.norm(np.cross(u,v),axis=1),1e-9)
        cot=np.clip(cot,-1,10)*0.5; rows+=[a,b]; cols+=[b,a]; vals+=[cot,cot]
    Wm=sps.csr_matrix((np.concatenate(vals),(np.concatenate(rows),np.concatenate(cols))),shape=(len(V),len(V)))
    Lm=sps.diags(np.asarray(Wm.sum(1)).ravel())-Wm
    ar=np.linalg.norm(np.cross(V[j]-V[i],V[k]-V[i]),axis=1)/2; Mv=np.zeros(len(V))
    for q in (i,j,k): np.add.at(Mv,q,ar/3)
    return Lm.tocsr(),np.maximum(Mv,1e-3)
LAP,MV=cot_lap(X,tri)
GROUPS=[P_['k'] for P_ in PL]+['jaw']; NG=len(GROUPS)
def build_fields(beta,alpha,k0,pw,kfree):
    fixed=np.zeros(SK,bool)
    for P_ in PL: fixed[P_['vs']]=True
    anc=[a['v'] for a in ANCH4 if a['used'] and not fixed[a['v']]]; fixed[anc]=True
    d_=np.where(np.isnan(depth),np.inf,depth); kb=np.where(np.isfinite(d_),k0/np.maximum(d_,1.5)**pw,kfree)
    scalp=(X[:,2]<-10)|(X[:,1]>95); kb[scalp]=np.maximum(kb[scalp],1.0)
    K=(beta*LAP+alpha*(LAP@sps.diags(1/MV)@LAP)+sps.diags(kb*MV)).tocsr()
    fr=np.where(~fixed)[0]; fx=np.where(fixed)[0]
    lu=spsl.splu(K[fr][:,fr].tocsc()); Kfx=K[fr][:,fx]
    Fd=np.zeros((NG,4,SK),np.float64)
    basis=lambda idx: [np.ones(len(idx)),X[idx,0],X[idx,1],X[idx,2]]
    RHS=[];VALS=[]
    for g,P_ in enumerate(PL):
        for b_,v_ in enumerate(basis(P_['vs'])):
            ux=np.zeros(SK); ux[P_['vs']]=v_; RHS.append(-(Kfx@ux[fx])); VALS.append((g,b_,ux))
    jm=np.where(onM&~fixed)[0]
    for b_,v_ in enumerate(basis(jm)):
        r_=np.zeros(SK); r_[jm]=(kb*MV)[jm]*v_; RHS.append(r_[fr]); VALS.append((NG-1,b_,np.zeros(SK)))
    Sol=lu.solve(np.array(RHS).T)
    for n_,(g,b_,ux) in enumerate(VALS):
        f_=ux.copy(); f_[fr]=Sol[:,n_]; Fd[g,b_]=f_
    return Fd,dict(beta=beta,alpha=alpha,k0=k0,pw=pw,kfree=kfree,nfixed=int(fixed.sum()),nanchor=len(anc))
# ---- poses: servo setting -> plate rigid transforms ----
ACTP=[A_ for A_ in ACT if A_['plate']]
def interp_pose(poses,s):
    s=float(np.clip(s,0,1))*10; k=int(min(9,np.floor(s))); f=s-k
    R0,t0=poses[k]; R1,t1=poses[k+1]
    Rm=R0.T@R1; w,V_=np.linalg.eig(Rm)   # slerp via rotation vector
    th=np.arccos(np.clip((np.trace(Rm)-1)/2,-1,1))
    if th<1e-6: Ri=R0
    else:
        ax=np.array([Rm[2,1]-Rm[1,2],Rm[0,2]-Rm[2,0],Rm[1,0]-Rm[0,1]])/(2*np.sin(th)); K_=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]])
        Ri=R0@(np.eye(3)+np.sin(f*th)*K_+(1-np.cos(f*th))*K_@K_)
    return Ri,t0*(1-f)+t1*f
def jaw_RT(phi):
    a=np.radians(phi*PHI_DIR); c_,s_=np.cos(a),np.sin(a); R=np.array([[1,0,0],[0,c_,-s_],[0,s_,c_]]); return R,p_c-R@p_c
def plate_poses(vals,phi):
    """vals: act id -> s in [-1,1] (sign picks the cable branch). returns list of (R,t) per plate (world)"""
    out=[]
    for P_ in PL:
        R=np.eye(3); t=np.zeros(3)
        for A_ in ACTP:
            if PL[plateIdx[A_['plate']]] is not P_: continue
            v=vals.get(A_['id'],0.0)
            if abs(v)<1e-9: continue
            cb=[c for c in A_['cables'] if c['sign']==(1 if v>0 else -1)]
            if not cb: continue
            Rb,tb=interp_pose(cb[0]['poses'],abs(v)); R,t=Rb@R,Rb@t+tb
        if P_['frame']=='mand':
            Rj,tj=jaw_RT(phi); R,t=Rj@R,Rj@t+tj
        out.append((R,t))
    return out
def skin_disp(Fd,vals,phi):
    PP=plate_poses(vals,phi)+[jaw_RT(phi)]
    U=np.zeros((SK,3))
    for g,(R,t) in enumerate(PP):
        A_=R-np.eye(3); U+=np.outer(Fd[g,0],t)+Fd[g,1:].T@A_.T
    return U,PP
KEYS_OF={}
for A_ in ACTP:
    for cb in A_['cables']: KEYS_OF[(A_['id'],cb['sign'])]=cb['keys']
def scan_target(vals,phi):
    kc={}
    for (aid,sg),ks in KEYS_OF.items():
        v=vals.get(aid,0.0)
        if v*sg>0:
            for k in ks: kc.setdefault(k,[]).append(abs(v))
    d=np.zeros((SK,3))
    for k,v in kc.items(): d+=BS[k][:SK]*min(1.0,np.mean(v))
    if phi>0: d+=BS['jawOpen'][:SK]*min(phi/ang_c,1.0)
    return d
PRE4={'neutral':{},
 'smile':{'modA_L':1,'modA_R':1,'naso_L':1,'naso_R':1,'malar_L':1,'malar_R':1,'lidL_L':0.8,'lidL_R':0.8,'modB_L':0.25,'modB_R':0.25,'lipU':0.5,'lipL':0.3},
 'frown':{'browIn_L':-1,'browIn_R':-1,'browOut_L':-.7,'browOut_R':-.7,'modA_L':-.9,'modA_R':-.9,'lidL_L':.35,'lidL_R':.35,'naso_L':-.4,'naso_R':-.4,'lidU_L':.15,'lidU_R':.15},
 'surprise':{'browIn_L':1,'browIn_R':1,'browOut_L':1,'browOut_R':1,'lidU_L':-1,'lidU_R':-1,'jaw':ang_c/JAW_MAX,'lipU':.35,'modB_L':-.2,'modB_R':-.2},
 'pucker':{'modB_L':-1,'modB_R':-1},
 'blink':{'lidU_L':1,'lidU_R':1}}
def lm_err(Fd,vals):
    phi=vals.get('jaw',0)*JAW_MAX; U,_=skin_disp(Fd,vals,phi); T_=scan_target(vals,phi)
    e=np.linalg.norm(U[LM68]-T_[LM68],axis=1); mv=np.linalg.norm(T_,axis=1)>1.0
    return e,float(np.sqrt(np.mean(np.sum((U[mv]-T_[mv])**2,1)))) if mv.any() else 0.0
# ---- calibrate the two stiffness ratios (+ depth law) on the presets ----
CAL=[]
best=None
for prm in ((1,5,0.05,2,5e-4),(1,5,0.02,2,1e-4),(1,20,0.05,2,5e-4),(1,5,0.05,1,5e-4),(1,2,0.1,2,5e-4),(1,10,0.03,2,2e-4)):
    Fd,info=build_fields(*prm); sc=[]
    for k,v in PRE4.items():
        if k=='neutral': continue
        e,r_=lm_err(Fd,v); sc.append(e.mean())
    CAL.append(dict(prm=prm,mean=float(np.mean(sc)),per=[round(float(x),2) for x in sc])); log('skin model',prm,'LM mean per preset',CAL[-1]['per'])
    if best is None or np.mean(sc)<best[0]: best=(np.mean(sc),Fd,info)
_,FDS,SKINFO=best
SKINFO['calib']=CAL
# ---- per-preset numbers ----
PRESET_RES={}
for k,v in PRE4.items():
    e,r_=lm_err(FDS,v); PRESET_RES[k]=dict(mean=float(e.mean()),max=float(e.max()),argmax=int(e.argmax()),rms_moving=r_)
log('preset LM error',{k:(round(v['mean'],2),round(v['max'],1),v['argmax']) for k,v in PRESET_RES.items()})
# ---- random 200 poses: plate / skin problems (same model as the page) ----
rng4=np.random.default_rng(4)
near_pairs=[]
for a_ in range(len(PL)):
    for b_ in range(a_+1,len(PL)):
        if PL[a_]['frame']!=PL[b_]['frame'] and not (PL[a_]['frame']=='mand' or PL[b_]['frame']=='mand'): continue
        d_=cKDTree(PL[a_]['RO']).query(PL[b_]['RO'])[0].min()
        if d_<15: near_pairs.append((a_,b_,float(d_)))
TRI_F=tri[(X[tri].mean(1)[:,2]>40)]
nrm_t0=np.cross(X[TRI_F[:,1]]-X[TRI_F[:,0]],X[TRI_F[:,2]]-X[TRI_F[:,0]])
def pose_checks(vals,phi):
    U,PP=skin_disp(FDS,vals,phi); Pk=X+U; r=dict(bone=0,eye=0,out=0,pp=0,lid=0,flip=0)
    Rj,tj=jaw_RT(phi)
    W_={}
    for g,P_ in enumerate(PL):
        R,t=PP[g]; ro=P_['RO']@R.T+t; ri=P_['RI']@R.T+t; W_[g]=(ro,ri)
        for Q in (ro,ri):
            if P_['frame']=='mand': sd=SDF_M((Q-tj)@Rj)          # back into the mandible frame
            else: sd=np.maximum(SDF_C(Q),SDF_M((Q-tj)@Rj))
            r['bone']+=int((sd>0).sum())
            if not P_['lid']:
                for s_ in 'LR': r['eye']+=int((np.linalg.norm(Q-EYE[s_]['c_new'],axis=1)<R_EYE+0.2).sum())
        nw=NS[P_['vs']]@R.T; r['out']+=int((np.einsum('ij,ij->i',Pk[P_['vs']]-ro,nw)<0.5).sum())
    for a_,b_,_ in near_pairs:
        d_=cKDTree(np.vstack(W_[a_])).query(np.vstack(W_[b_]))[0]; r['pp']+=int((d_<0.3).sum())
    for s_ in 'LR': r['lid']+=int((np.linalg.norm(Pk-EYE[s_]['c_new'],axis=1)<R_EYE-0.05).sum())
    n1=np.cross(Pk[TRI_F[:,1]]-Pk[TRI_F[:,0]],Pk[TRI_F[:,2]]-Pk[TRI_F[:,0]]); r['flip']=int((np.einsum('ij,ij->i',n1,nrm_t0)<0).sum())
    return r
RANDRES=[]
for n_ in range(200):
    vals={A_['id']:float(rng4.uniform(-1,1)) for A_ in ACTP}; phi=float(rng4.uniform(0,JAW_MAX))
    RANDRES.append(pose_checks(vals,phi))
RSUM={k:dict(fail_poses=int(sum(1 for r in RANDRES if r[k]>0)),max=int(max(r[k] for r in RANDRES))) for k in RANDRES[0]}
PRESET_CHK={k:pose_checks(v,v.get('jaw',0)*JAW_MAX) for k,v in PRE4.items()}
log('random 200 poses (failing poses / worst count):',{k:(v['fail_poses'],v['max']) for k,v in RSUM.items()})
log('preset checks',PRESET_CHK)
# ---- expression numbers from the model (no extrapolation: every coefficient <= 1) ----
def expr_nums(vals):
    phi=vals.get('jaw',0)*JAW_MAX; U,_=skin_disp(FDS,vals,phi); T_=scan_target(vals,phi)
    o={}
    for nm,D_ in (('model',U),('scan',T_)):
        cL,cR=D_[LM68[54]],D_[LM68[48]]
        lg=np.mean([np.linalg.norm((X+D_)[LM68[a]]-(X+D_)[LM68[b]]) for a,b in ((37,41),(38,40),(43,47),(44,46))])
        o[nm]=dict(cornerUp=float((cL[1]+cR[1])/2),cornerBack=float(-(cL[2]+cR[2])/2),eyeGap=float(lg))
    return o
EXPR4={k:expr_nums(v) for k,v in PRE4.items()}
log('corner up smile model/scan %.1f/%.1f, blink eye gap model %.2f'%(EXPR4['smile']['model']['cornerUp'],EXPR4['smile']['scan']['cornerUp'],EXPR4['blink']['model']['eyeGap']))
