import numpy as np, itertools
def Rz(t): c,s=np.cos(t),np.sin(t); return np.array([[c,-s,0],[s,c,0],[0,0,1]])
def Ry(t): c,s=np.cos(t),np.sin(t); return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def Rax(a,t):
    a=a/np.linalg.norm(a); K=np.array([[0,-a[2],a[1]],[a[2],0,-a[0]],[-a[1],a[0],0]])
    return np.eye(3)+np.sin(t)*K+(1-np.cos(t))*K@K
def fb(L,a,b,th1):
    c=np.hypot(L+b[0]-a[0],b[1]-a[1]); ox,oy=L*np.cos(th1),-L*np.sin(th1)
    dx,dy=a[0]-ox,a[1]-oy; d=np.hypot(dx,dy); rb=np.hypot(*b)
    aa=(rb*rb-c*c+d*d)/(2*d); h=np.sqrt(max(rb*rb-aa*aa,0)); ux,uy=dx/d,dy/d
    Bx=ox+aa*ux-h*(-uy); By=oy+aa*uy-h*ux
    t=-(np.arctan2(By-oy,Bx-ox)-np.arctan2(b[1],b[0]))-th1; return np.arctan2(np.sin(t),np.cos(t))
def index_pad(th):
    yaw=np.radians(-6); R=Ry(yaw); p=np.array([92,0,27.])
    t2=fb(40,[-3,-5],[-5,3],th); t3=fb(25,[-3,-3],[-5,2],t2)
    R1=R@Rz(-th); p1=p+R1@[40,0,0]; R2=R1@Rz(-t2); p2=p1+R2@[25,0,0]; R3=R2@Rz(-t3)
    return p2+R3@[20*0.72,-7.6*0.85,0]
def base(d0):
    X=d0/np.linalg.norm(d0); tt=np.array([0,-0.4,-1.]); tt/=np.linalg.norm(tt); tt=tt-tt.dot(X)*X; tt/=np.linalg.norm(tt)
    Y=-tt; Z=np.cross(X,Y); return np.column_stack([X,Y,Z])
def thumb_pad(C,d0,ax,k,tf,to):
    R=Rax(np.array(ax,float),np.radians(to))@base(np.array(d0,float))@Rz(-k*np.radians(to))
    p=np.array(C,float)+R@[44,0,0]; th=np.radians(tf); R=R@Rz(-th); p=p+R@[32,0,0]
    t2=fb(32,[-5,-5],[-7,2],th); R=R@Rz(-t2); return p+R@[26*0.72,-9.6*0.85,0]
IP={fi:index_pad(np.radians(fi)) for fi in range(30,80,5)}
def best(C,d0,ax,k):
    b=(1e9,)
    for fi,pi in IP.items():
        for tf in range(0,71,5):
            for to in range(0,91,5):
                d=np.linalg.norm(thumb_pad(C,d0,ax,k,tf,to)-pi)
                if d<b[0]: b=(d,fi,tf,to)
    return b
print('current',best([20,-9,20],[0.85,-0.22,0.45],[1,0,0.3],0.35))
res=[]
for C in ([20,-9,20],[24,-12,18],[28,-14,16]):
  for d0 in ([0.85,-0.22,0.45],[0.8,-0.4,0.45],[0.75,-0.5,0.4]):
    for ax in ([1,0,0.3],[1,-0.3,0.5],[1,0.3,0.6],[1,0,0.8]):
      for k in (0.35,0.7):
        res.append((best(C,d0,ax,k),C,d0,ax,k))
res.sort(key=lambda r:r[0][0])
for r in res[:8]: print(r)
print('--- with normals')
def frames_index(th):
    R=Ry(np.radians(-6)); t2=fb(40,[-3,-5],[-5,3],th); t3=fb(25,[-3,-3],[-5,2],t2)
    R3=R@Rz(-th)@Rz(-t2)@Rz(-t3); return R3@[0,-1,0]
def thumb_n(C,d0,ax,k,tf,to):
    R=Rax(np.array(ax,float),np.radians(to))@base(np.array(d0,float))@Rz(-k*np.radians(to))
    th=np.radians(tf); t2=fb(32,[-5,-5],[-7,2],th); return (R@Rz(-th)@Rz(-t2))@[0,-1,0]
def best2(C,d0,ax,k):
    b=(1e9,)
    for fi in range(30,80,5):
        pi=IP[fi]; ni=frames_index(np.radians(fi))
        for tf in range(0,71,5):
            for to in range(0,91,5):
                d=np.linalg.norm(thumb_pad(C,d0,ax,k,tf,to)-pi); dot=ni.dot(thumb_n(C,d0,ax,k,tf,to))
                cost=d+25*(1+dot)
                if cost<b[0]: b=(cost,d,dot,fi,tf,to)
    return b
res=[]
for C in ([20,-9,20],[24,-12,18]):
  for d0 in ([0.85,-0.22,0.45],[0.8,-0.4,0.45],[0.75,-0.5,0.4]):
    for ax in ([1,0,0.3],[1,-0.3,0.5],[1,0.3,0.6],[1,0,0.8],[0.6,-0.6,0.5]):
      for k in (0.35,0.7):
        res.append((best2(C,d0,ax,k),C,d0,ax,k))
res.sort(key=lambda r:r[0][0])
for r in res[:8]: print(r)
