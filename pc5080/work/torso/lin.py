import numpy as np, itertools
def Rx(a):c,s=np.cos(a),np.sin(a);return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def Rz(a):c,s=np.cos(a),np.sin(a);return np.array([[c,-s,0],[s,c,0],[0,0,1]])
J1=np.array([0,175,-21.]);J2=np.array([0,245,-24.])
def chest(f,s):
    R=Rx(np.radians(f/2))@Rz(np.radians(-s/2))
    # M: p->R(p-J1)+J1 ; C: M∘(p->R(p-J2)+J2)
    def C(p):
        q=R@(p-J2)+J2
        return R@(q-J1)+J1
    return C
def L(A,B,f,s):return np.linalg.norm(chest(f,s)(B)-A)
grid=[(f,s) for f in np.arange(-25,50.1,12.5) for s in np.arange(-25,25.1,12.5)]
best=[]
for x in [45,50,55,60]:
  for Ay in [50,60,70,80]:
    for Az in [0,10,20,30,40]:
      for By in [300,315,325]:
        for Bz in [10,20,30,40,50]:
          A=np.array([x,Ay,Az]);B=np.array([x,By,Bz]);A2=A*[-1,1,1];B2=B*[-1,1,1]
          Ls=[];arms=[];armS=[]
          h=0.5
          for f,s in grid:
            for a,b in((A,B),(A2,B2)):
              Ls.append(L(a,b,f,s))
              arms.append(abs(L(a,b,f+h,s)-L(a,b,f-h,s))/np.radians(2*h))
              armS.append(abs(L(a,b,f,s+h)-L(a,b,f,s-h))/np.radians(2*h))
          span=max(Ls)-min(Ls);best.append((min(min(arms),min(armS)),min(arms),min(armS),span,min(Ls),max(Ls),x,Ay,Az,By,Bz))
best.sort(reverse=True)
for b in best[:15]:print(' '.join(f'{v:.1f}' for v in b))
print('current');
for b in best:
  if b[6:]==(50,60,15,325,20):print(b)
print('--- constrained (Lmin >= span+65), finer')
best=[]
for x in [50,55,60]:
  for Ay in [45,55,65]:
    for Az in [-10,0,10,20,30,40]:
      for By in [320,330,340]:
        for Bz in [-10,0,10,20,30]:
          A=np.array([x,Ay,Az]);B=np.array([x,By,Bz]);A2=A*[-1,1,1];B2=B*[-1,1,1]
          Ls=[];arms=[];armS=[];h=0.5
          for f,s in grid:
            for a,b in((A,B),(A2,B2)):
              Ls.append(L(a,b,f,s));arms.append(abs(L(a,b,f+h,s)-L(a,b,f-h,s))/np.radians(2*h));armS.append(abs(L(a,b,f,s+h)-L(a,b,f,s-h))/np.radians(2*h))
          span=max(Ls)-min(Ls)
          if min(Ls)>=span+65: best.append((min(min(arms),min(armS)),min(arms),min(armS),span,min(Ls),max(Ls),x,Ay,Az,By,Bz))
best.sort(reverse=True)
for b in best[:12]:print(' '.join(f'{v:.1f}' for v in b))
