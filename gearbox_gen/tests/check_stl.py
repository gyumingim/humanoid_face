import re, html, json, base64, struct, sys, math
from collections import Counter
s = open(sys.argv[1]).read()
R = json.loads(html.unescape(re.search(r'<pre id="out">(.*?)</pre>', s, re.S).group(1)))
bad = [r for r in R if not r['pass']]
print('JS tests:', len(R) - len(bad), 'pass /', len(R))
for r in bad: print('  FAIL', r['name'], r['info'][:400])
summ = [r for r in R if r['name'] == 'summary'][0]['info']
print('summary', summ[:400])
E = json.loads(html.unescape(re.search(r'<pre id="stl">(.*?)</pre>', s, re.S).group(1)))
ex = E['expect']
def parse(b):
    d = base64.b64decode(b); n = struct.unpack('<I', d[80:84])[0]
    assert len(d) == 84 + 50 * n, 'size mismatch'
    tris = []
    for i in range(n):
        v = struct.unpack('<12f', d[84 + 50*i: 84 + 50*i + 48])
        tris.append((v[3:6], v[6:9], v[9:12]))
    return tris
def stats(tris):
    pts = [p for t in tris for p in t]
    mn = [min(p[k] for p in pts) for k in range(3)]; mx = [max(p[k] for p in pts) for k in range(3)]
    # 닫힘 검사: 무방향 변이 짝수 번 나오는지 (겹친 껍질 여러 개도 짝수)
    q = lambda p: tuple(round(c, 4) for c in p)
    E2 = Counter()
    for a, b, c in tris:
        for u, v in ((a, b), (b, c), (c, a)):
            E2[tuple(sorted((q(u), q(v))))] += 1
    odd = sum(1 for k, v in E2.items() if v % 2)
    vol = sum((a[0]*(b[1]*c[2]-b[2]*c[1]) - a[1]*(b[0]*c[2]-b[2]*c[0]) + a[2]*(b[0]*c[1]-b[1]*c[0])) for a, b, c in tris) / 6
    return mn, mx, odd, vol
m = ex['m']
expect = {
  'sun': ('선기어 이끝 지름', lambda mn, mx: (mx[0]-mn[0], m*(ex['Zs']+2))),
  'planet': ('유성 이끝 지름 / 두께', lambda mn, mx: ((mx[0]-mn[0], mx[2]-mn[2]), (m*(ex['Zp']+2), ex['T']))),
  'ring': ('링 높이 / 원 지름(y방향)', lambda mn, mx: ((mx[2]-mn[2], mx[1]-mn[1]), (ex['ringH'], 2*ex['Rh']))),
  'hemi': ('반구 지름 / 높이', lambda mn, mx: ((mx[0]-mn[0], mx[2]-mn[2]), (ex['Db'], ex['Db']/2))),
  'raceOut': ('출력 프린트 베어링 바깥 레이스 OD / 반폭', lambda mn, mx: ((mx[0]-mn[0], mx[2]-mn[2]), (ex['obOD'], ex['obW']/2))),
}
for k, v in E.items():
    if k == 'expect': continue
    t = parse(v['b64']); mn, mx, odd, vol = stats(t)
    line = f"{k:12s} 삼각형 {len(t):6d}  크기 {mx[0]-mn[0]:.2f}×{mx[1]-mn[1]:.2f}×{mx[2]-mn[2]:.2f}  zmin {mn[2]:.3f}  열린변 {odd}  부피 {vol/1000:.1f}cm³"
    if k in expect:
        name, f = expect[k]; got, want = f(mn, mx)
        gl = got if isinstance(got, tuple) else (got,); wl = want if isinstance(want, tuple) else (want,)
        okk = all(abs(g - w) < 0.15 for g, w in zip(gl, wl))
        line += f"\n   {name}: 실제 {', '.join(f'{g:.2f}' for g in gl)} / 기대 {', '.join(f'{w:.2f}' for w in wl)} → {'OK' if okk else 'MISMATCH'}"
    print(line)

# 파이썬으로 같은 식 재구현: 조립 조건·감속비·인접 간섭
def combo(Zs, Zp, N, m, clr=1.0):
    Zr = Zs + 2*Zp; a = m*(Zs+Zp)/2
    return dict(Zr=Zr, ratio=1+Zr/Zs, asm=(Zs+Zr) % N == 0, gap=2*a*math.sin(math.pi/N) - m*(Zp+2))
cases = [((12,24,3,1), (60,6.0,True)), ((13,24,3,1), (61,1+61/13,False)), ((20,20,4,1),(60,4.0,True))]
for (Zs,Zp,N,mm),(Zr,ratio,asm) in cases:
    c = combo(Zs,Zp,N,mm); print('py combo', (Zs,Zp,N), c['Zr']==Zr and abs(c['ratio']-ratio)<1e-9 and c['asm']==asm, f"gap={c['gap']:.2f}")
print('py 인접간섭 12/40 N5:', combo(12,40,5,1)['gap'] < 1.0)
