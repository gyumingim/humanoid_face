
// ================= checks: every registered part vs every other (SDF + surface samples), skin, strain =================
const TOL=1.0; // overlap ≥ 1 mm counts
// explicit allowed pairs (designed joints). [regexA, regexB, reason]
const ALLOW=[
 [/^아래 포크 팔/,/^굽힘 핀/,'핀 결합'],[/^위 포크 팔/,/^옆굽힘 핀/,'핀 결합'],[/^짐벌 링/,/핀 Ø10/,'링에 핀 고정'],
 [/^아래 포크 바닥/,/^아래 포크 팔/,'용접'],[/^위 포크 바닥/,/^위 포크 팔/,'용접'],
 [/^T 기둥/,/^(비틀기 출력 허브|아래 포크 바닥|리니어 아래 받침 팔)/,'용접'],[/^비틀기 출력 허브/,/^리니어 아래 받침 팔/,'용접'],[/^아래 포크 (바닥|팔)/,/^리니어 아래 받침 팔/,'용접'],[/^리니어 아래 받침 팔/,/^리니어 아래 받침 앞 막대/,'용접'],
 [/^크로스롤러 바깥 링/,/^크로스롤러 안 링/,'구름 접촉'],[/^크로스롤러 안 링/,/^비틀기 출력 허브/,'볼트'],[/^크로스롤러 바깥 링/,/^골반 주판/,'볼트'],
 [/^비틀기 (구동기|하우징)/,/^(골반 주판|비틀기 하우징)/,'볼트 / 하우징 속'],[/^크로스롤러 바깥 링/,/^비틀기 하우징/,'볼트'],[/^다리 모듈 예약 .* R2 다리 플랜지/,/^골반 주판/,'볼트면 y 61 (다리 플랜지 윗면 = 주판 밑면)'],[/^다리 배선/,/^다리 모듈 예약 .* R2 다리 플랜지/,'다리 플랜지 배선 구멍 Ø14 (R2c) 로 들어감'],
 [/^리니어 아래 베어링 하우징 (.)/,/^리니어 아래 (핀1|십자핀2)/,'아래 2축 피벗: 핀1(x)·십자핀2 가 하우징 아래 끝 십자 블록 속'],[/^리니어 아래 핀1/,/^리니어 아래 (클레비스 귀|받침 팔)/,'귀에 압입'],[/^리니어 아래 (클레비스 귀|받침 팔)/,/^(리니어 아래 받침 앞 막대|리니어 아래 받침 팔|아래 포크 바닥|아래 포크 팔)/,'용접'],
 [/^리니어 아래 베어링 하우징 (.)/,/^(볼스크류|리니어 벨트 덮개) /,'같은 구동기 안'],[/^리니어 벨트 덮개/,/^(리니어 감속기|리니어 브레이크|리니어 모터)/,'같은 구동기 안'],
 [/^리니어 감속기/,/^(리니어 모터|리니어 브레이크)/,'같은 구동기 안'],[/^리니어 모터/,/^리니어 브레이크/,'같은 구동기 안'],
 [/^볼스크류/,/^(너트 트러니언|나사 끝 보호관)/,'나사-너트'],[/^너트 트러니언/,/^(리니어 위 핀|나사 끝 보호관)/,'위 2축 피벗: 받침 핀(x) + 트러니언 축'],[/^리니어 위 핀/,/^(리니어 위 받침|볼스크류|배터리 케이지 옆판)/,'압입 / 핀은 너트 옆 트러니언 축까지만 (그림 단순화)'],
 [/^척추관/,/^(T\d+ 몸통|C7 몸통|위 포크 바닥)/,'덮개 / 결합'],[/^목 기둥/,/^(목 플랜지|척추관|T1 몸통|C7 몸통)/,'결합'],
 [/^배터리 케이지 옆판/,/^배터리 끝판/,'결합'],[/^리니어 위 받침/,/^(배터리 끝판|배터리 케이지 옆판)/,'볼트'],[/^셀 /,/^배터리 끝판/,'셀 접착'],
 [/^팔 플랜지/,/^어깨 예약 상자/,'플랜지는 상자의 바깥면 (hand3d 정의)'],[/^어깨 프레임 기둥/,/^팔 플랜지/,'플랜지 테두리 볼트'],[/^어깨 프레임 바닥판/,/^(어깨 프레임 기둥|배터리 케이지 옆판)/,'볼트'],[/^어깨 보 탭/,/^(어깨 예약 상자|팔 플랜지|어깨 보 )/,'볼트'],
 [/^팔 배선/,/^어깨 예약 상자/,'팔 하우징 안쪽 면 그로밋 → 플랜지 배선 구멍 Ø14 (팔 모듈 안 경로는 hand3d 몫)'],
 [/^송풍기/,/^(메인 컴퓨터|흡기 덕트 이음|배기 덕트 이음)/,'볼트 / 이음'],[/덕트 이음/,/덕트 Ø32/,'끼움'],
 [/^갈비뼈 (\d+)(.)/,/^늑연골 /,'갈비뼈-연골 이음'],[/^늑연골/,/^(늑연골|흉골)/,'연골 이음'],[/^갈비뼈/,/^(T\d+ (가로돌기|몸통)|척추관)/,'늑추 관절'],
 [/^쇄골/,/^(흉골|견갑가시)/,'관절'],[/^늑연골 1/,/^쇄골/,'흉쇄관절 부근 접촉'],[/^어깨 상자 탭/,/^(어깨 예약 상자|배터리 케이지 옆판)/,'볼트 (팔 모듈 하우징 안쪽 면)'],[/^견갑골/,/^견갑가시/,'한 부품'],[/^흉골/,/^흉골/,'한 판'],
 [/^골반 주판/,/^장골/,'결합'],[/^(리니어|팔) 배선/,/^BMS·드라이버 보드/,'커넥터'],[/^리니어 배선/,/^(리니어 모터|리니어 브레이크)/,'커넥터'],[/^장골/,/^치골/,'한 부품'],
];
function allowed(a,b){for(const [x,y] of ALLOW){if((x.test(a)&&y.test(b))||(x.test(b)&&y.test(a))){
  if(/^갈비뼈/.test(a+b)&&/^늑연골/.test(b+a)){const n=s=>{const m=s.match(/(\d+)(.)/);return m?m[1]+m[2]:'';};const ra=/^갈비뼈/.test(a)?a:b,ca=ra===a?b:a;if(n(ra)!==n(ca))continue;}
  return true;}}
  // same vertebra pieces
  const va=a.match(/^([LTC]\d+) /),vb=b.match(/^([LTC]\d+) /);if(va&&vb&&va[1]===vb[1])return true;
  return false;}
const _mw=new THREE.Matrix4(),_v=V(0,0,0),_w=V(0,0,0);
function partMat(o){if(o.dynR){o.m.updateMatrix();return new THREE.Matrix4().compose(o.m.position,o.m.quaternion,V(1,1,1)).premultiply(o.m.parent.matrixWorld);}return o.m.matrixWorld.clone();}
let CHK=null,ALLOWN=new Map();
function runChecks(opt){opt=opt||{};const stride=opt.stride||1;
  scene.updateMatrixWorld(true);
  const W=PARTS.map(o=>{const Mw=partMat(o);const inv=Mw.clone().invert();const c=o.bc.clone().applyMatrix4(Mw);return {Mw,inv,c};});
  const c={triFold:0,bandMin:9,bandMax:0,hit:[],hitN:0,maxDepth:0,skinOut:[],skinOutN:0,skinPts:0,worstGap:1e9,strainMin:9,strainMax:0,below06:0,tri:0};
  const pairs=[];
  for(let i=0;i<PARTS.length;i++)for(let j=i+1;j<PARTS.length;j++){const A=PARTS[i],B=PARTS[j];if(!!A.alt!==!!B.alt&&!opt.alt)continue;if(A.alt&&B.alt)continue;if((A.alt||B.alt)&&(A.res&&B.res))continue;
    if(W[i].c.distanceTo(W[j].c)>A.br+B.br+TOL)continue;if(A.res&&B.res)continue;if(A.inBox||B.inBox)continue; // box itself stands for its contents in C1
    if(allowed(A.name,B.name)){const k=A.name.replace(/ [우좌앞뒤]$/,'')+'↔'+B.name.replace(/ [우좌앞뒤]$/,'');ALLOWN.set(k,1);continue;}
    let depth=0;
    for(const [P,Q,wp,wq] of [[A,B,W[i],W[j]],[B,A,W[j],W[i]]]){const pts=P.pts;const M1=wp.Mw.clone().premultiply(wq.inv);
      for(let n=0;n<pts.length;n+=3*stride){_v.set(pts[n],pts[n+1],pts[n+2]).applyMatrix4(M1);const d=-sdfPart(Q,_v);if(d>depth)depth=d;if(depth>TOL&&!opt.depth)break;}
      if(depth>TOL&&!opt.depth)break;}
    if(depth>TOL){c.hit.push(A.name+'↔'+B.name+' '+f1(depth));c.hitN++;c.maxDepth=Math.max(c.maxDepth,depth);}}
  // skin: every sample of every part must be ≥ SKIN_T inside the deformed skin
  PARTS.forEach((o,i)=>{if(o.noSkin||(o.alt&&!opt.alt))return;const pts=o.pts;let bad=0,worst=1e9;const inset=o.thin?SKIN_THIN:o.res?3:SKIN_T;
    let wp=null;for(let n=0;n<pts.length;n+=3*stride){_w.set(pts[n],pts[n+1],pts[n+2]).applyMatrix4(W[i].Mw);c.skinPts++;const g=skinGapWorld(_w);
      if(g<inset)bad++;if(g-inset<worst){worst=g-inset;wp=_w.clone();}}
    if(bad){c.skinOutN+=bad;c.skinOut.push(o.name+' '+f1(worst)+(window.DBG?' @'+wp.toArray().map(f0).join(','):''));}else c.worstGap=Math.min(c.worstGap,worst);});
  // strain: triangle area ratio in the waist zone (all columns), deformed vs rest
  const pos=skinGeo.attributes.position.array,ix=skinGeo.index.array,a=V(0,0,0),b=V(0,0,0),d=V(0,0,0),ra=V(0,0,0),rb=V(0,0,0),rd=V(0,0,0);
  for(let t=0;t<(NR-1)*NT*6;t+=3){const i0=ix[t],i1=ix[t+1],i2=ix[t+2];const y=REST[3*i0+1];if(y<60||y>340)continue;
    if(FOLDV[i0]||FOLDV[i1]||FOLDV[i2]){c.triFold++;continue;}
    a.fromArray(pos,3*i0);b.fromArray(pos,3*i1);d.fromArray(pos,3*i2);ra.fromArray(REST,3*i0);rb.fromArray(REST,3*i1);rd.fromArray(REST,3*i2);
    const A0=rb.clone().sub(ra).cross(rd.clone().sub(ra)).length(),A1=b.clone().sub(a).cross(d.clone().sub(a)).length();if(A0<1e-6)continue;const r=A1/A0;
    c.tri++;if(r<0.6)c.below06++;if(r<c.strainMin){c.strainMin=r;c.sminAt=[y,Math.round((i0%NT)/NT*360)];}if(r>c.strainMax){c.strainMax=r;c.smaxAt=[y,Math.round((i0%NT)/NT*360)];}}
  // fold bands: skin length along the column inside the band (deformed arc / rest arc) — a fold keeps the length, so this should stay near 1×(uniform part)
  for(let j=0;j<NT;j++){let sd=0,sr=0;for(let i=1;i<NR;i++){const k=i*NT+j,q=k-NT;if(!(FOLDV[k]&&FOLDV[q]))continue;
      sd+=Math.hypot(pos[3*k]-pos[3*q],pos[3*k+1]-pos[3*q+1],pos[3*k+2]-pos[3*q+2]);sr+=Math.hypot(REST[3*k]-REST[3*q],REST[3*k+1]-REST[3*q+1],REST[3*k+2]-REST[3*q+2]);}
    if(sr>5){const r=sd/sr;c.bandMin=Math.min(c.bandMin,r);c.bandMax=Math.max(c.bandMax,r);}}
  if(c.bandMin>8){c.bandMin=c.bandMax=1;}
  c.strainOK=c.strainMin>=0.3&&c.strainMax<=1.6&&c.bandMin>=0.6&&c.bandMax<=1.6;
  c.lin=LINW.map(l=>l.L);c.harnLen=HARN.map(h=>h.len);c.fold=Object.assign({},FOLDINFO);
  c.bad=c.hitN+c.skinOut.length+(c.strainOK?0:1);
  CHK=c;return c;}
function renderChecks(){
  const c=CHK;const row=(ok,name,val)=>`<div><span class="${ok===true?'ok':ok===false?'bad':'warn'}">${ok===true?'통과':ok===false?'실패':'주의'}</span> ${name}: ${val}</div>`;
  const lst=a=>a.length?' ('+a.slice(0,window.FULL?99:4).join(', ')+(a.length>4&&!window.FULL?' 외 '+(a.length-4):'')+')':'';
  const nDeco=PARTS.filter(o=>o.deco).length,nRes=PARTS.filter(o=>o.res).length;
  let h=`<div class="note">등록 부품 ${PARTS.length}개 = 그려진 기구 메쉬 전부 (장식 ${nDeco}, 다른 모듈 예약 ${nRes} 포함, 무게중심 표시 2개·볼트 표시만 제외). 겹침 = 표면 표본점(${ST} mm 간격)이 상대 부품 SDF 안으로 ${TOL} mm 이상.</div>`;
  h+=row(c.hitN===0,'C1 부품끼리 겹침 (같은 프레임·다른 프레임 모두, 허용 쌍 '+ALLOW.length+'종 제외)',c.hitN+lst(c.hit));
  h+=row(c.skinOut.length===0,'C2 피부 관통: 표본점이 실제 변형 피부 안쪽 '+SKIN_T+' mm (쇄골·흉골 '+SKIN_THIN+', 예약 상자 3) 밖',c.skinOut.length+' 부품, '+c.skinOutN+'/'+c.skinPts+' 점'+lst(c.skinOut)+(c.worstGap<1e8?' · 통과 부품 최소 여유 '+f1(c.worstGap)+' mm':''));
  h+=row(c.strainOK?(c.below06?null:true):false,'C3 허리 피부 (y 60~340): 접힘 띠 밖 삼각형 면적비 (실패 <0.3 또는 >1.6, 주의 <0.6) + 접힘 띠 안 세로 길이비 (0.6~1.6)',f2(c.strainMin)+' ~ '+f2(c.strainMax)+' · <0.6 삼각형 '+c.below06+'/'+c.tri+' · 띠 안 길이비 '+f2(c.bandMin)+' ~ '+f2(c.bandMax)+' (띠 삼각형 '+c.triFold+')');
  h+=`<div class="note">접힘선 2줄 (y ${FOLD.y.join(', ')}): 최대 모인 길이 ${f1(c.fold.Emax)} mm → 주름 높이 ${f1(c.fold.Hmax)} mm. 리니어 길이 ${c.lin.map(f0).join(' / ')} mm (나사 관통형이라 길이 제한은 구성상 항상 만족 → 점검 막대에서 뺌).</div>`;
  h+=`<div class="note">검사 안 하는 것: 피부 자기교차, 볼트·나사 머리, 실리콘 실제 거동(좌굴·끼임), 동하중 휨·백래시, 다른 모듈(팔·다리·머리) 속 부품 — 예약 상자로만 대신. 허용 쌍은 '부품 · 구동기 · 가정' 에 전부 적음.</div>`;
  document.getElementById('checks').innerHTML=h;
  document.getElementById('chk').innerHTML='<b>점검</b> 겹침 '+c.hitN+' · 피부 관통 부품 '+c.skinOut.length+' · 피부 면적비 '+f2(c.strainMin)+'~'+f2(c.strainMax)+' · 문제 합 '+c.bad;
}
let lastAudit=null,lastRand=null;
function altCheck(){ // leg v2 request vs this torso (separate, not in the totals)
  const save=PARTS.filter(o=>!o.alt);const c=runChecks({alt:true,depth:true});
  const hit=c.hit.filter(h=>/다리 v2 제안/.test(h)),skin=c.skinOut.filter(h=>/다리 v2 제안/.test(h));runChecks();return {hit,skin};}
function setPose(e){Object.assign(S,{twist:0,flex:0,side:0,breath:0},e);limitPose(S);applyPose();}
function runAudit(){
  const save=Object.assign({},S);const rows=[];let tot=0;const poses=[];
  Object.keys(PRE).forEach(k=>poses.push([PRE[k][0],PRE[k][1]]));
  [{flex:50,side:25},{flex:50,side:-25},{flex:-20,side:25},{flex:-20,side:-25},{twist:35,flex:50},{twist:-35,flex:50,side:-25},{twist:35,flex:-20,side:25},
   {twist:-35,flex:-20,side:-25},{twist:35,side:25},{twist:-35,side:-25},{breath:100,flex:50},{twist:35,flex:50,side:25},{flex:25,side:25,twist:-35}]
   .forEach(e=>poses.push(['극단 '+Object.entries(e).map(([k,v])=>k+'='+v).join(','),e]));
  const hl=HARN.map(()=>[1e9,-1e9]);const iss=[];
  poses.forEach(([n,e])=>{setPose(e);const c=runChecks();if(c.bad)iss.push([n,[].concat(c.hit,c.skinOut,c.strainOK?[]:['면적비 '+f2(c.strainMin)+'~'+f2(c.strainMax)+' 띠 '+f2(c.bandMin)+'~'+f2(c.bandMax)])]);
    c.harnLen.forEach((L,i)=>{hl[i][0]=Math.min(hl[i][0],L);hl[i][1]=Math.max(hl[i][1],L);});tot+=c.bad;
    rows.push(`<tr><td>${n}</td><td>${c.hitN}</td><td>${c.skinOut.length}</td><td>${f2(c.strainMin)}~${f2(c.strainMax)}</td><td class="${c.bad?'bad':'ok'}">${c.bad}</td></tr>`+
      (c.bad?`<tr><td colspan="5" class="note">${[].concat(c.hit,c.skinOut).slice(0,6).join(' · ')}</td></tr>`:''));});
  setPose(save);runChecks();
  lastAudit={tot,n:poses.length,hl,iss};
  document.getElementById('auditOut').innerHTML=`<div class="${tot?'bad':'ok'}">점검 자세 ${poses.length}개, 문제 합계 ${tot} (겹침+피부 관통 부품+면적비 실패 모두 포함)</div><table><tr><th>자세</th><th>겹침</th><th>피부</th><th>면적비</th><th>합</th></tr>${rows.join('')}</table>`;
  updateTables();
}
function runRandom(N,stride){N=N||500;stride=stride||2;const save=Object.assign({},S);let seed=20261117;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  const r={N,stride,hit:0,skin:0,strain:0,any:0,smin:9,smax:0,ex:[],t0:Date.now()};
  for(let n=0;n<N;n++){const e={twist:-35+70*rnd(),flex:-20+75*rnd(),side:-25+50*rnd(),breath:100*rnd()};setPose(e);const c=runChecks({stride});
    if(c.hitN)r.hit++;if(c.skinOut.length)r.skin++;if(!c.strainOK)r.strain++;if(c.bad){r.any++;if(r.ex.length<6)r.ex.push(Object.values(S).map(f0).join('/')+': '+[].concat(c.hit,c.skinOut).slice(0,2).join(' · ')+(c.strainOK?'':' 면적비 '+f2(c.strainMin)+'~'+f2(c.strainMax)));}
    r.smin=Math.min(r.smin,c.strainMin);r.smax=Math.max(r.smax,c.strainMax);}
  r.sec=(Date.now()-r.t0)/1000;setPose(save);runChecks();lastRand=r;
  document.getElementById('randOut').innerHTML=`<div class="${r.any?'bad':'ok'}">무작위 ${N} 자세 (시드 고정, 표본점 ${stride}개 중 1개): 실패 자세 ${r.any} (겹침 ${r.hit} · 피부 관통 ${r.skin} · 면적비 ${r.strain}) · 면적비 ${f2(r.smin)}~${f2(r.smax)} · ${f1(r.sec)} 초</div>`+(r.ex.length?`<div class="note">예: ${r.ex.join('<br>')}</div>`:'');
  updateTables();return r;}
function runCorners(){ // real workspace-limit corners: flex {-20,-10,0,25,50} x side ±limit x twist {-lim,0,+lim} x breath {0,100} = 60 poses
  const save=Object.assign({},S);const r={n:0,any:0,hit:0,skin:0,strain:0,ex:[],pairs:{}};
  for(const f of[-20,-10,0,25,50])for(const sg of[-1,1])for(const tw of[-1,0,1])for(const b of[0,100]){setPose({flex:f,side:sg*99,twist:tw*99,breath:b});const c=runChecks();r.n++;
    if(c.hitN)r.hit++;if(c.skinOut.length)r.skin++;if(!c.strainOK)r.strain++;
    if(c.bad){r.any++;[].concat(c.hit,c.skinOut).forEach(h=>{const k=h.replace(/ -?[\d.]+$/,'');r.pairs[k]=Math.max(r.pairs[k]||0,+h.split(' ').pop()||0);});if(r.ex.length<8)r.ex.push(Object.values(S).map(f0).join('/')+': '+[].concat(c.hit,c.skinOut).slice(0,3).join(' · ')+(c.strainOK?'':' 면적비 '+f2(c.strainMin)));}}
  setPose(save);runChecks();window.lastCorner=r;
  const el=document.getElementById('cornerOut');if(el)el.innerHTML=`<div class="${r.any?'bad':'ok'}">한계 모서리 ${r.n} 자세 (굽힘 −20/−10/0/25/50 × 옆 ±한계 × 비틀기 −한계/0/+한계 × 숨 0/100): 실패 ${r.any} (겹침 ${r.hit} · 피부 ${r.skin} · 면적비 ${r.strain})</div>`+(r.ex.length?`<div class="note">${r.ex.join('<br>')}</div>`:'');
  return r;}
