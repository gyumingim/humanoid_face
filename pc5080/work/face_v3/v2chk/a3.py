import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from ld import *
from scipy.spatial import cKDTree
np.set_printoptions(precision=1,suppress=True)
def wind(V,F,P):
    out=np.zeros(len(P))
    A_,B_,C_=V[F[:,0]],V[F[:,1]],V[F[:,2]]
    for i,p in enumerate(P):
        a,b,c=A_-p,B_-p,C_-p
        la,lb,lc=np.linalg.norm(a,axis=1),np.linalg.norm(b,axis=1),np.linalg.norm(c,axis=1)
        num=np.einsum('ij,ij->i',a,np.cross(b,c))
        den=la*lb*lc+np.einsum('ij,ij->i',a,b)*lc+np.einsum('ij,ij->i',b,c)*la+np.einsum('ij,ij->i',c,a)*lb
        out[i]=np.arctan2(num,den).sum()/(2*np.pi)
    return out
def skin_sd(P,V=None):
    V=base[:SK] if V is None else V
    sk=trimesh.Trimesh(V,skinT,process=False)
    cp,dist,tid=trimesh.proximity.closest_point(sk,P)
    w=wind(V,skinT,P)
    return np.where(np.abs(w)>0.5,-dist,dist),w
acts={a['id']:a for a in J['acts']}; MA={a['id']:a for a in M['acts']}
print('=== Eout / A0 / Ein vs skin (winding) : + = outside skin ===')
for id,m in MA.items():
    if not m.get('Ein'): continue
    P=np.array([m['Ein'],m['Eout'],m['A0']]); sd,w=skin_sd(P)
    C=np.array(m['curve']); sdc,wc=skin_sd(C[::4])
    print(f"{id:10s} Ein {sd[0]:.1f} Eout {sd[1]:.1f} A0 {sd[2]:.1f} | curve max {sdc.max():.1f} n_out {(sdc>0).sum()}/{len(sdc)}")
# jaw horn tips, servo corners
for id in ('jaw','lipL'):
    a=acts[id]['srv']; c,R,d=np.array(a['c']),np.array(a['R']),np.array(a['dims'])
    cor=np.array([[x,y,z] for x in (-.5,.5) for y in (-.5,.5) for z in (-.5,.5)])*d@R.T+c
    sd,w=skin_sd(cor); print(id,'corners sd',sd.round(1))
    sd,w=skin_sd(np.array(MA[id]['tips'])); print(id,'horn tips sd',sd.round(1),'jdir',MA[id].get('jdir'))
print('jaw A0 (crossbar)',MA['jaw']['A0'],'L0',MA['jaw']['L0'])
# crossbar 76 mm long at A0: ends vs skin & mandible
A0=np.array(MA['jaw']['A0']); ends=np.array([A0+[38,0,0],A0-[38,0,0]]); print('crossbar ends sd',skin_sd(ends)[0])
# bone samples
BSv=[];BL=[]
for part,bn,m in bones:
    p,_=trimesh.sample.sample_surface(m,int(m.area*1.5)+100); p=np.vstack([p,m.vertices]); BSv.append(p); BL+=[bn]*len(p)
BSv=np.vstack(BSv); BL=np.array(BL); tB=cKDTree(BSv)
print('crossbar ends bone dist',tB.query(ends)[0], 'mandible gonion approx bbox', [m.bounds for p,b,m in bones if b=='mandible'][0])
print('=== PLATES ===')
T=J['plateT']
for i,(pj,pm) in enumerate(zip(J['plates'],M['plates'])):
    vs=A('p%d_v'%i); dep=A('p%d_dep'%i).astype(float); rest=f32(pm['rest']).reshape(-1,3); wv=f32(pm['wv'])
    nc=pj['ncore']
    # outer face = rest, inner face = rest - n*T
    inner=rest-nrm0[vs]*T
    d_o,_=tB.query(rest); d_i,io=tB.query(inner)
    # ray march from skin to bone (all bones, 0.6mm tol)
    bd=np.full(len(vs),np.nan)
    for j,v in enumerate(vs):
        for t in np.arange(0.5,25,0.5):
            if tB.query(base[v]-nrm0[v]*t)[0]<0.7: bd[j]=t;break
    beyond=(dep+T>bd-0.01)  # plate inner face at/behind bone surface
    de=np.minimum(np.linalg.norm(inner-eyeC['L'],axis=1),np.linalg.norm(inner-eyeC['R'],axis=1))
    res=[]
    for pk in ('smile','frown','pucker','allpos','allneg','surprise'):
        P=PRE[pk]['P']; pos=f32(PRE[pk]['plates'][i]).reshape(-1,3)
        sk=P[vs]-base[vs]; pl=pos-rest
        r=np.linalg.norm(sk[:nc]-pl[:nc],axis=1); mv=np.linalg.norm(sk[:nc],axis=1)
        # plate-to-skin clearance along original normal
        cl=np.einsum('ij,ij->i',P[vs]-pos,nrm0[vs])
        res.append(f"{pk}: skinMove {mv.mean():.1f} resid {r.mean():.1f}/{r.max():.1f} clr[{cl.min():.1f},{cl.max():.1f}]")
    print(f"{pj['k']:9s} n {len(vs)} core {nc} dep med {np.median(dep):.1f} [{dep.min():.1f},{dep.max():.1f}] boneDist med {np.nanmedian(bd):.1f} nohit {np.isnan(bd).sum()} | inner<=bone {int(np.nansum(beyond))} | inner-bone min {d_i.min():.1f} | in eyeball(<16.2) {(de<16.2).sum()} min {de.min():.1f}")
    for r in res: print('      ',r)
