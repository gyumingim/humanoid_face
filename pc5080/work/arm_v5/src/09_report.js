
// ================= thumb pad contact =================
function padPt(k){if(k==='thumb')return TH.ip.localToWorld(V(THUMB.L[1]*0.7,-THUMB.rS[2]*0.85,0));const F=FG[k];return F.dip.localToWorld(V(F.f.L[2]*0.72,-F.f.rS[2]*0.85,0));}
function padN(k){const g=k==='thumb'?TH.ip:FG[k].dip;return g.localToWorld(V(0,-1,0)).sub(g.localToWorld(V(0,0,0)));}
function capsAll(){const C=[];FINGERS.forEach(f=>{const F=FG[f.key];[F.mcp,F.pip,F.dip].forEach((g,i)=>C.push({f:f.key,i,p:g.localToWorld(V(0,0,0)),q:g.localToWorld(V(f.L[i],0,0)),r:0.8*f.rS[i]*0.95}));});
  [[TH.mc,THUMB.Lmc,0,10],[TH.mcpG,THUMB.L[0],1,0],[TH.ip,THUMB.L[1],2,0]].forEach(([g,L,i,x0])=>C.push({f:'thumb',i,p:g.localToWorld(V(x0,0,0)),q:g.localToWorld(V(L,0,0)),r:0.8*THUMB.rS[i]*0.95}));return C;}
function segSegDist(p1,q1,p2,q2){const d1=q1.clone().sub(p1),d2=q2.clone().sub(p2),r=p1.clone().sub(p2);const a=d1.dot(d1),e=d2.dot(d2),f=d2.dot(r);let s,t;
  const c=d1.dot(r),b=d1.dot(d2),den=a*e-b*b;s=den>1e-9?clamp((b*f-c*e)/den,0,1):0;t=(b*s+f)/e;if(t<0){t=0;s=clamp(-c/a,0,1);}else if(t>1){t=1;s=clamp((b-c)/a,0,1);}
  return p1.clone().addScaledVector(d1,s).distanceTo(p2.clone().addScaledVector(d2,t));}
const PALM_CORE={c:V(46,-1,0),h:V(35.6,8.8,29.4)};
function capPalm(cp){let w=-1e9;for(let t=0;t<=1.0001;t+=0.125){const l=hand.worldToLocal(cp.p.clone().lerp(cp.q,t)).sub(PALM_CORE.c);const dx=Math.max(Math.abs(l.x)-PALM_CORE.h.x,0),dy=Math.max(Math.abs(l.y)-PALM_CORE.h.y,0),dz=Math.max(Math.abs(l.z)-PALM_CORE.h.z,0);
  const out=Math.hypot(dx,dy,dz);const ins=out===0?-Math.min(PALM_CORE.h.x-Math.abs(l.x),PALM_CORE.h.y-Math.abs(l.y),PALM_CORE.h.z-Math.abs(l.z)):out;w=Math.max(w,cp.r-ins);}return w;}
function thumbPen(){const C=capsAll();let pen=0;C.forEach(a=>{if(a.f!=='thumb')return;C.forEach(b=>{if(b.f==='thumb')return;pen+=Math.max(0,a.r+b.r-0.3-segSegDist(a.p,a.q,b.p,b.q));});if(a.i>0)pen+=Math.max(0,capPalm(a)-0.3);});return pen;}
function pinchEval(k,fi,a,b,t){S[k]=fi;setFinger(FG[k],fi*D2R);setThumb(a,b,t);hand.updateMatrixWorld(true);const d=padPt(k).distanceTo(padPt('thumb'));const dot=padN(k).dot(padN('thumb'));
  return {c:d+3*Math.max(0,dot+0.5)+40*thumbPen(),d,dot,x:[fi,a,b,t]};}
function solvePinch(k,sd){const lim=[[10,95],[0,80],[-20,50],[0,65]];let seed=sd||4242;const R=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  const starts=[[50,40,10,20],[70,60,20,30],[40,70,0,40],[85,75,30,30],[60,30,30,50],[30,48,-7,0],[35,56,2.5,0],[40,57,18,1],[38,71,34,12],[25,35,-14,2.5],[33,54,-13,0],[33,43,13,0],[22,33,-7,0],[32,35,10,0],[35,49,18,1],[26,76,17,0],[70,60,20,30],[40,57,18,1],[20,51,1,2],[32,55,18,1],[34,66,25,0],[34,79,41,8]];for(let q=0;q<40;q++)starts.push(lim.map(([a,b])=>lerp(a,b,R())));let best=null;
  starts.forEach(s0=>{let b=pinchEval(k,...s0);for(let it=0;it<7;it++){const st=8/(it+1);let imp=true,g=0;while(imp&&g++<12){imp=false;for(let d=0;d<4;d++)for(const sg of[-1,1]){const x=b.x.slice();x[d]=clamp(x[d]+sg*st,lim[d][0],lim[d][1]);const r=pinchEval(k,...x);if(r.c<b.c-1e-4){b=r;imp=true;}}}}if(!best||b.c<best.c)best=b;});
  return best;}
const PINCH={};
// ================= checks for the current pose =================
let CHK={};
function runChecks(){if(!COL)buildCollision();const ex=explode;if(ex>0){explodeList.forEach(([o,b])=>o.position.copy(b));scene.updateMatrixWorld(true);}
  try{const R={};R.rig=rigidPairs(20);R.con=containCheck();R.ss=skinSkin();R.cab=cableCheck();
    R.fbFail=FINGERS.filter(f=>!FG[f.key].ok).length+(TH.ok?0:1);CHK=R;return R;}
  finally{if(ex>0){explodeList.forEach(([o,b,off])=>o.position.copy(b).addScaledVector(off,ex));scene.updateMatrixWorld(true);}}}
const SKIN_LIM={thumbFinger:3,fingerPalm:8,fingerFinger:3,torso:3,elbow:8};
function renderChecks(){const c=CHK;if(!c.rig)return;const row=(ok,name,val)=>`<div><span class="${ok===true?'ok':ok===false?'bad':'warn'}">${ok===true?'통과':ok===false?'실패':'참고'}</span> ${name}: ${val}</div>`;
  let h='';const f1=v=>v.toFixed(1);
  h+=row(c.rig.count===0,`C1 강체 겹침 (기구 메쉬 ${COL.items.length}개 정밀 형상, 허용 ${TOL} mm)`,c.rig.count+(c.rig.count?' ('+c.rig.list.slice(0,3).map(p=>p.n+' '+f1(p.d)).join(', ')+')':''));
  h+=row(c.con.fails===0,'C2 기구 깊이 부족 (손가락 2 / 아래팔 셸 구간 5 / 그 외 3 mm)',c.con.fails+'/'+c.con.tot+(c.con.fails?' ('+Object.entries(c.con.failN).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([n,s])=>n+' '+f1(s)+'mm 부족').join(', ')+')':''));
  const ss=c.ss;h+=row(ss.thumbFinger<=3&&ss.fingerFinger<=3&&ss.fingerPalm<=8&&ss.torso<=3,'C3 피부끼리 겹침 (엄지↔손가락 / 손가락끼리 / 손가락↔손바닥 / 팔↔몸통)',`${f1(ss.thumbFinger)} / ${f1(ss.fingerFinger)} / ${f1(ss.fingerPalm)} / ${f1(ss.torso)} mm (한계 3/3/8/3)`);
  h+=row(ss.elbow<=8,'C4 팔꿈치 안쪽 피부 겹침 (접촉면 눌림 후)',`${f1(ss.elbow)} mm, 눌림 깊이 ${f1(ss.elbowComp)} mm (부드러운 폼 영역)`);
  h+=row(c.cab.hit===0,'C5 줄·스프링이 고체 관통',c.cab.hit+(c.cab.hit?' ('+c.cab.hitN.slice(0,3).join(', ')+')':''));
  h+=row(c.cab.out===0,'C6 줄이 피부 밖·얕음 (셸 구간 5 mm, 그 외 반경+1)',c.cab.out+(c.cab.out?' ('+Object.entries(c.cab.outN).slice(0,3).map(([n,v])=>n+' '+f1(v)).join(', ')+')':''));
  h+=row(c.cab.clear>=0.5,'C7 줄끼리 최소 간격 (표면, 한계 0.5)',`${c.cab.clear.toFixed(2)} mm (${c.cab.clearN})`);
  h+=row(c.fbFail===0,'C8 4절 해 없음',c.fbFail);
  h+=`<div class="note">각 검사가 덮는 것: C1 = 등록된 모든 기구 메쉬 (핀·링크·풀리·스풀·캐리지 포함) 정밀 형상 쌍. C2 = 모든 기구의 표면 표본점이 피부 아래 깊이 (최근접 정점+법선, ±1 mm); 아래팔 셸 구간은 피부 3 + 셸 2 = 5 mm 로 셸 충돌도 같이 덮음. 몸통 안 부품은 torso3d 몸통 기준이라 따로 셈 (${Object.keys(c.con.torsoN).length}개). C5–C7 = 그린 줄·스프링 전부. 검사 안 함: 피부 자기교차, 셔츠 천 두께, 서보 고정 나사·보스(그림 없음). 등록 ${COL.items.length} + 휘는 부품 ${COL.flex} + 셸 ${COL.shell} / 전체 ${COL.total}${COL.none?', 미등록 '+COL.none:''}.</div>`;
  document.getElementById('checks').innerHTML=h;
  document.getElementById('chk').innerHTML=`<b>점검(현재 자세)</b> 강체 ${c.rig.count} · 깊이부족 ${c.con.fails} · 피부겹침 ${f1(Math.max(ss.thumbFinger,ss.fingerFinger,ss.torso))} mm · 팔꿈치 ${f1(ss.elbow)} mm · 줄관통 ${c.cab.hit} · 줄간격 ${c.cab.clear.toFixed(1)} mm`;}
// ================= audit: grid + random poses =================
let AUD=null;
function rnd(seed){let s=seed>>>0;return ()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};}
function runAudit(Nrand,Ncont){Nrand=Nrand||1000;Ncont=Ncont||120;const save=Object.assign({},S);const t0=performance.now();const lim=Object.fromEntries(SL.map(([k,,a,b])=>[k,[a,b]]));
  const pose=p=>{Object.assign(S,save,p);setJoints();scene.updateMatrixWorld(true);};const res={};const pairs={};
  const rig=()=>{const r=rigidPairs(5);r.list.forEach(p=>pairs[p.n]=(pairs[p.n]||0)+1);return r.count;};
  // grid A: elbow × pronation × wrist flex × wrist dev (5^4)
  let bad=0,n=0;const L5=(k)=>[0,0.25,0.5,0.75,1].map(t=>lerp(lim[k][0],lim[k][1],t));
  for(const e of L5('elbow'))for(const p of L5('pron'))for(const f of L5('wflex'))for(const d of L5('wdev')){pose({elbow:e,pron:p,wflex:f,wdev:d});n++;if(rig())bad++;}res.gridA=[bad,n];
  bad=0;n=0;for(const f of L5('sflex'))for(const a of L5('sabd'))for(const r of L5('srot'))for(const e of L5('elbow')){pose({sflex:f,sabd:a,srot:r,elbow:e});n++;if(rig())bad++;}res.gridB=[bad,n];
  bad=0;n=0;for(const a of L5('tA'))for(const b of L5('tB'))for(const t of L5('tflex'))for(const i of[0,45,95]){pose({tA:a,tB:b,tflex:t,index:i,middle:i,ring:i,little:i});n++;if(rig())bad++;}res.gridC=[bad,n];
  const R=rnd(20261116);bad=0;const ex=[];for(let i=0;i<Nrand;i++){const p={};SL.forEach(([k])=>p[k]=lerp(lim[k][0],lim[k][1],R()));pose(p);if(rig()){bad++;if(ex.length<3)ex.push(p);}}res.rand=[bad,Nrand];
  // containment / skin on a random subset (slower)
  const R2=rnd(777);let cBad=0,sBad=0,shBad=0;const worst={th:0,ff:0,fp:0,to:0,el:0,elc:0};
  for(let i=0;i<Ncont;i++){const p={};SL.forEach(([k])=>p[k]=lerp(lim[k][0],lim[k][1],R2()));pose(p);updateCables(false);deformSkin();
    const c=containCheck();if(c.fails)cBad++;const s=skinSkin();worst.th=Math.max(worst.th,s.thumbFinger);worst.ff=Math.max(worst.ff,s.fingerFinger);worst.fp=Math.max(worst.fp,s.fingerPalm);worst.to=Math.max(worst.to,s.torso);worst.el=Math.max(worst.el,s.elbow);worst.elc=Math.max(worst.elc,s.elbowComp);
    if(s.thumbFinger>3||s.fingerFinger>3||s.fingerPalm>8||s.torso>3||s.elbow>8)sBad++;const cb=cableCheck();if(cb.hit||cb.out||cb.clear<0.5)shBad++;}
  // hand presets (all 9) and hand-only random
  res.pre={};Object.keys(HAND_PRE).forEach(k=>{Object.assign(S,save);applyHandRaw(k);setJoints();scene.updateMatrixWorld(true);updateCables(false);const r=rigidPairs(5);res.pre[k]=[r.count,r.list.slice(0,2).map(p=>p.n+' '+p.d.toFixed(2))];});
  const R3=rnd(31337);bad=0;const hp={};const HK=['index','middle','ring','little','tA','tB','tflex'];for(let i=0;i<Nrand;i++){const p={};HK.forEach(k=>p[k]=lerp(lim[k][0],lim[k][1],R3()));pose(p);const r=rigidPairs(5);if(r.count){bad++;r.list.forEach(q=>hp[q.n]=(hp[q.n]||0)+1);}}res.hand=[bad,Nrand];res.handPairs=Object.entries(hp).sort((a,b)=>b[1]-a[1]).slice(0,8);
  res.cont=[cBad,Ncont];res.skin=[sBad,Ncont,worst];res.cab=[shBad,Ncont];
  res.pairs=Object.entries(pairs).sort((a,b)=>b[1]-a[1]).slice(0,10);res.ex=ex;res.ms=Math.round(performance.now()-t0);
  Object.assign(S,save);update();AUD=res;renderAudit();return res;}
function renderAudit(){const a=AUD;if(!a)return;const pc=([b,n])=>`${n-b}/${n} 통과 (${(100*(n-b)/n).toFixed(1)}%)`;
  document.getElementById('auditOut').innerHTML=`<table><tr><th>범위</th><th>결과</th></tr>
  <tr><td>격자 팔꿈치×회전×손목 5⁴ (강체)</td><td>${pc(a.gridA)}</td></tr><tr><td>격자 어깨 3축×팔꿈치 5⁴ (강체)</td><td>${pc(a.gridB)}</td></tr>
  <tr><td>격자 엄지 3축×손가락 (강체)</td><td>${pc(a.gridC)}</td></tr><tr><td>무작위 전 관절 (강체)</td><td>${pc(a.rand)}</td></tr>
  <tr><td>무작위: 피부 밖·피부 얇음</td><td>${pc(a.cont)}</td></tr><tr><td>무작위: 피부끼리 한계 초과</td><td>${pc(a.skin)}</td></tr><tr><td>무작위 손만 (강체)</td><td>${pc(a.hand)}</td></tr><tr><td>손 프리셋 9개 (강체)</td><td>${Object.entries(a.pre).map(([k,v])=>k+' '+v[0]).join(' · ')}</td></tr><tr><td>무작위: 줄 관통·피부 밖·간격</td><td>${pc(a.cab)}</td></tr></table>
  <div class="note">무작위 최악 피부 겹침: 엄지↔손가락 ${a.skin[2].th.toFixed(1)}, 손가락끼리 ${a.skin[2].ff.toFixed(1)}, 손가락↔손바닥 ${a.skin[2].fp.toFixed(1)}, 몸통 ${a.skin[2].to.toFixed(1)}, 팔꿈치 ${a.skin[2].el.toFixed(1)} (눌림 ${a.skin[2].elc.toFixed(1)}) mm. 겹침 상위(전 관절): ${a.pairs.map(([n,c])=>n+' ×'+c).join(' · ')||'없음'}. 손만 실패 쌍: ${a.handPairs.map(([n,c])=>n+' ×'+c).join(' · ')||'없음'}. ${(a.ms/1000).toFixed(0)} s.</div>`;}
