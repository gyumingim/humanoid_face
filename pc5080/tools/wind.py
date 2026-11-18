import numpy as np
def winding(V,Fc,P,chunk=400):
    T=V[Fc]; out=np.zeros(len(P))
    for s in range(0,len(P),chunk):
        p=P[s:s+chunk]
        a=T[None,:,0,:]-p[:,None,:]; b=T[None,:,1,:]-p[:,None,:]; c=T[None,:,2,:]-p[:,None,:]
        la=np.linalg.norm(a,axis=2); lb=np.linalg.norm(b,axis=2); lc=np.linalg.norm(c,axis=2)
        det=np.einsum('ijk,ijk->ij',a,np.cross(b,c))
        den=la*lb*lc+np.einsum('ijk,ijk->ij',a,b)*lc+np.einsum('ijk,ijk->ij',b,c)*la+np.einsum('ijk,ijk->ij',c,a)*lb
        out[s:s+chunk]=np.arctan2(det,den).sum(1)/(2*np.pi)
    return out
