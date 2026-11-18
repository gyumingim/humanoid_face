import sys,os,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from objio import *
R=os.path.abspath(sys.argv[1])
V=load_v(R+'/ict/generic_neutral_mesh.obj'); J=load_v(R+'/ict/jawOpen.obj')
SC=np.array([150/158.2,230/233.0,190/194.5])*10
A=V[19247:21451]*SC; Bq=J[19247:21451]*SC
ca,cb=A.mean(0),Bq.mean(0); Hh=(A-ca).T@(Bq-cb); U,S,Vt=np.linalg.svd(Hh); Rm=Vt.T@U.T
if np.linalg.det(Rm)<0: Vt[-1]*=-1; Rm=Vt.T@U.T
ang=np.degrees(np.arccos((np.trace(Rm)-1)/2)); 
w=np.array([Rm[2,1]-Rm[1,2],Rm[0,2]-Rm[2,0],Rm[1,0]-Rm[0,1]]); ax=w/np.linalg.norm(w)
t=cb-Rm@ca
# pivot: solve (I-R)p = t in least squares (component perpendicular to axis)
p,_,_,_=np.linalg.lstsq(np.eye(3)-Rm,t,rcond=None)
print('angle',ang.round(2),'axis',ax.round(3),'pivot',p.round(1),'fit err',np.abs(Bq-(A@Rm.T+t)).max().round(2))
print('upper teeth moved', np.abs(J[17039:19247]-V[17039:19247]).max())
print('incisor lower tip', A[1016:1102][:, :].min(0).round(1))
