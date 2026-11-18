# exec'd from build_v3.py (shares its namespace): servos, cable routing, rods, channels, colours, export
# ======================= required motion per cable =======================
def core_of(P_): return P_['vs'][:P_['ncore']]
for A_ in ACT:
    P_=PL[plateIdx[A_['plate']]] if A_['plate'] else None
    A_['pi']=plateIdx[A_['plate']] if A_['plate'] else -1
    for cb in A_['cables']:
        req=np.zeros(3)
        for k in cb['keys']: req+=BS[k][core_of(P_)].mean(0)
        cb['req']=req
        if P_['lid']:
            s=P_['k'][-1]; c=EYE[s]['c_new']; cv=core_of(P_)
            def ang(Pts): return np.arctan2(Pts[:,1]-c[1],Pts[:,2]-c[2])
            dth=0
            for k in cb['keys']: dth+=np.degrees(np.median(np.unwrap(ang(BASE[cv]+BS[k][cv])-ang(BASE[cv]))))
            cb['theta']=float(dth)          # deg about +x
log('req done')
# ======================= routing grid / masks =======================
RH=1.6
RG=Grid(np.array([-82,-126,-92]),np.array([82,152,132]),RH)
def rmark(P):
    return RG.mark(P)
RCACHE=BUILD+'/_v3_rgrid.npz'
RX,RY,RZ=np.meshgrid(RG.x,RG.y,RG.z,indexing='ij'); RP=np.c_[RX.ravel(),RY.ravel(),RZ.ravel()]
def gs_at(Sfull,P):  # sample a GS-grid boolean at points
    I=GS.idx(P); ok=GS.inb(I); out=np.zeros(len(P),bool); out[ok]=Sfull[I[ok,0],I[ok,1],I[ok,2]]; return out
skin_all=mesh_of(0,14062)
oral=trimesh.convex.convex_hull(np.vstack([BASE[11248:13294],BASE[14062:21451]]))
if os.path.exists(RCACHE) and os.path.getmtime(RCACHE)>os.path.getmtime(BUILD+'/v3_solid.npz'):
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
ORI_JAW=[R for R in ORI_ALL if abs(abs(R[:,2]@np.array([1.0,0,0]))-1)<1e-6 or abs(abs(R[:,2]@np.array([0,0,1.0]))-1)<1e-6]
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
    A_['srv']=dict(c=c,R=R,dims=A_['dims'],shaft=sh,big=big)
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
        cv=core_of(P_); nc=NRM[cv].mean(0); nc/=np.linalg.norm(nc)
        req=cb['req']
        if cb['end']=='up': dd=tangent(np.array([0,1.0,0.0]),nc)*0.6+tangent(req,nc)*0.4; dd/=np.linalg.norm(dd)
        else: dd=tangent(req,nc)
        mid=(P_['RO']+P_['RI'])/2
        j=np.argmax((mid-mid[:P_['ncore']].mean(0))@dd); Aa=mid[j]
        fr=cb['frame']
        b2=np.cross(nc,dd); ecs=[]
        for ang in (0,15,-15,30,-30,45,-45,60,-60,75,-75,90,-90):
            a_=np.radians(ang); dr=dd*np.cos(a_)+b2*np.sin(a_)
            for Le in (12,10,14,8,16,6,18,21,24,28,32):
                for deep in (0,1.5,3,4.5,-1,6,8,10,12):
                    Ep=Aa+dr*Le-nc*deep
                    if valid_c(Ep,fr,0.6)[0]: ecs.append(Ep); break
                if len(ecs) and np.allclose(ecs[-1],Ep): break
            if len(ecs)>=14: break
        best=ecs[0] if ecs else None
        if best is None: best=Aa+dd*10; log('  !! no valid sheath end for',A_['id'],cb['sign'])
        u=(best-Aa)/np.linalg.norm(best-Aa)
        cosa=float(u@req/max(np.linalg.norm(req),1e-9))
        CABLES.append(dict(Ecands=ecs,act=A_['id'],sign=cb['sign'],A=Aa,E=best,frame=fr,need=float(np.linalg.norm(req)/max(cosa,0.2)),u=u,keys=cb['keys'],
            kind='plate',plate=P_['k'],cosa=cosa,req=req,cmax=cb['cmax']))
log('cable ends',len(CABLES))
# ======================= horn arms / sheath starts =======================
for A_ in ACT:
    S_=A_.get('srv')
    if not S_ or A_['kind']=='jaw': continue
    R=S_['R']; ez=R[:,2]; sh=S_['shaft']
    mine=[c for c in CABLES if c['act']==A_['id']]
    tgt=np.mean([c['E'] for c in mine],0)
    t=tangent(tgt-sh,ez); u0=np.cross(ez,t); u0/=np.linalg.norm(u0)
    S_.update(t=t,u0=u0)
    for c in mine:
        sg=c['sign']; tipv=sh+u0*A_['horn']*sg
        if A_['kind']=='gaze': tipv=tipv+ez*(0.0 if c['eye']=='L' else 0.0)+u0*sg*(-1.5 if c['eye']=='R' else 1.5)
        c['tip0']=tipv
        def inother(p):
            for q in ACT:
                if q is A_ or not q.get('srv'): continue
                if (np.abs((p-q['srv']['c'])@q['srv']['R'])<q['srv']['dims']/2+1.5).all(): return True
            return False
        for L_,h_ in ((8,3),(8,6),(6,3),(11,3),(8,9),(5,6),(11,6),(14,3)):
            Sp=tipv+t*L_+ez*h_
            if not inother(Sp) and not inother(tipv+t*L_/2+ez*h_/2): break
        c['S']=Sp; c['L0']=float(np.linalg.norm(c['S']-tipv))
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
    Q=resample(P,0.8); ROUTED|=ndi.binary_dilation(rmark(Q),ndi.generate_binary_structure(3,3),1)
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
def set_end(c,Ep):
    c['E']=Ep; c['u']=(Ep-c['A'])/np.linalg.norm(Ep-c['A'])
    if c['kind']=='plate':
        c['cosa']=float(c['u']@c['req']/max(np.linalg.norm(c['req']),1e-9)); c['need']=float(np.linalg.norm(c['req'])/max(c['cosa'],0.2))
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
# ======================= jaw rods =======================
JAWROD={}
for side,ks in ((1,'L'),(-1,'R')):
    A_=[a for a in ACT if a['id']=='jaw_'+ks][0]; S_=A_.get('srv')
    mp=GS.pts(MAND); sel=(mp[:,0]*side>25)&(mp[:,2]>p_c[2]+12)
    q=mp[sel]; Q=q[np.argmax(q[:,1])]            # coronoid tip region
    if not S_: continue
    R=S_['R']; ez=R[:,2]; sh=S_['shaft']
    t=tangent(Q-sh,ez); u0=-t   # horn arm points away from the rod at neutral? use arm perpendicular to rod
    w=np.cross(ez,t); u0=w/np.linalg.norm(w)
    tip0=sh+u0*A_['horn']; L0=float(np.linalg.norm(Q-tip0))
    S_.update(t=t,u0=u0)
    JAWROD[ks]=dict(Q=Q,tip0=tip0,L0=L0)
def jaw_phi(ks,th):
    A_=[a for a in ACT if a['id']=='jaw_'+ks][0]; S_=A_['srv']; J_=JAWROD[ks]
    tip=S_['shaft']+A_['horn']*(S_['u0']*np.cos(th)+np.cross(S_['R'][:,2],S_['u0'])*np.sin(th))
    f=lambda ph: np.linalg.norm(tip-rotx(J_['Q'],p_c,ph*PHI_DIR)[0])-J_['L0']
    phs=np.arange(-15.0,75.1,1.0); fv=np.array([f(p) for p in phs]); ch=np.where(np.sign(fv[:-1])!=np.sign(fv[1:]))[0]
    if not len(ch): return None
    lo,hi=phs[ch[0]],phs[ch[0]+1]; flo=f(lo)
    for _ in range(50):
        m=(lo+hi)/2; fm=f(m)
        if fm*flo<=0: hi=m
        else: lo=m; flo=fm
    return (lo+hi)/2
for ks in JAWROD:
    A_=[a for a in ACT if a['id']=='jaw_'+ks][0]; d=np.radians(A_['deg'])
    pp=jaw_phi(ks,d); nn=jaw_phi(ks,-d)
    JAWROD[ks]['dir']=1 if (pp or -99)>=(nn or -99) else -1
    JAWROD[ks]['can']=max(pp or 0,nn or 0)
    # rod sweep bone runs (slots)
    runs=[]
    for th in np.linspace(0,d,7)*JAWROD[ks]['dir']:
        ph=jaw_phi(ks,th) or 0
        S_=A_['srv']; tip=S_['shaft']+A_['horn']*(S_['u0']*np.cos(th)+np.cross(S_['R'][:,2],S_['u0'])*np.sin(th))
        seg=np.vstack([tip,rotx(JAWROD[ks]['Q'],p_c,ph*PHI_DIR)[0]])
        runs+=bone_runs(resample(seg,0.5),'cran')
    JAWROD[ks]['runs']=runs
    log('jaw rod',ks,'Q',JAWROD[ks]['Q'].round(1),'L %.1f'%JAWROD[ks]['L0'],'can %.1f deg'%JAWROD[ks]['can'],'slot runs',len(runs))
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
# ======================= carve channels (cables + rod slots) into print parts =======================
CH_R=1.7
PARTM={}
for k in ('lid','face','base','mandible'):
    V=Z['mv_'+k].astype(np.float32); Fc=Z['mf_'+k].astype(np.uint32)
    PARTM[k]=mf.Manifold(mf.Mesh(vert_properties=V,tri_verts=Fc))
def capsule(a,b,r):
    return mf.Manifold.batch_hull([mf.Manifold.sphere(r,12).translate(list(map(float,a))),mf.Manifold.sphere(r,12).translate(list(map(float,b)))])
cr=[];mr=[]
for c in CABLES:
    if not c.get('ok'): continue
    for a,b in c['runs']: cr.append(capsule(a,b,CH_R))
    for a,b in c['runs2']: mr.append(capsule(a,b,CH_R))
for ks,J_ in JAWROD.items():
    for a,b in J_['runs']: cr.append(capsule(a,b,2.8))
if cr:
    U=mf.Manifold.batch_boolean(cr,mf.OpType.Add)
    for k in ('lid','face','base'): PARTM[k]=PARTM[k]-U
if mr:
    U=mf.Manifold.batch_boolean(mr,mf.OpType.Add); PARTM['mandible']=PARTM['mandible']-U
PARTINFO=SOL['info']
for k,Mn in PARTM.items():
    me=Mn.to_mesh(); tm_=trimesh.Trimesh(np.array(me.vert_properties)[:,:3],np.array(me.tri_verts),process=False)
    PARTINFO[k].update(dict(watertight_after_channels=bool(tm_.is_watertight),bodies_after=len(Mn.decompose()),volume_after_cm3=round(float(tm_.volume)/1000,1)))
    tm_.export(BUILD+'/print_v3/%s.stl'%k)
    Mw=Mn.simplify(0.35); mw=Mw.to_mesh()
    PARTM[k]=(np.array(mw.vert_properties)[:,:3].astype(np.float32),np.array(mw.tri_verts).astype(np.uint32))
    log('part',k,PARTINFO[k].get('watertight_after_channels'),'web tris',len(PARTM[k][1]))
pickle.dump(dict(CABLES=CABLES,ACT=ACT,JAWROD=JAWROD,FG=FG),open(BUILD+'/_v3_mech.pkl','wb'))
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'build_v3_export.py'),encoding='utf-8').read())
