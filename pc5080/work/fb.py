import numpy as np, itertools
def R(t): c,s=np.cos(t),np.sin(t); return np.array([[c,-s],[s,c]])
def solve(L1,a,b,th1,branch):
    A=np.array(a); O2=L1*np.array([np.cos(th1),-np.sin(th1)])
    B0=np.array([L1,0])+np.array(b); c=np.linalg.norm(B0-A); rb=np.linalg.norm(b)
    d=np.linalg.norm(O2-A)
    if d>c+rb or d<abs(c-rb): return None
    aa=(rb**2-c**2+d**2)/(2*d); h=np.sqrt(max(rb**2-aa**2,0))
    u=(A-O2)/d; P=O2+aa*u; n=np.array([-u[1],u[0]])
    B=P+branch*h*n
    ang=np.arctan2(*(B-O2)[::-1]); # world angle of B-O2
    phib=np.arctan2(b[1],b[0])
    # B = O2 + R(-(th1+th2)) b => ang = phib -(th1+th2)
    th2=-(ang-phib)-th1
    th2=(th2+np.pi)%(2*np.pi)-np.pi
    return th2
def score(L1,a,b,k,rng):
    best=None
    for br in (1,-1):
        t=solve(L1,a,b,0,br)
        if t is None or abs(t)>1e-6: continue
        err=0;ok=True
        for th in np.linspace(0,rng,19):
            t2=solve(L1,a,b,th,br)
            if t2 is None: ok=False;break
            err=max(err,abs(t2-k*th))
        if ok and (best is None or err<best[0]): best=(err,br)
    return best
def search(L1,k,rng):
    res=[]
    g=np.arange(-8,8.1,1.0)
    for ax in np.arange(-10,4.1,1.0):
      for ay in g:
        if abs(ay)>6.5: continue
        for bx in np.arange(-8,4.1,1.0):
          for by in g:
            if abs(by)>6.5 or np.hypot(bx,by)<3: continue
            if np.hypot(ax,ay)<3: continue
            s=score(L1,(ax,ay),(bx,by),k,rng)
            if s: res.append((s[0],s[1],ax,ay,bx,by))
    res.sort(); return res[:5]
for name,L1,L2 in [("index",40,25),("middle",45,28),("ring",42,27),("little",33,20),("thumb",32,26)]:
    r1=search(L1,1.0,np.radians(90)) if name!="thumb" else search(L1,0.9,np.radians(70))
    r2=search(L2,0.75,np.radians(95))
    print(name,"PIP",[(round(np.degrees(x[0]),2),)+x[1:] for x in r1[:2]])
    print(name,"DIP",[(round(np.degrees(x[0]),2),)+x[1:] for x in r2[:2]])
