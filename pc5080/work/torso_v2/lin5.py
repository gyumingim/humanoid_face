import numpy as np, itertools
J=np.array([0,192,-20.])
def R(f,s):
    f,s=np.radians(f),np.radians(s)
    Rx=np.array([[1,0,0],[0,np.cos(f),-np.sin(f)],[0,np.sin(f),np.cos(f)]])
    Rz=np.array([[np.cos(-s),-np.sin(-s),0],[np.sin(-s),np.cos(-s),0],[0,0,1]])
    return Rx@Rz
def L(A,B,f,s): return np.linalg.norm(J+R(f,s)@(B-J)-A)
def lim(f): return 25-0.4*max(0,-f)-0.35*max(0,f-25)
res=[]
for xa,ya,za,xb,yb,zb in itertools.product([40,44,50],[180,190,200],[25,30,35],[44,52,57],[300,320,340],[48,52,56]):
    A=np.array([xa,ya,za]);B=np.array([xb,yb,zb]);Ls=[];am=1e9;asd=1e9
    for f in np.arange(-25,50.1,5):
        for s in np.linspace(-lim(f),lim(f),7):
            l=L(A,B,f,s);Ls.append(l);h=0.5
            am=min(am,abs(L(A,B,f+h,s)-L(A,B,f-h,s))/np.radians(2*h));asd=min(asd,abs(L(A,B,f,s+h)-L(A,B,f,s-h))/np.radians(2*h))
    Ls=np.array(Ls)
    res.append((min(am,asd),am,asd,Ls.min(),Ls.max(),Ls.max()-Ls.min(),(xa,ya,za,xb,yb,zb)))
res=[r for r in res if r[3]>60]
res.sort(key=lambda r:-r[0])
for r in res[:10]: print([round(x,1) if not isinstance(x,tuple) else x for x in r])
