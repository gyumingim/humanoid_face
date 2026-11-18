ed('04b_specs.js',[("const LIN={A:[V(50,158,30),V(-50,158,30)],B:[V(57,298,52),V(-57,298,52)],","const LIN={A:[V(44,158,30),V(-44,158,30)],B:[V(52,306,52),V(-52,306,52)],")])
ed('04_frames_pelvis.js',[
 ("function sideLim(flex){return 25-0.4*Math.max(0,-flex);} // workspace limit: lean back + side bend (가정, 한계일 뿐 연동 아님)",
  "function sideLim(flex){return 25-0.4*Math.max(0,-flex)-0.35*Math.max(0,flex-25);} // workspace limit (가정, 한계일 뿐 연동 아님): 젖히거나 깊이 숙이면 옆굽힘 한계 감소"),
 ("const crest=wallPt(yc,th,lerp(14,16,u));const rim=wallPt(lerp(40,46,u),th,lerp(22,26,u));","const crest=wallPt(yc-6,th,lerp(19,21,u));const rim=wallPt(lerp(40,46,u),th,lerp(24,28,u));"),
])
ed('08_deform.js',[("const st=sstep(30,280,y),sb=0.5*sstep(110,300,y)+0.5*clamp((y-110)/190,0,1);","const st=sstep(60,170,y),sb=0.6*sstep(140,255,y)+0.4*clamp((y-140)/115,0,1);")])
ed('06_dyn.js',[
 ("const o=V(i?-0.6:0.6,0,-0.8).applyMatrix4(RT);","const o=V(i?-0.75:0.75,0,-0.66).applyMatrix4(RT);"),
 ("['C',V(21,240,-48)],['R',V(21,192,-60)]","['C',V(21,240,-42)],['R',V(21,192,-58)]"),
 ("['C',V(-21,240,-48)],['R',V(-21,192,-60)]","['C',V(-21,240,-42)],['R',V(-21,192,-58)]"),
])
ed('05_chest.js',[
 ("const inBoxZone=p=>Math.abs(p.x)>BOXR.x0-6&&Math.abs(p.z)<BOXR.z+8&&p.y>BOXR.y0-8&&p.y<BOXR.y1+8;",
  "const inBoxZone=p=>(Math.abs(p.x)>BOXR.x0-6&&Math.abs(p.z)<BOXR.z+8&&p.y>BOXR.y0-8&&p.y<BOXR.y1+8)||(Math.abs(p.x)>28&&Math.abs(p.x)<84&&p.y>286&&p.y<440&&p.z>34); // + window for the linear screw path"),
 ("return 12+4.5*sstep(495,520,y)+","return 12+4.5*sstep(495,520,y)+7*(1-sstep(250,300,y))+"),
 ("      if(k<=7){for(let i=0;i<=6;i++)cart.push(ribPath(k,s,tb+(1-tb)*i/6));}\n      else{const a=ribPath(k,s,tb),b=ribPath(k-1,s,0.9);const mid=a.clone().lerp(b,0.5).add(V(0,6,4));cart=[a,mid,b];}\n      const cm=pTube(",
  "      if(k<=7){for(let i=0;i<=12;i++)cart.push(ribPath(k,s,tb+(1-tb)*i/12));}\n      else{const a=ribPath(k,s,tb),b=ribPath(k-1,s,0.9);const mid=a.clone().lerp(b,0.5).add(V(0,6,4));cart=[a,mid,b];}\n      if(cart.some(inBoxZone)){const keep=[];cart.forEach(p=>{if(!inBoxZone(p))keep.push(p);});cart=keep.filter((p,i)=>i===keep.length-1||true);if(cart.length<3||cart.some((p,i)=>i&&p.distanceTo(cart[i-1])>20))cart=cart.filter(p=>Math.abs(p.x)<=30);}\n      if(cart.length>=2){if(cart.length===2)cart.splice(1,0,cart[0].clone().lerp(cart[1],0.5));\n      const cm=pTube("),
 ("if(k===8&&s>0)label('늑연골 (TPU, 숨쉬기 때 휨)',cm,cart[1].clone());}","if(k===8&&s>0)label('늑연골 (TPU, 숨쉬기 때 휨)',cm,cart[1].clone());}}"),
])
ed('10_chk.js',[("[/^갈비뼈/,/^T\\d+ (가로돌기|몸통)/,'늑추 관절'],","[/^갈비뼈/,/^(T\\d+ (가로돌기|몸통)|척추관)/,'늑추 관절'],")])
