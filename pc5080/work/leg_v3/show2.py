import json,sys,os,re
S=os.path.dirname(os.path.abspath(__file__))
d=json.load(open(os.path.join(S,'res_'+sys.argv[1]+'.json'),encoding='utf-8'))
toe=re.compile(r'(엄지|둘째|셋째|넷째|새끼)')
def filt(v):
    if isinstance(v,dict): return {k:filt(x) for k,x in v.items() if not toe.match(k)}
    return v
for k,v in d.items():
    if k in('outP',): continue
    print(k,':',json.dumps(filt(v),ensure_ascii=False)[:int(sys.argv[2]) if len(sys.argv)>2 else 700])
