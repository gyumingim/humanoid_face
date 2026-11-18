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
for xa,ya,za,xb,yb,zb in itertools.product([40,44,50],[140,158],[25,30,35],[44,52,60],[360,380,400,420,440],[48,52,58,64]):
    A=np.array([xa,ya,za]);B=np.array([xb,yb,zb]);Ls=[];am=1e9;asd=1e9
    for f in np.arange(-25,50.1,5):
        for s in np.arange(-lim(f),lim(f)+.01,max(1,lim(f)/3)):
            l=L(A,B,f,s);Ls.append(l);h=0.5
            am=min(am,abs(L(A,B,f+h,s)-L(A,B,f-h,s))/np.radians(2*h));asd=min(asd,abs(L(A,B,f,s+h)-L(A,B,f,s-h))/np.radians(2*h))
    Ls=np.array(Ls);st=Ls.max()-Ls.min();slack=Ls.min()-(st+75)
    res.append((min(am,asd),am,asd,Ls.min(),Ls.max(),st,slack,(xa,ya,za,xb,yb,zb)))
ok=[r for r in res if r[6]>=0]
ok.sort(key=lambda r:-r[0])
for r in ok[:10]: print([round(x,1) if not isinstance(x,tuple) else x for x in r])
print(len(ok))
