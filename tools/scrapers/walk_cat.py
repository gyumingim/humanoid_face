import sys,re,time,urllib.request,subprocess,os
os.makedirs('cat',exist_ok=True)
for c in sys.argv[1:]:
    p=1
    while True:
        f=f'cat/{c}_{p}.html'
        if not os.path.exists(f):
            req=urllib.request.Request(f'https://www.rcbank.co.kr/shop/goods/goods_list.php?category={c}&page={p}&page_num=100',headers={'User-Agent':'Mozilla/5.0'})
            open(f,'w',encoding='utf-8').write(urllib.request.urlopen(req,timeout=40).read().decode('euc-kr','ignore')); time.sleep(1.2)
        t=open(f,encoding='utf-8').read()
        out=subprocess.run(['python3','-I','parse_list.py',f],capture_output=True,text=True).stdout
        sys.stdout.write(''.join(c+'\t'+l+'\n' for l in out.splitlines()))
        if f'page={p+1}"' not in t: break
        p+=1
    print(c,p,file=sys.stderr)
