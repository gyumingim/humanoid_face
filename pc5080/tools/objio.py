import numpy as np
def load_obj(path):
    V=[];VT=[];F=[];FT=[];M=[];cur=None
    for l in open(path,encoding='utf-8',errors='replace'):
        if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
        elif l.startswith('vt '): VT.append([float(x) for x in l.split()[1:3]])
        elif l.startswith('usemtl'): cur=l.split()[1]
        elif l.startswith('f '):
            p=[q.split('/') for q in l.split()[1:]]
            F.append([int(q[0])-1 for q in p]); FT.append([int(q[1])-1 if len(q)>1 and q[1] else -1 for q in p]); M.append(cur)
    return np.array(V),np.array(VT) if VT else None,F,FT,M
def load_v(path):
    return np.array([[float(x) for x in l.split()[1:4]] for l in open(path,encoding='utf-8',errors='replace') if l.startswith('v ')])
