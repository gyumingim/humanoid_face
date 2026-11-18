import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from ld import *
np.set_printoptions(precision=1,suppress=True)
s=base[:SK]; print('skin bbox',s.min(0),s.max(0),'size',s.max(0)-s.min(0))
print('width at y55-120',np.ptp(s[(s[:,1]>55)&(s[:,1]<120),0]),' ear-to-ear overall',np.ptp(s[:,0]))
mid=s[np.abs(s[:,0])<3]; print('vertex y',mid[:,1].max(),'chin(menton) y',base[LM[8]],'neck y',J['NECK_Y'])
print('vertex-menton',mid[:,1].max()-base[LM[8],1], 'z glabella',base[LM[27]],'max z mid (nose tip)',mid[:,2].max(),'min z',s[:,2].min())
for k in 'LR':
    r=RNG['sclera'+k]; d=np.linalg.norm(base[r[0]:r[1]]-eyeC[k],axis=1); print('sclera',k,'r min/med/max',d.min(),np.median(d),d.max(), 'iris re',M['irisInfo'][k]['re'])
print('IPD',eyeC['L'][0]-eyeC['R'][0], 'eye centre',eyeC['L'])
print('mouth width',np.linalg.norm(base[LM[54]]-base[LM[48]]),'corner L',base[LM[54]])
print('TABLE');[print(' ',t) for t in M['table']]
for k,v in PRE.items(): print(k,'|',v['stats'],'| phi',round(v['phi'],2),'coll',v['coll']['pairs'],v['coll']['pen'],v['coll']['list'][:5])
print('holeCount',M['holeCount'])
# landmarks displacement
def disp(k,i): return PRE[k]['P'][LM[i]]-base[LM[i]]
for k in ('smile','frown','surprise','pucker'):
    print(k,'cornerL',disp(k,54),'cornerR',disp(k,48),'chin',disp(k,8))
# lip gap inner 62-66, 61-67, 63-65
for k in PRE:
    P=PRE[k]['P']; g=[P[LM[a],1]-P[LM[b],1] for a,b in ((61,67),(62,66),(63,65))]
    lg=[np.linalg.norm(P[LM[a]]-P[LM[b]]) for a,b in ((37,41),(38,40),(43,47),(44,46))]
    print(k,'lipgap y',np.round(g,2),'lid gaps',np.round(lg,2))
# thickness at landmarks
names={27:'nasion',8:'chin',30:'nosetip',33:'subnasale',51:'upper lip',57:'lower lip',19:'browR',24:'browL',1:'cheek edge',15:'cheekL',4:'jaw',12:'jawL'}
for i,n in names.items(): print('thick',n,round(float(thick[LM[i]]),1))
fh=np.where((np.abs(s[:,0])<25)&(s[:,1]>75)&(s[:,1]<100)&(s[:,2]>60))[0]; print('forehead thick',np.percentile(thick[fh],[5,50,95]))
for sg in (1,-1):
    ck=np.where((s[:,0]*sg>30)&(s[:,0]*sg<50)&(s[:,1]>-25)&(s[:,1]<5)&(s[:,2]>40))[0]; print('cheek thick',sg,np.percentile(thick[ck],[5,50,95]))
    zy=np.where((s[:,0]*sg>40)&(s[:,0]*sg<60)&(s[:,1]>10)&(s[:,1]<25)&(s[:,2]>40))[0]; print('zyg thick',sg,np.percentile(thick[zy],[5,50,95]))
face=np.where(s[:,2]>30)[0]; print('face thick min',thick[face].min(),'n<3mm',(thick[face]<3).sum(),'n<2',(thick[face]<2).sum())
# bone outside skin?
allb=np.vstack([m.vertices for _,_,m in bones])[::5]
cp,dist,tid=trimesh.proximity.closest_point(skin,allb)
sg=np.einsum('ij,ij->i',allb-cp,skin.face_normals[tid])
near=dist<10
print('bone pts sampled',len(allb),'outside skin (sg>0 & near)',((sg>0.3)&near).sum(),'max out',sg[near].max())
o=allb[(sg>0.3)&near]; 
if len(o): print(' outside bbox',o.min(0),o.max(0))
for part,bn,m in bones: print(part,bn,'V',len(m.vertices),'F',len(m.faces),'watertight',m.is_watertight,'bbox',m.bounds[0],m.bounds[1])
print('condyles',J['jaw']['condL'],J['jaw']['condR'],'p_ict',J['jaw']['p_ict'])
# ear canal approx: lateral skin concavity; tragus approx = most lateral region; print ear bbox
ear=s[(s[:,0]>66)]; print('ear L bbox',ear.min(0),ear.max(0))
