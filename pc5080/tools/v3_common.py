"""v3 shared constants/helpers (eye resize, voxel helpers, marching tetrahedra)."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from scipy import ndimage as ndi

# ---- eye: ICT sclera is a ~Ø31 ball. v3 = Ø24 ball (anatomical), apex kept 0.5 mm behind ICT apex ----
R_EYE=12.0
def eye_frames(H):
    """returns dict side->(c_old,R_old,ax,c_new,k)"""
    out={}
    for s,(lo,hi),(il,ih) in (('L',RNG['scleraL'],RNG['irisL']),('R',RNG['scleraR'],RNG['irisR'])):
        sc=H[lo:hi]; A=np.c_[2*sc,np.ones(len(sc))]; b=(sc**2).sum(1); x=np.linalg.lstsq(A,b,rcond=None)[0]
        cc=x[:3]; R0=float(np.sqrt(x[3]+cc@cc))
        ax=H[il:ih].mean(0)-cc; ax/=np.linalg.norm(ax)
        apex=float(np.max((sc-cc)@ax))
        k=R_EYE/R0
        d=apex-0.5-apex*k
        out[s]=dict(c_old=cc,R_old=R0,ax=ax,c_new=cc+ax*d,k=k,apex=apex)
    return out

def sstep(e0,e1,x):
    t=np.clip((x-e0)/(e1-e0),0,1); return t*t*(3-2*t)

# ---- voxel grid helpers ----
class Grid:
    def __init__(s,lo,hi,h,sym=True):
        s.h=h
        if sym:
            hx=max(abs(lo[0]),abs(hi[0])); n=int(np.ceil(hx/h))
            s.x=np.arange(-n,n+1)*h
        else: s.x=np.arange(lo[0],hi[0]+h,h)
        s.y=np.arange(lo[1],hi[1]+h,h); s.z=np.arange(lo[2],hi[2]+h,h)
        s.shape=(len(s.x),len(s.y),len(s.z)); s.o=np.array([s.x[0],s.y[0],s.z[0]])
    def idx(s,P):
        return np.round((np.asarray(P)-s.o)/s.h).astype(int)
    def inb(s,I):
        return (I>=0).all(1)&(I<np.array(s.shape)).all(1)
    def pts(s,mask):
        I=np.argwhere(mask); return s.o+I*s.h
    def mark(s,P):
        m=np.zeros(s.shape,bool); I=s.idx(P); I=I[s.inb(I)]; m[I[:,0],I[:,1],I[:,2]]=True; return m
    def sample(s,F,P,order=1,cval=0.0):
        I=(np.asarray(P)-s.o)/s.h
        return ndi.map_coordinates(F,I.T,order=order,mode='constant',cval=cval)

def surf_points(m,spacing):
    n=int(m.area/(spacing*spacing))+50
    p,_=trimesh.sample.sample_surface_even(m,n)
    if len(p)<n*0.8:
        p2,_=trimesh.sample.sample_surface(m,n); p=np.vstack([p,p2])
    return np.vstack([p,m.vertices])

def solid_from_mesh(G,m,spacing=None):
    """closed-ish triangle mesh -> filled voxel solid (surface voxels dilated by 1, holes filled, eroded by 1)"""
    spacing=spacing or G.h*0.45
    S=G.mark(surf_points(m,spacing))
    I=np.argwhere(S); lo=np.maximum(I.min(0)-3,0); hi=np.minimum(I.max(0)+4,np.array(G.shape))
    sub=S[lo[0]:hi[0],lo[1]:hi[1],lo[2]:hi[2]]
    st=ndi.generate_binary_structure(3,1)
    d=ndi.binary_dilation(sub,st,1); f=ndi.binary_fill_holes(d); f=ndi.binary_erosion(f,st,1)|sub
    out=np.zeros(G.shape,bool); out[lo[0]:hi[0],lo[1]:hi[1],lo[2]:hi[2]]=f; return out

def edt_signed(S,h):
    """signed distance (mm): + inside, - outside"""
    return (ndi.distance_transform_edt(S)-ndi.distance_transform_edt(~S))*h

# ---- marching tetrahedra (Freudenthal split -> conforming -> watertight) ----
_TETS=np.array([(0,1,3,7),(0,3,2,7),(0,2,6,7),(0,6,4,7),(0,4,5,7),(0,5,1,7)])
_OFF=np.array([(c&1,(c>>1)&1,(c>>2)&1) for c in range(8)])
def marching_tets(F,o,h,iso=0.0):
    """F: field (+ inside). returns V,Fc outward-oriented."""
    F=F.astype(np.float64)-iso
    F[F==0]=1e-9
    nx,ny,nz=F.shape
    ins=F>0
    # boundary cubes
    a=ins[:-1,:-1,:-1]
    anyin=np.zeros_like(a); allin=np.ones_like(a)
    for dx,dy,dz in _OFF:
        b=ins[dx:nx-1+dx,dy:ny-1+dy,dz:nz-1+dz]; anyin|=b; allin&=b
    C=np.argwhere(anyin&~allin)
    gid=lambda I: (I[...,0].astype(np.int64)*ny+I[...,1])*nz+I[...,2]
    corners=C[:,None,:]+_OFF[None]            # (n,8,3)
    cval=F[corners[...,0],corners[...,1],corners[...,2]]
    cgid=gid(corners)
    cpos=o+corners*h
    tris=[];refs=[]
    edgeKeys=[];edgeA=[];edgeB=[]
    def ekey(ga,gb): return np.minimum(ga,gb)*(nx*ny*nz)+np.maximum(ga,gb)
    TV=[];TK=[]
    for t in _TETS:
        g=cgid[:,t]; v=cval[:,t]; p=cpos[:,t]
        inside=v>0; code=(inside*np.array([1,2,4,8])).sum(1)
        for cd in range(1,15):
            sel=np.where(code==cd)[0]
            if len(sel)==0: continue
            im=[k for k in range(4) if (cd>>k)&1]; om=[k for k in range(4) if not (cd>>k)&1]
            if len(im)==1 or len(om)==1:
                lone=im if len(im)==1 else om; oth=om if len(im)==1 else im
                es=[(lone[0],q) for q in oth]
            else:
                i0,i1=im; o0,o1=om
                es=[(i0,o0),(i0,o1),(i1,o1),(i1,o0)]
            ks=[];ps=[]
            for (ea,eb) in es:
                va,vb=v[sel,ea],v[sel,eb]; tt=va/(va-vb)
                ps.append(p[sel,ea]+(p[sel,eb]-p[sel,ea])*tt[:,None]); ks.append(ekey(g[sel,ea],g[sel,eb]))
            ref=p[sel][:,om].mean(1)-p[sel][:,im].mean(1)   # inside -> outside
            if len(es)==3: polys=[(0,1,2)]
            else: polys=[(0,1,2),(0,2,3)]
            for (q0,q1,q2) in polys:
                TV.append((ps[q0],ps[q1],ps[q2],ref)); TK.append((ks[q0],ks[q1],ks[q2]))
    allK=np.concatenate([np.concatenate(k) for k in TK])
    allP=np.concatenate([np.concatenate(tv[:3]) for tv in TV])
    uk,inv=np.unique(allK,return_inverse=True)
    V=np.zeros((len(uk),3)); V[inv]=allP
    Fl=[];off=0
    for tv,tk in zip(TV,TK):
        n=len(tk[0]); idx=inv[off:off+3*n].reshape(3,n).T; off+=3*n
        a,b,c=V[idx[:,0]],V[idx[:,1]],V[idx[:,2]]
        nn=np.cross(b-a,c-a); flip=np.einsum('ij,ij->i',nn,tv[3])<0
        idx[flip]=idx[flip][:,[0,2,1]]; Fl.append(idx)
    Fc=np.vstack(Fl)
    # drop degenerate
    ok=(Fc[:,0]!=Fc[:,1])&(Fc[:,1]!=Fc[:,2])&(Fc[:,0]!=Fc[:,2]); Fc=Fc[ok]
    return V,Fc

# ---- skin graph + plate specs (shared by v3_solid / build_v3) ----
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
SK=11248
def skin_setup(H,F):
    tri=tri_of(F,0,SK)
    skin=trimesh.Trimesh(H[:SK],tri,process=False)
    E=skin.edges_unique; L=np.linalg.norm(H[E[:,0]]-H[E[:,1]],axis=1)
    G=coo_matrix((np.r_[L,L],(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),shape=(SK,SK)).tocsr()
    return tri,skin,G
def near_front(H,p,zmin=30):
    c=np.where(H[:9409,2]>zmin)[0]; d=np.linalg.norm(H[c,:2]-np.asarray(p)[:2],axis=1); return c[d.argmin()]
def plate_specs(H):
    LM=H[LM68]; PL=[]
    def plate(k,name,reg,pts,rc,fe,col,side=0,onjaw=False,lid=False):
        PL.append(dict(k=k,n=name,reg=reg,seeds=[near_front(H,p) for p in pts],rc=rc,fe=fe,c=col,side=side,onjaw=onjaw,lid=lid))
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
        plate('lidU_'+ks,'윗눈꺼풀 껍질 '+kn,'윗눈꺼풀',[LM[o(43,38)]+np.array([0,3,0]),LM[o(44,37)]+np.array([0,3,0])],3,6,o(0x1f6feb,0x6ea8fe),s,lid=True)
        plate('lidL_'+ks,'아랫눈꺼풀 껍질 '+kn,'아랫눈꺼풀',[LM[o(46,41)]+np.array([0,-3,0]),LM[o(47,40)]+np.array([0,-3,0])],3,6,o(0x00a8ff,0x7fd3ff),s,lid=True)
    plate('lipU','윗입술 판','윗입술',[LM[i]+np.array([0,1.5,0]) for i in (49,50,51,52,53)]+[LM[i] for i in (61,62,63)],4,8,0x2e86de)
    plate('lipL','아랫입술 판','아랫입술',[LM[i]+np.array([0,-2,0]) for i in (55,56,57,58,59)]+[LM[i] for i in (65,66,67)],4,8,0x16a5a5,onjaw=True)
    return PL
def plate_weights(PL,G):
    W=np.zeros((len(PL),SK)); D=[]
    for i,P in enumerate(PL):
        d=dijkstra(G,indices=P['seeds'],min_only=True); D.append(d)
        W[i]=sstep(P['rc']+P['fe'],P['rc'],d)
    return W,D
