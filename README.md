# humanoid_face

직접 만드는 **휴머노이드 로봇**의 조사·설계 자료. 얼굴에서 시작해 2026-11-17 부터는 **전신 구조**(키 165 cm 기준)를 중심으로 한다.
코드 제품이 아니라 HTML 보고서, 3D 초안, 계산 도구 모음이다.

> 부품을 정하고 구조를 잡는 단계다. 완성된 로봇은 없다.

## 보기

```bash
git clone https://github.com/gyumingim/humanoid_face.git && cd humanoid_face
python -m http.server 8765 --bind 127.0.0.1
```

| 주소 (http://localhost:8765 뒤) | 내용 |
|---|---|
| `/pc5080/reports/structure.html` | **전신 구조 배치** (자유도 44, 모터 50개, 약 50.6 kg 추정) |
| `/pc5080/reports/draft3d.html`, `hand3d.html`, `leg3d.html`, `torso3d.html` | 얼굴·손·다리·몸통 3D 초안 |
| `/leg_plan/` | 다리 크기별 모터 조합과 값 |
| `/gearbox_gen/` | 3D 프린트 유성 감속기 생성기 |
| `/gears/`, `/foc/` | 감속기 종류, 모터 드라이버 설명 |
| `/motor_factory/` | 모터 직접 만들기 조사와 공정 |
| `/rl_walk/` | 걷기 강화학습 조사 |
| `/ai_brain/` | 대화·음성·카메라 AI 구성안 |
| `/report/` | 로봇 얼굴 표정 기술 조사 |
| `/review/` | 각 문서에 대한 독립 검토. **본문보다 이쪽 지적을 우선한다** |

## 실행되는 도구

```bash
cd motor_factory/system && python -I app.py     # 모터 제작 공정 기록 → http://127.0.0.1:8770
python3 -I tools/scrapers/dm_search.py "키워드"  # 부품 검색 결과를 TSV 로 (요청 사이 1초 쉬기 유지)
```

Python 표준 라이브러리만 쓴다.

## 저장소에 없는 자료

쇼핑몰 제품 사진, 논문·언론 사진(`*/img/`), 쇼핑몰에서 긁은 원본(`*/raw/`)은 저작권 때문에 뺐다. **일부 페이지에서 그림이 비어 보인다.** 출처 링크는 글에 남아 있다.

부품 가격은 2026년 11월에 조사한 값이다. 사기 전에 다시 확인할 것.

## 지금까지 정한 것

- 실리콘 피부와 표정은 보류하고 전신 구조부터 잡는다
- 작게 시작: 시리얼 서보 14개로 40 cm 크기 두 발 로봇을 먼저 만든다 (부품 약 43만 원 추정)
- 프린트한 볼 베어링은 무릎 하중에 부족하다. 기성 베어링을 쓴다
- AI 는 PC 서버에서 돌리고 로봇은 접속만 한다

## 이어서 할 일 ([STATUS.md](STATUS.md))

1. 하체 방향 정하기: 받침대에 고정 / 80 cm 걷는 로봇 / 성인 크기
2. 전신 구조의 모터를 `leg_plan` 가격 기준으로 다시 고르기 (지금은 비싼 완제품 기준)
3. 감속기 생성기에 2단 유성·사이클로이드 추가, 실제 출력 확인
4. 모터 시험대 제작과 보정

## 쓰인 외부 자료

얼굴 3D 자료(`pc5080/reports/assets/`)는 ICT-FaceKit(MIT)와 BodyParts3D(CC BY 4.0, © DBCLS)를 변형한 것이다. 자세한 표기는 그 폴더의 `LICENSES.md`.
