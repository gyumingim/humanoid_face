exec(open('th3.py').read().split("best=[]")[0])
def score2(P):
    tot=0;det=[]
    for i in range(4):
        b=(1e9,)
        for phi in range(0,91,3):
            for tf in range(0,71,3):
                _,_,_,pad,n=tchain(P,phi,tf)
                for d in range(10,96,5):
                    fp,fn=FP[(i,d)];dist=np.linalg.norm(pad-fp);c=dist+3*(1+fn.dot(n))
                    if c<b[0]: b=(c,dist,fn.dot(n),phi,tf,d)
        tot=max(tot,b[1]);det.append(b)
    pen=[]
    for phi in range(0,91,10):
        for tf in range(0,71,10):
            p1,p2,p3,_,_=tchain(P,phi,tf)
            if segbox(p1,p2)<8.2 or segbox(p2,p3)<7.7: pen.append((phi,tf))
    return tot,pen,det
res=[]
for C in ([20,-12,26],[22,-12,28],[20,-14,28],[18,-12,26]):
  for d0 in ([0.85,-0.2,0.5],[0.9,-0.15,0.45],[0.8,-0.25,0.55]):
    for roll in (-50,-40,-30):
      P=(C,[1,0,0],d0,roll);t,pen,det=score2(P);res.append((t+2*len(pen),t,pen,P,[(round(x[1],1),round(x[2],2),x[3],x[4],x[5]) for x in det]))
res.sort(key=lambda r:r[0])
for r in res[:5]: print(r)
