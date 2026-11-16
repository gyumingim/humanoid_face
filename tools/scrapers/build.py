import json,re,glob,os,time,urllib.request,html,sys
sys.path.insert(0,'.')
from motors_data import ALT
OUT='/home/karma/Documents/humanoid_face/leg_motors'
E=0.85; HEAT=40; GS=(6,9,15); V=24; DRV=60; CONT=0.35
DRIVER_W=80000; ENC_W=15000; PARTS_W=40000
SCN=[('①','키 80cm · 8kg',0.8,8),('②','키 120cm · 25kg',1.2,25),('③','키 160cm · 50kg',1.6,50)]
REQ=[2*m*9.81*0.25*h*0.26 for _,_,h,m in SCN]

def page(g): return json.load(open(f'pages/{g}.json'))
def stock(d):
    s=d['stock']
    if '품절' in s or d['avail']!='InStock': return '품절'
    if '예약' in s: return '예약판매(해외발주)'
    m=re.search(r'최대 (\d+)개',s)
    if '수량 제한 없이' in s: return '재고 넉넉'
    return f'재고 {m.group(1)}개' if m else s[:20]

rows=[]
# Leopard
for f in sorted(glob.glob('pages/*.json')):
    d=json.load(open(f))
    if not d['title'].startswith('Leopard') and 'Leopard L' not in d['title']: continue
    m=re.search(r'(L(?:C|BP)\d+[-/][\w.\-/]*?)\s+[\d,]+KV',d['title'])
    if not m: continue
    mod=m.group(1); kv=int(d['props']['KV'].replace(',','').replace('KV',''))
    cs=d['props'].get('캔 규격','').replace('mm','').split(' x ')
    t=re.sub(r'\s+',' ',d['detail']); P=d['props'].get('출력'); P=int(P[:-1]) if P else None
    inr='LBP' in mod
    imax=None; src=''; w=None; R=None
    mm=re.search(re.escape(mod)+r' \| ([\d.]+) \| ([\d./V]+) \| (\d+)',t)
    if mm: imax=float(mm.group(3)); src='page'
    ww=re.search(r'Weight\s*[：:]\s*\|?\s*([\d.]+)',t); w=float(ww.group(1)) if ww else None
    rr=re.search(re.escape(mod)+r' \|.*?\| (0\.0\d+) \|',t); R=float(rr.group(1))*1000 if rr else None
    if imax is None and P:
        smax=max(int(x) for x in re.findall(r'(\d+)S',d['props'].get('입력 전압','6S'))) if re.findall(r'(\d+)S',d['props'].get('입력 전압','')) else 6
        imax=round(P/(smax*3.7)); src='est'
    rows.append(dict(goodsno=d['goodsno'],name='Leopard '+mod+f' {kv}KV',brand='Leopard',type='인러너(4극, 보트용)' if inr else '아웃러너',
        dia=float(cs[0]) if cs[0] else None,len=float(cs[1]) if len(cs)>1 else None,kv=kv,imax=imax,imax_src=src,weight=w,R=R,
        poles='4극' if inr else '',volt=d['props'].get('입력 전압',''),power=P,price=d['price'],stock=stock(d),
        url=f'https://www.rcbank.co.kr/shop/goods/goods_view.php?goodsno={d["goodsno"]}',img_url=d['img'],leopard=True,sensor='없음(센서리스, 상품 설명에 홀센서 언급 없음)'))
for a in ALT:
    g,n,b,ty,dia,ln,kv,im,src,w,R,pol,vol,P=a; d=page(g)
    rows.append(dict(goodsno=str(g),name=n,brand=b,type=ty,dia=dia,len=ln,kv=kv,imax=im,imax_src=src,weight=w,R=R,poles=pol,volt=vol,power=P,
        price=d['price'],stock=stock(d),url=f'https://www.rcbank.co.kr/shop/goods/goods_view.php?goodsno={g}',img_url=d['img'],leopard=False,sensor='없음(센서리스)'))

for r in rows:
    kv,im=r['kv'],r['imax']
    r['kt']=round(8.27/kv,4) if kv else None
    if kv and im:
        ic=CONT*im; ip=min(im,DRV)
        r['cont_by']='35%'
        if r['R'] and r['R']<1000:
            ih=(HEAT/(1.5*r['R']/1000))**0.5
            if ih<ic: ic=ih; r['cont_by']='발열40W'
        r['icont']=round(ic,1); r['ipeak']=ip
        r['tm_cont']=round(r['kt']*ic,2); r['tm_peak']=round(r['kt']*ip,2)
        for G in GS:
            r[f'jc{G}']=round(r['tm_cont']*G*E,1); r[f'jp{G}']=round(r['tm_peak']*G*E,1); r[f'rpm{G}']=round(kv*V/G)
            r[f'sc{G}']=''.join('O' if r[f'jc{G}']>=q else ('△' if r[f'jp{G}']>=q else 'X') for q in REQ)
        r['won_per_Nm9']=round(r['price']/r['jc9']) if r['jc9'] else None
        r['heat_w']=round(1.5*ic*ic*r['R']/1000,1) if r['R'] else None
    r['joint_cost']=r['price']+DRIVER_W+ENC_W+PARTS_W

# 이미지 받기
os.makedirs(OUT+'/img',exist_ok=True)
for r in rows:
    ext=os.path.splitext(r['img_url'])[1] or '.jpg'
    fn=f'img/{r["goodsno"]}{ext}'; r['img']=fn
    if not os.path.exists(OUT+'/'+fn):
        try:
            b=urllib.request.urlopen(urllib.request.Request(r['img_url'],headers={'User-Agent':'Mozilla/5.0'}),timeout=30).read()
            open(OUT+'/'+fn,'wb').write(b); time.sleep(1.1)
        except Exception as e: print('img fail',r['goodsno'],e,file=sys.stderr); r['img']=''
json.dump(dict(req=dict(zip([s[0] for s in SCN],[round(x,1) for x in REQ])),assumptions=dict(eff=E,V=V,driver_peak_A=DRV,cont_ratio=CONT),motors=rows),
          open(OUT+'/motors.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
keys=['goodsno','name','brand','type','dia','len','kv','imax','imax_src','weight','R','poles','volt','power','price','stock','sensor','kt','icont','tm_cont','tm_peak']+[f'{p}{G}' for G in GS for p in ('jc','jp','rpm','sc')]+['cont_by']+['won_per_Nm9','heat_w','joint_cost','url','img_url']
with open(OUT+'/motors.tsv','w',encoding='utf-8') as f:
    f.write('\t'.join(keys)+'\n')
    for r in rows: f.write('\t'.join('' if r.get(k) is None else str(r.get(k)) for k in keys)+'\n')
print('req',[round(x,1) for x in REQ])
for r in sorted([r for r in rows if r.get('won_per_Nm9')],key=lambda r:r['won_per_Nm9']):
    print(r['goodsno'],r['name'][:34].ljust(34),r['price'],r['stock'][:8],'kt',r['kt'],'Tm',r['tm_cont'],r['tm_peak'],'G9',r['jc9'],r['jp9'],r['sc9'],'G15',r['jc15'],r['jp15'],r['sc15'],'w/Nm',r['won_per_Nm9'],'heat',r['heat_w'])
