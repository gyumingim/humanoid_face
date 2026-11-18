import numpy as np, math,sys
K=np.array([0.0,-390.0]);TH=np.radians(np.arange(0,131,1.0))
def prof(x1,y1,a,b,c,psi0,br):
  O=np.array([x1,y1],float);q=math.radians(psi0)-TH;R=K+c*np.stack([np.cos(q),np.sin(q)],1)
  D=R-O;d=np.hypot(D[:,0],D[:,1]);al=np.arctan2(D[:,1],D[:,0]);g=np.arccos((a*a+d*d-b*b)/(2*a*d))
  phi=np.unwrap(al+br*g);G=np.abs(np.gradient(phi,TH));C=O+a*np.stack([np.cos(phi),np.sin(phi)],1)
  return G,C,R,phi
for cfg in [(12,-260,45,140,40,240,-1),(0,-280,45,125,35,60,1),(24,-280,45,95,35,75,-1)]:
  G,C,R,phi=prof(*cfg);print(cfg,[round(G[t],2) for t in range(0,131,10)],'R0',R[0].round(1),'R130',R[-1].round(1),'C0',C[0].round(1))
print('---')
for cfg in [(0,-260,45,140,40,240,-1),(0,-255,45,135,40,240,-1),(4,-260,45,140,40,235,-1),(0,-265,45,145,40,240,-1),(0,-260,50,140,40,240,-1)]:
  G,C,R,phi=prof(*cfg)
  u=C-R;v=R-K;cm=np.sum(u*v,1)/np.hypot(u[:,0],u[:,1])/np.hypot(v[:,0],v[:,1]);mu=np.degrees(np.arccos(np.clip(cm,-1,1)));mu=np.minimum(mu,180-mu)
  print(cfg,'G',[round(G[t],2) for t in range(0,131,10)],'mu',round(mu.min(),1),'span',round(np.degrees(abs(phi[-1]-phi[0]))),'C0',C[0].round(1),'C130',C[-1].round(1))
