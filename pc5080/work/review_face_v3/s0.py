import json,sys
sys.stdout.reconfigure(encoding='utf-8')
J=json.load(open('reports/assets/face_v3.json',encoding='utf-8'))
def show(o,d=0,k=''):
    if isinstance(o,dict):
        print(' '*d+k,'{%d}'%len(o))
        if d<6:
            for kk,v in list(o.items())[:30]: show(v,d+2,kk)
    elif isinstance(o,list):
        s=json.dumps(o,ensure_ascii=False)
        print(' '*d+k,'[%d]'%len(o), s[:160] if (not o or not isinstance(o[0],dict)) else '')
        if o and isinstance(o[0],dict) and d<6: show(o[0],d+2,'[0]')
    else: print(' '*d+k,repr(o)[:140])
show({k:v for k,v in J.items() if k!='meta'})
print(list(J['meta'].keys()))
M=json.load(open('build/meas_v3.json',encoding='utf-8'))
print(M.keys()); print(json.dumps(M['ST'],ensure_ascii=False)[:3000]); 
for t in M['table']: print(t)
for k,v in M['presets'].items(): print(k,v['E'],{a:(b if not isinstance(b,list) else len(b)) for a,b in v['DYN'].items()})
