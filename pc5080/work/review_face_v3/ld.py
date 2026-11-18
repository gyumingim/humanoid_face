import json,sys,numpy as np,base64
sys.stdout.reconfigure(encoding='utf-8')
ROOT='C:/Users/a3162/Desktop/humanoid_face/'
J=json.load(open(ROOT+'reports/assets/face_v3.json',encoding='utf-8'))
BIN=open(ROOT+'reports/assets/face_v3.bin','rb').read()
def A(n):
    m=J['meta'][n]; return np.frombuffer(BIN,dtype=m['dt'],count=m['n'],offset=m['off'])
base=A('base').reshape(-1,3).astype(float); nrm0=A('nrm0').reshape(-1,3).astype(float)
SK=11248; LM=J['lm68']
eyeC={s:np.array(J['eyes'][s]['c']) for s in 'LR'}; RE=J['eyes']['L']['R']
pC=np.array(J['jaw']['p_c']); PHI_DIR=np.sign(J['jaw']['ang_c']) or 1
def rotX(p,deg,piv=pC):
    a=np.deg2rad(deg); c,s=np.cos(a),np.sin(a); p=np.atleast_2d(p).astype(float); o=p.copy()
    dy=p[:,1]-piv[1]; dz=p[:,2]-piv[2]; o[:,1]=piv[1]+dy*c-dz*s; o[:,2]=piv[2]+dy*s+dz*c; return o
def rotV(p,deg): return rotX(p,deg*PHI_DIR)
def occ(meta,name):
    sh=meta['shape']; o=np.array(meta['o']); h=meta['h']; raw=A(name)
    n=sh[0]*sh[1]*sh[2]
    if len(raw)==n: g=raw.reshape(sh)>0
    else: g=np.unpackbits(raw)[:n].reshape(sh)>0 if len(raw)*8>=n else None
    def f(p):
        p=np.atleast_2d(p); ijk=np.round((p-o)/h).astype(int); ok=np.all((ijk>=0)&(ijk<np.array(sh)),axis=1); r=np.zeros(len(p),bool)
        r[ok]=g[ijk[ok,0],ijk[ok,1],ijk[ok,2]]; return r
    return f,g
ACT=J['acts']; CAB=J['cables']; PL=J['plates']
def cpts(i,q=False): return A('c%d_%s'%(i,'q' if q else 'p')).reshape(-1,3).astype(float)
def srvframe(a):
    S=a['srv']; R=np.array(S['R']); return np.array(S['c']),R[:,0],R[:,1],R[:,2],np.array(S['dims'])
def inbox(a,p,m=0.0):
    c,ex,ey,ez,d=srvframe(a); q=np.atleast_2d(p)-c
    return (abs(q@ex)<d[0]/2+m)&(abs(q@ey)<d[1]/2+m)&(abs(q@ez)<d[2]/2+m)
def hornu(a,th):
    S=a['srv']; R=np.array(S['R']); ez=R[:,2]; u0=np.array(S['u0']) if S.get('u0') else R[:,0]; w=np.cross(ez,u0); return u0*np.cos(th)+w*np.sin(th)
