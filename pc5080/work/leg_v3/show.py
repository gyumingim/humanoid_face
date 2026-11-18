import json,sys,os
S=os.path.dirname(os.path.abspath(__file__))
d=json.load(open(os.path.join(S,'res_'+sys.argv[1]+'.json'),encoding='utf-8'))
n=int(sys.argv[2]) if len(sys.argv)>2 else 900
for k,v in d.items(): print(k,':',json.dumps(v,ensure_ascii=False)[:n])
