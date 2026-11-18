"""시험대 그림: 전원 → 비상 스위치 → 차단 릴레이 → 모터, 온도센서·로드셀·ESP32.
10초 한 바퀴: 0~6.4초 전류가 흐르고 모터가 돎, 온도 오름 → 6.5초 65 ℃ 넘음 → 릴레이 열림·부저 → 식음.
값은 bench/PROTOCOL.md 와 README 5장 (코일 65 ℃, 받침면 50 ℃, PC 3초, 워치독 2초, 연속 2번 ≈ 100 ms).
"""
from pictures import _svg, _txt


def bench_svg():
    b = []
    # 전원 공급기
    b.append('<rect x="14" y="40" width="112" height="70" rx="8" class="meter"/>'
             + _txt(70, 68, "전원 공급기", "lb inv", anchor="middle", size=12)
             + _txt(70, 86, "12~24 V", "lb inv", anchor="middle", size=11))
    # 전선 (+): 전원 → 비상 스위치 → 릴레이 → 모터
    wire = "M126 60 L176 60 M200 60 L250 60 M330 60 L432 60 L432 80"
    b.append(f'<path d="{wire}" class="wire" fill="none"/>')
    b.append(f'<path d="{wire}" class="flow b-flow" fill="none"/>')
    b.append('<path d="M126 96 L150 96 L150 124 L428 124" class="wneg" fill="none"/>')
    # 비상 스위치
    b.append('<circle cx="188" cy="60" r="12" class="danger"/>' + _txt(188, 92, "비상 스위치", anchor="middle", size=10))
    # 차단 릴레이 (접점이 열림)
    b.append('<rect x="250" y="26" width="80" height="70" rx="8" class="paper"/>'
             '<circle cx="268" cy="60" r="4" class="dark"/><circle cx="312" cy="60" r="4" class="dark"/>'
             '<g class="b-relay" style="transform-origin:268px 60px"><line x1="268" y1="60" x2="312" y2="60" class="relayarm"/></g>'
             + _txt(290, 41, "차단 릴레이", anchor="middle", size=11)
             + _txt(290, 88, "ESP32가 켜 줘야 닫힘", anchor="middle", size=8))
    # 모터 (돌다가 멈춤)
    cx, cy = 470, 100
    b.append(f'<circle cx="{cx}" cy="{cy}" r="44" class="ring"/>'
             f'<g class="b-spin" style="transform-origin:{cx}px {cy}px"><circle cx="{cx}" cy="{cy}" r="34" class="st"/>'
             f'<rect x="{cx - 3}" y="{cy - 42}" width="6" height="12" class="hint"/></g>'
             + _txt(cx, cy + 4, "모터", "lb inv", anchor="middle", size=12))
    # 코일 NTC 3개 + 받침면 NTC
    for i, (x, y) in enumerate(((440, 70), (500, 70), (470, 132))):
        b.append(f'<circle cx="{x}" cy="{y}" r="5" class="ntc"/>')
    b.append(_txt(520, 66, "NTC 1~3", size=10) + _txt(520, 78, "(코일)", size=9))
    b.append(f'<rect x="410" y="150" width="120" height="8" class="tool"/><circle cx="420" cy="154" r="5" class="ntc"/>'
             + _txt(410, 172, "받침면 NTC 4", size=10))
    # 토크 팔 + 로드셀
    b.append(f'<rect x="{cx + 44}" y="{cy - 4}" width="66" height="7" class="tool"/>'
             '<rect x="570" y="103" width="28" height="22" rx="3" class="dark"/>'
             + _txt(584, 142, "로드셀", anchor="middle", size=10))
    # 온도계 (오르다 65 ℃에서 차단, 식음)
    tx = 620
    b.append(f'<rect x="{tx - 7}" y="20" width="14" height="74" rx="7" class="paper"/><circle cx="{tx}" cy="100" r="10" class="hot"/>'
             f'<rect x="{tx - 3}" y="24" width="6" height="74" class="hot b-therm" style="transform-origin:{tx}px 98px"/>'
             f'<line x1="{tx - 12}" y1="34" x2="{tx + 12}" y2="34" class="cut" stroke-width="2"/>'
             + _txt(tx - 14, 30, "65 ℃", anchor="end", size=10))
    # ESP32
    b.append('<rect x="250" y="196" width="110" height="64" rx="8" class="esp"/>'
             + _txt(305, 222, "ESP32", "lb inv", anchor="middle", size=13)
             + _txt(305, 240, "50 ms마다 검사", "lb inv", anchor="middle", size=9))
    # 신호선 (점선): NTC·로드셀·역기전력 → ESP32, ESP32 → 릴레이
    b.append('<path d="M440 75 L440 186 L360 206" class="sig" fill="none"/>'
             '<path d="M420 160 L420 186" class="sig" fill="none"/>'
             '<path d="M584 125 L584 236 L360 236" class="sig" fill="none"/>'
             '<path d="M500 75 L500 120 M470 137 L470 250 L360 250" class="sig" fill="none"/>'
             '<path d="M290 196 L290 96" class="ctl" fill="none"/>')
    b.append(_txt(296, 150, "켜기 신호", size=9))
    b.append(_txt(476, 262, "역기전력 → rpm", size=9) + _txt(590, 250, "무게 → 토크", size=9))
    # PC
    b.append('<rect x="40" y="200" width="120" height="56" rx="6" class="paper"/>'
             + _txt(100, 224, "PC", anchor="middle", size=12)
             + _txt(100, 242, "bench_host.py", anchor="middle", size=9)
             + '<path d="M160 228 L250 228" class="ctl" fill="none"/>' + _txt(205, 220, "1초마다 PING", anchor="middle", size=9))
    # 부저 + 상태 글
    b.append('<g class="b-buzz"><circle cx="384" cy="214" r="10" class="danger"/>'
             + _txt(400, 210, "삐—", size=12) + '</g>')
    b.append('<g class="b-ok"><rect x="14" y="128" width="112" height="26" rx="13" class="okbg"/>'
             + _txt(70, 146, "ARMED: 전원 연결", "lb okfg", anchor="middle", size=10) + '</g>')
    b.append('<g class="b-trip"><rect x="14" y="128" width="112" height="26" rx="13" class="badbg"/>'
             + _txt(70, 146, "TRIPPED: 차단!", "lb badfg", anchor="middle", size=11) + '</g>')
    return _svg("".join(b), "시험대 배선과 자동 차단 그림", "0 0 650 270")


def _open_switch(x, y):
    return (f'<g transform="translate({x} {y})"><circle cx="0" cy="20" r="4" class="dark"/><circle cx="34" cy="20" r="4" class="dark"/>'
            f'<line x1="0" y1="20" x2="30" y2="2" class="relayarm"/></g>')


def _arrow(x, y):
    return f'<path d="M{x} {y} l22 0 m-7 -6 l7 6 l-7 6" class="ln" fill="none" stroke-width="2"/>'


def _thermo(x, y, cls):
    return (f'<rect x="{x - 6}" y="{y}" width="12" height="60" rx="6" class="paper"/><circle cx="{x}" cy="{y + 64}" r="9" class="hot"/>'
            f'<rect x="{x - 3}" y="{y + 4}" width="6" height="60" class="hot {cls}" style="transform-origin:{x}px {y + 64}px"/>'
            f'<line x1="{x - 11}" y1="{y + 10}" x2="{x + 11}" y2="{y + 10}" class="cut" stroke-width="2"/>')


CUT_CASES = [
    ("코일 과열", "코일 NTC 하나라도 65 ℃ 이상", "c-therm", "thermo"),
    ("받침면 과열", "받침면 NTC 50 ℃ 이상", "c-therm", "thermo"),
    ("온도센서 선 끊김·합선", "NTC 값이 이상하면 (연속 2번, 약 0.1초)", "a-blink", "wire"),
    ("시간 초과", "정해 둔 시험 시간이 지나면", "a-blink", "clock"),
    ("PC 끊김", "3초 동안 PC 신호(PING)가 없으면", "a-blink", "usb"),
    ("ESP32 멈춤", "2초 응답 없으면 스스로 리셋 → 끊긴 쪽(10 kΩ 풀다운)", "a-blink", "chip"),
]


def _cause(kind, anim):
    if kind == "thermo":
        return _thermo(30, 8, anim)
    if kind == "wire":
        return (f'<path d="M6 40 L22 40 L28 30" class="ln" stroke-width="3" fill="none"/>'
                f'<path d="M34 50 L40 40 L56 40" class="ln" stroke-width="3" fill="none"/>'
                f'<circle cx="31" cy="40" r="6" class="danger {anim}"/>')
    if kind == "clock":
        return (f'<circle cx="30" cy="40" r="22" class="paper"/><line x1="30" y1="40" x2="30" y2="24" class="ln" stroke-width="2"/>'
                f'<line x1="30" y1="40" x2="42" y2="46" class="ln" stroke-width="2"/><circle cx="30" cy="40" r="22" class="danger-ring {anim}" fill="none"/>')
    if kind == "usb":
        return (f'<rect x="4" y="32" width="20" height="16" rx="2" class="tool"/><rect x="36" y="32" width="20" height="16" rx="2" class="tool"/>'
                f'<path d="M26 34 l8 12 M34 34 l-8 12" class="cut {anim}" stroke-width="3"/>')
    return (f'<rect x="10" y="20" width="40" height="40" rx="4" class="esp"/>'
            f'<text x="30" y="45" text-anchor="middle" font-size="11" class="lb inv {anim}">2 s</text>')


def cutoff_cards():
    out = []
    for title, cond, anim, kind in CUT_CASES:
        svg = _svg(_cause(kind, anim) + _arrow(68, 40) + _open_switch(104, 20) + _txt(121, 72, "전원 끊김", anchor="middle", size=10),
                   f"{title} → 릴레이 열림", "0 0 150 80")
        out.append(f'<div class="cut-card">{svg}<div><b>{title}</b><div class="small">{cond}</div></div></div>')
    return '<div class="cut-grid">' + "".join(out) + "</div>"
