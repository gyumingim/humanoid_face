// 수제 모터 공정 앱 — 버튼 동작 (모두 JSON POST)
async function api(url, data) {
  try {
    const r = await fetch(url, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(data)});
    const j = await r.json();
    if (!r.ok || j.error) { alert(j.error || '오류'); return null; }
    return j;
  } catch (e) { alert('서버에 연결 못 함: ' + e); return null; }
}
function val(id) { const el = document.getElementById(id); return el ? el.value : ''; }
function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
function load(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }

async function newMotor() {
  const j = await api('/api/motors', {note: val('newnote')});
  if (j) location.href = '/m/' + j.serial;
}
async function startStep(serial, step) {
  const j = await api('/api/step/start', {serial, step, operator: load('operator')});
  if (j) location.reload();
}
async function pauseRun(run_id, pause) { if (await api('/api/step/pause', {run_id, pause})) location.reload(); }
async function checkItem(run_id, item, checked) { await api('/api/step/check', {run_id, item, checked}); }
async function saveMeas(serial, step, key) {
  const v = val('v-' + key).trim();
  if (v === '') { alert('값을 넣으세요'); return; }
  const j = await api('/api/measure', {serial, step, key, value: v, source: '수동'});
  if (j) { sessionScroll(); location.reload(); }
}
async function finishRun(run_id, result) {
  const op = val('operator'); store('operator', op);
  const j = await api('/api/step/finish', {
    run_id, result, back_to: val('backto'), note: val('note'), minutes: val('minutes'),
    override: !!(document.getElementById('override') || {}).checked, operator: op
  });
  if (j) location.reload();
}
async function uploadPhoto(serial, step) {
  const f = document.getElementById('photo').files[0];
  if (!f) { alert('사진 파일을 고르세요'); return; }
  const r = await fetch('/api/photo?serial=' + encodeURIComponent(serial) + '&step=' + encodeURIComponent(step) +
    '&name=' + encodeURIComponent(f.name), {method: 'POST', headers: {'X-Upload': '1', 'Content-Type': 'application/octet-stream'}, body: f});
  const j = await r.json();
  if (!r.ok || j.error) alert(j.error || '오류'); else location.reload();
}
function sessionScroll() { try { sessionStorage.setItem('y', String(window.scrollY)); } catch (e) {} }
window.addEventListener('load', () => {
  const op = document.getElementById('operator'); if (op && !op.value) op.value = load('operator');
  try { const y = sessionStorage.getItem('y'); if (y) { window.scrollTo(0, +y); sessionStorage.removeItem('y'); } } catch (e) {}
});

// 낱말 풀이: 점선 밑줄 말을 누르거나(폰) 마우스를 올리면(PC) 풀이가 뜸
(function () {
  let tip = null, cur = null;
  function show(el) {
    if (!tip) { tip = document.createElement('div'); tip.id = 'tip'; tip.setAttribute('role', 'tooltip'); document.body.appendChild(tip); }
    tip.textContent = '';
    const b = document.createElement('b'); b.textContent = el.textContent; tip.appendChild(b);
    tip.appendChild(document.createTextNode(el.getAttribute('data-tip') || ''));
    tip.style.display = 'block';
    const r = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
    let x = Math.min(Math.max(16, r.left), window.innerWidth - w - 16);
    let y = r.bottom + 6; if (y + h > window.innerHeight - 8) y = Math.max(8, r.top - h - 6);
    tip.style.left = x + 'px'; tip.style.top = y + 'px'; cur = el;
  }
  function hide() { if (tip) tip.style.display = 'none'; cur = null; }
  document.addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('.term');
    if (t) { e.preventDefault(); e.stopPropagation(); if (cur === t) hide(); else show(t); } else hide();
  }, true);
  document.addEventListener('mouseover', e => { const t = e.target.closest && e.target.closest('.term'); if (t && matchMedia('(hover:hover)').matches) show(t); });
  document.addEventListener('mouseout', e => { const t = e.target.closest && e.target.closest('.term'); if (t && matchMedia('(hover:hover)').matches) hide(); });
  document.addEventListener('keydown', e => {
    const t = document.activeElement;
    if ((e.key === 'Enter' || e.key === ' ') && t && t.classList && t.classList.contains('term')) { e.preventDefault(); show(t); }
    if (e.key === 'Escape') hide();
  });
  window.addEventListener('scroll', hide, {passive: true});
})();
