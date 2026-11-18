"""단계 그림 (인라인 SVG + CSS 애니메이션). 외부 파일 없음.

색 이름(css 클래스): st 쇠, cu 동선, n 자석 N(빨강), s 자석 S(파랑), kap 캡톤, ep 에폭시, pa/pb/pc 상 A/B/C,
ln 선(글자색), lb 글자, hot 뜨거움. 움직임: style.css 의 a-* 클래스.
그림은 단순화한 것입니다 (실제 비율과 다를 수 있음).
"""
import math


def _svg(body, title, vb="0 0 320 200"):
    return (f'<svg class="il" viewBox="{vb}" role="img" aria-label="{title}" xmlns="http://www.w3.org/2000/svg">'
            f'<title>{title}</title>{body}</svg>')


def _txt(x, y, s, cls="lb", anchor="start", size=11):
    return f'<text x="{x}" y="{y}" class="{cls}" text-anchor="{anchor}" font-size="{size}">{s}</text>'


def stator(cx, cy, r_bore, r_root, r_tip, n=36, colors=None, tooth_w=None):
    """바깥으로 뻗은 치 n개 (아우터러너). colors: 치마다 css 클래스(코일 색) 목록."""
    w = tooth_w or (2 * math.pi * r_root / n) * 0.5
    out = [f'<circle cx="{cx}" cy="{cy}" r="{r_root + 1}" class="st"/>']
    for i in range(n):
        a = 360 * i / n
        out.append(f'<g transform="rotate({a:.2f} {cx} {cy})">'
                   f'<rect x="{cx - w / 2:.2f}" y="{cy - r_tip:.2f}" width="{w:.2f}" height="{r_tip - r_root + 2:.2f}" class="st"/>'
                   f'<rect x="{cx - w:.2f}" y="{cy - r_tip:.2f}" width="{2 * w:.2f}" height="{max(2, w * 0.45):.2f}" class="st"/>')
        if colors:
            out.append(f'<rect x="{cx - w * 0.9:.2f}" y="{cy - r_tip + w * 0.6:.2f}" width="{w * 1.8:.2f}" '
                       f'height="{(r_tip - r_root) * 0.6:.2f}" rx="1" class="{colors[i]}"/>')
        out.append('</g>')
    out.append(f'<circle cx="{cx}" cy="{cy}" r="{r_bore}" class="bg ln"/>')
    return "".join(out)


def rotor(cx, cy, r_in, r_out, n=42, mag_t=6, skip=()):
    out = [f'<circle cx="{cx}" cy="{cy}" r="{(r_in + r_out) / 2}" class="ringo" stroke-width="{r_out - r_in}"/>']
    w = 2 * math.pi * (r_in - mag_t) / n * 0.78
    for i in range(n):
        if i in skip:
            continue
        a = 360 * i / n
        out.append(f'<rect x="{cx - w / 2:.2f}" y="{cy - r_in:.2f}" width="{w:.2f}" height="{mag_t}" '
                   f'class="{"n" if i % 2 == 0 else "s"}" transform="rotate({a:.2f} {cx} {cy})"/>')
    return "".join(out)


def phase_colors(n=36):
    # 치 번호 1부터: 1,2 A / 3,4 B / 5,6 C / 7,8 A ... (절차서 P3 가지 배치)
    return [("pa", "pb", "pc")[(i // 2) % 3] for i in range(n)]


def warn_icon(x, y, s=16):
    return (f'<g transform="translate({x} {y})"><path d="M{s / 2} 0 L{s} {s * 0.9} L0 {s * 0.9}Z" class="wbg"/>'
            f'<text x="{s / 2}" y="{s * 0.8}" text-anchor="middle" font-size="{s * 0.7}" class="wfg">!</text></g>')


def check_mark(x, y, delay=0.0, cls="a-draw"):
    return (f'<path d="M{x} {y} l5 5 l10 -11" class="okline {cls}" pathLength="1" '
            f'style="animation-delay:{delay}s"/>')


# ─────────────── 단계별 그림 ───────────────
def p0():
    b = ['<rect x="22" y="18" width="128" height="164" rx="6" class="paper"/>',
         _txt(36, 40, "사양서 v1", size=13), '<line x1="36" y1="48" x2="136" y2="48" class="ln"/>']
    for i, s in enumerate(("치당 6턴", "0.5 mm × 3가닥", "자석 N52", "합격선 대조")):
        y = 70 + i * 28
        b.append(f'<rect x="36" y="{y - 11}" width="14" height="14" rx="2" class="box"/>')
        b.append(check_mark(38, y - 4, 0.6 * i))
        b.append(_txt(58, y, s))
    # 오른쪽: 치 하나 + 선 3가닥
    b.append('<rect x="200" y="40" width="70" height="14" class="st"/><rect x="222" y="54" width="26" height="90" class="st"/>')
    for i in range(6):
        b.append(f'<rect x="214" y="{66 + i * 12}" width="42" height="7" rx="3" class="cu"/>')
    b.append(_txt(235, 165, "6바퀴", anchor="middle"))
    for i in range(3):
        b.append(f'<circle cx="{290}" cy="{80 + i * 14}" r="5" class="cu"/>')
    b.append(_txt(290, 135, "3가닥", anchor="middle"))
    b.append(_txt(235, 188, "설계 값을 적고 확인", anchor="middle"))
    return _svg("".join(b), "설계 값을 사양서에 적고 체크")


def p1():
    cx, cy = 118, 112
    b = [stator(cx, cy, 30, 48, 68)]
    # 캘리퍼스: 고정 턱(왼쪽) + 움직이는 턱(오른쪽)
    b.append('<rect x="36" y="20" width="200" height="12" rx="2" class="tool"/>')
    b.append('<rect x="38" y="32" width="10" height="80" class="tool"/>')
    b.append('<g class="a-caliper"><rect x="188" y="32" width="10" height="80" class="tool"/>'
             '<rect x="168" y="14" width="50" height="24" rx="3" class="tool"/>'
             '<rect x="172" y="18" width="42" height="14" rx="2" class="lcd"/>'
             '<text x="193" y="29" text-anchor="middle" font-size="10" class="lcdt">100.02</text></g>')
    b.append(_txt(118, 196, "캘리퍼스로 바깥지름 3곳", anchor="middle"))
    # 오른쪽: 다른 부품
    b.append('<rect x="252" y="56" width="24" height="10" class="n"/><rect x="276" y="56" width="24" height="10" class="s"/>')
    b.append(_txt(276, 80, "자석", anchor="middle"))
    b.append('<circle cx="276" cy="112" r="16" class="st"/><circle cx="276" cy="112" r="8" class="bg ln"/>')
    b.append('<g class="a-spin" style="transform-origin:276px 112px"><circle cx="276" cy="100" r="2.5" class="bg"/></g>')
    b.append(_txt(276, 142, "베어링", anchor="middle"))
    b.append('<circle cx="276" cy="168" r="12" class="cu"/><circle cx="276" cy="168" r="5" class="bg ln"/>')
    b.append(_txt(276, 194, "동선", anchor="middle"))
    return _svg("".join(b), "캘리퍼스로 스테이터 바깥지름을 재는 그림")


def p2():
    b = ['<rect x="70" y="40" width="150" height="26" rx="2" class="st"/>',
         '<rect x="125" y="66" width="40" height="110" class="st"/>',
         '<rect x="40" y="176" width="210" height="14" class="st"/>']
    # 위험한 모서리
    for x, y in ((70, 40), (220, 40), (125, 176), (165, 176)):
        b.append(f'<circle cx="{x}" cy="{y}" r="7" class="danger a-blink"/>')
    # 캡톤 붙이기 (왼쪽 → 오른쪽으로 늘어남)
    b.append('<rect x="66" y="34" width="158" height="7" class="kap a-tape" style="transform-origin:66px 37px"/>')
    # 버 + 사포
    b.append('<path d="M165 120 l7 3 l-7 3z" class="st"/>')
    b.append('<g class="a-sand"><rect x="174" y="112" width="34" height="20" rx="3" class="sand"/>'
             '<text x="191" y="126" text-anchor="middle" font-size="9" class="lb">#400</text></g>')
    b.append(_txt(232, 32, "캡톤 한 겹", "lb"))
    b.append(_txt(214, 112, "버는 살살", "lb"))
    b.append(_txt(10, 112, "빨간 점 =", "lb"))
    b.append(_txt(10, 126, "날카로운 곳", "lb"))
    b.append(warn_icon(14, 70))
    return _svg("".join(b), "치 모서리를 캡톤 테이프로 덮는 그림")


def p7():
    cx, cy = 130, 104
    b = [rotor(cx, cy, 74, 90, skip=(0,))]
    # 빈 칸으로 자석이 들어감
    w = 2 * math.pi * 68 / 42 * 0.78
    b.append(f'<g class="a-magnet"><rect x="{cx - w / 2:.1f}" y="{cy - 74}" width="{w:.1f}" height="6" class="n"/></g>')
    b.append(f'<circle cx="{cx}" cy="{cy - 66}" r="3" class="hint a-blink"/>')
    b.append(_txt(cx, cy - 6, "로터 링", anchor="middle"))
    b.append(_txt(cx, cy + 10, "(위에서 본 모습)", "lb mut", anchor="middle", size=9))
    # 범례
    b.append('<rect x="240" y="40" width="16" height="10" class="n"/>' + _txt(262, 49, "N (빨강)"))
    b.append('<rect x="240" y="60" width="16" height="10" class="s"/>' + _txt(262, 69, "S (파랑)"))
    b.append(_txt(240, 96, "번갈아 42개"))
    b.append(_txt(240, 112, "N 21개 먼저,"))
    b.append(_txt(240, 126, "굳으면 S 21개"))
    b.append(warn_icon(240, 146) + _txt(262, 159, "하나씩!"))
    b.append(_txt(240, 176, "철 공구 치움", size=10))
    return _svg("".join(b), "로터 링 안쪽에 자석을 하나씩 넣는 그림")


def p8():
    cx, cy = 92, 100
    b = [f'<g class="a-spin-slow" style="transform-origin:{cx}px {cy}px">{rotor(cx, cy, 62, 76)}</g>']
    b.append(f'<rect x="{cx + 44}" y="{cy - 6}" width="12" height="12" rx="2" class="dark"/>')
    b.append(_txt(cx, cy + 4, "천천히 돌림", anchor="middle", size=10))
    b.append(f'<line x1="{cx + 56}" y1="{cy}" x2="182" y2="{cy}" class="ln dash"/>')
    b.append(_txt(cx + 50, cy + 22, "홀센서", anchor="middle", size=10))
    # 오른쪽: 봉우리 그래프 (왼쪽으로 흐름)
    b.append('<rect x="182" y="40" width="130" height="120" rx="6" class="paper"/>')
    b.append('<clipPath id="p8c"><rect x="186" y="44" width="122" height="112"/></clipPath>')
    pts = []
    for i in range(16):
        x = 186 + i * 16
        pts.append(f"L{x} 100 L{x + 4} {68 if i % 2 == 0 else 132} L{x + 12} {68 if i % 2 == 0 else 132} L{x + 16} 100")
    b.append(f'<g clip-path="url(#p8c)"><path d="M186 100 {" ".join(pts)}" class="wave a-scroll" fill="none"/></g>')
    b.append('<line x1="186" y1="100" x2="308" y2="100" class="ln thin"/>')
    b.append(_txt(190, 58, "N", "lb nfg", size=10) + _txt(190, 152, "S", "lb sfg", size=10))
    b.append(_txt(247, 178, "N·S 번갈아 42개면 합격", anchor="middle"))
    return _svg("".join(b), "로터를 돌리며 홀센서로 극을 읽는 그림")


def p3():
    b = ['<rect x="40" y="26" width="120" height="18" rx="2" class="st"/>',
         '<rect x="80" y="44" width="40" height="130" class="st"/>',
         '<rect x="20" y="174" width="160" height="14" class="st"/>']
    # 6바퀴가 하나씩 생김
    for i in range(6):
        y = 54 + i * 19
        b.append(f'<g class="a-turn" style="animation-delay:{i * 0.6:.1f}s">'
                 f'<rect x="70" y="{y}" width="60" height="11" rx="5" class="cu"/>'
                 f'<text x="140" y="{y + 10}" font-size="10" class="lb">{i + 1}</text></g>')
    # 실패에서 나오는 선
    b.append('<path d="M130 60 C 150 60, 160 30, 182 30" class="cuw" fill="none"/>')
    b.append('<g class="a-spin" style="transform-origin:190px 30px"><circle cx="190" cy="30" r="10" class="cu"/>'
             '<line x1="190" y1="20" x2="190" y2="40" class="ln"/></g>')
    b.append(_txt(100, 198, "치 하나에 6바퀴 (↻ 방향)", anchor="middle", size=10))
    # 오른쪽: 36치 색 배치 A 빨강 / B 노랑 / C 파랑
    b.append(stator(262, 104, 14, 26, 44, colors=phase_colors()))
    b.append(_txt(262, 166, "가지 색", anchor="middle"))
    b.append('<rect x="220" y="174" width="10" height="10" class="pa"/>' + _txt(233, 183, "A", size=10))
    b.append('<rect x="252" y="174" width="10" height="10" class="pb"/>' + _txt(265, 183, "B", size=10))
    b.append('<rect x="284" y="174" width="10" height="10" class="pc"/>' + _txt(297, 183, "C", size=10))
    return _svg("".join(b), "치에 동선을 6바퀴 감는 그림")


def _coil(x1, y1, x2, y2, cls, n=5):
    dx, dy = (x2 - x1) / (n * 2), (y2 - y1) / (n * 2)
    L = math.hypot(x2 - x1, y2 - y1) or 1
    px, py = -(y2 - y1) / L * 6, (x2 - x1) / L * 6
    d = [f"M{x1:.1f} {y1:.1f}"]
    for i in range(1, n * 2 + 1):
        s = 1 if i % 2 else -1
        d.append(f"L{x1 + dx * i - dx / 2 + px * s:.1f} {y1 + dy * i - dy / 2 + py * s:.1f} L{x1 + dx * i:.1f} {y1 + dy * i:.1f}")
    return f'<path d="{" ".join(d)}" class="{cls}" fill="none" stroke-width="3"/>'


def p4():
    cx, cy = 160, 118
    ends = {"A": (160, 30, "sa"), "B": (70, 178, "sb"), "C": (250, 178, "sc")}
    b = [f'<circle cx="{cx}" cy="{cy}" r="7" class="dark"/>', _txt(cx + 10, cy - 8, "중성점", size=10)]
    for k, (x, y, cls) in ends.items():
        mx, my = cx + (x - cx) * 0.25, cy + (y - cy) * 0.25
        ex, ey = cx + (x - cx) * 0.75, cy + (y - cy) * 0.75
        b.append(f'<line x1="{cx}" y1="{cy}" x2="{mx:.1f}" y2="{my:.1f}" class="{cls}" stroke-width="3"/>')
        b.append(_coil(mx, my, ex, ey, cls))
        b.append(f'<line x1="{ex:.1f}" y1="{ey:.1f}" x2="{x}" y2="{y}" class="{cls}" stroke-width="6"/>')
        b.append(f'<circle cx="{ex:.1f}" cy="{ey:.1f}" r="4" class="solder"/>')
        lx, ly = {"A": (x + 10, y + 4), "B": (x - 10, y + 18), "C": (x - 30, y + 18)}[k]
        b.append(_txt(lx, ly, f"{k}상 리드", size=10))
    # 납땜 인두 (A 접점에서 빛남)
    ax, ay = cx, cy + (30 - cy) * 0.75
    b.append(f'<circle cx="{ax}" cy="{ay:.1f}" r="9" class="glow a-glow"/>')
    b.append(f'<path d="M{ax - 6} {ay - 3:.1f} L{ax - 60} {ay - 26:.1f}" class="tool" stroke-width="5"/>'
             f'<path d="M{ax - 56} {ay - 24:.1f} L{ax - 110} {ay - 46:.1f}" class="handle" stroke-width="12"/>')
    b.append(_txt(ax - 100, ay - 4, "인두", size=10))
    # NTC (코일 사이 윗면)
    for (x, y), lab in (((112, 92), "NTC A-B"), ((208, 92), "NTC C-A"), ((160, 168), "NTC B-C")):
        b.append(f'<ellipse cx="{x}" cy="{y}" rx="6" ry="4" class="ntc a-pulse"/>')
        b.append(_txt(x + (-58 if x < 160 else 10), y + 4, lab, size=9))
    return _svg("".join(b), "Y 결선: 세 상 리드선 납땜과 온도센서 위치")


def p5():
    b = [_coil(40, 60, 150, 60, "cuw", 6),
         '<rect x="200" y="30" width="96" height="130" rx="10" class="meter"/>',
         '<rect x="210" y="42" width="76" height="32" rx="3" class="lcd"/>',
         '<text x="248" y="64" text-anchor="middle" font-size="15" class="lcdt a-blinkslow">71.0 mΩ</text>',
         '<circle cx="248" cy="112" r="20" class="dark"/><line x1="248" y1="112" x2="260" y2="100" class="okl" stroke-width="3"/>',
         '<circle cx="226" cy="146" r="5" class="sa"/><circle cx="270" cy="146" r="5" class="dark"/>']
    # 전류 고리 (점선이 흐름)
    b.append('<path d="M40 60 L28 60 L28 140 L226 140 L226 146" class="flow a-flow" fill="none"/>')
    b.append('<path d="M150 60 L170 60 L170 120 L270 120 L270 146" class="flow a-flow" fill="none"/>')
    b.append(_txt(95, 40, "코일 가지 하나", anchor="middle"))
    b.append(_txt(100, 135, "정전류 2 A", anchor="middle", size=10))
    # 가지 6개 막대 (거의 같아야 함)
    vals = [71.0, 70.6, 71.4, 70.9, 71.8, 70.4]
    for i, v in enumerate(vals):
        h = (v - 66) * 5
        x = 20 + i * 28
        b.append(f'<rect x="{x}" y="{190 - h:.1f}" width="18" height="{h:.1f}" class="{("pa", "pa", "pb", "pb", "pc", "pc")[i]}"/>')
        b.append(_txt(x + 9, 198, ("A1", "A2", "B1", "B2", "C1", "C2")[i], anchor="middle", size=8))
    b.append(_txt(200, 184, "6개 막대 높이가", size=10) + _txt(200, 197, "비슷하면 좋음", size=10))
    return _svg("".join(b), "멀티미터로 코일 가지 저항을 재는 그림")


def p9():
    b = ['<rect x="30" y="182" width="260" height="10" class="tool"/>',
         '<rect x="150" y="70" width="20" height="112" class="st"/>',  # 축·허브 안내
         '<rect x="110" y="140" width="100" height="36" class="st"/>',  # 스테이터 옆모습
         '<rect x="104" y="134" width="112" height="6" rx="3" class="cu"/><rect x="104" y="176" width="112" height="6" rx="3" class="cu"/>']
    # 내려오는 로터 컵 + 나사봉
    b.append('<g class="a-press"><rect x="156" y="0" width="8" height="64" class="tool"/>'
             '<rect x="146" y="38" width="28" height="10" class="dark"/>'
             '<path d="M92 64 L228 64 L228 128 L218 128 L218 74 L102 74 L102 128 L92 128Z" class="ring"/>'
             '<rect x="102" y="84" width="6" height="40" class="n"/><rect x="212" y="84" width="6" height="40" class="s"/></g>')
    b.append(_txt(236, 40, "1 mm씩", size=11) + _txt(236, 54, "천천히 ↓", size=11))
    b.append(warn_icon(236, 150) + _txt(256, 163, "손가락", size=10) + _txt(236, 177, "넣지 않기", size=10))
    b.append(_txt(20, 100, "로터 컵", size=10) + _txt(20, 160, "스테이터", size=10))
    return _svg("".join(b), "프레스로 로터를 스테이터 위에 천천히 내리는 그림")


def p6():
    cx, cy = 130, 130
    b = [f'<g class="a-spin-slow" style="transform-origin:{cx}px {cy}px">'
         f'{stator(cx, cy, 20, 40, 62, colors=["cu"] * 36)}'
         f'<circle cx="{cx}" cy="{cy - 52}" r="4" class="ep"/></g>',
         f'<line x1="20" y1="{cy}" x2="240" y2="{cy}" class="ln thin dash"/>',
         _txt(22, cy - 6, "꼬치(축)", size=9)]
    # 주사기 + 떨어지는 방울
    b.append(f'<rect x="{cx - 8}" y="8" width="16" height="30" rx="3" class="paper"/>'
             f'<rect x="{cx - 6}" y="18" width="12" height="18" class="ep"/>'
             f'<path d="M{cx - 2} 38 L{cx + 2} 38 L{cx + 1} 46 L{cx - 1} 46Z" class="tool"/>')
    b.append(f'<path class="ep a-drip" d="M{cx} 48 q4 6 0 9 q-4 -3 0 -9z"/>')
    b.append(_txt(250, 40, "에폭시를", size=11) + _txt(250, 54, "방울로", size=11))
    b.append(_txt(250, 90, "↻ 천천히", size=11) + _txt(250, 104, "돌리며", size=11))
    b.append(_txt(250, 150, "가열·진공", size=10) + _txt(250, 163, "안 함", size=10))
    b.append(_txt(250, 186, "24시간 굳힘", size=10))
    return _svg("".join(b), "돌아가는 스테이터 코일에 에폭시를 떨어뜨리는 그림")


def p10():
    cx, cy = 92, 104
    b = ['<rect x="20" y="168" width="150" height="12" class="tool"/>',
         f'<circle cx="{cx}" cy="{cy}" r="62" class="ring"/>',
         f'<g class="a-spin-slow" style="transform-origin:{cx}px {cy}px">'
         f'<circle cx="{cx}" cy="{cy}" r="50" class="st"/><rect x="{cx - 3}" y="{cy - 60}" width="6" height="14" class="hint"/>'
         f'<circle cx="{cx}" cy="{cy}" r="10" class="n"/><rect x="{cx - 10}" y="{cy - 2}" width="20" height="4" class="s"/></g>',
         _txt(cx, cy + 30, "60 rpm부터", "lb inv", anchor="middle", size=10),
         _txt(cx, 196, "엔코더 자석(가운데)", anchor="middle", size=10)]
    # 드라이버 + 노트북
    b.append('<rect x="196" y="40" width="84" height="56" rx="6" class="meter"/>'
             + _txt(238, 62, "드라이버", "lb inv", anchor="middle")
             + _txt(238, 80, "전류 10 A 한계", "lb inv", anchor="middle", size=9))
    b.append(f'<path d="M196 70 C 170 70, 170 {cy}, 154 {cy}" class="sa" fill="none" stroke-width="3"/>')
    b.append('<rect x="206" y="118" width="64" height="40" rx="3" class="paper"/>'
             '<rect x="196" y="158" width="84" height="6" rx="2" class="tool"/>'
             + _txt(238, 142, "보정", anchor="middle", size=10))
    b.append('<circle cx="300" cy="140" r="11" class="danger a-pulse"/>' + _txt(300, 170, "비상", anchor="middle", size=9)
             + _txt(300, 182, "스위치", anchor="middle", size=9))
    return _svg("".join(b), "본 조립한 모터를 처음 천천히 돌리고 엔코더를 맞추는 그림")


def p11():
    cx, cy = 96, 100
    b = [f'<circle cx="{cx}" cy="{cy}" r="58" class="ring"/>',
         f'<g class="a-spin" style="transform-origin:{cx}px {cy}px"><circle cx="{cx}" cy="{cy}" r="46" class="st"/>'
         f'<rect x="{cx - 3}" y="{cy - 56}" width="6" height="14" class="hint"/></g>',
         _txt(cx, cy + 4, "모터", "lb inv", anchor="middle"),
         f'<rect x="{cx}" y="{cy + 60}" width="120" height="8" class="tool"/>',
         f'<rect x="{cx + 112}" y="{cy + 68}" width="26" height="18" rx="2" class="dark"/>',
         _txt(cx + 125, cy + 100, "로드셀", anchor="middle", size=10),
         _txt(cx + 40, cy + 82, "팔 → 토크(Kt)", size=10)]
    tx = 268
    b.append(f'<rect x="{tx - 8}" y="24" width="16" height="130" rx="8" class="paper"/>'
             f'<circle cx="{tx}" cy="162" r="14" class="hot"/>'
             f'<rect x="{tx - 4}" y="30" width="8" height="128" class="hot a-therm" style="transform-origin:{tx}px 158px"/>'
             f'<line x1="{tx - 16}" y1="56" x2="{tx + 16}" y2="56" class="cut" stroke-width="2"/>')
    b.append(_txt(tx - 20, 52, "65 ℃ 차단", anchor="end", size=10))
    b.append(_txt(tx - 20, 120, "코일 온도", anchor="end", size=10))
    b.append(_txt(196, 26, "KV · Kt · 열", anchor="middle", size=12))
    return _svg("".join(b), "시험대에서 모터를 돌리며 토크와 온도를 재는 그림")


def _qr(x, y, s=4, n=9):
    out = [f'<rect x="{x - 2}" y="{y - 2}" width="{n * s + 4}" height="{n * s + 4}" fill="#fff"/>']
    for i in range(n):
        for j in range(n):
            if (i * 7 + j * 3 + i * j) % 3 == 0 or (i < 3 and j < 3) or (i < 3 and j > n - 4) or (i > n - 4 and j < 3):
                out.append(f'<rect x="{x + i * s}" y="{y + j * s}" width="{s}" height="{s}" fill="#000"/>')
    return "".join(out)


def p12():
    cx, cy = 100, 104
    b = [f'<circle cx="{cx}" cy="{cy}" r="66" class="ring"/><circle cx="{cx}" cy="{cy}" r="52" class="st"/>',
         f'<g class="a-label"><rect x="{cx - 34}" y="{cy - 22}" width="68" height="44" rx="3" fill="#fff" class="ln"/>'
         f'{_qr(cx - 30, cy - 18, 4, 9)}<text x="{cx + 20}" y="{cy - 4}" font-size="8" fill="#000" text-anchor="middle">M-</text>'
         f'<text x="{cx + 20}" y="{cy + 8}" font-size="8" fill="#000" text-anchor="middle">0001</text></g>',
         '<rect x="214" y="44" width="70" height="90" rx="4" class="paper"/>',
         _txt(249, 66, "CSV", anchor="middle", size=13)]
    for i in range(4):
        b.append(f'<line x1="224" y1="{80 + i * 12}" x2="274" y2="{80 + i * 12}" class="ln thin"/>')
    b.append(check_mark(240, 160, 1.2))
    b.append(_txt(249, 190, "기록 보관", anchor="middle"))
    b.append(_txt(cx, 192, "QR 라벨 붙이기", anchor="middle"))
    return _svg("".join(b), "모터에 QR 라벨을 붙이고 기록을 보관하는 그림")


STEP_SVG = {"P0": p0, "P1": p1, "P2": p2, "P7": p7, "P8": p8, "P3": p3, "P4": p4, "P5": p5,
            "P9": p9, "P6": p6, "P10": p10, "P11": p11, "P12": p12}
# 움직이는 그림과 그 내용
ANIMATED = {"P0": "체크 표시가 하나씩 그려짐", "P1": "캘리퍼스 턱이 닫힘, 베어링이 돎", "P2": "캡톤이 펴지고 사포가 오감",
            "P7": "자석이 빈 칸으로 들어감", "P8": "로터가 돌고 봉우리 그래프가 흐름", "P3": "6바퀴가 하나씩 감김, 실패가 돎",
            "P4": "인두 끝이 빛나고 NTC가 깜빡임", "P5": "전류가 고리를 따라 흐름", "P9": "로터 컵이 천천히 내려옴",
            "P6": "스테이터가 돌고 에폭시 방울이 떨어짐", "P10": "로터가 천천히 돎", "P11": "모터가 돌고 온도계가 오름",
            "P12": "라벨이 붙고 체크 표시가 그려짐"}


def step_svg(code):
    fn = STEP_SVG.get(code)
    return fn() if fn else ""


# 작은 아이콘 (노선도용, 24×24)
_ICON = {
    "P0": '<rect x="5" y="3" width="14" height="18" rx="2" class="paper"/><path d="M8 9h8M8 13h8M8 17h5" class="ln"/>',
    "P1": ('<rect x="2" y="5" width="20" height="4" class="tool"/><rect x="3" y="9" width="3" height="10" class="tool"/>'
           '<rect x="17" y="9" width="3" height="10" class="tool"/>'),
    "P2": ('<rect x="3" y="7" width="18" height="5" class="st"/><rect x="9" y="12" width="6" height="10" class="st"/>'
           '<rect x="2" y="4" width="20" height="3" class="kap"/>'),
    "P7": ('<circle cx="12" cy="12" r="9" class="ring" fill="none" stroke-width="3"/><rect x="10" y="2" width="4" height="4" class="n"/>'
           '<rect x="18" y="10" width="4" height="4" class="s"/><rect x="2" y="10" width="4" height="4" class="s"/>'),
    "P8": '<path d="M2 12 L5 5 L8 12 L11 19 L14 12 L17 5 L20 12" class="wave" fill="none"/>',
    "P3": ('<rect x="9" y="3" width="6" height="18" class="st"/><rect x="6" y="6" width="12" height="3" rx="1.5" class="cu"/>'
           '<rect x="6" y="11" width="12" height="3" rx="1.5" class="cu"/><rect x="6" y="16" width="12" height="3" rx="1.5" class="cu"/>'),
    "P4": '<path d="M12 12 L12 3 M12 12 L4 19 M12 12 L20 19" class="ln" stroke-width="2"/><circle cx="12" cy="12" r="3" class="dark"/>',
    "P5": '<rect x="5" y="3" width="14" height="18" rx="3" class="meter"/><rect x="7" y="5" width="10" height="5" class="lcd"/>',
    "P9": '<path d="M5 4 L19 4 L19 14 L16 14 L16 7 L8 7 L8 14 L5 14Z" class="ring"/><rect x="9" y="15" width="6" height="6" class="st"/>',
    "P6": '<path d="M12 3 q5 8 0 11 q-5 -3 0 -11z" class="ep"/><rect x="4" y="17" width="16" height="4" class="cu"/>',
    "P10": '<circle cx="12" cy="12" r="9" class="st"/><path d="M12 12 L12 4" class="okl" stroke-width="2"/>',
    "P11": ('<rect x="9" y="2" width="6" height="15" rx="3" class="paper"/><circle cx="12" cy="18" r="4" class="hot"/>'
            '<rect x="11" y="8" width="2" height="10" class="hot"/>'),
    "P12": ('<rect x="4" y="4" width="16" height="16" fill="#fff" class="ln"/><rect x="6" y="6" width="5" height="5" fill="#000"/>'
            '<rect x="13" y="13" width="5" height="5" fill="#000"/><rect x="13" y="6" width="3" height="3" fill="#000"/>'),
}


def icon(code):
    return f'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">{_ICON.get(code, "")}</svg>'
