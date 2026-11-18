exec(open('th3.py').read().split("best=[]")[0])
RS=[[9.2,8.4,7.6],[9.5,8.7,7.9],[8.9,8.1,7.3],[8.2,7.5,6.9]]
def fsegs(i,th):
    L,m,yaw,r=F[i];R=Ry(np.radians(yaw));p0=np.array(m,float);out=[]
    angs=[th,th,0.75*th]
    for k in range(3):
        R=R@Rz(-angs[k]);p1=p0+R@[L[k],0,0];out.append((p0,p1,0.8*0.95*RS[i][k]));p0=p1
    return out
def segd(a,b,c,d):
    best=1e9
    for t in np.linspace(0,1,7):
        p=a+(b-a)*t
        u=d-c;s=np.clip((p-c).dot(u)/u.dot(u),0,1);best=min(best,np.linalg.norm(p-(c+u*s)))
    return best
def tsegs(P,phi,tf):
    p1,p2,p3,pad,n=tchain(P,phi,tf);return [(p1,p2,0.8*0.95*10.3),(p2,p3,0.8*0.95*9.6)],pad,n
FS={(i,d):fsegs(i,np.radians(d)) for i in range(4) for d in range(10,96,5)}
def score(P):
    res=[]
    for i in range(4):
        b=(1e9,)
        for phi in range(0,91,6):
            for tf in range(0,61,6):
                ts,pad,n=tsegs(P,phi,tf)
                for d in range(10,96,5):
                    fp,fn=FP[(i,d)];dist=np.linalg.norm(pad-fp)
                    if dist>b[0]: continue
                    pen=0
                    for (a,bb,ra) in ts:
                        for (c,dd,rc) in FS[(i,d)]: pen+=max(0,ra+rc-0.3-segd(a,bb,c,dd))
                    if pen>0: continue
                    b=(dist,phi,tf,d,fn.dot(n))
        res.append(b)
    return res
out=[]
for C in ([20,-12,26],[22,-14,28]):
  for d0 in ([0.9,-0.15,0.45],[0.8,-0.3,0.5]):
    for roll in (-90,-70,-50,-30):
      r=score((C,[1,0,0],d0,roll));out.append((max(x[0] for x in r),C,d0,roll,[tuple(round(v,1) for v in x) for x in r]));print(out[-1],flush=True)
out.sort(key=lambda r:r[0]);print('BEST',out[:3])
