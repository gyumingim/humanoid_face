# pc5080 — 5080 PC에서 한 작업 (2026-11-16 ~ 11-17)

원본: 5080 PC `C:\Users\a3162\Desktop\humanoid_face\` (큰 파일 shots/·build/·dl/·work 의 1 MB 초과 파일은 Release [pc5080-big-20261118](https://github.com/gyumingim/humanoid_face/releases/tag/pc5080-big-20261118) zip 238 MB — 저장소 루트에서 풀면 제자리).
보기: `cd pc5080/reports && python -m http.server 8765` → http://localhost:8765/structure.html

## 가장 최근 방향 (사용자, 11-17)
- **실리콘·표정·발가락은 안 함.** 휴머노이드 전신을 먼저, **구조만** 잡고 세부 설계는 사용자가 직접.
- 결과: `reports/structure.html` + `structure_notes.md` — 여성 165 cm 기준 뼈대 배치, 자유도 44, 모터 50, 질량 ~50.6 kg (추정), 배터리 10S2P 360 Wh, CAN-FD 5 + TTL 2.

## 들어 있는 것
| 경로 | 내용 |
|---|---|
| `research_notes/휴머노이드 로봇 얼굴 표정 기술/` | 얼굴 표정 리서치 원본 노트 (STATUS 의 "원본 .md 합칠 것") |
| `reports/face_report.html` + `img/` | 얼굴 리서치 보고서 v2 원본 (report/ 와 같은 내용) |
| `reports/structure.html`, `structure_notes.md` | **전신 구조 배치 (현재 기준)** |
| `INTERFACES.md` | 전신 접속 치수 (고관절 840, 어깨 ±165/466, 플랜지 Ø80 …) |
| `reports/draft3d*.html`, `hand3d*.html`, `leg3d*.html`, `torso3d*.html` | 세부 3D 초안들 (**보류** — 방향 바뀜). 얼굴 v3, 팔 v4, 다리 v2, 몸통 v2 가 마지막 완성본 |
| `*_critique_v*.md`, `*_progress.md` | 각 초안의 Fable 독립 검토 / 빌더 기록 |
| `LESSONS.md` | 3D 초안 빌더가 반복한 실수 목록 |
| `tools/` | 얼굴 초안 빌드 스크립트 |

## 노트북 조사와 어긋나는 점 (다음에 맞출 것)
- `structure.html` 의 모터는 비싼 완제품 (RobStride 02/04, AK80-64, TQ ILM50x14 리니어, EYOU 하모닉). 노트북 조사(`leg_plan/`, `review/05`)는 **싼 것 우선 + 단계별** (1단계 STS3215 × 14 꼬마 이족 ~43만 원, AK45-36 어깨 시험 1개). → 구조도의 구동기 표를 노트북의 가격 조사 기준으로 다시 골라야 함 (추정: 지금 표대로면 1천만 원대 이상).
- 키: 구조도는 성인 165 cm. 노트북 STATUS 의 하체 방향 (A 상체 고정 / B 80 cm / C 성인 걷기) 이 아직 미정 — 구조도는 C 를 가정한 셈.
- 손: 구조도는 아래팔 XC330 × 7 (손 6 + 회전). 노트북 쪽엔 손 조사 없음.
