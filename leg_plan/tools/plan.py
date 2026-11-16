"""다리 모터 계획: 후보 + 직구 목록가 정리 + 크기 3안 반복 계산 + HTML 생성.
python3 -I tools/plan.py  (leg_plan 폴더에서)
"""
import csv, glob, html, json, math, os, re, statistics

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(HERE, "raw")
G = 9.81
DM = "https://www.devicemart.co.kr/goods/view?no="

# ---------------------------------------------------------------- 직구(알리) 목록가
def ali_rows():
    seen = {}
    for f in glob.glob(os.path.join(RAW, "ali_*.tsv")):
        for r in csv.DictReader(open(f, encoding="utf-8"), delimiter="\t"):
            seen[r["productId"]] = r
    return list(seen.values())

ALI = ali_rows()
ALI_RULES = {  # 키: (제목 정규식, 제외 정규식, 하한, 상한)
    "rs00": (r"robstride ?0?0\b|로브스트라이드 ?00", r"05|EDU", 120000, 300000),
    "rs01": (r"robstride ?0?1\b|robstride01", r"", 120000, 300000),
    "rs02": (r"robstride ?0?2\b|robstride02|로브스트라이드 ?0?2", r"IP67|보드|LCD|04|03", 120000, 300000),
    "rs03": (r"robstride ?0?3\b|robstride03|로브스트라이드 ?0?3", r"02|04", 180000, 450000),
    "rs04": (r"robstride ?0?4\b|robstride04", r"\b17N|\b20N|03", 220000, 500000),
    "rs05": (r"robstride ?0?5\b|robstride05", r"EDU|14N", 90000, 250000),
    "rs06": (r"robstride ?0?6\b|robstride06", r"", 150000, 450000),
    "edu05": (r"edulite", r"A3|키트", 80000, 200000),
    "dm4310": (r"DM-?J?4310", r"4340", 120000, 400000),
    "dm4340": (r"DM-?J?4340", r"4310", 150000, 450000),
    "dm6006": (r"DM-?J?6006", r"", 150000, 500000),
    "dm8006": (r"DM-?J?8006", r"", 200000, 500000),
    "dm8009": (r"DM-?J?8009", r"", 400000, 1000000),
    "gom8010": (r"GO-M8010", r"", 150000, 500000),
    "st3215_7": (r"S?TS?-?3215", r"12V|30 ?KG|HS", 12000, 45000),
    "st3215_12": (r"S?TS?-?3215.*(12V|30 ?KG)|(12V|30 ?KG).*S?TS?-?3215", r"12개|HS|URT", 20000, 60000),
    "sts3250": (r"STS3250", r"", 40000, 150000),
}

def ali_stat(key):
    inc, exc, lo, hi = ALI_RULES[key]
    ps, ids = [], []
    for r in ALI:
        t = r["title"]
        if re.search(inc, t, re.I) and not (exc and re.search(exc, t, re.I)):
            p = int(r["price_krw"])
            if lo <= p <= hi:
                ps.append(p); ids.append(r["url"])
    if not ps:
        return None
    ps.sort()
    return {"n": len(ps), "min": ps[0], "med": int(statistics.median(ps)), "max": ps[-1], "urls": ids[:3]}

# ---------------------------------------------------------------- 후보
# src: 상세=디바이스마트 상세/요약, 제목=알리 상품 제목, 기억=기억값(확인 필요)
C = [
 # 버스 서보 (stall = 정지 토크)
 dict(id="st3215_7", name="Feetech/Waveshare ST3215 (7.4V, 19kg·cm)", kind="servo", fam="feetech", stall=1.9, mass=0.055, volt="6~7.4V", comm="TTL 버스(반이중)", enc="자기 엔코더 12bit(출력축, 전원 꺼도 각도 앎)", dom=None, ali="st3215_7", adapter="xiao", src="제목", img="img/st3215.webp"),
 dict(id="st3215_12", name="Feetech ST3215/STS3215 12V판 (30kg·cm)", kind="servo", fam="feetech", stall=2.94, mass=0.055, volt="12V", comm="TTL 버스", enc="자기 엔코더 12bit(출력축)", dom=None, ali="st3215_12", adapter="dri0057", src="제목", img="img/st3215.webp"),
 dict(id="sts3250", name="Feetech STS3250 (12V, 50kg·cm)", kind="servo", fam="feetech", stall=4.9, mass=0.07, volt="12V", comm="TTL 버스", enc="자기 엔코더 12bit(출력축)", dom=None, ali="sts3250", adapter="dri0057", src="제목(무게 미확인)", img="img/sts3250.webp"),
 dict(id="lx224", name="Hiwonder LX-224HV (20kg·cm)", kind="servo", fam="hiwonder", stall=1.96, mass=0.062, volt="9~12V", comm="TTL 버스", enc="가변저항(240°)", dom=33000, dom_no="15399250", ali=None, adapter="hiw", src="상세", img="../motors/img/15399250.jpg"),
 dict(id="lx824", name="Hiwonder LX-824HV (17kg·cm)", kind="servo", fam="hiwonder", stall=1.67, mass=0.057, volt="9~12V", comm="TTL 버스", enc="가변저항(240°)", dom=29700, dom_no="15399258", ali=None, adapter="hiw", src="상세", img="../motors/img/15399258.jpg"),
 dict(id="zx30", name="HPRO ZX30S (30kg·cm)", kind="servo", fam="hpro", stall=2.94, mass=None, volt="5~8.4V", comm="TTL 버스", enc="미확인(가변저항 추정)", dom=41580, dom_no="15394196", ali=None, adapter="hpro", src="요약", img="../motors/img/15394196.jpg"),
 dict(id="ha8", name="Fashionstar HA8-U25H-M (25kg·cm, 정격 3.4kg·cm)", kind="servo", fam="fashionstar", stall=2.45, rated=0.33, mass=None, volt="12V", comm="TTL 버스", enc="자기 절대 엔코더 12bit", dom=44990, dom_no="16060186", ali=None, adapter="uc01", src="상세", img=None),
 # 완제품 QDD (rated/peak N·m)
 dict(id="rs05", name="RobStride 05", kind="qdd", fam="robstride", rated=1.6, peak=5.5, mass=0.191, ratio="7.75:1", volt="15~60V", comm="CAN 1Mbps", enc="듀얼 자기 엔코더(출력축)", dom=219560, dom_no="16060115", ali="rs05", adapter="rscan", src="상세", img="../motors/img/16060115.png"),
 dict(id="edu05", name="RobStride EduLite 05", kind="qdd", fam="robstride", rated=1.8, peak=6, mass=0.242, ratio="9:1", volt="15~60V", comm="CAN", enc="듀얼 자기 엔코더", dom=159720, dom_no="16060075", ali="edu05", adapter="rscan", src="상세(정격은 기존 표)", img=None),
 dict(id="rs00", name="RobStride 00", kind="qdd", fam="robstride", rated=5, peak=14, mass=0.31, ratio="10:1", volt="24~60V", comm="CAN 1Mbps", enc="듀얼 자기 엔코더", dom=249480, dom_no="16060126", ali="rs00", adapter="rscan", src="상세", img="../motors/img/16060126.png"),
 dict(id="rs01", name="RobStride 01", kind="qdd", fam="robstride", rated=6, peak=17, mass=0.38, ratio="7.75:1", volt="24~48V", comm="CAN 1Mbps", enc="자기 엔코더(1개)", dom=259490, dom_no="16060125", ali="rs01", adapter="rscan", src="상세", img="../motors/img/16060125.png"),
 dict(id="rs02", name="RobStride 02", kind="qdd", fam="robstride", rated=6, peak=17, mass=0.405, ratio="7.75:1", volt="24~60V", comm="CAN 1Mbps", enc="듀얼 자기 엔코더(출력축)", dom=289410, dom_no="16060124", ali="rs02", adapter="rscan", src="상세", img="../motors/img/16060124.png"),
 dict(id="rs06", name="RobStride 06", kind="qdd", fam="robstride", rated=11, peak=36, mass=0.62, ratio="10:1(기억)", volt="24~60V", comm="CAN", enc="듀얼 자기 엔코더", dom=419210, dom_no="16060114", ali="rs06", adapter="rscan", src="피크=상세 / 정격·무게=기억(확인 필요)", img="img/rs06.webp"),
 dict(id="rs03", name="RobStride 03", kind="qdd", fam="robstride", rated=20, peak=60, mass=0.88, ratio="9:1", volt="24~60V", comm="CAN", enc="듀얼 자기 엔코더", dom=449130, dom_no="16060123", ali="rs03", adapter="rscan", src="피크=상세 / 정격·무게=알리 제목", img="img/rs03.webp"),
 dict(id="rs04", name="RobStride 04", kind="qdd", fam="robstride", rated=40, peak=120, mass=1.42, ratio="9:1", volt="24~60V", comm="CAN", enc="듀얼 자기 엔코더", dom=508970, dom_no="16060113", ali="rs04", adapter="rscan", src="피크=상세 / 정격·무게=기억(확인 필요)", img="img/rs04.webp"),
 dict(id="dm4310", name="Damiao DM-J4310-2EC", kind="qdd", fam="damiao", rated=3, peak=7, mass=0.30, ratio="10:1", volt="24V", comm="CAN 1Mbps", enc="듀얼 엔코더(출력축 절대)", dom=227590, dom_no="16060231", ali="dm4310", adapter="dmcan", src="상세", img="../motors/img/16060231.jpg"),
 dict(id="dm4340", name="Damiao DM-J4340P-2EC", kind="qdd", fam="damiao", rated=9, peak=27, mass=0.36, ratio="40:1", volt="24/48V", comm="CAN", enc="듀얼 엔코더", dom=349360, dom_no="16019401", ali="dm4340", adapter="dmcan", src="가격=요약 / 토크·무게=기억(확인 필요)", img="img/dm4340.webp"),
 dict(id="dm6006", name="Damiao DM-J6006-2EC", kind="qdd", fam="damiao", rated=4, peak=12, mass=0.44, ratio="6:1", volt="24~48V", comm="CAN", enc="듀얼 14bit", dom=None, ali="dm6006", adapter="canable", src="정격=알리 제목 / 피크·무게=기억", img=None),
 dict(id="dm8006", name="Damiao DM-J8006-2EC", kind="qdd", fam="damiao", rated=8, peak=20, mass=0.65, ratio="6:1", volt="24~48V", comm="CAN", enc="듀얼 엔코더", dom=None, ali="dm8006", adapter="canable", src="정격=알리 제목 / 피크·무게=기억", img=None),
 dict(id="dm8009", name="Damiao DM-J8009-2EC", kind="qdd", fam="damiao", rated=20, peak=40, mass=0.80, ratio="9:1", volt="24~48V", comm="CAN", enc="듀얼 14bit", dom=None, ali="dm8009", adapter="canable", src="정격=알리 제목 / 피크·무게=기억", img="img/dm8009.webp"),
 dict(id="ak4536", name="CubeMars AK45-36 V3", kind="qdd", fam="cubemars", rated=8, peak=24, mass=0.349, ratio="36:1", volt="24V", comm="CAN/UART", enc="듀얼 엔코더", dom=297000, dom_no="16070140", ali=None, adapter="canable", src="상세", img="../motors/img/16070140.jpg"),
 dict(id="ak7010", name="CubeMars AK70-10 (+드라이버)", kind="qdd", fam="cubemars", rated=8.3, peak=24.8, mass=0.521, ratio="10:1", volt="24/48V", comm="CAN", enc="모터축", dom=794200, dom_no="15264700", ali=None, adapter="canable", src="가격=목록 / 토크=기억", img=None),
 dict(id="ak109", name="CubeMars AK10-9 V3 (+드라이버)", kind="qdd", fam="cubemars", rated=18, peak=53, mass=0.96, ratio="9:1", volt="48V", comm="CAN", enc="듀얼", dom=1271600, dom_no="15590071", ali=None, adapter="canable", src="가격=목록 / 토크=기억", img=None),
 dict(id="ak8064", name="CubeMars AK80-64 (+드라이버)", kind="qdd", fam="cubemars", rated=48, peak=120, mass=0.85, ratio="64:1", volt="48V", comm="CAN", enc="모터축", dom=1576300, dom_no="15264706", ali=None, adapter="canable", src="가격=목록 / 토크=기억", img=None),
 dict(id="gom8010", name="Unitree GO-M8010-6", kind="qdd", fam="unitree", rated=None, peak=23.7, mass=0.53, ratio="6.33:1", volt="24V", comm="RS-485(전용)", enc="출력축 엔코더(기억)", dom=None, ali="gom8010", adapter=None, src="기억(정격 미확인 → 계산 제외)", img="img/gom8010.webp"),
 dict(id="rmdx8", name="MyActuator RMD-X8-P20-120-E", kind="qdd", fam="myactuator", rated=None, peak=120, mass=None, ratio="20:1", volt="48V", comm="CAN", enc="듀얼", dom=1045000, dom_no="15743902", ali=None, adapter=None, src="가격=목록(사양 미확인 → 계산 제외)", img=None),
 dict(id="htdw5047", name="Hightorque HTDW-5047-36", kind="qdd", fam="hightorque", rated=None, peak=16, mass=None, ratio="36:1", volt="?", comm="CAN", enc="절대", dom=336820, dom_no="16060095", ali=None, adapter=None, src="요약, 품절(계산 제외)", img=None),
]
# 자작 QDD: 알시뱅크/모터뱅크 모터 + 프린트 감속기. 토크는 leg_motors / leg_motors_motorbank 계산(jc/jp)
# 관절값 = 모터 + XDrive V3.6 반 개(2축 추정, 149,600/2) + AS5047P 엔코더 35,500 + 베어링·볼트·필라멘트 30,000(어림)
DIY_EXTRA = 149600 // 2 + 35500 + 30000
DIY_IDS = {"15491": "DUALSKY XM7015HD-11", "89659": "EMAX GT5345-09", "23049": "DUALSKY XM9025HD-6", "23389": "T-MOTOR P80 III", "16885": "S5010 360KV"}
lm = json.load(open(os.path.join(HERE, "..", "leg_motors", "motors.json"), encoding="utf-8"))["motors"]
for m in lm:
    if m["goodsno"] in DIY_IDS:
        c9, p9 = m.get("jc9"), m.get("jp9")
        C.append(dict(id="diy" + m["goodsno"], name="자작: " + DIY_IDS[m["goodsno"]] + " + 프린트 9:1", kind="diy", fam="diy",
                      cont_ok=None if c9 is None else min(c9, 12.0), peak_ok=None if p9 is None else min(p9 * 0.7, 27.0),
                      rated=c9, peak=p9, mass=None if not m.get("weight") else m["weight"] / 1000 + 0.25,
                      ratio="9:1(프린트)", volt="24V", comm="드라이버 따라(CAN)", enc="출력축 엔코더 따로 달아야 함",
                      dom=m["price"] + DIY_EXTRA, dom_motor=m["price"], dom_url=m["url"], ali=None, adapter="canable",
                      src="알시뱅크 11-16 조회 모터값 + 드라이버(XDrive 반 개)·엔코더·부품 어림 / 토크=leg_motors 계산", img="../leg_motors/" + m["img"], stock=m.get("stock")))
mb = json.load(open(os.path.join(HERE, "..", "leg_motors_motorbank", "motors.json"), encoding="utf-8"))["motors"]
for m in mb:
    if m["no"] == "1000034855":  # BL5283 롤러형 아웃러너, 15:1
        C.append(dict(id="diybl5283", name="자작: 모터뱅크 BL5283 + 프린트 15:1", kind="diy", fam="diy",
                      cont_ok=min(m["jc15"], 12.0), peak_ok=min(m["jp15"] * 0.7, 27.0), rated=m["jc15"], peak=m["jp15"],
                      mass=m["weight"] / 1000 + 0.25, ratio="15:1(프린트)", volt="24/36V", comm="드라이버 따라(CAN)",
                      enc="홀센서만 → 출력축 엔코더 따로", dom=m["price"] + DIY_EXTRA, dom_motor=m["price"], dom_url=m["url"],
                      ali=None, adapter="canable", src="모터뱅크 11-16 조회 / 토크=leg_motors_motorbank 계산(어림). PU 타이어 일체형이라 벗겨내야 함",
                      img="../leg_motors_motorbank/" + m["img"], stock=m.get("stock")))
    if m["no"] == "1000031987":  # GSA56-2425 완제품
        C.append(dict(id="gsa56", name="모터뱅크 GSA56-2425 (24V, CAN MIT)", kind="qdd", fam="motorbank", rated=3.0, peak=7.0,
                      mass=0.30, ratio="10:1", volt="24V", comm="CAN 1Mbps(MIT)", enc="14bit ×2(모터축+출력축)",
                      dom=m["price"], dom_url=m["url"], ali=None, adapter="canable", src="모터뱅크 11-16 조회, 상세 글", img="../leg_motors_motorbank/" + m["img"]))
    if m["no"] == "1000014312":  # MSAC-5371, 순간 토크 미표기 → 계산 제외
        C.append(dict(id="msac5371", name="모터뱅크 MSAC-5371 (CAN판, 감속기 없음) + 프린트 9:1", kind="qdd", fam="motorbank", rated=None, peak=None,
                      mass=None, ratio="9:1(프린트, 직접)", volt="24~36V", comm="EasyCAN 1Mbps (RS-485판 MSA4-5371 220,000원은 19200bps로 느림)",
                      enc="15bit 멀티턴 절대(배터리)", dom=m["price"] + 30000, dom_url=m["url"], ali=None, adapter=None,
                      src="모터뱅크 11-16 조회. 9:1이면 계속 약 7.3 N·m(어림), 순간 토크·토크 모드 미확인 → 계산 제외", img="../leg_motors_motorbank/" + m["img"]))

ADAPT = {
    "xiao": ("Seeed XIAO용 버스 서보 드라이버 보드(5~12V, ST/SC)", 11770, DM + "15778940"),
    "dri0057": ("Serial Bus Servo Driver Board(9~12.6V, STS/SC)", 8910, DM + "16057610"),
    "hpro": ("HPRO ZX 버스 서보 드라이버 보드", 9240, DM + "15394508"),
    "uc01": ("Fashionstar UC-01", 24970, DM + "16060169"),
    "hiw": ("Hiwonder 버스 서보 보드(국내가 미확인)", 0, ""),
    "rscan": ("RobStride USB-to-CAN 어댑터", 30030, DM + "16060188"),
    "dmcan": ("Damiao USB-CAN 보드", 28160, DM + "16019740"),
    "canable": ("CANable V2.0 S USB-CAN", 55000, DM + "15775526"),
}

import shutil
for c in C:  # 다른 폴더 사진은 img/로 복사해 상대경로를 이 폴더 안으로(원본은 그대로)
    if c.get("img", "") and c["img"].startswith("../"):
        src = os.path.normpath(os.path.join(HERE, c["img"]))
        dst = "img/" + c["img"].split("/")[1] + "_" + os.path.basename(src)
        if os.path.exists(src) and not os.path.exists(os.path.join(HERE, dst)):
            shutil.copyfile(src, os.path.join(HERE, dst))
        c["img"] = dst
for c in C:
    c["ali_stat"] = ali_stat(c["ali"]) if c.get("ali") else None
    if c["kind"] == "servo":
        c["cont_ok"] = min(c["stall"] * 0.3, c["rated"]) if c.get("rated") else c["stall"] * 0.3
        c["peak_ok"] = c["stall"] * 0.7
    elif c["kind"] == "qdd":
        c["cont_ok"] = None if c["rated"] is None else c["rated"] * 0.6
        c["peak_ok"] = None if c["peak"] is None else c["peak"] * 0.7
    c["price_dom"] = c.get("dom")
    _a = c["ali_stat"]["med"] if c["ali_stat"] else None
    c["price_ali"] = min([x for x in (_a, c.get("dom")) if x] or [None]) if (_a or c.get("dom")) else None  # 직구 목록가와 국내가 중 싼 쪽
    c["ali_only"] = _a

# ---------------------------------------------------------------- 크기 3안
ROBOTS = {
    "S": dict(title="S · 키 40 cm 꼬마 이족", H=0.40, thigh=0.085, shank=0.085, foot_l=0.10, foot_w=0.06, hip_half=0.035,
              upper=0.60, struct=0.30, joints=["hip_yaw", "hip_roll", "hip_pitch", "knee", "ankle_pitch", "ankle_roll"],
              note="몸통(틀·3S 1000mAh 배터리·ESP32/라즈베리파이 제로·IMU) 0.6 kg, 다리 틀·발 0.3 kg, 팔 없음"),
    "M": dict(title="M · 키 75 cm", H=0.75, thigh=0.18, shank=0.18, foot_l=0.16, foot_w=0.09, hip_half=0.07,
              upper=3.0, struct=1.0, joints=["hip_roll", "hip_pitch", "knee", "ankle_pitch", "ankle_roll"],
              note="몸통 틀 0.8 + 배터리 0.35 + 컴퓨터 0.3 + 머리 0.4 + 가벼운 팔 0.9 + 배선 0.25 = 3.0 kg, 다리 틀 1.0 kg, 다리당 5관절(고관절 요 뺌), 피부 없음"),
    "L": dict(title="L · 키 120 cm", H=1.20, thigh=0.29, shank=0.29, foot_l=0.22, foot_w=0.11, hip_half=0.10,
              upper=8.0, struct=3.0, joints=["hip_yaw", "hip_roll", "hip_pitch", "knee", "ankle_pitch", "ankle_roll"],
              note="몸통 2 + 48V 배터리 0.9 + 컴퓨터 0.6 + 머리 1.0 + 팔(모터 포함) 3.0 + 배선 0.5 = 8 kg, 다리 틀 3 kg, 피부 없음(피부 넣으면 +3~4 kg)"),
}
JN = {"hip_yaw": "고관절 요(비틀기)", "hip_roll": "고관절 롤(옆으로)", "hip_pitch": "고관절 피치(앞뒤)", "knee": "무릎",
      "ankle_pitch": "발목 피치", "ankle_roll": "발목 롤"}
FAMILIES = {"S": [("feetech",), ("hiwonder",), ("hpro",), ("fashionstar",)],
            "M": [("robstride",), ("damiao",), ("cubemars",), ("robstride", "damiao", "cubemars", "motorbank"), ("diy", "robstride"), ("motorbank",)],
            "L": [("robstride",), ("damiao",), ("cubemars",), ("robstride", "damiao", "cubemars", "motorbank"), ("diy", "robstride"), ("motorbank",)]}

def requirements(R, M, m_lower):
    """M: 로봇 전체 무게, m_lower: 한쪽 무릎 아래 무게"""
    W = M - m_lower
    kc = W * G * R["thigh"] * math.sin(math.radians(22.5))     # 한 발, 무릎 45° 굽힘, 버티기
    kp = 2 * W * G * R["thigh"] * math.sin(math.radians(30))    # 무릎 60° + 동적 2배
    h = R["hip_half"]
    return {
        "knee": (kc, kp),
        "hip_pitch": (0.7 * kc, 0.8 * kp),
        "hip_roll": (0.7 * M * G * h, 2.0 * M * G * h),
        "hip_yaw": (0.15 * kc, 0.3 * kp),
        "ankle_pitch": (M * G * 0.2 * R["foot_l"], M * G * 0.5 * R["foot_l"]),
        "ankle_roll": (M * G * 0.2 * R["foot_w"], M * G * 0.5 * R["foot_w"]),
    }

def usable(c, price_key):
    return (c.get(price_key) and c.get("cont_ok") and c.get("peak_ok") and c.get("mass"))

def solve(key, fams, price_key="price_dom"):
    R = ROBOTS[key]
    pool = [c for c in C if c["fam"] in fams and usable(c, price_key)]
    if not pool:
        return None
    choice = {j: min(pool, key=lambda c: c["mass"]) for j in R["joints"]}
    for it in range(30):
        motors = sum(choice[j]["mass"] for j in R["joints"]) * 2
        M = R["upper"] + R["struct"] + motors
        m_lower = choice["ankle_pitch"]["mass"] + choice["ankle_roll"]["mass"] + 0.4 * R["struct"] / 2
        req = requirements(R, M, m_lower)
        new = {}
        for j in R["joints"]:
            rc, rp = req[j]
            ok = [c for c in pool if c["cont_ok"] >= rc and c["peak_ok"] >= rp]
            new[j] = min(ok, key=lambda c: (c[price_key], c["mass"])) if ok else None
        if any(v is None for v in new.values()):
            bad = [JN[j] for j, v in new.items() if v is None]
            return dict(ok=False, M=M, req=req, bad=bad, iters=it + 1, fams=fams, price_key=price_key)
        if all(new[j]["id"] == choice[j]["id"] for j in R["joints"]):
            break
        choice = new
    motors_cost = sum(choice[j][price_key] for j in R["joints"]) * 2
    ads = {}
    for j in R["joints"]:
        a = choice[j].get("adapter")
        if a:
            ads[a] = ADAPT[a]
    n_bus = 1 if key == "S" else 2   # 큰 로봇은 다리마다 CAN 한 줄
    ad_cost = sum(v[1] for v in ads.values()) * n_bus if key != "S" else sum(v[1] for v in ads.values())
    leg_mass = sum(choice[j]["mass"] for j in R["joints"]) * 2 + R["struct"]
    return dict(ok=True, M=M, req=req, choice=choice, motors_cost=motors_cost, adapters=ads, n_bus=n_bus,
                ad_cost=ad_cost, total=motors_cost + ad_cost, leg_mass=leg_mass, iters=it + 1, fams=fams, price_key=price_key)

RESULTS = {}
for k in ROBOTS:
    RESULTS[k] = []
    for fams in FAMILIES[k]:
        for pk in ("price_dom", "price_ali"):
            r = solve(k, fams, pk)
            if r:
                RESULTS[k].append(r)

# ---------------------------------------------------------------- 원자료 저장
def won(x):
    return "-" if x is None else f"{int(round(x)):,}원"

with open(os.path.join(HERE, "candidates.tsv"), "w", encoding="utf-8") as f:
    cols = ["id", "name", "kind", "fam", "price_dom", "price_ali_med", "ali_min", "ali_max", "ali_n", "rated_or_stall", "peak", "cont_ok", "peak_ok", "mass_kg", "ratio", "volt", "comm", "enc", "src", "link"]
    f.write("\t".join(cols) + "\n")
    for c in C:
        a = c["ali_stat"] or {}
        link = (DM + c["dom_no"]) if c.get("dom_no") else c.get("dom_url", "")
        row = [c["id"], c["name"], c["kind"], c["fam"], c.get("price_dom") or "", a.get("med", ""), a.get("min", ""), a.get("max", ""), a.get("n", ""),
               c.get("rated") if c["kind"] != "servo" else c["stall"], c.get("peak", ""), round(c["cont_ok"], 2) if c.get("cont_ok") else "",
               round(c["peak_ok"], 2) if c.get("peak_ok") else "", c.get("mass") or "", c.get("ratio", ""), c["volt"], c["comm"], c["enc"], c["src"], link]
        f.write("\t".join(str(x) for x in row) + "\n")

def ser(r):
    if not r["ok"]:
        return dict(ok=False, fams=r["fams"], M=round(r["M"], 2), bad=r["bad"])
    return dict(ok=True, fams=r["fams"], price=r["price_key"], robot_kg=round(r["M"], 2), leg_kg=round(r["leg_mass"], 2),
                total=r["total"], motors=r["motors_cost"], adapters=r["ad_cost"],
                joints={j: dict(motor=c["id"], need_cont=round(r["req"][j][0], 2), need_peak=round(r["req"][j][1], 2),
                                cont_ok=round(c["cont_ok"], 2), peak_ok=round(c["peak_ok"], 2)) for j, c in r["choice"].items()})
json.dump(dict(robots=ROBOTS, results={k: [ser(r) for r in v] for k, v in RESULTS.items()},
               rules=dict(servo="연속 사용 = 정지토크×0.3, 순간 = 정지토크×0.7", qdd="연속 = 정격×0.6, 순간 = 피크×0.7",
                          diy="연속 = min(leg_motors jc9, 12), 순간 = min(jp9×0.7, 27) (프린트 감속기 한계)")),
          open(os.path.join(HERE, "sizing.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)

# ---------------------------------------------------------------- HTML
E = html.escape
def has_diy(r):
    return any(c["kind"] == "diy" for c in r["choice"].values())

def best(k, pk="price_dom", diy=False):
    ok = [r for r in RESULTS[k] if r["ok"] and r["price_key"] == pk and has_diy(r) == diy]
    return min(ok, key=lambda r: r["total"]) if ok else None

def link_of(c):
    if c.get("dom_no"):
        return DM + c["dom_no"]
    if c.get("dom_url"):
        return c["dom_url"]
    if c.get("ali_stat"):
        return c["ali_stat"]["urls"][0]
    return ""

def combo_rows(r):
    out = []
    groups = {}
    for j, c in r["choice"].items():
        groups.setdefault(c["id"], (c, []))[1].append(j)
    for cid, (c, js) in groups.items():
        n = len(js) * 2
        pr = c[r["price_key"]]
        out.append(f"<tr><td>{E(c['name'])}</td><td>{', '.join(JN[j] for j in js)}</td><td>{n}개</td><td>{won(pr)}</td><td>{won(pr*n)}</td></tr>")
    for a, (nm, p, u) in r["adapters"].items():
        n = 1 if any(c["kind"] == "servo" for c in r["choice"].values()) else r["n_bus"]
        out.append(f"<tr><td>{E(nm)}</td><td>PC↔모터 통신</td><td>{n}개</td><td>{won(p) if p else '미확인'}</td><td>{won(p*n) if p else '-'}</td></tr>")
    return "".join(out)

def req_table(r, R):
    rows = []
    for j in R["joints"]:
        rc, rp = r["req"][j]
        c = r["choice"][j] if r["ok"] else None
        rows.append(f"<tr><td>{JN[j]}</td><td>{rc:.2f}</td><td>{rp:.2f}</td>" +
                    (f"<td>{E(c['name'])}</td><td>{c['cont_ok']:.2f} / {c['peak_ok']:.2f}</td>" if c else "<td>-</td><td>-</td>") + "</tr>")
    return "".join(rows)

def fam_name(f):
    return " + ".join({"robstride": "RobStride", "damiao": "Damiao", "cubemars": "CubeMars", "diy": "자작", "feetech": "Feetech", "hiwonder": "Hiwonder", "hpro": "HPRO", "fashionstar": "Fashionstar", "motorbank": "모터뱅크"}[x] for x in f)

def results_table(k):
    rows, seen = [], set()
    for r in sorted(RESULTS[k], key=lambda r: (not r["ok"], r.get("total", 9e9), r["price_key"])):
        sig = (r["ok"], round(r.get("total", 0)), tuple(sorted(c["id"] for c in r["choice"].values())) if r["ok"] else tuple(r["fams"]))
        if sig in seen:
            continue
        seen.add(sig)
        pk = "국내가" if r["price_key"] == "price_dom" else "직구 목록가 섞음(싼 쪽)"
        if r["ok"]:
            rows.append(f"<tr><td>{fam_name(r['fams'])}</td><td>{pk}</td><td><b>{won(r['total'])}</b></td><td>{r['leg_mass']:.1f} kg</td><td>{r['M']:.1f} kg</td><td>{', '.join(sorted(set(c['name'].split(' (')[0] for c in r['choice'].values())))}</td></tr>")
        else:
            rows.append(f"<tr><td>{fam_name(r['fams'])}</td><td>{pk}</td><td>안 됨</td><td>-</td><td>{r['M']:.1f} kg</td><td>힘 부족: {', '.join(r['bad'])}</td></tr>")
    return "".join(rows)

def cand_cards():
    out = []
    for c in C:
        a = c["ali_stat"]
        img = f'<img src="{E(c["img"])}" alt="" loading="lazy">' if c.get("img") else '<div class="noimg">사진 없음</div>'
        tq = (f"정지 {c['stall']:.2f} N·m" if c["kind"] == "servo" else
              f"정격 {c['rated'] if c['rated'] is not None else '미확인'} / 피크 {c['peak'] if c['peak'] is not None else '미확인'} N·m")
        use = (f"계산에 쓴 값: 연속 {c['cont_ok']:.2f} / 순간 {c['peak_ok']:.2f} N·m" if c.get("cont_ok") and c.get("peak_ok") else "계산 제외(사양 부족)")
        dom = (won(c.get("price_dom")) + " <span class=\"muted\">(11-16 조회 가격)</span>") if c.get("price_dom") else "국내 못 찾음"
        if c["kind"] == "diy":
            dom = f"{won(c['price_dom'])} (모터 {won(c['dom_motor'])}, 11-16 조회 + 드라이버·엔코더·부품 {won(DIY_EXTRA)} 어림, {E(c.get('stock') or '')})"
        al = f"{won(a['min'])} ~ {won(a['max'])} (가운데 {won(a['med'])}, {a['n']}건)" if a else "-"
        lk = link_of(c)
        out.append(f"""<div class="card"><div class="ph">{img}</div><div class="bd">
<h4>{E(c['name'])}</h4>
<p class="price">국내: <b>{dom}</b></p><p class="small">직구 목록가: {al}</p>
<p class="small">{tq} · {E(c.get('ratio','') or '')} · {('%d g' % round(c['mass']*1000)) if c.get('mass') else '무게 미확인'} · {E(c['volt'])} · {E(c['comm'])}</p>
<p class="small">엔코더: {E(c['enc'])}</p><p class="small">{use}</p><p class="small muted">출처: {E(c['src'])}</p>
{f'<a class="btn" href="{E(lk)}">상품 보기</a>' if lk else ''}</div></div>""")
    return "".join(out)

bS, bM, bL = best("S", "price_ali"), best("M"), best("L")
bMd, bLd = best("M", diy=True), best("L", diy=True)
bSd = best("S")
bMa, bLa = best("M", "price_ali"), best("L", "price_ali")

def summary_line(r):
    if not r:
        return "조건 맞는 조합 없음"
    names = {}
    for j, c in r["choice"].items():
        names.setdefault(c["name"].split(" (")[0], 0)
        names[c["name"].split(" (")[0]] += 2
    return " + ".join(f"{n} ×{q}" for n, q in names.items()) + f" → <b>{won(r['total'])}</b>, 다리 {r['leg_mass']:.1f} kg (로봇 {r['M']:.1f} kg)"

BEST = dict(S=bS, Sd=bSd, M=bM, L=bL, Ma=bMa, La=bLa, M_diy=bMd, L_diy=bLd)
json.dump({k: (ser(v) if v else None) for k, v in BEST.items()}, open(os.path.join(HERE, "best.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)

sections = []
for k, R in ROBOTS.items():
    rs = [r for r in RESULTS[k] if r["ok"]]
    b = best(k, "price_ali") if k == "S" else best(k)
    bd = best(k, diy=True)
    diyline = f"<p class=\"small\">자작 관절을 섞은 가장 싼 조합(국내가): {summary_line(bd)}</p>" if bd else ("<p class=\"small\">자작 관절로는 힘이 모자라 조합이 안 나옵니다(프린트 감속기 한계).</p>" if k != "S" else "")
    req = b["req"] if b else RESULTS[k][0]["req"]
    combo = f'<div class="tw"><table><tr><th>품목</th><th>관절</th><th>수량</th><th>단가</th><th>합</th></tr>{combo_rows(b)}</table></div>' if b else ""
    sections.append(f"""<section id="{k}"><h2>{E(R['title'])}</h2>
<p class="small">가정: 허벅지 {R['thigh']*100:.1f} cm · 정강이 {R['shank']*100:.1f} cm · 발 {R['foot_l']*100:.0f}×{R['foot_w']*100:.0f} cm · 고관절 간격의 절반 {R['hip_half']*100:.1f} cm. {E(R['note'])}.</p>
<h3>가장 싼 조합 ({'국내가' if b and b['price_key']=='price_dom' else '직구 목록가'})</h3>
<p>{summary_line(b)}</p>{combo}{diyline}
<h3>관절별 필요한 힘 (모터 무게 넣고 {b['iters'] if b else '-'}번 다시 계산한 값, N·m)</h3>
<div class="tw"><table><tr><th>관절</th><th>계속</th><th>순간</th><th>고른 모터</th><th>모터가 낼 수 있는 계속/순간</th></tr>{req_table(b, R) if b else ''}</table></div>
<h3>다른 조합과 비교</h3>
<div class="tw"><table><tr><th>모터 계열</th><th>가격 기준</th><th>총액(모터+통신)</th><th>다리 무게</th><th>로봇 무게</th><th>쓴 모터 / 안 되는 이유</th></tr>{results_table(k)}</table></div>
</section>""")

def stage_rows(items):
    def lk(u):
        return '<a href="' + E(u) + '">링크</a>' if u else '-'
    return "".join(f"<tr><td>{E(n)}</td><td>{q}</td><td>{p}</td><td>{lk(u)}</td></tr>" for n, q, p, u in items)

st = {c["id"]: c for c in C}
s1 = [("Feetech STS3215 / ST3215 12V 30kg (12개 + 예비 2개)", 14, f"{won(st['st3215_12']['ali_stat']['min'])}~{won(st['st3215_12']['ali_stat']['max'])} /개 (직구 목록가)", st["st3215_12"]["ali_stat"]["urls"][0]),
      ("Serial Bus Servo Driver Board (DRI0057, 9~12.6V)", 1, won(8910), DM + "16057610"),
      ("3S 리튬폴리머 배터리·12V 전원", 1, "가진 것 쓰기(미조사)", "")]
s2 = [("RobStride 02 (무릎·고관절 시험용)", 1, won(289410) + " (직구 목록가 가운데 " + won(st["rs02"]["price_ali"]) + ")", DM + "16060124"),
      ("RobStride USB-to-CAN 어댑터", 1, won(30030), DM + "16060188"),
      ("24~48V 직류 전원(로봇팔 24V 전원 재사용 가능)", 1, "가진 것", "")]

css = """
:root{--bg:#f4f6fa;--card:#fff;--fg:#1d2433;--mut:#5c667a;--line:#dde3ee;--acc:#1f5fbf;--accbg:#e8f0fc;--ok:#127a3d;--warn:#a65b00}
@media (prefers-color-scheme:dark){:root:not([data-theme=light]){--bg:#12161e;--card:#1b212c;--fg:#e6eaf2;--mut:#a3adc0;--line:#2e3646;--acc:#7fb0ff;--accbg:#1f2b40;--ok:#5fd08e;--warn:#ffb562}}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.65 system-ui,-apple-system,"Noto Sans KR","Malgun Gothic",sans-serif;overflow-x:hidden}
header{background:var(--acc);color:#fff;padding:18px 16px}header h1{margin:0;font-size:1.35rem}header p{margin:4px 0 0;opacity:.9;font-size:.95rem}
main{max-width:980px;margin:0 auto;padding:0 16px 40px}
nav{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0}nav a{display:inline-flex;align-items:center;min-height:42px;padding:0 14px;border-radius:21px;background:var(--card);border:1px solid var(--line);color:var(--acc);text-decoration:none}
h2{font-size:1.25rem;margin:28px 0 8px;padding-bottom:6px;border-bottom:2px solid var(--acc)}h3{font-size:1.05rem;margin:18px 0 6px}
.box{background:var(--accbg);border:2px solid var(--acc);border-radius:12px;padding:14px 16px;margin:16px 0}
.box h2{border:0;margin:0 0 8px;padding:0}.box ul{padding-left:20px;margin:6px 0}.box li{margin:6px 0}
.tw{overflow-x:auto;-webkit-overflow-scrolling:touch;margin:8px 0;border:1px solid var(--line);border-radius:8px;background:var(--card)}
table{border-collapse:collapse;width:100%;min-width:520px;font-size:15px}th,td{padding:8px 10px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}th{background:var(--accbg);white-space:nowrap}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px}
.card{background:var(--card);border:1px solid var(--line);border-radius:12px;overflow:hidden;display:flex;flex-direction:column}
.ph{background:#fff;display:flex;align-items:center;justify-content:center;height:170px}.ph img{max-width:100%;max-height:170px;object-fit:contain}
.noimg{color:#888;font-size:15px}.bd{padding:10px 14px 14px}.bd h4{margin:0 0 4px;font-size:1rem}.bd p{margin:3px 0}
.small{font-size:15px}.muted{color:var(--mut)}.price b{color:var(--acc)}
img{max-width:100%;height:auto}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:42px;padding:0 16px;margin-top:8px;border-radius:8px;background:var(--acc);color:#fff!important;text-decoration:none}
a{color:var(--acc)}.warn{color:var(--warn)}.ok{color:var(--ok)}
.steps{counter-reset:s}.step{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 16px;margin:12px 0}
"""

h = f"""<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>다리 모터 계획</title><style>{css}</style></head><body>
<header><h1>휴머노이드 다리 모터, 어떻게 가장 싸게 살까</h1><p>2026-11-16 조사 · 국내 가격(디바이스마트·알시뱅크) + 알리익스프레스 목록가 · 모터 무게를 로봇 무게에 넣어 다시 계산</p></header>
<main>
<div class="box"><h2>결론 먼저</h2>
<ul>
<li><b>S (40 cm 꼬마)</b>: {summary_line(bS)}<br><span class="small muted">국내에서 살 수 있는 것만 쓰면: {summary_line(bSd)}</span></li>
<li><b>M (75 cm)</b>: {summary_line(bM)}<br><span class="small muted">직구 목록가로 사면: {summary_line(bMa)}</span></li>
<li><b>L (120 cm)</b>: {summary_line(bL)}<br><span class="small muted">직구 목록가로 사면: {summary_line(bLa)}</span></li>
<li><b>자작 QDD(드론·롤러 모터 + 프린트 감속기)는 추천하지 않습니다.</b> M에서 국내가로는 {summary_line(bMd)} 로 완제품보다 {won(bM['total']-bMd['total'])} 싸지만, 로봇이 {bMd['M']-bM['M']:.1f} kg 무거워지고 관절 8개를 직접 만들어야 합니다(첫 관절에 1~2달). 직구 완제품({won(bMa['total'])})이 더 쌉니다. L에서는 자작 관절이 무릎 힘을 못 냅니다.</li>
</ul>
<h3>지금 살 것 (1단계, 걷기 배우기)</h3>
<p>Feetech STS3215(12V, 30kg·cm) <b>14개</b>(12개 + 예비 2) + 서보 드라이버 보드 1개(8,910원, 11-16 조회 가격). 직구 목록가 가운데 값으로 약 <b>{won(14*st['st3215_12']['price_ali']+8910)}</b> (목록 범위 개당 {won(st['st3215_12']['ali_stat']['min'])}~{won(st['st3215_12']['ali_stat']['max'])}). 계산상으로는 더 싼 7.4V판(19kg·cm)도 되지만 무릎 순간 힘 여유가 15%뿐입니다. 개당 약 1만 원 더 주고 12V판을 사면 여유가 약 80%로 늘어납니다. 디바이스마트에는 이 서보가 없어 직구(알리)로만 확인됐습니다. 이 서보는 로봇팔 탄창용으로 이미 계획한 ST3215와 같은 통신이라 코드도 같이 씁니다.</p>
<p class="small warn">알리 가격은 검색 목록에 나온 "가장 싼 옵션" 값입니다. 옵션(7.4V/12V, 기어비, 브래킷 포함)마다 값이 달라서 장바구니에 넣기 전에 옵션 이름에 <b>12V · 30KG(C018)</b>이 있는지 꼭 확인하세요. 배송비 별도, 150달러 넘으면 관세·부가세가 붙을 수 있습니다.</p>
</div>
<nav><a href="#how">계산 방법</a><a href="#S">S 40cm</a><a href="#M">M 75cm</a><a href="#L">L 120cm</a><a href="#stages">단계별 구매</a><a href="#cands">후보 전체</a><a href="#unk">확인 못 한 것</a></nav>

<section id="how"><h2>계산 방법 (쉽게)</h2>
<ul>
<li>로봇 무게 = 몸통(가정값) + 다리 틀 + <b>모터 무게 전부</b>. 모터를 고르면 무게가 바뀌니, 필요한 힘을 다시 계산하고 모터를 다시 고르기를 바뀌지 않을 때까지 되풀이했습니다.</li>
<li><b>무릎</b>: 한 발로 서서 무릎을 45° 굽혀 버티는 힘 = "계속" 힘. 60° 굽힌 상태의 2배 = "순간" 힘(걷다가 발 디딤·착지).</li>
<li><b>고관절 피치</b> = 무릎의 70~80%. <b>고관절 롤</b> = 로봇무게 × 고관절 간격 절반(계속 0.7배, 순간 2배). <b>고관절 요</b> = 무릎의 15~30%. <b>발목</b> = 로봇무게 × 발 길이(폭)의 20%(계속) / 50%(순간).</li>
<li>모터가 낼 수 있는 힘은 깎아서 봤습니다. 완제품: 계속 = <b>정격 × 0.6</b>(출력물 속에서 열이 덜 빠짐), 순간 = 피크 × 0.7. 버스 서보: 계속 = 정지토크 × 0.3, 순간 = 정지토크 × 0.7. 자작: 프린트 감속기 한계(계속 12, 순간 27 N·m)도 넘지 않게.</li>
<li>자작 관절값 = 모터 + XDrive V3.6 반 개(2축 보드로 추정, 74,800원) + AS5047P 엔코더 35,500원 + 베어링·볼트·필라멘트 3만 원(어림). 드라이버 가격은 foc 조사(11-16) 값입니다. ODrive Micro(158,100원)를 쓰면 관절마다 약 8만 원 더 듭니다.</li>
<li>총액 = 모터 + PC와 잇는 통신 어댑터(큰 로봇은 다리마다 하나씩). <b>배터리·전원·배선·몸체 재료·예비품은 빠져 있습니다.</b></li>
<li>한 회사 모터만 쓰면 통신 방식이 하나라 초보에게 쉽습니다. 섞는 조합도 같이 계산했습니다. <b>M 국내 최저 조합은 4가지 모터(CubeMars·Damiao·RobStride 2종)를 섞어서 통신 방식이 3가지</b>가 됩니다. 한 회사로만 하면 CubeMars AK45-36 10개(308만 원, 24V 하나)가 가장 단순하지만 36:1이라 넘어질 때 기어 충격이 크고 느립니다(정격 40 rpm).</li>
</ul></section>
{''.join(sections)}

<section id="stages"><h2>단계별로 살 것</h2>
<div class="step"><h3>1단계 — 가장 싸게 걷기 배우기 (S, 40 cm)</h3>
<div class="tw"><table><tr><th>품목</th><th>수량</th><th>가격</th><th>링크</th></tr>{stage_rows(s1)}</table></div>
<p class="small">할 일: 다리 6관절 × 2 꼬마 이족을 출력물로 만들고 한 발 서기 → 제자리 걸음 → 걷기. 걷기 제어(무게중심, 자세 센서)는 여기서 다 배웁니다. 넘어져도 싸게 고칩니다.</p></div>
<div class="step"><h3>2단계 — 큰 관절 1개 시험</h3>
<div class="tw"><table><tr><th>품목</th><th>수량</th><th>가격</th><th>링크</th></tr>{stage_rows(s2)}</table></div>
<p class="small">할 일: 무릎 하나를 만들어 추를 달고 30분 버티며 온도 재기(목표: 정격의 60%에서 70 ℃ 아래). 여기서 "정격×0.6" 가정이 맞는지 확인한 뒤 3단계 수량을 삽니다. RobStride 02는 M 크기 다리의 작은 관절 후보이기도 해서 버리는 돈이 아닙니다.</p></div>
<div class="step"><h3>3단계 — 본 다리 (M 75 cm 권장)</h3>
<p>{summary_line(bM)}</p>
<p class="small">직구 목록가로 사면: {summary_line(bMa)}. L(120 cm)은 {summary_line(bL)}라서 처음 만드는 다리로는 무겁고 비쌉니다(넘어지면 위험). M에서 걷게 된 다음 생각하세요.</p></div>
</section>

<section id="cands"><h2>후보 전체 (사진·가격·사양)</h2>
<p class="small muted">"계산에 쓴 값"은 위에서 말한 대로 깎은 값입니다. 국내가는 디바이스마트(오늘 수집 자료)·알시뱅크 값입니다.</p>
<div class="grid">{cand_cards()}</div></section>

<section id="unk"><h2>확인 못 한 것</h2>
<ul>
<li>디바이스마트가 오늘 저녁 접속이 막혀(연결 시간 초과) <b>새로 검색하지 못했고</b>, 오늘 낮에 다른 조사(motors 폴더)가 모아 둔 목록·가격을 썼습니다. RobStride 03/04/06, Damiao 4340P 가격도 그 목록 값입니다.</li>
<li>디바이스마트 목록에 <b>Feetech ST3215/STS3215/STS3250, Xiaomi CyberGear, Damiao 6006/8006/8009, Steadywin, Unitree GO-M8010은 없었습니다</b>(국내가 없음).</li>
<li>알리익스프레스: 검색 목록 가격만 얻었고 상품 페이지(옵션별 가격)는 열리지 않았습니다. 목록 가격은 가장 싼 옵션 값이라 실제 모터 본체 값과 다를 수 있습니다. 너무 싸거나 비싼 값(부품·묶음으로 보이는 것)은 뺐습니다. 배송비·관세 미포함.</li>
<li>RobStride·CubeMars·Damiao 공식몰: 자바스크립트로만 그려져 가격을 못 읽었습니다(직구 가격 확인 실패).</li>
<li>Steadywin GIM8108: 알리 목록가가 3.9만~52만 원으로 옵션(모터만/드라이버 포함)에 따라 너무 달라 계산에서 뺐습니다.</li>
<li>기억으로 넣은 사양(표시함): RobStride 04·06 정격·무게, Damiao 4340P·6006·8006·8009 피크·무게, CubeMars AK70/AK10/AK80-64 토크, STS3250 무게. 사기 전 상품 사양서로 확인하세요.</li>
<li>로봇 몸통 무게·다리 길이는 가정값입니다. 피부(실리콘)를 입히면 L은 3~4 kg 더 무거워지고 결과가 달라집니다.</li>
<li>Hiwonder 서보용 PC 연결 보드의 국내 가격은 못 찾았습니다.</li>
<li>모터뱅크(11-16 조회): MSA4-5371(220,000원, RS-485 19200bps)·MSAC-5371(CAN판 264,000원)은 드라이버·멀티턴 엔코더가 다 들어 있어 좋아 보이지만 순간 토크와 토크 모드가 확인되지 않아 계산에서 뺐습니다. 9:1 프린트 감속이면 계속 약 7.3 N·m(어림). GSA56-2425(317,900원, 3/7 N·m)는 같은 힘의 RobStride 00·Damiao 4310보다 비싸서 뽑히지 않았습니다. BL5283은 PU 타이어가 붙어 나오는 롤러 모터라 벗겨내야 하고, 토크는 어림값입니다.</li>
<li>XDrive V3.6(149,600원)이 2축 보드라는 것은 추정입니다(사양 확인 필요).</li>
<li>M 직구 최저 조합의 RobStride 06 정격 토크(11 N·m)와 무게(620 g)는 기억값입니다. 이 값이 틀리면 M 직구 조합이 바뀝니다.</li>
</ul>
<p class="small muted">원자료: <a href="candidates.tsv">candidates.tsv</a> · <a href="sizing.json">sizing.json</a> · <a href="best.json">best.json</a> · raw/ 폴더(검색 결과) · tools/plan.py(이 페이지를 만든 계산)</p>
</section>
</main></body></html>"""
open(os.path.join(HERE, "index.html"), "w", encoding="utf-8").write(h)

for k in ("S", "Sd", "M", "Ma", "L", "La"):
    print(k, re.sub("<[^>]+>", "", summary_line(BEST[k])))
for k in ROBOTS:
    for r in RESULTS[k]:
        print(k, fam_name(r["fams"]), r["price_key"], (won(r["total"]), round(r["leg_mass"], 2), round(r["M"], 2)) if r["ok"] else ("X", r["bad"], round(r["M"], 1)))
