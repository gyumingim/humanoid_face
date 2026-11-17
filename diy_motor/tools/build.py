"""diy_motor 페이지 생성: python3 -I build.py"""
import json, os, html
T = os.path.dirname(os.path.abspath(__file__))
OUT = '/home/karma/Documents/humanoid_face/diy_motor'
exec(open(os.path.join(T, 'parts_def.py'), encoding='utf-8').read())
A = json.load(open(os.path.join(T, '..', 'ali_all.json'), encoding='utf-8'))
E = html.escape
won = lambda v: f'{v:,}원'

def img_for(fid):
    for ext in ('jpg', 'gif', 'png', 'webp'):
        p = f'img/{fid}.{ext}'
        if os.path.exists(os.path.join(OUT, p)) and os.path.getsize(os.path.join(OUT, p)) > 3000:
            return p
    return ''

rows = []  # parts.json
for d in KR:
    r = dict(d); r['region'] = '국내'; r['img'] = img_for(d['id']); rows.append(r)

def ali_row(pid, cat, **kw):
    a = A[pid]
    r = dict(id='ali_' + pid, region='알리', cat=cat, shop='AliExpress', name=a['title'], price=a['price'],
             unit='최저 옵션', sold=a['sold'], url=a['url'], img_url=a['img_url'], img=img_for('ali_' + pid),
             ship='해외(배송비·기간 미확인)')
    r.update(kw); return r

for pid, m in ALI_STATOR: rows.append(ali_row(pid, '스테이터', **m))
for pid, g, sz, fit in ALI_MAG: rows.append(ali_row(pid, '자석', grade=g, spec=sz, fit=fit))
for pid, sp in ALI_WIRE: rows.append(ali_row(pid, '동선', spec=sp))
for pid, sp in ALI_BEAR: rows.append(ali_row(pid, '베어링', spec=sp))
for pid, sp in ALI_ROTOR: rows.append(ali_row(pid, '로터·참고', spec=sp))

json.dump(dict(date='2026-11-17', note='알리 가격 = 검색 목록의 "가장 싼 옵션" 가격(원화, 배송비 별도). 국내 가격 = VAT 포함 판매가.', parts=rows),
          open(os.path.join(OUT, 'parts.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
keys = ['region', 'cat', 'shop', 'name', 'price', 'unit', 'spec', 'fit', 'od', 'idd', 'h', 'slots', 'poles', 'grade', 'sold', 'ship', 'url', 'img']
with open(os.path.join(OUT, 'parts.tsv'), 'w', encoding='utf-8') as f:
    f.write('\t'.join(keys) + '\n')
    for r in rows:
        f.write('\t'.join(str(r.get(k, '') if r.get(k) is not None else '').replace('\t', ' ') for k in keys) + '\n')

R = {r['id']: r for r in rows}

def card(r, extra=''):
    im = r['img']
    pic = f'<img src="{im}" alt="{E(r["name"][:60])}" loading="lazy">' if im else '<div class="noimg">사진 못 받음</div>'
    dl = ''
    def add(k, v):
        nonlocal dl
        if v not in (None, ''): dl += f'<dt>{k}</dt><dd>{v}</dd>'
    if r['cat'] == '스테이터':
        add('바깥 지름', f'{r["od"]} mm'); add('안 지름', f'{r["idd"]} mm' if r.get('idd') else '<small>미확인</small>')
        add('적층 두께', f'{r["h"]} mm'); add('슬롯', f'{r["slots"]}' if r.get('slots') else '<small>표기 없음</small>')
        add('극 수', E(r['poles'])); add('재질', E(r['mat']))
    else:
        add('등급', r.get('grade')); add('규격', E(r.get('spec', ''))); add('쓰임', E(r.get('fit', '')))
    add('배송', E(r['ship'])); add('판매량', E(r.get('sold', '')))
    so = ' <span class="st bad">품절</span>' if r.get('soldout') else ''
    note = f'<p class="note">{E(r["note"])}</p>' if r.get('note') else ''
    return (f'<article class="card"><a href="{E(r["url"])}" target="_blank" rel="noopener">{pic}</a><div class="cb">'
            f'<div class="tag">{E(r["shop"])}</div><h3><a href="{E(r["url"])}" target="_blank" rel="noopener">{E(r["name"][:90])}</a></h3>'
            f'<div class="price">{won(r["price"])} <small>/ {E(r["unit"])}</small>{so}</div><dl>{dl}</dl>{note}{extra}</div></article>')

def grid(cat, region):
    return '<div class="grid">' + ''.join(card(r) for r in rows if r['cat'] == cat and r['region'] == region) + '</div>'

# ---- 1세트 비용 (10010 기준 / 8110 기준) ----
st10 = R['ali_1005005430444022']['price']; st8 = R['ali_1005001973461853']['price']
EST_BI, EST_PR, EST_MS = 20000, 3000, 5000
kr10 = [('스테이터 10010 (국내 없음 → 알리 T10)', st10, '알리'),
        ('자석 엘레파츠 15×6.5×3 × 44개(2개 여유)', 660 * 44, ''),
        ('에나멜동선 0.5mm 1롤 (디바이스마트)', 30800, ''),
        ('베어링 6806ZZ × 2 (디바이스마트)', 3960 * 2, ''),
        ('백아이언 철 링 (국내 매물 못 찾음 → 철공소 가공 추정)', EST_BI, '추정'),
        ('3D 프린트 로터 벨·마운트 (필라멘트 약 100g)', EST_PR, '추정'),
        ('축·볼트·접착제 등', EST_MS, '추정'),
        ('국내 배송비 (디바이스마트 2,700 + 엘레파츠 약 3,000)', 5700, '추정')]
al10 = [('스테이터 T10 10010 (36슬롯, 100/78mm)', st10, ''),
        ('자석 N52 15×5×2 × 42개 (묶음 수량 미확인)', 15000, '추정'),
        ('에나멜동선 500g 롤', R['ali_1005010157248758']['price'], ''),
        ('베어링 6806ZZ 2개입', R['ali_1005008721513828']['price'], ''),
        ('백아이언 철 링 (알리에서도 맞는 크기 못 찾음 → 가공 추정)', EST_BI, '추정'),
        ('3D 프린트', EST_PR, '추정'),
        ('축·볼트·접착제 등', EST_MS, '추정'),
        ('해외 배송비', 0, '미확인')]
kr8 = [('스테이터 8110 (알리)', st8), ('자석 디바이스마트 10×5×2 × 44개', 330 * 44), ('동선 0.5mm', 30800), ('베어링 6806ZZ×2', 7920),
       ('백아이언(추정)', EST_BI), ('3D 프린트(추정)', EST_PR), ('잡자재(추정)', EST_MS), ('배송(디바이스마트)', 2700)]
al8 = [('스테이터 8110', st8), ('자석 N52 10×5×2 ×42(추정)', 12000), ('동선 500g', R['ali_1005010157248758']['price']), ('베어링 2개입', 8230),
       ('백아이언(추정)', EST_BI), ('3D 프린트(추정)', EST_PR), ('잡자재(추정)', EST_MS)]
S = lambda L: sum(x[1] for x in L)
K10, A10, K8, A8 = S(kr10), S(al10), S(kr8), S(al8)

def cost_table(L):
    tr = ''.join(f'<tr><td class="l">{E(n)}</td><td>{won(v) if v else "—"}</td><td>{("<small>" + E(t) + "</small>") if t else ""}</td></tr>' for n, v, t in L)
    return f'<div class="tw"><table><thead><tr><th>부품</th><th>값</th><th>비고</th></tr></thead><tbody>{tr}<tr class="sum"><td class="l">합계</td><td>{won(S(L))}</td><td></td></tr></tbody></table></div>'

stator_tbl = ''.join(
    f'<tr{" class=hl" if r.get("pick") else ""}><td class="l"><a href="{E(r["url"])}" target="_blank" rel="noopener">{E(r["name"][:60])}</a></td><td>{r["od"]}</td><td>{r.get("idd") or "?"}</td><td>{r["h"]}</td><td>{r.get("slots") or "?"}</td><td>{won(r["price"])}</td><td>{E(r.get("sold") or "")}</td></tr>'
    for r in sorted([r for r in rows if r['cat'] == '스테이터'], key=lambda r: (r['od'], r['h'], r['price'])))

mag_tbl = (
    '<tr><td>디바이스마트 🇰🇷</td><td>미표기</td><td>10×5×2 사각</td><td>330원</td><td>44개 14,520원</td><td>8110</td><td>국내</td><td><a href="https://www.devicemart.co.kr/goods/view?no=15397" target="_blank" rel="noopener">링크</a></td></tr>'
    '<tr><td>엘레파츠(정우자석) 🇰🇷</td><td>미확인</td><td>15×6.5×3 사각</td><td>660원</td><td>44개 29,040원</td><td>10010</td><td>국내</td><td><a href="https://www.eleparts.co.kr/goods/view?no=13837" target="_blank" rel="noopener">링크</a></td></tr>'
    '<tr><td>메카솔루션 🇰🇷</td><td>미표기</td><td>20×5×2 사각</td><td>1,320원</td><td>품절</td><td>8120</td><td>국내</td><td><a href="https://mechasolution.com/goods/goods_view.php?goodsNo=542240" target="_blank" rel="noopener">링크</a></td></tr>'
    + ''.join(f'<tr><td>알리 🌏</td><td>{g}</td><td>{E(sz)}</td><td><small>최저 옵션</small> {won(A[p]["price"])}</td><td><small>묶음 수량 미확인</small></td><td>{E(fit[:14])}</td><td>해외</td><td><a href="{A[p]["url"]}" target="_blank" rel="noopener">링크</a></td></tr>'
              for p, g, sz, fit in ALI_MAG))

CSS = open(os.path.join(T, 'style.css'), encoding='utf-8').read()
H = f'''<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>DIY 관절 모터 부품</title><style>{CSS}</style></head><body>
<header><h1>DIY 관절 모터(BLDC 아웃러너) 부품 조사</h1><p>스테이터 사서 직접 감기 · 로터는 3D 프린트 + 철 링 + 네오디뮴 · 2026-11-17 쇼핑몰 직접 수집</p></header>
<main>
<section class="verdict"><h2>결론</h2>
<p class="big1">국내에서는 아웃러너용 스테이터 단품을 <u>못 찾았습니다</u>. 스테이터만 알리에서 사고, 자석·동선·베어링은 국내에서 사는 게 현실적입니다.</p>
<ul>
<li><b>살 만한 스테이터</b> (모두 알리): ① <b>T10 10010</b> 바깥 100 / 안 78mm, 36슬롯, 16,935원~ (사진에 치수 있음, 관절용 1순위) ② <b>10020 36N42P</b> 바깥 100, 적층 20mm, 28,200원~ (토크 약 2배) ③ <b>8110 36N40P</b> 81×10mm, 11,650원~ (가장 싼 연습용, P80과 겉지름 비슷).</li>
<li><b>1세트 비용(10010 기준, 추정 포함)</b>: 국내 위주 <b>약 {K10//1000}천원</b> · 알리 위주 <b>약 {A10//1000}천원 + 해외 배송비</b>. 8110 기준이면 국내 위주 약 {K8//1000}천원 · 알리 위주 약 {A8//1000}천원.</li>
<li><b>완성품과 비교</b>: T-MOTOR P80 III 323,100원, DUALSKY XM9025HD-6 268,000원 → DIY는 <b>약 1/3 값</b>. 단 손으로 감으면 코일을 꽉 못 채워 같은 크기 완성품보다 <b>10~30% 약할 것(추정)</b>이고, 철 링 가공·자석 붙이기·권선에 시간이 많이 듭니다.</li>
<li><b>구리선 값</b>: 국내 디바이스마트 에나멜동선 0.5·0.7·1.0mm 각 <b>30,800원/롤</b>(롤 무게는 페이지에 없음). 알리 500g 롤 <b>15,049원~</b>, 300g 7,553원~, 1kg 37,185원~. 모터 1개에 0.5mm 선 약 75m ≈ <b>150g 정도(추정)</b>라 500g 롤이면 2~3개 감습니다.</li>
<li><b>자석 1개분</b>: 국내 최저 디바이스마트 10×5×2 × 44개 = <b>14,520원</b>(8110용), 엘레파츠 15×6.5×3 × 44개 = <b>29,040원</b>(10010용). 알리 N52는 목록 가격이 "가장 싼 옵션"이라 몇 개 묶음인지 확인 못 함 → 표에 그대로 표시.</li>
</ul></section>

<section><h2>크기 고르는 법 (쉬운 설명)</h2>
<ul>
<li>이름 "8110" = 바깥 지름 81mm × 적층 두께 10mm. 토크는 대략 <b>지름² × 두께</b>에 비례 → 8110을 1로 보면 8120 ≈ 2, 10010 ≈ 1.5, 10020 ≈ 3 (추정).</li>
<li>36슬롯 + <b>42극</b>(36N42P)이 P80 III와 같은 조합. 극이 많을수록 KV가 낮고 토크가 큼. 알리 8108/8110 완성 모터가 85~100KV로 팔리므로 같은 스테이터를 감으면 <b>KV 80~100</b>이 나올 수 있음(감는 횟수로 조절, 많이 감을수록 KV↓).</li>
<li>자석 크기: 42극이면 자석 하나 폭 ≈ (π × 로터 안지름) ÷ 42 보다 약간 작게. 지름 81 → 약 6.1mm 간격 → <b>폭 5mm</b>, 지름 100 → 약 7.5mm 간격 → <b>폭 6~7mm</b>. 길이는 적층 두께 이상, 두께 2~3mm.</li>
<li>백아이언(철 링): 안지름 = 스테이터 지름 + 0.5~1mm(공기 틈) + 자석 두께×2, 두께 2.5~3mm 이상 무른 철(S45C·SS400 파이프). 8110이면 안지름 약 86mm·바깥 약 92mm(P80 III 91.6mm와 비슷), 10010이면 안지름 약 107mm·바깥 약 113mm. 3D 프린트 벨은 이 링을 잡아주는 틀.</li>
<li>베어링: 스테이터 가운데 구멍(T10은 78mm)에 3D 프린트/알루미늄 허브를 넣고 6806(30×42×7) 2개로 축을 잡는 구성이 무난.</li>
</ul></section>

<nav class="tabs"><a href="#kr">🇰🇷 국내 배송</a><a href="#ali">🌏 알리익스프레스(해외 배송)</a><a href="#mag">자석 값 비교</a><a href="#stbl">스테이터 표</a></nav>

<section id="kr"><h2>🇰🇷 국내 배송</h2>
<p class="note">조사한 곳: 디바이스마트, 알시뱅크, 엘레파츠, 메카솔루션, 모터뱅크. 쿠팡(403)·네이버쇼핑(418)·G마켓(403)은 막혀서, 11번가는 화면이 자바스크립트라 못 읽음.</p>
<h3>스테이터 — 못 찾음</h3>
<p>국내 몰에서 "스테이터·고정자·규소강판·BLDC 스테이터"로 찾으면 <b>전동공구(그라인더·드릴) 교체용 고정자</b>만 나옵니다(브러시 모터용이라 쓸 수 없음). 아웃러너 BLDC 스테이터 단품은 한 곳도 없었습니다.</p>
<h3>국내 위주 1세트 (10010 기준)</h3>{cost_table(kr10)}
<p class="note">8110 기준 국내 위주: {" + ".join(f"{n} {won(v)}" for n, v in kr8)} = <b>{won(K8)}</b></p>
<h3>자석</h3>{grid("자석", "국내")}
<h3>에나멜 동선</h3>{grid("동선", "국내")}
<h3>베어링</h3>{grid("베어링", "국내")}
<h3>백아이언 링·로터 벨</h3><p>국내 몰에서 맞는 철 링·로터 벨 단품은 못 찾았습니다. 철 파이프(바깥 92~113mm, 두께 3mm)를 철공소/선반에서 잘라 쓰는 걸 가정했고 값(2만원)은 <b>추정</b>입니다.</p>
</section>

<section id="ali"><h2>🌏 알리익스프레스 (해외 배송)</h2>
<p class="note">가격은 검색 목록의 <b>"가장 싼 옵션"</b> 원화 가격입니다(다른 두께·수량 옵션은 더 비쌀 수 있음). 상품 페이지가 자바스크립트라 옵션별 가격·배송비·배송 기간은 확인 못 했습니다.</p>
<h3>알리 위주 1세트 (10010 기준)</h3>{cost_table(al10)}
<p class="note">8110 기준 알리 위주: {" + ".join(f"{n} {won(v)}" for n, v in al8)} = <b>{won(A8)}</b> + 해외 배송비</p>
<p><b>국내 vs 알리</b>: 10010 기준 국내 위주 {won(K10)} vs 알리 위주 {won(A10)}(+배송비) → 차이 약 {abs(K10 - A10)//1000}천원. 차이는 주로 구리선(국내 30,800 vs 알리 15,049)과 자석에서 나고, 국내는 며칠, 알리는 배송 기간 미확인(보통 더 오래 걸림).</p>
<h3>스테이터</h3>{grid("스테이터", "알리")}
<h3>자석 (N52 위주)</h3>{grid("자석", "알리")}
<h3>에나멜 동선</h3>{grid("동선", "알리")}
<h3>베어링</h3>{grid("베어링", "알리")}
<h3>로터·참고</h3>{grid("로터·참고", "알리")}
</section>

<section id="mag"><h2>자석 값 비교 (국내 vs 알리)</h2>
<div class="tw"><table><thead><tr><th>판매처</th><th>등급</th><th>모양·크기(mm)</th><th>개당</th><th>모터 1개분</th><th>맞는 스테이터</th><th>배송</th><th>링크</th></tr></thead><tbody>{mag_tbl}</tbody></table></div>
<p class="note">모터 1개분 = 42극 + 여유 2개. 국내 최저는 디바이스마트 14,520원(8110용), 10010용은 엘레파츠 29,040원. 알리는 묶음 수량을 못 읽어 "모터 1개분"을 확정하지 못했습니다(1세트 표에는 1만2천~1만5천원으로 <b>추정</b>해 넣음). 아크(곡면) 자석 세트는 국내·알리 검색 목록 모두에서 크기 맞는 걸 못 찾아 평평한 사각 자석 기준으로 계산했습니다.</p>
</section>

<section id="stbl"><h2>스테이터 전체 표 (알리, 70~120mm)</h2>
<div class="tw"><table><thead><tr><th>상품</th><th>바깥 mm</th><th>안 mm</th><th>적층 mm</th><th>슬롯</th><th>최저 옵션가</th><th>판매량</th></tr></thead><tbody>{stator_tbl}</tbody></table></div>
<p class="note">색칠한 줄 = 추천. 규소강판 두께(0.2/0.35mm 등)는 모든 매물에서 표기 없음/확인 못 함. 같은 크기 다른 매물도 많아(10010만 10개 이상) 가장 싼·정보 많은 것만 골랐습니다.</p>
</section>

<section><h2>완성품과 비교 (추정)</h2>
<div class="tw"><table><thead><tr><th></th><th>값</th><th>크기</th><th>모터 토크 연속/순간</th></tr></thead><tbody>
<tr><td class="l">T-MOTOR P80 III 100KV (완성품)</td><td>323,100원</td><td>Φ91.6×43</td><td>1.74 / 4.96 N·m</td></tr>
<tr><td class="l">DUALSKY XM9025HD-6 (완성품)</td><td>268,000원</td><td>Φ89×64</td><td>1.88 / 4.13 N·m</td></tr>
<tr><td class="l">DIY 8110 (적층 10)</td><td>약 {K8//1000}천원</td><td>Φ약 92</td><td>약 0.7~1.0 / 2~2.5 N·m <small>(추정)</small></td></tr>
<tr><td class="l">DIY 10010 (적층 10)</td><td>약 {K10//1000}천원</td><td>Φ약 113</td><td>약 1.1~1.5 / 3~3.5 N·m <small>(추정)</small></td></tr>
<tr><td class="l">DIY 10020 (적층 20)</td><td>약 {(K10 + 11265 + 29040)//1000}천원 <small>(자석 2배)</small></td><td>Φ약 113</td><td>약 2~2.8 / 5~6 N·m <small>(추정)</small></td></tr>
</tbody></table></div>
<p class="note">DIY 토크는 "지름²×두께" 비례와 손권선 손해(−10~30%)로 어림한 값이라 실제와 많이 다를 수 있습니다. 엔코더(AS5047 등)·드라이버는 위 비용에 없습니다.</p>
</section>

<section><h2>확인 못 한 것</h2><ul>
<li>알리 상품별 옵션 가격(두께·수량), 배송비, 배송 기간 — 상품 페이지가 자바스크립트라 못 읽음.</li>
<li>스테이터 규소강판 두께, 대부분의 안지름(T10 10010의 78mm, 8120의 58.5mm만 확인).</li>
<li>국내 에나멜동선 롤 무게, 국내 자석 등급(N35/N52) — 페이지에 표기 없음, 엘레파츠 상세는 403.</li>
<li>아크 자석 세트·맞는 크기 철 링(백아이언) 판매처 — 국내·알리 검색 목록에서 못 찾음.</li>
<li>쿠팡·네이버·G마켓·11번가 — 자동 접근이 막혀서 조사 못 함.</li>
<li>알리 상품 사진 일부("사진 못 받음" 카드) — 알리 이미지 서버가 반복 요청을 막아(429) 못 받음. 링크를 누르면 상품 페이지에서 볼 수 있음.</li>
</ul></section>
</main></body></html>'''
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(H)
print('ok', len(rows), 'K10', K10, 'A10', A10, 'K8', K8, 'A8', A8, 'imgs', sum(1 for r in rows if r['img']))
