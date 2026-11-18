"""Pixel checks from headless screenshots (mask render: skin red, mouth pocket+gums green, teeth blue).
python -E tools/pix_v3.py  -> prints teeth pixels (neutral mouth view) and oral/skin brightness (surprise)"""
import os,subprocess,numpy as np
from PIL import Image
ROOT=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
OUT=ROOT+'/shots/v3'
def shot(name,h):
    exe=r'C:\Program Files\Google\Chrome\Application\chrome.exe'
    prof=r'C:\Users\a3162\AppData\Local\Temp\claude\b2ff6dea35ed22b8\d19a3644-b8cf-4437-88a2-6adef0658c21\scratchpad\face_v3\prof_pix'
    p=OUT+'/'+name+'.png'
    subprocess.run([exe,'--headless=new','--use-angle=swiftshader','--enable-unsafe-swiftshader','--hide-scrollbars','--user-data-dir='+prof,
        '--window-size=1400,900','--virtual-time-budget=15000','--screenshot='+p,'http://127.0.0.1:8765/draft3d.html#'+h],capture_output=True,timeout=300)
    return np.asarray(Image.open(p).convert('RGB')).astype(float)[:,:1000]
res={}
for pre in ('neutral','smile','surprise'):
    m=shot('pix_mask_'+pre,'view=mouth&preset=%s&mask=1'%pre); n=shot('pix_real_'+pre,'view=mouth&preset=%s'%pre)
    R,G,B=m[...,0],m[...,1],m[...,2]
    teeth=(B>150)&(R<80)&(G<80); oral=(G>150)&(R<80)&(B<80); skin=(R>150)&(G<80)&(B<80)
    lum=0.2126*n[...,0]+0.7152*n[...,1]+0.0722*n[...,2]
    res[pre]=dict(teeth_px=int(teeth.sum()),oral_px=int(oral.sum()),oral_lum=float(lum[oral].mean()) if oral.any() else None,skin_lum=float(lum[skin].mean()))
    print(pre,res[pre])
