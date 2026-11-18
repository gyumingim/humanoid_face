// bench_fw.ino — 수제 모터 시험대 펌웨어 (ESP32, Arduino 코어 2.x / 3.x)
//
// 하는 일
//  1) 안전 차단: 릴레이/MOSFET 모듈은 ESP32가 "계속 켜 줘야" 닫힘(HIGH = 전원 연결).
//     끊는 조건: 코일 NTC 3개 중 최고값 ≥ 정지 값, 받침면 NTC ≥ 정지 값, NTC 단선/합선,
//     시험 시간 초과, PC 신호 끊김(3초), ESP32 멈춤(워치독 2초 → 리셋 → 핀 LOW → 끊김).
//     끊으면 부저가 RESET 명령을 받을 때까지 울림.
//  2) NTC 4채널 기록 (코일 A-B, B-C, C-A + 받침면). 10k B3950, NTC는 3.3 V 쪽, 2.2k는 GND 쪽.
//  3) HX711 로드셀 (라이브러리 없이 직접 읽음).
//  4) 역기전력 주파수: LM393 비교기 출력 → GPIO27 상승 에지 세기.
//
// 외부 라이브러리 없음 (Preferences, esp_task_wdt 는 ESP32 코어에 들어 있음).
// 직렬 통신 규약: ../../PROTOCOL.md  (115200 bps, 줄 끝 \n)

#include <Arduino.h>
#include <Preferences.h>
#include <esp_task_wdt.h>
#include <math.h>

// ───── 핀 ─────
const int PIN_NTC[4] = {32, 33, 34, 35};  // ADC1 만 씀 (A-B, B-C, C-A, 받침면)
const int PIN_RELAY = 26;                  // HIGH = 닫힘(전원 연결). 외부 10k 풀다운 필수
const int PIN_BUZZ = 25;                   // 능동 부저, HIGH = 울림
const int PIN_LED = 2;                     // 켜짐 = ARMED
const int PIN_HX_DOUT = 16;
const int PIN_HX_SCK = 17;
const int PIN_BEMF = 27;                   // LM393 출력(오픈 컬렉터) + 10k 풀업 3.3 V

// ───── NTC ─────
const float R_FIXED = 2200.0f, R25 = 10000.0f, BETA = 3950.0f, VCC_MV = 3300.0f;
const float V_OPEN_MV = 100.0f;    // 이보다 낮으면 NTC 선 끊김 (-15 ℃보다 차갑게 읽힘)
const float V_SHORT_MV = 3000.0f;  // 이보다 높으면 합선 쪽 (약 145 ℃ 이상)

// ───── 넘을 수 없는 한계 (PC가 더 높게 보내면 거절) ─────
const float COIL_STOP_CEIL = 80.0f;     // N42SH 정지 85 ℃ − 5 (사양서 12장)
const float BASE_STOP_CEIL = 55.0f;     // 받침면 정지(열 시험 통과 뒤) 55 ℃
const uint32_t TIMEOUT_CEIL_S = 6000;   // 100분 (절차서 M5 예)
const float DEF_COIL_STOP = 65.0f;      // N52·성적서 전: 정지 70 − 5
const float DEF_BASE_STOP = 50.0f;      // 받침면 정지 50 (첫 시험)
const uint32_t HOST_TIMEOUT_MS = 3000;  // PC 신호가 이만큼 없으면 끊음 (ARMED 일 때)
const float COLD_SPREAD = 5.0f;         // ARM 할 때 NTC 4개가 서로 5 ℃ 안 (실온 ±5 ℃ 규칙)
const int FAULT_SAMPLES = 2;            // 연속 2번(약 100 ms) 나쁘면 끊음

enum State { ST_SAFE, ST_ARMED, ST_TRIPPED };
const char *STATE_NAME[] = {"SAFE", "ARMED", "TRIPPED"};

State state = ST_SAFE;
float tC[4] = {NAN, NAN, NAN, NAN};
int fault[4] = {0, 0, 0, 0};  // 0 정상, 1 단선, 2 합선
int badCount = 0;
float coilStop = DEF_COIL_STOP, baseStop = DEF_BASE_STOP;
uint32_t armMs = 0, timeoutMs = 0, lastHostMs = 0, lastSampleMs = 0, lastTeleMs = 0, rateMs = 500;
uint32_t lastHxMs = 0;
float grams = NAN;
long hxOffset = 0;
float hxScale = 1.0f;  // count / g
Preferences prefs;
String line;

// ───── 역기전력 에지 ─────
volatile uint32_t bemfCount = 0, bemfFirstUs = 0, bemfLastUs = 0;
portMUX_TYPE mux = portMUX_INITIALIZER_UNLOCKED;

void IRAM_ATTR bemfIsr() {
  uint32_t t = micros();
  if (bemfCount > 0 && (t - bemfLastUs) < 150) return;  // 떨림 거르기 (최대 약 6.6 kHz)
  if (bemfCount == 0) bemfFirstUs = t;
  bemfLastUs = t;
  bemfCount++;
}

float takeHz() {
  portENTER_CRITICAL(&mux);
  uint32_t n = bemfCount, a = bemfFirstUs, b = bemfLastUs;
  bemfCount = 0;
  portEXIT_CRITICAL(&mux);
  if (n < 2 || b == a) return 0.0f;
  return (n - 1) * 1e6f / (float)(b - a);
}

// ───── HX711 ─────
bool hxRead(long &out) {
  if (digitalRead(PIN_HX_DOUT)) return false;  // 아직 준비 안 됨
  long v = 0;
  portENTER_CRITICAL(&mux);
  for (int i = 0; i < 24; i++) {
    digitalWrite(PIN_HX_SCK, HIGH); delayMicroseconds(1);
    v = (v << 1) | digitalRead(PIN_HX_DOUT);
    digitalWrite(PIN_HX_SCK, LOW); delayMicroseconds(1);
  }
  digitalWrite(PIN_HX_SCK, HIGH); delayMicroseconds(1);  // 25번째 = 채널 A, 이득 128
  digitalWrite(PIN_HX_SCK, LOW); delayMicroseconds(1);
  portEXIT_CRITICAL(&mux);
  if (v & 0x800000) v |= ~0xFFFFFFL;  // 부호 확장
  out = v;
  return true;
}

bool hxAverage(int n, long &out) {
  long long sum = 0; int got = 0;
  uint32_t t0 = millis();
  while (got < n && millis() - t0 < 2000) {
    long v;
    if (hxRead(v)) { sum += v; got++; }
    esp_task_wdt_reset();
    delay(2);
  }
  if (got == 0) return false;
  out = (long)(sum / got);
  return true;
}

// ───── NTC ─────
float readNtc(int ch, int &flt) {
  uint32_t mv = 0;
  for (int i = 0; i < 8; i++) mv += analogReadMilliVolts(PIN_NTC[ch]);
  float v = mv / 8.0f;
  if (v < V_OPEN_MV) { flt = 1; return NAN; }
  if (v > V_SHORT_MV) { flt = 2; return NAN; }
  flt = 0;
  float r = R_FIXED * (VCC_MV / v - 1.0f);  // NTC 저항 (옴)
  return 1.0f / (1.0f / 298.15f + logf(r / R25) / BETA) - 273.15f;
}

// ───── 동작 ─────
void relayWrite() { digitalWrite(PIN_RELAY, state == ST_ARMED ? HIGH : LOW); digitalWrite(PIN_LED, state == ST_ARMED); }

void trip(const char *reason, float val) {
  state = ST_TRIPPED;
  relayWrite();  // 먼저 끊고 나서 알림
  Serial.printf("E,%lu,TRIP,%s,%.1f\n", (unsigned long)millis(), reason, val);
}

void checkSafety() {
  if (state != ST_ARMED) return;
  uint32_t now = millis();
  bool bad = false; char why[24] = ""; float val = NAN;
  for (int i = 0; i < 4; i++) {
    if (fault[i]) { bad = true; snprintf(why, sizeof why, "%s%d", fault[i] == 1 ? "NTC_OPEN" : "NTC_SHORT", i + 1); val = i + 1; break; }
  }
  if (!bad) {
    for (int i = 0; i < 3; i++) if (tC[i] >= coilStop) { bad = true; snprintf(why, sizeof why, "OVERTEMP_COIL%d", i + 1); val = tC[i]; break; }
  }
  if (!bad && tC[3] >= baseStop) { bad = true; snprintf(why, sizeof why, "OVERTEMP_BASE"); val = tC[3]; }
  if (bad) { if (++badCount >= FAULT_SAMPLES) trip(why, val); }
  else badCount = 0;
  if (state == ST_ARMED && now - armMs >= timeoutMs) trip("TIMEOUT", (now - armMs) / 1000.0f);
  if (state == ST_ARMED && now - lastHostMs >= HOST_TIMEOUT_MS) trip("HOST_LOST", (now - lastHostMs) / 1000.0f);
}

void printStatus() {
  Serial.printf("S,%lu,%s,coil_stop=%.1f,base_stop=%.1f,timeout_s=%lu,rate_ms=%lu,hx_offset=%ld,hx_scale=%.4f\n",
                (unsigned long)millis(), STATE_NAME[state], coilStop, baseStop, (unsigned long)(timeoutMs / 1000),
                (unsigned long)rateMs, hxOffset, hxScale);
}

void handle(String cmd) {
  cmd.trim();
  if (!cmd.length()) return;
  lastHostMs = millis();  // 어떤 명령이든 PC가 살아 있다는 뜻
  char buf[96];
  cmd.toCharArray(buf, sizeof buf);
  char *tok = strtok(buf, " ");
  String c = String(tok); c.toUpperCase();
  if (c == "PING") { Serial.println("OK PING"); return; }
  if (c == "STATUS") { printStatus(); return; }
  if (c == "DISARM") {
    if (state == ST_ARMED) { state = ST_SAFE; relayWrite(); Serial.printf("E,%lu,SAFE,DISARM,0\n", (unsigned long)millis()); }
    Serial.println("OK DISARM"); return;
  }
  if (c == "RESET") {
    if (state == ST_TRIPPED) { state = ST_SAFE; relayWrite(); digitalWrite(PIN_BUZZ, LOW); Serial.printf("E,%lu,RESET,0,0\n", (unsigned long)millis()); }
    Serial.println("OK RESET"); return;
  }
  if (c == "ARM") {
    if (state == ST_TRIPPED) { Serial.println("ERR ARM TRIPPED_RESET_FIRST"); return; }
    char *a = strtok(NULL, " "), *b = strtok(NULL, " "), *d = strtok(NULL, " ");
    uint32_t to = a ? strtoul(a, NULL, 10) : 0;
    float cs = b ? atof(b) : DEF_COIL_STOP, bs = d ? atof(d) : DEF_BASE_STOP;
    if (to == 0 || to > TIMEOUT_CEIL_S) { Serial.println("ERR ARM BAD_TIMEOUT"); return; }
    if (cs <= 0 || cs > COIL_STOP_CEIL) { Serial.println("ERR ARM COIL_STOP_TOO_HIGH"); return; }
    if (bs <= 0 || bs > BASE_STOP_CEIL) { Serial.println("ERR ARM BASE_STOP_TOO_HIGH"); return; }
    float lo = 1e9, hi = -1e9;
    for (int i = 0; i < 4; i++) {
      if (fault[i] || isnan(tC[i])) { Serial.printf("ERR ARM NTC%d_FAULT\n", i + 1); return; }
      lo = min(lo, tC[i]); hi = max(hi, tC[i]);
    }
    if (hi - lo > COLD_SPREAD) { Serial.println("ERR ARM NOT_COLD"); return; }
    if (max(max(tC[0], tC[1]), tC[2]) >= cs || tC[3] >= bs) { Serial.println("ERR ARM ALREADY_HOT"); return; }
    coilStop = cs; baseStop = bs; timeoutMs = to * 1000UL; armMs = millis(); badCount = 0;
    state = ST_ARMED; relayWrite();
    Serial.printf("E,%lu,ARMED,%lu,%.1f\n", (unsigned long)millis(), (unsigned long)to, cs);
    Serial.println("OK ARM"); return;
  }
  if (c == "RATE") {
    char *a = strtok(NULL, " "); uint32_t r = a ? strtoul(a, NULL, 10) : 0;
    if (r < 100 || r > 5000) { Serial.println("ERR RATE 100..5000"); return; }
    rateMs = r; Serial.println("OK RATE"); return;
  }
  if (c == "TARE") {
    long v; if (!hxAverage(20, v)) { Serial.println("ERR TARE NO_HX711"); return; }
    hxOffset = v; prefs.putLong("off", hxOffset); Serial.println("OK TARE"); return;
  }
  if (c == "CAL") {
    char *a = strtok(NULL, " "); float g = a ? atof(a) : 0;
    long v; if (g <= 0) { Serial.println("ERR CAL GRAMS"); return; }
    if (!hxAverage(20, v)) { Serial.println("ERR CAL NO_HX711"); return; }
    if (v == hxOffset) { Serial.println("ERR CAL NO_CHANGE"); return; }
    hxScale = (v - hxOffset) / g; prefs.putFloat("scale", hxScale);
    Serial.printf("OK CAL %.4f\n", hxScale); return;
  }
  if (c == "BEEP") {
    if (state != ST_SAFE) { Serial.println("ERR BEEP NOT_SAFE"); return; }
    digitalWrite(PIN_BUZZ, HIGH); delay(150); digitalWrite(PIN_BUZZ, LOW); Serial.println("OK BEEP"); return;
  }
  Serial.printf("ERR %s UNKNOWN\n", c.c_str());
}

void setup() {
  pinMode(PIN_RELAY, OUTPUT); digitalWrite(PIN_RELAY, LOW);  // 가장 먼저: 끊긴 상태
  pinMode(PIN_BUZZ, OUTPUT); digitalWrite(PIN_BUZZ, LOW);
  pinMode(PIN_LED, OUTPUT); digitalWrite(PIN_LED, LOW);
  pinMode(PIN_HX_SCK, OUTPUT); digitalWrite(PIN_HX_SCK, LOW);
  pinMode(PIN_HX_DOUT, INPUT);
  pinMode(PIN_BEMF, INPUT);  // 외부 풀업
  analogReadResolution(12);
  for (int i = 0; i < 4; i++) analogSetPinAttenuation(PIN_NTC[i], ADC_11db);
  attachInterrupt(digitalPinToInterrupt(PIN_BEMF), bemfIsr, RISING);
  Serial.begin(115200);
  prefs.begin("bench", false);
  hxOffset = prefs.getLong("off", 0);
  hxScale = prefs.getFloat("scale", 1.0f);
#if defined(ESP_ARDUINO_VERSION_MAJOR) && ESP_ARDUINO_VERSION_MAJOR >= 3
  esp_task_wdt_config_t wdt = {.timeout_ms = 2000, .idle_core_mask = 0, .trigger_panic = true};
  esp_task_wdt_reconfigure(&wdt);
#else
  esp_task_wdt_init(2, true);
#endif
  esp_task_wdt_add(NULL);
  lastHostMs = millis();
  Serial.printf("I,%lu,HELLO,bench_fw,1\n", (unsigned long)millis());
}

void loop() {
  esp_task_wdt_reset();
  uint32_t now = millis();
  while (Serial.available()) {
    char ch = Serial.read();
    if (ch == '\n' || ch == '\r') { handle(line); line = ""; }
    else if (line.length() < 90) line += ch;
  }
  if (now - lastSampleMs >= 50) {
    lastSampleMs = now;
    for (int i = 0; i < 4; i++) tC[i] = readNtc(i, fault[i]);
    long raw;
    if (hxRead(raw)) { grams = (raw - hxOffset) / hxScale; lastHxMs = now; }
    else if (now - lastHxMs > 1000) grams = NAN;  // HX711 없음/끊김
    checkSafety();
  }
  if (state == ST_TRIPPED) digitalWrite(PIN_BUZZ, (now / 250) % 2);  // 삐-삐- (RESET 까지)
  relayWrite();  // 매번 다시 씀 (ARMED 일 때만 HIGH)
  if (now - lastTeleMs >= rateMs) {
    float hz = takeHz();
    uint32_t remain = (state == ST_ARMED && timeoutMs > now - armMs) ? (timeoutMs - (now - armMs)) / 1000 : 0;
    char t[4][10];
    for (int i = 0; i < 4; i++) { if (isnan(tC[i])) strcpy(t[i], "nan"); else snprintf(t[i], 10, "%.1f", tC[i]); }
    char g[16];
    if (isnan(grams)) strcpy(g, "nan"); else snprintf(g, 16, "%.1f", grams);
    Serial.printf("D,%lu,%s,%s,%s,%s,%s,%s,%.2f,%d,%lu\n", (unsigned long)now, STATE_NAME[state], t[0], t[1], t[2], t[3], g, hz,
                  state == ST_ARMED ? 1 : 0, (unsigned long)remain);
    lastTeleMs = now;
  }
}
