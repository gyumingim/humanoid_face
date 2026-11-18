"""가짜 시험대 (bench_fw.ino 와 같은 직렬 규약을 흉내냄). 하드웨어 없이 전부 돌려 보기용.

- 펌웨어와 같은 차단 규칙(NTC 단선·합선, 과열, 시간 초과, PC 신호 끊김)을 그대로 구현.
- 시간은 speed 배로 빠르게 흐름 (예: speed=120 이면 30분 열 시험이 15초).
- 사람 손이 하는 일은 'SIM ...' 명령으로 흉내냄 (진짜 펌웨어에는 없음):
    SIM UNPLUG n / SIM PLUG n      NTC n(1~4) 선 뽑기/꽂기
    SIM WARM n on|off              NTC n을 손가락으로 쥠 (초당 약 0.5 ℃ 오름, 37 ℃ 근처까지)
    SIM HEAT watts                 전원이 연결(ARMED)됐을 때 코일에 들어가는 발열 W
    SIM LOAD grams                 로드셀에 걸리는 무게
    SIM SPIN rpm [HOLD]            드릴로 돌림. HOLD 없으면 놓아서 저절로 멈춤
    SIM AMBIENT c                  실내 온도
"""
import math
import random
import time
from collections import deque

POLE_PAIRS = 21
COIL_STOP_CEIL, BASE_STOP_CEIL, TIMEOUT_CEIL_S = 80.0, 55.0, 6000
DEF_COIL, DEF_BASE = 65.0, 50.0
HOST_TIMEOUT_MS, COLD_SPREAD, FAULT_SAMPLES = 3000, 5.0, 2


class SimBench:
    def __init__(self, speed=60.0, seed=1, ambient=24.0):
        self.speed = float(speed)
        self.rng = random.Random(seed)
        self.ms = 0.0
        self.q = deque()
        self.state = "SAFE"
        self.amb = ambient
        self.temp = [ambient + d for d in (0.2, -0.1, 0.1, -0.2)]
        self.unplug = [False] * 4
        self.warm = [False] * 4
        self.heat_w = 0.0
        self.load_g = 0.0
        self.rpm = 0.0
        self.hold = False
        self.coil_stop, self.base_stop = DEF_COIL, DEF_BASE
        self.arm_ms = self.timeout_ms = 0
        self.last_host = 0.0
        self.bad = 0
        self.rate = 500
        self.last_tele = 0.0
        self.last_sample = 0.0
        self.edges = 0.0
        self.hx_offset, self.hx_scale = 0, 1.0
        self._emit(f"I,{int(self.ms)},HELLO,bench_fw,1(sim)")

    # ── 직렬 포트처럼 ──
    def write(self, data):
        for ln in data.decode("utf-8", "replace").splitlines():
            self._handle(ln.strip())
        return len(data)

    def readline(self, timeout=1.0):
        t_end = time.monotonic() + timeout
        while not self.q:
            if time.monotonic() > t_end:
                return b""
            self._advance(50)
            time.sleep(0.05 / self.speed)
        return (self.q.popleft() + "\n").encode()

    def close(self):
        pass

    # ── 내부 ──
    def _emit(self, s):
        self.q.append(s)

    def _read_temp(self, i):
        if self.unplug[i]:
            return None, 1
        return self.temp[i] + self.rng.gauss(0, 0.05), 0

    def _advance(self, dms):
        self.ms += dms
        dt = dms / 1000.0
        # 열: 코일 3개(A-B 직류라 A-B가 제일 뜨거움), 받침면은 느림
        for i, (share, rth, tau) in enumerate(((1.0, 3.3, 600), (0.93, 3.3, 600), (0.9, 3.3, 600), (0.35, 3.3, 1500))):
            p = self.heat_w * share if self.state == "ARMED" else 0.0
            target = self.amb + p * rth
            if self.warm[i]:
                target = max(target, 37.0)
                tau = 12
            self.temp[i] += (target - self.temp[i]) * (1 - math.exp(-dt / tau))
        # 회전: 놓으면 마찰(일정) + 점성(속도 비례)으로 멈춤
        if not self.hold and self.rpm > 0:
            self.rpm = max(0.0, self.rpm - (25.0 + 0.22 * self.rpm) * dt)
            if self.rpm < 15:
                self.rpm = 0.0
        self.edges += self.rpm * POLE_PAIRS / 60.0 * dt
        if self.ms - self.last_sample >= 50:
            self.last_sample = self.ms
            self._check()
        if self.ms - self.last_tele >= self.rate:
            win = (self.ms - self.last_tele) / 1000.0
            hz = self.edges / win if win > 0 else 0.0
            if hz > 0:
                hz *= 1 + self.rng.gauss(0, 0.003)
            self.edges = 0.0
            self.last_tele = self.ms
            ts = []
            for i in range(4):
                v, _ = self._read_temp(i)
                ts.append("nan" if v is None else f"{v:.1f}")
            g = self.load_g + self.rng.gauss(0, 1.5)
            remain = max(0, int((self.timeout_ms - (self.ms - self.arm_ms)) / 1000)) if self.state == "ARMED" else 0
            self._emit(f"D,{int(self.ms)},{self.state},{','.join(ts)},{g:.1f},{hz:.2f},{1 if self.state == 'ARMED' else 0},{remain}")

    def _trip(self, why, val):
        self.state = "TRIPPED"
        self._emit(f"E,{int(self.ms)},TRIP,{why},{val:.1f}")

    def _check(self):
        if self.state != "ARMED":
            return
        why, val = None, 0.0
        for i in range(4):
            if self.unplug[i]:
                why, val = f"NTC_OPEN{i + 1}", i + 1
                break
        if not why:
            for i in range(3):
                if self.temp[i] >= self.coil_stop:
                    why, val = f"OVERTEMP_COIL{i + 1}", self.temp[i]
                    break
        if not why and self.temp[3] >= self.base_stop:
            why, val = "OVERTEMP_BASE", self.temp[3]
        if why:
            self.bad += 1
            if self.bad >= FAULT_SAMPLES:
                return self._trip(why, val)
        else:
            self.bad = 0
        if self.ms - self.arm_ms >= self.timeout_ms:
            return self._trip("TIMEOUT", (self.ms - self.arm_ms) / 1000)
        if self.ms - self.last_host >= HOST_TIMEOUT_MS:
            return self._trip("HOST_LOST", (self.ms - self.last_host) / 1000)

    def _handle(self, cmd):
        if not cmd:
            return
        p = cmd.split()
        c = p[0].upper()
        if c == "SIM":
            return self._sim(p[1:])
        self.last_host = self.ms
        if c == "PING":
            return self._emit("OK PING")
        if c == "STATUS":
            return self._emit(f"S,{int(self.ms)},{self.state},coil_stop={self.coil_stop:.1f},base_stop={self.base_stop:.1f},"
                              f"timeout_s={int(self.timeout_ms / 1000)},rate_ms={self.rate},hx_offset={self.hx_offset},hx_scale={self.hx_scale:.4f}")
        if c == "DISARM":
            if self.state == "ARMED":
                self.state = "SAFE"
                self._emit(f"E,{int(self.ms)},SAFE,DISARM,0")
            return self._emit("OK DISARM")
        if c == "RESET":
            if self.state == "TRIPPED":
                self.state = "SAFE"
                self._emit(f"E,{int(self.ms)},RESET,0,0")
            return self._emit("OK RESET")
        if c == "ARM":
            if self.state == "TRIPPED":
                return self._emit("ERR ARM TRIPPED_RESET_FIRST")
            try:
                to = int(p[1]) if len(p) > 1 else 0
                cs = float(p[2]) if len(p) > 2 else DEF_COIL
                bs = float(p[3]) if len(p) > 3 else DEF_BASE
            except ValueError:
                return self._emit("ERR ARM BAD_ARGS")
            if to <= 0 or to > TIMEOUT_CEIL_S:
                return self._emit("ERR ARM BAD_TIMEOUT")
            if cs <= 0 or cs > COIL_STOP_CEIL:
                return self._emit("ERR ARM COIL_STOP_TOO_HIGH")
            if bs <= 0 or bs > BASE_STOP_CEIL:
                return self._emit("ERR ARM BASE_STOP_TOO_HIGH")
            for i in range(4):
                if self.unplug[i]:
                    return self._emit(f"ERR ARM NTC{i + 1}_FAULT")
            if max(self.temp) - min(self.temp) > COLD_SPREAD:
                return self._emit("ERR ARM NOT_COLD")
            if max(self.temp[:3]) >= cs or self.temp[3] >= bs:
                return self._emit("ERR ARM ALREADY_HOT")
            self.coil_stop, self.base_stop = cs, bs
            self.timeout_ms, self.arm_ms, self.bad = to * 1000, self.ms, 0
            self.state = "ARMED"
            self._emit(f"E,{int(self.ms)},ARMED,{to},{cs:.1f}")
            return self._emit("OK ARM")
        if c == "RATE":
            try:
                r = int(p[1])
            except (IndexError, ValueError):
                r = 0
            if not 100 <= r <= 5000:
                return self._emit("ERR RATE 100..5000")
            self.rate = r
            return self._emit("OK RATE")
        if c == "TARE":
            self.hx_offset = 0
            return self._emit("OK TARE")
        if c == "CAL":
            return self._emit("OK CAL 1.0000")
        if c == "BEEP":
            return self._emit("OK BEEP" if self.state == "SAFE" else "ERR BEEP NOT_SAFE")
        self._emit(f"ERR {c} UNKNOWN")

    def _sim(self, a):
        try:
            k = a[0].upper()
            if k in ("UNPLUG", "PLUG"):
                self.unplug[int(a[1]) - 1] = (k == "UNPLUG")
            elif k == "WARM":
                self.warm[int(a[1]) - 1] = a[2].lower() == "on"
            elif k == "HEAT":
                self.heat_w = float(a[1])
            elif k == "LOAD":
                self.load_g = float(a[1])
            elif k == "SPIN":
                self.rpm = float(a[1])
                self.hold = len(a) > 2 and a[2].upper() == "HOLD"
            elif k == "AMBIENT":
                self.amb = float(a[1])
            else:
                raise ValueError
            self._emit("OK SIM")
        except (IndexError, ValueError):
            self._emit("ERR SIM BAD_ARGS")
