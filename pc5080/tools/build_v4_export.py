# exec'd from build_v4_mech.py: colours, AO, skin-model fields, checks, JSON/bin export
from matplotlib.path import Path as MPath
X=BASE[:SK]
col=np.tile(np.array([0.86,0.66,0.55]),(SK,1))
def mix(m,c):
    global col
    col=col*(1-m[:,None])+np.array(c)[None]*m[:,None]
def gauss(p,r): return np.exp(-np.sum((X-p)**2,1)/(2*r*r))
nbl=[[] for _ in range(SK)]
for a,b in skin.edges_unique: nbl[a].append(b); nbl[b].append(a)
def gsmooth(m,it=3):
    for _ in range(it): m=np.array([0.5*m[i]+0.5*np.mean(m[nbl[i]]) if nbl[i] else m[i] for i in range(SK)])
    return m
for P_ in PL:
    if P_['k'].startswith('malar'): mix(0.22*gauss(BASE[P_['seeds'][0]],16),[0.85,0.52,0.47])
mix(0.16*gauss(LM[30]+np.array([0,-4,0]),9),[0.85,0.5,0.45])
ear=(np.abs(X[:,0])>64)&(X[:,1]>-12)&(X[:,1]<48)&(X[:,2]>-30)&(X[:,2]<40); mix(0.18*ear,[0.84,0.5,0.45])
# subtle blotch / vein variation (low frequency), beard shadow
rng_=np.random.default_rng(7); cen=rng_.uniform(X.min(0),X.max(0),(60,3)); amp=rng_.normal(0,0.035,(60,3))
for c_,a_ in zip(cen,amp): col+= a_[None]*np.exp(-np.sum((X-c_)**2,1)/(2*14**2))[:,None]
beard=sstep(-20,-45,X[:,1])*(X[:,2]>20)*(1-sstep(-95,-110,X[:,1]))*sstep(10,30,X[:,2])
mix(0.10*gsmooth(beard.astype(float)),[0.55,0.47,0.45])
for e in ((36,37,38,39,40,41),(42,43,44,45,46,47)):
    c_=LM[list(e)].mean(0); mix(0.07*gauss(c_,9)*(X[:,2]>50),[0.66,0.45,0.43])
poly=LM[48:60,:2]; path=MPath(poly)
inside=path.contains_points(X[:,:2])&(X[:,2]>LM[48,2]-6)
LIPM=gsmooth(inside.astype(float)); mix(0.62*LIPM,[0.70,0.38,0.38])
BROW=np.zeros(SK)
for lo_,hi_ in ((17,22),(22,27)):
    pts_=LM[lo_:hi_]
    d=np.min([np.linalg.norm(X-q,axis=1) for q in np.vstack([pts_[:-1]*(1-t)+pts_[1:]*t for t in np.linspace(0,1,8)])],axis=0)
    br=np.clip(1-(d-2.5)/3.0,0,1)*(X[:,2]>50); BROW=np.maximum(BROW,gsmooth(br))
mix(0.30*np.clip(BROW*1.3,0,1),[0.30,0.22,0.17])
phi=np.abs(np.arctan2(X[:,0],X[:,2]-5))
lim=np.interp(phi,[0,0.5,0.85,1.1,1.25,1.4,1.62,2.0,2.5,3.15],[106,103,94,62,24,42,54,32,-18,-46])
HAIR=np.clip((X[:,1]-lim)/5.0,0,1)
mix(0.55*HAIR,[0.22,0.17,0.14])
for i_ in (39,42): mix(0.45*gauss(LM[i_]+np.array([2.5 if i_==42 else -2.5,0,-1.5]),2.2),[0.80,0.45,0.45])   # caruncle pink
col=np.clip(col,0,1)
# ---- ambient occlusion on the face front (nostrils, mouth corners, eyes, ears) ----
from trimesh.ray.ray_triangle import RayMeshIntersector
occl=trimesh.util.concatenate([skin_all,trimesh.creation.icosphere(3,R_EYE).apply_translation(EYE['L']['c_new']),trimesh.creation.icosphere(3,R_EYE).apply_translation(EYE['R']['c_new'])])
RI_=RayMeshIntersector(occl)
aoV=np.where((X[:,2]>30)|ear)[0]
dirsH=np.random.default_rng(3).normal(size=(20,3)); dirsH/=np.linalg.norm(dirsH,axis=1)[:,None]
AO=np.ones(SK)
for s0 in range(0,len(aoV),1500):
    vv=aoV[s0:s0+1500]; n=NRM[vv]
    org=[];dr=[]
    for d in dirsH:
        dd=np.where(((n@d)<0)[:,None],-d[None],d[None]); dd=dd*0.85+n*0.15; dd/=np.linalg.norm(dd,axis=1)[:,None]
        org.append(X[vv]+n*0.25); dr.append(dd)
    org=np.vstack(org); dr=np.vstack(dr)
    hit=RI_.intersects_any(org,dr)
    # only count near hits (<12 mm) -> local occlusion
    loc,ri,_=RI_.intersects_location(org[hit],dr[hit],multiple_hits=False)
    dist=np.full(len(org),np.inf); hi_=np.where(hit)[0]
    if len(ri): dist[hi_[ri]]=np.linalg.norm(loc-org[hi_[ri]],axis=1)
    occ=(dist<14).reshape(len(dirsH),len(vv)).mean(0)
    AO[vv]=1-occ
AO=gsmooth(AO,2)
AOm=np.clip(0.35+0.65*AO,0,1)**1.4
col*=AOm[:,None]
log('AO min %.2f'%AOm.min())
# ---- mouth interior colours (darken with depth behind the lips) ----
MCOL=np.ones((NB,3))
zl=LM[62,2]
for lo,hi,c0,k in ((11248,13294,[0.42,0.16,0.15],0.85),(14062,17039,[0.62,0.30,0.30],0.8),(17039,21451,[0.93,0.90,0.83],0.7)):
    dep=zl-BASE[lo:hi,2]; m=1-k*sstep(3,28,dep)
    MCOL[lo:hi]=np.array(c0)[None]*m[:,None]
# tongue smaller look: darken top of tongue further back
# ======================= v4 mechanism checks (build side; the page re-checks the live pose) =======================
def x_of(c,s):   # cable pull (mm) when its own branch is at s
    return float(np.interp(s,SGRID,c['xs']))
COUP=[]
for A_ in ACTP:
    P_=PL[plateIdx[A_['plate']]]
    for cb in A_['cables']:
        own=[c for c in CABLES if c['act']==A_['id'] and c['sign']==cb['sign'] and c.get('ok') and c['kind']=='plate']
        if not own: continue
        co=own[0]
        for c2 in CABLES:
            if c2 is co or c2['kind']!='plate' or c2['plate']!=P_['k'] or not c2.get('ok'): continue
            worst=0.0
            for k_,s in enumerate(SGRID):
                R,t=cb['poses'][k_]; A2=c2['A']@R.T+t
                dl=np.linalg.norm(A2-c2['E'])-np.linalg.norm(c2['A']-c2['E'])
                pay=x_of(co,s) if c2['act']==co['act'] else 0.0
                worst=max(worst,dl-pay)
            COUP.append(dict(mover=co['act']+('+' if co['sign']>0 else '-'),other=c2['act']+('+' if c2['sign']>0 else '-'),same_servo=c2['act']==co['act'],tighten=float(worst)))
log('coupling (other cable tightens, mm):',[(c_['mover'],c_['other'],round(c_['tighten'],2)) for c_ in COUP if c_['tighten']>0.2])
STROKE=[]
for c in CABLES:
    if not c.get('ok') or c['kind'] not in ('plate','lid','gaze'): continue
    need=float(c['need']); can=float(c.get('can',0))
    STROKE.append(dict(c=c['act']+('+' if c['sign']>0 else '-'),need=need,can=can,ok=bool(need<=0.9*can),cos=float(c.get('cosa',1.0)),mono=bool(c.get('mono',True))))
log('stroke short:',[s_['c'] for s_ in STROKE if not s_['ok']])
# sheath-sheath (rest pose; mandible-frame parts also at the max opening)
def sheath_pts(phi):
    out=[]
    for i,c in enumerate(CABLES):
        if not c.get('ok'): continue
        out.append((i,resample(c['path'],0.5)))
        if c['frame']=='mand': out.append((i,rotx(resample(c['path2'],0.5),p_c,phi*PHI_DIR)))
    return out
SS={}
for phi in (0.0,JAW_MAX):
    sp_=sheath_pts(phi); allp=np.vstack([q for _,q in sp_]); own=np.concatenate([[i]*len(q) for i,q in sp_])
    pr=cKDTree(allp).query_pairs(2.5,output_type='ndarray'); pr=pr[own[pr[:,0]]!=own[pr[:,1]]] if len(pr) else pr
    d_=np.linalg.norm(allp[pr[:,0]]-allp[pr[:,1]],axis=1) if len(pr) else np.zeros(0)
    pairs=set(tuple(sorted((int(own[a]),int(own[b])))) for a,b in pr) if len(pr) else set()
    nm=lambda i: CABLES[i]['act']+('+' if CABLES[i]['sign']>0 else '-')
    SS['%d'%phi]=dict(pairs_lt25=len(pairs),min=float(d_.min()) if len(d_) else None,pairs=[[nm(a),nm(b)] for a,b in sorted(pairs)][:30])
log('sheath-sheath <2.5 mm',{k:(v['pairs_lt25'],v['min']) for k,v in SS.items()})
# drum / horn sweep vs sheaths (drum disc r+1.5, +-2.5 mm thick; jaw horn arc) - other cables, and own cable beyond its lead
HS=[]
for A_ in ACT:
    S_=A_.get('srv')
    if not S_: continue
    ez=S_['R'][:,2]; sh=S_['shaft']; rr=(A_['horn']+1.5) if A_['kind']!='jaw' else A_['horn']+2.5
    for i,c in enumerate(CABLES):
        if not c.get('ok'): continue
        Q=resample(c['path'],0.5)
        if c['act']==A_['id']: Q=Q[3:]
        d=Q-sh; ax_=d@ez; rad=np.linalg.norm(d-np.outer(ax_,ez),axis=1)
        hit=(np.abs(ax_)<2.5+1.25)&(rad<rr+1.25)
        if hit.any(): HS.append(A_['id']+'→'+c['act']+('+' if c['sign']>0 else '-'))
log('drum/horn vs sheath',HS)
# ======================= export =======================
blob=bytearray(); meta={}
def put(name,arr,dt):
    global blob
    a=np.ascontiguousarray(arr,dtype=dt); off=len(blob); blob+=a.tobytes()
    while len(blob)%4: blob+=b'\0'
    meta[name]=dict(off=off,n=int(a.size),dt=np.dtype(dt).name)
pairs={};rv=[];ruv=[];ridx=[];groups=[]
order=['M_Face','M_BackHead','M_GumsTongue','M_Teeth','M_ScleraLeft','M_IrisLeft','M_ScleraRight','M_IrisRight','M_EyeLashes','M_LacrimalFluid']
for mname in order:
    st0=len(ridx)
    for f,ft,m in zip(F,FT,MAT):
        if m!=mname: continue
        q=[]
        for v,t in zip(f,ft):
            key=(v,t)
            if key not in pairs: pairs[key]=len(rv); rv.append(v); ruv.append(VT[t] if t>=0 else [0,0])
            q.append(pairs[key])
        for i in range(1,len(q)-1): ridx+=[q[0],q[i],q[i+1]]
    groups.append(dict(m=mname,start=st0,count=len(ridx)-st0))
put('base',BASE.astype(np.float32),np.float32); put('vmap',np.array(rv),np.uint32); put('uv',np.array(ruv),np.float32); put('index',np.array(ridx),np.uint32)
put('wJaw',wJ,np.float32); put('nrm0',NRM,np.float32); put('tint',col,np.float32); put('hair',HAIR,np.float32); put('brow',BROW,np.float32); put('mcol',MCOL,np.float32)
put('skinF',FDS.astype(np.float32),np.float32)                       # (NG,4,SK) plate-driven elastic response fields
# followers (non-skin vertices of the face mesh): 4 nearest skin vertices (inverse distance); deep mouth parts blend to the jaw
fol=np.r_[np.arange(SK,14062),np.arange(RNG['lacL'][0],RNG['occR'][1])]
dd_,ii_=cKDTree(BASE[:SK]).query(BASE[fol],k=4); ww_=1/np.maximum(dd_,0.3); ww_/=ww_.sum(1)[:,None]
deep=np.clip((dd_[:,0]-4.0)/10.0,0,1)*(fol<13294)
put('folV',fol,np.uint32); put('folI',ii_,np.uint32); put('folW',ww_,np.float32); put('folDeep',deep,np.float32)
# scan target shapes (ghost + live landmark error), sparse
tg=[]
for i,k in enumerate(KEYS):
    d=BS[k][:SK]; m=np.linalg.norm(d,axis=1); idx=np.where(m>0.02)[0]; put('t%d_i'%i,idx,np.uint32); put('t%d_d'%i,d[idx],np.float32); tg.append(k)
pls=[]
for i,P_ in enumerate(PL):
    put('p%d_v'%i,P_['vs'],np.uint32); put('p%d_ro'%i,P_['RO'],np.float32); put('p%d_ri'%i,P_['RI'],np.float32); put('p%d_f'%i,P_['faces'],np.uint32)
    pin=PINS.get(P_['k'],{})
    if pin.get('kind')=='rail': put('p%d_slots'%i,np.array(pin['slots']).reshape(-1,3),np.float32)
    nn_=NRM[P_['vs']].mean(0); nn_/=np.linalg.norm(nn_)
    pls.append(dict(nrm=nn_.tolist(),k=P_['k'],n=P_['n'],reg=P_['reg'],c=P_['c'],side=P_['side'],frame=P_['frame'],lid=P_['lid'],typ=P_['typ'],ncore=int(P_['ncore']),
        rail=dict(kind=pin.get('kind'),pins=pin.get('pins'),tips=np.asarray(pin['tips']).tolist() if 'tips' in pin else None,nslot=len(pin.get('slots',[])),
                  slotn=len(pin['slots'][0]) if pin.get('slots') else 0,lift=pin.get('lift'),inbone=pin.get('inbone'),bracket=pin.get('bracket'))))
for k,(V,Fc) in PARTM.items(): put('part_%s_v'%k,V,np.float32); put('part_%s_f'%k,Fc,np.uint32)
def crop_pack(S):
    I=np.argwhere(S); lo=I.min(0); hi=I.max(0)+1; sub=S[lo[0]:hi[0],lo[1]:hi[1],lo[2]:hi[2]]
    return dict(o=(GS.o+lo*GS.h).tolist(),h=GS.h,shape=list(sub.shape)),np.packbits(sub.ravel())
occC_meta,occC=crop_pack(CRAN); occM_meta,occM=crop_pack(MAND)
put('occC',occC,np.uint8); put('occM',occM,np.uint8)
put('sdfC',Z['sdfc'],np.int8); put('sdfM',Z['sdfm'],np.int8)
put('oralM',np.packbits(ORAL.ravel()),np.uint8)
cab=[]
for ci,c in enumerate(CABLES):
    o=dict({k:(v.tolist() if hasattr(v,'tolist') else v) for k,v in c.items() if k not in ('path','path2','req','poses','Ecands','Ap','xs')})
    if c.get('ok'):
        put('c%d_p'%ci,c['path'],np.float32)
        if c['frame']=='mand': put('c%d_q'%ci,c['path2'],np.float32)
    if 'poses' in c: o['xs']=list(map(float,c['xs'])); o['Ap']=np.asarray(c['Ap']).tolist()
    o['req']=c['req'].tolist() if 'req' in c else None
    cab.append(o)
acts=[]
for A_ in ACT:
    o=dict(id=A_['id'],n=A_['n'],plate=A_['plate'],horn=A_['horn'],deg=A_['deg'],hint=A_['hint'],kind=A_['kind'],pi=A_['pi'],drum=bool(A_.get('drum')),
        cables=[ci for ci,c in enumerate(CABLES) if c['act']==A_['id']],
        br=[dict(sign=cb['sign'],keys=cb['keys'],poses=[np.r_[R.ravel(),t].tolist() for R,t in cb['poses']],fit=cb['fit_res'],trans=cb['trans_res'],rot=cb['rot'],
                 p2=cb.get('p2'),p2rot=cb.get('p2rot'),scan=cb['scan_mean'],hinge_ax=np.asarray(cb['hinge_ax']).tolist() if 'hinge_ax' in cb else None,theta=cb.get('theta')) for cb in A_['cables']] if A_['plate'] else [])
    S_=A_.get('srv')
    if S_: o['srv']={k:(v.tolist() if hasattr(v,'tolist') else v) for k,v in S_.items()}
    acts.append(o)
jr={k:{kk:(vv.tolist() if hasattr(vv,'tolist') else vv) for kk,vv in v.items()} for k,v in JAWROD.items()}
fg={k:{kk:(vv.tolist() if hasattr(vv,'tolist') else vv) for kk,vv in v.items()} for k,v in FG.items() if v}
MEAS=dict(preset=PRESET_RES,rand=RSUM,presetChk=PRESET_CHK,expr=EXPR4,coupling=COUP,stroke=STROKE,sheath=SS,hornSheath=HS,jaw=JAWD,skin=SKINFO,
  p2=[dict(b=A_['id']+('+' if cb['sign']>0 else '-'),p2=cb.get('p2'),p2rot=cb.get('p2rot'),fit=cb['fit_res'],trans=cb['trans_res'],rot=cb['rot']) for A_ in ACTP for cb in A_['cables']],
  bend=[dict(c=c['act']+('+' if c['sign']>0 else '-'),r=float(c['bend'])) for c in CABLES if c.get('ok')],nearPairs=len(near_pairs),
  routeFail=[c['act']+('+' if c['sign']>0 else '-') for c in CABLES if not c.get('ok')])
J=dict(meta=meta,groups=groups,groupsF=GROUPS,targets=tg,plates=pls,acts=acts,cables=cab,jawrod=jr,jawd=JAWD,hinge=fg,parts=PARTINFO,pins=SOL['pins'],pin=SOL['pin'],
  anchors=ANCH4,pre4=PRE4,meas=MEAS,thmax=THMAX,
  jaw=dict(p_ict=p_ict.tolist(),ang_ict=ang_ict,p_c=p_c.tolist(),ang_c=ang_c,jaw_max=JAW_MAX,condL=J2['jaw']['condL'],condR=J2['jaw']['condR']),
  eyes={s:dict(c=EYE[s]['c_new'].tolist(),R=R_EYE,ax=EYE[s]['ax'].tolist()) for s in 'LR'},
  occC=occC_meta,occM=occM_meta,oralG=dict(o=RG.o.tolist(),h=RH,shape=list(RG.shape)),sdfC=SOL['sdfc'],sdfM=SOL['sdfm'],LID_Y=SOL['LID_Y'],Z_FACE=SOL['Z_FACE'],NECK_Y=NECK_Y,
  ranges={k:list(v) for k,v in RNG.items()},lm68=LM68,plateT=PLATE_T,gap=GAP,skinMin=SKIN_MIN,bendMin=BEND_MIN,chR=CH_R,sep=SEP,jawclr=SOL.get('jawclr'),
  drop=SOL['drop'],made=time.strftime('%Y-%m-%d %H:%M'),
  inputs=['ICT-FaceKit generic_neutral_mesh + %d expressions'%len(KEYS),'BodyParts3D partof 4.0 (22 bones, fit_skull.py)','v4_solid.py voxel print solid (%s)'%SOL['made']])
open(ASSETS+'/face_v4.bin','wb').write(bytes(blob))
def _dflt(o):
    if hasattr(o,'tolist'): return o.tolist()
    if isinstance(o,np.floating): return float(o)
    if isinstance(o,np.integer): return int(o)
    if isinstance(o,np.bool_): return bool(o)
    return str(o)
open(ASSETS+'/face_v4.json','w',encoding='utf-8').write(json.dumps(J,ensure_ascii=False,default=_dflt))
log('wrote %.2f MB'%(len(blob)/1e6))
