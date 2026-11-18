"""v4 face assets.  needs build/skull.npz (fit_skull.py) and build/v4_solid.npz (v4_solid.py)
run: python -E tools/build_v4.py  -> reports/assets/face_v4.json + face_v4.bin, build/print_v4/*.stl
v4: plate paths = scan rigid fits (Kabsch) + slots in bone, drum horns, one jaw servo + T-bar, curved channels,
    on-screen skin = plate-driven linear elastic model (build_v4_skin.py)
"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from v3_common import *
import json,time,pickle,itertools
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra as sp_dijkstra
import manifold3d as mf
t0=time.time()
def log(*a): print('[%6.1fs]'%(time.time()-t0),*a,flush=True)
J2=json.load(open(ASSETS+'/face_v2.json',encoding='utf-8'))
SOL=json.load(open(BUILD+'/v4_solid.json'))
Z=np.load(BUILD+'/v4_solid.npz')
GS=Grid.__new__(Grid); GS.h=float(Z['h']); GS.o=Z['o']; GS.shape=tuple(int(v) for v in Z['shape'])
GS.x=GS.o[0]+np.arange(GS.shape[0])*GS.h; GS.y=GS.o[1]+np.arange(GS.shape[1])*GS.h; GS.z=GS.o[2]+np.arange(GS.shape[2])*GS.h
NV=int(np.prod(GS.shape))
CRAN=np.unpackbits(Z['cran'])[:NV].reshape(GS.shape).astype(bool)
MAND=np.unpackbits(Z['mand'])[:NV].reshape(GS.shape).astype(bool)
p_c=np.array(J2['jaw']['p_c']); p_ict=np.array(J2['jaw']['p_ict']); ang_ict=float(J2['jaw']['ang_ict'])
ang_c=float(J2['jaw']['ang_c']); PHI_DIR=float(np.sign(ang_c))
JAW_MAX=27.0     # target max opening (deg) - ICT scan max is 23.2 deg -> 27 is 1.16x extrapolation (stated on page)
def rotx(v,piv,deg):
    a=np.radians(deg); c,s=np.cos(a),np.sin(a); d=np.atleast_2d(v)-piv
    return piv+np.c_[d[:,0],d[:,1]*c-d[:,2]*s,d[:,1]*s+d[:,2]*c]
# ======================= head =======================
H,VT,F,FT,MAT=load_head(); NB=len(H)
keepF=[];keepT=[];keepM=[]
for f,ft,m in zip(F,FT,MAT):
    if min(f)<11248 and all(H[i,1]<NECK_Y for i in f): continue
    keepF.append(f);keepT.append(ft);keepM.append(m)
F,FT,MAT=keepF,keepT,keepM
from collections import defaultdict
used=set(i for f in F for i in f)
low=[i for i in used if i<11248 and H[i,1]<NECK_Y]
nbr=defaultdict(set)
for f in F:
    for k in range(len(f)): nbr[f[k]].add(f[(k+1)%len(f)]); nbr[f[k]].add(f[k-1])
Hn=H.copy()
for i in low:
    ups=[j for j in nbr[i] if H[j,1]>=NECK_Y]
    if ups: Hn[i]=np.mean([H[i]+(H[j]-H[i])*((NECK_Y-H[i,1])/(H[j,1]-H[i,1])) for j in ups],0)
H=Hn; H[low,1]=NECK_Y
EYE=eye_frames(H)
KEYS=['eyeBlink_L','eyeBlink_R','eyeWide_L','eyeWide_R','eyeSquint_L','eyeSquint_R','jawOpen','mouthSmile_L','mouthSmile_R','mouthFrown_L','mouthFrown_R',
'mouthStretch_L','mouthStretch_R','mouthPucker','mouthFunnel','mouthUpperUp_L','mouthUpperUp_R','mouthLowerDown_L','mouthLowerDown_R',
'cheekSquint_L','cheekSquint_R','cheekRaiser_L','cheekRaiser_R','browInnerUp_L','browInnerUp_R','browOuterUp_L','browOuterUp_R','browDown_L','browDown_R','noseSneer_L','noseSneer_R']
V0=load_v(DL+'/ict/generic_neutral_mesh.obj')*SC
BSraw={}
for k in KEYS:
    d=load_v(DL+'/ict/%s.obj'%k)*SC-V0; d[low]=0; BSraw[k]=d
log('blendshapes')
# ---------- eye resize warp (Ø31 ICT ball -> Ø24) ----------
LASH=np.arange(*RNG['lashL']).tolist()+np.arange(*RNG['lashR']).tolist(); LASH=np.array(LASH)
nonball=np.r_[np.arange(0,14062),np.arange(RNG['lacL'][0],RNG['occR'][1])]
tSk=cKDTree(H[:11248]); _,LROOT=tSk.query(H[LASH])
CAND={s:nonball[np.linalg.norm(H[nonball]-EYE[s]['c_old'],axis=1)<EYE[s]['R_old']+12] for s in 'LR'}
def warp_eye(P):
    Q=P.copy()
    for s in 'LR':
        E=EYE[s]; idx=CAND[s]; p=P[idx]
        r=np.linalg.norm(p-E['c_old'],axis=1); g=r-E['R_old']
        dn=p-E['c_new']; dn/=np.linalg.norm(dn,axis=1)[:,None]
        rn=np.where(g<0,(R_EYE+0.3)*r/E['R_old'],R_EYE+0.3+g+1.8*sstep(0.2,2.0,g))
        rn=np.where(idx<11248,np.maximum(rn,R_EYE+0.3),rn)   # skin never inside the new ball
        q=E['c_new']+dn*rn[:,None]; w=np.where(g<0,1.0,sstep(10,4,g))
        Q[idx]=p+(q-p)*w[:,None]
        for nm in ('sclera'+s,'iris'+s):
            lo,hi=RNG[nm]; Q[lo:hi]=E['c_new']+(P[lo:hi]-E['c_old'])*E['k']
    Q[LASH]=P[LASH]+(Q[LROOT]-P[LROOT])
    return Q
B0=warp_eye(H)
BS={k:warp_eye(H+d)-B0 for k,d in BSraw.items()}
for k in BS: BS[k][low]=0
log('eye warp: fissure',np.linalg.norm(B0[LM68[45]]-B0[LM68[42]]).round(1),'(ICT',np.linalg.norm(H[LM68[45]]-H[LM68[42]]).round(1),')')
# ---------- lip seal (ICT neutral lips are 0.8 mm apart -> teeth show) ----------
LMp=B0[LM68]
ux=[LMp[i,0] for i in (60,61,62,63,64)]; uy=[LMp[i,1] for i in (60,61,62,63,64)]
lx=[LMp[i,0] for i in (60,67,66,65,64)]; ly=[LMp[i,1] for i in (60,67,66,65,64)]
oU=np.argsort(ux); oL=np.argsort(lx)
yU=lambda x: np.interp(x,np.array(ux)[oU],np.array(uy)[oU]); yL=lambda x: np.interp(x,np.array(lx)[oL],np.array(ly)[oL])
SEAL=np.zeros_like(B0)
cand=np.arange(0,14062); p=B0[cand]
xs=p[:,0]; ym=(yU(xs)+yL(xs))/2; gap=np.maximum(yU(xs)-yL(xs),0)
reg=(np.abs(xs)<27)&(p[:,1]>-48)&(p[:,1]<-22)&(p[:,2]>85)
amt=(gap/2+0.35)*sstep(26,17,np.abs(xs))
wv=sstep(8,1.0,np.abs(p[:,1]-ym))*reg
up=p[:,1]>=ym
SEAL[cand,1]=np.where(up,-amt*wv,amt*wv)
BASE=B0+SEAL
gU=[BASE[LM68[a],1]-BASE[LM68[b],1] for a,b in ((61,67),(62,66),(63,65))]
log('lip seal: inner gap after seal',np.round(gU,2))
# ======================= skin graph, plates =======================
tri,skin,Gs=skin_setup(BASE,F)
NRM=skin.vertex_normals.copy()
LM=BASE[LM68]
PL=plate_specs(BASE)
W,DG=plate_weights(PL,Gs)
for P_,d in zip(PL,DG): P_['d']=d
# skin anchors (weight 0 at ligaments) - as v2
ANCH=[]
for s in (1,-1):
    o=lambda a,b: a if s>0 else b
    ANCH+= [('측두선(관자) '+o('좌','우'),LM[o(26,17)]+np.array([12*s,22,0])),('외측 안와연 '+o('좌','우'),LM[o(45,36)]+np.array([11*s,-2,0])),
            ('광대 인대 '+o('좌','우'),LM[o(45,36)]+np.array([14*s,-36,0])),('하악 인대 '+o('좌','우'),LM[o(11,5)]+np.array([-6*s,4,0])),('귀 앞 '+o('좌','우'),LM[o(15,1)]+np.array([-4*s,10,0]))]
ANCH+=[('콧등',LM[28]),('턱끝',LM[8]+np.array([0,8,0]))]
anchor_idx=[near_front(BASE,p,-90) if '귀' in n else near_front(BASE,p) for n,p in ANCH]
dA=sp_dijkstra(Gs,indices=anchor_idx,min_only=True); amul=sstep(1.5,9.0,dA)
W*=amul[None]
WS=np.zeros_like(W)
for i,P_ in enumerate(PL):
    fs=12.0 if P_['lid'] else (12.0 if P_['k'] in ('lipU','lipL') else max(2.6*P_['fe'],20.0))
    WS[i]=sstep(P_['rc']+fs,P_['rc']*0.6,P_['d'])**1.3
WS*=amul[None]
Wn=WS/np.maximum(1,WS.sum(0))[None]
plateIdx={P_['k']:i for i,P_ in enumerate(PL)}
# jaw follow weight (fraction of rigid ICT jaw motion) as v2
rig=rotx(V0,p_ict,ang_ict)-V0; bj=BSraw['jawOpen']
wJ=np.clip(np.einsum('ij,ij->i',bj,rig)/(np.einsum('ij,ij->i',rig,rig)+4.0),0,1)
Gn=Gs.copy(); Gn.data[:]=1.0; deg_=np.asarray(Gn.sum(1)).ravel()+1e-9
ws=wJ[:SK].copy()
for it in range(12): ws=0.5*ws+0.5*(Gn@ws)/deg_
wJ[:SK]=ws; wJ[19247:21451]=1.0
gm=np.arange(14062,17039); wJ[gm]=np.where(BASE[gm,1]<-34.5,1.0,0.0)   # lower gums/tongue ride with the jaw
log('plates weights')
# ======================= obstacle fields =======================
# teeth+gums solids (upper on cranium, lower on mandible) for plate clearance
def mesh_of(lo,hi):
    fl=[f for f in F if min(f)>=lo and max(f)<hi]; T_=[]
    for f in fl:
        for i in range(1,len(f)-1): T_.append([f[0]-lo,f[i]-lo,f[i+1]-lo])
    return trimesh.Trimesh(BASE[lo:hi],np.array(T_),process=False)
teeth=mesh_of(17039,21451); gums=mesh_of(14062,17039)
tp=np.vstack([surf_points(teeth,0.35),surf_points(gums,0.35)])
tpv=np.r_[np.full(len(surf_points(teeth,0.35)),0),np.zeros(0)]
# classify by jaw weight of nearest vertex
tv=cKDTree(BASE[14062:21451]); _,ti=tv.query(tp); lowerT=wJ[14062+ti]>0.5
UPT=GS.mark(tp[~lowerT]); LOT=GS.mark(tp[lowerT])
st=ndi.generate_binary_structure(3,1)
UPT=ndi.binary_dilation(UPT,st,1); LOT=ndi.binary_dilation(LOT,st,1)
OBS_C=CRAN|UPT; OBS_M=MAND|LOT
def sdf_box(S,lo,hi):
    I0=np.maximum(GS.idx(lo),0); I1=np.minimum(GS.idx(hi),np.array(GS.shape)-1)
    sub=S[I0[0]:I1[0],I0[1]:I1[1],I0[2]:I1[2]]
    sd=(ndi.distance_transform_edt(sub)-ndi.distance_transform_edt(~sub))*GS.h
    o=GS.o+I0*GS.h
    def f(P,order=1):
        I=(np.asarray(P)-o)/GS.h
        return ndi.map_coordinates(sd,I.T,order=order,mode='constant',cval=-30.0)
    return f
SDF_C=sdf_box(OBS_C,np.array([-80,-80,-10]),np.array([80,110,135]))
SDF_M=sdf_box(OBS_M,np.array([-70,-95,-15]),np.array([70,35,125]))
log('obstacle sdf')
# ======================= plate shells =======================
PLATE_T=1.6; GAP=1.0; SKIN_MIN=2.5; FLOAT_DEPTH=3.2; LIP_HALF=14.0
plates_out=[]
for i,P_ in enumerate(PL):
    # v4: whole plate is rigid and bonded to the skin (no feather); vertex belongs to the plate with the largest weight
    own=(W[i]>0.25)&(W.argmax(0)==i)
    if P_['k'] in ('lipU','lipL'): own&=np.abs(BASE[:SK,0])<LIP_HALF
    core=np.where(own)[0]; fea=np.zeros(0,int)
    vs=core.copy()
    if P_['lid']:
        s=P_['k'][-1]; E=EYE[s]
        rr=np.linalg.norm(BASE[vs]-E['c_new'],axis=1)
        keep=rr>=R_EYE+2.3       # lid skin must sit >= 2.3 mm above the ball for a 0.8 mm shell + 1 mm silicone
        core=core[keep[:len(core)]]; vs=vs[keep]
        dn=BASE[vs]-E['c_new']; dn/=np.linalg.norm(dn,axis=1)[:,None]
        RO=E['c_new']+dn*(R_EYE+1.3); RI=E['c_new']+dn*(R_EYE+0.5)
        typ='lid'; frame='cran'
    else:
        frame='mand' if P_['onjaw'] else 'cran'; sdf=SDF_M if frame=='mand' else SDF_C
        PT=0.8 if P_['k'] in ('lipU','lipL') else PLATE_T; SMIN=1.5 if P_['k'] in ('lipU','lipL') else SKIN_MIN
        n=NRM[vs]; p=BASE[vs]; tg=np.full(len(vs),np.nan)
        ts=np.arange(0.5,26,0.25)
        for t in ts:
            q=p-n*t; v=sdf(q); hit=np.isnan(tg)&(v>=-GAP)
            tg[hit]=t
        hitf=np.isfinite(tg)
        depth=np.where(hitf,tg-PT,np.nan)     # outer face depth below skin (bone-riding)
        # floating where no bone within reach (modiolus, lips over teeth handled by teeth sdf)
        depth=np.where(hitf,depth,FLOAT_DEPTH)
        # smooth depth over plate graph (2 rings), never deeper than the bone limit
        loc={v:j for j,v in enumerate(vs)}
        A_=[[] for _ in vs]
        for a,b,c in tri:
            if a in loc and b in loc and c in loc:
                for x_,y_ in ((a,b),(b,c),(c,a)): A_[loc[x_]].append(loc[y_])
        lim=np.where(hitf,tg-PT,99)
        for it in range(6):
            dd=np.array([np.mean(depth[A_[j]]) if A_[j] else depth[j] for j in range(len(vs))])
            depth=np.minimum(0.5*depth+0.5*dd,lim)
        depth=np.maximum(depth,SMIN)            # clearance to skin; if bone is closer this leaves the plate in the gap -> counted below
        RO=p-n*depth[:,None]; RI=RO-n*PT
        typ='bone' if hitf.mean()>0.5 else 'float'
    S_=set(vs.tolist()); loc={v:j for j,v in enumerate(vs)}
    fl=[[loc[a],loc[b],loc[c]] for a,b,c in tri if a in S_ and b in S_ and c in S_]
    P_.update(vs=vs,ncore=len(core),RO=RO,RI=RI,faces=np.array(fl,dtype=np.int64),typ=typ,frame=frame)
    log('plate',P_['k'],typ,frame,'n',len(vs),'core',len(core),'faces',len(fl))
# ======================= servo actions (v4) =======================
# 9 g micro servo (SG90/MG90S class). Box used for placement AND drawing: tabs 32.2 x 12.2, height incl. shaft boss 31.0
# (가정: catalogue memory, MG90S body 22.8x12.2x22.7 + tabs + boss/shaft ~31 mm). Drum horn instead of a lever arm:
# cable pull = r*theta exactly, antagonist pays out the same r*theta (v3 lever: release cable was re-tightened, +3.8 mm).
SG90=np.array([32.2,12.2,31.0]); SG90_BODY=np.array([22.8,12.2,22.7])
# jaw: ONE standard-size high-torque servo on the midline (DS3218 class, 가정: 40x20x40.5 body, 54.5 tabs, ~48 with
# shaft; stall ~20 kg.cm @6.8 V, catalogue memory) + horn + T-bar + two rods to both coronoids (symmetric -> no L/R fight)
BIGS=np.array([54.5,20.2,48.0]); BIGS_BODY=np.array([40.0,20.2,40.5])
THMAX=80.0        # usable drum rotation each way (deg) for 9 g servos (가정: 500-2500 us = ~180 deg total)
ACT=[]
def act(id,n,plate,cables,horn=8,deg=THMAX,seed=None,hint='',dims=SG90,kind='cable',body=SG90_BODY):
    ACT.append(dict(id=id,n=n,plate=plate,cables=cables,horn=horn,deg=deg,seed=np.array(seed,float),hint=hint,dims=dims,kind=kind,body=body))
def C(sign,keys,end,frame='cran',cmax=1.0):
    return dict(sign=sign,keys=keys,end=end,frame=frame,cmax=cmax)
for s,ks,kn in ((1,'L','좌'),(-1,'R','우')):
    act('browIn_'+ks,'눈썹 안쪽 '+kn,'browIn_'+ks,[C(1,['browInnerUp_'+ks],'up'),C(-1,['browDown_'+ks],'req')],seed=[16*s,88,52],hint='+올림 / −찡그림 (드럼 2줄)')
    act('browOut_'+ks,'눈썹 바깥 '+kn,'browOut_'+ks,[C(1,['browOuterUp_'+ks],'up'),C(-1,['browDown_'+ks],'req')],seed=[40*s,82,42],hint='+올림 / −내림 (드럼 2줄)')
    act('lidU_'+ks,'윗눈꺼풀 '+kn,'lidU_'+ks,[C(1,['eyeBlink_'+ks],'lever'),C(-1,['eyeWide_'+ks],'lever')],seed=[30*s,64,40],hint='+감음 / −크게 뜸 (껍질 회전, 2줄)')
    act('lidL_'+ks,'아랫눈꺼풀 '+kn,'lidL_'+ks,[C(1,['eyeSquint_'+ks],'lever')],seed=[44*s,58,30],hint='+올림 (복귀: 실리콘 탄성)')
act('gazeX','눈동자 좌우 (양안 로드)',None,[],horn=9,deg=45,seed=[0,70,45],hint='±25°',kind='gaze')
act('gazeY','눈동자 상하 (양안 로드)',None,[],horn=9,deg=45,seed=[0,82,62],hint='±20°',kind='gaze')
for s,ks,kn in ((1,'L','좌'),(-1,'R','우')):
    act('malar_'+ks,'광대 '+kn,'malar_'+ks,[C(1,['cheekSquint_'+ks,'cheekRaiser_'+ks],'req')],seed=[46*s,40,28],hint='+올림 (복귀: 탄성)')
    act('naso_'+ks,'비순 '+kn,'naso_'+ks,[C(1,['mouthSmile_'+ks],'req'),C(-1,['mouthUpperUp_'+ks,'noseSneer_'+ks],'req')],seed=[40*s,28,18],hint='+미소 주름 / −윗입술·콧방울 올림 (2줄)')
    act('modA_'+ks,'입꼬리 올림/내림 '+kn,'mod_'+ks,[C(1,['mouthSmile_'+ks],'req'),C(-1,['mouthFrown_'+ks],'req',frame='mand')],seed=[46*s,24,4],hint='+미소 / −내림(하악 경유) (2줄)')
    act('modB_'+ks,'입꼬리 당김/오므림 '+kn,'mod_'+ks,[C(1,['mouthStretch_'+ks],'req'),C(-1,['mouthPucker'],'req')],seed=[46*s,38,-8],hint='+옆으로 / −오므림 (2줄)')
act('lipU','윗입술 올림','lipU',[C(1,['mouthUpperUp_L','mouthUpperUp_R'],'req')],seed=[0,60,40],hint='+올림 (복귀: 탄성)')
act('lipL','아랫입술 내림','lipL',[C(1,['mouthLowerDown_L','mouthLowerDown_R'],'req',frame='mand')],seed=[24,30,22],hint='+내림 (하악 경유, 복귀: 탄성)')
act('jaw','턱 (표준 고토크 서보 1개 + T바)',None,[],horn=12,deg=60,seed=[0,55,20],dims=BIGS,body=BIGS_BODY,kind='jaw',hint='로드 2개 → 양쪽 근돌기, 0–%.0f°'%JAW_MAX)
log('acts',len(ACT))
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'build_v4_mech.py'),encoding='utf-8').read())
