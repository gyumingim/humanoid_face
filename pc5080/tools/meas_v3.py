"""Run the v3 page headless with an injected measuring script, dump per-preset numbers.
python -E tools/meas_v3.py  -> build/meas_v3.json  (temp page reports/_v3meas.html is deleted afterwards)
"""
import os,json,re,html,subprocess,sys,base64
ROOT=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
src=open(ROOT+'/reports/draft3d.html',encoding='utf-8').read()
inj=r'''
{const b64=f=>{const u=new Uint8Array(f.buffer,f.byteOffset,f.byteLength);let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s);};
const OUT={presets:{},table:[...document.querySelectorAll('#tbl tr')].map(t=>t.innerText.replace(/\s+/g,' ')),ST:JSON.parse(JSON.stringify(ST,(k,v)=>v))};
const run=(name,fn)=>{fn();ACT.forEach(a=>a.v=a.t);apply();dynChecks();updStats();
  OUT.presets[name]={E:exprMeasure(),DYN:JSON.parse(JSON.stringify(DYN)),phi:phiNow,v:Object.fromEntries(ACT.map(a=>[a.id,a.v])),
    cab:CAB.map(c=>({x:c.x,coef:c.coef,dj:c.dj,Edepth:c.Edepth})),P:b64(P),pl:PL.map(p=>({k:p.k,bad:p.bad,pos:b64(p.pos),th:p.th}))};};
['neutral','smile','frown','surprise','pucker','look'].forEach(k=>run(k,()=>setPreset(k,true)));
run('blink',()=>{setPreset('neutral',true);['lidU_L','lidU_R'].forEach(id=>{const a=actBy(id);a.t=intensityToV(a,1);});});
run('jawmax',()=>{setPreset('neutral',true);['jaw_L','jaw_R'].forEach(id=>{actBy(id).t=1;});});
run('allpos',()=>{setPreset('neutral',true);ACT.forEach(a=>a.t=1);});
run('allneg',()=>{setPreset('neutral',true);ACT.forEach(a=>a.t=a.kind==='jaw'?0:-1);});
const pre=document.createElement('pre');pre.id='MEAS';pre.textContent='@@@'+JSON.stringify(OUT)+'@@@';document.body.appendChild(pre);
setPreset('neutral',true);ACT.forEach(a=>a.v=a.t);apply();}
'''
m=src.replace('window.__ready=true;',inj+'\nwindow.__ready=true;',1); assert m!=src
tmp=ROOT+'/reports/_v3meas.html'; open(tmp,'w',encoding='utf-8').write(m)
prof=r'C:\Users\a3162\AppData\Local\Temp\claude\b2ff6dea35ed22b8\d19a3644-b8cf-4437-88a2-6adef0658c21\scratchpad\face_v3\prof_meas'
try:
    out=subprocess.run([r'C:\Program Files\Google\Chrome\Application\chrome.exe','--headless=new','--use-angle=swiftshader','--enable-unsafe-swiftshader','--hide-scrollbars',
        '--user-data-dir='+prof,'--window-size=1400,900','--virtual-time-budget=60000','--dump-dom','http://127.0.0.1:8765/_v3meas.html'],capture_output=True,timeout=600).stdout.decode('utf-8','replace')
finally:
    os.remove(tmp)
a=out.find('id="MEAS">@@@')
if a<0: print(out[-3000:]); sys.exit(1)
a+=len('id="MEAS">'); b=out.find('@@@',a+3)
M=json.loads(html.unescape(out[a+3:b]))
json.dump(M,open(ROOT+'/build/meas_v3.json','w'))
for k,v in M['presets'].items():
    E=v['E'];D=v['DYN']
    print(f"{k:9s} phi {v['phi']:5.1f} lipGap {E['lipGap']:5.2f} corner up/back/side {E['cornerUp']:5.1f}/{E['cornerBack']:5.1f}/{E['cornerSide']:5.1f} upT {E['upTeeth']:4.1f} loT {E['loTeeth']:4.1f} bulge {E['bulge']:4.1f} eye {E['eye']:4.1f} ({E['eyeRed']*100:3.0f}%) | plate bone/eye/out {D['pb']}/{D['pe']}/{D['po']} res {D['res']:.2f} lid {D['lid']} pen {len(D['pen'])} mand {len(D['mand'])} skinOut {len(D['skinOut'])} js {len(D['js'])} wire2 {len(D['wire2'])}")
ST=M['ST']; 0 and print('static: gap',ST['gap'],'out',ST['out'],'nomount',ST['nomount'],'horn',ST['horn'],'wire',ST['wire'],'cross/chan',ST['cross'],ST['chan'],'mism',ST['mism'],'eye',ST['eye'],'oral',ST['oral'],'thru',ST['thru'],'minR',round(ST['minR'],1),'bendBad',len(ST['bendBad']))
for t in M['table']: print('  ',t)
