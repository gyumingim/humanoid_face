import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
import json,struct,time
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
from scipy.spatial import cKDTree
t0=time.time()
H,VT,F,FT,MAT=load_head()
NB=len(H)
# ---------------- neck cut: drop faces fully below NECK_Y, clamp the rest ----------------
keepF=[];keepT=[];keepM=[]
for f,ft,m in zip(F,FT,MAT):
    if min(f)<11248 and all(H[i,1]<NECK_Y for i in f): continue
    keepF.append(f);keepT.append(ft);keepM.append(m)
F,FT,MAT=keepF,keepT,keepM
used=set(i for f in F for i in f)
low=[i for i in used if i<11248 and H[i,1]<NECK_Y]
from collections import defaultdict
nbr=defaultdict(set)
for f in F:
    for k in range(len(f)): nbr[f[k]].add(f[(k+1)%len(f)]); nbr[f[k]].add(f[k-1])
Hn=H.copy()
for i in low:
    ups=[j for j in nbr[i] if H[j,1]>=NECK_Y]
    if ups:
        pts=[H[i]+(H[j]-H[i])*((NECK_Y-H[i,1])/(H[j,1]-H[i,1])) for j in ups]; Hn[i]=np.mean(pts,0)
    else: Hn[i,1]=NECK_Y
H=Hn
H[low,1]=NECK_Y
# ---------------- blendshapes ----------------
KEYS=['eyeBlink_L','eyeBlink_R','eyeWide_L','eyeWide_R','eyeSquint_L','eyeSquint_R','jawOpen','mouthSmile_L','mouthSmile_R','mouthFrown_L','mouthFrown_R',
'mouthStretch_L','mouthStretch_R','mouthPucker','mouthFunnel','mouthUpperUp_L','mouthUpperUp_R','mouthLowerDown_L','mouthLowerDown_R',
'cheekSquint_L','cheekSquint_R','browInnerUp_L','browInnerUp_R','browOuterUp_L','browOuterUp_R','browDown_L','browDown_R','noseSneer_L','noseSneer_R','mouthClose']
V0=load_v(DL+'/ict/generic_neutral_mesh.obj')*SC
BS={}
for k in KEYS:
    d=load_v(DL+'/ict/%s.obj'%k)*SC-V0
    d[low]=0
    BS[k]=d
print('blendshapes',time.time()-t0)
# ---------------- skin graph & normals ----------------
SK=11248
tri=tri_of(F,0,SK)
skin=trimesh.Trimesh(H[:SK],tri,process=False)
NRM=skin.vertex_normals.copy()
E=skin.edges_unique; L=np.linalg.norm(H[E[:,0]]-H[E[:,1]],axis=1)
G=coo_matrix((np.r_[L,L],(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),shape=(SK,SK)).tocsr()
LM=H[LM68]
def near_front(p,zmin=30):
    c=np.where(H[:9409,2]>zmin)[0]; d=np.linalg.norm(H[c,:2]-p[:2],axis=1); return c[d.argmin()]
def seeds(pts): return [near_front(np.asarray(p,float)) for p in pts]
def geo(src): return dijkstra(G,indices=src,min_only=True)
def sstep(e0,e1,x):
    t=np.clip((x-e0)/(e1-e0),0,1); return t*t*(3-2*t)
# anchors (skin fixed to bone, weight 0)
ANCH=[]
for s in (1,-1):
    o=lambda a,b: a if s>0 else b
    ANCH+= [('측두선(관자) '+o('좌','우'),LM[o(26,17)]+np.array([12*s,22,0])),
            ('외측 안와연 '+o('좌','우'),LM[o(45,36)]+np.array([11*s,-2,0])),
            ('광대 인대 '+o('좌','우'),LM[o(45,36)]+np.array([14*s,-36,0])),
            ('하악 인대 '+o('좌','우'),LM[o(11,5)]+np.array([-6*s,4,0])),
            ('귀 앞 '+o('좌','우'),LM[o(15,1)]+np.array([-4*s,10,0]))]
ANCH+=[('콧등',LM[28]),('턱끝',LM[8]+np.array([0,8,0]))]
anchor_idx=[near_front(p,-90) if '귀' in n else near_front(p) for n,p in ANCH]
dA=geo(anchor_idx)
amul=sstep(1.5,9.0,dA)
# ---------------- plates ----------------
PL=[]
def plate(k,name,reg,pts,rc,fe,col,side=0,onjaw=False,lid=False):
    PL.append(dict(k=k,n=name,reg=reg,seeds=seeds(pts),rc=rc,fe=fe,c=col,side=side,onjaw=onjaw,lid=lid))
for s,ks,kn in ((1,'L','좌'),(-1,'R','우')):
    o=lambda a,b: a if s>0 else b
    up=np.array([0,9,0])
    plate('browIn_'+ks,'눈썹 안쪽 판 '+kn,'이마·눈썹 안쪽',[LM[o(22,21)]+up,LM[o(23,20)]+up],6,9,o(0xe4572e,0xf28b6b),s)
    plate('browOut_'+ks,'눈썹 바깥 판 '+kn,'이마·눈썹 바깥',[LM[o(24,19)]+up,LM[o(25,18)]+up,LM[o(26,17)]+up+np.array([-3*s,0,0])],6,9,o(0xd9480f,0xf59f00),s)
    e_out,e_bot=LM[o(45,36)],LM[o(46,41)]
    plate('malar_'+ks,'광대 지방 판 '+kn,'광대(볼 위)',[e_bot+np.array([4*s,-20,0]),e_out+np.array([0,-22,0])],8,10,o(0xf2a541,0xf7c886),s)
    wing,corner=LM[o(35,31)],LM[o(54,48)]
    plate('naso_'+ks,'비순 지방 판 '+kn,'비순(팔자)',[wing+np.array([9*s,-3,0]),(wing+corner)/2+np.array([10*s,0,0])],4.5,7,o(0x8cb33f,0xb5d27b),s)
    plate('mod_'+ks,'입꼬리(모디올러스) 판 '+kn,'모디올러스',[corner+np.array([6*s,0,0])],4.5,7,o(0xd63aa0,0xe88ac6),s)
    plate('lidL_'+ks,'아랫눈꺼풀 링 '+kn,'아랫눈꺼풀',[LM[o(46,41)]+np.array([0,-3,0]),LM[o(47,40)]+np.array([0,-3,0])],3,7,o(0x00a8ff,0x7fd3ff),s,lid=True)
plate('lipU','윗입술 판','윗입술',[LM[i]+np.array([0,1.5,0]) for i in (49,50,51,52,53)],4,8,0x2e86de)
plate('lipL','아랫입술 판','아랫입술',[LM[i]+np.array([0,-2,0]) for i in (55,56,57,58,59)],4,8,0x16a5a5,onjaw=True)
W=np.zeros((len(PL),SK))
for i,P in enumerate(PL):
    d=geo(P['seeds'])
    P['d']=d
    W[i]=sstep(P['rc']+P['fe'],P['rc'],d)
W*=amul[None]
# skin response: silicone spreads plate motion wider than the plate itself
WS=np.zeros_like(W)
for i,P in enumerate(PL):
    fs=12.0 if (P['lid'] or P['k'] in ('lipU','lipL')) else max(2.6*P['fe'],20.0)
    WS[i]=sstep(P['rc']+fs,P['rc']*0.6,P['d'])**1.3
WS*=amul[None]
sumw=WS.sum(0); Wn=WS/np.maximum(1,sumw)[None]
print('plates',time.time()-t0,'max sum',sumw.max().round(2))
# ---------------- skull ----------------
SKL=np.load(BUILD+'/skull.npz')
names=list(SKL['names'])
BV={n:SKL['v_'+n] for n in names}; BF={n:SKL['f_'+n] for n in names}
condL,condR=SKL['condL'],SKL['condR']
# jaw pivots: ICT equivalent rotation vs condyle hinge
A=V0[19247:21451]; Bq=(load_v(DL+'/ict/jawOpen.obj')*SC)[19247:21451]
ca,cb=A.mean(0),Bq.mean(0); U_,S_,Vt_=np.linalg.svd((A-ca).T@(Bq-cb)); Rm=Vt_.T@U_.T
ang_ict=np.degrees(np.arccos(np.clip((np.trace(Rm)-1)/2,-1,1)))
p_ict,_,_,_=np.linalg.lstsq(np.eye(3)-Rm,cb-Rm@ca,rcond=None); p_ict[0]=0
p_c=(condL+condR)/2; p_c[0]=0
tip=A[np.argmax(A[:,2])]
def rotx(v,piv,deg):
    a=np.radians(deg); c,s=np.cos(a),np.sin(a); d=v-piv
    return piv+np.c_[d[:,0],d[:,1]*c-d[:,2]*s,d[:,1]*s+d[:,2]*c]
# sign: jawOpen moves chin down: find sign of ICT rotation
tipB=Bq[np.argmax(A[:,2])]
sgn=1 if np.linalg.norm(rotx(tip[None],p_ict,ang_ict)[0]-tipB)<np.linalg.norm(rotx(tip[None],p_ict,-ang_ict)[0]-tipB) else -1
ang_ict*=sgn
target_disp=tipB-tip
best=None
for a in np.arange(5,40,0.25)*np.sign(ang_ict):
    e=np.linalg.norm(rotx(tip[None],p_c,a)[0]-tipB)
    if best is None or e<best[0]: best=(e,a)
ang_c=best[1]
print('ICT jaw',round(ang_ict,2),p_ict.round(1),' condyle hinge',p_c.round(1),'angle for same chin',ang_c,'err',round(best[0],2))
# wJaw per base vertex: fraction of rigid ICT jaw motion
rig=rotx(V0,p_ict,ang_ict)-V0
bj=BS['jawOpen']
den=np.einsum('ij,ij->i',rig,rig)+4.0
wJ=np.clip(np.einsum('ij,ij->i',bj,rig)/den,0,1)
# smooth on skin graph (removes creases where the ratio is noisy)
Gn=G.copy(); Gn.data[:]=1.0; deg=np.asarray(Gn.sum(1)).ravel()+1e-9
ws=wJ[:SK].copy()
for it in range(12): ws=0.5*ws+0.5*(Gn@ws)/deg
wJ[:SK]=ws
wJ[19247:21451]=1.0
# ---------------- print split ----------------
LID_Y=82.0
def group_of(n):
    if n=='mandible': return 'mandible'
    if n in ('frontal','parietal_L','parietal_R','occipital','temporal_L','temporal_R','sphenoid'): return 'vault'
    return 'face'
PARTS={'lid':[],'face':[],'base':[],'mandible':[]}
for n in names:
    m=trimesh.Trimesh(BV[n],BF[n],process=False)
    g=group_of(n)
    if g=='mandible': PARTS['mandible'].append((n,m)); continue
    if g=='face': PARTS['face'].append((n,m)); continue
    up=trimesh.intersections.slice_mesh_plane(m,[0,1,0],[0,LID_Y,0])
    dn=trimesh.intersections.slice_mesh_plane(m,[0,-1,0],[0,LID_Y,0])
    if up is not None and len(up.faces): PARTS['lid'].append((n,up))
    if dn is not None and len(dn.faces):
        if n=='frontal':
            # frontal below lid line belongs to facial skeleton (brow ridge + orbital roofs)
            PARTS['face'].append((n,dn))
        else: PARTS['base'].append((n,dn))
for k,v in PARTS.items(): print('part',k,[n for n,_ in v],sum(len(m.faces) for _,m in v))
allbone=np.vstack([m.vertices for k in PARTS for _,m in PARTS[k]])
# dense bone sample for collision
samp=[]
for k in PARTS:
    for n,m in PARTS[k]:
        if n in ('concha_L','concha_R','vomer','ethmoid'): continue   # thin inner bones not printed (servo bay)
        p,_=trimesh.sample.sample_surface_even(m,int(m.area/1.2)+50) if m.area>0 else (np.zeros((0,3)),None)
        samp.append((k,np.vstack([p,m.vertices])))
bonePts={k:np.vstack([p for kk,p in samp if kk==k]) for k in PARTS}
cran=np.vstack([bonePts[k] for k in ('lid','face','base')])
mand=bonePts['mandible']
print('bone samples',{k:len(v) for k,v in bonePts.items()},time.time()-t0)
# bosses: lid seam ring + face/base contact
bosses=[]
ring=np.vstack([m.vertices[np.abs(m.vertices[:,1]-LID_Y)<0.6] for _,m in PARTS['lid']])
if len(ring):
    ang=np.arctan2(ring[:,0],ring[:,2])
    for a in np.radians([25,90,155,-155,-90,-25]):
        j=np.argmin(np.abs(np.angle(np.exp(1j*(ang-a))))); p=ring[j]; c=np.array([0,LID_Y,p[2]*0.0])
        inward=(np.array([0,LID_Y,-5])-p); inward[1]=0; inward/=np.linalg.norm(inward)
        bosses.append(dict(p=(p+inward*4).tolist(),ax=[0,1,0],seam='lid'))
fpts=np.vstack([m.vertices for _,m in PARTS['face']]); bpts=np.vstack([m.vertices for _,m in PARTS['base']])
tb=cKDTree(bpts); dd,_=tb.query(fpts)
cont=fpts[dd<1.2]
if len(cont):
    # pick 6 spread contact points (farthest point sampling)
    sel=[cont[np.argmax(cont[:,0])]]
    for _ in range(5):
        dmin=np.min([np.linalg.norm(cont-s,axis=1) for s in sel],axis=0); sel.append(cont[np.argmax(dmin)])
    for p in sel: bosses.append(dict(p=p.tolist(),ax=[0,0,1],seam='face'))
print('bosses',len(bosses))
# ---------------- plate shells (offset from skin inner surface, riding 1 mm over bone) ----------------
TEETH=np.vstack([V0[14062:21451]])
rayTargets=trimesh.Trimesh(np.vstack([m.vertices for k in ('face','base','mandible','lid') for _,m in PARTS[k]]),
    np.vstack([m.faces+o for (m,o) in (lambda lst:[(mm,off) for mm,off in zip(lst,np.cumsum([0]+[len(x.vertices) for x in lst])[:-1])])([m for k in ('face','base','mandible','lid') for _,m in PARTS[k]])]),process=False)
treeBone=cKDTree(np.vstack([cran,mand,TEETH]))
PLATE_T=1.6; GAP=1.0
plates_out=[]
for i,P in enumerate(PL):
    core=np.where((W[i]>0.97))[0]; fea=np.where((W[i]>0.12)&(W[i]<=0.97))[0]
    vs=np.r_[core,fea]
    # bone distance along -normal: march
    depth=np.zeros(len(vs))
    for j,v in enumerate(vs):
        n=NRM[v]; p=H[v]; hit=None
        for t in np.arange(1.0,22.0,0.5):
            dd,_=treeBone.query(p-n*t)
            if dd<1.0: hit=t; break
        h=hit if hit is not None else 14.0
        depth[j]=np.clip(h-GAP-PLATE_T,2.5,12.0)
    P['vs']=vs; P['ncore']=len(core); P['depth']=depth
    # faces fully inside
    S=set(vs.tolist()); loc={v:j for j,v in enumerate(vs)}
    fl=[[loc[a],loc[b],loc[c]] for a,b,c in tri if a in S and b in S and c in S]
    P['faces']=np.array(fl,dtype=np.int64)
    print('plate',P['k'],'core',len(core),'feather',len(fea),'faces',len(fl),'depth med',np.median(depth).round(1))
# ---------------- servo actions: (plate, +key, -key) -> required travel ----------------
ACT=[]
def act(id,n,plate,kp,kn,horn=12,deg=50,grp='',seed=None,hint=''):
    ACT.append(dict(id=id,n=n,plate=plate,kp=kp,kn=kn,horn=horn,deg=deg,grp=grp,seed=seed,hint=hint))
for s,ks,kn in ((1,'L','좌'),(-1,'R','우')):
    act('browIn_'+ks,'눈썹 안쪽 '+kn,'browIn_'+ks,['browInnerUp_'+ks],['browDown_'+ks],horn=10,grp='cran',seed=[14*s,72,48],hint='+올림 / −찡그림')
    act('browOut_'+ks,'눈썹 바깥 '+kn,'browOut_'+ks,['browOuterUp_'+ks],['browDown_'+ks],horn=10,grp='cran',seed=[38*s,70,40],hint='+올림 / −내림')
    act('lidU_'+ks,'윗눈꺼풀 '+kn,None,['eyeBlink_'+ks],['eyeWide_'+ks],horn=12,deg=55,grp='orbit',seed=[30*s,60,22],hint='+감음 / −크게 뜸')
    act('lidL_'+ks,'아랫눈꺼풀 '+kn,'lidL_'+ks,['eyeSquint_'+ks],[],horn=8,grp='orbit',seed=[44*s,50,10],hint='+올림(찡긋)')
act('gazeX','눈동자 좌우(공용)',None,[],[],horn=10,deg=45,grp='orbit',seed=[0,58,30],hint='±25°')
act('gazeY','눈동자 상하(공용)',None,[],[],horn=10,deg=45,grp='orbit',seed=[0,48,0],hint='±20°')
for s,ks,kn in ((1,'L','좌'),(-1,'R','우')):
    act('malar_'+ks,'광대 '+kn,'malar_'+ks,['cheekSquint_'+ks],[],horn=10,grp='mid',seed=[38*s,30,-5],hint='+올림')
    act('naso_'+ks,'비순 '+kn,'naso_'+ks,['mouthSmile_'+ks],['mouthUpperUp_'+ks],horn=14,grp='mid',seed=[24*s,22,2],hint='+미소 주름 / −윗입술 올림')
    act('modA_'+ks,'입꼬리 올림/내림 '+kn,'mod_'+ks,['mouthSmile_'+ks],['mouthFrown_'+ks],horn=20,grp='mid',seed=[30*s,36,-28],hint='+미소 / −찡그림')
    act('modB_'+ks,'입꼬리 당김/오므림 '+kn,'mod_'+ks,['mouthStretch_'+ks],['mouthPucker'],horn=14,grp='mid',seed=[28*s,38,-52],hint='+옆으로 / −오므림')
act('lipU','윗입술',  'lipU',['mouthUpperUp_L','mouthUpperUp_R'],['mouthFunnel'],horn=12,grp='mid',seed=[0,45,-40],hint='+올림 / −내밂')
act('lipL','아랫입술(턱 탑재)','lipL',['mouthLowerDown_L','mouthLowerDown_R'],['mouthFunnel'],horn=10,grp='jawm',seed=[0,-60,66],hint='+내림 / −내밂')
act('jaw','턱 (MG996R급)',None,['jawOpen'],[],horn=25,deg=60,grp='neck',seed=[0,-38,-38],hint='0–%.0f° 벌림'%abs(ang_c))
plateIdx={P['k']:i for i,P in enumerate(PL)}
FIELDS=[]   # (act index, sign, plate index or -1, key) -> sparse field
def addfield(ai,sg,pi,key):
    d=BS[key]
    if pi>=0:
        w=np.zeros(NB); w[:SK]=Wn[pi]
        if PL[pi]['onjaw']: pass
        d=d*w[:,None]
    m=np.linalg.norm(d,axis=1); idx=np.where(m>0.02)[0]
    FIELDS.append(dict(a=ai,s=sg,p=pi,key=key,idx=idx,d=d[idx]))
    return d
for ai,A_ in enumerate(ACT):
    pi=plateIdx.get(A_['plate'],-1)
    req={}
    for sg,keys in ((1,A_['kp']),(-1,A_['kn'])):
        if not keys: continue
        tot=np.zeros((NB,3))
        for k in keys: tot+=addfield(ai,sg,pi,k)
        if pi>=0:
            core=PL[pi]['vs'][:PL[pi]['ncore']]
            T=BS[keys[0]][core].mean(0)*0
            for k in keys: T+=BS[k][core].mean(0)
        else:
            T=np.zeros(3)
            if A_['id'].startswith('lidU'):
                ks=A_['id'][-1]; lv=LM68[44] if ks=='L' else LM68[37]
                T=sum(BS[k][lv] for k in keys); A_['lidv']=int(lv)
            if A_['id']=='jaw': T=BS['jawOpen'][LM68[8]]
        req[sg]=T
    A_['req']={str(k):v.tolist() for k,v in req.items()}
    A_['pi']=pi
print('fields',len(FIELDS),sum(len(f['idx']) for f in FIELDS),time.time()-t0)
# ---------------- servo placement ----------------
SG90=np.array([32.2,12.2,26.7])    # tabs length x width x height(incl. shaft boss)
MG996=np.array([54.0,20.0,43.0])
vox=2.0
lo=allbone.min(0)-4; hi=allbone.max(0)+4
gx=np.arange(lo[0],hi[0],vox); gy=np.arange(lo[1]-40,hi[1],vox); gz=np.arange(lo[2],hi[2],vox)
GX,GY,GZ=np.meshgrid(gx,gy,gz,indexing='ij'); GP=np.c_[GX.ravel(),GY.ravel(),GZ.ravel()]
treeC=cKDTree(cran)
dc,_=treeC.query(GP,distance_upper_bound=6)
occ=(dc<1.6).reshape(GX.shape)
def hits(o,axis,rev):
    a=np.flip(o,axis) if rev else o
    c=np.maximum.accumulate(a,axis=axis)
    c=np.flip(c,axis) if rev else c
    # strictly beyond: shift
    return c
enc=np.zeros(GX.shape,int)
for ax in range(3):
    for rev in (False,True):
        a=np.flip(occ,ax) if rev else occ
        c=np.cumsum(a,axis=ax)>0
        c=np.flip(c,ax) if rev else c
        # c[i] = some occupied voxel at index <= i in scan direction -> means hit when looking backwards; we want 'ahead' -> use opposite
        enc+=c
encl=enc.reshape(-1)
eyeC=[SKL['eyeL'],SKL['eyeR']]
mouthHull=trimesh.convex.convex_hull(np.vstack([V0[11248:13294],V0[14062:21451]]))
inMouth=mouthHull.contains(GP)
mandSweep=np.vstack([rotx(mand[::3],p_c,a) for a in np.linspace(0,ang_c,6)])
treeM=cKDTree(np.vstack([mandSweep,rotx(V0[19247:21451][::2],p_c,ang_c)]))
dm,_=treeM.query(GP,distance_upper_bound=6)
free_gen=(dc>=2.0)&(~inMouth)&(dm>=3.0)
for c in eyeC: free_gen&=np.linalg.norm(GP-c,axis=1)>15.5
FREE={'cran':free_gen&(encl>=6),'orbit':free_gen&(encl>=6),'mid':free_gen&(encl>=5),'jawm':(dc>=2.0)&(~inMouth),'neck':free_gen}
print('voxels',GP.shape,{k:int(v.sum()) for k,v in FREE.items()},time.time()-t0)
# skin inner check for neck servo
closed_skin=skin
def box_pts(c,R,dims,n=4):
    u=np.linspace(-.5,.5,n); P=np.array(np.meshgrid(u,u,u,indexing='ij')).reshape(3,-1).T*dims
    return c+P@R.T
def orients():
    out=[]
    import itertools
    for perm in itertools.permutations(range(3)):
        for sg in itertools.product((1,-1),repeat=2):
            R=np.zeros((3,3)); R[perm[0],0]=sg[0]; R[perm[1],1]=sg[1]; R[:,2]=np.cross(R[:,0],R[:,1]); out.append(R)
    # add 45 deg yaw/pitch variants
    extra=[]
    for R in out[:]:
        for ang in (np.pi/4,-np.pi/4):
            c,s=np.cos(ang),np.sin(ang)
            for Q in (np.array([[c,0,s],[0,1,0],[-s,0,c]]),np.array([[1,0,0],[0,c,-s],[0,s,c]])): extra.append(Q@R)
    return out+extra
ORI=orients()
gridIdx=lambda P: np.clip(np.round((P-np.array([gx[0],gy[0],gz[0]]))/vox).astype(int),0,np.array(GX.shape)-1)
def free_at(P,mask):
    I=gridIdx(P); return mask.reshape(GX.shape)[I[:,0],I[:,1],I[:,2]]
placed=[]
def obb_overlap(c1,R1,d1,c2,R2,d2,margin=1.0):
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
treeAllBone=cKDTree(np.vstack([cran,mand]))
def bone_in_box(c,R,dims,margin=1.0):
    r=np.linalg.norm(dims)/2+margin
    ii=treeAllBone.query_ball_point(c,r)
    if not ii: return 0
    P=(np.vstack([cran,mand])[ii]-c)@R
    return int(np.all(np.abs(P)<dims/2+margin,axis=1).sum())
ALLB=np.vstack([cran,mand])
def bone_in_box(c,R,dims,margin=1.0):
    r=np.linalg.norm(dims)/2+margin
    ii=treeAllBone.query_ball_point(c,r)
    if not ii: return 0
    P=(ALLB[ii]-c)@R
    return int(np.all(np.abs(P)<dims/2+margin,axis=1).sum())
def place(A_):
    dims=MG996 if A_['id']=='jaw' else SG90
    mask=FREE[A_['grp']]
    seed=np.array(A_['seed'],float)
    cand=GP[mask&(np.linalg.norm(GP-seed,axis=1)<45)]
    cand=cand[np.argsort(np.linalg.norm(cand-seed,axis=1))]
    # mirror of the left-side partner first (symmetry)
    tries=[]
    if A_['id'].endswith('_R'):
        q=[x for x in placed if x['id']==A_['id'][:-2]+'_L']
        if q:
            Mx=np.diag([-1,1,1]); Rm_=Mx@q[0]['R']@Mx; Rm_[:,2]=np.cross(Rm_[:,0],Rm_[:,1])
            tries.append((q[0]['c']*np.array([-1,1,1]),Rm_))
    for c,R in tries:
        pts=box_pts(c,R,dims+2)
        if free_at(pts,mask).all() and not any(obb_overlap(c,R,dims,q['c'],q['R'],q['dims'],1.5) for q in placed) and bone_in_box(c,R,dims,1.0)==0: return c,R,dims
    for c in cand[:20000:2]:
        for R in ORI[:24]:
            if not free_at(box_pts(c,R,dims+2,2),mask).all(): continue
            pts=box_pts(c,R,dims+2)
            if not free_at(pts,mask).all(): continue
            if any(obb_overlap(c,R,dims,q['c'],q['R'],q['dims'],1.5) for q in placed): continue
            if bone_in_box(c,R,dims,1.0)>0: continue
            if A_['id'] in ('jaw','lipL'):
                cp,dd,tid=trimesh.proximity.closest_point(skin,pts)
                ins=np.einsum('ij,ij->i',pts-cp,skin.face_normals[tid])<-3
                if not ins.all(): continue
            return c,R,dims
    return None
for A_ in ACT:
    r=place(A_)
    if r is None:
        print('!! no place for',A_['id']); A_['srv']=None; continue
    c,R,dims=r; placed.append(dict(c=c,R=R,dims=dims,id=A_['id']))
    A_['srv']=dict(c=c.tolist(),R=R.tolist(),dims=dims.tolist(),dseed=float(np.linalg.norm(c-np.array(A_['seed']))))
    print('servo',A_['id'],c.round(1),'dist from seed',round(A_['srv']['dseed'],1))
print('placement',time.time()-t0)
# ---------------- skin tint (sRGB) ----------------
from matplotlib.path import Path as MPath
X=H[:SK]
base_c=np.array([0.86,0.66,0.55])
col=np.tile(base_c,(SK,1))
def mix(m,c):
    global col
    col=col*(1-m[:,None])+np.array(c)[None]*m[:,None]
def gauss(p,r): return np.exp(-np.sum((X-p)**2,1)/(2*r*r))
for i in (31,35): pass
for P_ in PL:
    if P_['k'].startswith('malar'): mix(0.22*gauss(H[P_['seeds'][0]],16),[0.85,0.52,0.47])
mix(0.16*gauss(LM[30]+np.array([0,-4,0]),9),[0.85,0.5,0.45])
ear=(np.abs(X[:,0])>64)&(X[:,1]>-12)&(X[:,1]<48)&(X[:,2]>-30)&(X[:,2]<40); mix(0.18*ear,[0.84,0.5,0.45])
for e in ((36,37,38,39,40,41),(42,43,44,45,46,47)):
    c=LM[list(e)].mean(0); mix(0.05*gauss(c,9)*(X[:,2]>50),[0.70,0.48,0.45])
poly=LM[48:60,:2]; path=MPath(poly)
inside=path.contains_points(X[:,:2],radius=-0.0)&(X[:,2]>LM[48,2]-6)
from scipy.ndimage import gaussian_filter1d
# smooth lip mask on graph: average with neighbours a few times
m=inside.astype(float)
nb=[[] for _ in range(SK)]
for a,b in E: nb[a].append(b); nb[b].append(a)
for it in range(3): m=np.array([0.5*m[i]+0.5*np.mean(m[nb[i]]) if nb[i] else m[i] for i in range(SK)])
mix(0.62*m,[0.70,0.38,0.38]); LIPM=m
# eyebrows: hair strip along brow landmarks
for lo_,hi_ in ((17,22),(22,27)):
    pts=LM[lo_:hi_]
    d=np.min([np.linalg.norm(X-q,axis=1) for q in np.vstack([pts[:-1]*(1-t)+pts[1:]*t for t in np.linspace(0,1,8)])],axis=0)
    wdt=np.interp(np.arange(len(X)),[0,1],[1,1])
    br=np.clip(1-(d-2.5)/3.0,0,1)*(X[:,2]>50)
    for it in range(3): br=np.array([0.5*br[i]+0.5*np.mean(br[nb[i]]) if nb[i] else br[i] for i in range(SK)])
    mix(0.75*np.clip(br*1.3,0,1),[0.24,0.17,0.12])
# short hair (buzz cut) on scalp
phi=np.abs(np.arctan2(X[:,0],X[:,2]-5))
lim=np.interp(phi,[0,0.5,0.85,1.1,1.25,1.4,1.62,2.0,2.5,3.15],[106,103,94,62,24,42,54,32,-18,-46])
hair=np.clip((X[:,1]-lim)/5.0,0,1)
mix(0.9*hair,[0.17,0.12,0.09])
put_tint=col
# ---------------- export ----------------
blob=bytearray(); meta={}
def put(name,arr,dt):
    global blob
    a=np.ascontiguousarray(arr,dtype=dt); off=len(blob); blob+=a.tobytes()
    while len(blob)%4: blob+=b'\0'
    meta[name]=dict(off=off,n=int(a.size),dt=np.dtype(dt).name)
# head render geometry split by (v,vt)
pairs={};rv=[];ruv=[];ridx=[];groups=[]
order=['M_Face','M_BackHead','M_GumsTongue','M_Teeth','M_ScleraLeft','M_IrisLeft','M_ScleraRight','M_IrisRight','M_EyeLashes']
for mname in order:
    st=len(ridx)
    for f,ft,m in zip(F,FT,MAT):
        if m!=mname: continue
        q=[]
        for v,t in zip(f,ft):
            key=(v,t)
            if key not in pairs: pairs[key]=len(rv); rv.append(v); ruv.append(VT[t] if t>=0 else [0,0])
            q.append(pairs[key])
        for i in range(1,len(q)-1): ridx+= [q[0],q[i],q[i+1]]
    groups.append(dict(m=mname,start=st,count=len(ridx)-st))
put('base',H.astype(np.float32),np.float32)
put('vmap',np.array(rv),np.uint32); put('uv',np.array(ruv),np.float32); put('index',np.array(ridx),np.uint32)
put('wJaw',wJ,np.float32)
put('nrm0',NRM,np.float32)
put('tint',put_tint,np.float32); put('hair',hair,np.float32); put('lipm',LIPM,np.float32)
fl=[]
for i,f in enumerate(FIELDS):
    put('f%d_i'%i,f['idx'],np.uint32); put('f%d_d'%i,f['d'],np.float32)
    fl.append(dict(a=f['a'],s=f['s'],p=f['p'],key=f['key']))
pls=[]
for i,P in enumerate(PL):
    put('p%d_v'%i,P['vs'],np.uint32); put('p%d_dep'%i,P['depth'],np.float32); put('p%d_f'%i,P['faces'],np.uint32)
    wv=np.where(W[i]>0.01)[0]; put('p%d_wi'%i,wv,np.uint32); put('p%d_w'%i,Wn[i][wv],np.float32)
    pls.append(dict(k=P['k'],n=P['n'],reg=P['reg'],c=P['c'],side=P['side'],onjaw=P['onjaw'],lid=P['lid'],ncore=int(P['ncore'])))
# skull parts
sk=[]
for k,lst in PARTS.items():
    for n,m in lst:
        j=len(sk); put('b%d_v'%j,m.vertices,np.float32); put('b%d_f'%j,m.faces,np.uint32); sk.append(dict(part=k,bone=n))
# bone sample for JS collision (decimated)
put('bonePts',np.vstack([cran[::3],mand[::3]]),np.float32); meta['bonePts_mand_start']=int(len(cran[::3]))
# thickness heat (skin->bone distance)
dsk,_=treeBone.query(H[:SK])
put('thick',dsk,np.float32)
J=dict(meta=meta,groups=groups,fields=fl,plates=pls,bones=sk,acts=[{k:v for k,v in A_.items()} for A_ in ACT],
  anchors=[dict(n=n,v=int(i)) for (n,_),i in zip(ANCH,anchor_idx)],
  jaw=dict(p_ict=p_ict.tolist(),ang_ict=float(ang_ict),p_c=p_c.tolist(),ang_c=float(ang_c),condL=condL.tolist(),condR=condR.tolist()),
  eyes=dict(L=SKL['eyeL'].tolist(),R=SKL['eyeR'].tolist()),bosses=bosses,LID_Y=LID_Y,NECK_Y=NECK_Y,
  ranges={k:list(v) for k,v in RNG.items()},lm68=LM68,plateT=PLATE_T,gap=GAP,
  made=time.strftime('%Y-%m-%d %H:%M'),inputs=['ICT-FaceKit generic_neutral_mesh + %d expressions'%len(KEYS),'BodyParts3D partof 4.0 (22 bones)'])
open(ASSETS+'/face_v2.bin','wb').write(bytes(blob))
open(ASSETS+'/face_v2.json','w',encoding='utf-8').write(json.dumps(J,ensure_ascii=False,default=lambda o: o.tolist() if hasattr(o,'tolist') else str(o)))
print('wrote',len(blob)/1e6,'MB',time.time()-t0)
