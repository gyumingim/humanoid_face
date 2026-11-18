import sys,os,numpy as np,trimesh
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from objio import *
from wind import winding
ROOT=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
DL=ROOT+'/dl'; BUILD=ROOT+'/build'; ASSETS=ROOT+'/reports/assets'
os.makedirs(BUILD,exist_ok=True); os.makedirs(ASSETS,exist_ok=True)
SC=np.array([150/158.35,230/228.0,190/194.5])*10   # cm -> mm, fit 150W x 230H x 190D
RNG={'face':(0,9409),'head':(9409,11248),'socket':(11248,13294),'esockL':(13294,13678),'esockR':(13678,14062),'gums':(14062,17039),'teeth':(17039,21451),
'scleraL':(21451,22221),'irisL':(22221,23021),'scleraR':(23021,23791),'irisR':(23791,24591),'lacL':(24591,24795),'lacR':(24795,24999),
'blendL':(24999,25023),'blendR':(25023,25047),'occL':(25047,25199),'occR':(25199,25351),'lashL':(25351,26035),'lashR':(26035,26719)}
LM68=[1225, 1888, 1052, 367, 1719, 1722, 2199, 1447, 966, 3661, 4390, 3927, 3924, 2608, 3272, 4088, 3443, 268, 493, 1914, 2044, 1401, 3615, 4240, 4114, 2734, 2509, 978, 4527, 4942, 4857, 1140, 2075, 1147, 4269, 3360, 1507, 1542, 1537, 1528, 1518, 1511, 3742, 3751, 3756, 3721, 3725, 3732, 5708, 5695, 2081, 0, 4275, 6200, 6213, 6346, 6461, 5518, 5957, 5841, 5702, 5711, 5533, 6216, 6207, 6470, 5517, 5966]
NECK_Y=-122.0
def load_head():
    V,VT,F,FT,M=load_obj(DL+'/ict/generic_neutral_mesh.obj')
    return V*SC,VT,F,FT,M
def tri_of(F,lo,hi):
    t=[]
    for f in F:
        if min(f)>=lo and max(f)<hi:
            for i in range(1,len(f)-1): t.append([f[0],f[i],f[i+1]])
    return np.array(t)
BONES={'FJ3200':'frontal','FJ3274':'parietal_L','FJ3380':'parietal_R','FJ3309':'occipital','FJ3281':'temporal_L','FJ3386':'temporal_R',
'FJ3394':'sphenoid','FJ3199':'ethmoid','FJ3287':'zygomatic_L','FJ3392':'zygomatic_R','FJ3269':'maxilla_L','FJ3375':'maxilla_R',
'FJ3272':'nasal_L','FJ3378':'nasal_R','FJ3265':'lacrimal_L','FJ3371':'lacrimal_R','FJ3273':'palatine_L','FJ3379':'palatine_R',
'FJ3263':'concha_L','FJ3369':'concha_R','FJ3395':'vomer','FJ3289':'mandible'}
def bp_raw(fj):
    m=trimesh.load(DL+'/bp3d/skull/%s.obj'%fj,process=False,force='mesh')
    v=m.vertices; return np.c_[v[:,0],v[:,2],-v[:,1]], np.asarray(m.faces)
