#!/usr/bin/env python3
"""폰(360px) 점검 보완 — 한 번만 실행. 이미 적용된 파일은 건너뜀(표식 PHONE-FIX)."""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MARK = "PHONE-FIX"
BACK = ('<nav class="hub-back" style="padding:8px max(16px,env(safe-area-inset-left,0px));font-size:15px">'
        '<a href="../index.html" style="color:inherit">← 휴머노이드 프로젝트 목차</a></nav>')

# 어두운 화면에서 밝은 파랑 배경 위 흰 글씨가 안 보이던 곳: 짙은 파랑 배경으로
DARK_BAND = ("@media (prefers-color-scheme:dark){:root:not([data-theme=light]) %(sel)s{background:#1d4a8f!important;color:#fff!important}}"
             ":root[data-theme=dark] %(sel)s{background:#1d4a8f!important;color:#fff!important}")

SMALL15 = "@media (max-width:600px){%s{font-size:15px!important}}"

FIX = {
    "leg_plan/index.html": dict(
        css=[DARK_BAND % {"sel": "header,.btn"},
             # 다크 토큰을 data-theme=dark 에도
             ":root[data-theme=dark]{--bg:#12161e;--card:#1b212c;--fg:#e6eaf2;--mut:#a3adc0;--line:#2e3646;--acc:#7fb0ff;--accbg:#1f2b40;--ok:#5fd08e;--warn:#ffb562}"],
        unlink=["candidates.tsv", "sizing.json", "best.json"]),
    "motors/index.html": dict(
        css=[DARK_BAND % {"sel": "header,.pick .rank"},
             SMALL15 % "dl,.note,table,.tw table,.calc td,.calc th,small,header p,.noimg"],
        unlink=["shoulder_candidates.md"]),
    "leg_motors/index.html": dict(
        css=[".grid{grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr))!important}"
             ".grid2{grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr))!important}"
             "img{max-width:100%;height:auto}body{overflow-x:hidden}main,section,li,p,dd{overflow-wrap:anywhere;min-width:0}",
             SMALL15 % "dl,.note,table,header p,small"],
        unlink=["motors.tsv"]),
    "leg_motors_motorbank/index.html": dict(
        css=[], unlink=["motors.json", "motors.tsv", "drivers.tsv", "raw_list.tsv"]),
    "foc/index.html": dict(
        css=[DARK_BAND % {"sel": "header.top"},
             ".sets{grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))!important}"
             ".grid{grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr))!important}",
             SMALL15 % ".small,table,.prod p,.line .nm,header.top p,nav.toc"],
        unlink=["candidates.tsv"]),
    "gears/index.html": dict(css=[SMALL15 % "figcaption,.hint"], unlink=[]),
    "rl_walk/index.html": dict(css=[".two,.pics{grid-template-columns:minmax(0,1fr)}.two>*,.pics>*{min-width:0}.card{overflow-wrap:anywhere}@media (min-width:701px){.two{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}}@media (min-width:601px){.pics{grid-template-columns:minmax(0,1fr) minmax(0,1.6fr)}}", SMALL15 % ".note,figcaption,table,.refs li,.scrollhint"], unlink=[]),
    "ai_brain/index.html": dict(css=[SMALL15 % "table,figcaption,.src,.notice,.card,.steps li"], unlink=[], relink={'href="../report/"': 'href="../report/index.html"'}),
    "report/index.html": dict(css=[SMALL15 % "table,figcaption,.src,.notice"], unlink=[]),
    "gearbox_gen/index.html": dict(css=[], unlink=[]),
}

GEARBOX_CSS = """
/* PHONE-FIX: 폰에서 작은 글자 키우기 */
@media (max-width:600px){
  .form label{font-size:15px}
  .form label small,.hint{font-size:14px}
  .tile .k,.tile .s{font-size:14px}
  .msgs li,table,.explain p,.explain li{font-size:15px}
  th{font-size:14px}
  header.top .sub{font-size:14px}
}
"""


def main():
    for rel, fx in FIX.items():
        p = ROOT / rel
        s = p.read_text(encoding="utf-8")
        if MARK in s:
            print("skip", rel)
            continue
        if fx["css"]:
            block = "<style id=\"phone-fix\">/* %s */%s</style>" % (MARK, "".join(fx["css"]))
            i = s.rfind("</head>")
            if i < 0:  # report: 머리 끝 표시가 없으면 마지막 </style> 뒤
                i = s.find("</style>", s.find("<style>", 200)) + len("</style>")
            s = s[:i] + block + s[i:]
        else:
            s = s.replace("<head>", "<head><!-- %s -->" % MARK, 1) if "<head>" in s else "<!-- %s -->" % MARK + s
        for f in fx["unlink"]:
            s = re.sub(r'<a href="%s"[^>]*>(.*?)</a>' % re.escape(f), r'<span>\1</span>', s)
        for a, b in fx.get("relink", {}).items():
            s = s.replace(a, b)
        # 목차로 돌아가는 링크 (첫 <body> 바로 뒤)
        m = re.search(r"<body[^>]*>", s)
        if m:
            s = s[:m.end()] + BACK + s[m.end():]
        p.write_text(s, encoding="utf-8")
        print("fixed", rel)
    css = ROOT / "gearbox_gen/style.css"
    c = css.read_text(encoding="utf-8")
    if MARK not in c:
        css.write_text(c + GEARBOX_CSS, encoding="utf-8")
        print("fixed gearbox_gen/style.css")


if __name__ == "__main__":
    main()
