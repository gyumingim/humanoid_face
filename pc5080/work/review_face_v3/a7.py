import sys; sys.path.insert(0,sys.argv[1]); from ld import *
from PIL import Image
O=ROOT+'shots/face_v3_review/'
m=np.asarray(Image.open(O+'r14_mask_neutral.png').convert('RGB')).astype(float)[:,:1000]
R,G,B=m[...,0],m[...,1],m[...,2]
print('mask neutral: teeth px',int(((B>150)&(R<80)&(G<80)).sum()),'oral px',int(((G>150)&(R<80)&(B<80)).sum()),'skin px',int(((R>150)&(G<80)&(B<80)).sum()))
# surprise oral brightness using builder's masks is theirs; do own: take r06 and builder mask pix_mask_surprise (same camera)
try:
    mk=np.asarray(Image.open(ROOT+'shots/v3/pix_mask_surprise.png').convert('RGB')).astype(float)[:,:1000]; n=np.asarray(Image.open(O+'r06_surprise_mouth.png').convert('RGB')).astype(float)[:,:1000]
    lum=0.2126*n[...,0]+0.7152*n[...,1]+0.0722*n[...,2]
    oral=(mk[...,1]>150)&(mk[...,0]<80)&(mk[...,2]<80); skin=(mk[...,0]>150)&(mk[...,1]<80)&(mk[...,2]<80); teeth=(mk[...,2]>150)&(mk[...,0]<80)&(mk[...,1]<80)
    print('surprise: oral px',int(oral.sum()),'oral lum mean',lum[oral].mean().round(1),'p95',np.percentile(lum[oral],95).round(1),'frac oral px brighter than skin mean*0.6:',((lum[oral]>0.6*lum[skin].mean()).mean()).round(3),'skin lum',lum[skin].mean().round(1),'ratio',(lum[oral].mean()/lum[skin].mean()).round(3),'teeth px',int(teeth.sum()))
except Exception as e: print('ERR',e)
# jaw servo drawn body (big: 40.7 x dims1 x 37) vs checked box
inC,gC=occ(J['occC'],'occC')
SRV=[a for a in ACT if a.get('srv')]
for a in SRV:
    if not a['srv'].get('big'): continue
    c,ex,ey,ez,d=srvframe(a); bw,bh=40.7,37.0
    g=np.linspace(-0.5,0.5,9); G=np.array([[i,j,k] for i in g for j in g for k in g])
    cc=c+ez*(-(d[2]-bh)/2)
    P=cc+np.outer(G[:,0]*bw,ex)+np.outer(G[:,1]*d[1],ey)+np.outer(G[:,2]*bh,ez)
    oth=[b['id'] for b in SRV if b is not a and inbox(b,P,0).any()]
    print(a['id'],'DRAWN big body 40.7x%.1fx37: pts in bone voxels %d/729, overlaps servo boxes %s'%(d[1],inC(P).sum(),oth))
