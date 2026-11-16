import sys,time,urllib.request,urllib.parse,subprocess,os
for kw in sys.argv[1:]:
    f='srch/'+urllib.parse.quote(kw,safe='')+'.html'
    if not os.path.exists(f):
        q=urllib.parse.quote(kw.encode('euc-kr'))
        req=urllib.request.Request('https://www.rcbank.co.kr/shop/goods/goods_search.php?searched=Y&log=1&skey=all&page_num=100&sword='+q,headers={'User-Agent':'Mozilla/5.0'})
        open(f,'w',encoding='utf-8').write(urllib.request.urlopen(req,timeout=40).read().decode('euc-kr','ignore')); time.sleep(1.2)
    out=subprocess.run(['python3','-I','parse_list.py',f],capture_output=True,text=True).stdout.splitlines()
    print(f'=== {kw} ({len(out)})')
    for l in out[:40]: print('  '+l.split('\t',1)[1].split('\t',1)[1][:150] + '\t#'+l.split('\t')[0])
