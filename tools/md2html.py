#!/usr/bin/env python3
"""review/*.md -> review/*.html (표준 라이브러리만). 제목·목록(중첩)·표·굵게·코드·링크·구분선.

사용: python3 tools/md2html.py   (humanoid_face 폴더에서)
"""
import html
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "review"

PAGES = [
    ("01_face.md", "01_face.html", "검토 01 · 얼굴"),
    ("02_shoulder.md", "02_shoulder.html", "검토 02 · 어깨 모터"),
    ("03_ai_brain.md", "03_ai_brain.html", "검토 03 · AI 두뇌"),
    ("04_legs_actuators.md", "04_legs_actuators.html", "검토 04 · 다리 구동기"),
    ("05_leg_motors.md", "05_leg_motors.html", "검토 05 · 다리 모터"),
]

LIST_RE = re.compile(r"^(\s*)([-*]|\d+\.)\s+(.*)$")


def inline(s):
    codes = []

    def keep(m):
        codes.append("<code>" + html.escape(m.group(1)) + "</code>")
        return "\x00%d\x00" % (len(codes) - 1)

    s = re.sub(r"`([^`]+)`", keep, s)
    s = html.escape(s, quote=False)
    s = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", s)
    s = re.sub(r"\[([^\]]+)\]\(([^)\s]+)\)", lambda m: '<a href="%s">%s</a>' % (html.escape(m.group(2)), m.group(1)), s)
    s = re.sub(r"\x00(\d+)\x00", lambda m: codes[int(m.group(1))], s)
    return s


def indent_of(line):
    return len(line) - len(line.lstrip(" "))


def is_table_sep(line):
    return bool(re.match(r"^\s*\|?\s*:?-{2,}", line)) and "|" in line


def split_row(line):
    t = line.strip()
    if t.startswith("|"):
        t = t[1:]
    if t.endswith("|"):
        t = t[:-1]
    return [c.strip() for c in t.split("|")]


def table_html(rows):
    head = split_row(rows[0])
    body = [split_row(r) for r in rows[2:]]
    out = ['<div class="tw"><table><thead><tr>']
    out += ["<th>%s</th>" % inline(c) for c in head]
    out.append("</tr></thead><tbody>")
    for r in body:
        out.append("<tr>" + "".join("<td>%s</td>" % inline(c) for c in r) + "</tr>")
    out.append("</tbody></table></div>")
    return "".join(out)


def blocks(lines):
    """lines: 들여쓰기가 0 기준으로 맞춰진 줄 목록 -> html"""
    out = []
    i, n = 0, len(lines)
    while i < n:
        line = lines[i]
        s = line.strip()
        if not s:
            i += 1
            continue
        m = re.match(r"^(#{1,6})\s+(.*)$", s)
        if m and indent_of(line) == 0:
            lv = len(m.group(1))
            out.append("<h%d>%s</h%d>" % (lv, inline(m.group(2)), lv))
            i += 1
            continue
        if re.match(r"^-{3,}$", s):
            out.append("<hr>")
            i += 1
            continue
        if s.startswith("|") and i + 1 < n and is_table_sep(lines[i + 1]):
            rows = []
            while i < n and lines[i].strip().startswith("|"):
                rows.append(lines[i])
                i += 1
            out.append(table_html(rows))
            continue
        lm = LIST_RE.match(line)
        if lm:
            base = indent_of(line)
            ordered = lm.group(2)[0].isdigit()
            items = []
            while i < n:
                lm = LIST_RE.match(lines[i])
                if not (lm and indent_of(lines[i]) == base and lm.group(2)[0].isdigit() == ordered):
                    break
                cont_indent = base + len(lm.group(2)) + 1
                body = [lm.group(3)]
                i += 1
                while i < n:
                    l2 = lines[i]
                    if not l2.strip():
                        # 빈 줄 뒤에 들여쓴 줄이 이어지면 같은 항목
                        j = i
                        while j < n and not lines[j].strip():
                            j += 1
                        if j < n and indent_of(lines[j]) > base:
                            body += [""] * (j - i)
                            i = j
                            continue
                        break
                    if indent_of(l2) <= base:
                        break
                    body.append(l2[min(indent_of(l2), cont_indent):] if indent_of(l2) >= cont_indent else l2.lstrip())
                    i += 1
                items.append(body)
                # 같은 목록이 빈 줄 하나 뒤에 이어지는 경우
                j = i
                while j < n and not lines[j].strip():
                    j += 1
                if j < n and j != i:
                    lm2 = LIST_RE.match(lines[j])
                    if lm2 and indent_of(lines[j]) == base and lm2.group(2)[0].isdigit() == ordered:
                        i = j
            tag = "ol" if ordered else "ul"
            start = ""
            if ordered:
                first = int(LIST_RE.match(line).group(2)[:-1])
                if first != 1:
                    start = ' start="%d"' % first
            out.append("<%s%s>" % (tag, start))
            for body in items:
                inner = item_html(body)
                out.append("<li>%s</li>" % inner)
            out.append("</%s>" % tag)
            continue
        # 문단: 다음 블록 시작 전까지. 줄바꿈은 <br>로 살림
        para = []
        while i < n:
            l2 = lines[i]
            t = l2.strip()
            if not t or re.match(r"^#{1,6}\s", t) or re.match(r"^-{3,}$", t) or LIST_RE.match(l2) \
                    or (t.startswith("|") and i + 1 < n and is_table_sep(lines[i + 1])):
                break
            para.append(inline(t))
            i += 1
        out.append("<p>%s</p>" % "<br>".join(para))
    return "\n".join(out)


def item_html(body):
    # 첫 줄 + 바로 이어지는 일반 줄은 글, 나머지는 블록
    first = []
    k = 0
    while k < len(body) and body[k].strip() and not LIST_RE.match(body[k]) and not body[k].strip().startswith("|"):
        first.append(inline(body[k].strip()))
        k += 1
    rest = body[k:]
    h = "<br>".join(first)
    if any(x.strip() for x in rest):
        h += "\n" + blocks(rest)
    return h


CSS = """
:root{--bg:#f2f5fa;--card:#ffffff;--fg:#1b2433;--mut:#5a6577;--line:#dbe1eb;--acc:#1f5fbf;--accbg:#e8f0fc;--band:#1f5fbf;--bandfg:#ffffff;--code:#eef2f8}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#10151d;--card:#18202b;--fg:#e5eaf2;--mut:#a0abbd;--line:#2c3544;--acc:#86b4ff;--accbg:#1d2a40;--band:#1d4a8f;--bandfg:#ffffff;--code:#222c3a;color-scheme:dark}}
:root[data-theme="dark"]{--bg:#10151d;--card:#18202b;--fg:#e5eaf2;--mut:#a0abbd;--line:#2c3544;--acc:#86b4ff;--accbg:#1d2a40;--band:#1d4a8f;--bandfg:#ffffff;--code:#222c3a;color-scheme:dark}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.7 -apple-system,"Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",system-ui,sans-serif;overflow-wrap:anywhere;word-break:keep-all}
.band{background:var(--band);color:var(--bandfg);padding:14px max(16px,env(safe-area-inset-right,0px)) 14px max(16px,env(safe-area-inset-left,0px))}
.band a{color:var(--bandfg);text-decoration:none;font-size:15px;opacity:.92}
.band .kicker{font-size:14px;opacity:.85;margin-top:2px}
main{max-width:820px;margin:0 auto;padding:16px max(16px,env(safe-area-inset-right,0px)) 56px max(16px,env(safe-area-inset-left,0px))}
.doc{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:6px 18px 18px}
h1{font-size:1.4rem;line-height:1.35;margin:18px 0 10px;text-wrap:balance}
h2{font-size:1.2rem;line-height:1.4;margin:28px 0 8px;padding-bottom:6px;border-bottom:2px solid var(--acc);text-wrap:balance}
h3{font-size:1.05rem;line-height:1.45;margin:22px 0 6px;color:var(--acc);text-wrap:balance}
p{margin:8px 0}ul,ol{margin:8px 0;padding-left:1.3em}li{margin:5px 0}li>ul,li>ol{margin:4px 0}
hr{border:0;border-top:1px solid var(--line);margin:22px 0}
b{font-weight:700}a{color:var(--acc)}
code{background:var(--code);padding:1px 5px;border-radius:4px;font-size:.9em;font-family:ui-monospace,"SFMono-Regular",Menlo,Consolas,monospace;word-break:break-all}
.tw{overflow-x:auto;-webkit-overflow-scrolling:touch;margin:10px 0;border:1px solid var(--line);border-radius:8px}
table{border-collapse:collapse;width:100%;min-width:520px;font-size:15px}
th,td{padding:8px 10px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}
th{background:var(--accbg);white-space:nowrap}
tr:last-child td{border-bottom:0}
.pager{display:flex;flex-wrap:wrap;gap:8px;margin-top:18px}
.pager a{display:inline-flex;align-items:center;min-height:44px;padding:0 14px;border:1px solid var(--line);border-radius:22px;background:var(--card);color:var(--acc);text-decoration:none;font-size:15px}
a:focus-visible{outline:2px solid var(--acc);outline-offset:2px}
@media (max-width:520px){.doc{padding:4px 14px 14px}h1{font-size:1.25rem}}
"""

INDEX_LIST = [
    ("01_face.html", "얼굴 보고서 검토", "판 방식은 시험판으로 먼저, 서보 힘은 빠듯, 예산은 3~5배, 정지 머리보다 시험판·아래 얼굴 먼저"),
    ("02_shoulder.html", "어깨 모터 검토", "AK45-36 방향은 맞지만 원점·여유 근거 약함. 1개만 사서 시험, 스프링 중력 보상"),
    ("03_ai_brain.html", "AI 두뇌 설계 검토", "16 GB 한 장에 다 안 들어감, 지연 1.8~2.8초, 웹 읽는 에이전트에 팔 도구 금지, 클라우드 음성→음성 먼저"),
    ("04_legs_actuators.html", "다리·구동기 조언 검토", "모터 12개는 4.2 kg, 벨트 2:1은 독, 꼬마 서보 이족으로 걷기부터"),
    ("05_leg_motors.html", "다리 모터 조사 검토", "모터 무게를 로봇 무게에 넣어야, 연속 토크 낙관적, 프린트 감속기가 먼저 한계"),
]


def page(title, kicker, body, pager=""):
    return """<!doctype html>
<html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>%s</title>
<style>%s</style></head><body>
<div class="band"><a href="../index.html">← 휴머노이드 프로젝트 목차</a><div class="kicker">%s</div></div>
<main><article class="doc">
%s
</article>%s</main>
</body></html>
""" % (html.escape(title), CSS, html.escape(kicker), body, pager)


def main():
    for k, (src, dst, title) in enumerate(PAGES):
        md = (SRC / src).read_text(encoding="utf-8").splitlines()
        body = blocks(md)
        links = ['<a href="index.html">검토 목록</a>']
        if k > 0:
            links.append('<a href="%s">← %s</a>' % (PAGES[k - 1][1], html.escape(PAGES[k - 1][2])))
        if k + 1 < len(PAGES):
            links.append('<a href="%s">%s →</a>' % (PAGES[k + 1][1], html.escape(PAGES[k + 1][2])))
        pager = '<nav class="pager">%s</nav>' % "".join(links)
        (SRC / dst).write_text(page(title, "Fable 검토 · 2026-11-16 · 원문 " + src, body, pager), encoding="utf-8")
        print("wrote", dst)
    items = "".join(
        '<li><a href="%s"><b>%s</b></a><br><span class="mut">%s</span></li>' % (f, html.escape(t), html.escape(d))
        for f, t, d in INDEX_LIST)
    body = ("<h1>Fable 검토 01~05</h1>"
            "<p>오늘 만든 조사 페이지를 다른 눈으로 다시 본 검토예요. 각 검토는 맞는 부분, 틀렸거나 위험한 부분, 빠진 것, 구체적 조언, 확신 낮은 부분 순서예요.</p>"
            '<ol class="rv">%s</ol>' % items)
    extra = ".rv li{margin:12px 0}.rv a{text-decoration:none}.mut{color:var(--mut);font-size:15px}"
    (SRC / "index.html").write_text(page("Fable 검토 목록", "Fable 검토 · 2026-11-16", body).replace("</style>", extra + "</style>", 1), encoding="utf-8")
    print("wrote index.html")


if __name__ == "__main__":
    sys.exit(main())
