import json,sys,re
from collections import Counter
d=json.load(open(sys.argv[1],encoding='utf-8'))
print('parts',d.get('parts'),'unreg',str(d.get('unreg'))[:120])
print('hit',d['hit'][:12]);print('skinOut',d['skinOut'][:12]);print('strain',d['strain'][:2],'gap',d.get('worstGap'))
for k in ['audit','corner','rand']:
  v=d.get(k)
  if not v: continue
  if k=='audit':
    print('AUDIT',v['tot'],'/',v['n']);c=Counter()
    for n,it in v['iss']:
      for x in it: c[re.sub(r' -?\d+\.\d.*$','',x)]+=1
    for a,b in c.most_common(12): print('  ',b,a[:120])
  elif k=='corner': print('CORNER',v['n'],v['any'],v['hit'],v['skin'],v['strain'],json.dumps(v['pairs'],ensure_ascii=False)[:600])
  else: print('RAND',v['N'],v['any'],v['hit'],v['skin'],v['strain'],round(v['smin'],2),v['ex'][:4])
for k in sys.argv[2:]: print(k,json.dumps(d.get(k),ensure_ascii=False)[:1500])
