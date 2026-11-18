p='C:/Users/a3162/Desktop/humanoid_face/reports/leg3d.html';s=open(p,encoding='utf-8').read()
R=[
("  const top=FOOT_FLOOR+tabC(FH,X)*(1-0.32*sq(clamp(u+6/W,-1.2,1.2)));\n",
 "  const top=FOOT_FLOOR+tabC(FH,X)*(1-0.18*sq(clamp(u+6/W,-1.2,1.2)));\n"),
("  let d=Math.abs(Z-zc)-W;d=smax(d,Y-top,9);d=smax(d,bot-Y,6);d=smax(d,X-footFront(Z),12);d=smax(d,HEELX-X,16);return d;}",
 "  // rounded cross-section (superellipse in Z–Y, flatter sole), rounded toe line and heel\n  const yc=(top+bot)/2,hh=Math.max(4,(top-bot)/2);const v=(Y-yc)/hh;const au=Math.abs(u),av=Math.abs(v);\n  const e=Math.pow(Math.pow(au,2.4)+Math.pow(av,v<0?5:2.4),1/2.4);\n  let d=(e-1)*Math.min(W,hh)*0.85;d=smax(d,X-footFront(Z),12);d=smax(d,HEELX-X,20);return d;}"),
("  if(y<135){d=smin(d,sdFoot(x,y-ANK_H,z),12);","  if(y<135){d=smin(d,sdFoot(x,y-ANK_H,z),16);"),
("{y:85,a:48,b:36,xc:-7,zc:0},\n {y:60,a:50,b:34,xc:-8,zc:0}","{y:85,a:50,b:36,xc:-5,zc:0},\n {y:60,a:54,b:34,xc:-4,zc:0}"),
("{y:40,a:34,b:22,xc:-8,zc:0}","{y:40,a:44,b:24,xc:0,zc:0}"),
]
for a,b in R:
  n=s.count(a)
  assert n>=1,a[:70]
  s=s.replace(a,b)
open(p,'w',encoding='utf-8').write(s);print('ok')
