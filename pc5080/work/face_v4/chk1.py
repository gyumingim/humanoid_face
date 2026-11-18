# Step 1: independent re-check of draft3d_critique_v3 findings (different methods from the reviewer)
import sys,json,numpy as np,trimesh,manifold3d as mf
sys.stdout.reconfigure(encoding='utf-8')
ROOT='C:/Users/a3162/Desktop/humanoid_face/'
sys.path.insert(0,ROOT+'tools')
J=json.load(open(ROOT+'reports/assets/face_v3.json',encoding='utf-8')); BIN=open(ROOT+'reports/assets/face_v3.bin','rb').read()
def A(n):
    m=J['meta'][n]; return np.frombuffer(BIN,dtype=m['dt'],count=m['n'],offset=m['off'])
pC=np.array(J['jaw']['p_c']); PD=np.sign(J['jaw']['ang_c']) or 1
def rotx(p,deg):
    a=np.radians(deg*PD); c,s=np.cos(a),np.sin(a); d=np.atleast_2d(p)-pC; return pC+np.c_[d[:,0],d[:,1]*c-d[:,2]*s,d[:,1]*s+d[:,2]*c]
M={k:trimesh.load(ROOT+'build/print_v3/%s.stl'%k) for k in ('lid','face','base','mandible')}
def man(t): return mf.Manifold(mf.Mesh(vert_properties=np.asarray(t.vertices,np.float32),tri_verts=np.asarray(t.faces,np.uint32)))
MM={k:man(t) for k,t in M.items()}
cr=MM['lid']+MM['face']+MM['base']
print('== 1 mandible ∩ cranium (manifold boolean volume)')
for ph in (0,5,9,18,27):
    tm=M['mandible'].copy(); tm.vertices=rotx(tm.vertices,ph); I=man(tm)^cr
    print(f'  {ph:2d} deg overlap {I.volume()/1000:.2f} cm3')
print('== 2 sheath centreline inside STL (trimesh.contains)',flush=True)
CAB=J['cables']; tot=0; per=[]
def dense(p,h=0.5):
    d=np.linalg.norm(np.diff(p,axis=0),axis=1); s=np.r_[0,np.cumsum(d)]; t=np.arange(0,s[-1],h); return np.c_[[np.interp(t,s,p[:,k]) for k in range(3)]].T
allq=[]
for i,c in enumerate(CAB):
    if not c.get('ok'): continue
    q=dense(A('c%d_p'%i).reshape(-1,3).astype(float)); n=sum(int(M[k].contains(q).sum()) for k in ('lid','face','base'))
    if c['frame']=='mand':
        q2=dense(A('c%d_q'%i).reshape(-1,3).astype(float)); n+=int(M['mandible'].contains(q2).sum()); allq.append((c['act'],i,rotx(q2,0)))
    tot+=n; allq.append((c['act'],i,q))
    if n: per.append(n)
print(f'  centreline in solid {tot*0.5:.0f} mm, cables {len(per)}')
print('== 3 sheath-sheath: different servos centre distance',flush=True)
from scipy.spatial import cKDTree
pairs={}
for a in range(len(allq)):
    ta=cKDTree(allq[a][2])
    for b in range(a+1,len(allq)):
        if allq[a][0]==allq[b][0]: continue
        d,_=ta.query(allq[b][2]);
        if d.min()<2.5: pairs[(allq[a][1],allq[b][1])]=(d.min(),(d<1.25).sum()*0.5)
print('  pairs <2.5:',len(pairs),' <1.25:',sum(1 for v in pairs.values() if v[0]<1.25),' overlap>=10mm (<1.25):',sum(1 for v in pairs.values() if v[1]>=10))
print('== 4 modA antagonist coupling (pull of the other cable at ±deg)')
for a in J['acts']:
    if not a['id'].startswith('modA') or not a.get('srv'): continue
    S=a['srv']; R=np.array(S['R']); ez=R[:,2]; u0=np.array(S['u0']); sh=np.array(S['shaft']); w=np.cross(ez,u0)
    for ci in a['cables']:
        c=CAB[ci]; off=(np.array(c['tip0'])-sh)@u0
        for sg in (1,-1):
            th=np.radians(sg*a['deg']); tip=sh+(u0*np.cos(th)+w*np.sin(th))*off; p=np.linalg.norm(tip-np.array(c['S']))-c['L0']
            print(f"  {a['id']} cable sign {c['sign']:+d} servo {sg*a['deg']:+d} deg: pull {p:+.2f} mm")
print('== 5 smile corner at coefficient <=1 (ICT blendshapes direct)')
from objio import load_v
from common import SC,LM68,DL
V0=load_v(DL+'/ict/generic_neutral_mesh.obj')*SC
d=0
for k in ('mouthSmile_L','mouthSmile_R'): d=d+load_v(DL+'/ict/%s.obj'%k)*SC-V0
cu=(d[LM68[54],1]+d[LM68[48],1])/2; cb=-(d[LM68[54],2]+d[LM68[48],2])/2
print(f'  mouthSmile L+R coef 1: corner up {cu:.2f} back {cb:.2f};  1.25x: up {1.25*cu:.2f}')
d2=d.copy()
for k in ('cheekSquint_L','cheekSquint_R','cheekRaiser_L','cheekRaiser_R'): d2=d2+load_v(DL+'/ict/%s.obj'%k)*SC-V0
print(f'  + cheekSquint/Raiser coef 1: corner up {(d2[LM68[54],1]+d2[LM68[48],1])/2:.2f}')
print('== 6 local thickness (voxel 0.4 mm, opening with r=1.2 / 0.6 ball, surface-voxel fraction)',flush=True)
from scipy import ndimage as ndi
for k,t in M.items():
    h=0.4; V=t.voxelized(h).fill(); S=V.matrix
    din=ndi.distance_transform_edt(S)*h
    surf=S&~ndi.binary_erosion(S)
    for r in (1.2,0.6):
        er=din>r; op=ndi.distance_transform_edt(~er)*h<=r+1e-6; op&=S
        thin=surf&~op
        print(f'  {k}: surface voxels thinner than {2*r:.1f} mm: {thin.sum()/surf.sum()*100:.2f}%')
    lab,n=ndi.label(S); print(f'  {k}: bodies (voxel) {n}, mesh bodies {len(t.split(only_watertight=False))}',flush=True)
