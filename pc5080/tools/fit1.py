# step1: load ICT head (cm->mm, scaled to 150x230x190) and BP3D skull, find landmarks, print
import sys,os,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from objio import *
R=os.path.abspath(sys.argv[1])
V,VT,F,FT,M=load_obj(R+'/ict/generic_neutral_mesh.obj')
SC=np.array([150/158.2,230/233.0,190/194.5])*10
H=V*SC
BONES={'FJ3200':'frontal','FJ3274':'parietal_L','FJ3380':'parietal_R','FJ3309':'occipital','FJ3281':'temporal_L','FJ3386':'temporal_R',
'FJ3394':'sphenoid','FJ3199':'ethmoid','FJ3287':'zygomatic_L','FJ3392':'zygomatic_R','FJ3269':'maxilla_L','FJ3375':'maxilla_R',
'FJ3272':'nasal_L','FJ3378':'nasal_R','FJ3265':'lacrimal_L','FJ3371':'lacrimal_R','FJ3273':'palatine_L','FJ3379':'palatine_R',
'FJ3263':'concha_L','FJ3369':'concha_R','FJ3395':'vomer','FJ3289':'mandible'}
def bp(fj):
    v=load_v(R+'/bp3d/skull/%s.obj'%fj); return np.c_[v[:,0],v[:,2],-v[:,1]]
B={n:bp(f) for f,n in BONES.items()}
eyeL=np.r_[bp('FJ1317')]; eyeR=bp('FJ1368')
print('bp eyeL',eyeL.min(0).round(1),eyeL.max(0).round(1)); print('bp eyeR',eyeR.min(0).round(1),eyeR.max(0).round(1))
for n,v in B.items(): print(n,len(v),v.min(0).round(1),v.max(0).round(1))
ict_eyeL=H[21451:23021]; print('ict eyeL c',((ict_eyeL.min(0)+ict_eyeL.max(0))/2).round(1),'size',(ict_eyeL.max(0)-ict_eyeL.min(0)).round(1))
np.save(R+'/../tools_cache_dummy.npy',np.zeros(1)) if False else None
