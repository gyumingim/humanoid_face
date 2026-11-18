import re,sys,json,html
s=open('dom_%s.html'%sys.argv[1],encoding='utf-8').read()
ms=[x for x in re.finditer(r'RVBEGIN({.*?)RVEND',s,re.S)]
m=ms[-1] if ms else None
if not m:
    print('NO RESULT',len(s)); sys.exit()
d=json.loads(html.unescape(m.group(1)))
json.dump(d,open('res_%s.json'%sys.argv[1],'w',encoding='utf-8'),ensure_ascii=False,indent=1)
print('ok ms',d.get('ms'))
