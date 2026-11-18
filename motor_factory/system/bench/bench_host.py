"""시험대 PC 프로그램: ESP32 시험대(또는 가짜 시험대)의 직렬 줄을 읽고, 결과를 공정 앱 DB에 넣습니다.

예 (하드웨어 없이):
  python -I bench_host.py --sim selftest --serial M-0001
  python -I bench_host.py --sim heat --serial M-0001 --power-w 7.7
  python -I bench_host.py --sim kv --serial M-0001 --vrms 5.15
진짜 시험대:  --port COM5  (pyserial 필요: pip install pyserial)

명령: monitor / selftest(뽑기 시험) / heat(열 시험) / coast(저절로 멈추기) / kv / kt / tare / cal
원자료(받은 줄 전부)는 data/bench_logs/ 에 CSV로 남깁니다(처리 전 데이터 보관).
"""
import argparse
import json
import math
import os
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
LOG_DIR = os.path.join(os.path.dirname(HERE), "data", "bench_logs")


class Abort(Exception):
    pass


# ───────────────────────── 직렬 연결 ─────────────────────────
class Link:
    def __init__(self, args):
        self.args = args
        self.is_sim = args.sim
        if self.is_sim:
            from sim_device import SimBench
            self.dev = SimBench(speed=args.speed)
        else:
            try:
                import serial  # pyserial
            except ImportError:
                raise Abort("진짜 시험대에는 pyserial 이 필요합니다:  pip install pyserial   (하드웨어 없이 해 보려면 --sim)")
            self.dev = serial.Serial(args.port, args.baud, timeout=0.5)
            time.sleep(2.0)  # ESP32 가 포트를 열 때 리셋되므로 기다림
        self.last = None   # 마지막 D 줄 (dict)
        self.events = []
        self.replies = []
        self.ping_at = 0.0
        self.pinging = True
        os.makedirs(args.log_dir, exist_ok=True)
        stamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        name = f"{args.serial or 'nomotor'}_{args.cmd}_{stamp}{'_sim' if self.is_sim else ''}.csv"
        self.log_path = os.path.join(args.log_dir, name)
        self.log = open(self.log_path, "w", encoding="utf-8", newline="")
        self.log.write(f"# 만든 시각 {datetime.now().isoformat(timespec='seconds')}\n")
        self.log.write(f"# 입력 {json.dumps(vars(args), ensure_ascii=False)}\n")
        self.log.write("# pc_time,line\n")

    def close(self):
        try:
            self.send("DISARM")
        except Exception:
            pass
        self.log.close()
        self.dev.close()

    def send(self, cmd):
        self.dev.write((cmd + "\n").encode())
        self.log.write(f"{time.time():.3f},>{cmd}\n")

    def sim(self, cmd):
        """사람 손 흉내 (가짜 시험대에서만)."""
        if self.is_sim:
            self.send("SIM " + cmd)

    def poll(self, timeout=0.5):
        """한 줄 읽고 처리. 1초마다 PING (pinging 이 켜져 있을 때)."""
        now = time.monotonic()
        if self.pinging and now - self.ping_at > (1.0 / self.args.speed if self.is_sim else 1.0):
            self.ping_at = now
            self.send("PING")
        raw = self.dev.readline(timeout) if self.is_sim else self.dev.readline()
        if not raw:
            return None
        s = raw.decode("utf-8", "replace").strip()
        if not s:
            return None
        self.log.write(f"{time.time():.3f},{s}\n")
        if s.startswith("D,"):
            p = s.split(",")
            f = lambda x: float("nan") if x == "nan" else float(x)
            try:
                self.last = {"ms": int(p[1]), "state": p[2], "t": [f(x) for x in p[3:7]], "g": f(p[7]),
                             "hz": float(p[8]), "relay": int(p[9]), "remain": int(p[10])}
            except (IndexError, ValueError):
                return s
            if self.args.verbose:
                print(s)
        elif s.startswith("E,"):
            self.events.append(s.split(","))
            print("  사건:", s)
        elif s.startswith(("OK", "ERR", "S,", "I,")):
            if not s.startswith("OK PING"):
                self.replies.append(s)
                if self.args.verbose or s.startswith("ERR"):
                    print("  응답:", s)
        return s

    def cmd(self, cmd, timeout=3.0):
        """명령 보내고 OK/ERR 기다림."""
        word = cmd.split()[0].upper()
        self.replies.clear()
        self.send(cmd)
        t_end = time.monotonic() + timeout
        while time.monotonic() < t_end:
            self.poll(0.2)
            for r in self.replies:
                if r.startswith(f"OK {word}") or r.startswith(f"ERR {word}") or (word == "STATUS" and r.startswith("S,")):
                    return r
        raise Abort(f"시험대가 '{cmd}'에 답하지 않음 (선·포트 확인)")

    def wait_data(self, timeout=5.0):
        t_end = time.monotonic() + timeout
        self.last = None
        while time.monotonic() < t_end:
            self.poll(0.3)
            if self.last:
                return self.last
        raise Abort("측정 줄(D)이 안 옴")

    def wait_event(self, kind, timeout_dev_s, start_ms=None):
        """기기 시간 기준 timeout_dev_s 안에 E,<ms>,<kind> 를 기다림."""
        n0 = len(self.events)
        start = start_ms if start_ms is not None else (self.last or {"ms": 0})["ms"]
        t_real_end = time.monotonic() + (timeout_dev_s / (self.args.speed if self.is_sim else 1.0)) + 10
        while time.monotonic() < t_real_end:
            self.poll(0.3)
            for e in self.events[n0:]:
                if e[2] == kind:
                    return e
            if self.last and self.last["ms"] - start > timeout_dev_s * 1000:
                break
        return None


def ask(args, msg):
    """진짜 시험대에서는 사람에게 묻고, 가짜에서는 자동으로 '예'."""
    if args.sim or args.yes:
        print(f"  [자동] {msg} → 예")
        return True
    a = input(f"  {msg} (y/n) ").strip().lower()
    return a in ("y", "yes", "예", "ㅛ")


# ───────────────────────── 앱으로 보내기 ─────────────────────────
def post(args, link, step, key, value, note=""):
    if not args.serial:
        print(f"  (일련번호 없음 — 앱에 안 넣음) {key} = {value}")
        return
    body = json.dumps({"serial": args.serial, "step": step, "key": key, "value": value,
                       "source": "시뮬" if args.sim else "시험대", "note": note[:480], "raw_file": link.log_path}).encode()
    req = urllib.request.Request(args.app.rstrip("/") + "/api/measure", body, {"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=5) as r:
            res = json.loads(r.read())
        print(f"  → 앱 {args.serial} {step} {key} = {value}  판정: {res.get('verdict')} ({res.get('limit')})")
    except urllib.error.HTTPError as e:
        print(f"  → 앱 오류: {e.read().decode('utf-8', 'replace')}")
    except urllib.error.URLError as e:
        print(f"  → 앱에 연결 못 함 ({e.reason}). 값은 원자료 파일에 남아 있음: {link.log_path}")


def dev_s(link):
    return (link.last or {"ms": 0})["ms"] / 1000.0


# ───────────────────────── 시험들 ─────────────────────────
def t_monitor(args, link):
    link.args.verbose = True
    t_end = time.monotonic() + args.seconds / (args.speed if args.sim else 1.0)
    while time.monotonic() < t_end:
        link.poll(0.3)


def _arm(link, timeout_s, coil, base):
    r = link.cmd(f"ARM {int(timeout_s)} {coil:.1f} {base:.1f}")
    if r.startswith("ERR"):
        raise Abort(f"ARM 거절: {r}  (NOT_COLD = NTC 4개가 서로 5 ℃ 넘게 다름 → 식힌 뒤 다시)")


def _expect_trip(args, link, name, want_prefix, timeout_s, action, undo=None):
    print(f"\n[{name}]")
    start = link.wait_data()["ms"]
    action()
    e = link.wait_event("TRIP", timeout_s, start)
    if undo:
        undo()
    ok = bool(e) and e[3].startswith(want_prefix)
    d = link.wait_data()
    relay_off = d["relay"] == 0
    if ok and relay_off and not args.sim:
        relay_off = ask(args, "전원 출력이 실제로 꺼졌습니까? (멀티미터·전구로 확인) 부저가 울립니까?")
    took = (e and (int(e[1]) - start) / 1000.0)
    print(f"  결과: {'통과' if ok and relay_off else '실패'} — 사건 {e[3] if e else '없음'}, 릴레이 {'끊김' if d['relay'] == 0 else '닫힘!'}"
          + (f", {took:.1f}초 만에" if e else ""))
    link.cmd("RESET")
    return ok and relay_off, f"{name}:{e[3] if e else '없음'}({took:.1f}s)" if e else f"{name}:없음"


def t_selftest(args, link):
    print("뽑기 시험(차단 자체 시험) — 모터 전원은 켜지 않은 채(무통전) 하세요. 차단 모듈 출력에 전구나 멀티미터를 달면 확인이 쉽습니다.")
    link.cmd("RESET")
    d = link.wait_data()
    if any(math.isnan(x) for x in d["t"]):
        raise Abort(f"NTC 값이 이상함 {d['t']} — 선을 확인하세요")
    print(f"  지금 NTC: {d['t']} ℃")
    results, notes = [], []

    # 1) 시간 초과
    def a1():
        _arm(link, 3, args.coil_stop, args.base_stop)
    ok, n = _expect_trip(args, link, "1 시간 초과 (3초)", "TIMEOUT", 8, a1)
    results.append(ok); notes.append(n)

    # 2) NTC 단선 (뽑기)
    def a2():
        _arm(link, 600, args.coil_stop, args.base_stop)
        if not args.sim:
            print("  >>> 지금 코일 NTC 하나의 선을 뽑으세요 (60초 안에) <<<")
        link.sim("UNPLUG 2")

    def u2():
        if not args.sim:
            ask(args, "뽑은 NTC를 다시 꽂았습니까?")
        link.sim("PLUG 2")
    ok, n = _expect_trip(args, link, "2 NTC 뽑기 (단선)", "NTC_OPEN", 60, a2, u2)
    results.append(ok); notes.append(n)

    # 3) PC 신호 끊김
    def a3():
        _arm(link, 600, args.coil_stop, args.base_stop)
        link.pinging = False
    ok, n = _expect_trip(args, link, "3 PC 신호 끊김 (3초)", "HOST_LOST", 10, a3, lambda: setattr(link, "pinging", True))
    results.append(ok); notes.append(n)

    # 4) 과열 — 정지 값을 지금 온도 + 3 ℃로 낮춰 잡고 손가락으로 데움
    d = link.wait_data()
    low = min(max(d["t"][:3]) + 3.0, args.coil_stop)

    def a4():
        _arm(link, 600, low, args.base_stop)
        if not args.sim:
            print(f"  >>> 코일 NTC1을 손가락으로 꼭 쥐세요 ({low:.1f} ℃에서 끊겨야 함, 120초 안에) <<<")
        link.sim("WARM 1 on")

    def u4():
        if not args.sim:
            print("  손을 떼세요.")
        link.sim("WARM 1 off")
    ok, n = _expect_trip(args, link, f"4 과열 ({low:.1f} ℃)", "OVERTEMP", 120, a4, u4)
    results.append(ok); notes.append(n)

    passed = all(results)
    print(f"\n뽑기 시험 {'통과' if passed else '실패'}: {sum(results)}/{len(results)}")
    post(args, link, args.step or "P11", "cutoff_pull_test", passed, "; ".join(notes))
    if not passed:
        raise Abort("차단이 모든 조건에서 끊지 않았습니다. 열 시험 금지 — 배선·펌웨어를 확인하세요.")
    return passed


def t_heat(args, link):
    print("열 시험 (M6 직류). 시작 전에 뽑기 시험을 먼저 합니다 (절차서 M5: 열 시험마다 직전 1회 필수).")
    t_selftest(args, link)
    # 과열 시험으로 데운 NTC1 이 식을 때까지 (NTC 4개가 서로 1.5 ℃ 안, 최대 기기 시간 20분)
    d = link.wait_data()
    ms_cool = d["ms"]
    while max(d["t"]) - min(d["t"]) >= 1.5:
        if d["ms"] - ms_cool > 20 * 60 * 1000:
            raise Abort(f"NTC가 서로 1.5 ℃ 안으로 안 식음: {d['t']}")
        if not args.sim and (d["ms"] // 1000) % 30 == 0:
            print(f"  식히는 중... {d['t']}")
        d = link.wait_data()
    if not ask(args, f"전원을 정전류 {args.current_a} A 로 맞췄고, 사람이 지켜보며, 소화기가 손 닿는 곳에 있습니까?"):
        raise Abort("시작 안 함")
    link.cmd("RESET")
    d0 = link.wait_data()
    t_start = d0["t"]
    amb = sum(t_start) / 4
    print(f"  시작 온도 {t_start} → 실내(평균) {amb:.1f} ℃")
    max_min = args.minutes
    _arm(link, min(max_min * 60 + 30, 6000), args.coil_stop, args.base_stop)
    link.sim(f"HEAT {args.power_w or 7.7}")
    ms0 = link.wait_data()["ms"]
    hist = []  # (s, coilmax)
    cmax = bmax = -1e9
    reason = "시간 끝"
    n_ev = len(link.events)
    last_print = 0
    while True:
        link.poll(0.3)
        d = link.last
        if not d:
            continue
        s = (d["ms"] - ms0) / 1000
        c = max(d["t"][:3])
        if not math.isnan(c):
            cmax = max(cmax, c)
        if not math.isnan(d["t"][3]):
            bmax = max(bmax, d["t"][3])
        if not hist or s - hist[-1][0] >= 10:
            hist.append((s, c))
        if s - last_print >= 300:
            last_print = s
            print(f"  {s / 60:5.1f}분  코일 {d['t'][:3]}  받침면 {d['t'][3]}")
        trips = [e for e in link.events[n_ev:] if e[2] == "TRIP"]
        if trips:
            reason = f"차단 {trips[0][3]} {trips[0][4]}"
            break
        if s >= max_min * 60:
            break
        if s >= 15 * 60:  # 10분 동안 상승 ≤ 0.5 ℃ 면 끝 (절차서 M6)
            past = [h for h in hist if h[0] <= s - 600]
            if past and c - past[-1][1] <= 0.5:
                reason = "안정 (10분 상승 ≤ 0.5 ℃)"
                break
    link.sim("HEAT 0")
    link.cmd("DISARM")
    if reason.startswith("차단"):
        link.cmd("RESET")
    rise = cmax - amb
    note = f"{reason}; {s / 60:.1f}분; 시작 평균 {amb:.1f} ℃; 직류 {args.current_a} A"
    print(f"\n열 시험 끝: {reason}, 코일 최고 {cmax:.1f} ℃, 받침면 최고 {bmax:.1f} ℃, 상승 {rise:.1f} K")
    step = args.step or "P11"
    post(args, link, step, "coil_max_c", round(cmax, 1), note)
    post(args, link, step, "base_max_c", round(bmax, 1), note)
    post(args, link, step, "temp_rise_k", round(rise, 1), note + " (NTC 최고값 기준)")
    if args.power_w:
        post(args, link, step, "heat_power_w", args.power_w, "사용자가 입력한 전압×전류")


def _rpm(hz, args):
    return hz * 60.0 / args.pole_pairs


def t_coast(args, link):
    print(f"저절로 멈추기 시험: 드릴로 {args.target_rpm:.0f} rpm 넘게 돌린 뒤 놓습니다 (리드는 아무 데도 잇지 않음).")
    link.wait_data()
    if not args.sim:
        print("  >>> 지금 드릴로 돌리고, 놓으세요. 멈추면 자동으로 끝납니다 (최대 60초) <<<")
    link.sim(f"SPIN {args.target_rpm * 1.1:.0f}")
    pts, peak = [], 0.0
    t_end = time.monotonic() + (60 / args.speed if args.sim else 60) + 5
    while time.monotonic() < t_end:
        link.poll(0.3)
        d = link.last
        if not d:
            continue
        r = _rpm(d["hz"], args)
        pts.append((d["ms"] / 1000, r))
        peak = max(peak, r)
        if peak > args.target_rpm and r < 50:
            break
    ip = max(range(len(pts)), key=lambda i: pts[i][1]) if pts else 0
    after = pts[ip:]
    hi = next((t for t, r in after if peak > args.target_rpm and r <= args.target_rpm), None)
    lo = next((t for t, r in after if hi is not None and t > hi and r <= 100), None)
    if hi is None or lo is None:
        raise Abort(f"속도가 {args.target_rpm:.0f} rpm 까지 안 올라갔거나 100 rpm 아래로 안 내려감 (최고 {peak:.0f} rpm)")
    tt = lo - hi
    print(f"  최고 {peak:.0f} rpm, {args.target_rpm:.0f}→100 rpm {tt:.2f}초")
    step = args.step or "P11"
    post(args, link, step, "coast_start_rpm", round(peak), f"극쌍 {args.pole_pairs}")
    post(args, link, step, "coast_time_s", round(tt, 2), f"{args.target_rpm:.0f}→100 rpm")


def t_kv(args, link):
    if not args.vrms:
        raise Abort("--vrms 필요 (같은 순간 멀티미터 교류 전압)")
    print(f"KV: 드릴로 일정하게 약 {args.target_rpm:.0f} rpm 유지, 멀티미터 V_rms = {args.vrms} (같은 순간에 읽은 값)")
    link.sim(f"SPIN {args.target_rpm:.0f} HOLD")
    for _ in range(3):
        link.wait_data()
    hz = []
    for _ in range(6):
        hz.append(link.wait_data()["hz"])
    link.sim("SPIN 0")
    f = sum(hz) / len(hz)
    rpm = _rpm(f, args)
    if rpm < 100:
        raise Abort(f"속도가 너무 낮음 ({rpm:.0f} rpm) — 비교기 배선 확인")
    spread = (max(hz) - min(hz)) / f * 100
    k = math.sqrt(6) if args.branch else math.sqrt(2)
    kv = rpm / (k * args.vrms)
    key = args.key or ("kv_a1" if args.branch else "kv_final")
    step = args.step or ("P3" if args.branch else "P11")
    print(f"  주파수 {f:.2f} Hz (흔들림 {spread:.1f} %) → {rpm:.0f} rpm → KV {kv:.1f}")
    if spread > 3:
        print("  주의: 측정 중 속도가 3 % 넘게 흔들렸습니다. 드릴 고정을 확인하고 다시 재는 것이 좋습니다.")
    post(args, link, step, key, round(kv, 2),
         f"{f:.2f} Hz, {rpm:.0f} rpm, V_rms {args.vrms} ({'가지 √6' if args.branch else '선간 √2'}), 흔들림 {spread:.1f}%")


def t_kt(args, link):
    if not args.current_a:
        raise Abort("--current-a 필요 (드라이버 전류 한계로 고정한 상전류)")
    print(f"Kt: 팔 {args.arm_mm} mm, 전류 {args.current_a} A (5초 이내). 기계식 멈춤 막대를 먼저!")
    if not args.sim:
        ask(args, "드라이버로 전류를 주는 중입니까?")
    newton_guess = 0.1 * args.current_a / (args.arm_mm / 1000)
    link.sim(f"LOAD {newton_guess / 9.80665 * 1000:.0f}")
    gs = [link.wait_data()["g"] for _ in range(4)]
    link.sim("LOAD 0")
    gs = [g for g in gs if not math.isnan(g)]
    if not gs:
        raise Abort("로드셀 값이 없음 (HX711 배선 / TARE·CAL 확인)")
    g = sum(gs) / len(gs)
    force = g / 1000 * 9.80665
    torque = force * args.arm_mm / 1000
    kt = torque / args.current_a
    print(f"  {g:.0f} g → {force:.2f} N → {torque:.3f} N·m → Kt {kt:.4f} N·m/A")
    post(args, link, args.step or "P11", "kt_nm_per_a", round(kt, 4),
         f"{g:.0f} g, 팔 {args.arm_mm} mm, {args.current_a} A (정·역방향 평균은 두 번 재서 직접)")


def t_tare(args, link):
    print(link.cmd("TARE", timeout=5))


def t_cal(args, link):
    print(f"로드셀 보정: 알려진 무게 {args.grams} g 를 올리고 엔터")
    if not args.sim:
        input()
    print(link.cmd(f"CAL {args.grams}", timeout=5))


TESTS = {"monitor": t_monitor, "selftest": t_selftest, "heat": t_heat, "coast": t_coast, "kv": t_kv, "kt": t_kt,
         "tare": t_tare, "cal": t_cal}


def main(argv=None):
    for st in (sys.stdout, sys.stderr):
        try:
            st.reconfigure(errors="replace")
        except (AttributeError, ValueError):
            pass
    ap = argparse.ArgumentParser(description="수제 모터 시험대 PC 프로그램")
    ap.add_argument("cmd", choices=sorted(TESTS))
    g = ap.add_mutually_exclusive_group(required=True)
    g.add_argument("--sim", action="store_true", help="가짜 시험대 (하드웨어 없이)")
    g.add_argument("--port", help="직렬 포트 (예: COM5)")
    ap.add_argument("--baud", type=int, default=115200)
    ap.add_argument("--speed", type=float, default=200.0, help="가짜 시험대 시간 배속")
    ap.add_argument("--serial", help="모터 일련번호 (예: M-0001). 없으면 앱에 안 넣음")
    ap.add_argument("--step", help="앱의 단계 (기본: kv --branch → P3, 나머지 P11)")
    ap.add_argument("--key", help="kv 결과를 넣을 항목 키 (예: kv_pre)")
    ap.add_argument("--app", default="http://127.0.0.1:8770")
    ap.add_argument("--log-dir", default=LOG_DIR, help="원자료 CSV 폴더")
    ap.add_argument("--coil-stop", type=float, default=65.0, help="코일 차단 ℃ (기본 65 = N52 정지 70 − 5, 펌웨어 한계 80)")
    ap.add_argument("--base-stop", type=float, default=50.0, help="받침면 차단 ℃ (펌웨어 한계 55)")
    ap.add_argument("--minutes", type=float, default=90, help="열 시험 최대 분")
    ap.add_argument("--power-w", type=float, help="열 시험 발열 W (전압 × 전류, 직접 잼)")
    ap.add_argument("--current-a", type=float, default=8.0, help="열 시험 직류 / Kt 시험 상전류")
    ap.add_argument("--vrms", type=float, help="KV: 멀티미터 교류 전압")
    ap.add_argument("--branch", action="store_true", help="KV: 가지 A1 하나만 잼 (G-KV)")
    ap.add_argument("--target-rpm", type=float, default=600)
    ap.add_argument("--pole-pairs", type=int, default=21)
    ap.add_argument("--arm-mm", type=float, default=100)
    ap.add_argument("--grams", type=float, default=1000)
    ap.add_argument("--seconds", type=float, default=10)
    ap.add_argument("--yes", action="store_true", help="확인 질문에 모두 '예' (진짜 시험대에서는 쓰지 마세요)")
    ap.add_argument("-v", "--verbose", action="store_true")
    args = ap.parse_args(argv)
    if args.coil_stop > 80 or args.base_stop > 55:
        print("차단 온도가 펌웨어 한계(코일 80 / 받침면 55)보다 높습니다.")
        return 2
    link = None
    try:
        link = Link(args)
        link.wait_data(8)
        TESTS[args.cmd](args, link)
        return 0
    except Abort as e:
        print("멈춤:", e)
        return 1
    except KeyboardInterrupt:
        print("사용자가 멈춤")
        return 1
    finally:
        if link:
            link.close()
            print("원자료:", link.log_path)


if __name__ == "__main__":
    sys.exit(main())
