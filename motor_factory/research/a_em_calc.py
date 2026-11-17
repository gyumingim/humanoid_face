#!/usr/bin/env python3
"""A조 전자기 설계 손계산 스크립트 (스프린트 1, 2026-11-17).

실행:  python3 -I a_em_calc.py
FEMM 등 해석 도구 없이 해석식(1차원 자기회로 + 별 모양 슬롯 도표)만 씀.
모든 '가정' 값은 아래 ASSUME 사전에 모아 두었음 — 실측·판매처 답변이 오면 여기만 바꾸면 됨.
"""
import math
from math import pi, sqrt, gcd

MU0 = 4e-7 * pi
RHO_CU20 = 1.72e-8      # 구리 20℃ 비저항 [Ω·m] (표준값)
ALPHA_CU = 0.00393      # 구리 저항 온도계수 [1/K]
RHO_STEEL = 7.85e-3     # 강 밀도 [g/mm^3]
RHO_NDFEB = 7.5e-3      # 네오디뮴 밀도 [g/mm^3]

# ---------------------------------------------------------------- 가정(전부 '추정' 또는 '확인 필요')
ASSUME = dict(
    g_mech=0.6,          # 기계 공극 [mm] (계획서 0.5~0.7)
    carter=1.10,         # 카터 계수(슬롯 입구 때문에 공극이 커 보이는 비율) 추정
    mu_r=1.05,           # 네오디뮴 상대투자율
    leak_lo=0.75, leak_mid=0.85, leak_hi=0.92,   # 자석 사이 누설 계수(42극이라 큼) 추정
    fill=0.32,           # 손 감기 구리 점적률(도장 뒤 순 슬롯 면적 기준) 추정
    coat=0.25,           # 분체 도장 한쪽 두께 [mm] 추정
    sat_k=0.85,          # 순간 60 A 에서 치 포화로 Kt 가 남는 비율 추정(0.7~0.95)
    mlt_extra=2.0,       # 코일 두께 등으로 한 턴 길이에 더해지는 값 계산용 코일 두께 [mm]
)

# ---------------------------------------------------------------- (라운드 1 추가) 저항 항목별 가정 — 낮게 / 중간 / 높게
# 가지 하나 = 코일 6개(치 2개 묶음 3개). 코일 밖 구리도 저항에 들어간다(라운드 1 지적).
RES_ITEMS = dict(
    jump_mm=(10, 15, 20),          # 이웃 치로 넘어가는 짧은 선(1→2 등), 가지당 3개 [mm] 추정
    cross_mm=(95, 105, 120),       # 120° 건너가는 선(2→13, 14→25), 가지당 2개. 요크 윗면 반지름 약 40.5 mm 호 85 mm + 오르내림·여유 [mm] 추정
    tail_mm=(50, 80, 100),         # 끝선 꼬리(코일에서 나와 납땜점까지), 가지당 2개(시작·끝) [mm] 추정 — P4-1에서 10 cm 남김
    lead_m=(0.3, 0.3, 0.5),        # 리드선 길이(상마다 1가닥, 중성점은 밖으로 안 뺌) [m] — 0.3 m로 잘라 쓰는 것을 기본으로 결정
    lead_mm2=2.08,                 # 14 AWG 단면적 [mm2] (표준값)
    joint_mohm=(0.2, 0.3, 0.5),    # 상 하나에 걸리는 납땜·접속 저항(시작 납땜 + 중성점 납땜의 몫) [mΩ] 추정
)

GRADES = {  # 잔류자속밀도 Br [T] 20℃ 하한 근처(일반 카탈로그 범위의 중간값, 추정), 최고 사용온도 [℃]
    'N35': (1.19, 80), 'N52': (1.43, 80), 'N48H': (1.37, 120),
    'N45SH': (1.34, 150), 'N42SH': (1.30, 150),
}
BR_TC = -0.0012  # Br 온도계수 [1/K] (NdFeB 일반값 -0.11~-0.12 %/K)


# ---------------------------------------------------------------- 1. 권선 배치와 권선계수
def winding(Ns, P):
    """치마다 감는 코일(집중권, 이중층) — 별 모양 슬롯 도표로 상·방향 배정.
    상 축 6개(±A, ±B, ±C, 60° 간격)를 조금씩 돌려 보며, 경계에 걸리는 페이저가 없고
    세 상 코일 수가 같으면서 분포계수가 가장 큰 배치를 고름."""
    p = P // 2
    kp = abs(math.sin(pi * p / Ns))          # 코일 피치 계수(코일 폭 = 슬롯 1칸)
    best_all = None
    for off10 in range(0, 600, 5):
        off = off10 / 10.0
        phases = {'A': off, 'B': off - 120.0, 'C': off - 240.0}
        layout, vec = [], {k: [0.0, 0.0, 0] for k in phases}
        for k in range(Ns):
            ang = (p * 360.0 * k / Ns) % 360.0
            cands = []
            for ph, ax in phases.items():
                for sgn in (+1, -1):
                    a = (ang + (0 if sgn > 0 else 180) - ax) % 360
                    cands.append((min(a, 360 - a), ph, sgn))
            cands.sort()
            _, ph, sgn = cands[0]
            a = math.radians(ang + (0 if sgn > 0 else 180))
            vec[ph][0] += math.cos(a); vec[ph][1] += math.sin(a); vec[ph][2] += 1
            layout.append(ph if sgn > 0 else ph.lower())
        counts = {ph: v[2] for ph, v in vec.items()}
        if len(set(counts.values())) != 1:
            continue
        kd = min(math.hypot(v[0], v[1]) / v[2] for v in vec.values())
        if best_all is None or kd > best_all[0] + 1e-9:
            best_all = (kd, ''.join(layout), counts)
    kd, layout, counts = best_all
    lcm = Ns * P // gcd(Ns, P)
    return dict(Ns=Ns, P=P, p=p, kp=kp, kd=kd, kw=kp * kd, counts=counts,
                layout=layout, lcm=lcm, CT=Ns * P // lcm, gcd=gcd(Ns, P), balanced=True)


# ---------------------------------------------------------------- 2. 스테이터 형상(판매 링크 + 추정)
STATORS = {
    # 이름: 바깥지름, 안지름, 스택, 요크(치 뿌리 쪽 고리) 두께, 치 끝(머리) 높이, 치 몸통 폭, 가격, 출처
    '10020': dict(OD=100, ID=78, L=20, yoke=3.0, tip=1.5, wt=4.0, price=28200,
                  src='알리 1005013074765032 (안지름 78은 같은 판 10010 링크 1005005430444022 값, 확인 필요)'),
    '10025': dict(OD=100, ID=78, L=25, yoke=3.0, tip=1.5, wt=4.0, price=48600,
                  src='알리 1005008977719247 (안지름 확인 필요)'),
    '8120':  dict(OD=81, ID=58.5, L=20, yoke=3.0, tip=1.5, wt=3.3, price=39200,
                  src='알리 1005010537756142 (슬롯 수 표기 없음, 확인 필요)'),
    '10010': dict(OD=100, ID=78, L=10, yoke=3.0, tip=1.5, wt=4.0, price=16935,
                  src='알리 1005005430444022'),
}


def stator_geom(s, Ns=36):
    r_o, r_i = s['OD'] / 2, s['ID'] / 2
    r_root = r_i + s['yoke']             # 슬롯 바닥 반지름
    r_top = r_o - s['tip']               # 치 머리 아래 반지름
    depth = r_top - r_root
    # 슬롯 단면적 = 고리 면적 - 치 몸통 면적, 슬롯 1개당
    ring = pi * (r_top ** 2 - r_root ** 2) / Ns
    gross = ring - s['wt'] * depth
    c = ASSUME['coat']
    # 도장 뒤: 슬롯 둘레(양 옆 + 바닥) 두께 c 만큼 줄어듦(근사)
    w_mid = gross / depth
    net = (w_mid - 2 * c) * (depth - c)
    half_net = net / 2                   # 코일 한쪽(한 치의 코일)이 쓰는 면적
    mlt = 2 * (s['L'] + 2 * c) + 2 * (s['wt'] + 2 * c) + pi * ASSUME['mlt_extra']  # 한 턴 평균 길이 [mm]
    slot_pitch_gap = 2 * pi * r_o / Ns
    return dict(depth=depth, gross=gross, net=net, half_net=half_net, mlt=mlt, w_mid=w_mid,
                pitch_gap=slot_pitch_gap)


# ---------------------------------------------------------------- 3. 자기회로(공극 자속밀도)
def gap_B(Br, h_m, g, leak, alpha):
    g_eff = g * ASSUME['carter']
    Bg = Br * h_m / (h_m + ASSUME['mu_r'] * g_eff) * leak   # 자석 바로 아래 평평한 값
    B1 = 4 / pi * Bg * math.sin(alpha * pi / 2)              # 기본파 최대값
    Pc = h_m / (ASSUME['mu_r'] * g_eff)                      # 퍼미언스 계수(감자 여유 지표, 대략)
    return Bg, B1, Pc


def kv_from_turns(N_ph, kw, B1, tau_p_mm, L_mm, p):
    phi = 2 / pi * B1 * tau_p_mm * 1e-3 * L_mm * 1e-3   # 극당 자속 [Wb]
    lam = kw * N_ph * phi                               # 상 자속쇄교 최대값 [Wb]
    kv = 60 / (2 * pi * sqrt(3) * p * lam)              # ODrive 정의(rpm/V)
    return kv, lam, phi


def resistance_breakdown(mlt_mm, A_turn_mm2, k=1, t=6, coils=6, a=2):
    """(라운드 1) 상저항을 항목별로 더함. k=0 낮게, 1 중간, 2 높게.
    가지 = 코일 6개 직렬. 상 = 가지 2개 병렬 + 리드선 + 접속."""
    it = RES_ITEMS
    rho_A = RHO_CU20 / (A_turn_mm2 * 1e-6)              # 3가닥 다발 1 m 당 저항 [Ω/m]
    L_coil = coils * t * mlt_mm * 1e-3                   # 코일 안 길이 [m]
    L_jump = 3 * it['jump_mm'][k] * 1e-3
    L_cross = 2 * it['cross_mm'][k] * 1e-3
    L_tail = 2 * it['tail_mm'][k] * 1e-3
    br = dict(coil=rho_A * L_coil, jump=rho_A * L_jump, cross=rho_A * L_cross, tail=rho_A * L_tail)
    R_branch = sum(br.values())
    R_branch_probe = rho_A * (L_coil + L_jump + L_cross + 2 * 0.015)  # 탐침을 코일에서 나온 곳 1.5 cm에 댈 때
    R_lead = RHO_CU20 * it['lead_m'][k] / (it['lead_mm2'] * 1e-6)
    R_joint = it['joint_mohm'][k] * 1e-3
    R_ph = R_branch / a + R_lead + R_joint
    return dict(L_coil=L_coil, L_jump=L_jump, L_cross=L_cross, L_tail=L_tail, br=br, R_branch=R_branch,
                R_branch_probe=R_branch_probe, R_lead=R_lead, R_joint=R_joint, R_ph=R_ph,
                R_ph_solder=R_branch / a + R_joint, rho_A=rho_A,
                L_bundle=L_coil + L_jump + L_cross + L_tail)


def main():
    out = []
    pr = out.append

    # ---- 1. 극/슬롯 비교
    pr('=== 1. 슬롯/극 조합 비교 ===')
    combos = [(12, 14), (24, 28), (36, 42), (36, 40), (36, 30)]
    W = {}
    for Ns, P in combos:
        w = winding(Ns, P); W[(Ns, P)] = w
        fe3600 = 3600 / 60 * w['p']
        pr(f"{Ns}N{P}P kp={w['kp']:.3f} kd={w['kd']:.3f} kw1={w['kw']:.3f} 균형={w['balanced']} "
           f"코깅주기LCM={w['lcm']} CT={w['CT']} GCD={w['gcd']} 극쌍={w['p']} "
           f"f_e@3000rpm={3000/60*w['p']:.0f}Hz f_e@3600rpm={fe3600:.0f}Hz "
           f"8kHz제어시 전기1주기당 계산횟수={8000/fe3600:.1f}")
    pr('36N42P 치 배치: ' + W[(36, 42)]['layout'])
    pr('24N28P 치 배치: ' + W[(24, 28)]['layout'])
    pr('36N30P 치 배치: ' + W[(36, 30)]['layout'])
    pr('36N40P 치 배치: ' + W[(36, 40)]['layout'])

    # ---- 2. 스테이터 형상
    pr('\n=== 2. 스테이터 형상(추정 치수 포함) ===')
    G = {}
    for name, s in STATORS.items():
        g = stator_geom(s); G[name] = g
        pr(f"{name}: 슬롯깊이={g['depth']:.2f}mm 슬롯평균폭={g['w_mid']:.2f}mm 슬롯면적(도장전)={g['gross']:.1f}mm2 "
           f"도장후={g['net']:.1f}mm2 코일한쪽={g['half_net']:.1f}mm2 구리(점적{ASSUME['fill']})={g['half_net']*ASSUME['fill']:.2f}mm2 "
           f"한턴길이={g['mlt']:.1f}mm 공극면 슬롯간격={g['pitch_gap']:.2f}mm")

    # ---- 3. 자석·공극(10020, 42극)
    pr('\n=== 3. 자석·공극 (10020, 36N42P) ===')
    s = STATORS['10020']; P = 42; p = 21
    r_mag_in = s['OD'] / 2 + ASSUME['g_mech']
    tau_p = 2 * pi * (s['OD'] / 2 + ASSUME['g_mech'] / 2) / P
    pr(f"자석 안쪽 반지름={r_mag_in:.2f}mm 극간격(공극중앙)={tau_p:.2f}mm 자석안쪽 극간격={2*pi*r_mag_in/P:.2f}mm")
    for (wm, hm) in [(6, 2), (6, 3), (5, 2)]:
        alpha = wm / (2 * pi * r_mag_in / P)
        for gr in ['N52', 'N42SH', 'N35']:
            Br = GRADES[gr][0]
            res = [gap_B(Br, hm, ASSUME['g_mech'], lk, alpha) for lk in (ASSUME['leak_lo'], ASSUME['leak_mid'], ASSUME['leak_hi'])]
            pr(f"  자석 {wm}x{hm} {gr}(Br {Br}) 극호비={alpha:.2f}: Bg(평탄)={res[1][0]:.2f}T "
               f"B1={res[0][1]:.2f}~{res[1][1]:.2f}~{res[2][1]:.2f}T  Pc={res[1][2]:.1f}")
    # 치 자속밀도
    Br = GRADES['N42SH'][0]; alpha = 6 / (2 * pi * r_mag_in / P)
    Bg, B1, Pc = gap_B(Br, 2, ASSUME['g_mech'], ASSUME['leak_mid'], alpha)
    for wt in (3.5, 4.0, 4.5):
        Bt = Bg * min(G['10020']['pitch_gap'], 6.0 + 0) / wt
        pr(f"  치폭 {wt}mm 일 때 치 자속밀도(무부하, 자석 하나가 치 하나를 덮는 순간)≈{Bt:.2f}T")
    # 백아이언
    for t in (2.0, 2.5, 3.0):
        By = Bg * 6.0 / (2 * t)
        pr(f"  백아이언 {t}mm: 고리 자속밀도≈{By:.2f}T (연강 1.5~1.6T 넘으면 포화 시작)")

    # ---- 4. 턴 수 표
    pr('\n=== 4. KV 목표별 턴 수 (10020, 36N42P, N42SH 20x6x2, B1 중간값) ===')
    kw = W[(36, 42)]['kw']
    B1lo = gap_B(Br, 2, ASSUME['g_mech'], ASSUME['leak_lo'], alpha)[1]
    B1hi = gap_B(Br, 2, ASSUME['g_mech'], ASSUME['leak_hi'], alpha)[1]
    pr(f"  B1 중간={B1:.3f}T (범위 {B1lo:.3f}~{B1hi:.3f})  kw1={kw:.3f}")
    gg = G['10020']
    cu_side = gg['half_net'] * ASSUME['fill']
    rows = []
    for kv_t in (100, 75, 50):
        kv1, lam1, phi = kv_from_turns(1, kw, B1, tau_p, s['L'], p)
        Nph = kv1 / kv_t
        for a in (1, 2, 3, 4):           # 병렬 가지 수
            ns = 12 // a                 # 가지당 직렬 코일 수
            tpt = Nph / ns
            for t in sorted({max(1, math.floor(tpt)), math.ceil(tpt)}):
                Nreal = t * ns
                kv = kv1 / Nreal
                kv_lo = kv_from_turns(Nreal, kw, B1hi, tau_p, s['L'], p)[0]
                kv_hi = kv_from_turns(Nreal, kw, B1lo, tau_p, s['L'], p)[0]
                A_turn = cu_side / t     # 한 턴(병렬 가닥 묶음)이 쓸 수 있는 구리 [mm2]
                R_coil = RHO_CU20 * t * gg['mlt'] * 1e-3 / (A_turn * 1e-6)
                R_ph = R_coil * ns / a
                Kt = 8.27 / kv
                Km = Kt / sqrt(1.5 * R_ph)
                rows.append((kv_t, a, ns, t, kv, kv_lo, kv_hi, A_turn, R_ph, Kt, Km))
                pr(f"  목표KV{kv_t} Y {a}병렬(가지당 {ns}코일) 치당 {t}턴 → KV {kv:.0f} ({kv_lo:.0f}~{kv_hi:.0f}) "
                   f"턴당구리 {A_turn:.2f}mm2(≈지름 {2*sqrt(A_turn/pi):.2f}mm 1가닥) "
                   f"R상20℃={R_ph*1e3:.1f}mΩ 선간={2*R_ph*1e3:.1f}mΩ Kt={Kt:.4f} Km={Km:.3f}")

    # ---- 5. 권장안 상세(Y 2병렬, 6턴, 0.5mm x3가닥)
    pr('\n=== 5. 권장안 상세: 10020, Y 2병렬, 치당 6턴, 0.5mm×3가닥 ===')
    t, a, ns, strands, d = 6, 2, 6, 3, 0.5  # 5턴이면 KV 약 +20 %
    A_turn = strands * pi * d ** 2 / 4
    fill_real = A_turn * t / gg['half_net']
    R_coil = RHO_CU20 * t * gg['mlt'] * 1e-3 / (A_turn * 1e-6)
    # (라운드 1) 리드 2 mΩ 한 덩어리 대신 항목별 합산(중간값). 자세한 표는 13절.
    rb = resistance_breakdown(gg['mlt'], A_turn, 1)
    lead = rb['R_lead'] + rb['R_joint']
    R_ph = rb['R_ph']
    kv, lam, phi = kv_from_turns(t * ns, kw, B1, tau_p, s['L'], p)
    kv_lo = kv_from_turns(t * ns, kw, B1hi, tau_p, s['L'], p)[0]
    kv_hi = kv_from_turns(t * ns, kw, B1lo, tau_p, s['L'], p)[0]
    Kt = 8.27 / kv
    wire_len = 36 * t * gg['mlt'] * 1e-3 * strands
    cu_mass = wire_len * A_turn / strands * 1e-6 * 8960 * 1e3
    pr(f"  턴당 구리 {A_turn:.3f}mm2, 실제 점적률(도장 후 순면적 기준) {fill_real:.2f}")
    pr(f"  KV {kv:.0f} (B1 범위로 {kv_lo:.0f}~{kv_hi:.0f}), Kt {Kt:.4f} N·m/A (범위 {8.27/kv_hi:.4f}~{8.27/kv_lo:.4f})")
    pr(f"  R상 20℃ {R_ph*1e3:.1f} mΩ (코일 밖 구리·리드 {lead*1e3:.1f} mΩ 등 항목별 포함, 13절), 선간 {2*R_ph*1e3:.1f} mΩ, 100℃ 상 {R_ph*(1+ALPHA_CU*80)*1e3:.1f} mΩ")
    pr(f"  필요한 0.5mm 선 길이(코일 안만, 끝선·건너가는 선 제외) {wire_len:.1f} m, 코일 구리 무게 {cu_mass:.0f} g, 열용량 {cu_mass*0.385:.0f} J/K")
    Km20 = Kt / sqrt(1.5 * R_ph)
    pr(f"  모터 상수 Km(20℃) {Km20:.3f} N·m/√W")

    # 열 예산
    pr('\n=== 6. 연속 토크: 열저항 × 허용 온도상승 (권장안, 코일 저항은 그 온도에서) ===')
    T_amb = 25
    for Rth in (2.0, 3.5, 5.0):
        for dT in (30, 50, 60):
            Tc = T_amb + dT
            Rh = R_ph * (1 + ALPHA_CU * (Tc - 20))
            Pw = dT / Rth
            I = sqrt(Pw / (1.5 * Rh))
            Tm = Kt * (1 + BR_TC * (Tc - 20) * 0.5) * I   # 자석은 코일보다 덜 뜨겁다고 보고 절반 온도 상승 적용(추정)
            js = '  '.join(f"{N}:1→{Tm*N*e:.0f}" for N, e in ((30, 0.75), (20, 0.75), (15, 0.75)))
            pr(f"  Rth {Rth} K/W, ΔT {dT}K(코일 {Tc}℃): 열 {Pw:.0f} W, 연속 {I:.1f} A, 모터 {Tm:.2f} N·m | 관절(η0.75) {js}")

    # P80 III 같은 계산
    pr('\n=== 7. P80 III 같은 계산(판매 페이지 KV100, 48mΩ; 선간인지 상인지 확인 필요) ===')
    Kt80 = 8.27 / 100
    for label, Rph80 in (('48mΩ=선간(상 24)', 0.024), ('48mΩ=상', 0.048)):
        Km80 = Kt80 / sqrt(1.5 * Rph80)
        pr(f"  {label}: Km {Km80:.3f}")
        for Rth in (2.0, 3.5, 5.0):
            dT = 50; Tc = T_amb + dT
            Rh = Rph80 * (1 + ALPHA_CU * (Tc - 20)); Pw = dT / Rth
            I = sqrt(Pw / (1.5 * Rh)); Tm = Kt80 * (1 + BR_TC * (Tc - 20) * 0.5) * I
            pr(f"    Rth {Rth}, ΔT 50K: 연속 {I:.1f} A, 모터 {Tm:.2f} N·m, 관절 30:1 η0.75 {Tm*22.5:.0f} N·m")
    # 연속 50 N·m 에 필요한 열
    pr('\n  관절 연속 50 N·m(30:1) 에 필요한 구리손:')
    for eta in (0.6, 0.75, 0.85):
        Tm = 50 / (30 * eta)
        for name, kt_, rph in (('DIY 권장안', Kt, R_ph), ('P80III(선간 가정)', Kt80, 0.024), ('P80III(상 가정)', Kt80, 0.048)):
            I = Tm / kt_; Pw = 1.5 * rph * (1 + ALPHA_CU * 55) * I ** 2
            pr(f"    η{eta} 모터 {Tm:.2f} N·m, {name}: {I:.1f} A, 구리손(75℃) {Pw:.0f} W → Rth 3.5 이면 온도상승 {Pw*3.5:.0f} K")

    # 순간 토크
    pr('\n=== 8. 순간 토크 (드라이버 상전류 최대 60 A 가정) ===')
    for Ipk in (40, 60):
        for satk in (1.0, ASSUME['sat_k'], 0.7):
            Tm = Kt * Ipk * satk
            js = '  '.join(f"{N}:1 η{e}→{Tm*N*e:.0f}" for N in (30, 20) for e in (0.6, 0.75, 0.85))
            pr(f"  {Ipk} A, 포화계수 {satk}: 모터 {Tm:.2f} N·m | {js}")
        Pcu = 1.5 * R_ph * (1 + ALPHA_CU * 60) * Ipk ** 2
        pr(f"    {Ipk} A 구리손(80℃) {Pcu:.0f} W → 열 안 빠진다고 보면 코일 {Pcu/(cu_mass*0.385):.1f} ℃/s 상승")
    Ireq = 110 / (30 * 0.75) / (Kt * ASSUME['sat_k'])
    pr(f"  관절 110 N·m(30:1, η0.75, 포화 0.85) 필요 전류 {Ireq:.0f} A")

    # 속도
    pr('\n=== 9. 속도 (옛 어림: KV×V×0.8 — 라운드 1부터 문서에서는 쓰지 않음, 17절 전압 한계 계산을 씀) ===')
    for V, lab in ((37.0, '10S 공칭'), (44.4, '12S 공칭'), (24.0, '24V 전원')):
        for kv_ in (kv_lo, kv, kv_hi):
            rpm = kv_ * V * 0.8
            pr(f"  {lab} {V}V, KV {kv_:.0f}: 모터 {rpm:.0f} rpm, f_e {rpm/60*21:.0f} Hz | 관절 30:1 {rpm/30*6:.0f}°/s, 20:1 {rpm/20*6:.0f}°/s")

    # 관성
    pr('\n=== 10. 로터 관성 (10020, 자석 20x6x2, 백아이언 두께별, 벨 끝판 추정 포함) ===')
    r1 = r_mag_in + 2  # 백아이언 안쪽
    m_mag = 42 * 20 * 6 * 2 * RHO_NDFEB
    J_mag = m_mag * 1e-3 * ((r_mag_in + 1) * 1e-3) ** 2
    for tb in (2.5, 3.0):
        r2 = r1 + tb
        Lr = 22
        m_ring = pi * (r2 ** 2 - r1 ** 2) * Lr * RHO_STEEL
        J_ring = 0.5 * m_ring * 1e-3 * ((r1 * 1e-3) ** 2 + (r2 * 1e-3) ** 2)
        # 알루미늄 끝판(두께 3mm, 반지름 r2 원판) 추정
        m_cap = pi * r2 ** 2 * 3 * 2.7e-3
        J_cap = 0.5 * m_cap * 1e-3 * (r2 * 1e-3) ** 2
        J = J_ring + J_mag + J_cap
        pr(f"  백아이언 {tb}mm: 링 바깥지름 {2*r2:.1f}mm, 링 {m_ring:.0f} g, 자석 {m_mag:.0f} g, 끝판 {m_cap:.0f} g, 로터 J={J:.2e} kg·m2")
        for N in (30, 20, 15):
            Jr = J * N ** 2
            for t_acc in (0.1, 0.2):
                w_pk = math.radians(600)
                Tacc = Jr * w_pk / t_acc
                pr(f"     {N}:1 관절 환산 {Jr:.3f} kg·m2, 0→600°/s 를 {t_acc}s 에: 로터만 {Tacc:.0f} N·m(관절)")
    J_shank = 0.2
    pr(f"  비교: 정강이+발 관성(150cm·30kg 로봇, 추정) ≈ {J_shank} kg·m2")

    # 철손 어림
    pr('\n=== 11. 철손 어림 (스테인메츠식 대신 강판 표 근사, 전부 추정) ===')
    m_core = (pi * ((s['OD'] / 2 - s['tip']) ** 2 - (s['ID'] / 2) ** 2) - 36 * gg['gross']) * s['L'] * 7.65e-3 \
        + 36 * s['tip'] * gg['pitch_gap'] * 0.8 * s['L'] * 7.65e-3
    pr(f"  철심 무게 추정 {m_core:.0f} g")
    for f, wkg in ((400, 12), (840, 30), (1260, 50)):
        pr(f"  f_e {f} Hz, 0.35mm 강판 1.5T 근처 손실 {wkg} W/kg(추정) → {wkg*m_core/1000:.1f} W")

    # 24N28P 가상 비교
    pr('\n=== 12. 24N28P 가상(같은 100mm, 20mm) — 판매 링크 없음 ===')
    s24 = dict(OD=100, ID=78, L=20, yoke=3.5, tip=1.5, wt=6.0)
    g24 = stator_geom(s24, Ns=24)
    w24 = W[(24, 28)]
    tau24 = 2 * pi * (50 + 0.3) / 28
    r_in24 = 50.6; alpha24 = 9 / (2 * pi * r_in24 / 28)
    B1_24 = gap_B(Br, 2.5, 0.6, 0.88, alpha24)[1]
    kv1 = kv_from_turns(1, w24['kw'], B1_24, tau24, 20, 14)[0]
    for a in (1, 2):
        ns = 8 // a
        t = round(kv1 / 96 / ns)
        kv24 = kv1 / (t * ns)
        A_t = g24['half_net'] * ASSUME['fill'] / t
        Rph = RHO_CU20 * t * g24['mlt'] * 1e-3 / (A_t * 1e-6) * ns / a
        Km = (8.27 / kv24) / sqrt(1.5 * Rph)
        pr(f"  24N28P Y {a}병렬 치당 {t}턴 KV {kv24:.0f}, 한쪽 슬롯 {g24['half_net']:.1f}mm2, 한턴 {g24['mlt']:.1f}mm, 턴당 {A_t:.2f}mm2, R상 {Rph*1e3:.1f}mΩ, Km {Km:.3f}; 총 감는 턴 {24*t}")
    pr(f"  36N42P 권장안 총 감는 턴 {36*6} (가닥 3개를 한 번에)")

    # ================================================================ 라운드 1 (2026-11-17 재판 must_fix 반영)
    pr('\n=== 13. (R1) 저항 항목별 — 가지 하나(코일 6개) / 상 / 선간, 20℃ ===')
    RB = [resistance_breakdown(gg['mlt'], A_turn, k) for k in (0, 1, 2)]
    for lab, r in zip(('낮게', '중간', '높게'), RB):
        b = r['br']
        pr(f"  [{lab}] 가지: 코일 {b['coil']*1e3:.1f} + 이웃 넘김 {b['jump']*1e3:.1f} + 120°건너감 {b['cross']*1e3:.1f} "
           f"+ 끝선 꼬리 {b['tail']*1e3:.1f} = {r['R_branch']*1e3:.1f} mΩ | 상 = 가지/2 {r['R_branch']/2*1e3:.1f} "
           f"+ 리드 {r['R_lead']*1e3:.2f} + 접속 {r['R_joint']*1e3:.1f} = {r['R_ph']*1e3:.1f} mΩ | "
           f"선간(리드 끝) {2*r['R_ph']*1e3:.1f} / 선간(코일 납땜점) {2*r['R_ph_solder']*1e3:.1f} mΩ | "
           f"Km {Kt/sqrt(1.5*r['R_ph']):.3f}")
    r = RB[1]
    pr(f"  옛 값(리드 2 mΩ 한 덩어리) 상 31.6 → 중간 {r['R_ph']*1e3:.1f} mΩ ({(r['R_ph']/0.0316-1)*100:+.0f} %)")
    pr(f"  P5-1 가지 저항(탐침: 코일에서 나온 곳 1.5 cm, 시작·끝 같은 길이): 예상 {r['R_branch_probe']*1e3:.1f} mΩ "
           f"(낮게 {RB[0]['R_branch_probe']*1e3:.1f} ~ 높게 {RB[2]['R_branch_probe']*1e3:.1f}) → 2 A에서 {2*r['R_branch_probe']*1e3:.0f} mV")
    one_turn = gg['mlt'] * 1e-3 * r['rho_A'] / r['R_branch_probe']
    pr(f"  한 턴 틀림이 가지 저항에 주는 차이 {one_turn*100:.1f} % (코일 밖 구리가 늘어 옛 2.8 %보다 작음)")
    pr(f"  건너가는 선 길이 ±15 mm 차이가 주는 차이 {0.015*r['rho_A']/r['R_branch_probe']*100:.1f} %")
    pr(f"  가지 6개 직렬(클립 선 제외) {6*r['R_branch_probe']*1e3:.0f} mΩ → 2 A에서 {12*r['R_branch_probe']:.2f} V, 발열 {4*6*r['R_branch_probe']:.1f} W")
    Ls = r['L_bundle'] * 3 * 6
    pr(f"  가지 다발 길이(코일+넘김+건너감+꼬리) {r['L_bundle']:.2f} m → 가닥 합계(3가닥×6가지) {Ls:.1f} m; "
           f"낮게~높게 {RB[0]['L_bundle']*18:.1f}~{RB[2]['L_bundle']*18:.1f} m")
    gpm = pi * 0.25 ** 2 * 8.96  # 0.5 mm 선 1 m 무게 [g] (mm2 × g/cm3 → g/m)
    pr(f"  0.5 mm 선 1 m = {gpm:.2f} g → 50 m = {50*gpm:.0f} g, 150 m = {150*gpm:.0f} g, 500 g 롤 = {500/gpm:.0f} m")
    pr(f"  모터 안 구리 전체(꼬리 포함) 약 {Ls*gpm:.0f} g")

    # ---- 14. 열 — 연속 토크(새 ΔT), 정지 감액, 철손 예산
    pr('\n=== 14. (R1) 연속 토크 — ΔT = 감속 70℃ − 주위 − 핫스팟 차(5~10 K) ===')
    pr('  주위 25℃: ΔT 35~40 K / 주위 35℃: ΔT 25~30 K. ΔT 50·60은 2호기(금속 하우징) 참고')
    R_ph = r['R_ph']
    Km20 = Kt / sqrt(1.5 * R_ph)
    def cont(Rth, dT, Pfe=0.0, amb=25.0, kt=None, rph=None):
        kt = Kt if kt is None else kt
        rph = R_ph if rph is None else rph
        Tc = amb + dT
        Rh = rph * (1 + ALPHA_CU * (Tc - 20))
        Pcu = dT / Rth - Pfe
        if Pcu <= 0:
            return 0.0, 0.0, Pcu
        I = sqrt(Pcu / (1.5 * Rh))
        Tm = kt * (1 + BR_TC * (Tc - 20) * 0.5) * I
        return I, Tm, Pcu
    TAB = {}
    for Rth in (2.0, 3.5, 5.0):
        cells = []
        for dT in (25, 30, 35, 40, 50, 60):
            I, Tm, Pcu = cont(Rth, dT)
            TAB[(Rth, dT)] = Tm * 30 * 0.75
            cells.append(f"ΔT{dT}: {I:.1f}A {Tm:.2f}N·m→관절 {Tm*22.5:.0f}({Tm*18:.0f}/{Tm*25.5:.0f})")
        pr(f"  Rth {Rth}: " + ' | '.join(cells))
    pr('  정지 유지(한 상에 열이 몰림, 한 상 발열 최대 2배): 위 값 × 0.7~0.85 (추정)')
    for Rth in (2.0, 3.5, 5.0):
        pr(f"    Rth {Rth}, ΔT 35: 회전 {TAB[(Rth,35)]:.0f} → 정지 {TAB[(Rth,35)]*0.7:.0f}~{TAB[(Rth,35)]*0.85:.0f} N·m")
    pr('  무부하 손실(철손·마찰) 근거: P80 III 10 V·1.6 A ≈ 16 W @ 약 1,000 rpm [F조 T1]. P(n) = 16 W × (n/1000)^1.5 로 어림(추정)')
    for n in (0, 300, 500, 1000):
        Pfe = 16 * (n / 1000) ** 1.5
        cells = []
        for Rth in (2.0, 3.5, 5.0):
            I, Tm, Pcu = cont(Rth, 35, Pfe)
            cells.append(f"Rth{Rth}: 구리손 예산 {max(Pcu,0):.1f} W→관절 {Tm*22.5:.0f}")
        pr(f"    {n:4d} rpm(무부하 손실 {Pfe:.1f} W), ΔT 35: " + ' | '.join(cells))

    pr('\n=== 15. (R1) 판정표 — 연속 요구 20/25/30/37 N·m (30:1, η0.75, 회전 기준, 철손·정지 감액 미반영) ===')
    for req in (20, 25, 30, 37):
        for Rth in (2.0, 3.5, 5.0):
            cells = ' | '.join(f"ΔT{dT}: {'예' if TAB[(Rth,dT)] >= req else '아니오'}({TAB[(Rth,dT)]:.0f})" for dT in (25, 30, 35, 40))
            pr(f"  요구 {req}, Rth {Rth}: {cells}")

    # ---- 16. 순간 발열·휴지
    pr('\n=== 16. (R1) 순간 발열 (열 안 빠짐, 코일 구간만, 80℃ 저항) ===')
    Rcoil_ph = (r['br']['coil'] + r['br']['jump'] + r['br']['cross']) / 2
    for Ipk, tsec in ((20, 5), (30, 0.5), (40, 2), (50, 0.5), (60, 1), (60, 0.5)):
        Pq = 1.5 * Rcoil_ph * (1 + ALPHA_CU * 60) * Ipk ** 2
        rate = Pq / (cu_mass * 0.385)
        pr(f"  {Ipk} A: 코일 구리손 {Pq:.0f} W, {rate:.1f} ℃/s → {tsec} s 동안 {rate*tsec:.1f} ℃")

    # ---- 17. 속도 — 전압 한계 계산 하나로 통일
    pr('\n=== 17. (R1) 관절 속도 — 전압 한계(Vbus/√3×0.95, Id=0, 코일 75℃) ===')
    lam = 60 / (2 * pi * sqrt(3) * p * kv)
    Rh75 = R_ph * (1 + ALPHA_CU * 55)
    def speed(Vbus, Tj, N, L, eta=0.75):
        Tm = Tj / (N * eta)
        sat = ASSUME['sat_k'] if Tj >= 100 else 1.0
        I = Tm / (Kt * sat) if Tj > 0 else 0.0
        Vmax = Vbus / sqrt(3) * 0.95
        lo, hi = 0.0, 30000.0
        for _ in range(60):
            we = (lo + hi) / 2
            V = math.hypot(Rh75 * I + lam * we, we * L * I)
            lo, hi = (we, hi) if V < Vmax else (lo, we)
        rpm = lo / p * 60 / (2 * pi)
        return rpm, rpm / N * 6, I
    for Vbus in (40.0, 44.4, 50.4, 24.0, 12.0):
        for N in (30, 20):
            cells = []
            for Tj in (0, 20, 50, 110):
                vals = [speed(Vbus, Tj, N, L)[1] for L in (15e-6, 50e-6, 80e-6)]
                cells.append(f"{Tj}N·m: {vals[1]:.0f}°/s(L15 {vals[0]:.0f}/L80 {vals[2]:.0f})")
            pr(f"  {Vbus} V, {N}:1 → " + ' | '.join(cells))
    rpm0 = speed(44.4, 0, 30, 50e-6)[0]
    pr(f"  44.4 V 무부하 모터 {rpm0:.0f} rpm, 전기 주파수 {rpm0/60*p:.0f} Hz")

    # ---- 18. 공극 쌓기
    pr('\n=== 18. (R1) 공극 쌓기 — 평판 자석(20×6×2)을 둥근 링 안에 붙일 때 ===')
    R_ring_old = 105.2 / 2
    sag = R_ring_old - sqrt(R_ring_old ** 2 - 3 ** 2)
    pr(f"  링 안지름 105.2: 평판 현 높이(자석 가장자리가 링에 닿고 가운데가 뜸) {sag:.3f} mm")
    pr(f"  명목: 자석 모서리 쪽 공극 0.60 / 자석 가운데 {0.6-sag:.2f} mm")
    worst = 0.6 - sag - 0.10 - 0.10 - 0.05 - 0.05   # 접착 0.1, 자석 두께 +0.1, 스테이터 반지름 +0.05(지름 +0.1)·도장 혹, 허브 동심 0.05
    best = 0.6 - sag - 0.05 - 0.0 - 0.0 - 0.0
    pr(f"  접착층 0.05~0.1, 자석 두께 +0~0.1, 스테이터 반지름 +0~0.05(지름 ±0.1)·도장 혹, 허브 동심 0~0.05 → 가운데 최소 {worst:.2f}~{best:.2f} mm")
    for glue in (0.05, 0.1):
        Rr = 50 + 0.6 + 2.0 + 0.09 + glue
        pr(f"  새 링 안지름 식: 스테이터 실측(100.00 가정) + 2×(0.6+2.0+0.09+접착 {glue}) = {2*Rr:.2f} mm")
    # KV 영향: 평균 공극으로 B1 다시
    def kv_at_gap(g):
        r_in = s['OD'] / 2 + g
        al = 6 / (2 * pi * r_in / P)
        b1 = gap_B(GRADES['N42SH'][0], 2, g, ASSUME['leak_mid'], al)[1]
        tp = 2 * pi * (s['OD'] / 2 + g / 2) / P
        return kv_from_turns(36, kw, b1, tp, s['L'], p)[0]
    avg_extra = 9 / (3 * 2 * 50.6)  # 현 높이의 폭 평균 ≈ x²/2r 평균
    for lab, gc in (('옛 링 105.2, 접착 0.075 뒤 가운데', 0.6 - sag - 0.075), ('옛 링 명목 가운데', 0.6 - sag),
                    ('설계 0.60(옛 계산)', 0.6 - avg_extra), ('새 링(가운데 0.60)', 0.60)):
        g_avg = gc + avg_extra
        pr(f"  {lab} {gc:.2f} mm (자석 폭 평균 {g_avg:.2f}) → KV {kv_at_gap(g_avg):.1f}")

    # ---- 19. 무게
    pr('\n=== 19. (R1) 무게 다시 — 허브·축·베어링 포함, 살 빼기 전 ===')
    R_ring_new = 105.5 / 2
    for Lr, hub_g in ((26, 150), (29, 230)):
        m_ring = pi * ((R_ring_new + 2.5) ** 2 - R_ring_new ** 2) * Lr * RHO_STEEL
        m_shaft = pi * 15 ** 2 * 40 * 2.7e-3   # 알루미늄 축 지름 30, 길이 40 (비자성)
        parts_ = dict(철심=318, 구리=round(Ls * gpm), 리드=20, 링=round(m_ring), 자석=76, 끝판=77,
                      축=round(m_shaft), 허브=hub_g, 베어링=38, 볼트_접착제=20)
        pr(f"  링 길이 {Lr} mm, 허브 {hub_g} g: " + ', '.join(f"{k} {v}" for k, v in parts_.items()) + f" → 합계 {sum(parts_.values())} g")
    pr(f"  허브(알루미늄 통, 바깥 78·안 42·길이 25 꽉 찬 경우) {pi/4*(78**2-42**2)*25*2.7e-3:.0f} g")

    # ---- 20. NTC 분압
    pr('\n=== 20. (R1) NTC 10 kΩ B3950 + 고정 2.2 kΩ (NTC를 3.3 V 쪽, 고정 저항을 GND 쪽) ===')
    def Rntc(T):
        return 10e3 * math.exp(3950 * (1 / (T + 273.15) - 1 / 298.15))
    for Rf in (2.2e3, 10e3):
        cells = []
        for T in (-10, 0, 25, 50, 70, 80, 85, 100, 130):
            V = 3.3 * Rf / (Rntc(T) + Rf)
            cells.append(f"{T}℃ {V:.2f}V")
        dV = 3.3 * Rf / (Rntc(81) + Rf) - 3.3 * Rf / (Rntc(79) + Rf)
        pr(f"  고정 {Rf/1e3:.1f} kΩ: " + ', '.join(cells) + f" | 80℃ 감도 {dV/2*1000:.0f} mV/℃")
    pr("  NTC 선 끊김 → 0 V 쪽, NTC 합선 → 3.3 V 쪽: 유효 범위 밖이면 즉시 정지")

    # ---- 21. 조기 KV(가지 A1만 감은 상태)
    pr('\n=== 21. (R1) 조기 KV — 가지 A1(치 6개)만 감고 로터를 돌릴 때 ===')
    for kv_ in (kv_lo, kv, kv_hi, 74, 90):
        lam_ = 60 / (2 * pi * sqrt(3) * p * kv_)
        we = 600 / 60 * 2 * pi * p
        Vbr = lam_ * we / sqrt(2)
        pr(f"  KV {kv_:.0f}: 600 rpm에서 가지 A1 양 끝 {Vbr:.2f} V_rms (선간이면 {Vbr*sqrt(3):.2f})")
    pr("  식: KV = rpm ÷ (√6 × V_가지,rms) (가지 하나 = 상 하나와 같은 역기전력)")
    pr(f"  탐지 코일(빈 치 1개에 n턴): KV = rpm × n ÷ (√6 × 6 × 6 × {kw/W[(36,42)]['kp']:.3f} × V_코일,rms) — kd 0.966, 치 6개×6턴 환산")

    # ---- 22. 같은 열 조건 비교
    pr('\n=== 22. (R1) 같은 열 조건(Rth 3.5, ΔT 35 K, 주위 25℃, 30:1 η0.75) 비교 ===')
    cmp_ = (('DIY 1호기', Kt, R_ph), ('P80 III KV100(48 선간)', 8.27 / 100, 0.024), ('P80 III KV100(48 상)', 8.27 / 100, 0.048),
            ('P80 III KV120(38.5 선간)', 8.27 / 120, 0.01925), ('XM9025 KV120(36 선간)', 8.27 / 120, 0.018),
            ('RO100 KV55(143 선간, Y)', 8.27 / 55, 0.0715))
    for name, kt_, rph in cmp_:
        km = kt_ / sqrt(1.5 * rph)
        _, Tm35, _ = cont(3.5, 35, kt=kt_, rph=rph)
        _, Tm50, _ = cont(3.5, 50, kt=kt_, rph=rph)
        pr(f"  {name}: Kt {kt_:.4f}, R상 {rph*1e3:.1f} mΩ, Km {km:.3f} → ΔT35 관절 {Tm35*22.5:.0f}, ΔT50 관절 {Tm50*22.5:.0f} N·m")
        grid = ' | '.join(f"Rth{R_}: " + '/'.join(f"{cont(R_, d_, kt=kt_, rph=rph)[1]*22.5:.0f}" for d_ in (25, 30, 35, 40)) for R_ in (2.0, 3.5, 5.0))
        pr(f"      ΔT 25/30/35/40 → {grid}")
    pr(f"  RO100 제조사 Kt 0.2 로 보면 Km {0.2/sqrt(1.5*0.0715):.3f} (정의 확인 필요)")

    # ---- 23. 직류 열 시험·FOC 환산·멈출 전압
    pr('\n=== 23. (R1) 직류 열 시험 — 두 상(A-B)에 직류 I ===')
    for name, Rl in (('DIY 리드 끝', 2 * R_ph), ('DIY 코일 납땜점', 2 * r['R_ph_solder']), ('P80 III 45', 0.045), ('P80 III 48', 0.048), ('P80 III 51', 0.051)):
        cells = []
        for Idc in (8, 10):
            cells.append(f"{Idc} A: 발열 {Idc**2*Rl:.1f} W, 75℃에서 {Idc*Rl*(1+ALPHA_CU*55):.3f} V(시작 20℃ {Idc*Rl:.3f} V)")
        pr(f"  {name} 선간 {Rl*1e3:.1f} mΩ: " + ' | '.join(cells))
    pr(f"  같은 전류값이면 직류(2상) 발열 / FOC 발열 = 2 / 1.5 = {2/1.5:.2f}; 같은 발열이면 I_FOC = {sqrt(2/1.5):.3f} × I_DC")

    # ---- 24. 7턴 슬롯 채움
    pr('\n=== 24. (R1) 턴 수별 점적률(도장 뒤 순면적, 0.5 mm × 3가닥) ===')
    for tt in (5, 6, 7):
        pr(f"  치당 {tt}턴: 점적률 {3*pi*0.25**2*tt/gg['half_net']:.2f}, KV {kv*6/tt:.0f}")

    print('\n'.join(out))


if __name__ == '__main__':
    main()
