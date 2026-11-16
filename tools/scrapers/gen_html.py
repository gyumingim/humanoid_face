import json,html
OUT='/home/karma/Documents/humanoid_face/leg_motors'
D=json.load(open(OUT+'/motors.json',encoding='utf-8')); M=D['motors']; REQ=D['req']
by={m['goodsno']:m for m in M}
e=html.escape
def won(x): return f'{x:,}원' if x is not None else '-'
def f(x,u=''): return '-' if x is None else (f'{x:g}{u}')
def mark(s):
    return ''.join(f'<span class="mk {"o" if c=="O" else "t" if c=="△" else "x"}">{c}</span>' for c in s) if s else '-'
def stockcls(s): return 'bad' if '품절' in s else ('warn' if '예약' in s or s in ('재고 1개','재고 2개') else 'ok')
SRC={'img':'상품 사양 이미지','page':'상품 페이지 글','est':'추정(출력W÷정격V)','':'사양 없음'}
P80=by['23389']; X25=by['23049']; X70=by['15491']; L80=by['14196']
alts=sorted([m for m in M if not m['leopard'] and m.get('won_per_Nm9')],key=lambda m:m['won_per_Nm9'])
leo=[m for m in M if m['leopard']]
leo_out=[m for m in leo if '아웃' in m['type']]; leo_in=[m for m in leo if '인러너' in m['type']]
def card(m,big=False,note=''):
    return f'''<article class="card{' big' if big else ''}"><a href="{e(m['url'])}" target="_blank" rel="noopener"><img src="{e(m['img'])}" alt="{e(m['name'])}" loading="lazy"></a>
<div class="cb"><h3><a href="{e(m['url'])}" target="_blank" rel="noopener">{e(m['name'])}</a></h3>
<div class="price">{won(m['price'])} <span class="st {stockcls(m['stock'])}">{e(m['stock'])}</span></div>
<dl><dt>형식</dt><dd>{e(m['type'])}</dd><dt>크기</dt><dd>{f(m['dia'])}×{f(m['len'])} mm</dd><dt>KV</dt><dd>{f(m['kv'])}</dd>
<dt>최대 전류</dt><dd>{f(m['imax'],'A')} <small>({SRC[m['imax_src']]})</small></dd><dt>무게</dt><dd>{f(m['weight'],'g')}</dd><dt>저항</dt><dd>{f(m['R'],'mΩ')}</dd>
<dt>극/슬롯</dt><dd>{e(m['poles'] or '-')}</dd><dt>전압</dt><dd>{e(m['volt'])}</dd><dt>센서</dt><dd>{e(m['sensor'])}</dd>
<dt>9:1 관절</dt><dd><b>연속 {f(m.get('jc9'))} / 순간 {f(m.get('jp9'))} N·m</b></dd><dt>관절 속도</dt><dd>{f(m.get('rpm9'))} rpm (24V, 9:1, 무부하)</dd>
<dt>①②③</dt><dd>{mark(m.get('sc9'))} <small>(9:1)</small> · {mark(m.get('sc15'))} <small>(15:1)</small></dd></dl>{note}</div></article>'''
def calc_rows(ms):
    o=[]
    for m in ms:
        if not m.get('kt'): continue
        o.append(f"<tr><td class='l'><a href='{e(m['url'])}' target='_blank' rel='noopener'>{e(m['name'])}</a><br><small>{e(m['stock'])}</small></td><td>{won(m['price'])}</td><td>{m['kv']}</td><td>{m['kt']}</td><td>{f(m['imax'])}{'*' if m['imax_src']=='est' else ''}</td><td>{m['icont']}<small> ({m['cont_by']})</small></td><td>{m['tm_cont']} / {m['tm_peak']}</td>"
                 +''.join(f"<td>{m[f'jc{G}']} / {m[f'jp{G}']}<br><small>{m[f'rpm{G}']} rpm</small></td>" for G in (6,9,15))
                 +f"<td><b>{m['won_per_Nm9']:,}</b></td></tr>")
    return '\n'.join(o)
def scn_rows(ms):
    return '\n'.join(f"<tr><td class='l'>{e(m['name'])}</td>"+''.join(f"<td>{mark(m.get(f'sc{G}'))}</td>" for G in (6,9,15))+"</tr>" for m in ms if m.get('kt'))
def cost_rows(ms):
    return '\n'.join(f"<tr><td class='l'>{e(m['name'])}</td><td>{won(m['price'])}</td><td>80,000원*</td><td>15,000원*</td><td>40,000원*</td><td><b>{won(m['joint_cost'])}</b></td><td>{won(m['joint_cost']*12)}</td></tr>" for m in ms)
leo_rows='\n'.join(f"<tr><td class='l'><a href='{e(m['url'])}' target='_blank' rel='noopener'>{e(m['name'])}</a></td><td>{e(m['type'])}</td><td>{f(m['dia'])}×{f(m['len'])}</td><td>{m['kv']}</td><td>{f(m['imax'])}{'*' if m['imax_src']=='est' else ''}</td><td>{f(m['weight'])}</td><td>{won(m['price'])}</td><td><span class='st {stockcls(m['stock'])}'>{e(m['stock'])}</span></td><td>{f(m.get('jc9'))} / {f(m.get('jp9'))}</td><td>{mark(m.get('sc9'))}</td></tr>" for m in sorted(leo,key=lambda m:m['kv']))
top=alts[:13]+[L80]
cost_ms=[P80,X25,by['23347'],X70,L80]
H=f'''<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>다리 관절 모터</title><style>
:root{{--bg:#f3f6fb;--card:#fff;--fg:#1d2530;--mut:#5d6878;--line:#dbe2ec;--band:#1f5fbf;--bandfg:#fff;--acc:#1f5fbf;--o:#1b8a4a;--t:#c27a00;--x:#c0392b;--hl:#eaf2ff}}
@media (prefers-color-scheme:dark){{:root:not([data-theme=light]){{--bg:#11161d;--card:#1a212b;--fg:#e4e9f0;--mut:#9aa6b6;--line:#2c3644;--band:#1b4a91;--bandfg:#fff;--acc:#7fb0ff;--o:#4cc47f;--t:#f0b03c;--x:#ff7a6b;--hl:#1d2b40}}}}
:root[data-theme=dark]{{--bg:#11161d;--card:#1a212b;--fg:#e4e9f0;--mut:#9aa6b6;--line:#2c3644;--band:#1b4a91;--bandfg:#fff;--acc:#7fb0ff;--o:#4cc47f;--t:#f0b03c;--x:#ff7a6b;--hl:#1d2b40}}
*{{box-sizing:border-box}}body{{margin:0;background:var(--bg);color:var(--fg);font:15px/1.6 "Malgun Gothic","Apple SD Gothic Neo",sans-serif}}
header{{background:var(--band);color:var(--bandfg);padding:18px 16px}}header h1{{margin:0;font-size:21px}}header p{{margin:4px 0 0;opacity:.85;font-size:13px}}
main{{max-width:1150px;margin:0 auto;padding:16px}}section{{background:var(--card);border:1px solid var(--line);border-radius:8px;padding:16px;margin:0 0 16px}}
h2{{margin:0 0 10px;font-size:18px;border-left:4px solid var(--acc);padding-left:8px}}a{{color:var(--acc)}}small{{color:var(--mut)}}
.verdict{{border:2px solid var(--acc);background:var(--hl)}}.verdict .big1{{font-size:19px;font-weight:bold;margin:0 0 8px}}
.grid{{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px}}.grid2{{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:14px;margin-top:12px}}
.card{{border:1px solid var(--line);border-radius:8px;overflow:hidden;background:var(--card);display:flex;flex-direction:column}}
.card img{{width:100%;aspect-ratio:1/1;object-fit:contain;background:#fff;display:block}}.card.big img{{aspect-ratio:4/3}}
.cb{{padding:10px 12px}}.cb h3{{margin:0 0 4px;font-size:15px}}.cb h3 a{{color:var(--fg);text-decoration:none}}.price{{font-weight:bold;font-size:16px;margin-bottom:6px}}
dl{{display:grid;grid-template-columns:auto 1fr;gap:2px 10px;margin:0;font-size:13px}}dt{{color:var(--mut)}}dd{{margin:0}}
.st{{font-size:12px;font-weight:normal;padding:1px 6px;border-radius:10px;border:1px solid}}.st.ok{{color:var(--o)}}.st.warn{{color:var(--t)}}.st.bad{{color:var(--x)}}
.mk{{display:inline-block;width:20px;text-align:center;font-weight:bold}}.mk.o{{color:var(--o)}}.mk.t{{color:var(--t)}}.mk.x{{color:var(--x)}}
.tw{{overflow-x:auto}}table{{border-collapse:collapse;width:100%;font-size:13px}}th,td{{border:1px solid var(--line);padding:5px 6px;text-align:center;vertical-align:middle}}th{{background:var(--hl)}}td.l{{text-align:left}}
ul{{margin:6px 0;padding-left:20px}}.note{{color:var(--mut);font-size:13px}}code{{background:var(--hl);padding:0 4px;border-radius:3px}}
</style></head><body>
<header><h1>휴머노이드 다리 관절용 모터 — 알시뱅크 조사</h1><p>알시뱅크(rcbank.co.kr) 직접 수집 · 2026-11-16 · 레오파드 전 제품 {len(leo)}종 + 다른 브랜드 저KV 대형 아웃러너</p></header><main>
<section class="verdict"><h2>결론</h2>
<p class="big1">레오파드로 다리 관절은 사실상 안 됩니다. 저KV 대형 아웃러너인 <b>T-MOTOR P80 III 100KV</b>나 <b>DUALSKY XM9025HD-6 120KV</b>에 9:1~15:1 감속기를 다는 쪽을 권합니다.</p>
<ul><li>레오파드 {len(leo)}종 가운데 {len(leo)-1}종이 KV 270 이상입니다. RC카·보트용 인러너(LBP, KV 1000~4050)와 비행기용 소형 아웃러너가 대부분입니다. 그나마 쓸 만한 <b>LC8072-11T 160KV</b>는 <b>재고가 1개</b>뿐이고 1.09kg에 길이 72mm라 관절 여러 개를 만들 수 없습니다.</li>
<li>키 80cm·8kg(①)은 아래 추천 모터에 9:1이면 연속 토크로 충분합니다(O). 키 120cm·25kg(②)은 15:1에서 <b>순간 토크로만</b> 됩니다(△). 키 160cm·50kg(③)은 이 판매처의 어떤 모터에 15:1을 달아도 안 됩니다(X).</li>
<li>알시뱅크에서는 <b>ODrive/ODESC 드라이버와 자석 엔코더(AS5047·MT6701 등)를 팔지 않습니다</b>. 모터만 여기서 사고 나머지는 다른 곳에서 사야 합니다. 이 모터들은 모두 <b>홀센서가 없는 센서리스</b>라서 자석 엔코더가 꼭 필요합니다.</li></ul>
<div class="grid2">{card(P80,True,'<p class="note">1순위. 재고가 넉넉해 12개를 맞추기 쉽습니다. 납작한 91.6×43mm 팬케이크형이고 36N42P(21극쌍)라 FOC로 저속을 부드럽게 돌리기 좋습니다. 저항 48mΩ, 635g.</p>')}
{card(X25,True,'<p class="note">가격 대비 토크 최상위권(재고 8개). 저항 36mΩ에 30초 112A까지 버팁니다. 대신 1.0kg·길이 64mm로 무겁고 길쭉해서 무릎·고관절 피치 같은 큰 관절에만 맞습니다.</p>')}</div>
<p class="note">작은 로봇(①)을 싸게 만든다면 <b>DUALSKY XM7015HD-11 150KV</b>({won(X70['price'])}, 재고 2개)도 됩니다. 다만 9:1에선 연속 6.2N·m라 15:1을 쓰세요.</p></section>

<section><h2>관절 요구 토크(무릎 기준)</h2>
<p>T ≈ 2 × m × 9.81 × (0.25 × 키) × 0.26 — 한 발 지지, 무릎 30° 굽힘, 동적 여유 2배</p>
<div class="tw"><table><tr><th>시나리오</th><th>키·몸무게</th><th>필요 토크</th><th>판정 기준</th></tr>
<tr><td>①</td><td>80cm · 8kg</td><td><b>{REQ['①']} N·m</b></td><td rowspan="3" class="l"><span class="mk o">O</span> 관절 연속 토크 ≥ 필요<br><span class="mk t">△</span> 순간(피크) 토크로만 가능<br><span class="mk x">X</span> 피크로도 부족</td></tr>
<tr><td>②</td><td>120cm · 25kg</td><td><b>{REQ['②']} N·m</b></td></tr><tr><td>③</td><td>160cm · 50kg</td><td><b>{REQ['③']} N·m</b></td></tr></table></div>
<p class="note">③은 102N·m입니다. 3D프린트 유성·사이클로이드 감속기가 실제로 버티는 토크(대략 수십 N·m)를 넘기 때문에 모터와 상관없이 금속 감속기나 더 큰 모터 두 개를 묶는 구조가 필요합니다.</p></section>

<section><h2>로봇 관절에 맞는 모터 고르는 법</h2><ul>
<li><b>토크 ∝ 1/KV.</b> 같은 전류에서 KV 100 모터는 KV 2000 모터보다 토크가 20배 큽니다. KV가 높으면 같은 토크를 내는 데 전류가 몇십 배 들고, 그만큼 I²R 발열과 드라이버 부담이 커집니다.</li>
<li><b>지름이 클수록 유리합니다.</b> 토크는 대략 지름² × 적층 길이에 비례합니다. 납작하고 큰 아웃러너(80~100mm)가 감속비를 낮게 가져갈 수 있어(6~15:1) 백드라이브가 되고 충격에도 강합니다. MIT Cheetah나 ODrive 로봇이 8108·P80 같은 드론 모터를 쓰는 이유입니다.</li>
<li><b>극수가 많을수록 좋습니다</b>(24N28P, 36N42P 등). 코깅이 적고 저속 FOC가 매끄럽습니다. 레오파드 인러너는 4극이라 불리합니다.</li>
<li><b>센서:</b> 여기 나온 모터는 모두 센서리스입니다. 정지 상태에서 토크를 내야 하는 관절에는 센서리스 기동이 안 되므로 자석 엔코더(14비트 이상)를 축 끝에 붙여야 합니다.</li>
<li><b>드론 모터 정격의 함정:</b> 상품 페이지의 최대 전류는 프로펠러 바람으로 식힐 때 값입니다. 바람 없는 관절 안에서는 그 <b>30~40%</b>만 연속으로 쓴다고 보고 계산했습니다(아래 가정).</li></ul></section>

<section><h2>후보 카드 (가격 대비 9:1 관절 연속 토크 순)</h2><div class="grid">
{''.join(card(m) for m in top)}</div></section>

<section><h2>계산 표</h2>
<p class="note">Kt = 8.27/KV. 연속 전류는 최대 전류의 35%로 잡았고, 저항을 아는 모터는 동손 40W를 넘지 않게 낮췄습니다(괄호에 기준 표시). 피크 전류는 min(최대 전류, 드라이버 60A)입니다. 관절 토크 = 모터 토크 × G × 0.85, 관절 속도 = KV×24V÷G(무부하). *표 최대 전류는 출력W÷정격V로 낸 추정치입니다.</p>
<div class="tw"><table><tr><th rowspan="2">모델</th><th rowspan="2">가격</th><th rowspan="2">KV</th><th rowspan="2">Kt<br>N·m/A</th><th rowspan="2">최대<br>A</th><th rowspan="2">연속<br>A</th><th rowspan="2">모터 토크<br>연속/피크</th><th colspan="3">관절 토크 연속/피크 (N·m) · 속도</th><th rowspan="2">원/N·m<br>(9:1 연속)</th></tr>
<tr><th>6:1</th><th>9:1</th><th>15:1</th></tr>{calc_rows(alts+[L80])}</table></div></section>

<section><h2>시나리오별 판정 (①②③ 순)</h2><div class="tw"><table><tr><th>모델</th><th>6:1</th><th>9:1</th><th>15:1</th></tr>{scn_rows(alts+[L80])}</table></div>
<p class="note">②를 연속(O)으로 하려면 U11 90KV나 P80 III급 모터에 감속비 약 25:1이 필요하거나, 모터 두 개를 한 관절에 물려야 합니다. 대신 감속비를 높이면 백드라이브와 충격 흡수가 나빠집니다.</p></section>

<section><h2>관절 하나당 비용(추정)</h2><div class="tw"><table><tr><th>모터</th><th>모터(알시뱅크)</th><th>드라이버</th><th>엔코더</th><th>베어링·볼트·필라멘트</th><th>관절당</th><th>다리 12관절</th></tr>{cost_rows(cost_ms)}</table></div>
<p class="note">*알시뱅크에서 팔지 않는 품목이라 시세를 어림한 값이고, 이번에 확인하지 않았습니다. 드라이버는 ODESC 3.6급 단축(1모터) 약 8만 원으로 잡았습니다. 2축 ODrive 3.6 클론을 두 관절에 나눠 쓰면 비슷하거나 조금 쌉니다. 엔코더는 AS5047P/MT6701 보드, 감속기 쪽은 사이클로이드·유성 감속기용 큰 박형 베어링 1~2개에 필라멘트를 더했습니다. 모든 관절을 큰 모터로 만들 필요는 없습니다. 발목 롤·고관절 요는 XM7015HD급 작은 모터로 낮춰 비용을 줄일 수 있습니다.</p></section>

<section><h2>레오파드 전 제품 — 왜 안 되나</h2>
<p>알시뱅크에서 “leopard”로 검색해 나온 69개 가운데 모터 {len(leo)}종입니다(나머지는 마운트·샤프트·수냉 자켓·프롭 어댑터). 레오파드 전용 분류는 따로 없고, 모터는 비행기 모터·보트 모터 분류에 섞여 있습니다.</p>
<ul><li><b>보트용 인러너 LBP 시리즈 {len(leo_in)}종</b>(KV 1000~4050, 4극): Kt가 0.002~0.008이라 60A를 넣어도 모터 토크가 0.1~0.5N·m입니다. 관절에 쓰려면 감속비가 100:1을 넘어야 해서 백드라이브가 안 되고 소음·발열이 큽니다. 대부분 품절이기도 합니다.</li>
<li><b>비행기용 LC 아웃러너 {len(leo_out)}종</b>: 28~50mm 소형은 KV 480~1880입니다. LC6362(270·350KV)는 품절이고, LC6362-4T(540KV)는 KV가 너무 높습니다. <b>LC8072-11T 160KV</b>만 후보인데 재고가 1개라 관절 하나 시험용으로만 쓸 수 있습니다.</li></ul>
<details><summary>레오파드 모터 {len(leo)}종 표 펼치기</summary><div class="tw"><table><tr><th>모델</th><th>형식</th><th>지름×길이</th><th>KV</th><th>최대A</th><th>무게g</th><th>가격</th><th>재고</th><th>9:1 관절 N·m<br>연속/피크</th><th>①②③</th></tr>{leo_rows}</table></div></details></section>

<section><h2>짐벌 모터는?</h2><p>알시뱅크의 짐벌 모터는 DUALSKY XM5010GB·XM5015GB·XM7015GB(8.8만~13.2만 원)뿐입니다. 저항이 9~16Ω이고 허용 전류가 1.8~2.9A라 토크가 작습니다. 24V를 걸어도 전류가 2A 안팎이라 다리 관절에는 부족합니다. KV 표기도 없거나 의심스러워서(XM5010GB가 ‘390KV’로 적혀 있음) 계산에서 뺐습니다. 손목·머리처럼 가벼운 관절이라면 검토해 볼 만합니다.</p></section>

<section><h2>확인 못 한 것</h2><ul>
<li>T-MOTOR U8 LITE·U10 II·U11·MN1010·MN801S·P80(120KV)·8012·6007 II·MN5008, HOBBYWING 5230SL은 최대 전류·무게·저항이 상품 사양 이미지에만 있어서 다 읽지 못했습니다. 최대 전류는 <b>출력W÷정격전압</b>으로 추정했습니다(표의 *). 직접 읽은 것은 P80 III 100KV, MN805S 120KV, U8 II 100KV, DUALSKY XM90/70 HD 시리즈입니다.</li>
<li>EMAX GT5345·HOBBYWING 5230SL은 저항을 몰라 발열 제한을 걸지 못했고, 둘 다 재고가 1개라 다리 전체용으로는 맞지 않습니다. 5230SL이 아웃러너인지도 페이지에서 확인하지 못했습니다.</li>
<li>예약판매(해외 발주) 품목은 입고 시기를 모릅니다.</li>
<li>드라이버·엔코더·베어링 가격은 알시뱅크에 없어 어림값입니다. 드라이버 피크 60A도 가정입니다. ODESC/ODrive 3.6 클론마다 다릅니다.</li>
<li>실제 연속 토크는 감속기 하우징의 방열에 크게 좌우됩니다. 35%·40W는 보수적으로 잡은 값이니 시제품 한 개로 온도를 재 보고 확정하세요.</li></ul></section>

<section><h2>자료</h2><p><a href="motors.tsv">motors.tsv</a> · <a href="motors.json">motors.json</a>: 모든 후보의 원자료와 계산값입니다. 가정: 감속기 효율 {D['assumptions']['eff']}, 24V, 드라이버 피크 {D['assumptions']['driver_peak_A']}A, 연속 = 최대 전류×{D['assumptions']['cont_ratio']}(저항을 알면 동손 40W 상한).</p></section>
</main></body></html>'''
open(OUT+'/index.html','w',encoding='utf-8').write(H)
print(len(H))
