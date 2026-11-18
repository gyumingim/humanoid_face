import numpy as np
exec(open('lin.py',encoding='utf-8').read().split("best=[]")[0])
best=[]
for xa in [35,40,45,50]:
 for Ay in [112,120]:
  for Az in [0,10,20,30]:
   if np.hypot(xa,Az+25)>72: continue
   for xb in [42,48,55]:
    for By in [370,385,400]:
     for Bz in [15,25,35]:
      A=np.array([xa,Ay,Az]);B=np.array([xb,By,Bz]);A2=A*[-1,1,1];B2=B*[-1,1,1]
      Ls=[];arms=[];armS=[];h=0.5
      for f,s in grid:
        for a,b in((A,B),(A2,B2)):
          Ls.append(L(a,b,f,s));arms.append(abs(L(a,b,f+h,s)-L(a,b,f-h,s))/np.radians(2*h));armS.append(abs(L(a,b,f,s+h)-L(a,b,f,s-h))/np.radians(2*h))
      span=max(Ls)-min(Ls)
      if min(Ls)>=span+65: best.append((min(min(arms),min(armS)),min(arms),min(armS),span,min(Ls),max(Ls),xa,Ay,Az,xb,By,Bz))
best.sort(reverse=True)
for b in best[:12]:print(' '.join(f'{v:.1f}' for v in b))
