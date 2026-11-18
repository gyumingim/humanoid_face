import numpy as np, itertools, sys
def Rz(t): c,s=np.cos(t),np.sin(t); return np.array([[c,-s,0],[s,c,0],[0,0,1]])
def Ry(t): c,s=np.cos(t),np.sin(t); return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def Rx(t): c,s=np.cos(t),np.sin(t); return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def Rax(a,t):
    a=np.array(a,float);a/=np.linalg.norm(a);K=np.array([[0,-a[2],a[1]],[a[2],0,-a[0]],[-a[1],a[0],0]])
    return np.eye(3)+np.sin(t)*K+(1-np.cos(t))*K@K
def base(d0,roll):
    X=np.array(d0,float);X/=np.linalg.norm(X);tt=np.array([0,-0.4,-1.]);tt/=np.linalg.norm(tt);tt-=tt.dot(X)*X;tt/=np.linalg.norm(tt)
    Y=-tt;Z=np.cross(X,Y);return np.column_stack([X,Y,Z])@Rx(np.radians(roll))
F=[([40,25,20],[92,0,27],-6,7.6),([45,28,21],[95,0.5,9],0,7.9),([42,27,20],[91,-1.5,-9],5,7.3),([33,20,18],[83,-4,-26],12,6.5)]
def fpad(i,th):
    L,m,yaw,r=F[i];R=Ry(np.radians(yaw))@Rz(-th);p=np.array(m,float)+R@[L[0],0,0];R=R@Rz(-th);p=p+R@[L[1],0,0];R=R@Rz(-0.75*th)
    return p+R@[L[2]*0.72,-r*0.85,0],R@[0,-1,0]
FP={(i,d):fpad(i,np.radians(d)) for i in range(4) for d in range(10,96,5)}
def tchain(P,phi,tf):
    C,ax,d0,roll=P;R=Rax(ax,np.radians(phi))@base(d0,roll);p0=np.array(C,float);p1=p0+R@[44,0,0];th=np.radians(tf)
    R=R@Rz(-th);p2=p1+R@[32,0,0];R=R@Rz(-0.9*th);p3=p2+R@[26,0,0];pad=p2+R@[26*0.72,-9.6*0.85,0]
    return p1,p2,p3,pad,R@[0,-1,0]
lo=np.array([10,-11,-36.]);hi=np.array([90,8,30.])
def segbox(a,b):
    best=1e9
    for t in np.linspace(0,1,9):
        p=a+(b-a)*t;q=np.clip(p,lo,hi);best=min(best,np.linalg.norm(p-q) if not np.all((p>lo)&(p<hi)) else -1)
    return best
def score(P):
    tot=0;det=[]
    for i in range(4):
        b=(1e9,)
        for phi in range(0,91,6):
            for tf in range(0,71,6):
                _,_,_,pad,n=tchain(P,phi,tf)
                for d in range(10,96,5):
                    fp,fn=FP[(i,d)];dist=np.linalg.norm(pad-fp);c=dist+8*(1+fn.dot(n))
                    if c<b[0]: b=(c,dist,fn.dot(n),phi,tf,d)
        tot=max(tot,b[1]);det.append(b)
    pen=0
    for phi in range(0,91,15):
        for tf in range(0,71,10):
            p1,p2,p3,_,_=tchain(P,phi,tf)
            if segbox(p1,p2)<8.2: pen+=1
            if segbox(p2,p3)<7.7: pen+=1
    return tot,pen,det
best=[]
for C in ([18,-14,24],[16,-16,22],[20,-12,26]):
  for ax in ([1,0,0],[1,-0.15,0.2],[1,0.15,0.2],[1,-0.2,-0.1]):
    for d0 in ([0.8,-0.35,0.45],[0.7,-0.45,0.55],[0.85,-0.2,0.5]):
      for roll in (-40,-20,0):
        P=(C,ax,d0,roll);t,pen,det=score(P);best.append((t+5*pen,t,pen,P,[(round(x[1],1),round(x[2],2),x[3],x[4],x[5]) for x in det]))
best.sort(key=lambda r:r[0])
for r in best[:6]: print(r)
