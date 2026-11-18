(function(){const O={};try{
pose();scene.updateMatrixWorld(true);buildJMI();
const pts={shankC:V(0,300,0),tibiaFront:V(30,300,-18),plaf:V(0,105,0),thigh:V(0,650,0),foot:V(40,30,0),hipC:V(0,840,0)};
for(const k in pts){const p=pts[k];O[k]={sd:+sdSkin(p.x,p.y,p.z).toFixed(1),sdLeg:+sdLeg(p.x,p.y,p.z).toFixed(1),w:skinW(p.x,p.y,p.z),dKnee:+skinDepthAt(p,[J_KNEE,J_ANK]).toFixed(1),dAll:+skinDepthAt(p,[J_HIP,J_YAW,J_KNEE,J_ANK]).toFixed(1)};}
const r=Math.floor((300-LT0)/LDY);O.row=Array.from(LTAB.slice(r*LNP,r*LNP+LNP)).filter((v,i)=>i%10===0).map(v=>+v.toFixed(0));O.ctr=[LCX[r],LCZ[r]];
}catch(e){O.err=String(e)+e.stack;}const pre=document.createElement('pre');pre.id='RES';pre.textContent=JSON.stringify(O);document.body.appendChild(pre);})();
