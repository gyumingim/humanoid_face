import json,re,sys
from collections import Counter
d=json.load(open(sys.argv[1],encoding='utf-8'))
for k in ['hit','skinOut','strain','bow','lin','dims','mass']: print(k,':',json.dumps(d.get(k),ensure_ascii=False)[:1000])
if d.get('audit'):
  print('AUDIT',d['audit']['tot'],'/',d['audit']['n'])
  c=Counter()
  for n,it in d['audit']['iss']:
    for x in it: c[re.sub(r' -?\d+\.\d.*$','',x)]+=1
  for k,v in c.most_common(30): print(' ',v,k[:110])
if d.get('rand'): print('RAND',json.dumps(d['rand'],ensure_ascii=False)[:1500])
