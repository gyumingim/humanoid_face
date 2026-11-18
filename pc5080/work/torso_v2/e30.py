ed('04_frames_pelvis.js',[("    if(s>0)label('다리 연결 Ø80 플랜지 (고관절 회전 출력면, y 20~26)',lf);",
"""    if(s>0)label('다리 연결 Ø80 플랜지 (고관절 회전 출력면, y 20~26)',lf);
    // leg3d v2 request (INTERFACES '다리 v2 변경·요청'): shown + checked separately (alt), not yet adopted
    const a1=pBox('다리 v2 제안: 벌림 RS04 공간 '+sd,120,120,56,M.res,'P',V(HIPX*s,0,-96),{res:true,alt:true});RES.push(a1);a1.add(new THREE.LineSegments(new THREE.EdgesGeometry(a1.geometry),M.resEdge));
    const a2=pCyl('다리 v2 제안: 굽힘 RS04 회전 공간 '+sd,60,56,M.res,'P',V(s*(HIPX+42),0,0),'x',{res:true,alt:true});RES.push(a2);
    const a3=pCyl('다리 v2 제안: 플랜지 Ø80 '+sd,40,6,M.res,'P',V(HIPX*s,69,-84),'y',{res:true,alt:true});RES.push(a3);"""),])
ed('10_chk.js',[("  for(let i=0;i<PARTS.length;i++)for(let j=i+1;j<PARTS.length;j++){const A=PARTS[i],B=PARTS[j];",
 "  for(let i=0;i<PARTS.length;i++)for(let j=i+1;j<PARTS.length;j++){const A=PARTS[i],B=PARTS[j];if(!!A.alt!==!!B.alt&&!opt.alt)continue;if(A.alt&&B.alt)continue;if((A.alt||B.alt)&&(A.res&&B.res))continue;"),
 ("  PARTS.forEach((o,i)=>{if(o.noSkin)return;","  PARTS.forEach((o,i)=>{if(o.noSkin||(o.alt&&!opt.alt))return;"),
 ("let lastAudit=null,lastRand=null;","""let lastAudit=null,lastRand=null;
function altCheck(){ // leg v2 request vs this torso (separate, not in the totals)
  const save=PARTS.filter(o=>!o.alt);const c=runChecks({alt:true,depth:true});
  const hit=c.hit.filter(h=>/다리 v2 제안/.test(h)),skin=c.skinOut.filter(h=>/다리 v2 제안/.test(h));runChecks();return {hit,skin};}"""),
])
ed('14_ui.js',[("bow:BOW,bowAt:window.BOWAT,","bow:BOW,bowAt:window.BOWAT,alt:altCheck(),")])
