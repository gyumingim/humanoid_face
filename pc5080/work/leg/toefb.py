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
    for th in np.radians(np.arange(0,rng+0.1,2.0)):
        r=solve(L1,a,b,c,th)
        if r is None: return None
        t,B,O2=r
        if th==0 and abs(t)>1e-6: return None
        err=max(err,abs(t-k*th))
        u=B-np.array(a);v=B-O2
        ang=np.degrees(np.arccos(np.clip(u.dot(v)/np.linalg.norm(u)/np.linalg.norm(v),-1,1)));ang=min(ang,180-ang);minT=min(minT,ang)
    # slot: extension 0..-60 with t=0
    sl=0
    for th in np.radians(np.arange(0,-60.1,-2.0)):
        O2=L1*np.array([np.cos(th),-np.sin(th)]);Bw=O2+np.array([b[0]*np.cos(-th)-b[1]*np.sin(-th),b[0]*np.sin(-th)+b[1]*np.cos(-th)])
        sl=max(sl,abs(np.linalg.norm(Bw-np.array(a))-c))
    return np.degrees(err),minT,sl
def search(L1,k,rng,rmin,rmax,ymax):
    res=[]
    for ax in np.arange(-7,7.1,0.25):
      for ay in np.arange(-ymax,ymax+0.1,0.25):
        if not rmin<=np.hypot(ax,ay)<=rmax: continue
        for bx in np.arange(-7,7.1,0.25):
          for by in np.arange(-ymax,ymax+0.1,0.25):
            if not rmin<=np.hypot(bx,by)<=rmax: continue
            r=ev(L1,(ax,ay),(bx,by),k,rng)
            if r and r[0]<3 and r[1]>=30: res.append((r[0]-0.06*r[1]+0.05*r[2],r[0],r[1],r[2],ax,ay,bx,by))
    res.sort();return res[:2]
import sys
for name,L1,k,rmin,rmax,ym in [("hallux IP",30,0.8,4.5,6.5,5.5),("t2 PIP",24,1.0,3.5,5,4.2),("t3 PIP",21,1.0,3.5,5,4.0),("t4 PIP",19,1.0,3.2,4.6,3.8),("t5 PIP",16,1.0,3.0,4.2,3.5),
  ("t2 DIP",11,0.6,3.0,4.3,3.6),("t3 DIP",10,0.6,3.0,4.0,3.4),("t4 DIP",9,0.6,2.8,3.8,3.2),("t5 DIP",7,0.6,2.6,3.5,3.0)]:
    print(name,[tuple(round(float(v),2) for v in r) for r in search(L1,k,40,rmin,rmax,ym)]);sys.stdout.flush()
