import zipfile, sys, os, csv, numpy as np
d = sys.argv[1]
rows = [l.rstrip('\n').split('\t') for l in open(os.path.join(d,'partof_element_parts.txt'), encoding='utf-8')][1:]
names = {}
for r in rows:
    names.setdefault(r[2], []).append((r[0], r[1]))
skull = [r[2] for r in rows if r[0]=='FMA46565']
z = zipfile.ZipFile(os.path.join(d,'partof.zip'))
out = os.path.join(d,'skull'); os.makedirs(out, exist_ok=True)
for fj in skull:
    b = z.read('partof_BP3D_4.0_obj_99/%s.obj'%fj)
    open(os.path.join(out, fj+'.obj'),'wb').write(b)
    v = np.array([[float(x) for x in l.split()[1:4]] for l in b.decode('utf-8','replace').splitlines() if l.startswith('v ')])
    # the most specific name = shortest-list concept? print all names except skull-level
    nm = [n for f,n in names[fj] if n not in ('skull','neurocranium','viscerocranium','basicranium','bony part of head','head')]
    print(fj, len(v), np.round(v.min(0)).astype(int), np.round(v.max(0)).astype(int), '|', '; '.join(sorted(set(nm), key=len)[:3]))
