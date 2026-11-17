#!/usr/bin/env python3
"""스프린트 1 라운드 2 — 비용·시간 재계산 (python3 -I r2_cost_time.py). r1_cost_time.py를 바탕으로
라운드 2 판결 반영: 차단 모듈·부저·드릴 연결 호스·드릴 날 추가, 기준 모터 비교는 323,100/339,900원(169,400원은 가격 오류 가능 — 괄호),
G-EMF·무부하 감속 시험 시간 추가, 멈출 때 손실 세 숫자.
값은 motor_spec_v1.md 11장, manual_build_v1.md 2·6장의 표와 같음. 모두 원 단위, (낮게, 높게).
'R' = 대당 반복(2호기부터도 듦), 'O' = 1회성(1호기 때만 듦).
"""

PARTS = [  # 이름, 낮게, 높게, 종류, 2호기 이후 대당 몫(낮게, 높게) — 1회성인데 소모되는 것은 몫을 따로 적음
    ('스테이터 10020 ×1', 28200, 28200, 'R', None),
    ('자석 N42SH 20×6×2 ×46', 46000, 92000, 'R', None),
    ('동선 0.5 mm 500 g 롤(약 284 m)', 15049, 30800, 'O', (3000, 6200)),
    ('베어링 6806ZZ ×2', 7920, 7920, 'R', None),
    ('NTC 10 kΩ ×5', 2500, 5000, 'R', None),
    ('리드선 14 AWG 3색', 6000, 8000, 'O', (2000, 3000)),
    ('커넥터 1조', 3000, 5000, 'R', None),
    ('자석 접착 에폭시', 10000, 20000, 'O', (2000, 4000)),
    ('테이프·튜브', 8000, 10000, 'O', (1000, 2000)),
    ('함침 에폭시(상온 경화 저점도)', 10000, 20000, 'O', (2000, 4000)),
    ('볼트류', 5000, 8000, 'R', None),
    ('알루미늄 받침판', 10000, 20000, 'O', (0, 0)),
    ('PETG 필라멘트 약 1 kg(지그 9종·허브·덮개)', 15000, 25000, 'O', (3000, 5000)),
]
ONCE_OTHER = [
    ('연습 스테이터 10010(슬롯 채움 시험 필수)', 16935, 16935),
    ('배송비 — 알리 판매처 3~4곳', 0, 20000),
    ('배송비 — 국내 3~4곳', 6000, 12000),
    ('관부가세(알리 건별 150달러 이하 가정)', 0, 0),
    ('실패분(예비 스테이터 1 + 동선 + 자석 예비)', 40000, 100000),
    ('공구 — 꼭 삼(라운드 1 품목)', 133000, 231000),
    ('공구 — 꼭 삼(라운드 2 추가): ESP32 차단 모듈(릴레이 또는 MOSFET, DC 30 V·10 A 이상) + 부저', 7000, 18000),
    ('공구 — 꼭 삼(라운드 2 추가): 드릴 연결 실리콘 호스 + 드릴 날 1.6/1.7/1.8', 3000, 6000),
    ('공구 — 없으면 삼(캘리퍼스·인두기·멀티미터 2대째)', 0, 100000),
]
OUTSOURCE_FIRST = (150000, 450000)   # 견적 전 추정, 1호기(도면·첫 가공 포함)
OUTSOURCE_NEXT = (50000, 150000)     # 2호기부터 대당 추정
SHIP_NEXT = (3000, 10000)            # 2호기부터 대당 배송비 추정
BASE_MOTOR = (323100, 339900)        # 알시뱅크 KV100 / 디바이스마트 KV120 다른 3종 가격(169,400원은 가격 오류 가능 — ALT)
BASE_MOTOR_ALT = 169400              # 디바이스마트 P80 III KV120 핀형 표시가(원자료 메모: 가격 오류일 수 있음)
DRIVER = (149600, 572000)
ENCODER = (40000, 45000)
BUY = {'P80 III KV100 알시뱅크': 323100, 'P80 III KV120 디바이스마트(다른 3종 가격)': 339900, 'XM9025 알시뱅크': 268000, '(참고) P80 III KV120 핀형 표시가 — 가격 오류 가능': 169400}


def mid(a, b):
    return (a + b) / 2


def main():
    lo = sum(p[1] for p in PARTS); hi = sum(p[2] for p in PARTS)
    print(f'부품 소계(1호기): {lo:,} ~ {hi:,} (중간 {mid(lo,hi):,.0f})')
    rep_lo = sum(p[1] if p[3] == 'R' else p[4][0] for p in PARTS)
    rep_hi = sum(p[2] if p[3] == 'R' else p[4][1] for p in PARTS)
    print(f'부품 중 2호기부터 대당(반복 + 소모 몫): {rep_lo:,} ~ {rep_hi:,}')
    once_parts_lo = sum(p[1] for p in PARTS if p[3] == 'O'); once_parts_hi = sum(p[2] for p in PARTS if p[3] == 'O')
    oo_lo = sum(x[1] for x in ONCE_OTHER); oo_hi = sum(x[2] for x in ONCE_OTHER)
    for x in ONCE_OTHER:
        print(f'  {x[0]}: {x[1]:,} ~ {x[2]:,}')
    diy1_lo = lo + oo_lo + OUTSOURCE_FIRST[0]; diy1_hi = hi + oo_hi + OUTSOURCE_FIRST[1]
    print(f'DIY 1호기(부품+1회성+외주, 기준 모터·드라이버·엔코더 빼고): {diy1_lo:,} ~ {diy1_hi:,} (중간 {mid(diy1_lo,diy1_hi):,.0f})')
    wl = diy1_lo + BASE_MOTOR[0] + DRIVER[0] + ENCODER[0]
    wh = diy1_hi + BASE_MOTOR[1] + DRIVER[1] + ENCODER[1]
    print(f'실제 지갑(1호기 완성까지, 기준 모터·드라이버 1대·엔코더 포함): {wl:,} ~ {wh:,} (중간 {mid(wl,wh):,.0f})')
    print(f'  기준 모터 {BASE_MOTOR}, 드라이버 {DRIVER}, 엔코더 {ENCODER}')
    print(f'  (참고) 기준 모터를 {BASE_MOTOR_ALT:,}원에 살 수 있으면 낮은 쪽 {wl-BASE_MOTOR[0]+BASE_MOTOR_ALT:,}')
    nx_lo = rep_lo + OUTSOURCE_NEXT[0] + SHIP_NEXT[0]; nx_hi = rep_hi + OUTSOURCE_NEXT[1] + SHIP_NEXT[1]
    print(f'2호기부터 대당: {nx_lo:,} ~ {nx_hi:,} (중간 {mid(nx_lo,nx_hi):,.0f})')
    print('\n필요 대수 N별 — 모터만(드라이버·엔코더는 양쪽 다 필요해서 뺌)')
    for N in (1, 2, 6, 12):
        dl = diy1_lo + (N - 1) * nx_lo; dh = diy1_hi + (N - 1) * nx_hi; dm = mid(dl, dh)
        buys = ' | '.join(f'{k} {N*v:,}' for k, v in BUY.items())
        print(f'  N={N}: DIY {dl:,.0f} ~ {dh:,.0f} (중간 {dm:,.0f}) | 구매 {buys}')
    print('\n손익분기(구매가보다 DIY 누적이 싸지는 대수)')
    for k, v in BUY.items():
        res = []
        for lab, d1, nx in (('낮게', diy1_lo, nx_lo), ('중간', mid(diy1_lo, diy1_hi), mid(nx_lo, nx_hi)), ('높게', diy1_hi, nx_hi)):
            n = None
            for N in range(1, 200):
                if d1 + (N - 1) * nx < N * v:
                    n = N; break
            res.append(f'{lab} {n if n else "없음(200대까지)"}')
        print(f'  {k} {v:,}: ' + ', '.join(res))
    print('\n결제 시점별(라운드 2)')
    tools_lo = 133000 + 7000 + 3000; tools_hi = 231000 + 18000 + 6000
    today_lo = tools_lo + 2500 + 8000 + 10000; today_hi = tools_hi + 5000 + 10000 + 20000
    print(f'  오늘(측정 도구·안전용품 + NTC·테이프·받침판): {today_lo:,} ~ {today_hi:,}  (없으면 삼 공구 0~100,000 별도)')
    sl = 2 * 28200 + 16935 + 15049; sh = 2 * 28200 + 16935 + 30800 + 20000
    print(f'  G0-a 판매자 답 뒤(스테이터 10020×2 + 10010 + 동선, 알리 배송비 포함 높게): {sl:,} ~ {sh:,}')
    print('\nG-1에서 멈출 때 손실 세 숫자')
    spent_lo = today_lo + sl + BASE_MOTOR_ALT; spent_lo2 = today_lo + sl + BASE_MOTOR[0]; spent_hi = today_hi + sh + BASE_MOTOR[1]
    print(f'  그때까지 나간 돈: {spent_lo:,} ~ {spent_hi:,} (기준 모터 169,400원일 때 아래쪽; 323,100원이면 아래쪽 {spent_lo2:,})')
    print(f'  다시 쓸 수 있는 것: 전원·로드셀·측정 도구 {tools_lo:,} ~ {tools_hi:,}, 기준 모터(요구가 약 79 N·m 이하로 재산정되면 관절에 쓸 수 있음 — 미정)')
    print(f'  되찾을 수 없는 것: 스테이터 2 + 연습 스테이터 + 동선(+배송) {sl:,} ~ {sh:,}')
    print('G0-b에서 멈출 때: 기준 모터는 아직 안 삼 → 되찾을 수 없는 것은 같은 스테이터·동선 몫 + 감속기 프린트·부품비(다음 스프린트, 미정)')

    print('\n=== 손 작업 시간 (시간, 추정) ===')
    T = [
        ('설계(CAD·지그 약 9종·외주 도면·ESP32 기록 프로그램)', 15, 30),
        ('G0 감속기 정적 강도 시험(감속기 설계·프린트 제외)', 2, 4),
        ('지그 프린트 준비', 1, 1),
        ('P-1 기준 모터(무부하 감속 시험 포함)', 4.5, 7),
        ('P1·P2', 1.5, 2.5),
        ('10010 6/7턴 슬롯 채움 시험', 1, 2),
        ('P7·P8 로터', 2.5, 3.5),
        ('가지 A1 권선 + 조기 KV(G-KV) + 분해', 2, 3.5),
        ('나머지 가지 5개 권선(전체 권선 6~10시간 중)', 5, 8.5),
        ('P4·P5', 4, 5),
        ('G-EMF(임시 조립·가지 짝 비교·분해)', 1, 2),
        ('P9-가·P11-가·분해', 2, 4),
        ('P6 함침', 1, 1),
        ('P9-나·P10·P11(+P11-순간)', 6, 8),
        ('재작업 예비', 5, 10),
    ]
    a = sum(x[1] for x in T); b = sum(x[2] for x in T)
    for x in T:
        print(f'  {x[0]}: {x[1]}~{x[2]}')
    print(f'  합계 {a}~{b} 시간 (설계 뺀 손 작업 {a-15}~{b-30}, 재작업 예비까지 뺀 손 작업 {a-20}~{b-40})')
    print('  (G0-b 감속기 설계·프린트, 드라이버 확정·도착은 선행 작업 — 합계에 없음)')
    old = [(1, 1), (4, 6), (1.5, 2.5), (4, 6), (4, 5), (2.5, 3.5), (1.5, 3), (1, 1), (5, 7)]
    print(f'  (옛 표 합계 검산: {sum(x[0] for x in old)}~{sum(x[1] for x in old)} — 문서의 "22~32"는 틀림)')


if __name__ == '__main__':
    main()
