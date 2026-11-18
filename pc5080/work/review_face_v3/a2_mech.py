import sys; sys.path.insert(0,sys.argv[1]); from ld import *
print('meta occC',J['meta']['occC'],J['occC']); 
inC,gC=occ(J['occC'],'occC'); inM,gM=occ(J['occM'],'occM'); inO,gO=occ(J['oralG'],'oralM')
print('occ vox C',gC.sum()*0.8**3/1000,'cm3  M',gM.sum()*0.8**3/1000)
print('--- servos'); 
for a in ACT:
    S=a.get('srv')
    if not S: print(a['id'],'NO SRV'); continue
    c,ex,ey,ez,d=srvframe(a)
    print(f"{a['id']:10s} kind {a['kind']:6s} c {np.round(c,1)} dims {d} big {S.get('big')} horn {a['horn']} deg {a['deg']} ncab {len(a['cables'])} mount {'y' if S.get('mount') else 'n'} keys {list(S.keys())}")
# servo box corner checks: in bone voxel, dist to eye, inside skin (nearest skin vertex normal depth)
from scipy.spatial import cKDTree
skin=base[:SK]; tk=cKDTree(skin)
def depth(p):
    d,i=tk.query(p); return np.einsum('ij,ij->i',skin[i]-p,nrm0[i]),d
print('--- servo body grid(9^3) vs bone/eye/skin/other servo')
SRV=[a for a in ACT if a.get('srv')]
for a in SRV:
    c,ex,ey,ez,d=srvframe(a)
    g=np.linspace(-0.5,0.5,9); G=np.array([[i,j,k] for i in g for j in g for k in g])
    P=c+np.outer(G[:,0]*d[0],ex)+np.outer(G[:,1]*d[1],ey)+np.outer(G[:,2]*d[2],ez)
    nb=inC(P).sum(); nm=max(inM(rotV(P,-ph)).sum() for ph in (0,9,18,27))
    de=min(np.linalg.norm(P-eyeC[s],axis=1).min() for s in 'LR')
    dp,dd=depth(P)
    oth=[b['id'] for b in SRV if b is not a and inbox(b,P,1.0).any()]
    flag=(' BONE%d'%nb if nb else '')+(' MAND%d'%nm if nm else '')+(' EYE%.1f'%de if de<RE+1 else '')+(' OTHER<1mm:'+','.join(oth) if oth else '')
    print(f"{a['id']:10s} boneVox {nb} mandVox {nm} eyeDist {de:5.1f} nearest-skin dist min {dd.min():5.1f}{flag}")
# cranial-cavity enclosure by corner rays (stricter than center): fraction of 26 rays from 8 corners hitting bone
print('--- enclosure from 8 corners (rays w/o bone hit within 160mm)')
dirs=np.array([[i,j,k] for i in (-1,0,1) for j in (-1,0,1) for k in (-1,0,1) if (i,j,k)!=(0,0,0)],float); dirs/=np.linalg.norm(dirs,axis=1)[:,None]
ts=np.arange(1,160,0.6)
for a in SRV:
    c,ex,ey,ez,d=srvframe(a); opn=0;tot=0
    for sx in (-.5,.5):
        for sy in (-.5,.5):
            for sz in (-.5,.5):
                p=c+sx*d[0]*ex+sy*d[1]*ey+sz*d[2]*ez
                for dv in dirs:
                    tot+=1
                    if not inC(p+np.outer(ts,dv)).any(): opn+=1
    if opn: print(a['id'],'open rays',opn,'/',tot)
print('done enclosure')
