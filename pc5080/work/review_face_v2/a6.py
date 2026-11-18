import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from ld import *
np.set_printoptions(precision=1,suppress=True)
used=np.unique(skinT); s=base[used]
print('used skin bbox',s.min(0),s.max(0),'size',np.ptp(s,0))
mid=s[np.abs(s[:,0])<2.5]
ch=mid[(mid[:,2]>60)&(mid[:,1]<-50)]; print('lowest chin y (z>60)',ch[:,1].min(),'-> vertex-chin',mid[:,1].max()-ch[:,1].min())
g=mid[(mid[:,1]>45)&(mid[:,1]<75)&(mid[:,2]>0)]; print('glabella z',g[:,2].max(),'occiput z',mid[:,2].min(),'depth',g[:,2].max()-mid[:,2].min())
print('head breadth above ears (y 55..120)',np.ptp(s[(s[:,1]>55)&(s[:,1]<120),0]),' incl ears',np.ptp(s[:,0]))
print('bizygomatic approx (y 5..25,z>20)',np.ptp(s[(s[:,1]>5)&(s[:,1]<25)&(s[:,2]>20)&(s[:,2]<60),0]))
print('neck bottom width x, z',np.ptp(s[s[:,1]<-121,0]),np.ptp(s[s[:,1]<-121,2]),'neck length chin->cut',ch[:,1].min()+122)
# cheek bulge in smile along normal
P=PRE['smile']['P']; d=P[:SK]-base[:SK]; dn=np.einsum('ij,ij->i',d,nrm0)
ck=used[(np.abs(base[used,0])>25)&(np.abs(base[used,0])<60)&(base[used,1]>-25)&(base[used,1]<25)&(base[used,2]>50)]
print('smile cheek normal disp: max',dn[ck].max(),'p95',np.percentile(dn[ck],95),'min',dn[ck].min())
# horn sweep vs servo boxes margin 0 and vs bone
acts={a['id']:a for a in J['acts']}; MA={a['id']:a for a in M['acts']}
def inbox(P,c,R,d,m=0):
    q=(P-np.array(c))@np.array(R); return (np.abs(q)<np.array(d)/2+m).all(1)
for id,m in MA.items():
    sh=np.array(m['shaftW']); hp=[]
    tips=m['tips'] if id!='jaw' else (m['tips'][:3] if m['jdir']<0 else m['tips'][2:])
    for t in tips:
        t=np.array(t); hp+=[sh+(t-sh)*f for f in np.linspace(0.3,1,8)]
    hp=np.array(hp); hb=[id2 for id2,a2 in acts.items() if id2!=id and inbox(hp,a2['srv']['c'],a2['srv']['R'],a2['srv']['dims'],0).any()]
    # body of servo in real size? dims box
    if hb: print('horn sweep',id,'enters servo box of',hb)
    # exposed wire tip->Ein straight segment vs other servo boxes
    if m.get('Ein'):
        Ein=np.array(m['Ein']); wb=set()
        for t in m['tips']:
            seg=np.array(t)+(Ein-np.array(t))*np.linspace(0,1,30)[:,None]
            for id2,a2 in acts.items():
                if id2!=id and inbox(seg,a2['srv']['c'],a2['srv']['R'],a2['srv']['dims'],0).any(): wb.add(id2)
        if wb: print('   exposed wire (horn->sheath, 40mm) passes through servo',sorted(wb))
