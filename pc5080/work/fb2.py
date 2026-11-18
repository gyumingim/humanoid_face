import numpy as np
def solve(L1,a,b,c,th1):
    O2=L1*np.array([np.cos(th1),-np.sin(th1)]);A=np.array(a)
    rb=np.hypot(*b);d=np.linalg.norm(O2-A)
    if d>c+rb or d<abs(c-rb): return None
    aa=(rb**2-c**2+d**2)/(2*d);h=np.sqrt(max(rb**2-aa**2,0));u=(A-O2)/d;P=O2+aa*u;n=np.array([-u[1],u[0]])
    B=P-h*n
    t=-(np.arctan2(B[1]-O2[1],B[0]-O2[0])-np.arctan2(b[1],b[0]))-th1
    return (np.arctan2(np.sin(t),np.cos(t)),B,O2)
def ev(L1,a,b,k,rng):
    c=np.hypot(L1+b[0]-a[0],b[1]-a[1]);err=0;minT=90
    for th in np.radians(np.arange(0,rng+0.1,2.5)):
        r=solve(L1,a,b,c,th)
        if r is None: return None
        t,B,O2=r
        if th==0 and abs(t)>1e-6: return None
        err=max(err,abs(t-k*th))
        u=B-np.array(a);v=B-O2
        ang=np.degrees(np.arccos(np.clip(u.dot(v)/np.linalg.norm(u)/np.linalg.norm(v),-1,1)));ang=min(ang,180-ang);minT=min(minT,ang)
    return np.degrees(err),minT
def search(L1,k,rng):
    res=[]
    for ax in np.arange(-9,9.1,0.5):
      for ay in np.arange(-6,6.1,0.5):
        if not 6.5<=np.hypot(ax,ay)<=8.5: continue
        for bx in np.arange(-9,9.1,0.5):
          for by in np.arange(-6,6.1,0.5):
            if not 6.5<=np.hypot(bx,by)<=8.5: continue
            r=ev(L1,(ax,ay),(bx,by),k,rng)
            if r and r[0]<3 and r[1]>=35: res.append((r[0]-0.05*r[1],r[0],r[1],ax,ay,bx,by))
    res.sort();return res[:2]
for name,L1,L2 in [("index",40,25),("middle",45,28),("ring",42,27),("little",33,20)]:
    print(name,'PIP',search(L1,1.0,95)); print(name,'DIP',search(L2,0.75,95))
print('thumb',search(32,0.9,70))
