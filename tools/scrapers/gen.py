"""어깨 모터 후보 표(md) + 사진 HTML 생성. python3 -I gen.py OUTDIR"""
import os, sys, html

OUT = sys.argv[1]
IMG = {f.split('.')[0]: f for f in os.listdir(os.path.join(OUT, 'img'))}
NM2KG = 10.197
U = 'https://www.devicemart.co.kr/goods/view?no='

# (id, 이름, 분류, 가격, 최대토크Nm, 정격토크Nm|None, 회전범위, 제어, 엔코더, 전압, 속도, 무게, 컨트롤러, 재고, 비고, 확인)
M = [
 ('16070140','CubeMars AK45-36 V3.0 KV80','BLDC',297000,24,8,'360° 멀티턴(서보 모드)*','UART·CAN / 위치·속도·위치-속도(가감속)·MIT','듀얼 엔코더, 전원 꺼도 출력축 1회전 절대위치 유지','24V','무부하 52rpm','349g','R-Link V3.0 37,400원(이미 있으면 불필요)','해외 1주일','★기존 AK와 같은 CubeMars V3 계열. 36:1 유성감속','상세'),
 ('16060125','RobStride 01 (17N·m)','BLDC',259490,17,6,'360° 멀티턴*','CAN 1Mbps / FOC, 위치·속도·토크(MIT)*','14bit 절대 자기 엔코더(1회전)','24~48V(정격 36V)','무부하 315rpm','380g','RobStride USB-CAN 30,030원','해외 1주일','7.75:1 QDD(손으로 잘 돌아감)','상세'),
 ('16060126','RobStride 00 (14N·m)','BLDC',249480,14,5,'360° 멀티턴*','CAN 1Mbps / FOC*','듀얼 14bit 자기 엔코더','24~60V(정격 48V)','정격 260rpm','310g','RobStride USB-CAN 30,030원','해외 1주일','10:1 QDD','상세'),
 ('16060124','RobStride 02 (17N·m, 듀얼엔코더)','BLDC',289410,17,6,'360° 멀티턴*','CAN 1Mbps*','듀얼 14bit 자기 엔코더','24~60V','-','405g','RobStride USB-CAN 30,030원','해외 1주일','7.75:1 QDD','상세'),
 ('16060231','Damiao DM4310','BLDC',227590,7,3,'360° 멀티턴*','CAN 1Mbps / MIT·위치(사다리꼴 가감속)·속도','듀얼 14bit 자기 엔코더(출력축 절대)','24V','무부하 200rpm','약 300g','Damiao USB-CAN 보드 28,160원','해외 1주일','OpenArm에 쓰임. 사진은 같은 계열 DM4340P','상세'),
 ('16060075','RobStride EduLite 05 (6N·m)','BLDC',159720,6,1.8,'360° 멀티턴*','CAN','듀얼 14bit 자기 엔코더','15~60V(정격 48V)','-','242g','RobStride USB-CAN 30,030원','해외 1주일','9:1, 분말야금 기어','상세'),
 ('16060115','RobStride 05 (5.5N·m)','BLDC',219560,5.5,1.6,'360° 멀티턴*','CAN 1Mbps','듀얼 14bit 자기 엔코더','15~60V','정격 100rpm','191g','RobStride USB-CAN 30,030원','해외 1주일','7.75:1','상세'),
 ('16128574','CubeMars AKE40-6 KV90','BLDC',183700,5.5,1.8,'360°*','드라이버 별도*','-','24V','정격 260rpm','140g','드라이버 별도(미확인)','국내 1주일','상세 사양이 이미지뿐, 요약만 확인','요약'),
 ('16128584','CubeMars AKE50-8 KV110','BLDC',258500,7.5,2.5,'360°*','드라이버 별도*','-','24V','정격 240rpm','190g','드라이버 별도(미확인)','국내 1주일','상세 사양이 이미지뿐, 요약만 확인','요약'),
 ('16070136','CubeMars AK45-10 V3.0 KV75','BLDC',249700,4.1,2.5,'360° 멀티턴(서보 모드)*','UART·CAN / 서보·MIT','듀얼 엔코더','24V','무부하 180rpm','262g','R-Link V3.0 37,400원','해외 1주일','★AK 계열. 최대토크 7 / 4.1N·m 표기가 엇갈림(낮은 값 사용)','상세'),
 ('16070096','CubeMars AK40-10 V3.0 KV170','BLDC',217800,4.1,1.3,'360° 멀티턴(서보 모드)*','UART·CAN / 서보·MIT','듀얼 엔코더','24V','무부하 435rpm','190g','R-Link V3.0 37,400원','해외 1주일','★AK 계열','상세'),
 ('15394196','HPRO ZX30S 시리얼 버스 서보','버스서보',41580,30/NM2KG,None,'서보 모드 + 연속회전 모드 (각도범위 미확인)','TTL 시리얼 버스 / 각도·전압·온도 피드백','미확인(포텐셔미터 추정)','5~8.4V','0.16s/60°','미확인','HPRO-0098 드라이버 9,240원','해외 1주일','상세 사양이 이미지뿐','요약'),
 ('15394194','HPRO ZX20S 시리얼 버스 서보','버스서보',27720,20/NM2KG,None,'서보 + 연속회전 모드 (범위 미확인)','TTL 시리얼 버스','미확인','5~8.4V','0.16s/60°','미확인','HPRO-0098 9,240원','해외 1주일','상세 사양이 이미지뿐','요약'),
 ('15394193','HPRO ZX15S 시리얼 버스 서보','버스서보',24310,15/NM2KG,None,'서보 + 연속회전 모드 (범위 미확인)','TTL 시리얼 버스','미확인','5~8.4V','0.16s/60°','미확인','HPRO-0098 9,240원','해외 1주일','상세 사양이 이미지뿐','요약'),
 ('15399250','Hiwonder LX-224HV','버스서보',33000,20/NM2KG,None,'0~240° 서보 / 360° 모터 모드','TTL 시리얼 115200bps / 위치·온도·전압 피드백, 속도 설정','포텐셔미터 (0.24°)','9~12.6V','0.18s/60°','62g','Hiwonder 컨트롤러 디바이스마트 미판매(일반 USB-TTL 반이중 가능*)','해외 1주일','양축(이중축) 고정','상세'),
 ('15399258','Hiwonder LX-824HV','버스서보',29700,17/NM2KG,None,'0~240° 서보 / 360° 모터 모드','TTL 시리얼 115200bps','포텐셔미터 (0.3°)','9~12.6V','0.20s/60°','57g','위와 같음','해외 1주일','','상세'),
 ('16060186','Fashionstar HA8-U25H-M','버스서보',44990,2.45,0.88,'1회전 ±180° + 멀티턴 각도 모드','TTL 반이중 버스 / 각도·속도, 사다리꼴 가감속, 댐핑 모드','12bit 자기 절대 엔코더, 전원 꺼도 각도 기억','9~12.6V','18rpm','미확인','Fashionstar UC-01 24,970원','해외 1주일','브러시리스(상세 기재). 듀얼축 RA8은 품절','상세'),
 ('16060184','Fashionstar HP6-U15H-M','버스서보',104830,1.47,0.59,'±180° / 멀티턴 ±368,640°','TTL 반이중 버스 / 사다리꼴 가감속','12bit 자기 절대 엔코더','9~12.6V','80rpm','미확인','UC-01 24,970원','해외 1주일','','상세'),
 ('16060182','Fashionstar HX8-U50H-M','버스서보',279510,4.9,2.26,'1회전 + 멀티턴 각도 모드','TTL 반이중 버스 / 사다리꼴 가감속, 댐핑','12bit 자기 절대 엔코더(0.088°)','9~12.6V','52rpm','미확인','UC-01 24,970원','해외 1주일','D축형 HX8-U51H 289,410원','상세'),
 ('1289658','Cube Servo G15','버스서보',36300,15/NM2KG,12/NM2KG,'360° 끝없는 회전','TTL 반이중 500kbps / 속도·도달시간 설정, 위치·속도·부하 피드백','포텐셔미터(1088스텝)','6.5~17.8V','63rpm@12V','미확인','전용 어댑터 미확인','해외 2주일','엔지니어링 플라스틱','상세'),
 ('1273335','Feetech FT-SCS09','버스서보',27720,10/NM2KG,None,'서보 모드 + 휠(무한) 모드','TTL 버스(SCS 프로토콜) / 위치·온도·부하·속도·전압 피드백','포텐셔미터','6~8.4V','80~100rpm','미확인','FE-URT-1 22,220원','해외 1주일','★Feetech(ST3215 제조사) 계열. 토크 10(6V)~13(8.4V)kg·cm','상세'),
 ('16135642','Feetech HL-3915-C001','버스서보',84480,14.2/NM2KG,4.5/NM2KG,'360° 절대 + 멀티턴','버스(Feetech) / 부하·위치·속도·전압·전류·온도 피드백','12bit 자기 엔코더(0.088°)','4~14V(12V)','100rpm','35.8g','FE-URT-1 22,220원','해외 1주일','★Feetech 계열, 1:320','상세'),
 ('13201618','Dynamixel XL430-W250-T','버스서보',41800,1.5,None,'360° + 확장위치(멀티턴)·속도 모드','TTL / 위치·속도·확장위치·PWM, 프로파일(속도·가속도)','12bit 비접촉 절대 엔코더','6.5~12V','61rpm','57.2g','U2D2 49,500원','국내 6주일','플라스틱 기어','상세'),
 ('28323','Dynamixel AX-12A','버스서보',52800,15/NM2KG,None,'관절 300° / 바퀴 무한','TTL','포텐셔미터 10bit','9~12V','59rpm','54.6g','U2D2 49,500원','국내 4~5일','','상세'),
 ('31657','HerkuleX DRS-0101','버스서보',69850,12/NM2KG,None,'320° / 무한회전','TTL 전이중 / 사다리꼴 속도 프로파일','포텐셔미터*','7~12V','-','미확인','매니저키트 38,500원','국내 3~4일','','요약'),
 ('31658','HerkuleX DRS-0201','버스서보',154000,24/NM2KG,None,'320° / 무한회전','TTL 전이중 0.67Mbps / PID·사다리꼴 속도 프로파일','포텐셔미터*','7~12V','0.147s/60°','60g','매니저키트 38,500원','국내 1~2일','코어리스, 전 메탈기어','상세'),
 ('1064117','HerkuleX DRS-0401','버스서보',297000,52/NM2KG,None,'320° / 무한회전*','TTL*','-','-','-','123g','매니저키트 38,500원','국내 1~2일','상세 사양이 이미지뿐 — 토크는 추정','추정'),
 ('13201617','Dynamixel XC430-W240-T','버스서보',145200,1.9,None,'360° + 확장위치','TTL / 프로파일','12bit 절대','10~14.8V','70rpm','65g','U2D2 49,500원','품절','','상세'),
 ('13201614','Dynamixel 2XL430-W250-T (2축)','버스서보',145200,1.4,None,'360° + 확장위치 (2축)','TTL / 프로파일','12bit 절대','6.5~12V','57rpm','-','U2D2 49,500원','국내 6주일','한 몸에 2축 → 축당 72,600원','상세'),
 ('13201612','Dynamixel 2XC430-W250-T (2축)','버스서보',266200,1.8,None,'360° + 확장위치 (2축)','TTL / 프로파일','12bit 절대','6.5~14.8V','64rpm','-','U2D2 49,500원','국내 3~4일','축당 133,100원','상세'),
 ('13201621','Dynamixel XM430-W210-T','버스서보',278300,3.0,None,'360° + 확장위치·전류기반위치','TTL / 6가지 모드, 프로파일','12bit 절대','10~14.8V','77rpm','82g','U2D2 49,500원','국내 6주일','W350(4.1N·m)은 품절','상세'),
]

CTRL = [
 ('16135639','Feetech FE-URT-1 (USB→TTL/485)',22220,'Feetech SCS/SMS/STS·HL 계열 — ST3215용으로 이미 있으면 재사용'),
 ('16057610','DFRobot 시리얼 버스 서보 드라이버 DRI0057',8910,'ST·SC 계열 최대 253개, 9~12.6V'),
 ('11484','ROBOTIS U2D2',49500,'다이나믹셀 TTL/RS-485'),
 ('16060169','Fashionstar UC-01 (USB→TTL)',24970,'Fashionstar 버스 서보'),
 ('15394508','HPRO-0098 ZX 버스 서보 드라이버',9240,'ZX 시리즈 전용, USB→TTL'),
 ('31659','HerkuleX 매니저키트 DRI-0001',38500,'허큘렉스 설정용'),
 ('15658823','CubeMars R-Link V3.0',37400,'AK V3 시리즈 설정·제어(USB→시리얼)'),
 ('16060188','RobStride USB-to-CAN',30030,'RobStride CAN, 공식 GUI 지원'),
 ('16042506','CAN-USB 디버깅 모듈 SMODULE-030',25300,'RobStride 호환'),
 ('16019740','Damiao DM43용 USB-CAN 보드',28160,'DM4310/4340'),
]

def kg(nm): return nm * NM2KG
for m in M: pass
rows = sorted(M, key=lambda m: -(m[4] / m[3]))  # 가격 대비 최대토크

def per(m): return m[4] / m[3] * 1e5  # N·m / 10만원
def won(x): return f'{x:,}원'
def tq(m):
    s = f'{kg(m[4]):.0f}kg·cm ({m[4]:.2g}N·m)'
    return s
def rt(m):
    return '-' if m[5] is None else f'{kg(m[5]):.0f}kg·cm ({m[5]:.2g}N·m)'

# ---------- Markdown ----------
md = []
md.append('# 휴머노이드 어깨 관절 모터 후보 (디바이스마트, 30만 원 이하)\n')
md.append('조사일 2026-11-16. 가격은 디바이스마트 VAT 포함가. 사이트 검색(약 70개 키워드)과 "로봇용 서보(시리얼/모듈형)"·"고성능 로봇 액추에이터" 분류 전체를 긁고, 후보마다 상세 페이지를 열어 확인함.\n')
md.append('`*` = 상세 페이지에 없고 모델/제조사 일반 지식으로 적은 추정. "확인" 열: 상세 = 상세 페이지 표/본문에서 확인, 요약 = 상품 요약줄만(상세는 이미지), 추정 = 사양 안 보임.\n')
md.append('## 결론\n')
md.append('- **1순위: CubeMars AK45-36 V3.0 KV80 — 297,000원.** 최대 24N·m / 정격 8N·m(≈82kg·cm 연속). 실물 크기 팔(0.5m·1.5kg 가정, 필요 약 5N·m 연속)을 정격 안에서 버티는 유일한 30만 원 이하 후보. 이미 쓰는 AK와 같은 CubeMars V3 프로토콜이라 기존 드라이버 코드 재사용. 듀얼 엔코더로 전원을 껐다 켜도 출력축 절대위치가 유지된다고 상세에 적혀 있어, 지금 AK에서 겪는 "전원 재투입 후 원점 잃음" 문제도 줄어들 가능성. 36:1 감속이라 팔을 들고 있을 때 전류·발열이 적음. 단점: 예산 꽉 참, 24V 전원 필요, 349g.')
md.append('- **2순위: RobStride 01 — 259,490원 (+USB-CAN 30,030원 = 289,520원).** 최대 17N·m / 정격 6N·m. 7.75:1 저감속 QDD라 손으로 밀면 잘 밀림(사람 접촉·실리콘 피부에 안전). 단점: CAN 전용·새 프로토콜, 36V 전원, 감속비가 낮아 팔을 오래 들고 있으면 AK45-36보다 발열이 큼.')
md.append('- **싼 대안(작은 팔·어깨 회전축·스프링 보조):** HPRO ZX30S 41,580원(30kg·cm, 가격 대비 토크 최고 수준이지만 사양 이미지뿐·포텐셔미터 추정) / Fashionstar HA8-U25H-M 44,990원(25kg·cm, 자기 절대엔코더+멀티턴+사다리꼴 가감속 — "부드러운 각도·속도 제어" 조건은 가장 잘 맞음, 연속 토크는 9kg·cm로 약함).')
md.append('- Feetech ST3215/STS/SM 계열은 디바이스마트에 **없음**(Feetech은 FT-SCS09, HL-3915/3615만 있음 — 어깨엔 약함).\n')
md.append('## 어깨 토크 가정·계산\n')
md.append('| 가정 | 팔 길이 | 팔 무게(피부 포함) | 손 끝 짐 | 수평으로 들 때 정지 토크 | 여유 ×1.5~2 |')
md.append('|---|---|---|---|---|---|')
md.append('| A 실물 크기 | 0.5m (무게중심 0.25m) | 1.5kg | 0.3kg | 1.5×9.81×0.25 + 0.3×9.81×0.5 = **5.1N·m (52kg·cm)** | 7.7~10N·m (80~105kg·cm) |')
md.append('| B 작은 팔 | 0.35m (0.175m) | 0.8kg | 0 | 0.8×9.81×0.175 = **1.4N·m (14kg·cm)** | 2.1~2.7N·m (21~28kg·cm) |\n')
md.append('- 서보의 "스톨 토크"는 멈춘 상태 최대값이라 계속 들고 있을 수 있는 힘은 보통 그 1/3 정도. 그래서 A 조건은 정격(연속) 토크 5N·m 이상인 AK45-36(8), RobStride 01/02(6), RobStride 00(5, 빠듯)만 맞음.')
md.append('- 버스 서보(최대 50kg·cm)는 B 조건이나, A 조건에서도 어깨 **회전(yaw)** 처럼 중력을 덜 받는 축, 또는 스프링·고무줄로 팔 무게를 상쇄할 때만 현실적.\n')
md.append('## 가격 대비 토크 순 비교표 (최대/스톨 토크 기준)\n')
md.append('| # | 모델 | 종류 | 가격 | 최대(스톨) 토크 | 정격(연속) 토크 | N·m/10만원 | 회전 범위 | 제어 방식 | 엔코더 | 전압 | 속도 | 무게 | 필요한 컨트롤러 | 재고/준비 | 비고 | 확인 | 링크 |')
md.append('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|')
for i, m in enumerate(rows, 1):
    md.append(f'| {i} | {m[1]} | {m[2]} | {won(m[3])} | {tq(m)} | {rt(m)} | {per(m):.1f} | {m[6]} | {m[7]} | {m[8]} | {m[9]} | {m[10]} | {m[11]} | {m[12]} | {m[13]} | {m[14]} | {m[15]} | [{m[0]}]({U}{m[0]}) |')
md.append('\n## 컨트롤러(USB 변환기) 가격\n')
md.append('| 이름 | 가격 | 용도 | 링크 |\n|---|---|---|---|')
for c in CTRL:
    md.append(f'| {c[1]} | {won(c[2])} | {c[3]} | [{c[0]}]({U}{c[0]}) |')
md.append('\n## 뺀 것\n')
md.append('- PWM 서보(속도·피드백 제어 불가): DFRobot SER0067 35kg 360° 자기엔코더(45,870원, PWM), SER0061/62, Hitec 등.')
md.append('- 너무 약함: DFRobot SER0059 버스 서보(0.76kg·cm), EMAX ES9256HV(3.5kg·cm), Feetech HL-3615(2.5kg·cm), Dynamixel AX-12W, XL330.')
md.append('- 30만 원 초과: MyActuator RMD-X 전 모델(50.6만~), Damiao DM4340P(349,360원), Hightorque HTDW(33.7만~, 품절), RobStride 00/01 디바이스마트 직수입판(325,600원 — 같은 모델 Seeed판이 더 쌈), CubeMars AKE60 이상, HerkuleX DRS-0402/0601/0602.')
md.append('- 단종: AK45-36 KV80 + 드라이버(구형, 같은 297,000원) → V3.0 추천.')
md.append('- 드라이버 없는 맨 BLDC(G/GL/RI/RO 시리즈)는 별도 FOC 드라이버·엔코더가 필요해 제외.\n')
md.append('## 확인 못 한 것\n')
md.append('- HPRO ZX15S/20S/30S: 상세가 이미지 한 장뿐 — 각도 범위, 엔코더 종류, 무게, 프로토콜 미확인.')
md.append('- HerkuleX DRS-0401: 사양 이미지뿐, 토크 52kg·cm는 추정.')
md.append('- CubeMars AKE40-6/50-8: "드라이버 별도"인데 맞는 드라이버 보드와 가격 미확인.')
md.append('- AK45-10 V3: 상세 안에서 최대토크 7N·m / 4.1N·m가 엇갈림.')
md.append('- AK V3·RobStride·Damiao의 "멀티턴 위치 모드" 범위·가속도 설정 방식은 상세에 없어 제조사 매뉴얼 기준 추정(AK V3 서보 모드 위치-속도 루프, Damiao는 사다리꼴 가감속 명시).')
md.append('- Hiwonder LX용 전용 디버그 보드, G15용 어댑터는 디바이스마트에서 못 찾음.')
md.append('- 재고 수량: 디바이스마트는 "평균 준비기간"과 품절 여부만 보여 줘서 개수는 모름.')
md.append('- Fashionstar HA8 크기(40×40×20mm)는 다른 모델 표를 복사한 듯해 의심.')
md.append('- 사진: Seeed 이미지 서버가 자동 다운로드를 막아 Fashionstar·Feetech HL·일부 컨트롤러 사진은 없음. RobStride 사진은 같은 모델의 디바이스마트 직수입 상품 사진, DM4310 사진은 같은 계열 DM4340P 사진을 씀.')
md.append('\n## 원자료\n')
md.append('- `raw/devicemart_search_merged.tsv` — 전체 검색 결과 합본(중복 제거). `raw/kw*.tsv` — 키워드별 원본. `raw/details.json` — 후보 상세 페이지에서 뽑은 텍스트.')
open(os.path.join(OUT, 'shoulder_candidates.md'), 'w', encoding='utf-8').write('\n'.join(md) + '\n')

# ---------- HTML ----------
e = html.escape
def img(n, cls='ph'):
    f = IMG.get(n)
    if f:
        return f'<img class="{cls}" src="img/{f}" alt="" loading="lazy">'
    return f'<div class="{cls} noimg">사진 없음<br><small>판매처 이미지 서버가 자동 받기를 막음</small></div>'

top = {m[0]: m for m in M}
def card(m, big=False):
    star = '<span class="tag same">기존 모터와 같은 계열</span>' if '★' in m[14] else ''
    soldout = '<span class="tag warn">품절</span>' if m[13] == '품절' else ''
    guess = '' if m[15] == '상세' else f'<span class="tag guess">사양 {"요약만" if m[15]=="요약" else "추정"}</span>'
    rng = '360° / 멀티턴' if ('멀티턴' in m[6] or '무한' in m[6] or '360' in m[6]) else m[6]
    return f'''<article class="card{' big' if big else ''}">
  <a href="{U}{m[0]}" target="_blank" rel="noopener">{img(m[0])}</a>
  <div class="cbody">
    <h3>{e(m[1])}</h3>
    <div class="tags"><span class="tag kind">{e(m[2])}</span>{star}{soldout}{guess}</div>
    <p class="price">{won(m[3])}</p>
    <dl>
      <dt>힘(최대)</dt><dd><b>{kg(m[4]):.0f} kg·cm</b> <small>({m[4]:.2g} N·m)</small></dd>
      <dt>힘(계속)</dt><dd>{e(rt(m))}</dd>
      <dt>회전</dt><dd>{e(m[6])}</dd>
      <dt>제어</dt><dd>{e(m[7])}</dd>
      <dt>컨트롤러</dt><dd>{e(m[12])}</dd>
      <dt>재고</dt><dd>{e(m[13])}</dd>
    </dl>
    {f'<p class="note">{e(m[14].replace("★",""))}</p>' if m[14] else ''}
    <a class="link" href="{U}{m[0]}" target="_blank" rel="noopener">디바이스마트에서 보기 →</a>
  </div>
</article>'''

CARD_IDS = ['16070140','16060125','16060126','16060124','16060231','16060075','15394196','16060186','15399250','15394194','16060182','16135642','1273335','13201618','13201621','1289658','31658','16070136']
cards = '\n'.join(card(top[i]) for i in CARD_IDS)

trs = []
for i, m in enumerate(rows, 1):
    cls = ' class="hl"' if m[0] in ('16070140', '16060125') else ''
    trs.append(f'<tr{cls}><td>{i}</td><td><a href="{U}{m[0]}" target="_blank" rel="noopener">{e(m[1])}</a>{" ★" if "★" in m[14] else ""}</td><td>{e(m[2])}</td><td class="num">{m[3]:,}</td><td class="num">{kg(m[4]):.0f}</td><td class="num">{"-" if m[5] is None else f"{kg(m[5]):.0f}"}</td><td class="num"><b>{per(m):.1f}</b></td><td>{e(m[6])}</td><td>{e(m[7])}</td><td>{e(m[12])}</td><td>{e(m[13])}</td><td>{e(m[15])}</td></tr>')
ctr = '\n'.join(f'<tr><td><a href="{U}{c[0]}" target="_blank" rel="noopener">{e(c[1])}</a></td><td class="num">{c[2]:,}</td><td>{e(c[3])}</td></tr>' for c in CTRL)

a, r = top['16070140'], top['16060125']
H = f'''<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>어깨 모터 후보</title>
<style>
:root{{--bg:#f4f6fa;--card:#fff;--ink:#1d2433;--sub:#5b6577;--line:#dde2ea;--accent:#1f5fbf;--accent-bg:#e8f0fc;--good:#167a4a;--good-bg:#e3f4ea;--warn:#a33a1f;--warn-bg:#fbe8e2;--guess:#7a5a00;--guess-bg:#fbf1d6;--imgbg:#fff;--hl:#fff7d6}}
@media (prefers-color-scheme:dark){{:root:not([data-theme="light"]){{--bg:#12161d;--card:#1b212b;--ink:#e6eaf1;--sub:#a3adbd;--line:#2c3542;--accent:#7fb0ff;--accent-bg:#1d2b44;--good:#6fd39c;--good-bg:#183326;--warn:#ff9c84;--warn-bg:#3a201a;--guess:#f0cf72;--guess-bg:#3a3119;--imgbg:#f2f2f2;--hl:#2e2a17}}}}
:root[data-theme="dark"]{{--bg:#12161d;--card:#1b212b;--ink:#e6eaf1;--sub:#a3adbd;--line:#2c3542;--accent:#7fb0ff;--accent-bg:#1d2b44;--good:#6fd39c;--good-bg:#183326;--warn:#ff9c84;--warn-bg:#3a201a;--guess:#f0cf72;--guess-bg:#3a3119;--imgbg:#f2f2f2;--hl:#2e2a17}}
*{{box-sizing:border-box}}
body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.6 -apple-system,"Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif}}
header{{background:var(--accent);color:#fff;padding:18px 16px}}
:root[data-theme="dark"] header,:root:not([data-theme="light"]) header{{}}
header h1{{margin:0;font-size:1.35rem}} header p{{margin:4px 0 0;opacity:.9;font-size:.92rem}}
main{{max-width:1100px;margin:0 auto;padding:16px}}
h2{{font-size:1.2rem;margin:28px 0 12px;border-left:5px solid var(--accent);padding-left:10px}}
.box{{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:16px}}
.win{{display:grid;grid-template-columns:1fr 1fr;gap:16px}}
.pick{{background:var(--card);border:2px solid var(--accent);border-radius:12px;overflow:hidden;display:flex;flex-direction:column}}
.pick .rank{{background:var(--accent);color:#fff;font-weight:700;padding:6px 12px}}
.pick img,.pick .noimg{{width:100%;height:260px;object-fit:contain;background:var(--imgbg)}}
.pick .pb{{padding:12px 14px}} .pick h3{{margin:0 0 4px;font-size:1.15rem}}
.pick ul{{margin:8px 0 0;padding-left:20px}} .pick li{{margin:3px 0}}
.price{{font-size:1.25rem;font-weight:800;color:var(--accent);margin:2px 0 6px}}
.alt{{margin-top:14px}}
.grid{{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:14px}}
.card{{background:var(--card);border:1px solid var(--line);border-radius:12px;overflow:hidden;display:flex;flex-direction:column}}
.ph{{display:block;width:100%;height:190px;object-fit:contain;background:var(--imgbg);border-bottom:1px solid var(--line)}}
.noimg{{display:flex;flex-direction:column;align-items:center;justify-content:center;color:#666;font-size:.95rem;text-align:center;background:var(--imgbg)}}
.cbody{{padding:12px 14px;display:flex;flex-direction:column;flex:1}}
.card h3{{margin:0 0 6px;font-size:1.02rem}}
.tags{{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:4px}}
.tag{{font-size:.75rem;padding:1px 8px;border-radius:999px;background:var(--accent-bg);color:var(--accent)}}
.tag.same{{background:var(--good-bg);color:var(--good)}} .tag.warn{{background:var(--warn-bg);color:var(--warn)}} .tag.guess{{background:var(--guess-bg);color:var(--guess)}}
dl{{display:grid;grid-template-columns:72px 1fr;gap:3px 8px;margin:4px 0;font-size:.88rem}}
dt{{color:var(--sub)}} dd{{margin:0;overflow-wrap:anywhere}}
.note{{font-size:.85rem;color:var(--sub);margin:6px 0}}
.link{{margin-top:auto;padding-top:8px;color:var(--accent);font-weight:600;text-decoration:none}}
a{{color:var(--accent)}}
.tw{{overflow-x:auto;background:var(--card);border:1px solid var(--line);border-radius:12px}}
table{{border-collapse:collapse;width:100%;font-size:.86rem;min-width:900px}}
th,td{{padding:7px 9px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}}
th{{background:var(--accent-bg);position:sticky;top:0}} td.num{{text-align:right;white-space:nowrap}}
tr.hl td{{background:var(--hl)}}
.calc td,.calc th{{font-size:.92rem}} .calc table{{min-width:600px}}
ul.plain li{{margin:4px 0}}
small{{color:var(--sub)}}
@media (max-width:700px){{.win{{grid-template-columns:1fr}} .pick img,.pick .noimg{{height:210px}} header h1{{font-size:1.15rem}}}}
</style></head><body>
<header><h1>휴머노이드 어깨 관절 모터 후보</h1><p>디바이스마트에서 파는 30만 원 이하 · 각도+속도 제어 되는 모터만 · 2026-11-16 조사 (가격은 VAT 포함)</p></header>
<main>
<h2>결론</h2>
<div class="win">
  <div class="pick"><div class="rank">1순위</div>{img('16070140')}
    <div class="pb"><h3>CubeMars AK45-36 V3.0 KV80</h3><p class="price">297,000원</p>
    <ul>
      <li><b>힘이 제일 셈:</b> 최대 245kg·cm(24N·m), 계속 82kg·cm(8N·m). 실물 크기 팔도 정격 안에서 버팀.</li>
      <li><b>지금 쓰는 AK와 같은 회사·같은 V3 통신</b> → 기존 드라이버 코드를 그대로 씀.</li>
      <li>전원을 껐다 켜도 출력축 위치를 기억(듀얼 엔코더) → 지금 겪는 "원점 잃음"이 줄어들 수 있음.</li>
      <li>36:1 감속이라 팔을 들고 있어도 덜 뜨거워짐. 위치·속도·가감속 제어.</li>
      <li>아쉬운 점: 예산 꽉 참, 24V 전원, 349g.</li>
    </ul><a class="link" href="{U}16070140" target="_blank" rel="noopener">디바이스마트에서 보기 →</a></div></div>
  <div class="pick"><div class="rank">2순위</div>{img('16060125')}
    <div class="pb"><h3>RobStride 01 (17N·m)</h3><p class="price">259,490원 <small>+ USB-CAN 30,030원</small></p>
    <ul>
      <li>최대 173kg·cm(17N·m), 계속 61kg·cm(6N·m). 실물 크기 팔에 충분.</li>
      <li>7.75:1 저감속이라 사람이 밀면 부드럽게 밀림 → 실리콘 피부·사람 접촉에 안전.</li>
      <li>아쉬운 점: CAN 전용·새 통신 방식, 36V 전원, 팔을 오래 들면 AK45-36보다 뜨거움.</li>
    </ul><a class="link" href="{U}16060125" target="_blank" rel="noopener">디바이스마트에서 보기 →</a></div></div>
</div>
<div class="box alt">
<b>싼 대안</b> (작은 팔, 어깨 회전축, 스프링으로 팔 무게를 덜어 줄 때):
<ul class="plain">
<li><a href="{U}15394196" target="_blank" rel="noopener">HPRO ZX30S</a> 41,580원 — 31kg·cm. 가격 대비 힘은 최고 수준이지만 상세 사양이 이미지뿐이라 회전 범위·엔코더 미확인.</li>
<li><a href="{U}16060186" target="_blank" rel="noopener">Fashionstar HA8-U25H-M</a> 44,990원 — 25kg·cm. 자기 절대 엔코더 + 멀티턴 + 사다리꼴 가감속 → "딱딱 끊기지 않는 부드러운 제어"엔 가장 잘 맞음. 계속 힘은 9kg·cm로 약함.</li>
<li>Feetech ST3215/STS/SM 계열은 디바이스마트에 <b>없음</b> (FT-SCS09·HL-3915만 있고 어깨엔 약함).</li>
</ul></div>

<h2>후보 카드</h2>
<div class="grid">
{cards}
</div>

<h2>비교표 (가격 대비 힘 순)</h2>
<p><small>힘 = 최대(스톨) 토크 기준, kg·cm. "N·m/10만원"이 클수록 가성비 좋음. 노란 줄 = 1·2순위, ★ = 기존 모터(Feetech/CubeMars)와 같은 계열. "확인" 열: 상세 = 상세 페이지에서 확인, 요약 = 요약줄만, 추정 = 사양 안 보임.</small></p>
<div class="tw"><table>
<thead><tr><th>#</th><th>모델</th><th>종류</th><th>가격(원)</th><th>최대 힘</th><th>계속 힘</th><th>N·m/10만원</th><th>회전 범위</th><th>제어 방식</th><th>필요한 컨트롤러</th><th>재고</th><th>확인</th></tr></thead>
<tbody>
{chr(10).join(trs)}
</tbody></table></div>

<h2>컨트롤러(USB 변환기)</h2>
<div class="tw"><table style="min-width:560px"><thead><tr><th>이름</th><th>가격(원)</th><th>용도</th></tr></thead><tbody>
{ctr}
</tbody></table></div>

<h2>어깨에 힘이 얼마나 필요한가 (가정)</h2>
<div class="box calc">
<div class="tw" style="border:0"><table>
<thead><tr><th>가정</th><th>팔 길이</th><th>팔 무게(피부 포함)</th><th>손 끝 짐</th><th>팔을 수평으로 들 때</th><th>여유 1.5~2배</th></tr></thead>
<tbody>
<tr><td>A 실물 크기</td><td>0.5m (무게중심 0.25m)</td><td>1.5kg</td><td>0.3kg</td><td><b>5.1N·m ≈ 52kg·cm</b></td><td>7.7~10N·m ≈ 80~105kg·cm</td></tr>
<tr><td>B 작은 팔</td><td>0.35m (0.175m)</td><td>0.8kg</td><td>0</td><td><b>1.4N·m ≈ 14kg·cm</b></td><td>2.1~2.7N·m ≈ 21~28kg·cm</td></tr>
</tbody></table></div>
<p>계산: 무게(kg) × 9.81 × 거리(m). A = 1.5×9.81×0.25 + 0.3×9.81×0.5.</p>
<ul class="plain">
<li>서보의 "최대(스톨) 힘"은 멈춘 순간 최대값이라, 계속 들고 있을 수 있는 힘은 보통 그 1/3 정도입니다.</li>
<li>그래서 <b>A(실물 크기)</b>는 계속 힘 5N·m 이상인 AK45-36(8), RobStride 01/02(6), RobStride 00(5, 빠듯)만 맞습니다.</li>
<li>버스 서보(최대 50kg·cm 이하)는 B 조건이나, 중력을 덜 받는 어깨 회전(yaw) 축, 또는 스프링으로 팔 무게를 상쇄할 때만 현실적입니다.</li>
</ul></div>

<h2>뺀 것</h2>
<div class="box"><ul class="plain">
<li>PWM 서보(속도·피드백 제어 안 됨): DFRobot SER0067 35kg 360°(45,870원), SER0061/62, Hitec 등.</li>
<li>너무 약함: SER0059 버스 서보, EMAX ES9256HV, Feetech HL-3615, Dynamixel AX-12W·XL330.</li>
<li>30만 원 넘음: MyActuator RMD-X 전부(50.6만 원~), Damiao DM4340P(349,360원), Hightorque HTDW(33.7만 원~, 품절), RobStride 00/01 직수입판(325,600원 — 같은 모델 Seeed판이 더 쌈), HerkuleX DRS-0402 이상.</li>
<li>단종: AK45-36 KV80 + 드라이버(구형) → V3.0으로 대체.</li>
<li>드라이버 없는 맨 BLDC(G/GL/RI/RO 시리즈): 별도 드라이버·엔코더가 필요해서 제외.</li>
</ul></div>

<h2>확인 못 한 것</h2>
<div class="box"><ul class="plain">
<li>HPRO ZX15S/20S/30S: 상세가 이미지 한 장 → 회전 범위·엔코더·무게·통신 규격 모름.</li>
<li>HerkuleX DRS-0401: 사양이 이미지뿐, 52kg·cm는 추정.</li>
<li>CubeMars AKE40-6/50-8: "드라이버 별도" — 맞는 드라이버와 가격 모름.</li>
<li>AK45-10 V3: 상세 안에서 최대 힘이 7N·m / 4.1N·m로 엇갈림(표에는 낮은 값).</li>
<li>AK V3·RobStride·Damiao의 멀티턴 위치 모드 범위와 가속도 설정은 상세에 없어 제조사 매뉴얼 기준 추정(Damiao는 사다리꼴 가감속 명시).</li>
<li>Hiwonder LX용 전용 보드, G15용 어댑터는 디바이스마트에서 못 찾음.</li>
<li>재고 개수: 디바이스마트는 준비기간과 품절 여부만 보여 줌.</li>
<li>사진: Seeed 이미지 서버가 자동 다운로드를 막아 Fashionstar·Feetech HL 사진은 없음. RobStride 사진은 같은 모델의 디바이스마트 직수입 상품 사진, DM4310 사진은 같은 계열 DM4340P 사진.</li>
</ul></div>
<p><small>원자료: <a href="shoulder_candidates.md">shoulder_candidates.md</a> · raw/ 폴더의 TSV·JSON</small></p>
</main></body></html>
'''
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(H)
print('ok', len(rows))
