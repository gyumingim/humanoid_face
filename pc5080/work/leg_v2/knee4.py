import numpy as np, math
K=np.array([0.0,-390.0]);TH=np.radians(np.arange(0,131,1.0))
ys=np.array([-60,-150,-250,-330,-390,-470]);FR=np.array([85,80,74,62,52,50]);BK=np.array([-95,-88,-80,-66,-56,-52])
def prof(y): return np.interp(-y,-ys,FR),np.interp(-y,-ys,BK)
res=[]
for x1 in range(-24,25,12):
 for y1 in range(-280,-199,20):
  O=np.array([x1,y1],float)
  for c in range(25,61,5):
   for psi0 in range(0,360,15):
    q=math.radians(psi0)-TH;R=K[None,:]+c*np.stack([np.cos(q),np.sin(q)],1)
    fr,bk=prof(R[:,1])
    if np.any((R[:,0]>fr-12)|(R[:,0]<bk+12)): continue
    D=R-O;d=np.hypot(D[:,0],D[:,1]);al=np.arctan2(D[:,1],D[:,0])
    for a in range(25,61,5):
     for b in range(80,321,15):
      cg=(a*a+d*d-b*b)/(2*a*d)
      if np.any(np.abs(cg)>0.999): continue
      g=np.arccos(cg)
      for br in (1,-1):
        phi=np.unwrap(al+br*g);C=O[None,:]+a*np.stack([np.cos(phi),np.sin(phi)],1)
        u=C-R;v=R-K;cm=np.sum(u*v,1)/np.hypot(u[:,0],u[:,1])/np.hypot(v[:,0],v[:,1])
        mu=np.degrees(np.arccos(np.clip(cm,-1,1)));mu=np.minimum(mu,180-mu)
        if mu.min()<30: continue
        ok=True
        for s in (0.0,0.5,1.0):
          P=C+(R-C)*s;m=P[:,1]>-390;f2,b2=prof(P[:,1])
          if np.any(m&((P[:,0]>f2-15)|(P[:,0]<b2+15))): ok=False;break
        if not ok: continue
        G=np.abs(np.gradient(phi,TH))
        res.append((round(G[15:100].min(),2),round(G.mean(),2),round(G.max(),2),round(mu.min(),1),x1,y1,a,b,c,psi0,br,round(math.degrees(abs(phi[-1]-phi[0])))))
res.sort(reverse=True)
for r in res[:20]: print(r)
print(len(res))
