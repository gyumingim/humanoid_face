"""v4 printable skull (v3 + full-solid TMJ sweep clearance, inward wall thickening): voxel solid -> 4 watertight parts + dowel holes, SDF grids for page checks.
run: python -E tools/v4_solid.py   (about 3-6 min)  -> build/v4_solid.npz, build/print_v4/*.stl, build/v4_solid.json
"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from v3_common import *
import json,time
from scipy.spatial import cKDTree
import manifold3d as mf
t0=time.time()
def log(*a): print('[%5.1fs]'%(time.time()-t0),*a,flush=True)
H,VT,F,FT,MAT=load_head()
EYE=eye_frames(H)
SKL=np.load(BUILD+'/skull.npz'); names=list(SKL['names'])
J2=json.load(open(ASSETS+'/face_v2.json',encoding='utf-8'))
p_c=np.array(J2['jaw']['p_c']); ang_c=float(J2['jaw']['ang_c']); PHI_DIR=np.sign(ang_c)
H_=0.8
DROP=('concha_L','concha_R','vomer')          # thin nasal-cavity bones: not printed (also not used as obstacles)
allv=np.vstack([SKL['v_'+n] for n in names])
G=Grid(allv.min(0)-10,allv.max(0)+10,H_)
log('grid',G.shape,np.prod(G.shape)/1e6,'M')
cran=np.zeros(G.shape,bool); mand=np.zeros(G.shape,bool)
for n in names:
    if n in DROP: continue
    m=trimesh.Trimesh(SKL['v_'+n],SKL['f_'+n],process=False)
    S=solid_from_mesh(G,m)
    if n=='mandible': mand|=S
    else: cran|=S
log('raw solids cran %.0f cm3 mand %.0f cm3'%(cran.sum()*H_**3/1000,mand.sum()*H_**3/1000))
raw_cran=cran.copy(); raw_mand=mand.copy()
# 1) left/right symmetric (union with mirror) - fit was 2-3 mm asymmetric
cran|=cran[::-1]; mand|=mand[::-1]
# 2) minimum wall 2.4 mm: grow by 1.2 mm
def grow(S,r): return ndi.distance_transform_edt(~S)*H_<=r
cran=grow(cran,1.2); mand=grow(mand,1.2)
log('sym+grow',cran.sum()*H_**3/1000,mand.sum()*H_**3/1000)
# 3) soft-tissue clearance: shave bone that is closer to skin than required
tri,skin,Gs=skin_setup(H,F)
PL=plate_specs(H); W,_=plate_weights(PL,Gs)
need=np.full(SK,3.0)
for i,P in enumerate(PL):
    if P['lid'] or P['k'] in ('lipU','lipL'): continue
    need=np.maximum(need,np.where(W[i]>0.05,5.6,0))       # skin 2.5 + plate 1.6 + gap 1.0 + 0.5 margin
LM=H[LM68]
nose=(np.abs(H[:SK,0])<13)&(H[:SK,1]>-5)&(H[:SK,1]<48)&(H[:SK,2]>95)
need[nose]=np.minimum(need[nose],2.0)
sp,fi=trimesh.sample.sample_surface_even(skin,int(skin.area/0.25)); bar=trimesh.triangles.points_to_barycentric(skin.triangles[fi],sp)
fv=tri[fi]; needS=(need[fv]*bar).sum(1)
tS=cKDTree(np.vstack([sp,H[:SK]])); needAll=np.r_[needS,need]
def shave(S):
    P=G.pts(S); d,j=tS.query(P,distance_upper_bound=8.0)
    rm=np.isfinite(d)&(d<needAll[np.minimum(j,len(needAll)-1)])
    I=np.argwhere(S)[rm]; S2=S.copy(); S2[I[:,0],I[:,1],I[:,2]]=False
    zone=np.zeros(G.shape,bool); zone[I[:,0],I[:,1],I[:,2]]=True
    return S2,zone,int(rm.sum())
cran,zc,nc=shave(cran); mand,zm,nm=shave(mand)
# protected zone (for inward re-thickening): every voxel closer to skin than required
def protzone(S):
    lo=np.argwhere(S).min(0)-10; hi=np.argwhere(S).max(0)+10
    return lo,hi
allP=G.o+np.argwhere(grow(cran|mand,10.0))*H_
d,j=tS.query(allP,distance_upper_bound=8.0)
Z=np.zeros(G.shape,bool); I=G.idx(allP)[np.isfinite(d)&(d<needAll[np.minimum(j,len(needAll)-1)])]; Z[I[:,0],I[:,1],I[:,2]]=True
cran=cran|(grow(cran,1.2)&~Z); mand=mand|(grow(mand,1.2)&~Z)
log('shaved voxels cran',nc,'mand',nm,'(%.1f cm3)'%((nc+nm)*H_**3/1000))
# 4) eyeball clearance (Ø24 ball + 2 mm for socket/gimbal)
Pc=G.pts(cran)
rmE=np.zeros(len(Pc),bool)
for s in 'LR': rmE|=np.linalg.norm(Pc-EYE[s]["c_new"],axis=1)<R_EYE+3.5
I=np.argwhere(cran)[rmE]; cran[I[:,0],I[:,1],I[:,2]]=False
log('eye clearance removed',int(rmE.sum()),'voxels')
# 5) TMJ / coronoid sweep clearance: rotate mandible surface 0..28 deg, cut cranium within 1.0 mm
def rotx(v,piv,deg):
    a=np.radians(deg); c,s=np.cos(a),np.sin(a); d=v-piv
    return piv+np.c_[d[:,0],d[:,1]*c-d[:,2]*s,d[:,1]*s+d[:,2]*c]
condC=[SKL['condL'],SKL['condR']]
def near_cond(P,r=13.0): return np.min([np.linalg.norm(P-c,axis=1) for c in condC],axis=0)<r
# v4 fix: v3 swept only the mandible SURFACE near the condyle and kept cranium voxels deeper than 1 mm inside the
# mandible -> 4.9 cm3 STL overlap. Now the FULL mandible solid is swept (0..28 deg, 0.5 deg) and dilated by CLR.
CLR=1.2      # voxel clearance; the 0.6 mm blur of the mesher eats part of it -> STL gap checked in meas_v4
Pm_all=G.pts(mand)
SWM=np.zeros(G.shape,bool)
for a in np.arange(0,28.01,0.5): SWM|=G.mark(rotx(Pm_all,p_c,a*PHI_DIR))
SWM=ndi.binary_closing(SWM,ndi.generate_binary_structure(3,1),1)
SWMd=ndi.distance_transform_edt(~SWM)*H_<=CLR
# 5a) glenoid fossa: cranium inside the dilated sweep near the condyles is removed
Pc=G.pts(cran); rmJ=near_cond(Pc,16.0)&(G.sample(SWMd.astype(np.float32),Pc,order=0)>0.5)
I=np.argwhere(cran)[rmJ]; cran[I[:,0],I[:,1],I[:,2]]=False
log('glenoid clearance removed from cranium %.2f cm3'%(rmJ.sum()*H_**3/1000))
# 5b) elsewhere (coronoid vs zygomatic arch etc.): trim the MANDIBLE where any angle comes within CLR of the cranium
DC=ndi.distance_transform_edt(~cran)*H_
Pm=Pm_all; hitm=np.zeros(len(Pm),bool)
for a in np.arange(0,28.01,0.5):
    q=rotx(Pm,p_c,a*PHI_DIR); hitm|=G.sample(DC.astype(np.float32),q,order=1,cval=99.0)<CLR
hitm&=~near_cond(Pm,16.0)
I=np.argwhere(mand)[hitm]; mand[I[:,0],I[:,1],I[:,2]]=False
if hitm.any(): log('mandible trimmed %.2f cm3, bbox'%(hitm.sum()*H_**3/1000),Pm[hitm].min(0).round(0),Pm[hitm].max(0).round(0))
JAWCLR=dict(glenoid_cm3=round(float(rmJ.sum()*H_**3/1000),2),mand_trim_cm3=round(float(hitm.sum()*H_**3/1000),2))
# 6) split
LID_Y=82.0; Z_FACE=40.0
Yg=G.y[None,:,None]; Zg=G.z[None,None,:]
lid=cran&(Yg>LID_Y); face=cran&(Yg<=LID_Y)&(Zg>Z_FACE); base=cran&(Yg<=LID_Y)&(Zg<=Z_FACE)
PARTS={'lid':lid,'face':face,'base':base,'mandible':mand}
info={}
for k,S in PARTS.items():
    lab,n=ndi.label(S,ndi.generate_binary_structure(3,1)); sz=np.bincount(lab.ravel())[1:]
    keep=np.argmax(sz)+1; small=sz.sum()-sz.max()
    PARTS[k]=lab==keep
    info[k]=dict(islands_removed=int(n-1),island_cm3=round(float(small*H_**3/1000),2))
    log('part',k,'bodies',n,'kept %.1f cm3, dropped islands %.2f cm3'%(sz.max()*H_**3/1000,small*H_**3/1000))
# 6b) v4: inward wall thickening. Thin = solid minus opening(r=1.2). Grow thin spots by 1.4 mm, but never into
# the skin-clearance zone, the eye clearance, the swept mandible (cranial parts) or the cranium (mandible), and keep
# each part inside its own split region.
ball=lambda r: (lambda R: (np.sum(np.mgrid[-R:R+1,-R:R+1,-R:R+1]**2,0)<=(r/H_)**2))(int(np.ceil(r/H_)))
EYEZ=np.zeros(G.shape,bool)
for s in 'LR':
    I0=G.idx(EYE[s]['c_new']-(R_EYE+4)); I1=G.idx(EYE[s]['c_new']+(R_EYE+4))+1
    sub=np.meshgrid(G.x[I0[0]:I1[0]],G.y[I0[1]:I1[1]],G.z[I0[2]:I1[2]],indexing='ij')
    EYEZ[I0[0]:I1[0],I0[1]:I1[1],I0[2]:I1[2]]|=np.sqrt((sub[0]-EYE[s]['c_new'][0])**2+(sub[1]-EYE[s]['c_new'][1])**2+(sub[2]-EYE[s]['c_new'][2])**2)<R_EYE+3.5
REG={'lid':Yg>LID_Y,'face':(Yg<=LID_Y)&(Zg>Z_FACE),'base':(Yg<=LID_Y)&(Zg<=Z_FACE)}
cranU=PARTS['lid']|PARTS['face']|PARTS['base']
for it in range(2):
    for k in list(PARTS):
        S=PARTS[k]; op=ndi.binary_opening(S,ball(1.2)); th=S&~op
        if not th.any(): continue
        gr=ndi.distance_transform_edt(~th)*H_<=1.4
        bad=Z|EYEZ
        if k=='mandible': bad=bad|(ndi.distance_transform_edt(~cranU)*H_<=CLR)|(Yg>p_c[1]-20)
        else: bad=bad|SWMd|~REG[k]
        add=gr&~bad&~S
        PARTS[k]=S|add
        log('thicken it%d %s thin %.2f cm3, added %.2f cm3'%(it,k,th.sum()*H_**3/1000,add.sum()*H_**3/1000))
    cranU=PARTS['lid']|PARTS['face']|PARTS['base']
for k,S in PARTS.items():
    lab,n=ndi.label(S,ndi.generate_binary_structure(3,1)); sz=np.bincount(lab.ravel())[1:]; PARTS[k]=lab==(np.argmax(sz)+1)
# 7) thin-wall map: voxels where a 2.4 mm ball does not fit (morphological opening r=1.2)
for k,S in PARTS.items():
    op=ndi.binary_opening(S,ball(1.2))
    th=S&~op
    info[k]['thin_cm3']=round(float(th.sum()*H_**3/1000),2); info[k]['thin_frac']=round(float(th.sum()/max(1,S.sum())),3)
    info[k]['vox_cm3']=round(float(S.sum()*H_**3/1000),1)
    log('thin<2.4',k,info[k])
# 8) dowel pin sites on the two planar seams
def seam_sites(Sa,Sb,axis,val,nmax,rmin):
    i=int(np.argmin(np.abs([G.x,G.y,G.z][axis]-val)))
    sl=[slice(None)]*3; sl[axis]=i; A=Sa[tuple([slice(None) if a!=axis else i-1 for a in range(3)])]; B=Sb[tuple([slice(None) if a!=axis else i+1 for a in range(3)])]
    both=A&B
    # both sides must be thick along the pin too: require material 4 mm deep each side
    for dd in range(1,6):
        both&=Sa[tuple([slice(None) if a!=axis else max(i-dd,0) for a in range(3)])]&Sb[tuple([slice(None) if a!=axis else min(i+dd,G.shape[axis]-1) for a in range(3)])]
    dt=ndi.distance_transform_edt(both)*H_
    cand=np.argwhere(dt>=rmin); val_=dt[dt>=rmin]
    sel=[]
    order=np.argsort(-val_)
    for j in order:
        p=cand[j]
        if all(np.linalg.norm((p-q)*H_)>25 for q in sel): sel.append(p)
        if len(sel)>=nmax: break
    out=[]
    for p in sel:
        q=[0,0,0]; k=0
        for a in range(3):
            if a==axis: q[a]=[G.x,G.y,G.z][a][i]
            else: q[a]=[G.x,G.y,G.z][a][p[k]]; k+=1
        out.append(q)
    return out
PIN_R=1.5; HOLE_R=1.65; PIN_L=10.0
pins=[]
for p in seam_sites(PARTS['base'],PARTS['lid'],1,LID_Y,6,2.6): pins.append(dict(p=p,ax=[0,1,0],a='base',b='lid'))
for p in seam_sites(PARTS['base'],PARTS['face'],2,Z_FACE,6,2.6): pins.append(dict(p=p,ax=[0,0,1],a='base',b='face'))
log('dowel pins',len(pins),[ (pp['a'],pp['b']) for pp in pins])
# 9) meshes: marching tetrahedra on blurred voxels -> manifold -> dowel holes -> simplify
def to_manifold(S):
    I=np.argwhere(S); lo=np.maximum(I.min(0)-3,0); hi=np.minimum(I.max(0)+4,np.array(G.shape))
    sub=S[lo[0]:hi[0],lo[1]:hi[1],lo[2]:hi[2]].astype(np.float32)
    f=ndi.gaussian_filter(sub,0.75)-0.5
    V,Fc=marching_tets(f,G.o+lo*H_,H_)
    return mf.Manifold(mf.Mesh(vert_properties=np.asarray(V,np.float32),tri_verts=np.asarray(Fc,np.uint32)))
def cyl(p,ax,r,L):
    c=mf.Manifold.cylinder(L,r,r,24,True)
    ax=np.array(ax,float)
    if ax[1]: c=c.rotate([90,0,0])
    elif ax[0]: c=c.rotate([0,90,0])
    return c.translate(list(map(float,p)))
os.makedirs(BUILD+'/print_v4',exist_ok=True)
meshes={}
for k,S in PARTS.items():
    M=to_manifold(S)
    st0=str(M.status())
    holes=[cyl(pp['p'],pp['ax'],HOLE_R,PIN_L+1.0) for pp in pins if k in (pp['a'],pp['b'])]
    if k=='mandible':   # TMJ hinge bores through both condyles (Ø4.2)
        for c in (SKL['condL'],SKL['condR']): holes.append(cyl(c,[1,0,0],2.1,16))
    for hh in holes: M=M-hh
    Ms=M.simplify(0.12)
    parts_=Ms.decompose()
    if len(parts_)>1:
        vols=[pp.volume() for pp in parts_]; info[k]['mesh_bodies_dropped_cm3']=round(float((sum(vols)-max(vols))/1000),3); Ms=parts_[int(np.argmax(vols))]
    me=Ms.to_mesh(); V=np.array(me.vert_properties)[:,:3].astype(np.float64); Fc=np.array(me.tri_verts).astype(np.int64)
    tm_=trimesh.Trimesh(V,Fc,process=False)
    bodies=len(Ms.decompose())
    info[k].update(dict(manifold=st0,watertight=bool(tm_.is_watertight),winding=bool(tm_.is_winding_consistent),bodies=int(bodies),
        volume_cm3=round(float(tm_.volume)/1000,1),tris=int(len(Fc)),holes=len(holes),bbox=[tm_.bounds[0].round(1).tolist(),tm_.bounds[1].round(1).tolist()]))
    tm_.export(BUILD+'/print_v4/%s.stl'%k)
    meshes[k]=(V.astype(np.float32),Fc.astype(np.uint32))
    log('mesh',k,info[k])
# 10) SDF grids (2 mm) for the page: cranium (all 3 cranial parts) and mandible (in mandible frame)
H2=2.0
def sdf_grid(S,pad=14):
    I=np.argwhere(S); lo=G.o+(I.min(0))*H_-pad; hi=G.o+(I.max(0))*H_+pad
    g2=Grid(lo,hi,H2,sym=False)
    sd=edt_signed(S,H_)
    X,Y,Zz=np.meshgrid(g2.x,g2.y,g2.z,indexing='ij'); P=np.c_[X.ravel(),Y.ravel(),Zz.ravel()]
    v=G.sample(sd,P,order=1,cval=-20.0).reshape(g2.shape)
    q=np.clip(np.round(v*10),-127,127).astype(np.int8)
    return dict(o=g2.o.tolist(),h=H2,shape=list(g2.shape)),q
cranAll=PARTS['lid']|PARTS['face']|PARTS['base']
sc_meta,sc_q=sdf_grid(cranAll); sm_meta,sm_q=sdf_grid(PARTS['mandible'])
np.savez_compressed(BUILD+'/v4_solid.npz',o=G.o,h=H_,shape=np.array(G.shape),cran=np.packbits(cranAll),mand=np.packbits(PARTS['mandible']),
    raw_cran=np.packbits(raw_cran),sdfc=sc_q,sdfm=sm_q,**{'mv_'+k:v[0] for k,v in meshes.items()},**{'mf_'+k:v[1] for k,v in meshes.items()})
json.dump(dict(info=info,jawclr=JAWCLR,pins=pins,pin=dict(r=PIN_R,hole_r=HOLE_R,L=PIN_L),LID_Y=LID_Y,Z_FACE=Z_FACE,sdfc=sc_meta,sdfm=sm_meta,
    drop=list(DROP),h=H_,eye={s:dict(c_new=v['c_new'].tolist(),R=R_EYE) for s,v in EYE.items()},
    made=time.strftime('%Y-%m-%d %H:%M'),inputs=['build/skull.npz (fit_skull.py)','ICT neutral head']),open(BUILD+'/v4_solid.json','w'),indent=1)
log('done')
