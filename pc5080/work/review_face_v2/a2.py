import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from ld import *
from scipy.spatial import cKDTree
np.set_printoptions(precision=1,suppress=True)
np.random.seed(0)
# dense bone samples per bone
BS=[];BL=[]
for part,bn,m in bones:
    p,_=trimesh.sample.sample_surface(m,int(m.area*1.5)+100)
    p=np.vstack([p,m.vertices]); BS.append(p); BL+= [(part,bn)]*len(p)
BSv=np.vstack(BS); BL=np.array([a+'/'+b for a,b in BL]); isM=np.array([l.startswith('mandible') for l in BL])
tB=cKDTree(BSv)
acts={a['id']:a for a in J['acts']}; MA={a['id']:a for a in M['acts']}
def boxgrid(c,R,d,step=1.5,grow=0):
    ax=[np.arange(-x/2-grow,x/2+grow+1e-6,step) for x in d]
    g=np.array(np.meshgrid(*ax,indexing='ij')).reshape(3,-1).T
    return np.array(c)+g@np.array(R).T
def inbox(P,c,R,d,m=0):
    q=(P-np.array(c))@np.array(R); return (np.abs(q)<np.array(d)/2+m).all(1)
def sgn_skin(P):
    cp,dist,tid=trimesh.proximity.closest_point(skin,P)
    s=np.einsum('ij,ij->i',P-cp,skin.face_normals[tid]); return np.where(s>0,dist,-dist)  # >0 outside
mouth=base[11248:13294]; teethv=base[14062:21451]
tMouth=cKDTree(np.vstack([teethv]))
print('=== SERVOS ===')
for id,a in acts.items():
    s=a['srv']; c,R,d=np.array(s['c']),np.array(s['R']),np.array(s['dims'])
    ii=tB.query_ball_point(c,np.linalg.norm(d)/2+3)
    P=BSv[ii]; L=BL[ii]
    inside=inbox(P,c,R,d,0) if len(ii) else np.zeros(0,bool)
    near=inbox(P,c,R,d,1.5) if len(ii) else np.zeros(0,bool)
    from collections import Counter
    g=boxgrid(c,R,d,2.0); sd=sgn_skin(g)
    de=min(np.linalg.norm(g-eyeC['L'],axis=1).min(),np.linalg.norm(g-eyeC['R'],axis=1).min())
    dm,_=tMouth.query(g)
    # horn sweep pts
    m=MA[id]; sh=np.array(m['shaftW']); hp=[]
    for t in m['tips']:
        t=np.array(t); hp+= [sh+(t-sh)*f for f in np.linspace(0.2,1,6)]
    hp=np.array(hp); dh,ih=tB.query(hp)
    hs=sgn_skin(hp)
    hb=[]
    for id2,a2 in acts.items():
        if id2==id: continue
        s2=a2['srv']
        if inbox(hp,s2['c'],s2['R'],s2['dims'],1.0).any(): hb.append(id2)
    print(f"{id:10s} c={c} bone-in-box {int(inside.sum())} {dict(Counter(L[inside]))} near1.5 {int(near.sum())} | skin sd max {sd.max():.1f} (neg=inside) | eye {de:.1f} | teeth/gum min {dm.min():.1f} | horn: bone min {dh.min():.1f} [{BL[ih[dh.argmin()]]}] skin sd max {hs.max():.1f} hits servo {hb}")
# servo-servo with margins
ids=list(acts)
print('servo pairs gap<2mm:')
for i in range(len(ids)):
    for j in range(i+1,len(ids)):
        a,b=acts[ids[i]]['srv'],acts[ids[j]]['srv']
        g=boxgrid(a['c'],a['R'],a['dims'],1.5)
        if inbox(g,b['c'],b['R'],b['dims'],2.0).any(): print('  ',ids[i],ids[j],'overlap0' if inbox(g,b['c'],b['R'],b['dims'],0).any() else 'gap<2')
# enclosure: is servo centre inside cranial cavity? rays in 26 dirs hit cranium bone within 120mm
cran=BSv[~isM]; tC=cKDTree(cran)
dirs=np.array([[x,y,z] for x in (-1,0,1) for y in (-1,0,1) for z in (-1,0,1) if (x,y,z)!=(0,0,0)],float); dirs/=np.linalg.norm(dirs,axis=1)[:,None]
for id,a in acts.items():
    c=np.array(a['srv']['c']); hit=0; open_=[]
    for dv in dirs:
        pts=c+dv[None]*np.arange(2,130,1.5)[:,None]; dd,_=tC.query(pts)
        if (dd<1.5).any(): hit+=1
        else: open_.append(dv.round(1).tolist())
    print(f"enclosure {id:10s} {hit}/26 open dirs {open_[:6]}")
print('=== CABLES ===')
for id,m in MA.items():
    if not m.get('curve'): continue
    C=np.array(m['curve']); 
    if m['onJaw']: tree=cKDTree(BSv); lab=BL
    else: tree=tB; lab=BL
    dd,ii=tree.query(C); con=dd<1.3
    runs=[];k=0
    while k<len(C):
        if con[k]:
            j=k
            while j<len(C) and con[j]: j+=1
            runs.append((k,j-1,lab[ii[k]])); k=j
        else: k+=1
    # bend radius
    a_,b_,c_=C[:-2],C[1:-1],C[2:]
    A_=np.linalg.norm(b_-a_,axis=1);B_=np.linalg.norm(c_-b_,axis=1);C_=np.linalg.norm(c_-a_,axis=1)
    ar=np.linalg.norm(np.cross(b_-a_,c_-a_),axis=1)/2; rad=A_*B_*C_/(4*ar+1e-9)
    de=min(np.linalg.norm(C-eyeC['L'],axis=1).min(),np.linalg.norm(C-eyeC['R'],axis=1).min())
    sd=sgn_skin(C)
    hb=[id2 for id2,a2 in acts.items() if id2!=id and inbox(C,a2['srv']['c'],a2['srv']['R'],a2['srv']['dims'],1.25).any()]
    own=inbox(C,acts[id]['srv']['c'],acts[id]['srv']['R'],acts[id]['srv']['dims'],0).any()
    dmth,_=tMouth.query(C)
    Ein=np.array(m['Ein']);Eout=np.array(m['Eout']);A0=np.array(m['A0'])
    e=sgn_skin(np.array([Ein,Eout,A0])); db,_=tB.query(np.array([Ein,Eout,A0]))
    print(f"{id:10s} len {m['sheathLen']:.0f} boneRuns {len(runs)} {[r[2].split('/')[1] for r in runs]} minR {rad.min():.1f} eyeMin {de:.1f} skinSDmax {sd.max():.1f} thruServo {hb} ownbox {own} teethMin {dmth.min():.1f} | Ein sd {e[0]:.1f} bone {db[0]:.1f} | Eout sd {e[1]:.1f} bone {db[1]:.1f} | A0 sd {e[2]:.1f} bone {db[2]:.1f}")
print('=== AXIS / NEED ===')
for id,m in MA.items():
    if m['reqP'] and m['reqN']:
        p,n=np.array(m['reqP']),np.array(m['reqN'])
        if np.linalg.norm(p)>1e-6 and np.linalg.norm(n)>1e-6:
            ang=np.degrees(np.arccos(np.clip(p@(-n)/np.linalg.norm(p)/np.linalg.norm(n),-1,1)))
            print(f"{id:10s} |reqP| {np.linalg.norm(p):.1f} |reqN| {np.linalg.norm(n):.1f} angle(reqP,-reqN) {ang:.0f} deg  canP {m.get('canP')} canN {m.get('canN')}")
    else: print(id,'need',m['need'],'can',m['can'],'canP',m.get('canP'),'canN',m.get('canN'))
