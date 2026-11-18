# exec'd from build_v4.py (shares its namespace): plate paths, servos, cable routing, rods, channels, export
# ======================= v4: plate paths from scan rigid fits (Kabsch) =======================
def core_of(P_): return P_['vs'][:P_['ncore']]
def kabsch(P,Q,center=None):
    """rigid R,t with R P + t ~ Q (least squares). center given -> rotation about that fixed point only"""
    if center is not None:
        a=P-center; b=Q-center; U,S_,Vt=np.linalg.svd(a.T@b); d=np.sign(np.linalg.det(Vt.T@U.T))
        R=Vt.T@np.diag([1,1,d])@U.T; return R,center-R@center
    cp=P.mean(0); cq=Q.mean(0); U,S_,Vt=np.linalg.svd((P-cp).T@(Q-cq)); d=np.sign(np.linalg.det(Vt.T@U.T))
    R=Vt.T@np.diag([1,1,d])@U.T; return R,cq-R@cp
def rot_deg(R): return float(np.degrees(np.arccos(np.clip((np.trace(R)-1)/2,-1,1))))
SGRID=np.linspace(0,1,11)
def plate_disp(P_,keys,s=1.0):
    d=np.zeros((len(P_['vs']),3))
    for k in keys: d+=BS[k][P_['vs']]*s
    return d
def fit_paths():
    for A_ in ACT:
        P_=PL[plateIdx[A_['plate']]] if A_['plate'] else None
        A_['pi']=plateIdx[A_['plate']] if A_['plate'] else -1
        for cb in A_['cables']:
            X0=BASE[P_['vs']]; D1=plate_disp(P_,cb['keys'])
            cen=EYE[P_['k'][-1]]['c_new'] if P_['lid'] else None
            poses=[kabsch(X0,X0+D1*s,cen) for s in SGRID]
            cb['poses']=poses                                      # scan rigid path (Kabsch of s*scan displacement)
            R1,t1=poses[-1]; fit=X0@R1.T+t1-(X0+D1); tr=D1.mean(0)
            cb.update(fit_res=float(np.linalg.norm(fit,axis=1).mean()),trans_res=float(np.linalg.norm(D1-tr,axis=1).mean()),rot=rot_deg(R1),
                      scan_mean=float(np.linalg.norm(D1,axis=1).mean()),req=D1.mean(0))
            if P_['lid']:
                w,V_=np.linalg.eig(R1); ax=np.real(V_[:,np.argmin(np.abs(w-1))]); ax/=np.linalg.norm(ax)
                if ax[0]<0: ax=-ax
                sv=np.array([R1[2,1]-R1[1,2],R1[0,2]-R1[2,0],R1[1,0]-R1[0,1]])/2
                cb.update(hinge_ax=ax,theta=float(np.degrees(np.arctan2(ax@sv,(np.trace(R1)-1)/2))))
def branches_of(k):
    return [cb for A_ in ACT for cb in A_['cables'] if A_['plate'] and PL[plateIdx[A_['plate']]]['k']==k]
def compose_set(k):
    """rigid transforms to test for plate k: every branch at s=0.25..1 and, for 2-servo plates, the corner combinations"""
    br=branches_of(k); out=[]
    for cb in br:
        for s in (2,5,8,10): out.append(cb['poses'][s])
    acts={}
    for A_ in ACT:
        if A_['plate'] and PL[plateIdx[A_['plate']]]['k']==k: acts[A_['id']]=A_['cables']
    if len(acts)==2:
        a1,a2=list(acts.values())
        for c1 in a1:
            for c2 in a2:
                R1,t1=c1['poses'][-1]; R2,t2=c2['poses'][-1]; out.append((R1@R2,R1@t2+t1))
    return out
PIN_CLR=0.3
fit_paths()
for it in range(2):
    ntrim=0
    for i,P_ in enumerate(PL):
        sdf=SDF_M if P_['frame']=='mand' else SDF_C; bad=np.zeros(len(P_['vs']),bool)
        for R,t in compose_set(P_['k']):
            for Q in (P_['RI'],P_['RO']):
                q=Q@R.T+t; bad|=sdf(q)>-PIN_CLR
                if not P_['lid']:
                    for s_ in 'LR': bad|=np.linalg.norm(q-EYE[s_]['c_new'],axis=1)<R_EYE+0.5
        bad&=~(sdf(P_['RI'])>-PIN_CLR)          # already touching at rest: counted by the checks, not trimmed away
        if bad.any() and bad.mean()<0.6:
            keep=np.where(~bad)[0]; mp=-np.ones(len(P_['vs']),int); mp[keep]=np.arange(len(keep))
            f=P_['faces']; f=f[(mp[f]>=0).all(1)]; P_.update(vs=P_['vs'][keep],RO=P_['RO'][keep],RI=P_['RI'][keep],faces=mp[f],ncore=len(keep)); ntrim+=int(bad.sum())
        P_['trim_bad_frac']=float(bad.mean())
    log('plate trim pass',it,'removed verts',ntrim)
    fit_paths()
for A_ in ACT:
    P_=PL[plateIdx[A_['plate']]] if A_['plate'] else None
    if A_['plate']:
        need=0
        for cb in A_['cables']:
            R1,t1=cb['poses'][-1]; X0=BASE[P_['vs']]; need=max(need,float(np.max(np.linalg.norm(X0@R1.T+t1-X0,axis=1))))
            if P_['lid']: need=max(need,abs(np.radians(cb.get('theta',0)))*7.0)
        A_['need_est']=need; A_['horn']=float(np.clip(need*1.1/(0.9*np.radians(A_['deg'])),3.5,13.0)); A_['drum']=True
log('kabsch paths: '+', '.join('%s%+d fit %.2f/trans %.2f rot %.0f'%(A_['id'],cb['sign'],cb['fit_res'],cb['trans_res'],cb['rot']) for A_ in ACT for cb in A_['cables']))
# ======================= routing grid / masks =======================
RH=1.6
RG=Grid(np.array([-82,-126,-92]),np.array([82,152,132]),RH)
def rmark(P):
    return RG.mark(P)
RCACHE=BUILD+'/_v4_rgrid.npz'
RX,RY,RZ=np.meshgrid(RG.x,RG.y,RG.z,indexing='ij'); RP=np.c_[RX.ravel(),RY.ravel(),RZ.ravel()]
def gs_at(Sfull,P):  # sample a GS-grid boolean at points
    I=GS.idx(P); ok=GS.inb(I); out=np.zeros(len(P),bool); out[ok]=Sfull[I[ok,0],I[ok,1],I[ok,2]]; return out
skin_all=mesh_of(0,14062)
oral=trimesh.convex.convex_hull(np.vstack([BASE[11248:13294],BASE[14062:21451]]))
if os.path.exists(RCACHE) and os.path.getmtime(RCACHE)>os.path.getmtime(BUILD+'/v4_solid.npz'):
    _z=np.load(RCACHE); INSIDE,DSKIN,BONE_C,BONE_M,TEETH_U,TEETH_L,ORAL,EYEX,MSWEEP=[_z[k] for k in ('INSIDE','DSKIN','BONE_C','BONE_M','TEETH_U','TEETH_L','ORAL','EYEX','MSWEEP')]
    log('routing grid from cache')
else:
    # inside-head: skin + socket surface + eye balls + neck cap, filled
    pts=[surf_points(skin_all,0.7)]
    for s in 'LR':
        u=np.random.default_rng(1).normal(size=(4000,3)); u/=np.linalg.norm(u,axis=1)[:,None]; pts.append(EYE[s]['c_new']+u*R_EYE)
    nb_=BASE[:SK][np.abs(BASE[:SK,1]-NECK_Y)<0.3]
    cx,cz=nb_[:,0].mean(),nb_[:,2].mean(); rx,rz=np.ptp(nb_[:,0])/2+2,np.ptp(nb_[:,2])/2+2
    gg=np.mgrid[-1:1:120j,-1:1:120j].reshape(2,-1).T; gg=gg[(gg**2).sum(1)<=1]
    pts.append(np.c_[cx+gg[:,0]*rx,np.full(len(gg),NECK_Y),cz+gg[:,1]*rz])
    SURF=ndi.binary_closing(ndi.binary_dilation(rmark(np.vstack(pts)),st,1),st,2)
    INSIDE=ndi.binary_fill_holes(SURF)&~SURF
    log('inside-head volume %.0f cm3'%(INSIDE.sum()*RH**3/1000))
    DSKIN=ndi.distance_transform_edt(INSIDE)*RH         # distance to skin (approx)
    BONE_C=gs_at(CRAN,RP).reshape(RG.shape); BONE_M=gs_at(MAND,RP).reshape(RG.shape)
    TEETH_U=gs_at(UPT,RP).reshape(RG.shape); TEETH_L=gs_at(LOT,RP).reshape(RG.shape)
    osurf=np.vstack([surf_points(mesh_of(11248,13294),0.6),surf_points(mesh_of(14062,17039),0.6),surf_points(mesh_of(17039,21451),0.6)])
    OS=ndi.binary_dilation(rmark(osurf),st,1)
    ORAL=ndi.binary_fill_holes(OS)
    log('oral region %.0f cm3 (hull %.0f)'%(ORAL.sum()*RH**3/1000,oral.volume/1000))
    EYEX=np.zeros(RG.shape,bool)
    for s in 'LR': EYEX|=(np.linalg.norm(RP-EYE[s]['c_new'],axis=1)<R_EYE+3.5).reshape(RG.shape)
    # mandible sweep (cranium-frame cables must stay out of it at every opening angle)
    mpts=GS.pts(MAND&~ndi.binary_erosion(MAND))[::2]
    MSWEEP=ndi.binary_dilation(rmark(np.vstack([rotx(mpts,p_c,a*PHI_DIR) for a in np.arange(0,JAW_MAX+0.1,1.5)])),st,1)

    np.savez_compressed(RCACHE,INSIDE=INSIDE,DSKIN=DSKIN,BONE_C=BONE_C,BONE_M=BONE_M,TEETH_U=TEETH_U,TEETH_L=TEETH_L,ORAL=ORAL,EYEX=EYEX,MSWEEP=MSWEEP)
log('routing grid',RG.shape,'inside',INSIDE.sum())
# plate keep-out (cables must not run under/through plates)
PLATEX_C=np.zeros(RG.shape,bool); PLATEX_M=np.zeros(RG.shape,bool)
for P_ in PL:
    m=ndi.binary_dilation(rmark(np.vstack([P_['RO'],P_['RI'],(P_['RO']+P_['RI'])/2])),st,1)
    if P_['frame']=='mand': PLATEX_M|=m
    else: PLATEX_C|=m
# ======================= servo placement =======================
# cranial cavity: enclosed by cranium along all 6 axis directions, >=2 mm from bone
def enclosed6(B):
    e=np.ones(B.shape,bool)
    for ax in range(3):
        f=np.maximum.accumulate(B,axis=ax); r=np.flip(np.maximum.accumulate(np.flip(B,ax),axis=ax),ax); e&=f&r
    return e
DB=ndi.distance_transform_edt(~BONE_C)*RH
CAV=enclosed6(BONE_C)&~BONE_C&(DB>=2.0)&~EYEX&~ORAL&~MSWEEP&INSIDE
log('cavity voxels',CAV.sum(),'= %.0f cm3'%(CAV.sum()*RH**3/1000))
if os.environ.get('V3_DUMP'):
    np.savez_compressed(BUILD+'/_v3_cav.npz',CAV=CAV,DB=DB,BONE_C=BONE_C,INSIDE=INSIDE,o=RG.o,shape=np.array(RG.shape))
    if os.environ.get('V3_DUMP')=='stop': sys.exit(0)
def in_mask(M_,P):
    I=RG.idx(P); ok=RG.inb(I); out=np.zeros(len(P),bool); out[ok]=M_[I[ok,0],I[ok,1],I[ok,2]]; return out
def box_pts(c,R,dims,n=5):
    u=np.linspace(-.5,.5,n); P=np.array(np.meshgrid(u,u,u,indexing='ij')).reshape(3,-1).T*dims
    return c+P@R.T
def orients(only_ez=None):
    out=[]
    for perm in itertools.permutations(range(3)):
        for sg in itertools.product((1,-1),repeat=2):
            R=np.zeros((3,3)); R[perm[0],0]=sg[0]; R[perm[1],1]=sg[1]; R[:,2]=np.cross(R[:,0],R[:,1]); out.append(R)
    extra=[]
    for R in out[:]:
        for a in (np.pi/4,-np.pi/4):
            c,s=np.cos(a),np.sin(a)
            for Q in (np.array([[c,0,s],[0,1,0],[-s,0,c]]),np.array([[1,0,0],[0,c,-s],[0,s,c]]),np.array([[c,-s,0],[s,c,0],[0,0,1]])): extra.append(Q@R)
    allR=out+extra
    if only_ez is not None: allR=[R for R in allR if abs(abs(R[:,2]@only_ez)-1)<1e-6]
    return allR
ORI_ALL=orients(); ORI24=ORI_ALL[:24]; ORI45=ORI_ALL[24:]
ORI_JAW=[R for R in ORI_ALL if abs(abs(R[:,2]@np.array([1.0,0,0]))-1)<1e-6]   # v4: shaft lateral -> horn in the sagittal plane
DCAV=ndi.distance_transform_edt(CAV)*RH
def dcav(P):
    I=RG.idx(np.atleast_2d(P)); ok=RG.inb(I); out=np.zeros(len(I)); ii=I[ok]; out[ok]=DCAV[ii[:,0],ii[:,1],ii[:,2]]; return out
def obb_overlap(c1,R1,d1,c2,R2,d2,margin):
    a=d1/2+margin/2; b=d2/2+margin/2; Rm_=R1.T@R2; t=R1.T@(c2-c1); AR=np.abs(Rm_)+1e-9
    for i in range(3):
        if abs(t[i])>a[i]+b@AR[i]: return False
    for j in range(3):
        if abs(t@Rm_[:,j])>a@AR[:,j]+b[j]: return False
    for i in range(3):
        for j in range(3):
            ra=a[(i+1)%3]*AR[(i+2)%3,j]+a[(i+2)%3]*AR[(i+1)%3,j]; rb=b[(j+1)%3]*AR[i,(j+2)%3]+b[(j+2)%3]*AR[i,(j+1)%3]
            if abs(t[(i+2)%3]*Rm_[(i+1)%3,j]-t[(i+1)%3]*Rm_[(i+2)%3,j])>ra+rb: return False
    return True
def shaft_of(c,R,dims,big):
    shx=10.0 if big else 5.5
    return c+R[:,0]*shx+R[:,2]*(dims[2]/2+1.5)
def disc_pts(sh,R,r,n=24):
    a=np.linspace(0,2*np.pi,n,endpoint=False); out=[sh]
    for rr in (r*0.5,r):
        out.append(sh+np.outer(np.cos(a),R[:,0])*rr+np.outer(np.sin(a),R[:,1])*rr)
    P=np.vstack(out); return np.vstack([P,P+R[:,2]*2.0,P-R[:,2]*1.0])
def coronoid(side):
    mp=GS.pts(MAND); sel=(mp[:,0]*side>25)&(mp[:,2]>p_c[2]+12); q=mp[sel]; return q[np.argmax(q[:,1])]
def act_target(A_):
    if A_['kind']=='jaw': return coronoid(1 if A_['id'].endswith('_L') else -1)
    if A_['kind']=='gaze': return (EYE['L']['c_new']+EYE['R']['c_new'])/2-EYE['L']['ax']*15
    return PL[A_['pi']]['RO'].mean(0)
def sweep_pts(c,R,A_,pad=2.0,dens=1.0):
    big=A_['kind']=='jaw'; sh=shaft_of(c,R,A_['dims'],big); ez=R[:,2]
    t=act_target(A_)-sh; t=t-(t@ez)*ez; t/=max(np.linalg.norm(t),1e-9); u0=np.cross(ez,t); w=np.cross(ez,u0)
    arms=(1,-1) if (A_['kind']=='gaze' or len(A_['cables'])>1) else (1,)
    th=np.radians(np.arange(-A_['deg'],A_['deg']+0.1,6.0/dens)); out=[]
    if A_.get('drum'):     # drum: full disc (r+1.5 groove lip) + the two tangent cable leads
        th=np.radians(np.arange(-180,180,8.0/dens))
        for rr in np.arange(1.0,A_['horn']+1.5+0.01,1.2/dens):
            v=rr*(np.outer(np.cos(th),u0)+np.outer(np.sin(th),w))
            for dz in (-1.0,0.0,1.5): out.append(sh+v+ez*dz)
        for sg in arms: out.append(sh+sg*A_['horn']*u0+np.outer(np.arange(0,10,1.0/dens),t))
        return np.vstack(out)
    for sg in arms:
        for rr in np.arange(1.0,A_['horn']+pad+0.01,1.2/dens):
            v=sg*rr*(np.outer(np.cos(th),u0)+np.outer(np.sin(th),w))
            for dz in (-1.0,0.0,1.5): out.append(sh+v+ez*dz)
        tip=sh+sg*A_['horn']*u0
        out.append(tip+np.outer(np.arange(0,10,1.0/dens),t)+ez*1.5)
    return np.vstack(out)
placed=[]
def target_of(A_):
    if A_['kind']=='jaw': return None
    if A_['kind']=='gaze': return (EYE['L']['c_new']+EYE['R']['c_new'])/2
    return PL[A_['pi']]['RO'].mean(0)
FREEH=CAV|(~BONE_C&INSIDE&(DB>=1.0))
OCC=np.zeros(RG.shape,bool)     # placed servo bodies (+2 mm) and horn discs (+1 mm)
def place(A_,RAD=85):
    dims=A_['dims']; big=A_['kind']=='jaw'; seed=A_['seed']
    need=dims.min()/2+1.0
    m=CAV.ravel()&(DCAV.ravel()>=need)&~OCC.ravel()
    cand=RP[m]; dd=np.linalg.norm(cand-seed,axis=1); sel=dd<RAD; dc_=DCAV.ravel()[m][sel]; cand=cand[sel][np.argsort(dd[sel]-0.4*dc_)]; cand=cand[::max(1,len(cand)//12000)]
    sd_=1 if A_['id'].endswith('_L') else (-1 if A_['id'].endswith('_R') else 0)
    if sd_ and RAD<100: cand=cand[cand[:,0]*sd_>=4.0]
    if big: cand=cand[np.abs(cand[:,0])<0.01]          # v4 jaw servo exactly on the midline (symmetric T-bar)
    BOX=CAV&~OCC; DSC=FREEH&~OCC
    global STAGE; STAGE=[0,0,0]
    tries=[]
    if A_['id'].endswith('_R'):
        q=[x for x in placed if x['id']==A_['id'][:-2]+'_L']
        if q:
            R=np.diag([-1,1,1])@q[0]['R']; R[:,1]*=-1; tries.append((q[0]['c']*np.array([-1,1,1]),R))
    for c,R in tries:
        if in_mask(BOX,box_pts(c,R,dims+2.0,9)).all() and in_mask(DSC,sweep_pts(c,R,A_)).all(): return c,R
    for oris in ((ORI_JAW,) if big else (ORI24,ORI45)):
        best=None
        for R in oris:
            o1=box_pts(np.zeros(3),R,dims+2.0,9); o2=None
            okv=np.ones(len(cand),bool)
            for si,(chunk,M_) in enumerate(((o1[::9],BOX),(o1,BOX))):
                idx_=np.where(okv)[0]
                if not len(idx_): break
                okv[idx_]=in_mask(M_,(cand[idx_][:,None,:]+chunk[None]).reshape(-1,3)).reshape(len(idx_),-1).all(1)
                STAGE[si]=max(STAGE[si],int(okv.sum()))
            for k in np.where(okv)[0][:400]:
                if best is not None and k>=best[0]: break
                if in_mask(DSC,sweep_pts(cand[k],R,A_,2.5,0.6)).all():
                    best=(k,cand[k],R); STAGE[2]+=1; break
            continue
            k=np.where(okv)[0]
            if len(k) and (best is None or k[0]<best[0]): best=(k[0],cand[k[0]],R)
        if best is not None: return best[1],best[2]
    return None
def occupy(c,R,dims,big,horn,SWP):
    global OCC
    n=int(np.ceil((dims+3.0).max()/0.8))+1
    u=[np.linspace(-.5,.5,int(np.ceil(d/0.8))+1)*d for d in dims+2.0]
    P=c+np.array(np.meshgrid(*u,indexing='ij')).reshape(3,-1).T@R.T
    OCC|=rmark(np.vstack([P,SWP]))
_pri={'modA':0,'naso':1,'lipU':2,'lipL':2,'modB':3,'browIn':4,'browOut':5,'malar':6,'lidU':7,'lidL':8,'gazeX':9,'gazeY':9}
_rest=sorted([a for a in ACT if a['kind']!='jaw'],key=lambda a:_pri.get(a['id'].split('_')[0],9))
order=[a for a in ACT if a['kind']=='jaw']
for a in _rest:
    if a in order: continue
    order.append(a)
    if a['id'].endswith('_L'):
        pr=[b for b in _rest if b['id']==a['id'][:-2]+'_R']
        if pr: order.append(pr[0])
for A_ in order:
    r=place(A_)
    if r is None: r=place(A_,140)
    if r is None:
        log('!! no place for',A_['id'],'stage pass max',STAGE); A_['srv']=None; continue
    c,R=r; big=A_['kind']=='jaw'; sh=shaft_of(c,R,A_['dims'],big)
    placed.append(dict(id=A_['id'],c=c,R=R,dims=A_['dims'],disc=disc_pts(sh,R,A_['horn']+2.5))); occupy(c,R,A_['dims'],big,A_['horn'],sweep_pts(c,R,A_,2.0,1.5))
    A_['srv']=dict(c=c,R=R,dims=A_['dims'],body=A_['body'],shaft=sh,big=big,drum=bool(A_.get('drum')),r=float(A_['horn']))
    log('servo',A_['id'],c.round(1),'seed dist %.1f'%np.linalg.norm(c-A_['seed']))
# servo forbidden mask for routing
SERVOX=np.zeros(RG.shape,bool)
for A_ in ACT:
    if not A_.get('srv'): continue
    S_=A_['srv']; d_=S_['dims']+2.0
    u=[np.linspace(-.5,.5,int(np.ceil(d/0.8))+1)*d for d in d_]
    P=S_['c']+np.array(np.meshgrid(*u,indexing='ij')).reshape(3,-1).T@S_['R'].T
    SERVOX|=ndi.binary_dilation(rmark(P),ndi.generate_binary_structure(3,3),1)
# ======================= cable ends =======================
def set_end(c,EA):
    Ep=EA[0] if isinstance(EA,tuple) else EA
    if c['kind']=='plate' and isinstance(EA,tuple):
        P_=PL[plateIdx[c['plate']]]; mid=(P_['RO']+P_['RI'])/2; c['hook']=int(EA[1]); c['A']=mid[c['hook']]
    c['E']=Ep; c['u']=(Ep-c['A'])/np.linalg.norm(Ep-c['A'])
    if c['kind']=='plate':
        Ap=path_of(c['A'],c['poses']); m_=end_metrics(Ap,Ep); c.update(cosa=m_['mincos'],need=m_['need'],xs=m_['xs'].tolist(),Ap=Ap,mono=m_['mono'])
def path_of(p,poses): return np.array([p@R.T+t for R,t in poses])
def end_metrics(Ap,E):
    L=np.linalg.norm(Ap-E,axis=1); x=L[0]-L; tg=np.gradient(Ap,axis=0); tn=np.linalg.norm(tg,axis=1); u=(E-Ap)/L[:,None]
    cs=np.where(tn>1e-6,np.einsum('ij,ij->i',u,tg)/np.maximum(tn,1e-9),1.0)
    return dict(mono=bool(np.all(np.diff(x)>-0.02)),need=float(x[-1]),mincos=float(cs.min()),xs=x)
def valid_c(P,frame,clear=0.8):
    sdf=SDF_M if frame=='mand' else SDF_C
    I=RG.idx(np.atleast_2d(P)); okb=RG.inb(I)
    out=np.zeros(len(I),bool)
    ii=I[okb]
    out[okb]=INSIDE[ii[:,0],ii[:,1],ii[:,2]]&(DSKIN[ii[:,0],ii[:,1],ii[:,2]]>=1.6)&~ORAL[ii[:,0],ii[:,1],ii[:,2]]&~EYEX[ii[:,0],ii[:,1],ii[:,2]]
    out&=sdf(np.atleast_2d(P))<-clear
    return out
def tangent(v,n): v=v-(v@n)*n; return v/max(np.linalg.norm(v),1e-9)
CABLES=[]
for A_ in ACT:
    if not A_.get('srv') or A_['kind'] in ('jaw',): continue
    if A_['kind']=='gaze':
        axis=np.array([1.0,0,0]) if A_['id']=='gazeX' else np.array([0,1.0,0])
        for s in 'LR':
            E=EYE[s]; stud=E['c_new']-E['ax']*(R_EYE+2.5)
            for sg in (1,-1):
                d=axis*sg
                best=None
                for Le in (9,11,8,13,7):
                    for back in (0,2,4,6,8):
                        Ep=stud+d*Le-E['ax']*back
                        if valid_c(Ep,'cran',0.8)[0] and not EYEX[tuple(np.clip(RG.idx(Ep[None])[0],0,np.array(RG.shape)-1))]:
                            best=Ep; break
                    if best is not None: break
                if best is None: best=stud+d*9-E['ax']*4
                need=(R_EYE+2.5)*np.sin(np.radians(25 if A_['id']=='gazeX' else 20))
                CABLES.append(dict(act=A_['id'],sign=sg,eye=s,A=stud,E=best,frame='cran',need=need,u=(best-stud)/np.linalg.norm(best-stud),keys=[],kind='gaze'))
        continue
    P_=PL[A_['pi']]
    for cb in A_['cables']:
        if P_['lid']:
            s=P_['k'][-1]; E=EYE[s]; up=P_['k'].startswith('lidU')
            side=s=='L' and 1 or -1
            lat=side*(1 if up else -1)            # upper lid lever lateral, lower lid lever medial
            hub=E['c_new']+np.array([lat*(R_EYE+1.3),0,0]); tip=hub-E['ax']*7.0
            # +theta about +x closes the upper lid (front moves down); lever tip (behind) moves up
            th=cb['theta']; dirn=np.array([0,1.0,0])*np.sign(th)
            best=None
            for Le in (10,8,12,6):
                Ep=tip+dirn*Le
                if valid_c(Ep,'cran',0.8)[0]: best=Ep; break
            if best is None: best=tip+dirn*8
            cb.update(A=tip,E=best,hub=hub,lever=7.0,need_mm=abs(np.radians(th))*7.0)
            CABLES.append(dict(act=A_['id'],sign=cb['sign'],A=tip,E=best,frame='cran',need=abs(np.radians(th))*7.0,u=(best-tip)/np.linalg.norm(best-tip),
                keys=cb['keys'],kind='lid',theta=th,hub=hub,plate=P_['k'],cmax=cb['cmax']))
            continue
        # v4: hook point A on the plate, sheath end E chosen on the scan rigid path (pull must shorten monotonically,
        # cable direction vs path tangent cos as high as possible); the plate itself is guided by pins in slots
        poses=cb['poses']; mid=(P_['RO']+P_['RI'])/2; fr=cb['frame']
        cv=core_of(P_); nc=NRM[cv].mean(0); nc/=np.linalg.norm(nc)
        R1,t1=poses[-1]; chv=mid@R1.T+t1-mid; dd=chv.mean(0); dd/=max(np.linalg.norm(dd),1e-9)
        hooks=np.argsort(-(mid-mid.mean(0))@dd)[:12:3]
        ecs=[]
        for j in hooks:
            Ap=path_of(mid[j],poses); c_=Ap[-1]-Ap[0]; dirn=c_/max(np.linalg.norm(c_),1e-9); b2=np.cross(nc,dirn); b2/=max(np.linalg.norm(b2),1e-9); b3=np.cross(dirn,b2)
            for ang in (0,15,-15,30,-30):
                for el in (0,15,-15,30):
                    a_,e_=np.radians(ang),np.radians(el); dr=dirn*np.cos(a_)*np.cos(e_)+b2*np.sin(a_)*np.cos(e_)+b3*np.sin(e_)
                    for Le in (8,10,12,14,16,6,18,21,24,28):
                        Ep=Ap[-1]+dr*Le
                        if not valid_c(Ep,fr,0.6)[0]: continue
                        m_=end_metrics(Ap,Ep)
                        if m_['mono']: ecs.append((m_['mincos'],j,Ep)); break
        ecs.sort(key=lambda e:-e[0])
        if not ecs:
            j=hooks[0]; Ap=path_of(mid[j],poses); Ep=Ap[-1]+dd*10; ecs=[(0.0,j,Ep)]; log('  !! no valid monotone sheath end for',A_['id'],cb['sign'])
        mc,j,best=ecs[0]
        CABLES.append(dict(Ecands=[(e[2],e[1]) for e in ecs[:40]],act=A_['id'],sign=cb['sign'],A=mid[j],hook=int(j),E=best,frame=fr,u=(best-mid[j])/np.linalg.norm(best-mid[j]),keys=cb['keys'],
            kind='plate',plate=P_['k'],req=cb['req'],cmax=cb['cmax'],poses=poses))
        set_end(CABLES[-1],(best,j))
log('cable ends',len(CABLES))
# ======================= drum horns / sheath starts =======================
for A_ in ACT:
    if A_['kind']=='gaze': A_['drum']=True; A_['deg']=THMAX; A_['horn']=float(max(3.5,(R_EYE+2.5)*np.sin(np.radians(25))/(0.9*np.radians(THMAX))))
for A_ in ACT:
    S_=A_.get('srv')
    if not S_ or A_['kind']=='jaw': continue
    R=S_['R']; ez=R[:,2]; sh=S_['shaft']
    mine=[c for c in CABLES if c['act']==A_['id']]
    tgt=np.mean([c['E'] for c in mine],0)
    t=tangent(tgt-sh,ez); u0=np.cross(ez,t); u0/=np.linalg.norm(u0)
    S_.update(t=t,u0=u0,r=float(A_['horn']),drum=True)
    for c in mine:
        sg=c['sign']; tipv=sh+u0*A_['horn']*sg + ez*(0.0 if c.get('eye','L')=='L' else 2.0)   # gaze: L/R cables in two grooves
        c['tip0']=tipv; c['r']=float(A_['horn'])
        def inother(p):
            for q in ACT:
                if q is A_ or not q.get('srv'): continue
                if (np.abs((p-q['srv']['c'])@q['srv']['R'])<q['srv']['dims']/2+1.5).all(): return True
            return False
        for L_,h_ in ((8,0),(6,0),(11,0),(8,1.5),(14,0),(5,0),(8,3),(11,3)):
            Sp=tipv+t*L_+ez*h_
            if not inother(Sp) and not inother(tipv+t*L_/2+ez*h_/2): break
        c['S']=Sp; c['L0']=float(np.linalg.norm(c['S']-tipv))
        c['can']=float(A_['horn']*np.radians(A_['deg']))          # drum: pull = r*theta
# ======================= router =======================
OFFS=[o for o in itertools.product((-1,0,1),repeat=3) if o>(0,0,0)]
ROUTED=np.zeros(RG.shape,bool)
def route(Sp,Ep,frame,extra_forbid=None,margin=34,bundle=False):
    if frame=='mand':
        FORB=~INSIDE|(DSKIN<1.6)|ORAL|TEETH_L|EYEX|SERVOX|PLATEX_M|(ROUTED if not bundle else False); BONE=BONE_M|BONE_C
    else:
        FORB=~INSIDE|(DSKIN<1.6)|ORAL|TEETH_U|EYEX|SERVOX|PLATEX_C|(ROUTED if not bundle else False)|MSWEEP; BONE=BONE_C
    if extra_forbid is not None: FORB=FORB|extra_forbid
    lo=np.maximum(np.minimum(RG.idx(Sp[None])[0],RG.idx(Ep[None])[0])-int(margin/RH),0)
    hi=np.minimum(np.maximum(RG.idx(Sp[None])[0],RG.idx(Ep[None])[0])+int(margin/RH)+1,np.array(RG.shape))
    sub=tuple(slice(lo[a],hi[a]) for a in range(3))
    fb=FORB[sub].copy(); bn=BONE[sub]
    iS=RG.idx(Sp[None])[0]-lo; iE=RG.idx(Ep[None])[0]-lo
    for ii in (iS,iE):
        sl=tuple(slice(max(ii[a]-1,0),ii[a]+2) for a in range(3)); fb[sl]=False
    shp=fb.shape; N=int(np.prod(shp)); cost=np.where(bn,40.0,1.0)
    ids=np.arange(N).reshape(shp)
    rows=[];cols=[];wts=[]
    for o in OFFS:
        a=tuple(slice(max(0,-o[k]),shp[k]-max(0,o[k])) for k in range(3)); b=tuple(slice(max(0,o[k]),shp[k]-max(0,-o[k])) for k in range(3))
        ok=~fb[a]&~fb[b]; L=np.linalg.norm(o)*RH
        rows.append(ids[a][ok]); cols.append(ids[b][ok]); wts.append(L*(cost[a][ok]+cost[b][ok])/2)
    r=np.concatenate(rows); c=np.concatenate(cols); w=np.concatenate(wts)
    Gr=coo_matrix((np.r_[w,w],(np.r_[r,c],np.r_[c,r])),shape=(N,N)).tocsr()
    s_id=int(ids[tuple(iS)]); e_id=int(ids[tuple(iE)])
    dist,pred=sp_dijkstra(Gr,indices=s_id,return_predecessors=True)
    if not np.isfinite(dist[e_id]): return None
    path=[e_id]
    while path[-1]!=s_id: path.append(int(pred[path[-1]]))
    path=path[::-1]; I=np.array(np.unravel_index(path,shp)).T+lo
    return RG.o+I*RH
def smooth_path(P,frame,it=300):
    P=np.vstack(P); P=resample(P,2.0) if len(P)>3 else P; Q=P.copy()
    if frame=='mand': FORB=~INSIDE|ORAL|TEETH_L|EYEX|SERVOX
    else: FORB=~INSIDE|ORAL|TEETH_U|EYEX|SERVOX|MSWEEP
    for k in range(it):
        N_=Q.copy(); N_[1:-1]=0.25*Q[:-2]+0.5*Q[1:-1]+0.25*Q[2:]
        bad=in_mask(FORB,N_); bad[[0,-1]]=True
        Q=np.where(bad[:,None],Q,N_)
    return Q
from scipy.interpolate import splprep,splev
def spline_smooth(Q,frame):
    if frame=='mand': FORB=~INSIDE|ORAL|TEETH_L|EYEX|SERVOX
    else: FORB=~INSIDE|ORAL|TEETH_U|EYEX|SERVOX|MSWEEP
    Q=resample(Q,2.0)
    if len(Q)<6: return Q
    best=Q
    for f in (6.0,3.0,1.5,0.7,0.3):
        try:
            w=np.ones(len(Q)); w[[0,-1]]=50
            tck,u=splprep(Q.T,w=w,s=f*len(Q),k=3); R_=np.array(splev(np.linspace(0,1,max(20,len(Q)*2)),tck)).T
        except Exception: continue
        R_[0]=Q[0]; R_[-1]=Q[-1]
        if not in_mask(FORB,resample(R_,0.8)[1:-1]).any() and bend_min(R_)>bend_min(best): best=R_
        if best is R_: break
    return best
def resample(P,step):
    d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]
    s=np.arange(0,d[-1],step); s=np.r_[s,d[-1]]
    return np.c_[[np.interp(s,d,P[:,k]) for k in range(3)]].T
def bend_min(P):
    Q=resample(P,1.0); k=3
    if len(Q)<2*k+1: return 999.0
    a,b,c=Q[:-2*k],Q[k:-k],Q[2*k:]
    A=np.linalg.norm(b-a,axis=1);B=np.linalg.norm(c-b,axis=1);Cc=np.linalg.norm(c-a,axis=1)
    ar=np.linalg.norm(np.cross(b-a,c-a),axis=1)/2
    rad=A*B*Cc/(4*ar+1e-9); return float(rad.min())
def bone_runs(P,frame):
    Q=resample(P,0.3)
    occ=gs_at(MAND if frame=='mand' else CRAN,Q)
    occ=ndi.binary_closing(occ,np.ones(5,bool))|occ    # merge gaps < 1.2 mm (0.3 mm steps)
    runs=[];k=0
    while k<len(Q):
        if occ[k]:
            j=k
            while j<len(Q) and occ[j]: j+=1
            runs.append([Q[max(k-1,0)].tolist(),Q[min(j,len(Q)-1)].tolist()]); k=j
        else: k+=1
    return runs
def mark_routed(P):
    global ROUTED
    Q=resample(P,0.8); ROUTED|=ndi.binary_dilation(rmark(Q),ndi.generate_binary_structure(3,3),2)   # v4: 2 voxels (3.2 mm) apart
BEND_MIN=12.0     # PTFE sheath OD 2.5 mm: min bend radius (assumed)
# hinge-axis wire span for mandible cables: F (cranium, ~on the hinge axis -> isometric), G (on mandible)
def find_FG(side):
    cands=[]
    for x in np.arange(14,44,1.6)*side:
        for dy in np.arange(-10,24,1.6):
            for dz in np.arange(-10,12,1.6):
                Fp=np.array([x,p_c[1]+dy,p_c[2]+dz])
                if not valid_c(Fp,'cran',1.0)[0] or in_mask(MSWEEP|SERVOX|ORAL,Fp[None])[0]: continue
                cands.append((np.hypot(dy,dz),Fp))
    cands.sort(key=lambda t:t[0]); out=[]
    for dax,Fp in cands[::3][:40]:
        bestg=None
        for dy in np.arange(-16,-4,1.6):
            for dz in np.arange(-6,10,1.6):
                for dx in (0,-1.6*side,1.6*side):
                    Gp=Fp+np.array([dx,dy,dz])
                    if not valid_c(Gp,'mand',0.8)[0]: continue
                    if in_mask(BONE_C|ORAL,Gp[None])[0]: continue
                    L=[np.linalg.norm(Fp-rotx(Gp,p_c,a*PHI_DIR)[0]) for a in (0,JAW_MAX/2,JAW_MAX)]
                    ch=max(L)-min(L)
                    if bestg is None or ch<bestg[0]: bestg=(ch,Gp)
        if bestg: out.append(dict(F=Fp,G=bestg[1],dL=bestg[0]))
    return out
FGL={}
for side,ks in ((1,'L'),(-1,'R')):
    FGL[ks]=find_FG(side); log('hinge span candidates',ks,len(FGL[ks]),'best',FGL[ks][0]['F'].round(1) if FGL[ks] else None)
FG={k:(v[0] if v else None) for k,v in FGL.items()}
order_c=sorted(range(len(CABLES)),key=lambda i: np.linalg.norm(CABLES[i]['S']-CABLES[i]['E']))
def seg_mask(a,b,r=1):
    P=np.asarray(a)+np.outer(np.linspace(0,1,int(np.linalg.norm(np.asarray(b)-np.asarray(a))/0.8)+2),np.asarray(b)-np.asarray(a))
    return ndi.binary_dilation(rmark(P),ndi.generate_binary_structure(3,3),r)
def leads(c):
    t=c['S']-c['tip0']; t/=np.linalg.norm(t); S2=c['S']+t*6.0
    ue=(c['E']-c['A'])/np.linalg.norm(c['E']-c['A']); E2=c['E']+ue*6.0
    return S2,E2,seg_mask(c['tip0'],c['S'])|seg_mask(c['A'],c['E'])
for i in order_c:
    c=CABLES[i]
    if c['kind']=='plate' and c.get('Ecands'):
        good=[]
        for Ep in c['Ecands']:
            set_end(c,Ep); ld=c['E']+(c['E']-c['A'])/np.linalg.norm(c['E']-c['A'])*5.0
            if c['frame']=='mand': good=[Ep]; break
            if route(c['S'],ld if valid_c(ld,'cran',0.6)[0] else c['E'],'cran') is not None:
                good.append((c['cosa'],Ep))
                if c['cosa']>0.85 or len(good)>=4: break
        if good and c['frame']!='mand': set_end(c,max(good,key=lambda g:g[0])[1])
        elif c['Ecands']: set_end(c,c['Ecands'][0])
    lead=c['E']+(c['E']-c['A'])/np.linalg.norm(c['E']-c['A'])*5.0
    if not valid_c(lead,c['frame'],0.6)[0]: lead=c['E']
    if c['frame']=='mand':
        side='L' if c['E'][0]>0 else 'R'; p1=p2=None; fg=FG[side]
        for fg_ in FGL[side][:12]:
            p1=route(c['S'],fg_['F'],'cran')
            if p1 is None: continue
            p2=route(fg_['G'],lead,'mand')
            if p2 is not None: fg=fg_; break
        if p1 is None or p2 is None: log('  !! route fail',c['act'],c['sign'],'cran' if p1 is None else 'mand','S',c['S'].round(1),'F',fg['F'].round(1),'G',fg['G'].round(1),'E',c['E'].round(1)); c['ok']=False; continue
        q1=spline_smooth(smooth_path([c['S'],*p1[1:-1],fg['F']],'cran'),'cran'); q2=spline_smooth(smooth_path([fg['G'],*p2[1:-1],lead,c['E']],'mand'),'mand')
        c.update(path=q1,path2=q2,F=fg['F'],G=fg['G'],spanL=fg['dL'])
        c['runs']=bone_runs(q1,'cran'); c['runs2']=bone_runs(q2,'mand')
        c['bend']=min(bend_min(q1),bend_min(q2)); c['len']=float(np.sum(np.linalg.norm(np.diff(q1,axis=0),axis=1))+np.sum(np.linalg.norm(np.diff(q2,axis=0),axis=1)))
        mark_routed(q1); mark_routed(q2)
    else:
        S2,E2,XF=leads(c)
        p1=route(S2,E2,'cran',extra_forbid=XF)
        if p1 is None: p1=route(c['S'],lead,'cran'); S2=c['S']; E2=lead
        if p1 is None: p1=route(c['S'],lead,'cran',margin=70)
        if p1 is None: p1=route(c['S'],lead,'cran',margin=70,bundle=True); c['bundled']=p1 is not None
        else: p1=np.vstack([c['S'],p1])
        if p1 is None: log('  !! route fail',c['act'],c['sign'],'S',c['S'].round(1),'E',c['E'].round(1),'lead ok',bool(valid_c(lead,'cran',0.6)[0])); c['ok']=False; continue
        q1=spline_smooth(smooth_path([*p1[:-1],E2,c['E']],'cran'),'cran')
        c.update(path=q1); c['runs']=bone_runs(q1,'cran'); c['runs2']=[]
        c['bend']=bend_min(q1); c['len']=float(np.sum(np.linalg.norm(np.diff(q1,axis=0),axis=1)))
        mark_routed(q1)
    c['ok']=True
    log('route',c['act'],c['sign'],c.get('eye',''),'len %.0f'%c['len'],'drill',len(c['runs'])+len(c['runs2']),'minR %.1f'%c['bend'])
# ======================= v4: sheath-sheath separation (centre distance >= SEP between different cables) =======================
SEP=3.0
FM={'mand':~INSIDE|ORAL|TEETH_L|EYEX|SERVOX,'cran':~INSIDE|ORAL|TEETH_U|EYEX|SERVOX|MSWEEP}
segs=[]
for i,c in enumerate(CABLES):
    if not c.get('ok'): continue
    segs.append((i,'path','cran'))
    if c['frame']=='mand': segs.append((i,'path2','mand'))
for k_,key,fr in segs: CABLES[k_][key]=resample(CABLES[k_][key],1.0)
for it in range(150):
    allp=np.vstack([CABLES[k_][key] for k_,key,fr in segs]); own=np.concatenate([[k_]*len(CABLES[k_][key]) for k_,key,fr in segs])
    pr=cKDTree(allp).query_pairs(SEP,output_type='ndarray')
    if len(pr): pr=pr[own[pr[:,0]]!=own[pr[:,1]]]
    if not len(pr): break
    disp=np.zeros_like(allp)
    d=allp[pr[:,1]]-allp[pr[:,0]]; L=np.linalg.norm(d,axis=1); d=d/np.maximum(L,1e-6)[:,None]; push=(SEP+0.3-L)*0.5
    np.add.at(disp,pr[:,0],-d*push[:,None]); np.add.at(disp,pr[:,1],d*push[:,None])
    off=0
    for n,(k_,key,fr) in enumerate(segs):
        P=CABLES[k_][key]; m=len(P); dp=disp[off:off+m].copy(); off+=m
        if not np.abs(dp).any(): continue
        for _ in range(2): dp[1:-1]=0.25*dp[:-2]+0.5*dp[1:-1]+0.25*dp[2:]
        dp[:2]=0; dp[-2:]=0
        Q=P+dp*0.7; badm=in_mask(FM[fr],Q); Q[badm]=P[badm]
        Q[1:-1]=np.where(in_mask(FM[fr],0.5*Q[:-2]+0.5*Q[2:])[:,None],Q[1:-1],0.15*(Q[:-2]+Q[2:])+0.7*Q[1:-1])
        CABLES[k_][key]=Q
log('sheath separation relax: iterations',it,'pairs left',len(pr))
for i,c in enumerate(CABLES):
    if not c.get('ok'): continue
    c['runs']=bone_runs(c['path'],'cran'); c['runs2']=bone_runs(c['path2'],'mand') if c['frame']=='mand' else []
    c['bend']=min(bend_min(c['path']),bend_min(c['path2']) if c['frame']=='mand' else 999.0)
    c['len']=float(sum(np.sum(np.linalg.norm(np.diff(c[k],axis=0),axis=1)) for k in (('path','path2') if c['frame']=='mand' else ('path',))))
# ======================= v4 jaw: one servo, horn + T-bar, two rods to the coronoids =======================
JAWROD={}; JAWD=None
A_J=[a for a in ACT if a['kind']=='jaw'][0]; S_J=A_J.get('srv')
TB=4.0; XH=np.array([1.0,0,0]); SERVO_T=20.0; ETA=0.85      # kg.cm stall (가정, DS3218 class @6.8 V), linkage efficiency (가정)
def jtip(u0,h,th,ks):
    ez=S_J['R'][:,2]; w=np.cross(ez,u0); return S_J['shaft']+h*(u0*np.cos(th)+w*np.sin(th))+XH*TB*(1 if ks=='L' else -1)
def jphi(u0,h,L0,th,ks,Q):
    tip=jtip(u0,h,th,ks); f=lambda ph: np.linalg.norm(tip-rotx(Q,p_c,ph*PHI_DIR)[0])-L0
    phs=np.arange(-6.0,40.1,0.5); fv=np.array([f(p) for p in phs]); ch=np.where(np.sign(fv[:-1])!=np.sign(fv[1:]))[0]
    if not len(ch): return None
    k=ch[np.argmin(np.abs(phs[ch]))]; lo,hi=phs[k],phs[k+1]; flo=f(lo)
    for _ in range(30):
        m=(lo+hi)/2; fm=f(m)
        if fm*flo<=0: hi=m
        else: lo=m; flo=fm
    return (lo+hi)/2
if S_J:
    ez=S_J['R'][:,2]; Qs={'L':coronoid(1),'R':coronoid(-1)}; e1=S_J['R'][:,0]; e2=np.cross(ez,e1)
    best=None
    for h in (8.0,10.0,12.0,14.0):
        for a0 in range(0,360,15):
            u0=e1*np.cos(np.radians(a0))+e2*np.sin(np.radians(a0))
            for dirn in (1,-1):
                L0=np.linalg.norm(jtip(u0,h,0,'L')-Qs['L']); ths=np.radians(np.arange(0,151,3))*dirn; ph=[]
                for th in ths:
                    p_=jphi(u0,h,L0,th,'L',Qs['L'])
                    if p_ is None: break
                    ph.append(p_)
                    if p_>=JAW_MAX: break
                ph=np.array(ph)
                if len(ph)<3 or ph[-1]<JAW_MAX or np.any(np.diff(ph)<=0): continue
                th27=np.degrees(abs(ths[len(ph)-1])); ratio=np.diff(np.degrees(ths[:len(ph)]))/np.diff(ph)
                score=abs(ratio).min()*(1.0 if th27>=90 else 0.5)
                if best is None or score>best[0]: best=(score,h,a0,dirn,u0,L0,th27,np.abs(ratio),ph)
    if best:
        score,h,a0,dirn,u0,L0,th27,ratio,ph=best; A_J['horn']=h; S_J.update(u0=u0,t=np.cross(ez,u0),horn=h)
        for ks in 'LR':
            L0k=np.linalg.norm(jtip(u0,h,0,ks)-Qs[ks]); runs=[]
            for th in np.linspace(0,np.radians(th27),9)*dirn:
                pk=jphi(u0,h,L0k,th,ks,Qs[ks]) or 0
                runs+=bone_runs(resample(np.vstack([jtip(u0,h,th,ks),rotx(Qs[ks],p_c,pk*PHI_DIR)[0]]),0.5),'cran')
            JAWROD[ks]=dict(Q=Qs[ks],tip0=jtip(u0,h,0,ks),L0=float(L0k),dir=int(dirn),can=JAW_MAX,runs=runs)
        phm=np.array(ph); rr=ratio
        tq=[dict(phi=float(p_),ratio=float(r_),T=float(SERVO_T*r_*ETA)) for p_,r_ in zip(0.5*(phm[1:]+phm[:-1]),rr)]
        dphiLR=max(abs((jphi(u0,h,JAWROD['L']['L0'],th,'L',Qs['L']) or 0)-(jphi(u0,h,JAWROD['R']['L0'],th,'R',Qs['R']) or 0)) for th in np.linspace(0,np.radians(th27),12)*dirn)
        JAWD=dict(h=h,a0=a0,dir=int(dirn),th27=float(th27),tb=TB,servoT=SERVO_T,eta=ETA,torque=tq,dphiLR=float(dphiLR),
                  Tmin=float(min(t_['T'] for t_ in tq)),T27=float(tq[-1]['T']),resist=[8.0,20.0])
        log('jaw design h',h,'a0',a0,'dir',dirn,'servo sweep %.0f deg for %.0f deg'%(th27,JAW_MAX),'ratio min %.2f'%rr.min(),'T27 %.1f kg.cm'%JAWD['T27'],'L/R diff %.2f deg'%dphiLR)
    else: log('!! jaw linkage: no design reaches',JAW_MAX)
# ======================= mounts & enclosure =======================
dirs26=np.array([d for d in itertools.product((-1,0,1),repeat=3) if d!=(0,0,0)],float); dirs26/=np.linalg.norm(dirs26,axis=1)[:,None]
for A_ in ACT:
    S_=A_.get('srv')
    if not S_: continue
    c=S_['c']; hit=0
    for dv in dirs26:
        P=c+dv[None]*np.arange(2,160,0.8)[:,None]
        if gs_at(CRAN,P).any(): hit+=1
    S_['encl']=hit
    # mount strut: shortest ray from the servo's bottom face / tab ends to bone
    R=S_['R']; d_=S_['dims']; best=None
    starts=[c-R[:,2]*d_[2]/2]+[c+R[:,0]*sg*(d_[0]/2-2.5)+R[:,2]*(d_[2]/2-(12 if S_['big'] else 9)) for sg in (1,-1)]
    for p0 in starts:
        for dv in np.vstack([-R[:,2],R[:,0],-R[:,0],R[:,1],-R[:,1],dirs26]):
            P=p0+dv[None]*np.arange(1,35,0.8)[:,None]; b=gs_at(CRAN,P)
            if not b.any(): continue
            k=int(np.argmax(b)); L=float(np.linalg.norm(P[k]-p0))
            seg=P[:k]; clash=False
            for q in ACT:
                if q is A_ or not q.get('srv'): continue
                Pq=(seg-q['srv']['c'])@q['srv']['R']
                if len(seg) and (np.abs(Pq)<q['srv']['dims']/2+1.0).all(1).any(): clash=True; break
            if clash: continue
            if best is None or L<best[0]: best=(L,p0,P[k])
    S_['mount']=None if best is None else dict(a=best[1].tolist(),b=best[2].tolist(),L=best[0])
log('enclosure',{a['id']:a['srv']['encl'] for a in ACT if a.get('srv')})
# ======================= v4: plate guide pins, slots in bone (inclined rails), path error P2 =======================
PIN_L=2.5; SLOT_R=1.3
def arc3(p0,p1,p2,n=101):
    """circular arc through 3 points (straight line if collinear), n samples from p0 to p2"""
    a=p1-p0; b=p2-p0; axb=np.cross(a,b); den=2*np.dot(axb,axb)
    if den<1e-6: return p0+np.outer(np.linspace(0,1,n),p2-p0)
    cc=p0+(np.dot(b,b)*np.cross(axb,a)+np.dot(a,a)*np.cross(b,axb))/den
    r0=p0-cc; r2=p2-cc; nrm=axb/np.linalg.norm(axb); e1=r0/np.linalg.norm(r0); e2=np.cross(nrm,e1); R_=np.linalg.norm(r0)
    ang=np.arctan2(r2@e2,r2@e1)
    if ang<0: ang+=2*np.pi
    ts=np.linspace(0,ang,n); return cc+R_*(np.outer(np.cos(ts),e1)+np.outer(np.sin(ts),e2))
PINS={}
for P_ in PL:
    br=branches_of(P_['k'])
    if not br: continue
    sdf=SDF_M if P_['frame']=='mand' else SDF_C; X0=P_['RO']
    if P_['lid']:
        out=[]
        for cb in br:
            ax=cb['hinge_ax']; th=np.radians(cb['theta']); c0=EYE[P_['k'][-1]]['c_new']; errs=[]
            for k_,s in enumerate(SGRID):
                a_=th*s; K_=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]); Rh=np.eye(3)+np.sin(a_)*K_+(1-np.cos(a_))*K_@K_
                Rk,tk=cb['poses'][k_]; errs.append(np.linalg.norm((X0-c0)@Rh.T+c0-(X0@Rk.T+tk),axis=1).mean())
            cb['p2']=float(max(errs)); cb['p2rot']=0.0; out.append(cb['p2'])
        PINS[P_['k']]=dict(kind='hinge'); continue
    n_=NRM[P_['vs']]; tips=P_['RI']-n_*PIN_L; inb=sdf(tips)>0.3
    cand=np.where(inb)[0] if inb.sum()>=3 else np.arange(len(tips))
    j0=cand[np.argmax(np.linalg.norm(tips[cand]-tips[cand].mean(0),axis=1))]; j1=cand[np.argmax(np.linalg.norm(tips[cand]-tips[j0],axis=1))]
    ar=np.linalg.norm(np.cross(tips[cand]-tips[j0],tips[j1]-tips[j0]),axis=1); j2=cand[np.argmax(ar)]
    pj=[int(j0),int(j1),int(j2)]; T0=tips[pj]
    slots=[]; lifts=[]
    for cb in br:
        paths=[path_of(T0[q],cb['poses']) for q in range(3)]
        arcs=[arc3(p[0],p[5],p[10]) for p in paths]
        errs=[];rerr=[]
        for k_,s in enumerate(SGRID):
            Rk,tk=cb['poses'][k_]; tgt=X0@Rk.T+tk; best_=(1e9,0)
            for f in range(0,101,2):
                Rm,tm=kabsch(T0,np.array([arcs[q][f] for q in range(3)])); e=np.linalg.norm(X0@Rm.T+tm-tgt,axis=1).mean()
                if e<best_[0]: best_=(e,rot_deg(Rm.T@Rk))
            errs.append(best_[0]); rerr.append(best_[1])
        cb['p2']=float(max(errs)); cb['p2rot']=float(max(rerr))
        nb=NRM[P_['vs']][pj]; lifts.append(float(max(abs((p[-1]-p[0])@nb[q]) for q,p in enumerate(paths))))
        slots+=[a_[::5] for a_ in arcs]
    PINS[P_['k']]=dict(kind='rail',pins=pj,tips=T0,inbone=int(inb[pj].sum()),slots=slots,lift=max(lifts),bracket=bool(inb[pj].sum()<3))
log('P2 plate path error (mm): '+', '.join('%s%+d %.2f'%(A_['id'],cb['sign'],cb.get('p2',-1)) for A_ in ACT for cb in A_['cables']))
log('rails: '+', '.join('%s lift %.1f inbone %d'%(k,v['lift'],v['inbone']) for k,v in PINS.items() if v['kind']=='rail'))
# ======================= carve: curved sheath channels (whole path), pin slots, rod slots =======================
CH_R=1.7
PARTM={}
for k in ('lid','face','base','mandible'):
    V=Z['mv_'+k].astype(np.float32); Fc=Z['mf_'+k].astype(np.uint32)
    PARTM[k]=mf.Manifold(mf.Mesh(vert_properties=V,tri_verts=Fc))
def capsule(a,b,r,seg=10):
    return mf.Manifold.batch_hull([mf.Manifold.sphere(r,seg).translate(list(map(float,a))),mf.Manifold.sphere(r,seg).translate(list(map(float,b)))])
DC_=ndi.distance_transform_edt(~CRAN)*GS.h; DM_=ndi.distance_transform_edt(~MAND)*GS.h
def near(Dfield,P,r): return GS.sample(Dfield.astype(np.float32),P,order=1,cval=99.0)<r
def tube(P,r,Dfield,step=0.8):
    Q=resample(P,step); nb=near(Dfield,Q,r+1.5); out=[]
    for k in range(len(Q)-1):
        if nb[k] or nb[k+1]: out.append(capsule(Q[k],Q[k+1],r))
    return out
cr=[];mr=[]
for c in CABLES:
    if not c.get('ok'): continue
    cr+=tube(c['path'],CH_R,DC_)
    if c['frame']=='mand': mr+=tube(c['path2'],CH_R,DM_)
nch=len(cr)+len(mr)
for k,v in PINS.items():
    if v['kind']!='rail': continue
    tgt=mr if PL[plateIdx[k]]['frame']=='mand' else cr
    for a_ in v['slots']: tgt+=tube(a_,SLOT_R,DM_ if tgt is mr else DC_,0.6)
for ks,J_ in JAWROD.items():
    for a,b in J_['runs']: cr.append(capsule(a,b,2.8))
log('carve capsules cran',len(cr),'mand',len(mr),'(sheath %d)'%nch)
if cr:
    U=mf.Manifold.batch_boolean(cr,mf.OpType.Add)
    for k in ('lid','face','base'): PARTM[k]=PARTM[k]-U
if mr:
    U=mf.Manifold.batch_boolean(mr,mf.OpType.Add); PARTM['mandible']=PARTM['mandible']-U
PARTINFO=SOL['info']; os.makedirs(BUILD+'/print_v4',exist_ok=True)
for k,Mn in PARTM.items():
    parts_=Mn.decompose(); vols=[q.volume() for q in parts_]
    if len(parts_)>1:
        PARTINFO[k]['frag_dropped_cm3']=round(float((sum(vols)-max(vols))/1000),3); Mn=parts_[int(np.argmax(vols))]
    me=Mn.to_mesh(); tm_=trimesh.Trimesh(np.array(me.vert_properties)[:,:3],np.array(me.tri_verts),process=False)
    PARTINFO[k].update(dict(watertight_after_channels=bool(tm_.is_watertight),bodies_after=len(Mn.decompose()),bodies_before_drop=len(parts_),volume_after_cm3=round(float(tm_.volume)/1000,1)))
    tm_.export(BUILD+'/print_v4/%s.stl'%k)
    Mw=Mn.simplify(0.35); mw=Mw.to_mesh()
    PARTM[k]=(np.array(mw.vert_properties)[:,:3].astype(np.float32),np.array(mw.tri_verts).astype(np.uint32))
    log('part',k,PARTINFO[k])
pickle.dump(dict(CABLES=CABLES,ACT=ACT,JAWROD=JAWROD,JAWD=JAWD,FG=FG,PINS=PINS),open(BUILD+'/_v4_mech.pkl','wb'))
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'build_v4_skin.py'),encoding='utf-8').read())
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'build_v4_export.py'),encoding='utf-8').read())
