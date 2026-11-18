exec(open('th.py').read().split("print('current'")[0])
def Rx(t): c,s=np.cos(t),np.sin(t); return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def chain(C,d0,ax,k,r0,kr,tf,to):
    R=Rax(np.array(ax,float),np.radians(to))@base(np.array(d0,float))@Rx(np.radians(r0+kr*to))@Rz(-k*np.radians(to))
    p=np.array(C,float)+R@[44,0,0]; th=np.radians(tf); R=R@Rz(-th); p=p+R@[32,0,0]
    t2=fb(32,[-5,-5],[-7,2],th); R=R@Rz(-t2); return p+R@[26*0.72,-9.6*0.85,0], R@[0,-1,0]
def frames_index(th):
    R=Ry(np.radians(-6)); t2=fb(40,[-3,-5],[-5,3],th); t3=fb(25,[-3,-3],[-5,2],t2)
    return (R@Rz(-th)@Rz(-t2)@Rz(-t3))@[0,-1,0]
NI={fi:frames_index(np.radians(fi)) for fi in IP}
def best(C,d0,ax,k,r0,kr):
    b=(1e9,)
    for fi in IP:
        for tf in range(0,71,5):
            for to in range(20,91,5):
                p,n=chain(C,d0,ax,k,r0,kr,tf,to); d=np.linalg.norm(p-IP[fi]); dot=NI[fi].dot(n)
                cost=d+25*(1+dot)
                if cost<b[0]: b=(round(cost,1),round(d,1),round(dot,2),fi,tf,to)
    return b
res=[]
C=[20,-9,20]
for d0 in ([0.75,-0.5,0.4],[0.8,-0.35,0.45]):
  for ax in ([1,0,0.3],[1,-0.3,0.5],[1,0.3,0.6]):
    for k in (0.35,0.7):
      for r0 in (-30,0,30):
        for kr in (0,0.5,1.0):
          res.append((best(C,d0,ax,k,r0,kr),d0,ax,k,r0,kr))
res.sort(key=lambda r:r[0][0])
for r in res[:8]: print(r)
