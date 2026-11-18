"""수제 모터 공정 시스템 — 공정 기록 앱 (Python 표준 라이브러리 + SQLite만 씀).

실행:  python -I app.py            → http://127.0.0.1:8770  (이 컴퓨터에서만 열림)
옵션:  --port 8770  --db data/motors.db
"""
import argparse
import csv
import html
import io
import json
import os
import re
import sqlite3
import statistics
import sys
import time
import urllib.parse
from contextlib import contextmanager
from datetime import datetime
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)  # -I 로 돌려도 같은 폴더의 qrgen 을 찾게
from qrgen import qr_svg  # noqa: E402
from guide import STEP_TEXT, CHECK_EASY, GLOSSARY, gloss, verdict_badge, legend_html  # noqa: E402
from pictures import step_svg, icon, ANIMATED  # noqa: E402
from bench_pics import bench_svg, cutoff_cards  # noqa: E402

CONFIG_DIR = os.path.join(HERE, "config")
STATIC_DIR = os.path.join(HERE, "static")
ARGS = None  # main()에서 채움


# ───────────────────────── 설정 파일 (요청마다 바뀌었는지 확인) ─────────────────────────
_cfg_cache = {}


def _load_json(name):
    path = os.path.join(CONFIG_DIR, name)
    mt = os.path.getmtime(path)
    hit = _cfg_cache.get(name)
    if hit and hit[0] == mt:
        return hit[1]
    with open(path, encoding="utf-8") as f:
        data = json.load(f)
    _cfg_cache[name] = (mt, data)
    return data


def process():
    return _load_json("process.json")


def limits():
    return {k: v for k, v in _load_json("limits.json").items() if not k.startswith("_")}


def step_def(code):
    return process()["steps"].get(code)


def order():
    return process()["order"]


# ───────────────────────── DB ─────────────────────────
SCHEMA = """
CREATE TABLE IF NOT EXISTS motors(
  id INTEGER PRIMARY KEY, serial TEXT UNIQUE NOT NULL, created_at REAL NOT NULL,
  status TEXT NOT NULL DEFAULT '진행', current_step TEXT, note TEXT DEFAULT '');
CREATE TABLE IF NOT EXISTS step_runs(
  id INTEGER PRIMARY KEY, motor_id INTEGER NOT NULL, step TEXT NOT NULL, attempt INTEGER NOT NULL,
  started_at REAL NOT NULL, ended_at REAL, paused_at REAL, paused_total REAL NOT NULL DEFAULT 0,
  minutes REAL, result TEXT NOT NULL DEFAULT '진행중', back_to TEXT, operator TEXT DEFAULT '',
  note TEXT DEFAULT '', checklist TEXT NOT NULL DEFAULT '{}');
CREATE TABLE IF NOT EXISTS measurements(
  id INTEGER PRIMARY KEY, motor_id INTEGER NOT NULL, step TEXT NOT NULL, run_id INTEGER,
  key TEXT NOT NULL, value REAL, text_value TEXT, unit TEXT, verdict TEXT, limit_text TEXT, tag TEXT,
  source TEXT NOT NULL DEFAULT '수동', note TEXT DEFAULT '', raw_file TEXT DEFAULT '', created_at REAL NOT NULL);
CREATE TABLE IF NOT EXISTS photos(
  id INTEGER PRIMARY KEY, motor_id INTEGER NOT NULL, step TEXT, run_id INTEGER, filename TEXT NOT NULL,
  created_at REAL NOT NULL);
CREATE INDEX IF NOT EXISTS ix_meas ON measurements(motor_id, step, key);
CREATE INDEX IF NOT EXISTS ix_runs ON step_runs(motor_id, step);
"""


@contextmanager
def db():
    """연결 하나 = 트랜잭션 하나. 오류(UserError 포함)가 나면 되돌리고 닫음."""
    con = sqlite3.connect(ARGS.db, timeout=10)
    con.row_factory = sqlite3.Row
    try:
        with con:
            yield con
    finally:
        con.close()


def init_db():
    os.makedirs(os.path.dirname(os.path.abspath(ARGS.db)), exist_ok=True)
    with db() as con:
        con.executescript(SCHEMA)


class UserError(Exception):
    pass


def ts(t):
    return datetime.fromtimestamp(t).strftime("%Y-%m-%d %H:%M") if t else ""


def get_motor(con, serial):
    m = con.execute("SELECT * FROM motors WHERE serial=?", (serial,)).fetchone()
    if not m:
        raise UserError(f"모터 {serial} 없음")
    return m


def open_run(con, motor_id):
    return con.execute("SELECT * FROM step_runs WHERE motor_id=? AND result='진행중' ORDER BY id DESC LIMIT 1",
                       (motor_id,)).fetchone()


# ───────────────────────── 판정 ─────────────────────────
def _in(rng, v):
    lo, hi = rng
    return (lo is None or v >= lo - 1e-9) and (hi is None or v <= hi + 1e-9)


def _fmt(x):
    return "" if x is None else (f"{x:g}")


def range_text(rng):
    lo, hi = rng
    if lo is not None and hi is not None:
        return f"{_fmt(lo)}" if lo == hi else f"{_fmt(lo)}~{_fmt(hi)}"
    if lo is not None:
        return f"≥{_fmt(lo)}"
    return f"≤{_fmt(hi)}"


def latest(con, motor_id, step, key):
    return con.execute("SELECT * FROM measurements WHERE motor_id=? AND step=? AND key=? ORDER BY id DESC LIMIT 1",
                       (motor_id, step, key)).fetchone()


def judge(con, motor_id, key, value):
    """(판정, 합격선 글, 꼬리표) 돌려줌. 판정: 합격 / 검토 / 불합격 / 기록 / 기준없음"""
    lim = limits().get(key)
    if not lim:
        return "기록", "", ""
    tag = lim.get("tag", "")
    typ = lim.get("type", "num")
    if typ == "text":
        return "기록", "", tag
    if typ == "bool":
        pv = lim.get("pass_value")
        if pv is None:
            return "기록", "기록만", tag
        return ("합격" if bool(value) == pv else "불합격"), ("예" if pv else "아니오"), tag
    pass_r, warn_r = lim.get("pass"), lim.get("warn")
    ref = lim.get("ref")
    if ref:
        r = latest(con, motor_id, ref["step"], ref["key"])
        if not r or r["value"] is None:
            return "기준없음", f"{ref['key']}({ref['step']}) 값이 먼저 필요", tag
        center = ref.get("k", 1) / r["value"] if ref.get("kind") == "inverse" else r["value"]
        tol = ref["tol_pct"] / 100
        pass_r = [round(center * (1 - tol), 4), round(center * (1 + tol), 4)]
        txt = f"{range_text(pass_r)} ({ref['key']} 기준 ±{ref['tol_pct']}%)"
    elif pass_r:
        txt = range_text(pass_r) + (f" (검토 {range_text(warn_r)})" if warn_r else "")
    else:
        return "기록", "기록만", tag
    if _in(pass_r, value):
        return "합격", txt, tag
    if warn_r and _in(warn_r, value):
        return "검토", txt, tag
    return "불합격", txt, tag


def parse_value(key, raw):
    lim = limits().get(key, {})
    typ = lim.get("type", "num")
    if typ == "bool":
        if isinstance(raw, bool):
            return (1.0 if raw else 0.0), ("예" if raw else "아니오")
        s = str(raw).strip().lower()
        if s in ("1", "true", "예", "y", "yes", "o", "ok", "합격"):
            return 1.0, "예"
        if s in ("0", "false", "아니오", "n", "no", "x", "불합격"):
            return 0.0, "아니오"
        raise UserError(f"{key}: 예/아니오로 넣으세요")
    if typ == "text":
        s = str(raw).strip()
        if not s:
            raise UserError(f"{key}: 빈 값")
        return None, s
    try:
        v = float(str(raw).replace(",", ""))
    except ValueError:
        raise UserError(f"{key}: 숫자가 아닙니다 ({raw!r})")
    if v != v or v in (float("inf"), float("-inf")):
        raise UserError(f"{key}: 숫자가 아닙니다")
    return v, None


DERIVED_FN = {
    "mean": lambda xs: statistics.fmean(xs),
    "median": lambda xs: statistics.median(xs),
    "maxdev_mean_pct": lambda xs: max(abs(x - statistics.fmean(xs)) for x in xs) / statistics.fmean(xs) * 100,
    "maxdev_median_pct": lambda xs: max(abs(x - statistics.median(xs)) for x in xs) / statistics.median(xs) * 100,
    "ratio": lambda xs: xs[0] / xs[1],
}


def add_measurement(con, serial, step, key, raw, source="수동", note="", raw_file="", _derived=False):
    m = get_motor(con, serial)
    if not step_def(step):
        raise UserError(f"단계 {step} 없음")
    if key not in limits():
        raise UserError(f"측정 항목 {key} 가 config/limits.json 에 없음")
    value, text = parse_value(key, raw)
    verdict, ltxt, tag = judge(con, m["id"], key, value if value is not None else 0)
    if limits()[key].get("type") == "text":
        verdict = "기록"
    run = open_run(con, m["id"])
    run_id = run["id"] if run and run["step"] == step else None
    unit = limits()[key].get("unit", "")
    cur = con.execute(
        "INSERT INTO measurements(motor_id,step,run_id,key,value,text_value,unit,verdict,limit_text,tag,source,note,raw_file,created_at)"
        " VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
        (m["id"], step, run_id, key, value, text, unit, verdict, ltxt, tag, source, note, raw_file, time.time()))
    if not _derived:
        recompute_derived(con, serial, m["id"], step)
    return {"id": cur.lastrowid, "verdict": verdict, "limit": ltxt, "tag": tag}


def recompute_derived(con, serial, motor_id, step):
    for d in step_def(step).get("derived", []):
        vals = []
        for k in d["from"]:
            r = latest(con, motor_id, step, k)
            if not r or r["value"] is None:
                vals = None
                break
            vals.append(r["value"])
        if not vals:
            continue
        try:
            v = DERIVED_FN[d["fn"]](vals)
        except (ZeroDivisionError, statistics.StatisticsError):
            continue
        v = round(v, 4)
        old = latest(con, motor_id, step, d["key"])
        if old and old["value"] is not None and abs(old["value"] - v) < 1e-9 and old["source"] == "계산":
            continue  # 입력이 바뀌지 않았으면 다시 적지 않음
        add_measurement(con, serial, step, d["key"], v, source="계산",
                        note=f"{d['fn']}({', '.join(d['from'])})", _derived=True)


# ───────────────────────── 공정 동작 ─────────────────────────
def create_motor(con, note=""):
    prefix = process().get("serial_prefix", "M-")
    n = con.execute("SELECT COUNT(*) FROM motors").fetchone()[0] + 1
    while True:
        serial = f"{prefix}{n:04d}"
        if not con.execute("SELECT 1 FROM motors WHERE serial=?", (serial,)).fetchone():
            break
        n += 1
    con.execute("INSERT INTO motors(serial,created_at,status,current_step,note) VALUES(?,?,?,?,?)",
                (serial, time.time(), "진행", order()[0], note))
    return serial


def start_step(con, serial, step, operator=""):
    m = get_motor(con, serial)
    if m["status"] != "진행":
        raise UserError(f"{serial} 는 '{m['status']}' 상태라 시작할 수 없음")
    if not step_def(step):
        raise UserError(f"단계 {step} 없음")
    r = open_run(con, m["id"])
    if r:
        raise UserError(f"{r['step']} 이(가) 아직 진행 중 — 먼저 끝내세요")
    attempt = con.execute("SELECT COUNT(*) FROM step_runs WHERE motor_id=? AND step=?", (m["id"], step)).fetchone()[0] + 1
    cur = con.execute("INSERT INTO step_runs(motor_id,step,attempt,started_at,operator) VALUES(?,?,?,?,?)",
                      (m["id"], step, attempt, time.time(), operator))
    con.execute("UPDATE motors SET current_step=? WHERE id=?", (step, m["id"]))
    return cur.lastrowid


def get_run(con, run_id):
    r = con.execute("SELECT * FROM step_runs WHERE id=?", (run_id,)).fetchone()
    if not r:
        raise UserError("작업 기록 없음")
    return r


def pause_run(con, run_id, pause):
    r = get_run(con, run_id)
    if r["result"] != "진행중":
        raise UserError("이미 끝난 작업")
    now = time.time()
    if pause and not r["paused_at"]:
        con.execute("UPDATE step_runs SET paused_at=? WHERE id=?", (now, run_id))
    elif not pause and r["paused_at"]:
        con.execute("UPDATE step_runs SET paused_at=NULL, paused_total=paused_total+? WHERE id=?",
                    (now - r["paused_at"], run_id))


def check_item(con, run_id, item, checked):
    r = get_run(con, run_id)
    if r["result"] != "진행중":
        raise UserError("이미 끝난 작업")
    ck = json.loads(r["checklist"] or "{}")
    ck[item] = bool(checked)
    con.execute("UPDATE step_runs SET checklist=? WHERE id=?", (json.dumps(ck, ensure_ascii=False), run_id))


def step_problems(con, motor_id, step, run):
    """합격으로 끝내기 전에 걸리는 것: (막는 것, 넘길 수 있는 것)"""
    sd = step_def(step)
    ck = json.loads(run["checklist"] or "{}")
    hard, soft = [], []
    for it in sd.get("checklist", []):
        if it.get("req") and not ck.get(it["id"]):
            soft.append(f"체크 안 함: {it['text']}")
    keys = [x["key"] for x in sd.get("measure", [])] + [d["key"] for d in sd.get("derived", [])]
    for x in sd.get("measure", []):
        if x.get("req") and not latest(con, motor_id, step, x["key"]):
            soft.append(f"측정 없음: {limits().get(x['key'], {}).get('name', x['key'])}")
    for k in keys:
        r = latest(con, motor_id, step, k)
        if r and r["verdict"] == "불합격":
            hard.append(f"불합격: {limits().get(k, {}).get('name', k)} = {r['value'] if r['text_value'] is None else r['text_value']}")
    return hard, soft


def finish_step(con, run_id, result, back_to=None, note="", override=False, minutes=None, operator=None):
    r = get_run(con, run_id)
    if r["result"] != "진행중":
        raise UserError("이미 끝난 작업")
    if result not in ("합격", "재작업", "불량"):
        raise UserError("결과는 합격 / 재작업 / 불량 중 하나")
    m = con.execute("SELECT * FROM motors WHERE id=?", (r["motor_id"],)).fetchone()
    if result == "합격":
        hard, soft = step_problems(con, m["id"], r["step"], r)
        if hard:
            raise UserError("불합격 측정이 있어 합격으로 끝낼 수 없음 → 재작업 또는 불량을 고르세요.\n" + "\n".join(hard))
        if soft and not override:
            raise UserError("빠진 것이 있음 (그래도 합격이면 '빠진 것 무시'에 체크하고 이유를 메모에):\n" + "\n".join(soft))
        if soft and override and not note.strip():
            raise UserError("빠진 것을 무시하려면 메모에 이유를 적으세요")
        if soft and override:
            note = f"[빠진 것 무시: {len(soft)}건] " + note
    now = time.time()
    paused = r["paused_total"] + ((now - r["paused_at"]) if r["paused_at"] else 0)
    mins = (now - r["started_at"] - paused) / 60
    if minutes not in (None, ""):
        try:
            mins = float(minutes)
        except ValueError:
            raise UserError("작업 시간(분)은 숫자")
        note = f"[시간 직접 입력] " + note
    seq = order()
    nxt = None
    if result == "합격":
        i = seq.index(r["step"]) if r["step"] in seq else -1
        nxt = seq[i + 1] if 0 <= i < len(seq) - 1 else None
        if nxt:
            con.execute("UPDATE motors SET current_step=? WHERE id=?", (nxt, m["id"]))
        else:
            con.execute("UPDATE motors SET current_step=NULL, status='완료' WHERE id=?", (m["id"],))
    elif result == "재작업":
        back_to = back_to or r["step"]
        if not step_def(back_to):
            raise UserError(f"돌아갈 단계 {back_to} 없음")
        con.execute("UPDATE motors SET current_step=? WHERE id=?", (back_to, m["id"]))
        nxt = back_to
    else:
        con.execute("UPDATE motors SET status='불량' WHERE id=?", (m["id"],))
    con.execute("UPDATE step_runs SET ended_at=?, paused_at=NULL, paused_total=?, minutes=?, result=?, back_to=?, note=?,"
                " operator=COALESCE(?, operator) WHERE id=?",
                (now, paused, round(mins, 2), result, back_to, note, operator, run_id))
    return {"next": nxt}


# ───────────────────────── 집계 ─────────────────────────
def step_stats(con):
    out = []
    for code in order():
        rows = con.execute("SELECT * FROM step_runs WHERE step=? AND result!='진행중'", (code,)).fetchall()
        motors = {r["motor_id"] for r in rows}
        first_pass = {r["motor_id"] for r in rows if r["attempt"] == 1 and r["result"] == "합격"}
        passed = {r["motor_id"] for r in rows if r["result"] == "합격"}
        mins = [r["minutes"] for r in rows if r["minutes"] is not None]
        per_motor = {}
        for r in rows:
            per_motor[r["motor_id"]] = per_motor.get(r["motor_id"], 0) + (r["minutes"] or 0)
        out.append({
            "step": code, "name": step_def(code)["name"], "motors": len(motors),
            "first_pass": len(first_pass), "passed": len(passed),
            "fpy": (len(first_pass) / len(motors) * 100) if motors else None,
            "rework": sum(1 for r in rows if r["result"] == "재작업"),
            "reject": sum(1 for r in rows if r["result"] == "불량"),
            "avg_run_min": statistics.fmean(mins) if mins else None,
            "avg_motor_min": statistics.fmean(per_motor.values()) if per_motor else None,
            "total_min": sum(mins),
        })
    return out


# ───────────────────────── CSV ─────────────────────────
def to_csv(rows, headers):
    buf = io.StringIO()
    buf.write("﻿")  # 엑셀에서 한글이 안 깨지게
    w = csv.writer(buf)
    w.writerow(headers)
    for r in rows:
        w.writerow(r)
    return buf.getvalue().encode("utf-8")


def export(con, what):
    if what == "motors":
        rows = con.execute("SELECT serial,status,current_step,created_at,note FROM motors ORDER BY id").fetchall()
        return to_csv([(r[0], r[1], r[2] or "", ts(r[3]), r[4]) for r in rows],
                      ["일련번호", "상태", "현재 단계", "만든 시각", "메모"])
    if what == "runs":
        rows = con.execute("SELECT m.serial, r.* FROM step_runs r JOIN motors m ON m.id=r.motor_id ORDER BY r.id").fetchall()
        return to_csv([(r["serial"], r["step"], step_def(r["step"])["name"] if step_def(r["step"]) else "", r["attempt"],
                        ts(r["started_at"]), ts(r["ended_at"]), r["minutes"], round(r["paused_total"] / 60, 2),
                        r["result"], r["back_to"] or "", r["operator"], r["note"]) for r in rows],
                      ["일련번호", "단계", "단계 이름", "시도", "시작", "끝", "작업 분", "멈춘 분", "결과", "돌아간 단계", "작업자", "메모"])
    if what == "measurements":
        rows = con.execute("SELECT m.serial, x.* FROM measurements x JOIN motors m ON m.id=x.motor_id ORDER BY x.id").fetchall()
        lim = limits()
        return to_csv([(r["serial"], r["step"], r["key"], lim.get(r["key"], {}).get("name", ""),
                        r["value"] if r["text_value"] is None else r["text_value"], r["unit"], r["verdict"],
                        r["limit_text"], r["tag"], r["source"], ts(r["created_at"]), r["note"], r["raw_file"]) for r in rows],
                      ["일련번호", "단계", "항목 키", "항목", "값", "단위", "판정", "합격선", "꼬리표", "출처", "시각", "메모", "원자료 파일"])
    if what == "stats":
        return to_csv([(s["step"], s["name"], s["motors"], s["first_pass"], _r(s["fpy"]), s["rework"], s["reject"],
                        _r(s["avg_run_min"]), _r(s["avg_motor_min"]), _r(s["total_min"])) for s in step_stats(con)],
                      ["단계", "이름", "해 본 모터", "첫 시도 합격", "첫 시도 합격률 %", "재작업", "불량", "회당 평균 분", "대당 평균 분", "합계 분"])
    raise UserError("내보낼 표 이름: motors / runs / measurements / stats")


def _r(x, n=1):
    return "" if x is None else round(x, n)


# ───────────────────────── HTML ─────────────────────────
E = html.escape


def layout(title, body):
    return f"""<!doctype html><html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>{E(title)}</title>
<link rel="stylesheet" href="/static/style.css"></head><body>
<header><a href="/" class="brand">수제 모터 공정</a>
<nav><a href="/">현황판</a><a href="/guide">그림 안내</a><a href="/bench">시험대</a><a href="/config">합격선·공정</a>
<form action="/find" method="get" class="find"><input name="q" placeholder="일련번호 (예: M-0001)" aria-label="일련번호"></form></nav></header>
<main>{body}</main>
<script src="/static/app.js"></script></body></html>"""


def verdict_chip(v):
    cls = {"합격": "ok", "검토": "warn", "불합격": "bad", "기준없음": "warn"}.get(v, "rec")
    return f'<span class="chip {cls}">{E(v or "")}</span>'


def tag_chip(t):
    if not t or t == "사양":
        return ""
    return f'<span class="tag t-{E(t)}" title="이 합격선은 [{E(t)}] — 실측으로 바꿔야 함">{E(t)}</span>'


def mins_txt(x):
    if x is None:
        return "—"
    if x < 10:
        return f"{x:.1f}분"
    return f"{x:.0f}분" if x < 120 else f"{x / 60:.1f}시간"


def ck_text(step, it):
    """체크 항목: 굵은 쉬운 말 + 그 아래 원래 글(작게, 낱말 풀이)."""
    easy = CHECK_EASY.get(step, {}).get(it["id"])
    star = "<span class='req' title='필수'>*</span>" if it.get("req") else ""
    if not easy:
        return f"<span>{gloss(it['text'])}{star}</span>"
    return f"<span><span class='easy'>{E(easy)}</span>{star}<span class='detail'>{gloss(it['text'])}</span></span>"


def guide_card(code, heading=True):
    """단계 그림 + 하는 일 + 왜."""
    sd = step_def(code) or {}
    do, why = STEP_TEXT.get(code, ("", ""))
    h = f"<h3>{icon(code)} {E(code)} {E(sd.get('name', ''))}</h3>" if heading else ""
    return (f"<div class='gcard'><div class='pic'>{step_svg(code)}</div><div>{h}"
            f"<p class='gdo'><b>이 단계에서 하는 일</b><br>{gloss(do)}</p>"
            f"<p class='gwhy'><b>왜 하는지</b><br>{gloss(why)}</p>"
            f"<p class='muted small'>예상 시간(h): {E(sd.get('est_h', ''))} · 참고 {E(sd.get('ref', ''))} · "
            f"<a href='/guide#g-{E(code)}'>그림 안내에서 보기</a></p></div></div>")


def metro_html(con):
    """노선도: 하는 순서대로 13단계 + 지금 각 모터가 있는 곳(움직이는 점)."""
    at = {}
    for m in con.execute("SELECT * FROM motors WHERE status='진행' ORDER BY id").fetchall():
        r = open_run(con, m["id"])
        step = r["step"] if r else m["current_step"]
        kind = ("paused" if r["paused_at"] else "work") if r else "wait"
        at.setdefault(step, []).append((m["serial"], kind))
    lis = []
    for c in order():
        sd = step_def(c)
        ms = at.get(c, [])
        mk = "".join(f"<a class='mk {k}' href='/m/{E(sn)}' title='{E(sn)} — {'작업 중' if k == 'work' else '멈춤' if k == 'paused' else '시작 전'}'>{E(sn)}</a>"
                     for sn, k in ms[:4])
        if len(ms) > 4:
            mk += f"<span class='mk wait'>+{len(ms) - 4}</span>"
        lis.append(f"<li class='{'busy' if ms else ''}'><a class='stn' href='/guide#g-{E(c)}' title='{E(sd['name'])}'>{icon(c)}</a>"
                   f"<div><span class='code'>{E(c)}</span><span class='nm'>{E(sd.get('short', c))}</span>"
                   f"<div class='here'>{mk}</div></div></li>")
    return (f"<ol class='metro' aria-label='공정 노선도'>{''.join(lis)}</ol>"
            "<p class='mklegend'><span><span class='mk'>작업 중</span></span><span><span class='mk paused'>멈춤</span></span>"
            "<span><span class='mk wait'>시작 전</span></span><span>동그라미를 누르면 그 단계 그림 설명</span></p>")


HOWTO = """<div class="howto">
 <div class="h"><span class="num">1</span><div><b class="t">모터 등록</b>아래 <b>＋ 새 모터 만들기</b>를 누르면 번호(M-0001…)가 생깁니다. 라벨을 뽑아 부품 통에 붙이세요.</div></div>
 <div class="h"><span class="num">2</span><div><b class="t">단계 카드 따라 하기</b>모터 페이지에서 <b>▶ 시작</b>을 누르면 그림과 할 일 목록이 나옵니다. 한 일을 체크하세요.</div></div>
 <div class="h"><span class="num">3</span><div><b class="t">측정값 넣기</b>잰 숫자를 넣고 <b>저장</b>. ✔ 초록 = 좋음, ⚠ 노랑 = 다시 확인, ✖ 빨강 = 재작업. 다 되면 <b>✔ 합격 → 다음 단계</b>.</div></div>
</div>"""


def page_guide(con):
    cards = []
    for i, c in enumerate(order()):
        sd = step_def(c)
        easy = CHECK_EASY.get(c, {})
        items = "".join(f"<li>{E(easy.get(it['id']) or it['text'])}{'<span class=req>*</span>' if it.get('req') else ''}</li>"
                        for it in sd.get("checklist", []))
        cards.append(f"<section class='card gstep' id='g-{E(c)}'><p class='muted small'>{i + 1}번째 / {len(order())}</p>{guide_card(c)}"
                     f"<details><summary>할 일 {len(sd.get('checklist', []))}개 · 측정 {len(sd.get('measure', []))}개 보기</summary>"
                     f"<ol class='ckeasy'>{items}</ol></details></section>")
    terms = "".join(f"<tr><td><b>{E(k)}</b></td><td>{E(v)}</td></tr>" for k, v in GLOSSARY.items())
    body = f"""<h1>그림으로 보는 공정</h1>
<p>모터 한 대는 아래 13단계를 <b>위에서부터 차례로</b> 지납니다. 그림은 단순화한 것입니다(실제 비율·치 수와 다를 수 있음).
점선 밑줄 말은 누르면 풀이가 나옵니다 (예: <span class="term" tabindex="0" role="button" data-tip="{E(GLOSSARY['역기전력'])}">역기전력</span>).</p>
{metro_html(con)}
<h2>판정 색</h2>{legend_html()}
{''.join(cards)}
<h2 id="terms">낱말 풀이</h2><div class="tablewrap"><table>{terms}</table></div>"""
    return layout("그림 안내 — 수제 모터", body)


def page_bench(con):
    body = f"""<h1>시험대 한눈에 보기</h1>
<p>시험대는 <b>모터 전원을 ESP32가 계속 "켜 줘야" 연결</b>되는 구조입니다. 위험한 일이 생기면 ESP32가 손을 떼고, 릴레이가 열려 전원이 끊기고 부저가 웁니다.
PC가 꺼지거나 ESP32가 멈춰도 끊긴 쪽으로 갑니다. 아래 그림은 10초마다 한 번 "코일이 65 ℃를 넘어 차단"되는 모습을 보여 줍니다.</p>
<p class="swipe muted small">← 그림을 옆으로 밀어서 보세요 →</p><div class="benchpic">{bench_svg()}</div>
<p class="muted small">노란 점선 = 전류가 흐름. 파란 점선 = ESP32의 켜기 신호·PC 신호. 회색 점선 = 센서 값. 그림은 배선 원리만 보입니다 — 실제 배선은 README 5장.</p>
<h2>전원이 끊기는 6가지 경우</h2>
{cutoff_cards()}
<p class="muted small">NTC는 50 ms마다 읽고, 나쁜 값이 <b>연속 2번(약 0.1초)</b>이면 끊습니다. 끊긴 뒤에는 <code>RESET</code> 전까지 다시 안 켜집니다.
펌웨어는 코일 80 ℃, 받침면 55 ℃ 위로는 설정 자체를 거부합니다. 출처: <code>bench/PROTOCOL.md</code>.</p>
<h2>켜지려면 (ARM 조건)</h2>
<ul><li>차단(TRIPPED) 상태가 아님</li><li>NTC 4개 모두 정상, 서로 5 ℃ 안 (모두 실온)</li><li>이미 한계 온도 아래</li></ul>
<h2>PC에서 쓰는 명령 (<code>bench/bench_host.py</code>)</h2>
<div class="tablewrap"><table>
<tr><th>명령</th><th>하는 일</th><th>단계</th></tr>
<tr><td><code>selftest</code></td><td>뽑기 시험: NTC를 뽑거나 쥐어서 정말 끊기는지 확인 (모터 전원 없이, 전구로)</td><td>P10, P11</td></tr>
<tr><td><code>kv</code></td><td>드릴로 돌리며 역기전력 주파수·전압으로 KV 계산</td><td>P3, P9, P11</td></tr>
<tr><td><code>kt</code></td><td>전류를 넣고 로드셀 팔로 힘을 재 토크 상수 계산</td><td>P11</td></tr>
<tr><td><code>heat</code></td><td>직류로 코일을 데우며 온도 오름 기록 (차단 켜 둔 채)</td><td>P11</td></tr>
<tr><td><code>coast</code></td><td>돌리다 놓고 저절로 멈추는 시간</td><td>P11</td></tr>
<tr><td><code>tare</code> · <code>cal</code></td><td>로드셀 0점 · 아는 무게로 배율 맞추기</td><td>시험 전</td></tr>
<tr><td><code>monitor</code></td><td>온도·무게·rpm을 계속 보여 줌</td><td>언제나</td></tr>
</table></div>
<p class="muted small">이 페이지는 설명용 그림입니다. 실시간 시험대 값은 보여 주지 않습니다 (<code>bench_host.py monitor</code>로 봅니다).</p>"""
    return layout("시험대 — 수제 모터", body)


def page_dashboard(con):
    stats = step_stats(con)
    motors = con.execute("SELECT * FROM motors ORDER BY id DESC").fetchall()
    prog = [m for m in motors if m["status"] == "진행"]
    done = [m for m in motors if m["status"] != "진행"]
    rows = []
    for m in prog:
        r = open_run(con, m["id"])
        sd = step_def(m["current_step"]) if m["current_step"] else None
        state = "대기"
        if r:
            state = "멈춤" if r["paused_at"] else f"작업 중 ({mins_txt((time.time() - r['started_at'] - r['paused_total']) / 60)})"
        rows.append(f"<tr><td><a href='/m/{E(m['serial'])}'><b>{E(m['serial'])}</b></a></td>"
                    f"<td>{E(m['current_step'] or '')} {E(sd['name']) if sd else ''}</td><td>{E(state)}</td>"
                    f"<td>{ts(m['created_at'])}</td><td>{E(m['note'])}</td></tr>")
    prog_html = ("<table><tr><th>일련번호</th><th>현재 단계</th><th>상태</th><th>만든 날</th><th>메모</th></tr>"
                 + "".join(rows) + "</table>") if rows else "<p class='muted'>진행 중인 모터가 없습니다.</p>"
    mx = max([s["avg_motor_min"] or 0 for s in stats] + [1])
    srows = []
    ranked = sorted([s for s in stats if s["avg_motor_min"]], key=lambda s: -s["avg_motor_min"])
    top = {s["step"]: i + 1 for i, s in enumerate(ranked[:3])}
    for s in stats:
        w = (s["avg_motor_min"] or 0) / mx * 100
        badge = f"<span class='rank'>느림 {top[s['step']]}위</span>" if s["step"] in top else ""
        fpy = "—" if s["fpy"] is None else f"{s['fpy']:.0f}%"
        srows.append(
            f"<tr><td><b>{E(s['step'])}</b> {E(s['name'])}</td><td class='num'>{s['motors']}</td>"
            f"<td class='num'>{fpy}</td><td class='num'>{s['rework']}</td><td class='num'>{s['reject']}</td>"
            f"<td class='num'>{mins_txt(s['avg_run_min'])}</td>"
            f"<td class='barcell'><div class='bar' style='width:{w:.1f}%'></div><span>{mins_txt(s['avg_motor_min'])}</span> {badge}</td></tr>")
    done_rows = "".join(
        f"<tr><td><a href='/m/{E(m['serial'])}'>{E(m['serial'])}</a></td>"
        f"<td>{'<span class=\"chip ok\">완료</span>' if m['status'] == '완료' else '<span class=\"chip bad\">불량</span>'}</td>"
        f"<td>{ts(m['created_at'])}</td><td>{E(m['note'])}</td></tr>" for m in done)
    n_done = sum(1 for m in done if m["status"] == "완료")
    body = f"""
<h2 style="margin-top:4px">처음 사용법</h2>{HOWTO}
<h2>공정 노선도 <span class="muted small">(하는 순서, 점 = 지금 모터가 있는 곳)</span></h2>{metro_html(con)}
<section class="row" style="margin-top:14px">
 <div class="kpi"><div class="k">진행 중</div><div class="v">{len(prog)}</div></div>
 <div class="kpi"><div class="k">완료</div><div class="v">{n_done}</div></div>
 <div class="kpi"><div class="k">불량</div><div class="v">{len(done) - n_done}</div></div>
 <div class="kpi act"><button onclick="newMotor()">＋ 새 모터 만들기</button>
 <input id="newnote" placeholder="메모 (선택)" aria-label="새 모터 메모"></div>
</section>
<h2>진행 중인 모터</h2>{prog_html}
<h2>단계별 수율과 시간</h2>
<p class="muted">첫 시도 합격률 = 그 단계를 처음 해서 바로 합격한 모터 비율. 막대 = 모터 한 대가 그 단계에 쓴 평균 시간(재작업 포함, 멈춘 시간·경화 대기 뺌). 가장 긴 막대가 자동화 1순위 후보입니다.</p>
<table class="stats"><tr><th>단계 (하는 순서)</th><th>모터</th><th>첫 시도 합격률</th><th>재작업</th><th>불량</th><th>회당 평균</th><th>대당 평균 시간</th></tr>{''.join(srows)}</table>
<p class="exports">CSV 내보내기: <a href="/export/motors.csv">모터</a> · <a href="/export/runs.csv">단계 기록(시간)</a> · <a href="/export/measurements.csv">측정값</a> · <a href="/export/stats.csv">단계 통계</a></p>
<h2>끝난 모터</h2>{('<table><tr><th>일련번호</th><th>결과</th><th>만든 날</th><th>메모</th></tr>' + done_rows + '</table>') if done else "<p class='muted'>아직 없습니다.</p>"}
"""
    return layout("수제 모터 공정 — 현황판", body)


def meas_row(con, m, step, key, req, editable):
    lim = limits().get(key, {"name": key})
    r = latest(con, m["id"], step, key)
    typ = lim.get("type", "num")
    cur = ""
    if r:
        val = r["text_value"] if r["text_value"] is not None else _fmt(r["value"])
        src = f"<span class='muted'>{E(r['source'])}</span>"
        cur = f"<b>{E(val)}</b> {E(r['unit'] or '')} {src}<div>{verdict_badge(r['verdict'])}</div>"
    if r and r["limit_text"]:
        ltxt = r["limit_text"]
    else:
        ltxt = judge(con, m["id"], key, 0)[1] if typ == "num" else ("예" if lim.get("pass_value") else "기록만")
    if typ == "text":
        ltxt = "기록만"
    inp = ""
    if editable:
        if typ == "bool":
            inp = (f"<select id='v-{key}' aria-label='{E(lim['name'])}'><option value=''>—</option><option value='예'>예</option><option value='아니오'>아니오</option></select>")
        elif typ == "text":
            inp = f"<input id='v-{key}' aria-label='{E(lim['name'])}'>"
        else:
            inp = f"<input id='v-{key}' inputmode='decimal' size='8' aria-label='{E(lim['name'])}'>"
        inp += f" <button class='small' onclick=\"saveMeas('{E(m['serial'])}','{E(step)}','{E(key)}')\">저장</button>"
    star = "<span class='req' title='필수'>*</span>" if req else ""
    note = f"<div class='muted small'>{gloss(lim.get('note', ''))}</div>" if lim.get("note") else ""
    return (f"<tr><td>{gloss(lim.get('name', key))}{star}{note}</td><td class='muted'>{E(lim.get('unit', ''))}</td>"
            f"<td>{E(ltxt)} {tag_chip(lim.get('tag'))}<div class='muted small' title='출처'>{E(lim.get('src', ''))}</div></td>"
            f"<td>{cur}</td><td class='nowrap'>{inp}</td></tr>")


def page_motor(con, serial):
    m = get_motor(con, serial)
    seq = order()
    runs = con.execute("SELECT * FROM step_runs WHERE motor_id=? ORDER BY id", (m["id"],)).fetchall()
    run = open_run(con, m["id"])
    last_by_step = {}
    for r in runs:
        last_by_step[r["step"]] = r
    chips = []
    for c in seq:
        r = last_by_step.get(c)
        cls = "todo"
        if r:
            cls = {"합격": "ok", "재작업": "warn", "불량": "bad", "진행중": "now"}[r["result"]]
        if c == m["current_step"] and m["status"] == "진행" and not (run and run["step"] == c):
            cls += " next"
        chips.append(f"<a class='step {cls}' href='#s-{c}' title='{E(step_def(c)['name'])}'>{c}<small>{E(step_def(c).get('short', c))}</small></a>")
    status = m["status"]
    work = ""
    if status == "진행":
        if run:
            sd = step_def(run["step"])
            ck = json.loads(run["checklist"] or "{}")
            items = "".join(
                f"<label class='ck'><input type='checkbox' {'checked' if ck.get(it['id']) else ''} "
                f"onchange=\"checkItem({run['id']},'{E(it['id'])}',this.checked)\"> {ck_text(run['step'], it)}</label>" for it in sd.get("checklist", []))
            mrows = "".join(meas_row(con, m, run["step"], x["key"], x.get("req"), True) for x in sd.get("measure", []))
            mrows += "".join(meas_row(con, m, run["step"], d["key"], False, False) for d in sd.get("derived", []))
            elapsed = (time.time() - run["started_at"] - run["paused_total"] - ((time.time() - run["paused_at"]) if run["paused_at"] else 0)) / 60
            pause_btn = (f"<button onclick='pauseRun({run['id']},false)'>▶ 계속</button>" if run["paused_at"]
                         else f"<button onclick='pauseRun({run['id']},true)'>⏸ 잠깐 멈춤 (쉬는 시간·경화 대기)</button>")
            opts = "".join(f"<option value='{c}' {'selected' if c == run['step'] else ''}>{c} {E(step_def(c)['name'])}</option>" for c in seq)
            hard, soft = step_problems(con, m["id"], run["step"], run)
            probs = "".join(f"<li class='bad'>{E(x)}</li>" for x in hard)
            if soft:
                probs += (f"<li><details><summary>빠진 것 {len(soft)}개 (체크 안 함 {sum(1 for x in soft if x.startswith('체크'))}, "
                          f"측정 없음 {sum(1 for x in soft if x.startswith('측정'))})</summary><ul>"
                          + "".join(f"<li>{E(x)}</li>" for x in soft) + "</ul></details></li>")
            work = f"""
<section class="card now" id="work">
<h2>지금 하는 단계: {E(run['step'])} {E(sd['name'])} <span class="muted">({run['attempt']}번째 시도)</span></h2>
{guide_card(run['step'], heading=False)}
<p class="muted small">자동화 수준(계획서): {E(sd.get('auto', ''))}</p>
<p>작업 시간 <b>{mins_txt(elapsed)}</b> {'<span class="chip warn">멈춤</span>' if run['paused_at'] else ''} — 시작 {ts(run['started_at'])} {pause_btn}</p>
<h3>체크리스트 <span class="muted small">(* = 필수)</span></h3><div class="cklist">{items}</div>
<h3>측정값</h3>
<details><summary class="small">판정 색 뜻</summary>{legend_html()}</details>
<div class="tablewrap"><table class="meas"><tr><th>항목</th><th>단위</th><th>합격선</th><th>최근 값</th><th>넣기</th></tr>{mrows}</table></div>
<p class="muted small">꼬리표: <span class="tag t-잠정">잠정</span> <span class="tag t-추정">추정</span> <span class="tag t-가정">가정</span> = 아직 확정 안 된 합격선(가정 = 문서가 미정이라 이 앱이 임시로 넣음). 시험대 값은 <code>bench_host.py</code> 가 여기로 넣습니다.</p>
<h3>사진 (선택)</h3><input type="file" id="photo" accept="image/*" aria-label="사진 파일"> <button class="small" onclick="uploadPhoto('{E(m['serial'])}','{E(run['step'])}')">올리기</button>
<h3>끝내기</h3>
{('<ul class="probs">' + probs + '</ul>') if probs else '<p class="chip ok">빠진 것 없음</p>'}
<div class="finish">
 <label>작업자 <input id="operator" size="8"></label>
 <label>메모 <input id="note" size="40" placeholder="무엇을 했는지, 문제, 재작업 이유"></label>
 <label>작업 시간 직접(분) <input id="minutes" size="5" placeholder="자동"></label>
 <label><input type="checkbox" id="override"> 빠진 것 무시 (메모에 이유)</label>
 <div class="btns">
  <button class="ok" onclick="finishRun({run['id']},'합격')">✔ 합격 → 다음 단계</button>
  <span>재작업: <select id="backto" aria-label="돌아갈 단계">{opts}</select>
  <button class="warn" onclick="finishRun({run['id']},'재작업')">↺ 재작업</button></span>
  <button class="bad" onclick="if(confirm('이 모터를 불량(폐기)으로 끝낼까요?'))finishRun({run['id']},'불량')">✖ 불량(폐기)</button>
 </div></div>
</section>"""
        else:
            cs = m["current_step"]
            opts = "".join(f"<option value='{c}' {'selected' if c == cs else ''}>{c} {E(step_def(c)['name'])}</option>" for c in seq)
            work = f"""<section class="card now"><h2>다음 단계: {E(cs)} {E(step_def(cs)['name'])}</h2>
{guide_card(cs, heading=False)}
<p><button class="ok big" onclick="startStep('{E(m['serial'])}','{E(cs)}')">▶ {E(cs)} 시작 (시간 재기 시작)</button></p>
<p class="muted">다른 단계를 먼저 해야 하면: <select id="other" aria-label="다른 단계">{opts}</select> <button class="small" onclick="startStep('{E(m['serial'])}',document.getElementById('other').value)">그 단계 시작</button></p></section>"""
    else:
        work = f"<section class='card'><h2>이 모터는 {'완료' if status == '완료' else '불량(폐기)'} 상태입니다.</h2></section>"
    # 지난 기록
    hist = []
    for r in reversed(runs):
        hist.append(f"<tr><td>{E(r['step'])}</td><td>{r['attempt']}</td><td>{verdict_chip(r['result']) if r['result'] != '재작업' else '<span class=\"chip warn\">재작업</span>'}"
                    f"{(' → ' + E(r['back_to'])) if r['back_to'] else ''}</td><td>{ts(r['started_at'])}</td><td class='num'>{mins_txt(r['minutes'])}</td>"
                    f"<td>{E(r['operator'] or '')}</td><td>{E(r['note'] or '')}</td></tr>")
    meas = con.execute("SELECT * FROM measurements WHERE motor_id=? ORDER BY id DESC", (m["id"],)).fetchall()
    lim = limits()
    mh = "".join(f"<tr><td>{E(x['step'])}</td><td>{E(lim.get(x['key'], {}).get('name', x['key']))}</td>"
                 f"<td><b>{E(x['text_value'] if x['text_value'] is not None else _fmt(x['value']))}</b> {E(x['unit'] or '')}</td>"
                 f"<td>{verdict_badge(x['verdict'], False)} {tag_chip(x['tag'])}</td><td class='muted'>{E(x['limit_text'] or '')}</td>"
                 f"<td>{E(x['source'])}</td><td>{ts(x['created_at'])}</td><td class='muted small'>{E(x['note'] or '')} {E(os.path.basename(x['raw_file'] or ''))}</td></tr>" for x in meas)
    photos = con.execute("SELECT * FROM photos WHERE motor_id=? ORDER BY id DESC", (m["id"],)).fetchall()
    ph = "".join(f"<a href='/photo/{p['id']}' target='_blank' rel='noopener'><img src='/photo/{p['id']}' alt='{E(p['step'] or '')} 사진'><span>{E(p['step'] or '')}</span></a>" for p in photos)
    body = f"""
<section class="mhead">
 <div><h1>{E(m['serial'])}</h1><p>상태 <b>{E(status)}</b> · 만든 날 {ts(m['created_at'])} · {E(m['note'])}</p>
 <p><a href="/label/{E(m['serial'])}">라벨 인쇄 페이지</a> · <a href="/api/motors/{E(m['serial'])}">JSON</a></p></div>
 <div class="qr">{qr_svg(m['serial'], scale=4)}</div>
</section>
<nav class="steps">{''.join(chips)}</nav>
{work}
<h2>단계 기록</h2><div class="tablewrap"><table><tr><th>단계</th><th>시도</th><th>결과</th><th>시작</th><th>시간</th><th>작업자</th><th>메모</th></tr>{''.join(hist)}</table></div>
<h2>모든 측정값 <span class="muted small">(최근 것이 위)</span></h2><div class="tablewrap"><table><tr><th>단계</th><th>항목</th><th>값</th><th>판정</th><th>합격선</th><th>출처</th><th>시각</th><th>메모·원자료</th></tr>{mh}</table></div>
<h2>사진</h2><div class="photos">{ph or "<p class='muted'>없음</p>"}</div>
"""
    return layout(f"{m['serial']} — 수제 모터", body)


def page_config(con):
    lim = limits()
    used = {}
    for c in order():
        sd = step_def(c)
        for x in sd.get("measure", []) + sd.get("derived", []):
            used.setdefault(x["key"], []).append(c)
    rows = []
    for k, v in lim.items():
        pass_txt = "기록만"
        if v.get("type") == "bool":
            pass_txt = "예" if v.get("pass_value") else ("기록만" if v.get("pass_value") is None else "아니오")
        elif v.get("ref"):
            rf = v["ref"]
            pass_txt = f"{rf['key']}({rf['step']}) {'의 역수×' + str(rf['k']) if rf.get('kind') == 'inverse' else ''} ±{rf['tol_pct']}%"
        elif v.get("pass"):
            pass_txt = range_text(v["pass"]) + (f" / 검토 {range_text(v['warn'])}" if v.get("warn") else "")
        rows.append(f"<tr><td><code>{E(k)}</code></td><td>{E(v.get('name', ''))}</td><td>{E(', '.join(used.get(k, [])))}</td>"
                    f"<td>{E(pass_txt)} {E(v.get('unit', ''))}</td><td>{tag_chip(v.get('tag')) or '사양'}</td><td class='muted small'>{E(v.get('src', ''))}</td></tr>")
    steps = "".join(f"<li><b>{c}</b> {E(step_def(c)['name'])} — 체크 {len(step_def(c).get('checklist', []))}개, 측정 {len(step_def(c).get('measure', []))}개 <span class='muted'>({E(step_def(c).get('ref', ''))})</span></li>" for c in order())
    n_assumed = sum(1 for v in lim.values() if v.get("tag") == "가정")
    body = f"""<h1>합격선과 공정</h1>
<p>파일: <code>config/limits.json</code> (합격선), <code>config/process.json</code> (단계·체크리스트·순서). 고치고 새로고침하면 바로 반영됩니다. 이미 넣은 측정값의 판정은 넣을 때의 합격선으로 남습니다.</p>
<p><span class="tag t-가정">가정</span> {n_assumed}개 = 사양서·절차서가 미정이라 이 앱이 임시로 넣은 합격선입니다. 기준 모터(P-1)와 1호기 실측 뒤 꼭 바꾸세요.</p>
<h2>하는 순서</h2><ol class="order">{steps}</ol>
<h2>측정 항목과 합격선</h2><div class="tablewrap"><table><tr><th>키</th><th>항목</th><th>단계</th><th>합격선</th><th>꼬리표</th><th>출처</th></tr>{''.join(rows)}</table></div>"""
    return layout("합격선·공정 — 수제 모터", body)


def page_label(con, serial):
    m = get_motor(con, serial)
    return f"""<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>{E(serial)} 라벨</title>
<style>body{{font-family:sans-serif;background:#fff;color:#000;margin:16px}}.lab{{display:inline-flex;gap:10px;align-items:center;border:1px dashed #999;padding:8px}}
.lab svg{{width:28mm;height:28mm}}.t{{font:bold 16pt monospace}}.s{{font-size:9pt}}</style></head><body>
<div class="lab">{qr_svg(serial, scale=4)}<div><div class="t">{E(serial)}</div><div class="s">수제 BLDC 36N42P<br>{ts(m['created_at'])[:10]}</div></div></div>
<p class="s">브라우저 인쇄로 출력하세요 (내열 라벨 권장).</p></body></html>"""


# ───────────────────────── HTTP ─────────────────────────
MAX_BODY = 16 * 1024 * 1024
PHOTO_EXT = {".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".gif": "image/gif"}


class Handler(BaseHTTPRequestHandler):
    server_version = "MotorFactory/1"

    def log_message(self, fmt, *a):
        if not ARGS.quiet:
            sys.stderr.write("%s %s\n" % (self.log_date_time_string(), fmt % a))

    def _host_ok(self):
        host = (self.headers.get("Host") or "").split(":")[0]
        return host in ("127.0.0.1", "localhost")

    def _send(self, code, body, ctype="text/html; charset=utf-8", extra=None):
        if isinstance(body, str):
            body = body.encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Cache-Control", "no-store")
        for k, v in (extra or {}).items():
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(body)

    def _json(self, code, obj):
        self._send(code, json.dumps(obj, ensure_ascii=False), "application/json; charset=utf-8")

    def do_GET(self):
        if not self._host_ok():
            return self._send(403, "localhost only")
        u = urllib.parse.urlparse(self.path)
        p = u.path
        q = urllib.parse.parse_qs(u.query)
        try:
            with db() as con:
                if p == "/":
                    return self._send(200, page_dashboard(con))
                if p == "/config":
                    return self._send(200, page_config(con))
                if p == "/guide":
                    return self._send(200, page_guide(con))
                if p == "/bench":
                    return self._send(200, page_bench(con))
                if p == "/find":
                    s = (q.get("q", [""])[0]).strip().upper()
                    if re.fullmatch(r"\d+", s):
                        s = f"{process().get('serial_prefix', 'M-')}{int(s):04d}"
                    return self._send(303, "", extra={"Location": f"/m/{urllib.parse.quote(s)}"})
                mm = re.fullmatch(r"/m/([\w\-]+)", p)
                if mm:
                    return self._send(200, page_motor(con, mm.group(1)))
                mm = re.fullmatch(r"/label/([\w\-]+)", p)
                if mm:
                    return self._send(200, page_label(con, mm.group(1)))
                mm = re.fullmatch(r"/qr/([\w\-]+)\.svg", p)
                if mm:
                    get_motor(con, mm.group(1))
                    return self._send(200, qr_svg(mm.group(1)), "image/svg+xml")
                mm = re.fullmatch(r"/api/motors/([\w\-]+)", p)
                if mm:
                    return self._json(200, motor_json(con, mm.group(1)))
                mm = re.fullmatch(r"/export/(\w+)\.csv", p)
                if mm:
                    data = export(con, mm.group(1))
                    return self._send(200, data, "text/csv; charset=utf-8",
                                      {"Content-Disposition": f"attachment; filename={mm.group(1)}.csv"})
                mm = re.fullmatch(r"/photo/(\d+)", p)
                if mm:
                    ph = con.execute("SELECT * FROM photos WHERE id=?", (int(mm.group(1)),)).fetchone()
                    if not ph:
                        raise UserError("사진 없음")
                    path = os.path.join(photo_dir(), ph["filename"])
                    with open(path, "rb") as f:
                        return self._send(200, f.read(), PHOTO_EXT.get(os.path.splitext(path)[1].lower(), "application/octet-stream"))
                if p in ("/static/style.css", "/static/app.js"):
                    with open(os.path.join(STATIC_DIR, os.path.basename(p)), "rb") as f:
                        return self._send(200, f.read(), "text/css; charset=utf-8" if p.endswith(".css") else "text/javascript; charset=utf-8")
                if p == "/api/health":
                    return self._json(200, {"ok": True})
            return self._send(404, layout("없음", "<h1>페이지 없음</h1>"))
        except UserError as e:
            return self._send(404, layout("오류", f"<h1>{E(str(e))}</h1><p><a href='/'>현황판으로</a></p>"))

    def do_POST(self):
        if not self._host_ok():
            return self._json(403, {"error": "localhost only"})
        u = urllib.parse.urlparse(self.path)
        n = int(self.headers.get("Content-Length") or 0)
        if n > MAX_BODY:
            return self._json(413, {"error": "너무 큼 (16 MB까지)"})
        raw = self.rfile.read(n)
        try:
            with db() as con:
                if u.path == "/api/photo":
                    if self.headers.get("X-Upload") != "1":
                        raise UserError("잘못된 요청")
                    q = urllib.parse.parse_qs(u.query)
                    return self._json(200, save_photo(con, q.get("serial", [""])[0], q.get("step", [""])[0], q.get("name", ["photo.jpg"])[0], raw))
                if not (self.headers.get("Content-Type") or "").startswith("application/json"):
                    raise UserError("JSON으로 보내세요")
                d = json.loads(raw.decode("utf-8") or "{}")
                if u.path == "/api/motors":
                    return self._json(200, {"serial": create_motor(con, str(d.get("note", ""))[:200])})
                if u.path == "/api/step/start":
                    return self._json(200, {"run_id": start_step(con, d["serial"], d["step"], d.get("operator", ""))})
                if u.path == "/api/step/pause":
                    pause_run(con, int(d["run_id"]), bool(d.get("pause")))
                    return self._json(200, {"ok": True})
                if u.path == "/api/step/check":
                    check_item(con, int(d["run_id"]), str(d["item"]), d.get("checked"))
                    return self._json(200, {"ok": True})
                if u.path == "/api/step/finish":
                    return self._json(200, finish_step(con, int(d["run_id"]), d.get("result"), d.get("back_to"),
                                                       str(d.get("note", "")), bool(d.get("override")), d.get("minutes"), d.get("operator")))
                if u.path == "/api/measure":
                    return self._json(200, add_measurement(con, d["serial"], d["step"], d["key"], d["value"],
                                                           str(d.get("source", "수동"))[:20], str(d.get("note", ""))[:500],
                                                           str(d.get("raw_file", ""))[:300]))
            return self._json(404, {"error": "없는 주소"})
        except UserError as e:
            return self._json(400, {"error": str(e)})
        except (KeyError, ValueError, TypeError) as e:
            return self._json(400, {"error": f"요청 형식 오류: {e}"})


def motor_json(con, serial):
    m = get_motor(con, serial)
    runs = [dict(r) for r in con.execute("SELECT * FROM step_runs WHERE motor_id=? ORDER BY id", (m["id"],))]
    meas = [dict(r) for r in con.execute("SELECT * FROM measurements WHERE motor_id=? ORDER BY id", (m["id"],))]
    return {"motor": dict(m), "runs": runs, "measurements": meas}


def photo_dir():
    d = os.path.join(os.path.dirname(os.path.abspath(ARGS.db)), "photos")
    os.makedirs(d, exist_ok=True)
    return d


def save_photo(con, serial, step, name, data):
    m = get_motor(con, serial)
    ext = os.path.splitext(name)[1].lower()
    if ext not in PHOTO_EXT:
        raise UserError("사진은 jpg / png / webp / gif 만")
    if not data:
        raise UserError("빈 파일")
    fn = f"{serial}_{step or 'x'}_{datetime.now().strftime('%Y%m%d_%H%M%S_%f')}{ext}"
    with open(os.path.join(photo_dir(), fn), "wb") as f:
        f.write(data)
    run = open_run(con, m["id"])
    cur = con.execute("INSERT INTO photos(motor_id,step,run_id,filename,created_at) VALUES(?,?,?,?,?)",
                      (m["id"], step, run["id"] if run else None, fn, time.time()))
    return {"id": cur.lastrowid}


def main():
    global ARGS
    ap = argparse.ArgumentParser(description="수제 모터 공정 기록 앱")
    ap.add_argument("--port", type=int, default=8770)
    ap.add_argument("--db", default=os.path.join(HERE, "data", "motors.db"))
    ap.add_argument("--quiet", action="store_true")
    ARGS = ap.parse_args()
    for st in (sys.stdout, sys.stderr):  # 윈도 콘솔(cp949)에서도 안 죽게
        try:
            st.reconfigure(errors="replace")
        except (AttributeError, ValueError):
            pass
    init_db()
    process(), limits()  # 설정 파일이 깨졌으면 여기서 바로 알림
    srv = ThreadingHTTPServer(("127.0.0.1", ARGS.port), Handler)
    print(f"수제 모터 공정 앱: http://127.0.0.1:{ARGS.port}  (DB: {ARGS.db}) - 끄려면 Ctrl+C", flush=True)
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
