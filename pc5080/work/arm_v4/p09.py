p='src/09_report.js'; s=open(p,encoding='utf8').read()
old=s[s.index('function solvePinch(k){'):s.index('const PINCH={};')]
new='''function solvePinch(k){const lim=[[10,95],[0,80],[-20,50],[0,65]];let seed=4242;const R=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  const starts=[[50,40,10,20],[70,60,20,30],[40,70,0,40],[85,75,30,30],[60,30,30,50]];for(let q=0;q<14;q++)starts.push(lim.map(([a,b])=>lerp(a,b,R())));let best=null;
  starts.forEach(s0=>{let b=pinchEval(k,...s0);for(let it=0;it<5;it++){const st=8/(it+1);let imp=true,g=0;while(imp&&g++<12){imp=false;for(let d=0;d<4;d++)for(const sg of[-1,1]){const x=b.x.slice();x[d]=clamp(x[d]+sg*st,lim[d][0],lim[d][1]);const r=pinchEval(k,...x);if(r.c<b.c-1e-4){b=r;imp=true;}}}}if(!best||b.c<best.c)best=b;});
  return best;}
'''
s=s.replace(old,new)
old=s[s.index('function runChecks(){'):s.index('// ================= audit')]
new='''function runChecks(){if(!COL)buildCollision();const ex=explode;if(ex>0){explodeList.forEach(([o,b])=>o.position.copy(b));scene.updateMatrixWorld(true);}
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
'''
s=s.replace(old,new)
# audit: replace cable part, add hand presets + hand random
s=s.replace("if(s.thumbFinger>3||s.fingerFinger>3||s.fingerPalm>8||s.torso>3||s.elbow>8)sBad++;const cb=cableCheck();if(cb.hit||cb.out)shBad++;}",
 "if(s.thumbFinger>3||s.fingerFinger>3||s.fingerPalm>8||s.torso>3||s.elbow>8)sBad++;const cb=cableCheck();if(cb.hit||cb.out||cb.clear<0.5)shBad++;}")
s=s.replace("  res.cont=[cBad,Ncont];",
"""  // hand presets (all 9) and hand-only random
  res.pre={};Object.keys(HAND_PRE).forEach(k=>{Object.assign(S,save);applyHandRaw(k);setJoints();scene.updateMatrixWorld(true);updateCables(false);const r=rigidPairs(5);res.pre[k]=[r.count,r.list.slice(0,2).map(p=>p.n+' '+p.d.toFixed(2))];});
  const R3=rnd(31337);bad=0;const hp={};const HK=['index','middle','ring','little','tA','tB','tflex'];for(let i=0;i<Nrand;i++){const p={};HK.forEach(k=>p[k]=lerp(lim[k][0],lim[k][1],R3()));pose(p);const r=rigidPairs(5);if(r.count){bad++;r.list.forEach(q=>hp[q.n]=(hp[q.n]||0)+1);}}res.hand=[bad,Nrand];res.handPairs=Object.entries(hp).sort((a,b)=>b[1]-a[1]).slice(0,8);
  res.cont=[cBad,Ncont];""")
s=s.replace("<tr><td>무작위: 시스 관통·피부 밖</td>","<tr><td>무작위 손만 (강체)</td><td>${pc(a.hand)}</td></tr><tr><td>손 프리셋 9개 (강체)</td><td>${Object.entries(a.pre).map(([k,v])=>k+' '+v[0]).join(' · ')}</td></tr><tr><td>무작위: 줄 관통·피부 밖·간격</td>")
s=s.replace("겹침 상위: ${a.pairs.map(([n,c])=>n+' ×'+c).join(' · ')||'없음'}.","겹침 상위(전 관절): ${a.pairs.map(([n,c])=>n+' ×'+c).join(' · ')||'없음'}. 손만 실패 쌍: ${a.handPairs.map(([n,c])=>n+' ×'+c).join(' · ')||'없음'}.")
open(p,'w',encoding='utf8').write(s)
