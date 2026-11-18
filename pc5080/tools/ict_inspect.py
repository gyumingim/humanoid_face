import sys,numpy as np,glob,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from objio import *
d=sys.argv[1]
V,VT,F,FT,M=load_obj(d+'/generic_neutral_mesh.obj')
print('bbox',V.min(0),V.max(0))
rng={'face':(0,9408),'head':(9409,11247),'socket':(11248,13293),'eyesockL':(13294,13677),'gums':(14062,17038),'teeth':(17039,21450),'eyeL':(21451,23020),'eyeR':(23021,24590),'lashL':(25351,26034)}
for k,(a,b) in rng.items(): print(k,V[a:b+1].min(0).round(2),V[a:b+1].max(0).round(2))
from collections import Counter
print(Counter(len(f) for f in F)); print(Counter(M))
# boundary edges of face+head
import collections
E=collections.Counter()
for f in F:
    if f[0]<=11247:
        for i in range(len(f)):
            a,b=f[i],f[(i+1)%len(f)]; E[(min(a,b),max(a,b))]+=1
bd=[e for e,c in E.items() if c==1]
print('boundary edges',len(bd))
# loops
adj=collections.defaultdict(list)
for a,b in bd: adj[a].append(b); adj[b].append(a)
seen=set();loops=[]
for s in adj:
    if s in seen: continue
    st=[s];comp=[]
    while st:
        x=st.pop()
        if x in seen: continue
        seen.add(x);comp.append(x);st+=adj[x]
    loops.append(comp)
for c in loops: P=V[c];print('loop',len(c),P.mean(0).round(2),P.min(0).round(1),P.max(0).round(1))
for f in sorted(glob.glob(d+'/*.obj')):
    n=os.path.basename(f)[:-4]
    if n=='generic_neutral_mesh':continue
    D=load_v(f)-V; m=np.linalg.norm(D,axis=1); print(n,'max',m.max().round(2),'n>0.05',(m>0.05).sum(),'argmax',m.argmax())
