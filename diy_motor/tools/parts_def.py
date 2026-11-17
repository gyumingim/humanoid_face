# 부품 정의: 국내(직접 확인) + 알리(검색 목록 기준)
DM = 'https://www.devicemart.co.kr/goods/view?no='
EL = 'https://www.eleparts.co.kr/goods/view?no='
MC = 'https://mechasolution.com/goods/goods_view.php?goodsNo='

KR = [
    # ---- 자석 ----
    dict(id='dm15397', cat='자석', shop='디바이스마트', name='ND 사각 10 x 5 x 2t (Yangsheng)', price=330, unit='1개',
         spec='10×5×2mm 사각, 니켈도금, 등급 표기 없음(N35~N38로 보는 게 안전)', fit='8110 스테이터(지름 81) 42극용 — 폭 5mm가 극 간격 약 6.1mm에 맞음, 길이 10 = 적층 10',
         need=42, url=DM + '15397', img_url='https://www.devicemart.co.kr/data/collect_img/kind_0/goods/large/200903161529220.jpg', ship='국내 (2,700원, 6.6만원 이상 무료)'),
    dict(id='el13837', cat='자석', shop='엘레파츠', name='[정우자석] 네오디움 사각 15 x 6.5 x 3T', price=660, unit='1개',
         spec='15×6.5×3mm 사각, 국내 자석 업체(정우자석), 등급은 상세 페이지가 막혀 확인 못 함', fit='10010 스테이터(지름 100) 42극용 — 폭 6.5mm가 극 간격 약 7.5mm에 맞음, 길이 15는 적층 10보다 길어 위아래로 2.5mm씩 튀어나옴(괜찮음)',
         need=42, url=EL + '13837', img_url='https://img2.eleparts.co.kr/goods/thumb/1/0560010020000000223.gif', ship='국내'),
    dict(id='el13836', cat='자석', shop='엘레파츠', name='[정우자석] 네오디움 사각 15 x 10 x 3T', price=1100, unit='1개',
         spec='15×10×3mm 사각', fit='폭 10mm라 42극에는 너무 넓음 — 120mm 이상 큰 스테이터나 극 수 적은 조합용',
         need=None, url=EL + '13836', img_url='https://img2.eleparts.co.kr/goods/thumb/1/0560010020000000213.gif', ship='국내'),
    dict(id='mc542240', cat='자석', shop='메카솔루션', name='네오디뮴 사각 자석 길이 20mm (20×5×2 옵션)', price=1320, unit='1개(옵션별 다름)',
         spec='20×5×2 / 20×10×2 등 옵션 — 조사 시점 모든 옵션 품절', fit='20×5×2는 8120(적층 20) 42극용으로 딱 맞는 크기지만 품절',
         need=None, url=MC + '542240', img_url='https://mechaimage.godohosting.com/mecha_img_thumbnail/542240/20201221173235_0.jpg', ship='국내 · 품절', soldout=True),
    # ---- 동선 ----
    dict(id='dm1361304', cat='동선', shop='디바이스마트', name='에나멜동선 (UEW-0.5파이)', price=30800, unit='1롤',
         spec='폴리우레탄(UEW) 0.5mm, 인두로 피막 제거 가능. 롤 무게·길이는 페이지에 없음(승리케이블)', fit='권선용 주력 굵기(0.5mm 2~3가닥 병렬)',
         need=1, url=DM + '1361304', img_url='https://www.devicemart.co.kr/data/collect_img/kind_0/goods/large/1361304.jpg', ship='국내'),
    dict(id='dm4897', cat='동선', shop='디바이스마트', name='UEW동선 0.7파이', price=30800, unit='1롤',
         spec='UEW 0.7mm, 롤 무게 표기 없음', fit='굵은 선 한 가닥으로 감을 때(감기 힘듦)',
         need=None, url=DM + '4897', img_url='', ship='국내'),
    dict(id='dm1361305', cat='동선', shop='디바이스마트', name='에나멜동선 (UEW-1.0파이)', price=30800, unit='1롤',
         spec='UEW 1.0mm, 롤 무게 표기 없음', fit='슬롯이 좁은 36슬롯에는 너무 굵음 — 비추천',
         need=None, url=DM + '1361305', img_url='https://www.devicemart.co.kr/data/collect_img/kind_0/goods/large/1361305.jpg', ship='국내'),
    dict(id='dm15846660', cat='동선', shop='디바이스마트', name='SparkFun Magnet Wire Kit [PRT-11363]', price=37840, unit='세트',
         spec='작은 스풀 여러 개(굵기 여러 가지) — 양이 적어 모터 1개 감기엔 부족할 수 있음', fit='시험 감기용',
         need=None, url=DM + '15846660', img_url='https://www.sparkfun.com/media/catalog/product/cache/6481a7e801770ff450b11f3cf63d7638/1/1/11363-06.jpg', ship='국내'),
    dict(id='mc8768', cat='동선', shop='메카솔루션', name='마그넷 와이어 키트 / 권선 / 구리선', price=40700, unit='세트',
         spec='작은 스풀 여러 굵기(무게 미확인)', fit='시험 감기용',
         need=None, url=MC + '8768', img_url='https://mechaimage.godohosting.com/mecha_img_thumbnail/8768/20201221171217_0.jpg', ship='국내'),
    # ---- 베어링 ----
    dict(id='dm14117020', cat='베어링', shop='디바이스마트', name='깊은홈 볼베어링 6806ZZ (30×42×7)', price=3960, unit='1개',
         spec='내경 30 / 외경 42 / 두께 7mm, 얇은 베어링', fit='스테이터 안쪽(78mm 또는 58mm 구멍)에 넣는 주 베어링 — 2개 필요',
         need=2, url=DM + '14117020', img_url='https://img.navimro.com/img/pi/full/K25148781.jpg', ship='국내'),
    dict(id='dm1273665', cat='베어링', shop='디바이스마트', name='깊은홈 볼 베어링 6806ZZ (일제)', price=8360, unit='1개',
         spec='30×42×7, NSK·NTN·KOYO 등 일본산 랜덤', fit='같은 크기 고급형',
         need=None, url=DM + '1273665', img_url='https://www.devicemart.co.kr/data/collect_img/kind_0/goods/large/1273665.jpg', ship='국내'),
    dict(id='dm1273667', cat='베어링', shop='디바이스마트', name='깊은홈 볼 베어링 6808ZZ (일제)', price=13992, unit='1개',
         spec='40×52×7', fit='가운데에 굵은 축·배선 구멍이 필요할 때',
         need=None, url=DM + '1273667', img_url='https://www.devicemart.co.kr/data/collect_img/kind_0/goods/large/1273667.jpg', ship='국내'),
    dict(id='dm14117019', cat='베어링', shop='디바이스마트', name='깊은홈 볼베어링 6805ZZ (25×37×7)', price=3080, unit='1개',
         spec='25×37×7', fit='8110(안지름 작은 스테이터)용 작은 쪽',
         need=None, url=DM + '14117019', img_url='', ship='국내'),
]

# 알리: pid -> 메모(사양/맞춤)
ALI_STATOR = [
    ('1005001973461853', dict(od=81, idd=None, h=10, slots=36, poles='40 (판매자 표기 36N40P; 42극도 가능)', mat='규소강판(두께 표기 없음)', note='코어만(코일 없음). 사진이 작아 안지름 확인 못 함.', pick=1)),
    ('1005011896239832', dict(od=81, idd=None, h=10, slots=36, poles='사진상 42극 전후(자석 막대 둘린 링 포함)', mat='코일 감긴 스테이터 + 자석 붙은 검은 링 사진', note='"로봇 조인트" 용도로 나온 유일한 매물. 사진엔 감긴 스테이터와 자석 붙은 로터 링이 같이 있음 — 최저 옵션 28,101원이 어느 구성인지 미확인.', pick=2)),
    ('1005005430444022', dict(od=100, idd=78, h=10, slots=36, poles='42 (36N42P 계열)', mat='에폭시 코팅 코어(사진 치수: 바깥 100 / 안 78)', note='사진에 치수(100/78mm) 표기. 최저가 옵션 표기 "3mm"는 얇은 적층 옵션일 수 있음 — 10mm 옵션 가격 확인 필요.', pick=3)),
    ('1005012252906439', dict(od=100, idd=None, h=10, slots=36, poles='42', mat='규소강판, 에폭시 코팅', note='10010 코어 최저가 매물(2개 판매).', pick=0)),
    ('1005001973595349', dict(od=100, idd=None, h=10, slots=36, poles='42', mat='규소강판', note='', pick=0)),
    ('1005013074765032', dict(od=100, idd=None, h=20, slots=36, poles='42', mat='규소강판', note='10mm보다 2배 두꺼움 → 토크 약 2배(같은 지름).', pick=0)),
    ('1005008977719247', dict(od=100, idd=None, h=25, slots=36, poles='42 추정', mat='표기 없음', note='', pick=0)),
    ('1005009012650942', dict(od=100, idd=None, h=40, slots=36, poles='42 추정', mat='표기 없음', note='', pick=0)),
    ('1005010537756142', dict(od=81, idd=58.5, h=20, slots=None, poles='표기 없음', mat='강판 코어', note='제목에 81×58.5×20mm 치수.', pick=0)),
    ('1005005747858868', dict(od=81, idd=None, h=20, slots=36, poles='42 추정', mat='표기 없음', note='', pick=0)),
    ('1005009331740622', dict(od=83, idd=None, h=12, slots=36, poles='42 추정', mat='표기 없음', note='', pick=0)),
    ('1005013438970328', dict(od=83, idd=None, h=18, slots=None, poles='표기 없음', mat='표기 없음', note='', pick=0)),
    ('1005007788635151', dict(od=72, idd=None, h=10, slots=None, poles='표기 없음', mat='규소강판', note='70mm대 작은 쪽.', pick=0)),
    ('1005008238380178', dict(od=80, idd=None, h=30, slots=None, poles='표기 없음', mat='규소강판', note='"디스크" 표기 — 적층 30mm로 길쭉함.', pick=0)),
]
ALI_MAG = [
    ('1005012081212675', 'N52', '10×5×2 (10×4×2 옵션)', '8110 42극용 맞는 크기'),
    ('1005012770458221', 'N52', '10×5×2 (10×4×2 옵션)', '8110 42극용 맞는 크기'),
    ('1005011722598985', 'N52', '10×5×2 / 10×4×2', '8110 42극용'),
    ('1005010539082187', 'N52', '15×5×2 / 15×3×2', '적층 10~15mm용'),
    ('1005012419305421', 'N52', '15×5×2 / 10×2×2 / 7×2×2', '적층 10~15mm용'),
    ('1005012515969368', 'N52', '20×6×2 / 20×8×2.5 / 25×5×4', '10020(적층 20, 지름 100) 42극에 20×6×2가 맞음'),
    ('1005011995109273', 'N52', '20×6×2 / 20×10×4', '10020용'),
    ('1005010073263189', 'N35', '10×5×2', '싸지만 N35(자력 약 15% 약함)'),
]
ALI_WIRE = [
    ('1005010157248758', '500g 롤, 0.05~1.0mm, QA-1/155'),
    ('1005007107116953', '500g 롤, 0.06~1.5mm'),
    ('1005007646389951', '500g, UEW(납땜으로 피막 제거), 0.06~1.5mm'),
    ('1005007208730015', '300g, 0.1~0.9mm'),
    ('1005006825510057', '1kg 롤, 0.06~1.5mm'),
]
ALI_BEAR = [
    ('1005008721513828', '6806ZZ 30×42×7 2개입'),
    ('32647570143', '6806-2RS 30×42×7 10개입'),
    ('1005013110124872', '6806~6813 ZZ/2RS 1개'),
]
ALI_ROTOR = [
    ('1005013477172335', '완제품 강철 로터(지름 79mm) — 크기가 맞는 스테이터가 따로 있어야 함'),
    ('1005010432157307', '참고: 8108/8110 완성 모터 85KV/100KV — 같은 스테이터를 감으면 KV 85~100이 나온다는 근거'),
]
