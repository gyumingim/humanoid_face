import numpy as np, itertools
J=np.array([0,192,-20.])
def R(f,s):
    f,s=np.radians(f),np.radians(s)
    Rx=np.array([[1,0,0],[0,np.cos(f),-np.sin(f)],[0,np.sin(f),np.cos(f)]])
    # side bend about z (right +x side down for s>0 : rotate about z by -s)
    Rz=np.array([[np.cos(-s),-np.sin(-s),0],[np.sin(-s),np.cos(-s),0],[0,0,1]])
    return Rx@Rz
def L(A,B,f,s): return np.linalg.norm(J+R(f,s)@(B-J)-A)
def lim(f): return 25-0.4*max(0,-f)
best=[]
for xa,ya,za,xb,yb,zb in itertools.product([40,50],[140,150,160],[30,40,50],[45,55],[290,310,330],[45,55,62]):
    A=np.array([xa,ya,za]);B=np.array([xb,yb,zb])
    Ls=[];arms=[];armsS=[]
    for f in np.arange(-25,50.1,5):
        for s in np.arange(-lim(f),lim(f)+.01,5):
            l=L(A,B,f,s);Ls.append(l)
            h=0.5;arms.append(abs(L(A,B,f+h,s)-L(A,B,f-h,s))/np.radians(2*h))
            armsS.append(abs(L(A,B,f,s+h)-L(A,B,f,s-h))/np.radians(2*h))
    Ls=np.array(Ls);rng=Ls.max()-Ls.min()
    best.append((min(min(arms),min(armsS)),min(arms),min(armsS),Ls.min(),Ls.max(),rng,(xa,ya,za,xb,yb,zb)))
best.sort(key=lambda t:-t[0])
for b in best[:12]: print([round(v,1) if not isinstance(v,tuple) else v for v in b])
