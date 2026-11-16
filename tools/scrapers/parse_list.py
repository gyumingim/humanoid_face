import re,sys,html
t=open(sys.argv[1],encoding='utf-8').read()
seen=set()
for m in re.finditer(r'<div style="padding:5"><a href="\.\./goods/goods_view\.php\?goodsno=(\d+)&category=(\d*)">(.*?)</a></div>.*?class="pprice"><b>([\d,]+)</b>',t,re.S):
    g,c,name,p=m.groups()
    if g in seen: continue
    seen.add(g)
    name=html.unescape(re.sub(r'<br>',' | ',name)); name=re.sub(r'<[^>]+>','',name)
    print(f"{g}\t{c}\t{p.replace(',','')}\t{name}")
