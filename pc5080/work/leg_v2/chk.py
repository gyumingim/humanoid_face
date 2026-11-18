import json,sys
d=json.load(open(sys.argv[1] if len(sys.argv)>1 else 'res_a.json',encoding='utf-8'))
print('ERR',d['ERR'],'static',d['static'],'self',d['self']['pass'],'reg',d['reg'])
c=d['chk'];print('rigid',c['rigid'],'mid',c['mid'],'out',c['outside'],'shOut',c['shOut'],'cHit',c['cHit'],'gap',c['shGap'],c.get('shGapAt'),'bend',c['bend'],c['bendAt'],'skin',c['skin'])
o=c['outN'];P=d.get('outP') or {}
T=['엄지','둘째','셋째','넷째','새끼']
print('OUT',{k:(v,P.get(k)) for k,v in o.items() if not any(t in k for t in T)})
print('TOE',{k:v for k,v in o.items() if any(t in k for t in T)})
print('dims',d['dims'],'mass',d['bom']['tot'],'ank',d['ank']['pmin'],d['ank']['imin'],[round(a['p'],1) for a in d['ank']['a0']],[round(a['i'],1) for a in d['ank']['a0']])
for k,v in d['bowd'].items(): print(' bowd',k,round(v['Lmax']-v['Lmin'],2),'R',round(v['R'],1),'gap',round(v['gap'],1))
if d.get('aud'):
  a=d['aud'];print("AUD ms",round(a["ms"]),"full",round(a.get("msFull",0)))
  print("RANGE",a.get("range"))
  for k,v in a["rand"].items(): print(' rand',k,v['fail'],'/',v['N'],v['pairs'][:5],v['ex'][:2])
  for p in a['poses']: print(' BAD',p['n'],p['bad'],p['rigid'][:4],p['mid'][:3],list((p['out'] or {}).items())[:6],p['cHit'],p['skin'],'shOut',p['shOut'],'stroke',p['stroke'],'floor',p['floor'])
print('acc');[print(' ',r) for r in d['acc']]
