import json,base64,html,re,numpy as np,trimesh
R=r'C:\Users\a3162\Desktop\humanoid_face\reports\assets'
J=json.load(open(R+r'\face_v2.json',encoding='utf-8')); BIN=open(R+r'\face_v2.bin','rb').read()
def A(n):
    m=J['meta'][n]; return np.frombuffer(BIN,dtype=m['dt'],count=m['n'],offset=m['off'])
base=A('base').reshape(-1,3).astype(float); SK=11248; NB=len(base)
vmap=A('vmap'); idx=A('index').reshape(-1,3); nrm0=A('nrm0').reshape(-1,3).astype(float); thick=A('thick'); wJ=A('wJaw')
tri=vmap[idx]  # base-index triangles
RNG=J['ranges']; LM=J['lm68']
def grp(name):
    g=[x for x in J['groups'] if x['m']==name][0]; return tri[g['start']//3:(g['start']+g['count'])//3]
skinT=np.vstack([grp('M_Face'),grp('M_BackHead')]); skinT=skinT[(skinT<SK).all(1)]
skin=trimesh.Trimesh(base[:SK],skinT,process=False)
bones=[]
for j,b in enumerate(J['bones']):
    bones.append((b['part'],b['bone'],trimesh.Trimesh(A('b%d_v'%j).reshape(-1,3).astype(float),A('b%d_f'%j).reshape(-1,3),process=False)))
def cat(ms):
    return trimesh.util.concatenate(ms)
d=open('dom.html',encoding='utf-8').read()
s=d.rindex('@@@',0,d.rindex('@@@')); M=json.loads(html.unescape(d[s+3:d.rindex('@@@')]))
def f32(b): return np.frombuffer(base64.b64decode(b),dtype=np.float32).astype(float)
PRE={k:dict(v,P=f32(v['P']).reshape(-1,3)) for k,v in M['presets'].items()}
eyeC={k:np.array(v) for k,v in J['eyes'].items()}
