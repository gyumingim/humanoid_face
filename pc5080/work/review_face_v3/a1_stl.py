# independent STL validity: watertight, bodies, wall thickness by inward ray, thin fraction
import sys,numpy as np,trimesh,json
sys.stdout.reconfigure(encoding='utf-8')
R='C:/Users/a3162/Desktop/humanoid_face/build/print_v3/'
rng=np.random.default_rng(0)
out={}
for k in ['lid','face','base','mandible']:
    m=trimesh.load(R+k+'.stl',process=True)
    comps=m.split(only_watertight=False)
    vols=sorted([abs(c.volume)/1000 for c in comps],reverse=True)
    e=m.edges_sorted; u,cnt=np.unique(e,axis=0,return_counts=True)
    r={'tris':len(m.faces),'watertight':bool(m.is_watertight),'winding':bool(m.is_winding_consistent),'bodies':len(comps),'vols_cm3':[round(v,2) for v in vols[:5]],
       'vol_cm3':round(m.volume/1000,1),'bbox':m.bounds.round(1).tolist(),'nonmanifold_edges':int((cnt!=2).sum()),'euler':int(m.euler_number)}
    # wall thickness: sample surface pts, ray inward along -normal, distance to exit
    N=20000
    pts,fi=trimesh.sample.sample_surface(m,N,seed=1)
    nrm=m.face_normals[fi]
    o=pts-nrm*1e-3
    try:
        from trimesh.ray.ray_pyembree import RayMeshIntersector as RI
        ri=RI(m)
    except Exception:
        ri=m.ray
    loc,ridx,tidx=ri.intersects_location(o,-nrm,multiple_hits=False)
    th=np.full(N,np.nan); th[ridx]=np.linalg.norm(loc-o[ridx],axis=1)
    ok=~np.isnan(th)
    r['thick_pct']={p:round(float(np.percentile(th[ok],p)),2) for p in (0.5,1,5,25,50)}
    r['frac_lt_0.8']=round(float((th[ok]<0.8).mean()),4); r['frac_lt_1.2']=round(float((th[ok]<1.2).mean()),4); r['frac_lt_2.4']=round(float((th[ok]<2.4).mean()),4)
    r['nohit']=int((~ok).sum())
    # where are the thin (<1.2) spots
    thin=ok&(th<1.2)
    if thin.any():
        p=pts[thin]; r['thin_centroid']=p.mean(0).round(1).tolist(); r['thin_bbox']=[p.min(0).round(0).tolist(),p.max(0).round(0).tolist()]
    np.savez(R.replace('build/print_v3/','')[:0]+sys.argv[1]+'/thick_'+k+'.npz',pts=pts,th=th,nrm=nrm)
    out[k]=r; print(k,json.dumps(r),flush=True)
json.dump(out,open(sys.argv[1]+'/a1_stl.json','w'))
