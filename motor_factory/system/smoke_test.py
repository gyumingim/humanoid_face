"""빠른 연기 시험(smoke test): 앱을 임시 DB로 띄우고, 모터 하나를 P0~P12까지 가짜 시험대 값으로 통과시키고,
재작업·불량 흐름과 CSV 내보내기를 확인한 뒤 서버를 끕니다. 창을 열지 않습니다.

  python -I smoke_test.py
"""
import json
import os
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
PORT = 8771
BASE = f"http://127.0.0.1:{PORT}"
OK = []


def call(path, data=None):
    req = urllib.request.Request(BASE + path, json.dumps(data).encode() if data is not None else None,
                                 {"Content-Type": "application/json"} if data is not None else {})
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            body = r.read()
            return r.status, (json.loads(body) if r.headers.get("Content-Type", "").startswith("application/json") else body)
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read() or b"{}")


def check(cond, what):
    print(("  OK  " if cond else "  실패 ") + what)
    if not cond:
        raise SystemExit(f"연기 시험 실패: {what}")
    OK.append(what)


def meas(serial, step, values):
    for k, v in values.items():
        st, r = call("/api/measure", {"serial": serial, "step": step, "key": k, "value": v})
        check(st == 200, f"{step} {k}={v} → {r.get('verdict') if st == 200 else r}")


def tick_all(run_id, step):
    proc = json.load(open(os.path.join(HERE, "config", "process.json"), encoding="utf-8"))
    for it in proc["steps"][step]["checklist"]:
        call("/api/step/check", {"run_id": run_id, "item": it["id"], "checked": True})


def bench(tmp, *a):
    cmd = [sys.executable, "-I", os.path.join(HERE, "bench", "bench_host.py"), "--sim", "--speed", "400",
           "--app", BASE, "--log-dir", os.path.join(tmp, "bench_logs"), *a]
    r = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=300)
    check(r.returncode == 0, "시험대(가짜) " + " ".join(a) + ("" if r.returncode == 0 else "\n" + r.stdout[-2000:] + r.stderr[-2000:]))
    return r.stdout


GOOD = {
    "P0": {"design_spec_version": "motor_spec_v1"},
    "P1": {"stator_od_mm": 100.02, "stack_h_mm": 20.1, "stator_id_mm": 78.0, "tooth_count": 36, "slot_open_mm": 1.8,
           "coat_insulation_ol": "예", "magnet_dim_ok": "예", "magnet_flux_dev_pct": 3.1, "wire_dia_mm": 0.54},
    "P2": {"exposed_iron_spots": 1, "burr_count_after": 0},
    "P7": {"magnet_polarity_errors": 0, "magnet_step_mm": 0.05, "plug_gauge_08_pass": "예", "plug_gauge_10_pass": "예"},
    "P8": {"hall_peak_count": 42, "hall_alternating_ok": "예", "hall_peak_dev_pct": 6, "static_balance_ok": "예"},
    "P3": {"turn_error_total": 0, "gap_intrusion_count": 0},  # kv_a1 은 시험대가 넣음
    "P4": {"ntc1_kohm": 10.1, "ntc2_kohm": 9.9, "ntc3_kohm": 10.0, "lead_pull_ok": "예"},
    "P5": {"branch_r_A1": 71.0, "branch_r_A2": 70.6, "branch_r_B1": 71.4, "branch_r_B2": 70.9, "branch_r_C1": 71.8,
           "branch_r_C2": 70.4, "polarity_ok": "예", "coil_core_ol": "예", "branch_branch_ol": "예",
           "gemf_a_mv": 12, "gemf_b_mv": 18, "gemf_c_mv": 9, "line_r_ab": 72.1, "line_r_bc": 71.5, "line_r_ca": 72.6,
           "coil_ntc_ol": "예"},
    "P9": {"gap_gauge_all_pass": "예", "axial_offset_mm": 0.2, "hand_spin_ok": "예", "kv_pre_pair_dev_pct": 1.2, "spin_light_ok": "예"},
    "P6": {"impreg_coil_firm": "예", "ring_gauge_pass": "예", "recheck_p52_ok": "예", "weight_gain_g": 5.2},
    "P10": {"encoder_cal_ok": "예", "pole_pairs": 21, "fwd_rev_current_diff_pct": 4},
    "P11": {"line_r_ab": 72.3, "line_r_bc": 71.8, "line_r_ca": 72.9, "inductance_dev_pct": 2.1, "noload_current_a": 0.9,
            "golden_noload_current_a": 0.75, "cogging_pct": 1.4, "heat_r_change_pct": 0.8, "vibration_ok": "예"},
    "P12": {"label_attached": "예", "lot_recorded": "스테이터 10020 lot A, 자석 N52 lot 1"},
}


def main():
    tmp = tempfile.mkdtemp(prefix="mf_smoke_")
    dbp = os.path.join(tmp, "motors.db")
    srv = subprocess.Popen([sys.executable, "-I", os.path.join(HERE, "app.py"), "--port", str(PORT), "--db", dbp, "--quiet"],
                           stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
    try:
        for _ in range(50):
            try:
                if call("/api/health")[0] == 200:
                    break
            except (urllib.error.URLError, ConnectionError):
                time.sleep(0.2)
        check(call("/api/health")[0] == 200, "앱이 뜸 (127.0.0.1)")
        st, r = call("/api/motors", {"note": "연기 시험 1호기"})
        sn = r["serial"]
        check(sn == "M-0001", f"모터 만듦 {sn}")
        st, svg = call(f"/qr/{sn}.svg")
        check(st == 200 and svg.startswith(b"<svg"), "QR 그림")

        proc = json.load(open(os.path.join(HERE, "config", "process.json"), encoding="utf-8"))
        for step in proc["order"]:
            st, r = call("/api/step/start", {"serial": sn, "step": step, "operator": "smoke"})
            check(st == 200, f"{step} 시작")
            run = r["run_id"]
            if step == "P1":  # 재작업 흐름: 슬롯 입구가 좁게 나와 재작업 → 다시 잼
                meas(sn, "P1", {"tooth_count": 35})
                st, r = call("/api/step/finish", {"run_id": run, "result": "합격"})
                check(st == 400 and "불합격" in r["error"], "불합격 값이 있으면 합격으로 못 끝냄")
                st, r = call("/api/step/finish", {"run_id": run, "result": "재작업", "note": "치 수 다시 세기"})
                check(st == 200 and r["next"] == "P1", "재작업 → 같은 단계로")
                st, r = call("/api/step/start", {"serial": sn, "step": "P1"})
                run = r["run_id"]
            meas(sn, step, GOOD[step])
            if step == "P3":
                bench(tmp, "kv", "--serial", sn, "--branch", "--vrms", "2.97")
            if step == "P9":
                bench(tmp, "kv", "--serial", sn, "--step", "P9", "--key", "kv_pre", "--vrms", "5.15")
            if step == "P11":
                bench(tmp, "heat", "--serial", sn, "--power-w", "7.7")
                bench(tmp, "kv", "--serial", sn, "--vrms", "5.15")
                bench(tmp, "kt", "--serial", sn, "--current-a", "10")
                bench(tmp, "coast", "--serial", sn)
            tick_all(run, step)
            time.sleep(0.05)
            st, r = call("/api/step/finish", {"run_id": run, "result": "합격", "operator": "smoke"})
            check(st == 200, f"{step} 합격 → 다음 {r.get('next') if st == 200 else r}")

        st, mj = call(f"/api/motors/{sn}")
        check(mj["motor"]["status"] == "완료", "모터 상태 = 완료")
        latest = {}
        for x in mj["measurements"]:
            latest[(x["step"], x["key"])] = x
        for k in [("P3", "kv_a1"), ("P11", "kv_final"), ("P11", "kt_nm_per_a"), ("P11", "cutoff_pull_test"),
                  ("P11", "coil_max_c"), ("P11", "thermal_res_kw"), ("P5", "line_r_mean"), ("P11", "noload_ratio")]:
            x = latest.get(k)
            check(x is not None, f"{k[0]} {k[1]} = {x and (x['value'] if x['text_value'] is None else x['text_value'])} "
                                 f"[{x and x['verdict']}] 출처 {x and x['source']}")
        check(latest[("P3", "kv_a1")]["source"] == "시뮬", "시험대 값이 시뮬 출처로 들어감")

        # 불량 흐름
        st, r = call("/api/motors", {"note": "불량 시험"})
        sn2 = r["serial"]
        st, r = call("/api/step/start", {"serial": sn2, "step": "P0"})
        st, r = call("/api/step/finish", {"run_id": r["run_id"], "result": "불량", "note": "시험"})
        st, mj2 = call(f"/api/motors/{sn2}")
        check(mj2["motor"]["status"] == "불량", f"{sn2} 불량(폐기) 흐름")

        for name in ("motors", "runs", "measurements", "stats"):
            st, body = call(f"/export/{name}.csv")
            text = body.decode("utf-8-sig")
            lines = text.strip().splitlines()
            check(st == 200 and len(lines) >= 2, f"CSV {name}: {len(lines) - 1}줄")
            with open(os.path.join(tmp, f"{name}.csv"), "w", encoding="utf-8-sig") as f:
                f.write(text)
        stats = text.splitlines()
        print("\n  단계 통계 CSV 앞부분:")
        for ln in stats[:5]:
            print("   ", ln)
        for page in ("/", f"/m/{sn}", "/config", f"/label/{sn}", "/guide", "/bench"):
            st, _ = call(page)
            check(st == 200, f"페이지 {page}")
        # 그림 안내: 13단계 모두 그림 + 하는 일/왜, 외부 파일 없음
        st, g = call("/guide")
        g = g.decode("utf-8")
        check(all(f"id='g-{c}'" in g for c in proc["order"]) and g.count('<svg class="il"') >= len(proc["order"]),
              f"그림 안내: 단계 {len(proc['order'])}개 모두 그림 ({g.count('<svg class=\"il\"')}장)")
        check(g.count("이 단계에서 하는 일") == len(proc["order"]) and g.count("왜 하는지") == len(proc["order"]),
              "그림 안내: 단계마다 '하는 일'·'왜'")
        check('class="term"' in g and "http://" not in g.replace("http://www.w3.org/2000/svg", "") and "https://" not in g,
              "낱말 풀이 있음, 외부 주소 없음")
        st, h = call("/")
        h = h.decode("utf-8")
        check("class='metro'" in h and "처음 사용법" in h, "현황판: 노선도 + 처음 사용법")
        # 진행 중 모터가 노선도에 점으로 보임
        st, r = call("/api/motors", {"note": "노선도 시험"})
        call("/api/step/start", {"serial": r["serial"], "step": "P0"})
        st, h = call("/")
        check(f"href='/m/{r['serial']}'" in h.decode("utf-8") and "class='mk work'" in h.decode("utf-8"),
              f"노선도에 {r['serial']} 작업 중 표시")
        st, mp = call(f"/m/{r['serial']}")
        mp = mp.decode("utf-8")
        check("이 단계에서 하는 일" in mp and "class='easy'" in mp, "모터 페이지: 단계 그림·쉬운 체크 항목")
        st, b = call("/bench")
        b = b.decode("utf-8")
        check("b-relay" in b and b.count("cut-card") == 6, "시험대 페이지: 차단 그림 + 끊기는 경우 6개")
        print(f"\n연기 시험 통과: {len(OK)}개 확인. 임시 폴더 {tmp}")
    finally:
        srv.terminate()
        try:
            srv.wait(5)
        except subprocess.TimeoutExpired:
            srv.kill()
        print("서버 끔")


if __name__ == "__main__":
    for st in (sys.stdout, sys.stderr):
        try:
            st.reconfigure(errors="replace")
        except (AttributeError, ValueError):
            pass
    main()
