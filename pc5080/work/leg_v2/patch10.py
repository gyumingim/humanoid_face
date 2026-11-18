p='C:/Users/a3162/Desktop/humanoid_face/reports/leg3d.html';s=open(p,encoding='utf-8').read()
R=[
("if(!opt.noSkin)pts.forEach((p,pi)=>{if(pi%4===0&&pi>8&&pi<pts.length-4&&skinDepthAt(p,[J_KNEE,J_ANK])<1.0)R.shOut++;});",
 "if(!opt.noSkin)pts.forEach((p,pi)=>{if(pi%4===0&&pi>8&&pi<pts.length-4){const dd=skinDepthAt(p,[J_KNEE,J_ANK]);if(dd<1.0){R.shOut++;R.shOutP=R.shOutP||[];if(R.shOutP.length<8)R.shOutP.push(o.k+'@'+p.toArray().map(v=>v.toFixed(0)).join(',')+' '+dd.toFixed(1));}}});"),
("outP:c.outP,chk:{rigid:","outP:c.outP,shOutP:c.shOutP,chk:{rigid:"),
("const legN=y=>LEG_N+0.45*sstep(760,830,y);","const legN=y=>LEG_N+0.35*sstep(700,880,y);"),
("{y:805,a:115,b:96,xc:-28,zc:-8},{y:775,a:104,b:88,xc:-24,zc:-9},{y:750,a:88,b:83,xc:-10,zc:-4},{y:690,a:82,b:79,xc:-4,zc:-2},",
 "{y:805,a:114,b:95,xc:-28,zc:-8},{y:775,a:104,b:90,xc:-22,zc:-8},{y:750,a:92,b:86,xc:-12,zc:-5},{y:715,a:85,b:82,xc:-6,zc:-3},{y:670,a:80,b:78,xc:-3,zc:-2},"),
("return 0.9*(16*gy(y,930,60)*gA(th,P,0.9) - 6*gy(y,862,9)*gA(th,P,0.6)","return 0.9*(16*gy(y,930,60)*gA(th,P,0.9) - 4*gy(y,862,10)*gA(th,P,0.45)"),
]
for a,b in R:
  n=s.count(a)
  assert n>=1,a[:70]
  s=s.replace(a,b)
open(p,'w',encoding='utf-8').write(s);print('ok')
