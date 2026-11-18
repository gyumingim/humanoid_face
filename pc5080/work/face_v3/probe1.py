import sys;sys.path.insert(0,r'C:\Users\a3162\Desktop\humanoid_face\tools')
from common import *
H,VT,F,FT,MAT=load_head()
SKL=np.load(BUILD+'/skull.npz'); c=SKL['eyeL']
print('eyeL',c)
sc=H[21451:22221]; r=np.linalg.norm(sc-c,axis=1); print('sclera r',r.min(),np.median(r),r.max())
# fit sphere to sclera
A=np.c_[2*sc,np.ones(len(sc))]; b=(sc**2).sum(1); x=np.linalg.lstsq(A,b,rcond=None)[0]; cc=x[:3]; rr=np.sqrt(x[3]+cc@cc); print('fit sphere',cc,rr)
ir=H[22221:23021]; print('iris centroid',ir.mean(0),'dist',np.linalg.norm(ir.mean(0)-cc))
ax=ir.mean(0)-cc; ax/=np.linalg.norm(ax); print('axis',ax)
sk=H[:11248]; d=np.linalg.norm(sk-cc,axis=1); near=np.where(d<24)[0]
print('skin verts within 24',len(near)); import collections
h=np.histogram(d[near]-rr,bins=[-3,-1,-0.5,0,0.3,0.6,1,1.5,2,3,4,6,8])
print(h)
# fissure width: lid margin verts with d-rr<0.6
m=near[(d[near]-rr<0.6)]; print('margin n',len(m),'x range',sk[m,0].min(),sk[m,0].max(),'y',sk[m,1].min(),sk[m,1].max())
for nm in ['esockL','lacL','blendL','occL','lashL']:
    lo,hi=RNG[nm]; q=H[lo:hi]; dd=np.linalg.norm(q-cc,axis=1); print(nm,hi-lo,'d-r range',(dd-rr).min().round(2),(dd-rr).max().round(2))
LM=H[LM68]
for i in (36,39,42,45,37,41): print(i,LM[i])
for i in (48,54,60,61,62,63,64,65,66,67,51,57): print('lm',i,LM[i])
UT=H[17039:19247]; LT=H[19247:21451]
print('upper teeth y min (front, |x|<6)',UT[np.abs(UT[:,0])<6][:,1].min(),'z max',UT[:,2].max())
print('lower teeth y max (front)',LT[np.abs(LT[:,0])<6][:,1].max())
print('gums',H[14062:17039].min(0),H[14062:17039].max(0))
print('socket',H[11248:13294].min(0),H[11248:13294].max(0))
mats=collections.Counter(MAT); print(mats)
# which vertex ranges per material
for mname in mats:
    vs=set(i for f,m in zip(F,MAT) if m==mname for i in f); print(mname,min(vs),max(vs),len(vs))
