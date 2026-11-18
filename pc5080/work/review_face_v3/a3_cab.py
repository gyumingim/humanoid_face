import sys; sys.path.insert(0,sys.argv[1]); from ld import *
from scipy.spatial import cKDTree
from scipy.interpolate import CubicSpline
inC,gC=occ(J['occC'],'occC'); inM,gM=occ(J['occM'],'occM'); inO,gO=occ(J['oralG'],'oralM')
SRV=[a for a in ACT if a.get('srv')]; byid={a['id']:a for a in ACT}
skin=base[:SK]; tk=cKDTree(skin)
def resamp(p,h=0.3):
    # centripetal catmull-rom like the page (approx: chord^0.5 param cubic spline)
    d=np.linalg.norm(np.diff(p,axis=0),axis=1); keep=np.r_[True,d>1e-6]; p=p[keep]; d=np.linalg.norm(np.diff(p,axis=0),axis=1)
    t=np.r_[0,np.cumsum(np.sqrt(d))]; cs=CubicSpline(t,p); L=d.sum(); n=int(L/h)+2; tt=np.linspace(0,t[-1],n); return cs(tt)
def minR(q):
    # circumradius over triples spaced ~3 mm
    d=np.linalg.norm(np.diff(q,axis=0),axis=1); s=np.r_[0,np.cumsum(d)]; k=max(1,int(3.0/ max(d.mean(),1e-6)))
    a,b,c=q[:-2*k],q[k:-k],q[2*k:]; ab=np.linalg.norm(b-a,axis=1); bc=np.linalg.norm(c-b,axis=1); ca=np.linalg.norm(a-c,axis=1)
    ar=np.linalg.norm(np.cross(b-a,c-a),axis=1)/2; R=ab*bc*ca/np.maximum(4*ar,1e-9); return R.min(), s[k:-k][R.argmin()]
def runs(mask,gapn=4):
    r=0;g=99
    for m in mask:
        if m:
            if g>gapn: r+=1
            g=0
        else: g+=1
    return r
tot=0; rows=[]; allq=[]
nR12=0; cross=0; chan=0
print('i act sign frame npts len(asset) len(mine) bend(asset) minR(mine,3mm chord) raw-polyline-minR boneRuns/chan eyeMin oral srvHit mandHit skinDepthMin')
for i,c in enumerate(CAB):
    if not c['ok']: print(i,'NOT OK'); continue
    p=cpts(i); q=resamp(p)
    segs=[(q,'cran')]
    if c['frame']=='mand': q2=resamp(cpts(i,True)); segs.append((q2,'mand'))
    L=sum(np.linalg.norm(np.diff(s,axis=0),axis=1).sum() for s,_ in segs)
    mr=min(minR(s)[0] for s,_ in segs)
    # raw polyline spacing
    dp=np.linalg.norm(np.diff(p,axis=0),axis=1)
    br=runs(inC(q))+(runs(inM(q2)) if c['frame']=='mand' else 0)
    ch=len(c.get('runs') or [])+len(c.get('runs2') or [])
    cross+=br; chan+=ch
    qa=np.vstack([s if f=='cran' else rotV(s,0) for s,f in segs])
    em=min(np.linalg.norm(qa-eyeC[s],axis=1).min() for s in 'LR')
    orl=int(inO(qa).sum())
    sh=[b['id'] for b in SRV if inbox(b,qa,0).any()]
    # cran sheath vs moving mandible
    mh=max(int(inM(rotV(q,-ph)).sum()) for ph in np.linspace(0,27,10))
    dd,ii=tk.query(qa); dep=np.einsum('ij,ij->i',skin[ii]-qa,nrm0[ii]); 
    near=dd<8; dmin=dep[near].min() if near.any() else 99
    if mr>=12: nR12+=1
    allq.append((i,c['act'],c['sign'],qa))
    print(f"{i:2d} {c['act']:10s} {c['sign']:+d} {c['frame']} n{len(p):3d} dp{dp.mean():.1f} L {c['len']:.0f}/{L:.0f} bend {c['bend']:.1f} / {mr:.1f} runs {br}/{ch} eye {em:.1f} oral {orl} srv {sh} mand {mh} skinDepthMin {dmin:.1f}")
print('TOTAL ok',len(allq),'minR>=12:',nR12,'cross',cross,'chan',chan)
# sheath-sheath clearance (tube radius 1.25 -> centers <2.5 mm overlap), exclude same act within 12 mm of ends
print('--- sheath pairs with centre distance < 2.5 mm')
bad=0
for a in range(len(allq)):
    ta=cKDTree(allq[a][3])
    for b in range(a+1,len(allq)):
        d,_=ta.query(allq[b][3]); m=d.min()
        if m<2.5:
            n=(d<2.5).sum()*0.3
            bad+=1; print(f"  {allq[a][1]}{allq[a][2]:+d} x {allq[b][1]}{allq[b][2]:+d}: min {m:.2f} mm, overlap length ~{n:.0f} mm")
print('pairs',bad)
# horn sweep: arm samples vs other servo boxes, bone, sheaths, over fine angles
print('--- horn sweep (33 angles) vs servo box(+0.5)/bone/sheath(1.25+1)')
alls=np.vstack([x[3] for x in allq]); own=np.concatenate([[x[1]]*len(x[3]) for x in allq]); ts=cKDTree(alls)
for a in SRV:
    S=a['srv']; sh=np.array(S['shaft']); arms=[1] if (a['kind']=='jaw' or (len(a['cables'])<2 and a['kind']!='gaze')) else [1,-1]
    hit=set()
    for th in np.deg2rad(np.linspace(-a['deg'],a['deg'],33)):
        u=hornu(a,th)
        for sg in arms:
            P=sh+np.outer(np.arange(3,a['horn']+2.6,0.5)*sg,u)
            if inC(P).any(): hit.add('bone')
            for b in SRV:
                if b is not a and inbox(b,P,0.5).any(): hit.add(b['id'])
            idx=ts.query_ball_point(P,2.25)
            for l in idx:
                for j in l:
                    if own[j]!=a['id']: hit.add('sheath:'+own[j])
    if hit: print(' ',a['id'],sorted(hit))
# jaw rod: straight H->Q over sweep vs bone, servos, sheaths
print('--- jaw rod'); 
for s in 'LR':
    a=byid['jaw_'+s]; r=J['jawrod'][s]; Q=np.array(r['Q']); sh=np.array(a['srv']['shaft'])
    print(s,'horn',a['horn'],'deg',a['deg'],'L0',r['L0'],'runs',len(r['runs']),'lever Q-pivot (yz)',np.hypot(*(Q-pC)[1:]))
    def phi_of(th):
        H=sh+hornu(a,th)*a['horn']
        f=lambda ph: np.linalg.norm(H-rotV(Q,ph)[0])-r['L0']
        ps=np.arange(-15,76,0.25); v=np.array([f(p) for p in ps]); z=np.where(np.sign(v[:-1])!=np.sign(v[1:]))[0]
        return (ps[z[0]] if len(z) else None),H
    prev=None
    for k in np.linspace(0,1,10):
        th=r['dir']*k*np.deg2rad(a['deg']); ph,H=phi_of(th)
        if ph is None: print('  th',k,'no solution'); continue
        Qw=rotV(Q,ph)[0]; P=H+np.outer(np.linspace(0.03,0.97,150),Qw-H)
        nb=int(inC(P).sum()); nm=int(inM(rotV(P,-ph)).sum()); sv=[b['id'] for b in SRV if b is not a and inbox(b,P,1.0).any()]
        idx=ts.query_ball_point(P,1.25+1.5); shh=sorted({own[j] for l in idx for j in l})
        # transmission ratio
        print(f"  servo {np.rad2deg(th):6.1f} deg -> jaw {ph:5.1f} | rod pts in cranium bone {nb}/150 mandible {nm} servo {sv} sheath {shh}")
