import sys,json,urllib.parse,subprocess,time
sys.stdout.reconfigure(encoding='utf-8')
UA='research-image-fetch/1.0 (generic client)'
def get(url):
    for i in range(6):
        out=subprocess.run(['curl','-s','-A',UA,url],capture_output=True).stdout
        try: return json.loads(out)
        except Exception: time.sleep(5*(i+1))
    raise SystemExit('rate limited')
mode=sys.argv[1]
if mode=='search':
    for q in sys.argv[2:]:
        d=get('https://commons.wikimedia.org/w/api.php?action=query&list=search&srnamespace=6&srlimit=15&format=json&srsearch='+urllib.parse.quote(q))
        print('==',q,[x['title'] for x in d['query']['search']]); time.sleep(2)
elif mode=='info':
    d=get('https://commons.wikimedia.org/w/api.php?action=query&prop=imageinfo&iiprop=url|extmetadata|size&iiurlwidth=1000&format=json&titles='+urllib.parse.quote('|'.join(sys.argv[2:])))
    for p in d['query']['pages'].values():
        ii=p.get('imageinfo',[{}])[0]; m=ii.get('extmetadata',{})
        print(json.dumps({'title':p['title'],'thumb':ii.get('thumburl'),'page':ii.get('descriptionurl'),'lic':m.get('LicenseShortName',{}).get('value'),'artist':m.get('Artist',{}).get('value','')[:100],'size':[ii.get('width'),ii.get('height')]},ensure_ascii=False))
