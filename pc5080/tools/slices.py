import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'build_assets.py'),encoding='utf-8').read().split('# ---------------- servo placement ----------------')[0].split('# ---------------- plate shells')[0])
from scipy.spatial import cKDTree
vox=3.0
lo=np.vstack([cran,mand]).min(0)-3; hi=np.vstack([cran,mand]).max(0)+3
tree=cKDTree(cran); treeM=cKDTree(mand)
mouthHull=trimesh.convex.convex_hull(np.vstack([V0[11248:13294],V0[14062:21451]]))
for y in [float(a) for a in sys.argv[1:]]:
    print('=== axial y=%.0f  (rows z front->back, cols x right->left)'%y)
    zs=np.arange(hi[2],lo[2],-vox); xs=np.arange(lo[0],hi[0],vox)
    P=np.array([[x,y,z] for z in zs for x in xs])
    d,_=tree.query(P); dm,_=treeM.query(P); im=mouthHull.contains(P)
    occ=(d<2)
    G=occ.reshape(len(zs),len(xs))
    enc=np.zeros(G.shape,int)
    for ax in (0,1):
        enc+=np.cumsum(G,axis=ax)>0; enc+=np.flip(np.cumsum(np.flip(G,ax),axis=ax)>0,ax)
    rows=[]
    for i,z in enumerate(zs):
        r=''
        for j,x in enumerate(xs):
            k=i*len(xs)+j
            r+= '#' if occ[k] else ('m' if dm[k]<2 else ('t' if im[k] else ('.' if enc[i,j]==4 else ' ')))
        rows.append('%5.0f %s'%(z,r))
    print('\n'.join(rows))
