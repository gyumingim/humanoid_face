import re,html,sys,os,json
D=sys.argv[1]
def tx(s):
    s=re.sub(r'<script.*?</script>|<style.*?</style>','',s,flags=re.S)
    s=re.sub(r'<br\s*/?>|</p>|</tr>|</li>|</div>','\n',s,flags=re.I)
    s=re.sub(r'</td>|</th>',' | ',s,flags=re.I)
    s=re.sub(r'<[^>]+>','',s); s=html.unescape(s)
    return '\n'.join(re.sub(r'\s+',' ',l).strip() for l in s.split('\n') if l.strip())
out={}
for f in sorted(os.listdir(D)):
    if not re.fullmatch(r'\d+\.html',f): continue
    n=f[:-5]; t=open(os.path.join(D,f),encoding='utf-8',errors='ignore').read()
    g=lambda p: (re.search(p,t,re.S) or [None,None])[1]
    name=g(r'og:title" content="([^"]*)"'); desc=g(r'og:description" content="([^"]*)"'); img=g(r'og:image" content="([^"]*)"')
    price=g(r"set_init\('0',\s*'\d+',\s*'(\d+)'")
    i=t.find('평균준비기간',300000); prep=tx(t[i:i+300]).split('\n')[1:3] if i>0 else []
    sold='soldout' in t[300000:420000].lower() or '품절' in tx(t[380000:400000])
    c=open(os.path.join(D,n+'_c.html'),encoding='utf-8',errors='ignore').read() if os.path.exists(os.path.join(D,n+'_c.html')) else ''
    ct=tx(c); imgs=len(re.findall(r'<img',c,re.I))
    out[n]=dict(name=html.unescape(name or ''),price=price,desc=html.unescape(desc or ''),img=img,prep=prep,sold=sold,imgs=imgs,text=ct)
json.dump(out,open('details.json','w'),ensure_ascii=False,indent=1)
for n,v in out.items():
    print(f"## {n} {v['name']} | {v['price']} | prep={v['prep']} sold={v['sold']} imgs={v['imgs']} textlen={len(v['text'])}\n   {v['desc']}")
