import sys,json,numpy as np,trimesh,manifold3d as mf
R='C:/Users/a3162/Desktop/humanoid_face/'; d=sys.argv[1] if len(sys.argv)>1 else 'print_v4'
J=json.load(open(R+'reports/assets/face_v2.json',encoding='utf-8')); pC=np.array(J['jaw']['p_c']); PD=np.sign(J['jaw']['ang_c'])
def rot(v,deg):
    a=np.radians(deg*PD);c,s=np.cos(a),np.sin(a);d_=v-pC;return pC+np.c_[d_[:,0],d_[:,1]*c-d_[:,2]*s,d_[:,1]*s+d_[:,2]*c]
M={k:trimesh.load(R+'build/%s/%s.stl'%(d,k)) for k in ('lid','face','base','mandible')}
man=lambda t:mf.Manifold(mf.Mesh(vert_properties=np.asarray(t.vertices,np.float32),tri_verts=np.asarray(t.faces,np.uint32)))
cr=man(M['lid'])+man(M['face'])+man(M['base'])
from scipy.spatial import cKDTree
crv=np.vstack([M[k].vertices for k in ('lid','face','base')]); tr=cKDTree(crv)
mx=0;out=[]
for ph in range(0,28):
    t=M['mandible'].copy(); t.vertices=rot(t.vertices,ph); v=(man(t)^cr).volume()/1000; mx=max(mx,v)
    dmin=tr.query(t.vertices)[0].min(); out.append((ph,round(v,3),round(dmin,2)))
print('max overlap cm3',mx); print(out[::3])
