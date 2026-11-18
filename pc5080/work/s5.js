
// ===== 표 =====
const tagf = s => String(s)
  .replace(/\[(가정|추정)\]/g, '<span class="as">$1</span>')
  .replace(/\[(카탈로그[^\]]*)\]/g, '<span class="cat">$1</span>');
const row = (cells, cls) => `<tr${cls ? ` class="${cls}"` : ''}>` + cells.map(c => c[1] ? `<td class="n">${tagf(c[0])}</td>` : `<td>${tagf(c[0])}</td>`).join('') + '</tr>';
const head = h => '<tr>' + h.map(x => `<th>${x}</th>`).join('') + '</tr>';

let dof = 0, motors = 0, last = '';
let tj = head(['관절','축','범위 (°)','구동기 (위치)','정격 / 피크','감속','단품 kg','모터 수','요구 (추정)','개수']);
const dofBy = {};
J.forEach(j => {
  if (j[0] !== last){ tj += `<tr class="grp"><td colspan="10">${j[0]}</td></tr>`; last = j[0]; }
  dof += j[11]; motors += j[9]*j[11]; dofBy[j[0]] = (dofBy[j[0]] || 0) + j[11];
  const sw = `<i style="display:inline-block;width:9px;height:9px;border-radius:2px;background:${TYPES[j[5]].c};margin-right:5px"></i>`;
  tj += row([[j[1]],[j[2]],[j[3]],[sw + j[4]],[j[6]],[j[7]],[j[8]],[String(j[9]),1],[j[10]],[j[11] === 2 ? '좌우 ×2' : '1']]);
});
document.getElementById('tJoint').innerHTML = tj;
document.getElementById('dofT').textContent = dof;

document.getElementById('tLink').innerHTML = head(['항목','값 (mm)','메모']) + LINKS.map(l => row([[l[0]],[l[1],1],[l[2]]])).join('');

// 구동기 개수 (종류별)
const cnt = {};
J.forEach(j => { if (j[9]) cnt[j[5]] = (cnt[j[5]] || 0) + j[9]*j[11]; });
const CNTNAME = {harm:'EYOU RHU20L-70 (어깨)', qdd:'RobStride 02 ×9 · RobStride 04 ×2 · AK80-64 ×2', cyc:'허리 비틀기 BLDC 8108', lin:'리니어 모터 (ILM50x14 ×12, maxon ×2)', srv:'XC330-M288-T', n20:'N20 100:1'};
let tc = head(['종류','모델','개수']);
for (const k in cnt) tc += row([[`<i style="display:inline-block;width:9px;height:9px;border-radius:2px;background:${TYPES[k].c};margin-right:5px"></i>` + TYPES[k].n],[CNTNAME[k]],[String(cnt[k]),1]]);
tc += row([['<b>합</b>'],['자유도 ' + dof + ' (목 ' + dofBy['목'] + ', 허리 ' + dofBy['허리'] + ', 팔 ' + (dofBy['어깨'] + dofBy['팔'] + dofBy['손']) + ', 다리 ' + dofBy['다리'] + ')'],['<b>' + motors + '</b>',1]]);
document.getElementById('tCount').innerHTML = tc;

let msum = 0;
let tm = head(['모듈','kg','계산','근거']);
MASS.forEach(m => { msum += +m[1]; tm += row([[m[0]],[m[1],1],[m[2]],[m[3]]]); });
const inT = Math.abs(msum - 50) <= 3;
tm += row([['<b>합</b>'],['<b>' + msum.toFixed(1) + '</b>',1],[inT ? '목표 47~53 안 [추정]' : '목표 밖'],['다리 범위 10.5~12.5 kg/쪽을 넣으면 전체 49.6~53.6 [추정]']]);
document.getElementById('tMass').innerHTML = tm;

const usable = 360*BATT.usable;
let tb = `<tr><td colspan="4">${tagf(BATT.spec)} · 쓸 수 있는 에너지 ${usable.toFixed(0)} Wh (BMS 차단 여유 ${Math.round((1-BATT.usable)*100)} % 뺌) <span class="as">가정</span></td></tr>`;
tb += head(['상황','평균 전력 W','시간','근거']);
BATT.rows.forEach(r => tb += row([[r[0]],[r[1] + ' [추정]',1],[(usable/+r[1]).toFixed(1) + ' h',1],[r[2]]]));
document.getElementById('tBatt').innerHTML = tb;

document.getElementById('tBus').innerHTML = head(['버스','구역','노드','노드 수','메모']) + BUS.map(b => row([[b[0]],[b[1]],[b[2]],[b[3],1],[b[4]]])).join('');
document.getElementById('busNote').innerHTML = tagf(BUSNOTE);
document.getElementById('qList').innerHTML = QS.map(q => `<li>${tagf(q)}</li>`).join('');
document.getElementById('srcList').innerHTML = SRC.map(q => `<li>${q}</li>`).join('');

document.getElementById('kpis').innerHTML = [
  [dof, '자유도 (구동 관절)'], [motors, '모터 개수'], [msum.toFixed(1) + ' kg', '질량 합 (추정, 목표 50±3)'],
  ['360 Wh', '배터리 10S2P'], [(usable/400).toFixed(1) + '~' + (usable/130).toFixed(1) + ' h', '걷기~서기 (추정)'], ['5 + 2', 'CAN-FD 버스 + TTL 버스']
].map(k => `<div class="kpi"><b>${k[0]}</b><span>${k[1]}</span></div>`).join('');
window.__ready = {dof, motors, mass: msum};
</script>
</body>
</html>
