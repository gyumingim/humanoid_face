"""python3 -I fetch_view.py goodsno... -> pages/<g>.html + pages/<g>.txt (cleaned), skip if cached"""
import sys,os,re,time,html,json,urllib.request
os.makedirs('pages',exist_ok=True)
def clean(s):
    s=re.sub(r'(?is)<script.*?</script>|<style.*?</style>','',s)
    s=re.sub(r'(?i)<img[^>]*src="([^"]*)"[^>]*>',r' [IMG \1] ',s)
    s=re.sub(r'(?i)</t[dh]>',' | ',s); s=re.sub(r'(?i)</tr>|<br[^>]*>|</p>|</div>','\n',s)
    s=re.sub(r'<[^>]+>','',s); s=html.unescape(s).replace('\xa0',' ')
    s=re.sub(r'[ \t\r]+',' ',s); s=re.sub(r'\n\s*\n+','\n',s)
    return s.strip()
for g in sys.argv[1:]:
    p=f'pages/{g}.html'
    if not os.path.exists(p):
        req=urllib.request.Request(f'https://www.rcbank.co.kr/shop/goods/goods_view.php?goodsno={g}',headers={'User-Agent':'Mozilla/5.0'})
        b=urllib.request.urlopen(req,timeout=40).read().decode('euc-kr','ignore')
        open(p,'w',encoding='utf-8').write(b); time.sleep(1.2)
    t=open(p,encoding='utf-8').read()
    out={'goodsno':g}
    m=re.search(r'<title>알씨뱅크 (.*?)</title>',t); out['title']=html.unescape(m.group(1)) if m else ''
    m=re.search(r'og:image" content="([^"]+)',t); out['img']=m.group(1) if m else ''
    m=re.search(r'"additionalProperty":(\[.*?\])',t)
    out['props']={d['name']:d['value'] for d in json.loads(m.group(1))} if m else {}
    m=re.search(r'"price":"(\d+)"',t); out['price']=int(m.group(1)) if m else None
    m=re.search(r'"availability":"https://schema.org/(\w+)"',t); out['avail']=m.group(1) if m else ''
    m=re.search(r'<div class="rcb-stk[^"]*"[^>]*>(.*?)</div></div>',t,re.S); out['stock']=clean(m.group(1)).replace('\n',' ')[:150] if m else ''
    i=t.find('<div id=contents'); j=t.find('function pops',i)
    out['detail']=clean(t[i:j])[:6000] if i>0 else ''
    open(f'pages/{g}.json','w',encoding='utf-8').write(json.dumps(out,ensure_ascii=False,indent=1))
    print(g,out['price'],out['avail'],out['stock'][:60],out['title'][:70],file=sys.stderr)
