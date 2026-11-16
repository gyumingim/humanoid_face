# humanoid_face — 실리콘 사실형 휴머노이드

실리콘 피부를 입힌, 사람과 구분하기 어려운 휴머노이드를 만드는 프로젝트. 얼굴부터 시작해 상체·AI·하체로 넓힌다.

현재 상태와 다음 할 일은 [STATUS.md](STATUS.md).

## 페이지 보기

```bash
cd humanoid_face
python -m http.server 8765 --bind 127.0.0.1
# → http://localhost:8765/report/ 등
```

| 폴더 | 내용 |
|---|---|
| `report/` | 얼굴 표정 기술 리서치 보고서 v2 (claude.ai 아티팩트 "로봇 얼굴 표정 기술"에서 받은 것) |
| `motors/` | 어깨 모터 후보 (디바이스마트, 30만 원 이하) |
| `leg_motors/` | 다리 관절용 저KV 모터 (알시뱅크) |
| `leg_motors_motorbank/` | 다리 관절용 모터 (모터뱅크) — 작업 중일 수 있음 |
| `foc/` | FOC 드라이버·자석 엔코더 초보용 가이드 — 작업 중일 수 있음 |
| `gearbox_gen/` | 드론 모터 + 3D 프린트 유성 감속기·프린트 베어링 생성기 — 작업 중일 수 있음 |
| `ai_brain/` | AI 두뇌 설계 (local_llm 연결, 감정 TTS, 카메라 판단) |
| `review/` | 각 결과에 대한 독립 검토 (Fable) |
| `tools/scrapers/` | 쇼핑몰 긁기 스크립트 (파이썬 표준 라이브러리만) |

## 스크래퍼

`python3 -I tools/scrapers/dm_search.py "키워드" [최대페이지] > out.tsv` — 디바이스마트 검색 결과를 TSV로.
다른 스크립트(알시뱅크 등)는 작업 중 임시 폴더에서 만든 것이라 경로를 고쳐 써야 할 수 있음.
요청 사이에 1초 이상 쉬게 되어 있음 — 유지할 것.
