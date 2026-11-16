# 휴머노이드 어깨 관절 모터 후보 (디바이스마트, 30만 원 이하)

조사일 2026-11-16. 가격은 디바이스마트 VAT 포함가. 사이트 검색(약 70개 키워드)과 "로봇용 서보(시리얼/모듈형)"·"고성능 로봇 액추에이터" 분류 전체를 긁고, 후보마다 상세 페이지를 열어 확인함.

`*` = 상세 페이지에 없고 모델/제조사 일반 지식으로 적은 추정. "확인" 열: 상세 = 상세 페이지 표/본문에서 확인, 요약 = 상품 요약줄만(상세는 이미지), 추정 = 사양 안 보임.

## 결론

- **1순위: CubeMars AK45-36 V3.0 KV80 — 297,000원.** 최대 24N·m / 정격 8N·m(≈82kg·cm 연속). 실물 크기 팔(0.5m·1.5kg 가정, 필요 약 5N·m 연속)을 정격 안에서 버티는 유일한 30만 원 이하 후보. 이미 쓰는 AK와 같은 CubeMars V3 프로토콜이라 기존 드라이버 코드 재사용. 듀얼 엔코더로 전원을 껐다 켜도 출력축 절대위치가 유지된다고 상세에 적혀 있어, 지금 AK에서 겪는 "전원 재투입 후 원점 잃음" 문제도 줄어들 가능성. 36:1 감속이라 팔을 들고 있을 때 전류·발열이 적음. 단점: 예산 꽉 참, 24V 전원 필요, 349g.
- **2순위: RobStride 01 — 259,490원 (+USB-CAN 30,030원 = 289,520원).** 최대 17N·m / 정격 6N·m. 7.75:1 저감속 QDD라 손으로 밀면 잘 밀림(사람 접촉·실리콘 피부에 안전). 단점: CAN 전용·새 프로토콜, 36V 전원, 감속비가 낮아 팔을 오래 들고 있으면 AK45-36보다 발열이 큼.
- **싼 대안(작은 팔·어깨 회전축·스프링 보조):** HPRO ZX30S 41,580원(30kg·cm, 가격 대비 토크 최고 수준이지만 사양 이미지뿐·포텐셔미터 추정) / Fashionstar HA8-U25H-M 44,990원(25kg·cm, 자기 절대엔코더+멀티턴+사다리꼴 가감속 — "부드러운 각도·속도 제어" 조건은 가장 잘 맞음, 연속 토크는 9kg·cm로 약함).
- Feetech ST3215/STS/SM 계열은 디바이스마트에 **없음**(Feetech은 FT-SCS09, HL-3915/3615만 있음 — 어깨엔 약함).

## 어깨 토크 가정·계산

| 가정 | 팔 길이 | 팔 무게(피부 포함) | 손 끝 짐 | 수평으로 들 때 정지 토크 | 여유 ×1.5~2 |
|---|---|---|---|---|---|
| A 실물 크기 | 0.5m (무게중심 0.25m) | 1.5kg | 0.3kg | 1.5×9.81×0.25 + 0.3×9.81×0.5 = **5.1N·m (52kg·cm)** | 7.7~10N·m (80~105kg·cm) |
| B 작은 팔 | 0.35m (0.175m) | 0.8kg | 0 | 0.8×9.81×0.175 = **1.4N·m (14kg·cm)** | 2.1~2.7N·m (21~28kg·cm) |

- 서보의 "스톨 토크"는 멈춘 상태 최대값이라 계속 들고 있을 수 있는 힘은 보통 그 1/3 정도. 그래서 A 조건은 정격(연속) 토크 5N·m 이상인 AK45-36(8), RobStride 01/02(6), RobStride 00(5, 빠듯)만 맞음.
- 버스 서보(최대 50kg·cm)는 B 조건이나, A 조건에서도 어깨 **회전(yaw)** 처럼 중력을 덜 받는 축, 또는 스프링·고무줄로 팔 무게를 상쇄할 때만 현실적.

## 가격 대비 토크 순 비교표 (최대/스톨 토크 기준)

| # | 모델 | 종류 | 가격 | 최대(스톨) 토크 | 정격(연속) 토크 | N·m/10만원 | 회전 범위 | 제어 방식 | 엔코더 | 전압 | 속도 | 무게 | 필요한 컨트롤러 | 재고/준비 | 비고 | 확인 | 링크 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | CubeMars AK45-36 V3.0 KV80 | BLDC | 297,000원 | 245kg·cm (24N·m) | 82kg·cm (8N·m) | 8.1 | 360° 멀티턴(서보 모드)* | UART·CAN / 위치·속도·위치-속도(가감속)·MIT | 듀얼 엔코더, 전원 꺼도 출력축 1회전 절대위치 유지 | 24V | 무부하 52rpm | 349g | R-Link V3.0 37,400원(이미 있으면 불필요) | 해외 1주일 | ★기존 AK와 같은 CubeMars V3 계열. 36:1 유성감속 | 상세 | [16070140](https://www.devicemart.co.kr/goods/view?no=16070140) |
| 2 | HPRO ZX30S 시리얼 버스 서보 | 버스서보 | 41,580원 | 30kg·cm (2.9N·m) | - | 7.1 | 서보 모드 + 연속회전 모드 (각도범위 미확인) | TTL 시리얼 버스 / 각도·전압·온도 피드백 | 미확인(포텐셔미터 추정) | 5~8.4V | 0.16s/60° | 미확인 | HPRO-0098 드라이버 9,240원 | 해외 1주일 | 상세 사양이 이미지뿐 | 요약 | [15394196](https://www.devicemart.co.kr/goods/view?no=15394196) |
| 3 | HPRO ZX20S 시리얼 버스 서보 | 버스서보 | 27,720원 | 20kg·cm (2N·m) | - | 7.1 | 서보 + 연속회전 모드 (범위 미확인) | TTL 시리얼 버스 | 미확인 | 5~8.4V | 0.16s/60° | 미확인 | HPRO-0098 9,240원 | 해외 1주일 | 상세 사양이 이미지뿐 | 요약 | [15394194](https://www.devicemart.co.kr/goods/view?no=15394194) |
| 4 | RobStride 01 (17N·m) | BLDC | 259,490원 | 173kg·cm (17N·m) | 61kg·cm (6N·m) | 6.6 | 360° 멀티턴* | CAN 1Mbps / FOC, 위치·속도·토크(MIT)* | 14bit 절대 자기 엔코더(1회전) | 24~48V(정격 36V) | 무부하 315rpm | 380g | RobStride USB-CAN 30,030원 | 해외 1주일 | 7.75:1 QDD(손으로 잘 돌아감) | 상세 | [16060125](https://www.devicemart.co.kr/goods/view?no=16060125) |
| 5 | HPRO ZX15S 시리얼 버스 서보 | 버스서보 | 24,310원 | 15kg·cm (1.5N·m) | - | 6.1 | 서보 + 연속회전 모드 (범위 미확인) | TTL 시리얼 버스 | 미확인 | 5~8.4V | 0.16s/60° | 미확인 | HPRO-0098 9,240원 | 해외 1주일 | 상세 사양이 이미지뿐 | 요약 | [15394193](https://www.devicemart.co.kr/goods/view?no=15394193) |
| 6 | Hiwonder LX-224HV | 버스서보 | 33,000원 | 20kg·cm (2N·m) | - | 5.9 | 0~240° 서보 / 360° 모터 모드 | TTL 시리얼 115200bps / 위치·온도·전압 피드백, 속도 설정 | 포텐셔미터 (0.24°) | 9~12.6V | 0.18s/60° | 62g | Hiwonder 컨트롤러 디바이스마트 미판매(일반 USB-TTL 반이중 가능*) | 해외 1주일 | 양축(이중축) 고정 | 상세 | [15399250](https://www.devicemart.co.kr/goods/view?no=15399250) |
| 7 | RobStride 02 (17N·m, 듀얼엔코더) | BLDC | 289,410원 | 173kg·cm (17N·m) | 61kg·cm (6N·m) | 5.9 | 360° 멀티턴* | CAN 1Mbps* | 듀얼 14bit 자기 엔코더 | 24~60V | - | 405g | RobStride USB-CAN 30,030원 | 해외 1주일 | 7.75:1 QDD | 상세 | [16060124](https://www.devicemart.co.kr/goods/view?no=16060124) |
| 8 | Hiwonder LX-824HV | 버스서보 | 29,700원 | 17kg·cm (1.7N·m) | - | 5.6 | 0~240° 서보 / 360° 모터 모드 | TTL 시리얼 115200bps | 포텐셔미터 (0.3°) | 9~12.6V | 0.20s/60° | 57g | 위와 같음 | 해외 1주일 |  | 상세 | [15399258](https://www.devicemart.co.kr/goods/view?no=15399258) |
| 9 | RobStride 00 (14N·m) | BLDC | 249,480원 | 143kg·cm (14N·m) | 51kg·cm (5N·m) | 5.6 | 360° 멀티턴* | CAN 1Mbps / FOC* | 듀얼 14bit 자기 엔코더 | 24~60V(정격 48V) | 정격 260rpm | 310g | RobStride USB-CAN 30,030원 | 해외 1주일 | 10:1 QDD | 상세 | [16060126](https://www.devicemart.co.kr/goods/view?no=16060126) |
| 10 | Fashionstar HA8-U25H-M | 버스서보 | 44,990원 | 25kg·cm (2.5N·m) | 9kg·cm (0.88N·m) | 5.4 | 1회전 ±180° + 멀티턴 각도 모드 | TTL 반이중 버스 / 각도·속도, 사다리꼴 가감속, 댐핑 모드 | 12bit 자기 절대 엔코더, 전원 꺼도 각도 기억 | 9~12.6V | 18rpm | 미확인 | Fashionstar UC-01 24,970원 | 해외 1주일 | 브러시리스(상세 기재). 듀얼축 RA8은 품절 | 상세 | [16060186](https://www.devicemart.co.kr/goods/view?no=16060186) |
| 11 | Cube Servo G15 | 버스서보 | 36,300원 | 15kg·cm (1.5N·m) | 12kg·cm (1.2N·m) | 4.1 | 360° 끝없는 회전 | TTL 반이중 500kbps / 속도·도달시간 설정, 위치·속도·부하 피드백 | 포텐셔미터(1088스텝) | 6.5~17.8V | 63rpm@12V | 미확인 | 전용 어댑터 미확인 | 해외 2주일 | 엔지니어링 플라스틱 | 상세 | [1289658](https://www.devicemart.co.kr/goods/view?no=1289658) |
| 12 | RobStride EduLite 05 (6N·m) | BLDC | 159,720원 | 61kg·cm (6N·m) | 18kg·cm (1.8N·m) | 3.8 | 360° 멀티턴* | CAN | 듀얼 14bit 자기 엔코더 | 15~60V(정격 48V) | - | 242g | RobStride USB-CAN 30,030원 | 해외 1주일 | 9:1, 분말야금 기어 | 상세 | [16060075](https://www.devicemart.co.kr/goods/view?no=16060075) |
| 13 | Dynamixel XL430-W250-T | 버스서보 | 41,800원 | 15kg·cm (1.5N·m) | - | 3.6 | 360° + 확장위치(멀티턴)·속도 모드 | TTL / 위치·속도·확장위치·PWM, 프로파일(속도·가속도) | 12bit 비접촉 절대 엔코더 | 6.5~12V | 61rpm | 57.2g | U2D2 49,500원 | 국내 6주일 | 플라스틱 기어 | 상세 | [13201618](https://www.devicemart.co.kr/goods/view?no=13201618) |
| 14 | Feetech FT-SCS09 | 버스서보 | 27,720원 | 10kg·cm (0.98N·m) | - | 3.5 | 서보 모드 + 휠(무한) 모드 | TTL 버스(SCS 프로토콜) / 위치·온도·부하·속도·전압 피드백 | 포텐셔미터 | 6~8.4V | 80~100rpm | 미확인 | FE-URT-1 22,220원 | 해외 1주일 | ★Feetech(ST3215 제조사) 계열. 토크 10(6V)~13(8.4V)kg·cm | 상세 | [1273335](https://www.devicemart.co.kr/goods/view?no=1273335) |
| 15 | Damiao DM4310 | BLDC | 227,590원 | 71kg·cm (7N·m) | 31kg·cm (3N·m) | 3.1 | 360° 멀티턴* | CAN 1Mbps / MIT·위치(사다리꼴 가감속)·속도 | 듀얼 14bit 자기 엔코더(출력축 절대) | 24V | 무부하 200rpm | 약 300g | Damiao USB-CAN 보드 28,160원 | 해외 1주일 | OpenArm에 쓰임. 사진은 같은 계열 DM4340P | 상세 | [16060231](https://www.devicemart.co.kr/goods/view?no=16060231) |
| 16 | CubeMars AKE40-6 KV90 | BLDC | 183,700원 | 56kg·cm (5.5N·m) | 18kg·cm (1.8N·m) | 3.0 | 360°* | 드라이버 별도* | - | 24V | 정격 260rpm | 140g | 드라이버 별도(미확인) | 국내 1주일 | 상세 사양이 이미지뿐, 요약만 확인 | 요약 | [16128574](https://www.devicemart.co.kr/goods/view?no=16128574) |
| 17 | CubeMars AKE50-8 KV110 | BLDC | 258,500원 | 76kg·cm (7.5N·m) | 25kg·cm (2.5N·m) | 2.9 | 360°* | 드라이버 별도* | - | 24V | 정격 240rpm | 190g | 드라이버 별도(미확인) | 국내 1주일 | 상세 사양이 이미지뿐, 요약만 확인 | 요약 | [16128584](https://www.devicemart.co.kr/goods/view?no=16128584) |
| 18 | Dynamixel AX-12A | 버스서보 | 52,800원 | 15kg·cm (1.5N·m) | - | 2.8 | 관절 300° / 바퀴 무한 | TTL | 포텐셔미터 10bit | 9~12V | 59rpm | 54.6g | U2D2 49,500원 | 국내 4~5일 |  | 상세 | [28323](https://www.devicemart.co.kr/goods/view?no=28323) |
| 19 | RobStride 05 (5.5N·m) | BLDC | 219,560원 | 56kg·cm (5.5N·m) | 16kg·cm (1.6N·m) | 2.5 | 360° 멀티턴* | CAN 1Mbps | 듀얼 14bit 자기 엔코더 | 15~60V | 정격 100rpm | 191g | RobStride USB-CAN 30,030원 | 해외 1주일 | 7.75:1 | 상세 | [16060115](https://www.devicemart.co.kr/goods/view?no=16060115) |
| 20 | CubeMars AK40-10 V3.0 KV170 | BLDC | 217,800원 | 42kg·cm (4.1N·m) | 13kg·cm (1.3N·m) | 1.9 | 360° 멀티턴(서보 모드)* | UART·CAN / 서보·MIT | 듀얼 엔코더 | 24V | 무부하 435rpm | 190g | R-Link V3.0 37,400원 | 해외 1주일 | ★AK 계열 | 상세 | [16070096](https://www.devicemart.co.kr/goods/view?no=16070096) |
| 21 | Fashionstar HX8-U50H-M | 버스서보 | 279,510원 | 50kg·cm (4.9N·m) | 23kg·cm (2.3N·m) | 1.8 | 1회전 + 멀티턴 각도 모드 | TTL 반이중 버스 / 사다리꼴 가감속, 댐핑 | 12bit 자기 절대 엔코더(0.088°) | 9~12.6V | 52rpm | 미확인 | UC-01 24,970원 | 해외 1주일 | D축형 HX8-U51H 289,410원 | 상세 | [16060182](https://www.devicemart.co.kr/goods/view?no=16060182) |
| 22 | HerkuleX DRS-0401 | 버스서보 | 297,000원 | 52kg·cm (5.1N·m) | - | 1.7 | 320° / 무한회전* | TTL* | - | - | - | 123g | 매니저키트 38,500원 | 국내 1~2일 | 상세 사양이 이미지뿐 — 토크는 추정 | 추정 | [1064117](https://www.devicemart.co.kr/goods/view?no=1064117) |
| 23 | HerkuleX DRS-0101 | 버스서보 | 69,850원 | 12kg·cm (1.2N·m) | - | 1.7 | 320° / 무한회전 | TTL 전이중 / 사다리꼴 속도 프로파일 | 포텐셔미터* | 7~12V | - | 미확인 | 매니저키트 38,500원 | 국내 3~4일 |  | 요약 | [31657](https://www.devicemart.co.kr/goods/view?no=31657) |
| 24 | Feetech HL-3915-C001 | 버스서보 | 84,480원 | 14kg·cm (1.4N·m) | 4kg·cm (0.44N·m) | 1.6 | 360° 절대 + 멀티턴 | 버스(Feetech) / 부하·위치·속도·전압·전류·온도 피드백 | 12bit 자기 엔코더(0.088°) | 4~14V(12V) | 100rpm | 35.8g | FE-URT-1 22,220원 | 해외 1주일 | ★Feetech 계열, 1:320 | 상세 | [16135642](https://www.devicemart.co.kr/goods/view?no=16135642) |
| 25 | CubeMars AK45-10 V3.0 KV75 | BLDC | 249,700원 | 42kg·cm (4.1N·m) | 25kg·cm (2.5N·m) | 1.6 | 360° 멀티턴(서보 모드)* | UART·CAN / 서보·MIT | 듀얼 엔코더 | 24V | 무부하 180rpm | 262g | R-Link V3.0 37,400원 | 해외 1주일 | ★AK 계열. 최대토크 7 / 4.1N·m 표기가 엇갈림(낮은 값 사용) | 상세 | [16070136](https://www.devicemart.co.kr/goods/view?no=16070136) |
| 26 | HerkuleX DRS-0201 | 버스서보 | 154,000원 | 24kg·cm (2.4N·m) | - | 1.5 | 320° / 무한회전 | TTL 전이중 0.67Mbps / PID·사다리꼴 속도 프로파일 | 포텐셔미터* | 7~12V | 0.147s/60° | 60g | 매니저키트 38,500원 | 국내 1~2일 | 코어리스, 전 메탈기어 | 상세 | [31658](https://www.devicemart.co.kr/goods/view?no=31658) |
| 27 | Fashionstar HP6-U15H-M | 버스서보 | 104,830원 | 15kg·cm (1.5N·m) | 6kg·cm (0.59N·m) | 1.4 | ±180° / 멀티턴 ±368,640° | TTL 반이중 버스 / 사다리꼴 가감속 | 12bit 자기 절대 엔코더 | 9~12.6V | 80rpm | 미확인 | UC-01 24,970원 | 해외 1주일 |  | 상세 | [16060184](https://www.devicemart.co.kr/goods/view?no=16060184) |
| 28 | Dynamixel XC430-W240-T | 버스서보 | 145,200원 | 19kg·cm (1.9N·m) | - | 1.3 | 360° + 확장위치 | TTL / 프로파일 | 12bit 절대 | 10~14.8V | 70rpm | 65g | U2D2 49,500원 | 품절 |  | 상세 | [13201617](https://www.devicemart.co.kr/goods/view?no=13201617) |
| 29 | Dynamixel XM430-W210-T | 버스서보 | 278,300원 | 31kg·cm (3N·m) | - | 1.1 | 360° + 확장위치·전류기반위치 | TTL / 6가지 모드, 프로파일 | 12bit 절대 | 10~14.8V | 77rpm | 82g | U2D2 49,500원 | 국내 6주일 | W350(4.1N·m)은 품절 | 상세 | [13201621](https://www.devicemart.co.kr/goods/view?no=13201621) |
| 30 | Dynamixel 2XL430-W250-T (2축) | 버스서보 | 145,200원 | 14kg·cm (1.4N·m) | - | 1.0 | 360° + 확장위치 (2축) | TTL / 프로파일 | 12bit 절대 | 6.5~12V | 57rpm | - | U2D2 49,500원 | 국내 6주일 | 한 몸에 2축 → 축당 72,600원 | 상세 | [13201614](https://www.devicemart.co.kr/goods/view?no=13201614) |
| 31 | Dynamixel 2XC430-W250-T (2축) | 버스서보 | 266,200원 | 18kg·cm (1.8N·m) | - | 0.7 | 360° + 확장위치 (2축) | TTL / 프로파일 | 12bit 절대 | 6.5~14.8V | 64rpm | - | U2D2 49,500원 | 국내 3~4일 | 축당 133,100원 | 상세 | [13201612](https://www.devicemart.co.kr/goods/view?no=13201612) |

## 컨트롤러(USB 변환기) 가격

| 이름 | 가격 | 용도 | 링크 |
|---|---|---|---|
| Feetech FE-URT-1 (USB→TTL/485) | 22,220원 | Feetech SCS/SMS/STS·HL 계열 — ST3215용으로 이미 있으면 재사용 | [16135639](https://www.devicemart.co.kr/goods/view?no=16135639) |
| DFRobot 시리얼 버스 서보 드라이버 DRI0057 | 8,910원 | ST·SC 계열 최대 253개, 9~12.6V | [16057610](https://www.devicemart.co.kr/goods/view?no=16057610) |
| ROBOTIS U2D2 | 49,500원 | 다이나믹셀 TTL/RS-485 | [11484](https://www.devicemart.co.kr/goods/view?no=11484) |
| Fashionstar UC-01 (USB→TTL) | 24,970원 | Fashionstar 버스 서보 | [16060169](https://www.devicemart.co.kr/goods/view?no=16060169) |
| HPRO-0098 ZX 버스 서보 드라이버 | 9,240원 | ZX 시리즈 전용, USB→TTL | [15394508](https://www.devicemart.co.kr/goods/view?no=15394508) |
| HerkuleX 매니저키트 DRI-0001 | 38,500원 | 허큘렉스 설정용 | [31659](https://www.devicemart.co.kr/goods/view?no=31659) |
| CubeMars R-Link V3.0 | 37,400원 | AK V3 시리즈 설정·제어(USB→시리얼) | [15658823](https://www.devicemart.co.kr/goods/view?no=15658823) |
| RobStride USB-to-CAN | 30,030원 | RobStride CAN, 공식 GUI 지원 | [16060188](https://www.devicemart.co.kr/goods/view?no=16060188) |
| CAN-USB 디버깅 모듈 SMODULE-030 | 25,300원 | RobStride 호환 | [16042506](https://www.devicemart.co.kr/goods/view?no=16042506) |
| Damiao DM43용 USB-CAN 보드 | 28,160원 | DM4310/4340 | [16019740](https://www.devicemart.co.kr/goods/view?no=16019740) |

## 뺀 것

- PWM 서보(속도·피드백 제어 불가): DFRobot SER0067 35kg 360° 자기엔코더(45,870원, PWM), SER0061/62, Hitec 등.
- 너무 약함: DFRobot SER0059 버스 서보(0.76kg·cm), EMAX ES9256HV(3.5kg·cm), Feetech HL-3615(2.5kg·cm), Dynamixel AX-12W, XL330.
- 30만 원 초과: MyActuator RMD-X 전 모델(50.6만~), Damiao DM4340P(349,360원), Hightorque HTDW(33.7만~, 품절), RobStride 00/01 디바이스마트 직수입판(325,600원 — 같은 모델 Seeed판이 더 쌈), CubeMars AKE60 이상, HerkuleX DRS-0402/0601/0602.
- 단종: AK45-36 KV80 + 드라이버(구형, 같은 297,000원) → V3.0 추천.
- 드라이버 없는 맨 BLDC(G/GL/RI/RO 시리즈)는 별도 FOC 드라이버·엔코더가 필요해 제외.

## 확인 못 한 것

- HPRO ZX15S/20S/30S: 상세가 이미지 한 장뿐 — 각도 범위, 엔코더 종류, 무게, 프로토콜 미확인.
- HerkuleX DRS-0401: 사양 이미지뿐, 토크 52kg·cm는 추정.
- CubeMars AKE40-6/50-8: "드라이버 별도"인데 맞는 드라이버 보드와 가격 미확인.
- AK45-10 V3: 상세 안에서 최대토크 7N·m / 4.1N·m가 엇갈림.
- AK V3·RobStride·Damiao의 "멀티턴 위치 모드" 범위·가속도 설정 방식은 상세에 없어 제조사 매뉴얼 기준 추정(AK V3 서보 모드 위치-속도 루프, Damiao는 사다리꼴 가감속 명시).
- Hiwonder LX용 전용 디버그 보드, G15용 어댑터는 디바이스마트에서 못 찾음.
- 재고 수량: 디바이스마트는 "평균 준비기간"과 품절 여부만 보여 줘서 개수는 모름.
- Fashionstar HA8 크기(40×40×20mm)는 다른 모델 표를 복사한 듯해 의심.
- 사진: Seeed 이미지 서버가 자동 다운로드를 막아 Fashionstar·Feetech HL·일부 컨트롤러 사진은 없음. RobStride 사진은 같은 모델의 디바이스마트 직수입 상품 사진, DM4310 사진은 같은 계열 DM4340P 사진을 씀.

## 원자료

- `raw/devicemart_search_merged.tsv` — 전체 검색 결과 합본(중복 제거). `raw/kw*.tsv` — 키워드별 원본. `raw/details.json` — 후보 상세 페이지에서 뽑은 텍스트.
