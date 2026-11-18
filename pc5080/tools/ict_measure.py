import sys,os,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from objio import *
V,VT,F,FT,M=load_obj(sys.argv[1]+'/generic_neutral_mesh.obj')
S=V[:11248]
mid=S[np.abs(S[:,0])<0.25]
mid=mid[np.argsort(-mid[:,1])]
fr=mid[mid[:,2]>0]
for y in np.arange(14.5,-20,-1.0):
    sel=S[np.abs(S[:,1]-y)<0.4]
    if len(sel)==0: continue
    f=fr[np.abs(fr[:,1]-y)<0.5]
    print('y=%5.1f  width=%5.2f  zmin=%5.2f zmax=%5.2f  midfront_z=%s'%(y,2*np.abs(sel[:,0]).max(),sel[:,2].min(),sel[:,2].max(), f[:,2].max().round(2) if len(f) else '-'))
