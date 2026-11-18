# draft3d v1 비평 (Fable 5.2, 2026-11-16)

스크린샷: C:\Users\a3162\AppData\Local\Temp\claude\b2ff6dea35ed22b8\d19a3644-b8cf-4437-88a2-6adef0658c21\scratchpad\v\ (default, front, side, smile, surprise, xray, xrayside, blink, m1, m2)
렌더 방법: Chrome headless `--headless=new --use-angle=swiftshader --enable-unsafe-swiftshader --window-size=1400,900 --virtual-time-budget=8000 --screenshot=...`

사용자 요구 (11-16): 실제 사람 얼굴처럼. 뼈(이마뼈·광대뼈·턱뼈 = 해부학적 두개골)는 실제 PLA 출력. 판은 뼈 위 살 부위에서 움직임, 피부는 뼈 지점에 고정, 서보는 뼈를 뚫지 않고 두개 안에.

결론: v1은 "코가 붙은 달걀". 수식 곡면 버리고 실제 머리 메시 + 해부학 두개골 메시를 로컬 파일로 불러오는 것이 1순위.
가정(미확인): 아래 메시 출처의 라이선스·경로는 기억 기반, 내려받기 전 확인 필요.

## Top 10
1. 실제 머리 메시: reports/assets/ 에 GLB, three@0.128.0/examples/js/loaders/GLTFLoader.js (jsdelivr, 전역 THREE.GLTFLoader), localhost:8765로만.
   후보 A ICT-FaceKit(USC ICT, MIT 기억; 머리·안구·치아·소켓 분리), B three.js 저장소 examples/models/gltf/LeePerrySmith (스캔+컬러·노멀맵, CC-BY 3.0 기억; 안구·구강 없음), C MakeHuman/MPFB2(CC0). FLAME 금지(비상업). 스케일 150×230×190 mm.
2. 해부학 두개골: BodyParts3D(CC BY-SA 2.1 JP) 뼈별 OBJ 또는 Z-Anatomy(CC BY-SA 4.0). 뼈별 토글. 랜드마크 6~8점 아핀+약한 RBF 워프로 머리에 맞춤. 연조직 두께(이마 5~6, 광대 7~10, 볼 15~20, 윗입술 12~14, 턱끝 10~11 mm) 확인, 피부~뼈 거리 히트맵.
3. 출력 분할: 두개관 뚜껑(해치)/안면 골격/후두·기저+목 플랜지/하악. 서보는 뇌실 2단 트레이, 눈 서보는 안와 뒤, 입 서보는 상악 뒤. 벽 2.4~3 mm, M2 인서트 보스. 로드 채널 Ø3~4 + PTFE 부싱, 자연 구멍 활용. TMJ Ø4 핀. 턱 서보는 MG996급 1 또는 MG90S 2 (추정).
4. 판 = 뼈 위를 미끄러지는 곡면 쉘: 피부 내면 2 mm 안쪽 오프셋, 두께 1.2~2, 가장자리 5~8 mm TPU 페더. 구획: 이마 중앙/외측, 눈썹 내/외, 광대 지방, 비순 지방, 모디올러스, 입술(구륜근 4분할). 뼈 접선 방향 이동 + 재투영, 간극 1 mm. 피부 고정점(콧등, 측두선, 안와연·광대·하악 인대, 귀 주변) 핀 표시, 가중치 0.
5. 피부 변형: 가중치 정규화 w_i/max(1,Σw); 입술선 상/하 마스크(측지 거리); 판 내부 1 → 페더 smoothstep; 턱 0에서 입술 닫힘·관통 방지; wJaw는 하악 거리 기반, 턱밑 0.3~0.5; 미소 때 볼 법선 방향 부풀림.
6. 눈: 머리 메시 눈꺼풀 정점을 안구 중심 호로 회전(위 ~10, 아래 2~3 mm), 구동판은 X-ray에서만. 안구 Ø24, 각막, 홍채, 공막 roughness 0.15. 짐벌·눈꺼풀 축은 안와 깊이 45 mm 안, 서보는 안와 뒤. 속눈썹·눈썹 카드.
7. 입 안(치아 상악 고정/하악 탑재, 어두운 구강, 혀), 귀·목(~60 mm), TMJ 위치 교정(귓구멍 앞, 안와 하연 높이, ±60 mm).
8. 기구: 서보 박스 OBB 충돌·두개골 관통 검사 + 빨간 표시 + 충돌 카운터. 로드 고정 길이, 혼→채널→판 폴리라인(Tube Ø1.5), 판 이동은 혼 r·sinθ에서 유도. 표에 필요/가능 이동, 혼 길이, 힘(예 혼 16 mm ±45° → ±11 mm). 입꼬리 2축 차동 링크 + 도달 영역.
9. 렌더: sRGBEncoding, ACESFilmic, physicallyCorrectLights, 3점 조명 + PCFSoft 그림자, RoomEnvironment+PMREM, MeshPhysicalMaterial(컬러·노멀맵, roughness 0.45~0.55, clearcoat 0.1), 랩 라이팅 SSS 흉내. 피부 FrontSide, 반투명은 depthWrite=false.
10. UI: 사실/X-ray/단면(clipping)/분해도 모드, 서보 호버 하이라이트 + 가중치 히트맵, 카메라 프리셋 + URL 해시(#view=side&preset=smile&mode=xray), 라벨 기본 꺼짐.

## 버그
홍채 z=11 < 안구 r=12 (묻힘), lookAt 월드좌표; 눈·입 구멍 톱니(삼각형 중심 판정), 놀람 때 입 가시; 가중치 미정규화·입술 번짐; 로드 길이 불변 아님; 서보 관통(턱 서보 [66,-10,20]); 두개골 하단 118° 절단, 하악 띠 한 장; sRGB 미설정·그림자 없음; blink keep 버그·말하기 중단; eyeY 로드 왼쪽만; attachWorld 잔재 코드; 두개골 꺼도 힌지 핀 남음; 라벨 겹침; 입 폭 38 mm(실제 ~50), 하부 좁음, 턱 혹.

## 수용 기준 (스크린샷)
1. 정면·3/4·측면 피부만: 귀·목·콧방울·입술·눈꺼풀 → "사람 머리". 측면 굴곡, 150×230×190 ±5 mm.
2. 눈 클로즈업: 홍채 원형, 가장자리 매끈, 반구 노출 없음, 깜빡임 시 피부 눈꺼풀 완전히 닫힘.
3. 놀람(턱 25°): 가시·찢김 없음, 치아·구강, 턱밑 추종.
4. 미소: 입꼬리 ≥10 mm 위·뒤, 볼 불룩, 입술 관통 없음, 무표정 입술 닫힘.
5. X-ray·단면: 이마뼈·안와·광대활·상악·하악·TMJ 식별, 서보 위치 올바름, 충돌 0, 로드 길이 변화 < 0.1 mm.
6. 분해도: 4분할 + 보스, 판이 뼈 곡면 따름, 페더 색 구분.
7. 서보 하이라이트.
8. 표: 필요 vs 가능 이동, 부족 경고, 턱 서보 등급.
