# F조. 선행 사례 벤치마크 — 직접 만든 모터·액추에이터와 상용 모터의 숫자, 실패담

- 작성일: 2026-11-17 (스프린트 1, 조사 F조)
- 범위: 계획서 `00_research_plan.md` 5장 F조 질문 — "누가 어떤 스테이터·턴 수·선으로 어떤 KV·토크·온도를 얻었나, 제작 시간, 가장 많이 실패한 곳, 상용 모터 치수".
- 계획서에는 산출물 이름이 `06_prior_art.md`로 적혀 있지만, 이번 작업 지시에 따라 `research/F_benchmarks.md`로 씁니다.
- 꼬리표: **[출처]** 링크가 있는 값 · **[계산]** 출처 값으로 내가 계산한 값 · **[추정]** 근거가 약한 어림값 · **[확인 필요]** 아직 모르는 값.
- 조사 방법: 일반 웹검색은 쓰지 않았습니다. GitHub API(`gh api`), 제조사 페이지(T-MOTOR·CubeMars), MIT 학위논문(dspace), Ben Katz 블로그(Blogger 피드), ODrive 포럼 자체 검색, Berkeley Humanoid Lite 논문 PDF를 직접 열었습니다. arXiv API는 이번에 "Rate exceeded(요청 너무 많음)"로 결과를 못 받았습니다.

---

## 결론 5줄

1. **판정(이 조의 몫): 공개 사례 가운데 "손으로 감은 80 mm급 모터 + 감속기로 관절 연속 50 N·m"를 달성했다는 사례는 못 찾았습니다.** 실측 자료가 가장 좋은 Ben Katz(MIT Mini Cheetah) 모터도 81 mm급(스택 8.2 mm)에서 연속 1.15 N·m(모터축), 순간 2.8 N·m입니다 [출처 K1]. 제조사가 정격(연속) 토크를 적어 둔 80 mm급 프레임리스 모터 CubeMars RO80도 **연속 1.3 N·m**입니다 [출처 C2]. 30:1에 효율 0.75를 곱하면 관절에서 약 22~29 N·m입니다 [계산].
2. **비용: 실제 사례의 모터 1개 값은 직접 만드는 쪽의 비교 기준이 됩니다.** Katz는 80 mm급 RC 모터를 60~90달러에 사서 썼고(U8의 1/3) [K1], Berkeley Humanoid Lite는 MAD M6C12를 124~129달러에 씁니다 [B1]. CubeMars RO100(프레임리스, 연속 4 N·m)이 171.90달러입니다 [C3]. 판매 페이지 값이고, 환율 1달러 ≈ 1,400원은 추정입니다.
3. **제작 시간: 손 감기 1대에 몇 시간이 걸렸는지 공개 숫자는 찾지 못했습니다.** 1호기를 감을 때 직접 재야 합니다.
4. **가장 큰 위험: 사람들이 실제로 실패한 곳은 권선 자체보다 (가) 구리 채움률이 낮아 토크가 부족함, (나) 로터 철 링(백아이언)을 빠뜨리거나 축이 휘어 공극이 고르지 않음, (다) 절연 불량과 과열로 상 저항이 틀어짐, (라) 자석 한 개를 잘못 붙임**이었습니다(4장 표).
5. **다음 할 일: P80 III(또는 값이 비슷한 RO80) 1대를 사서 Katz와 같은 방법(전원 장치, 멀티미터 2개, 전동드릴)으로 R·KV·Km(모터 상수, 1 W 발열당 토크)을 재 보세요.** 이 값이 모든 합격 기준의 기준점이 됩니다. Katz도 이 방법으로 모터 6종을 골랐습니다 [K3].

---

## 1. 직접 만든 사례 / 공개 액추에이터 비교표

| # | 사례 | 스테이터·구조 | 권선(턴·선·결선) | 자석·로터 | 결과 숫자 | 실패·한계(본인이 적은 것) | 출처 |
|---|---|---|---|---|---|---|---|
| D1 | **JeongSeoJin QDD 액추에이터** (개인, 2026) | **8110 스테이터**(지름 81, 스택 10), 36N42P, 프레임리스 | **치당 5턴, 0.4 mm × 6가닥 병렬, Y 결선**, 손 감기. 권선 설계는 bavaria-direct 계산기를 씀 | **N52 42개, JB Weld 에폭시로 접착**, **백아이언(철 링) 없음** | 사이클로이드 10:1, 24 V, moteus-c1(최대 20 A). **최대 8.8 N·m**, 최고 22 rad/s. KV·저항·온도는 공개 안 함 | ① 백아이언이 없어 자속이 새고 토크 부족 ② 손 감기라 채움률이 낮아 전류·토크 제한 ③ 볼트로 조립한 로터 축이 자석 인력으로 틀어져 **공극이 고르지 않음** ④ 프린트 하우징 보강 필요. 본인 결론: "동적 로봇에는 부적합" | [D1](https://github.com/JeongSeoJin/quasi-direct-drive-actuator) |
| D2 | **Ben Katz — Mini Cheetah 액추에이터** (MIT 석사논문, 2018) | 시판 RC 모터의 로터·스테이터를 그대로 씀(U8과 거의 같은 모양). **공극 지름 81 mm, 스택 8.2 mm, 극쌍 21** | 공장 권선. U8보다 채움률이 낮아 저항이 "약간 더 높음" | 시판 로터를 후가공(선반)해 태양기어·엔코더 자석 장착 | 6:1 유성. 액추에이터 **최대 17 N·m / 연속 6.9 N·m**, 480 g, 24 V에서 40 rad/s. **Kt 0.082 N·m/A, 최대 전류 40 A에서 Kt 12% 떨어짐(포화)**. 인덕턴스 약 30 µH라 제어 주기 40 kHz 필요. **권선 열저항 1.23 K/W, 열용량 32 J/K(바람 없음)**, 100 ℃ 이하 유지하려면 평균 60 W 이하. **작은 팬을 달면 0.34 K/W(약 4배 개선)** | ① 엔코더 자석 방향을 로터 자석과 맞출 수 없어 **자동 보정(캘리브레이션) 절차가 꼭 필요** ② 상 순서가 스테이터마다 같다는 보장이 없음 ③ 낮은 인덕턴스 → 빠른 전류 제어 필요 | [K1](https://dspace.mit.edu/handle/1721.1/118671) |
| D3 | **Ben Katz — 모터 과열 방지** (블로그, 2019) | Mini Cheetah 여러 대를 다른 연구실에 빌려 줌 | — | — | 정상 보행에서는 모터가 "거의 데워지지 않음"(3.7 m/s 달린 뒤에도 손으로 만져 미지근하지 않음) | 제어기가 불안정하거나 관절이 걸리면 **아무 일도 안 하면서 모터만 빠르게 달굼**. 그래서 저항 변화로 온도를 추정하는 관측기를 넣음. 본인 말: "**똑똑한 방법은 그냥 권선에 서미스터(NTC)를 넣는 것**" | [K2](https://build-its-inprogress.blogspot.com/2019/10/motor-temperature-estimation-without.html) |
| D4 | **Ben Katz — 싼 RC 모터 6종 측정** (블로그, 2016) | 50 mm급 모터 6종 | 공장 권선 | — | 도구: **실험용 전원, 멀티미터 2개, 전동드릴, 오실로스코프**로 선간 저항과 역기전력을 재서 Kt와 **Km = Kt/√R**(감는 방식과 무관한 값)을 계산. 예: Multistar Elite 5010 Kt 0.0333, R 128 mΩ, Km 0.0930 | 값이 가장 싼 14달러 모터는 "5010"이 스테이터가 아니라 겉 치수여서 스테이터가 훨씬 작았음(**표기 함정**) | [K3](https://build-its-inprogress.blogspot.com/2016/01/motor-characterization-for-small.html) |
| D5 | **Ben Katz — 전동 세발자전거 모터** (블로그, 2013) | 시판 RC 모터 | — | — | — | **권선과 케이스 사이가 단락**됨. 한 번 고쳤는데 다시 생겨 간헐적으로 단락 → "전류는 많이 먹고 토크는 손으로 멈출 만큼 약함". 몇 시간 동안 홀센서·결선만 의심함 | [K4](https://build-its-inprogress.blogspot.com/2013/01/battery-building-motor-woes-and.html) |
| D6 | **ishwarnathani 12N14P 아웃러너** (학생 과제) | **스테이터까지 3D 프린트**, 12N14P | **슬롯당 60턴, 25 AWG(약 0.45 mm)**, 결선은 Emetor 계산기로 정함 | NdFeB 12×3×1 mm | ESC + 서보 테스터로 회전 성공. 숫자 성능은 공개 안 함 | ① 감는 순서 정하기 어려움 ② **자석 한 개를 잘못 놓아 안 돎** ③ 스스로 기동 못 함 ④ 발열 → 굵은 선으로 바꿈, **고속에서 프린트 부품이 열 한계** | [D6](https://github.com/ishwarnathani/custom-outrunner-bldc-motor) |
| D7 | **OpenTorque Actuator** (Gabrael Levine, 별 445개) | 시판 Herlea X8318S KV100(=Turnigy Multistar 9235) | 공장 권선 | — | 유성 감속, AS5048A 엔코더, THK RA8008 크로스 롤러 베어링. 토크 숫자는 README에 없음 | 이슈: 모터가 **중심에서 벗어나 흔들림** → 답변 "프린터 베드 수평이 안 맞아 모터 받침이 평평하지 않을 수 있음". 비싼 베어링 대신 61816-ZZ 추천 | [D7](https://github.com/G-Levine/OpenTorque-Actuator) |
| D8 | **SpryDrive** (OpenTorque 파생) | Herlea X8318S 또는 Turnigy 9235 | 공장 권선 | — | 7:1 금속 기어, 출력 백래시 약 0.13° | 맞춤 핀을 0.025 mm 갈아야 끼워짐: "1/1000인치 차이가 **캐리어가 깨지느냐 마느냐**를 가름. 힘들게 배움". **밀링 작업 1회 필요** | [D8](https://github.com/bbokser/sprydrive) |
| D9 | **Berkeley Humanoid Lite** (UC Berkeley, 2025, 별 2,014개) | 시판 MAD **M6C12 150KV**(큰 관절), 5010(작은 관절) | 공장 권선 | — | **PLA로 프린트한 사이클로이드** 감속기. 로봇 16 kg, 0.8 m. 6512 액추에이터를 0~20 N·m까지 시험, **감속기 기계 효율 약 90%**(고토크·고속에서는 열 때문에 떨어짐), 강성 약 319 N·m/rad, **60시간 내구 시험** 뒤 효율 유지, 백래시는 마모로 조금 늘어남(최대 0.0229 rad). 액추에이터 1개 부품값 188달러(미국) / 157달러(중국). 감속비 숫자는 본문에서 못 찾음 [확인 필요] | PLA는 강성이 PA-CF 사이클로이드(1,468 N·m/rad)보다 크게 낮음. 층 경계 파손을 막으려고 관통 볼트·황동 육각 지주를 박음 | [B1](https://lite.berkeley-humanoid.org/static/paper/demonstrating-berkeley-humanoid-lite.pdf), [저장소](https://github.com/HybridRobotics/berkeley-humanoid-lite) |
| D10 | **aotenjo 오픈소스 권선기** (별 249개) | 41~83 mm 스테이터 처리, 전동 킥보드용 4 kg 스테이터로 확장 중 | 모터 4개(이송·회전·감기·장력) 폐루프, STM32G431 + CAN | — | 결과물: BE4108 짐벌 모터 75턴. 큰 드론 모터 LA8308을 저속·고토크용으로 다시 감음 | **선이 닿는 가이드·스테이터 홀더는 아주 매끈해야 피막이 안 상함** → 레진 프린트 사용. 큰 스테이터에서는 옆 흔들림을 잡는 고정이 문제 | [D10a](https://github.com/aotenjo-xyz/winder), [D10b](https://github.com/aotenjo-xyz/eaglepower-stator), [D10c](https://github.com/aotenjo-xyz/winding-escooter-bldc-motor) |

**이번에 열지 못했거나 찾지 못한 것:** Christoph Laimer 3D 프린트 모터, Stanford Doggo, mjbots qdd100 블로그는 이번에 열어 보지 않았습니다(다음 조사). MAD Components 사이트는 Cloudflare 차단("Just a moment...")으로 M6C12 사양을 못 열었습니다 [확인 필요]. arXiv는 요청 제한으로 결과가 없었습니다. **손 감기 1대에 걸린 시간을 숫자로 적은 사례는 하나도 못 찾았습니다.**

---

## 2. 상용 모터 공개 사양 (같은 정의로 다시 정리)

| 모델 | 바깥 치수 | 슬롯/극 | KV | 저항(제조사 표기 그대로) | 전류 | 무게 | 토크 | 기타 | 출처 |
|---|---|---|---|---|---|---|---|---|---|
| **T-MOTOR P80 III KV100** | Φ91.6×43 mm | 36N42P | 100 | **"Internal Resistance" 45~51 mΩ**(선간/상 표기 없음) | **최대 60 A(180초)** | 649 g(선 포함) | 프로펠러 시험표: 47 V, 전원 전류 47 A에서 4.78 N·m, 3,747 rpm(**프로펠러 바람으로 식는 조건**) | 무부하 전류 1.6 A(10 V), 6~12S, 축 15 mm | [T1](https://store.tmotor.com/product/P80-v3-pin-kv100-p-type.html) |
| T-MOTOR P80 III KV120 | 같음 | 36N42P | 120 | 36~41 mΩ | 최대 70 A(180초) | 649 g | — | — | [T1] |
| T-MOTOR MN8014 KV100 | Φ87.8×31.5 mm | 36N42P | 100 | 65 mΩ | 최대 52 A(180초) | 392 g | — | **자석 180 ℃ 고온 등급, 동선 220 ℃** | [T2](https://store.tmotor.com/product/mn8014-motor-antigravity-type.html) |
| T-MOTOR U8 II KV100 | (motors.json: Φ87.1×29.1) | 36N42P | 100 | 170±5 mΩ | 최대 29.3 A(180초) | 272 g | — | KV85: 225 mΩ, KV150: 85 mΩ, KV190: 48 mΩ | [T3](https://store.tmotor.com/product/tmotor-u8-v2-u-efficiency-kv100.html) |
| **CubeMars AK80-9 V3** (모터+9:1 유성+드라이버) | Φ98×38.5 mm | 36슬롯, 극쌍 21 | 100 | **선간(phase to phase) 160 mΩ**, Δ 결선 | 정격 12 A / 최대 28 A | 490 g | **정격 9 N·m / 최대 22 N·m(출력축)** → 모터축 정격 약 1.0 N·m [계산] | Kt 0.095 N·m/A, 로터 관성 1,118 g·cm², 절연 C종, **내전압 1000 V 5 mA 2초, 절연저항 10 MΩ 이상(1000 V)**, **NTC MF51B 103F3950 내장**, 479.90달러 | [C1](https://www.cubemars.com/product/ak80-9-v3-0-robotic-actuator.html) |
| **CubeMars RO80 KV105** (프레임리스, 홀센서·온도센서) | Φ92.6×26.4 mm | 극쌍 21 | 105 | 선간 120 mΩ, Δ 결선, 선간 인덕턴스 103 µH | 정격 15 A / 최대 50 A | 352 g(로터 148 g) | **정격 1.3 N·m / 최대 4 N·m** | Kt 0.087, 로터 관성 2,612 g·cm², 코깅 24 N·mm, 절연 F종, **내전압 500 V**, 114.90달러 | [C2](https://www.cubemars.com/product/ro80-kv105-standard-with-hall-frameless-torque-motor.html) |
| **CubeMars RO100 KV55** (프레임리스) | Φ113.5×36.2 mm | 극쌍 21 | 55 | 선간 143 mΩ, Y 결선, 선간 137 µH | 정격 20 A / 최대 62 A | 710 g(로터 324 g) | **정격 4 N·m / 최대 12 N·m** | Kt 0.2, **로터 관성 8,700 g·cm²(=8.7×10⁻⁴ kg·m²)**, 코깅 55 N·mm, 171.90달러 | [C3](https://www.cubemars.com/product/ro100-kv55-standard-with-hall-frameless-torque-motor.html) |
| MAD M6C12 150KV | — | — | 150 | [확인 필요: 사이트 차단] | — | — | — | Berkeley Humanoid Lite가 124~129달러로 기재 | [B1] |
| Herlea X8318S KV100 (= Turnigy 9235) | — | — | 100 | [확인 필요] | — | — | — | OpenTorque·SpryDrive 사용 | [D7], [D8] |

**표에서 읽어야 할 4가지**

1. **P80 III의 "최대 60 A"는 순간이 아니라 180초 값입니다** [T1]. 프로펠러 바람으로 식는 조건이라 밀폐 관절 안의 연속 전류와는 다릅니다. 기존 `motors.json`의 "연속 21 A = 최대의 35%"는 제조사 값이 아니라 가정입니다.
2. **T-MOTOR의 "Internal Resistance"는 선간 저항일 가능성이 높습니다** [추정]. 근거: 같은 회사 계열(CubeMars) AK80-9는 크기·KV(100)가 U8과 비슷한데, "선간 160 mΩ"이라고 분명히 적었습니다. U8 II KV100의 "170 mΩ"과 거의 같습니다. 그래도 **P80 III를 사서 직접 재기 전까지는 확인 필요**입니다. 선간이면 상저항은 약 24 mΩ입니다(Y 등가 환산).
3. **80 mm급(극쌍 21) 모터에 제조사가 적은 정격 연속 토크 → RO80 1.3 N·m, AK80-9 내부 모터 약 1.0 N·m입니다.** 100 mm급인 RO100은 4 N·m입니다. 정격을 정한 조건(방열판·주변 온도)은 페이지에 없어 확인이 필요합니다.
4. **상용 로봇 모터는 모두 고온 자석·고온 동선·내장 NTC·내전압 시험값을 공개합니다**(MN8014 자석 180 ℃, AK80-9 NTC 10 kΩ B3950, 절연 500~1000 V). 우리 사양서에도 같은 항목이 있어야 합니다.

---

## 3. 숫자로 본 비교 — "연속 50 N·m"를 버티나 (P80 III와 DIY를 나란히)

계산 규약 [계산]: 구리 발열 P = 1.5 × I² × R_상 (I는 상전류 진폭). 이 규약은 Katz 논문의 60 W ↔ 15.4 A 관계와 맞습니다 [K1]. Km(모터 상수) = 토크/√P. 고온(약 100 ℃) 저항 = 20 ℃ 값 × 1.31. Kt는 KV100 → 0.0827 N·m/A로 잡았습니다(Katz 실측 0.082와 맞음). 관절 토크 = 모터 토크 × 30 × 0.75.

열저항(1 W 발열당 온도 상승)은 아래 4가지로 바꿔 가며 계산했습니다.
- 1.23 K/W: Katz 실측, 알루미늄 하우징, 바람 없음 [K1]
- 2 / 3.5 / 5 K/W: review/05의 어림 범위 [추정]

| 경우 | Km(고온) | 허용 온도 상승 | 1.23 K/W | 2 K/W | 3.5 K/W | 5 K/W |
|---|---|---|---|---|---|---|
| P80 III, 48 mΩ가 **선간**일 때 | 0.38 | 60 K | 2.66 N·m → **관절 60** | 2.09 → 47 | 1.58 → 36 | 1.32 → 30 |
| 〃 | | 30 K (PLA·PETG 받침 한계) | 1.88 → 42 | 1.47 → 33 | 1.11 → 25 | 0.93 → 21 |
| P80 III, 48 mΩ가 **상저항**일 때 | 0.27 | 60 K | 1.88 → 42 | 1.47 → 33 | 1.11 → 25 | 0.93 → 21 |
| DIY 8120급(81×20 mm) 손 감기 | 0.22~0.27 [추정] | 60 K | 1.54~1.89 → 35~42 | 1.2~1.5 → 27~33 | 0.91~1.12 → 20~25 | 0.76~0.94 → 17~21 |
| 〃 | | 30 K | 1.09~1.33 → 24~30 | 0.85~1.05 → 19~24 | 0.64~0.79 → 14~18 | 0.54~0.66 → 12~15 |
| 참고: RO80 제조사 정격 | — | 조건 미공개 | 1.3 N·m → **관절 29** | | | |
| 참고: RO100 제조사 정격 | — | 조건 미공개 | 4 N·m → **관절 90** | | | |

- DIY Km을 어림한 방법 [추정]: Katz 모터의 고온 Km은 1.15 N·m ÷ √60 W = 0.148입니다. 스택을 8.2 → 20 mm로 늘리면 Km ∝ 스택 ÷ √(한 턴 길이)로 계산해 약 1.8배 = 0.27입니다. 손 감기 채움률 손실을 넣어 0.22를 아래쪽 값으로 두었습니다. ±25% 오차가 있는 어림값입니다.
- **읽는 법:** 관절 연속 50 N·m는 **완제품 P80 III도 "저항이 선간이고, 알루미늄으로 열을 잘 빼고, 받침면이 60 K 상승을 견딜 때"에만** 겨우 닿습니다. PLA·PETG 하우징(30 K) 조건이면 완제품도 21~42 N·m입니다. **완제품이 안 되는 조건에서는 DIY도 안 됩니다.** 80 mm급으로 연속 50을 넘는 값은 표에서 100 mm급(RO100)뿐입니다.
- **팬을 단 경우:** Katz 실측 0.34 K/W [K1]이면 같은 모터로 연속 토크가 약 2배입니다. 다만 밀폐 관절에 팬을 넣는 구조는 별도 검토가 필요합니다.
- 순간 토크: Katz 모터는 40 A에서 Kt가 12% 떨어졌습니다 [K1]. 순간 110 N·m를 Kt × 전류로 곧게 계산하면 낙관적입니다(포화로 10~30% 덜 나올 수 있음, 추정).
- **열 반응 속도(안전):** Katz 모터의 권선 열용량은 32 J/K입니다 [K1]. 순간 발열이 190 W면, 열이 빠져나가지 않는다고 볼 때 **초당 약 6 ℃씩 오릅니다** [계산]. 20초면 위험 온도에 닿으므로, NTC 하나만으로는 늦고 전류-시간 제한이 함께 필요합니다.
- **로터 관성(가정 6 확인):** 상용 80~100 mm급 로터 관성은 1,118~8,700 g·cm²(1.1×10⁻⁴ ~ 8.7×10⁻⁴ kg·m²)입니다 [C1~C3]. 30:1이면 관절에서 900배라 **0.1~0.78 kg·m²**입니다 [계산]. 사전 점검의 어림(약 0.45 kg·m²)이 실제 제품 범위 안에 있습니다.

---

## 4. 사람들이 실제로 겪은 실패 — 유형별

| 유형 | 실제 사례 | 원인 | 우리 절차서에 넣을 대책 |
|---|---|---|---|
| **토크 부족(채움률)** | D1: 손 감기라 구리가 성글어 전류·토크 제한 | 0.4 mm × 6가닥, 치당 5턴은 슬롯을 다 못 채움 [계산: 슬롯당 구리 약 7.5 mm²] | 슬롯 면적 대비 구리 면적(채움률)을 P0에 숫자로 정하고, 감은 뒤 상저항으로 확인 |
| **로터 철 링 없음** | D1: 백아이언을 빠뜨려 자속이 새고 토크 부족 | 설계 착오 | 철 링(저탄소강)은 필수 부품으로 고정. 프린트 로터만으로는 안 됨 |
| **공극이 고르지 않음·흔들림** | D1: 볼트로 조립한 축이 자석 인력에 틀어짐. D7: 프린트 받침이 평평하지 않아 모터가 흔들림 | 축·받침의 강성 부족, 프린트 평탄도 | 축은 한 덩어리 금속. 받침면 평탄도 확인(1호기-가/나 두 단계 분리) |
| **끼워맞춤 실패** | D8: 핀 지름 0.025 mm 차이로 캐리어가 깨짐 | 공차 | 끼워맞춤 치수표 + 시험 조각 먼저 프린트 |
| **자석 배치 실수** | D6: 자석 1개를 잘못 놓아 모터가 안 돎 | 극성 확인 누락 | 자석마다 극성 확인(나침반·홀센서) 체크표 |
| **권선-케이스 단락(절연)** | D5: 단락을 고쳤는데 다시 생겨 "전류 많고 토크 약함"이 간헐적으로 나타남. 몇 시간을 엉뚱한 곳만 의심함 | 피막 손상 | 함침 전 절연 점검(P5). 증상이 이상하면 모터 절연부터 확인 |
| **과열 → 권선 손상** | [O2](https://discourse.odriverobotics.com/t/3833): 허브 모터가 75 A에서 100 ℃ 제한에 걸린 뒤 드라이버 오류. 포럼 답변: "선 3쌍 저항이 같아야 하며, 다르면 절연이 타서 턴 간 단락" | 높은 전류 지속 | 3쌍 선간 저항 비교를 매 시험 앞뒤로(멀티미터로 가능) |
| **상 저항 불균형** | [O1](https://discourse.odriverobotics.com/t/3351): 한 상만 저항이 3배 → 캘리브레이션이 매끄럽지 않고 드라이버가 자꾸 멈춤. ODrive는 상마다 따로 보정 못 함 | 제조 불량(권선) | P5 합격 기준: 3상 저항 편차. 넘으면 그 상을 다시 감기 |
| **케이스 통전·스파크** | [O3](https://discourse.odriverobotics.com/t/1836): 엔코더 고정 나사가 모터 바닥에 닿아 스파크 → 모터 손상 | 접지·절연 배치 | 금속 고정물과 모터 케이스 사이 절연 확인 |
| **피막 손상(권선 도구)** | D10: 선이 닿는 가이드는 아주 매끈해야 함(레진 프린트 사용) | FDM 표면 거칠기 | 손 감기 지그의 선 닿는 면은 사포·레진·PTFE 튜브로 처리 |
| **프린트 부품 열** | D6: 고속에서 프린트 부품이 열 한계. 계획서: PLA 약 55 ℃ | 모터 열이 플라스틱으로 전달 | 받침면 온도 상한을 따로 정함(3장 30 K 행) |
| **표기 함정** | D4: "5010"이 스테이터가 아니라 겉 치수인 제품 | 판매 표기 | 스테이터 실측(지름·스택) 입고 검사 |
| **잘못된 제어로 과열** | D3: 불안정한 제어기, 관절 걸림, 학습 정책 폭주가 "아무 일도 안 하며" 모터를 달굼 | 소프트웨어 | NTC + 전류 상한 + 전류-시간 제한 + 사람 감시 |

---

## 5. 우리 설계에 주는 교훈 10줄

1. **80 mm급 한 개로 관절 연속 50 N·m(30:1)는 공개 사례·제조사 정격 어디에서도 확인되지 않습니다.** 제조사 정격은 RO80 1.3 N·m(관절 약 29), 실측은 Katz 1.15 N·m(8 mm 스택)입니다. 사양서 판정은 "아니오(조건부 한계선)"가 정직하고, 100 mm급(RO100이 정격 4 N·m)이나 요구 토크 재산정이 필요합니다.
2. **열저항은 하우징·바람이 좌우합니다(Katz: 1.23 → 팬 0.34 K/W).** 연속 토크를 하나의 숫자로 적지 말고 열저항별 표로 적으세요(3장).
3. **손 감기는 채움률이 공장보다 낮다는 것이 공통 결론입니다(D1, D2).** DIY 성능 목표는 같은 크기 완제품의 70~90%(추정)로 잡으세요.
4. **로터 철 링, 한 덩어리 금속 축, 평평한 받침은 생략하면 안 되는 부품입니다(D1, D7).** 1호기-가(프린트, 저전류 기능 확인)와 1호기-나(금속, 열·토크)를 나누는 방식이 맞습니다.
5. **Katz처럼 전원 장치 + 멀티미터 2개 + 전동드릴로 R·역기전력·Km을 잴 수 있습니다(D4).** 이것을 P-1(골든 샘플 측정)과 P11의 기본 측정법으로 쓰세요. 비싼 LCR 미터는 필요 없습니다.
6. **Km(1 W당 토크)은 턴 수와 상관없이 구리 양·자석·지름으로 정해집니다(D4).** 턴 수(KV)는 드라이버 전압·전류에 맞추는 선택일 뿐이고, 토크·열 성능을 바꾸지는 않습니다. KV를 정할 때 이 점으로 혼란을 줄이세요.
7. **NTC 매립은 필수이고 Katz도 "그게 똑똑한 방법"이라고 했습니다(D3).** 부품은 상용품과 같은 10 kΩ B3950(MF51B 103F3950, AK80-9 사용 [C1])을 쓰면 됩니다. 열용량이 작아(32 J/K) 순간 전류에서 초당 수 ℃씩 오르므로, 전류-시간 제한도 같이 거세요.
8. **결선·엔코더는 자동 보정이 있는 드라이버를 전제로 하세요(D2).** 극쌍 21에서는 엔코더 오프셋·상 순서·비선형 보정이 필수입니다. ODrive·moteus·Katz 펌웨어 모두 이 기능이 있습니다.
9. **3상 저항을 서로 비교하는 것이 가장 싸고 강력한 불량 검출법입니다(O1, O2).** 합격 기준에 "3쌍 선간 저항 편차"를 넣고, 함침 전에 꼭 재세요. 절연 시험값은 상용 기준(500~1000 V)을 참고만 하고, 초보는 저전류 절연저항계로 하세요.
10. **3D 프린트 사이클로이드는 PLA로 20 N·m까지 시험되고 60시간을 버틴 공개 사례(Berkeley Humanoid Lite)가 있지만, 110 N·m 사례는 못 찾았습니다.** 감속기 허용 토크는 "위험, 다음 스프린트에서 확인"으로 두고, 모터 사양을 감속기 결과에 묶어 두세요.

---

## 6. 직접 만들기 vs 사기 — 사례가 말해 주는 것

- 사례 대부분(Katz, OpenTorque, SpryDrive, Berkeley Humanoid Lite)은 **모터를 직접 감지 않고 시판 모터를 샀습니다.** 직접 만든 것은 감속기·하우징·드라이버입니다. Katz는 "중국에서 내가 만드는 것보다 싸게 사게 되면 좋겠다"고 농담했는데, 실제로 Mini Cheetah 복제품이 알리에 나왔습니다 [K5](https://build-its-inprogress.blogspot.com/2022/11/mini-cheetah-clone-teardown.html).
- 직접 감은 공개 사례(D1, D6)는 둘 다 **완제품보다 토크가 낮았고, 본인이 한계를 인정**했습니다.
- 직접 만들어 얻는 것: 맞춤 KV, 두꺼운 스택, 프레임리스 통합(D1이 그 이유로 직접 감음), 배움.
- 사는 쪽의 비교 후보로 **CubeMars RO80(114.90달러, 정격 1.3 N·m)·RO100(171.90달러, 정격 4 N·m)**을 표에 추가할 가치가 있습니다. 홀센서·NTC가 들어 있고, 선간 저항·관성·절연값이 공개돼 있습니다. 해외 배송비·관세·국내 판매처는 확인이 필요합니다.

---

## 7. 출처 목록

- [D1] JeongSeoJin, quasi-direct-drive-actuator README — https://github.com/JeongSeoJin/quasi-direct-drive-actuator
- [K1] B. Katz, *A Low Cost Modular Actuator for Dynamic Robots*, MIT S.M. thesis, 2018 — https://dspace.mit.edu/handle/1721.1/118671 (본문 2.2.1절 모터, 2.3절 인버터, 2.5.3절 열 해석, 표 2.2)
- [K2] Ben Katz, "Motor Temperature Estimation Without a Sensor", 2019 — https://build-its-inprogress.blogspot.com/2019/10/motor-temperature-estimation-without.html
- [K3] Ben Katz, "Motor Characterization for Small Running Robots", 2016 — https://build-its-inprogress.blogspot.com/2016/01/motor-characterization-for-small.html
- [K4] Ben Katz, "Battery Building, Motor Woes, and a Rideable Tricycle", 2013 — https://build-its-inprogress.blogspot.com/2013/01/battery-building-motor-woes-and.html
- [K5] Ben Katz, "Mini Cheetah Clone Teardown", 2022 — https://build-its-inprogress.blogspot.com/2022/11/mini-cheetah-clone-teardown.html
- [D6] ishwarnathani, custom-outrunner-bldc-motor — https://github.com/ishwarnathani/custom-outrunner-bldc-motor
- [D7] G-Levine, OpenTorque-Actuator (README, Bill of Materials.csv, 이슈 #1~#4) — https://github.com/G-Levine/OpenTorque-Actuator
- [D8] bbokser, sprydrive — https://github.com/bbokser/sprydrive
- [D10] aotenjo-xyz winder / eaglepower-stator / winding-escooter-bldc-motor — https://github.com/aotenjo-xyz/winder
- [B1] Y. Chi et al., *Demonstrating Berkeley Humanoid Lite*, 2025 (arXiv 2504.17249) — https://lite.berkeley-humanoid.org/static/paper/demonstrating-berkeley-humanoid-lite.pdf
- [T1] T-MOTOR P80 III Pin KV100/KV120 — https://store.tmotor.com/product/P80-v3-pin-kv100-p-type.html
- [T2] T-MOTOR MN8014 KV100 — https://store.tmotor.com/product/mn8014-motor-antigravity-type.html
- [T3] T-MOTOR U8 II — https://store.tmotor.com/product/tmotor-u8-v2-u-efficiency-kv100.html
- [C1] CubeMars AK80-9 V3.0 — https://www.cubemars.com/product/ak80-9-v3-0-robotic-actuator.html
- [C2] CubeMars RO80 KV105 — https://www.cubemars.com/product/ro80-kv105-standard-with-hall-frameless-torque-motor.html
- [C3] CubeMars RO100 KV55 — https://www.cubemars.com/product/ro100-kv55-standard-with-hall-frameless-torque-motor.html
- [O1] ODrive 포럼 "Motor with inconsistent phase resistance" — https://discourse.odriverobotics.com/t/3351
- [O2] ODrive 포럼 "Hub motor phase resistance changed after reaching safe upper limit temperature" — https://discourse.odriverobotics.com/t/3833
- [O3] ODrive 포럼 "Blew up a motor - post mortem" — https://discourse.odriverobotics.com/t/1836
- 프로젝트 내부: `/home/karma/Documents/humanoid_face/leg_motors/motors.json`(P80 III·U8 가정값), `/home/karma/Documents/humanoid_face/diy_motor/parts.tsv`(8110·8120·10010 스테이터 판매 링크)

## 8. 남은 확인 항목 (F조)

1. P80 III 저항 표기가 선간인지 — 실물을 4단자로 재서 확정합니다(3장 표가 이 값에 따라 1.4배 달라짐).
2. MAD M6C12, Herlea X8318S의 저항·Kt·치수 — 사이트 차단, 다음에 판매 페이지를 다시 엽니다.
3. Berkeley Humanoid Lite 6512 액추에이터의 감속비·최대 토크 — 문서(gitbook)나 CAD에서 확인합니다.
4. CubeMars RO80/RO100 정격 토크의 조건(방열판, 주변 온도) — 판매처에 문의합니다.
5. 손 감기 제작 시간의 공개 수치 — 못 찾았습니다. 1호기에서 치마다 시간을 기록합니다.
6. arXiv(QDD·사이클로이드 열 시험 논문) — 요청 제한이 풀리면 다시 조회합니다.
