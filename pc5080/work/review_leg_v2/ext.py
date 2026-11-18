import sys,re,html
s=open(sys.argv[1],encoding='utf-8',errors='replace').read()
m=re.search(r'<pre id="RV">(.*?)</pre>',s,re.S)
if not m:
    print('NO RV'); sys.exit()
open(sys.argv[2],'w',encoding='utf-8').write(html.unescape(m.group(1))); print('ok',len(m.group(1)))
