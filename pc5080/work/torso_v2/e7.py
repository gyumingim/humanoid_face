ed('08_deform.js',[
 ("const DEF=new Float32Array(nSV*3);","const DEF=new Float32Array(nSV*3);const FOLDV=new Uint8Array(NR*NT);"),
 ("  FOLDINFO={Emax:0,Hmax:0,col:0,stretchMax:0};\n","  FOLDINFO={Emax:0,Hmax:0,col:0,stretchMax:0};FOLDV.fill(0);\n"),
 ("else if(s_>s0){u=(s_-s0)/mw;const bxy=bandXY(u);lt-=(s_-s0)-bxy[0];hb=bxy[1];}}}","else if(s_>s0){u=(s_-s0)/mw;const bxy=bandXY(u);lt-=(s_-s0)-bxy[0];hb=bxy[1];FOLDV[k]=1;}}}"),
])
ed('10_chk.js',[
 ("    a.fromArray(pos,3*i0);b.fromArray(pos,3*i1);d.fromArray(pos,3*i2);ra.fromArray(REST,3*i0);",
  "    if(FOLDV[i0]||FOLDV[i1]||FOLDV[i2]){c.triFold++;continue;}\n    a.fromArray(pos,3*i0);b.fromArray(pos,3*i1);d.fromArray(pos,3*i2);ra.fromArray(REST,3*i0);"),
 ("const c={hit:[],hitN:0,","const c={triFold:0,bandMin:9,bandMax:0,hit:[],hitN:0,"),
 ("  c.strainOK=c.strainMin>=0.3&&c.strainMax<=1.6;",
  """  // fold bands: skin length along the column inside the band (deformed arc / rest arc) — a fold keeps the length, so this should stay near 1×(uniform part)
  for(let j=0;j<NT;j++){let sd=0,sr=0;for(let i=1;i<NR;i++){const k=i*NT+j,q=k-NT;if(!(FOLDV[k]&&FOLDV[q]))continue;
      sd+=Math.hypot(pos[3*k]-pos[3*q],pos[3*k+1]-pos[3*q+1],pos[3*k+2]-pos[3*q+2]);sr+=Math.hypot(REST[3*k]-REST[3*q],REST[3*k+1]-REST[3*q+1],REST[3*k+2]-REST[3*q+2]);}
    if(sr>5){const r=sd/sr;c.bandMin=Math.min(c.bandMin,r);c.bandMax=Math.max(c.bandMax,r);}}
  if(c.bandMin>8){c.bandMin=c.bandMax=1;}
  c.strainOK=c.strainMin>=0.3&&c.strainMax<=1.6&&c.bandMin>=0.6&&c.bandMax<=1.6;"""),
 ("h+=row(c.strainOK?(c.below06?null:true):false,'C3 허리 피부 면적비 (y 60~340 전 삼각형: 실패 <0.3 또는 >1.6, 주의 <0.6)',f2(c.strainMin)+' ~ '+f2(c.strainMax)+' · <0.6 삼각형 '+c.below06+'/'+c.tri);",
  "h+=row(c.strainOK?(c.below06?null:true):false,'C3 허리 피부 (y 60~340): 접힘 띠 밖 삼각형 면적비 (실패 <0.3 또는 >1.6, 주의 <0.6) + 접힘 띠 안 세로 길이비 (0.6~1.6)',f2(c.strainMin)+' ~ '+f2(c.strainMax)+' · <0.6 삼각형 '+c.below06+'/'+c.tri+' · 띠 안 길이비 '+f2(c.bandMin)+' ~ '+f2(c.bandMax)+' (띠 삼각형 '+c.triFold+')');"),
])
ed('14_ui.js',[("strain:[c.strainMin,c.strainMax,c.below06,c.tri],","strain:[c.strainMin,c.strainMax,c.below06,c.tri,c.bandMin,c.bandMax,c.triFold],"),
 ("BOW=[c.strainMin,c.strainMax];","BOW=[c.strainMin,c.strainMax,c.bandMin,c.bandMax];")])
ed('13_acc.js',[("`숙이기 45° 면적비 ${bow?f2(bow[0]):'-'}~${bow?f2(bow[1]):'-'} (접힘선 2줄).","`숙이기 45°: 접힘 띠 밖 면적비 ${bow?f2(bow[0]):'-'}~${bow?f2(bow[1]):'-'}, 압축은 설계된 접힘선 2줄에 모임 (띠 안 길이비 ${bow?f2(bow[2]):'-'}~${bow?f2(bow[3]):'-'}). 균일 압축 하한 ${FOLD.cu} (가정)."),
 ("bow?(bow[0]>=0.6&&bow[1]<=1.6&&fCap/fNeed>=1.5):null","bow?(bow[0]>=0.6&&bow[1]<=1.6&&bow[2]>=0.6&&bow[3]<=1.6&&fCap/fNeed>=1.5):null")])
