import re,sys,html,subprocess
sys.stdout.reconfigure(encoding='utf-8')
UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130 Safari/537.36"
for pid in sys.argv[1:]:
    t=subprocess.run(['curl','-sL','-A',UA,f'https://pmc.ncbi.nlm.nih.gov/articles/PMC{pid}/'],capture_output=True).stdout.decode('utf-8','replace')
    print('=====',pid,sorted(set(re.findall(r'creativecommons.org/licenses/[a-z-]+/[0-9.]+',t))))
    for m in re.finditer(r'<figure[^>]*>(.*?)</figure>',t,re.S):
        f=m.group(1); imgs=re.findall(r'src="(https://cdn[^"]+)"',f); cap=' '.join(html.unescape(re.sub('<[^>]+>',' ',f)).split())
        print(imgs[:1], cap.replace('Open in a new tab','')[:230])
