import sys; sys.path.insert(0,sys.argv[1]); from ld import *
M=json.load(open(ROOT+'build/meas_v3.json',encoding='utf-8'))
def dec(s): return np.frombuffer(base64.b64decode(s),dtype=np.float32).reshape(-1,3).astype(float)
Rg=J['ranges']
# --- eyes
for s in 'LR':
    r=Rg['sclera'+s]; v=base[r[0]:r[1]]; d=np.linalg.norm(v-eyeC[s],axis=1)
    # own sphere fit
    Aa=np.c_[2*v,np.ones(len(v))]; b=(v**2).sum(1); x=np.linalg.lstsq(Aa,b,rcond=None)[0]; c=x[:3]; R=np.sqrt(x[3]+c@c)
    ri=Rg['iris'+s]; iv=base[ri[0]:ri[1]]; ax=np.array(J['eyes'][s]['ax']); rad=np.linalg.norm(np.cross(iv-eyeC[s],ax),axis=1)
    print('eye',s,'sclera r med/max',round(np.median(d),2),round(d.max(),2),'fit R',round(R,2),'fit c-c',np.round(c-eyeC[s],2),'iris mesh max radius',round(rad.max(),2))
print('IPD',2*eyeC['L'][0])
# skin vertices inside eyeball in neutral
for s in 'LR':
    d=np.linalg.norm(base[:SK]-eyeC[s],axis=1); print(' skin verts inside R:',(d<RE-0.05).sum(),'min',d.min().round(2))
# --- fields
F={}
for i,f in enumerate(J['fields']):
    F.setdefault(f['tag'],[]).append((f['key'],A('f%d_i'%i).astype(int),A('f%d_d'%i).reshape(-1,3).astype(float)))
print('field tags',{k:[x[0] for x in v] for k,v in F.items()})
def E(P):
    lg=np.mean([P[LM[a],1]-P[LM[b],1] for a,b in [(61,67),(62,66),(63,65)]])
    cL=P[LM[54]]-base[LM[54]]; cR=P[LM[48]]-base[LM[48]]
    lid=np.mean([np.linalg.norm(P[LM[a]]-P[LM[b]]) for a,b in [(37,41),(38,40),(43,47),(44,46)]])
    return dict(lipGap=round(lg,2),up=round((cL[1]+cR[1])/2,2),back=round(-(cL[2]+cR[2])/2,2),lid=round(lid,2), cornerDisp=round((np.linalg.norm(cL)+np.linalg.norm(cR))/2,2))
print('neutral(base)',E(base))
for k,v in M['presets'].items():
    P=dec(v['P']); print(k,E(P),'phi',round(v['phi'],1))
# lip seal: all inner-lip landmark gaps and overlap volume proxy
print('inner lip lm gaps (y upper - y lower):',[round(base[LM[a],1]-base[LM[b],1],2) for a,b in [(61,67),(62,66),(63,65)]], 'outer 51-57',round(base[LM[51],1]-base[LM[57],1],2))
# --- rebuild smile from fields with coefs from meas, then cap at 1.0
def build(cabs,cap=None):
    P=base.copy()
    for i,c in enumerate(cabs):
        k=c['coef']
        if not k: continue
        if cap is not None: k=min(k,cap)
        for key,I,d in F.get(i,[]): P[I]+=k*d
    return P
for pre in ['smile','frown']:
    cabs=M['presets'][pre]['cab']; P=build(cabs); Pm=dec(M['presets'][pre]['P'])
    print(pre,'rebuild vs page max diff (skin)',np.abs(P[:SK]-Pm[:SK]).max().round(3),'coefs',{CAB[i]['act']+('+' if CAB[i]['sign']>0 else '-'):round(c['coef'],2) for i,c in enumerate(cabs) if c['coef']})
    print('   capped coef<=1.0 :',E(build(cabs,1.0)))
    print('   x (pull mm)',{CAB[i]['act']+('+' if CAB[i]['sign']>0 else '-'):round(c['x'],1) for i,c in enumerate(cabs) if c['x']>0})
# jaw: scan max angle
print('jaw',J['jaw']['ang_c'],J['jaw']['jaw_max'],'extrap factor',J['jaw']['jaw_max']/abs(J['jaw']['ang_c']))
# --- plate rigid vs scanned field
print('\n=== plate vs scanned displacement (coef=1), core vertices ===')
print('cable            n  |d|mean  alongU  cos(u,dmean)  normalFrac  resid: page-model(T=u*x tangential)  best-translation  best-rigid(Kabsch)   field-extent(verts>0.5mm)/plate verts')
plate={p['k']:(i,p) for i,p in enumerate(PL)}
def kabsch(X,Y):
    cx,cy=X.mean(0),Y.mean(0); H=(X-cx).T@(Y-cy); U,S,Vt=np.linalg.svd(H); d=np.sign(np.linalg.det(Vt.T@U.T)); D=np.diag([1,1,d]); R=Vt.T@D@U.T; return R,cy-R@cx
tot=[]
for i,c in enumerate(CAB):
    if c['kind'] not in('plate','lid'): continue
    pi,p=plate[c['plate']]; vs=A('p%d_v'%pi).astype(int); nc=p['ncore']; v=vs[:nc]
    D=np.zeros((len(base),3))
    for key,I,d in F.get(i,[]): D[I]+=d
    d=D[v]; X=base[v]; Y=X+d
    if c['kind']=='plate':
        u=np.array(c['u']); n=np.array(p['nrm']); dm=d.mean(0)
        # page model: x = need (coef 1) ; T = u*x, remove normal comp
        x=np.linalg.norm(c['req'])/max(c['cosa'],1e-6); T=u*x; T=T-n*(T@n)
        r_page=np.linalg.norm(d-T,axis=1).mean()
        cosu=dm@u/np.linalg.norm(dm); nf=abs(dm@n)/np.linalg.norm(dm)
    else:
        r_page=np.nan; cosu=np.nan; nf=np.nan; u=np.zeros(3)
    r_tr=np.linalg.norm(d-d.mean(0),axis=1).mean()
    R,t=kabsch(X,Y); r_rg=np.linalg.norm((X@R.T+t)-Y,axis=1).mean()
    ang=np.degrees(np.arccos(np.clip((np.trace(R)-1)/2,-1,1)))
    ext=(np.linalg.norm(D[:SK],axis=1)>0.5).sum()
    tot.append((c['act'],c['sign'],np.linalg.norm(d,axis=1).mean(),r_page,r_tr,r_rg))
    print(f"{c['act']:10s}{c['sign']:+d} n{nc:4d} |d| {np.linalg.norm(d,axis=1).mean():5.2f} max {np.linalg.norm(d,axis=1).max():5.2f} cos {cosu:5.2f} nrmFrac {nf:4.2f} | page {r_page:5.2f}  transl {r_tr:5.2f}  rigid {r_rg:5.2f} (rot {ang:4.1f} deg) | field verts {ext} / plate {len(vs)} keys {[k for k,_,_ in F.get(i,[])]}")
t=np.array([[x[2],x[3],x[4],x[5]] for x in tot if not np.isnan(x[3])])
print('mean over plate cables: |d|',t[:,0].mean().round(2),'page',t[:,1].mean().round(2),'transl',t[:,2].mean().round(2),'rigid',t[:,3].mean().round(2))
# fraction of moving skin (smile) covered by any plate
Ps=dec(M['presets']['smile']['P']); mv=np.linalg.norm(Ps[:SK]-base[:SK],axis=1)
cov=np.zeros(SK,bool); core=np.zeros(SK,bool)
for pi,p in enumerate(PL):
    vs=A('p%d_v'%pi).astype(int); cov[vs[vs<SK]]=True; core[vs[:p['ncore']][vs[:p['ncore']]<SK]]=True
for th in (1,3,5):
    m=mv>th; print(f'smile: skin verts moving >{th} mm: {m.sum()}, under a plate {100*(m&cov).sum()/m.sum():.0f}%, under rigid core {100*(m&core).sum()/m.sum():.0f}%')
print('smile max skin move',mv.max().round(1))
# smile plates: decode page plate positions and count vs builder
pls=M['presets']['smile']['pl']; print('smile per-plate bad:',{p['k']:p['bad'] for p in pls if p['bad']})
print('neutral per-plate bad:',{p['k']:p['bad'] for p in M['presets']['neutral']['pl'] if p['bad']})
