import json,sys
sys.stdout.reconfigure(encoding='utf-8')
d=json.load(open(sys.argv[1],encoding='utf-8'))
for k in sys.argv[2:]:
    print('==',k); print(json.dumps(d.get(k),ensure_ascii=False,indent=1)[:9000])
