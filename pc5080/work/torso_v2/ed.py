import sys,json,os
SCRIPT=open(sys.argv[1],encoding="utf-8").read()
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'src'))
def ed(p,pairs):
    s=open(p,encoding='utf-8').read()
    for a,b in pairs:
        if a not in s: print('MISSING in',p,':',a[:80]); continue
        s=s.replace(a,b)
    open(p,'w',encoding='utf-8').write(s)
exec(SCRIPT)
