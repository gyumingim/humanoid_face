# assets/ 출처·라이선스

`face_v2.bin` / `face_v2.json` 은 아래 두 원본을 Python(numpy/trimesh/scipy)으로 변환·스케일·워프해 만든 **파생물**이다.
변환 스크립트: `humanoid_face/tools/` (common.py, fit_skull.py, build_assets.py). 다운로드한 코드는 실행하지 않았다(메시 바이트만 사용).

| 에셋 | 사용 부분 | 원본 URL | 라이선스 (확인 위치) |
|---|---|---|---|
| ICT-FaceKit (USC Institute for Creative Technologies, Vision & Graphics Lab) | `FaceXModel/generic_neutral_mesh.obj` (머리·목·구강·잇몸·혀·치아·안구·홍채·속눈썹) + 표정 블렌드셰이프 30개 (`eyeBlink_L/R`, `jawOpen`, `mouthSmile_L/R` 등) | https://github.com/USC-ICT/ICT-FaceKit | **MIT** — 저장소 `LICENSE` 파일 ("Copyright (c) 2020 USC Institute for Creative Technologies") 및 GitHub API 라이선스 필드에서 확인 (2026-11-16) |
| BodyParts3D (Database Center for Life Science, DBCLS) | `partof_BP3D_4.0_obj_99.zip` 중 두개골 22개 뼈 OBJ (전두·두정·후두·측두·접형·사골·관골·상악·비골·누골·구개·비갑개·서골·하악) | https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html | **CC BY 4.0** — https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html (2026-11-16 확인). 표기: "BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International" |

## 변경 사항 (CC BY 4.0 요구: 변경 표시)
- BodyParts3D 뼈: 좌표축 변환(x, z, −y), 랜드마크 9점 아핀 + 박판 스플라인(TPS) 워프로 머리 메시 안에 맞춤, 하악 별도 워프,
  연조직 최소 두께(4 mm, 콧등 2.5 mm) 확보용 RBF 밀어넣기, 출력 분할용 평면(y = 82 mm) 절단.
- ICT 메시: cm→mm, 축별 스케일 (150×230×190 mm), 목 아래(y < −122 mm) 잘라냄, 블렌드셰이프는 판 구역 가중치로 마스킹.

## 사용하지 않은 것
- FLAME (비상업 라이선스) — 사용 안 함.
- LeePerrySmith (three.js 예제, CC BY 3.0) — 후보였으나 안구·구강이 없어 사용 안 함.
- 피부 모공 노멀맵·홍채 무늬는 페이지 안에서 절차적으로 생성(외부 텍스처 없음).
