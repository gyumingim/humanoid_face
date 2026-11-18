import sys;sys.path.insert(0,r'C:\Users\a3162\Desktop\humanoid_face\tools')
from v3_common import *
import json
from scipy.spatial import cKDTree
Z=np.load(BUILD+'/v3_solid.npz'); sh=tuple(Z['shape']); h=float(Z['h']); o=Z['o']
cran=np.unpackbits(Z['raw_cran'])[:np.prod(sh)].reshape(sh).astype(bool)
SKL=np.load(BUILD+'/skull.npz')
m=trimesh.Trimesh(SKL['v_mandible'],SKL['f_mandible'],process=False)
J2=json.load(open(ASSETS+'/face_v2.json',encoding='utf-8')); p_c=np.array(J2['jaw']['p_c']); s=np.sign(J2['jaw']['ang_c'])
def rotx(v,piv,deg):
    a=np.radians(deg); c,sn=np.cos(a),np.sin(a); d=v-piv
    return piv+np.c_[d[:,0],d[:,1]*c-d[:,2]*sn,d[:,1]*sn+d[:,2]*c]
P=o+np.argwhere(cran)*h
mv=m.vertices
for ang in (0,10,20,28):
    t=cKDTree(rotx(mv,p_c,ang*s)); d,_=t.query(P,distance_upper_bound=3)
    hit=P[d<1.0]
    print('angle',ang,'raw cranium voxels within 1mm of raw mandible',len(hit))
    if len(hit):
        for lab,sel in (('L',hit[:,0]>0),('R',hit[:,0]<=0)):
            q=hit[sel]
            if len(q): print('  ',lab,len(q),q.min(0).round(0),q.max(0).round(0),q.mean(0).round(0))
