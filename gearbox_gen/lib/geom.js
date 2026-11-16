// geom.js — 순수 기하 도구 (DOM·외부 라이브러리 없음). 브라우저와 node 둘 다에서 동작.
// 단위: mm. 2D 점 = [x, y]. 메쉬 = 삼각형 좌표를 이어 붙인 일반 배열(삼각형당 9개 숫자).

export const TAU = Math.PI * 2;

// ---------- 2D 다각형 ----------
export function polyArea(p) {
  let a = 0;
  for (let i = 0, n = p.length; i < n; i++) {
    const q = p[i], r = p[(i + 1) % n];
    a += q[0] * r[1] - r[0] * q[1];
  }
  return a / 2;
}
export const ccw = (p) => (polyArea(p) < 0 ? p.slice().reverse() : p);
export const cw = (p) => (polyArea(p) > 0 ? p.slice().reverse() : p);

export function circle(r, n = 64, cx = 0, cy = 0, phase = 0) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const t = phase + (TAU * i) / n;
    out.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]);
  }
  return out;
}
// 구멍 크기에 맞춰 분할 수 결정(작은 구멍은 적게)
export function holeCircle(r, cx = 0, cy = 0) {
  const n = Math.max(16, Math.min(96, Math.round(r * 8)));
  return circle(r, n, cx, cy);
}
export function hexagon(af, cx = 0, cy = 0, phase = 0) {
  const R = af / Math.sqrt(3); // 맞변 거리 af → 꼭짓점 반지름
  return circle(R, 6, cx, cy, phase);
}
export function rotatePts(p, ang, cx = 0, cy = 0) {
  const c = Math.cos(ang), s = Math.sin(ang);
  return p.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]);
}
export function translatePts(p, dx, dy) { return p.map(([x, y]) => [x + dx, y + dy]); }

// 연속 중복점·일직선 점 제거
export function cleanPoly(p, eps = 1e-7) {
  let pts = [];
  for (const q of p) {
    const l = pts[pts.length - 1];
    if (!l || Math.abs(l[0] - q[0]) > eps || Math.abs(l[1] - q[1]) > eps) pts.push(q);
  }
  if (pts.length > 1) {
    const f = pts[0], l = pts[pts.length - 1];
    if (Math.abs(f[0] - l[0]) <= eps && Math.abs(f[1] - l[1]) <= eps) pts.pop();
  }
  let changed = true;
  while (changed && pts.length > 3) {
    changed = false;
    const out = [];
    for (let i = 0, n = pts.length; i < n; i++) {
      const a = pts[(i - 1 + n) % n], b = pts[i], c = pts[(i + 1) % n];
      const cr = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      const len = Math.hypot(c[0] - a[0], c[1] - a[1]) + 1e-12;
      if (Math.abs(cr) / len < 1e-9) { changed = true; continue; }
      out.push(b);
    }
    pts = out;
  }
  return pts;
}

// 원점 기준 방사형(별 모양) 합집합 윤곽: 원점을 품은 볼록 도형들의 합집합.
// shapes: (dx,dy) 방향으로 원점에서 경계까지 거리 함수 목록
export function starUnion(dists, n = 720) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const t = (TAU * i) / n, dx = Math.cos(t), dy = Math.sin(t);
    let r = 0;
    for (const f of dists) r = Math.max(r, f(dx, dy));
    out.push([r * dx, r * dy]);
  }
  return out;
}
export const rayCircle = (R) => () => R;
// 선분(원점→(px,py)) 주위 반지름 w의 경기장 모양까지 광선 거리 (이분법; 원점이 안에 있어야 함)
export function rayStadium(px, py, w) {
  const L2 = px * px + py * py;
  const dist = (x, y) => {
    let t = (x * px + y * py) / L2; t = Math.max(0, Math.min(1, t));
    return Math.hypot(x - t * px, y - t * py);
  };
  return (dx, dy) => {
    let lo = 0, hi = Math.sqrt(L2) + w + 1;
    for (let k = 0; k < 40; k++) {
      const mid = (lo + hi) / 2;
      if (dist(mid * dx, mid * dy) <= w) lo = mid; else hi = mid;
    }
    return lo;
  };
}

// ---------- 삼각분할 (구멍 있는 다각형, 귀 자르기 + 구멍 다리 놓기) ----------
function crossP(a, b, c) { return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); }
function sameP(a, b) { return Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9; }
function inTri(p, a, b, c) { // 경계 포함
  return crossP(a, b, p) >= -1e-12 && crossP(b, c, p) >= -1e-12 && crossP(c, a, p) >= -1e-12;
}

function mergeHoles(outer, holes) {
  let poly = outer.slice();
  const hs = holes.map((h) => {
    let mi = 0;
    for (let i = 1; i < h.length; i++) if (h[i][0] > h[mi][0]) mi = i;
    return { h, mi, mx: h[mi][0] };
  }).sort((a, b) => b.mx - a.mx);
  for (const { h, mi } of hs) {
    const M = h[mi];
    const n = poly.length;
    let best = Infinity, bi = -1;
    for (let i = 0; i < n; i++) {
      const a = poly[i], b = poly[(i + 1) % n];
      if ((a[1] - M[1]) * (b[1] - M[1]) > 0) continue;
      if (a[1] === b[1]) {
        for (const q of [a, b]) if (q[1] === M[1] && q[0] >= M[0] && q[0] < best) { best = q[0]; bi = i; }
        continue;
      }
      // 바깥 윤곽 CCW 기준, 오른쪽으로 쏜 광선이 만나는 '아래→위' 변만 (안쪽에서 바라본 변)
      if (!(a[1] <= M[1] && b[1] >= M[1]) && !(a[1] >= M[1] && b[1] <= M[1])) continue;
      const t = (M[1] - a[1]) / (b[1] - a[1]);
      const x = a[0] + t * (b[0] - a[0]);
      if (x >= M[0] - 1e-12 && x < best) { best = x; bi = i; }
    }
    if (bi < 0) throw new Error('구멍 다리 놓기 실패(구멍이 바깥 윤곽 밖?)');
    const a = poly[bi], b = poly[(bi + 1) % n];
    let cand = a[0] > b[0] ? bi : (bi + 1) % n;
    const I = [best, M[1]], P = poly[cand];
    if (!sameP(I, P)) {
      let bestAng = Infinity, bestD = Infinity;
      for (let j = 0; j < n; j++) {
        const q = poly[j];
        if (q[0] < M[0]) continue;
        const inside = crossP(M, I, P) >= 0 ? inTri(q, M, I, P) : inTri(q, M, P, I);
        if (!inside || sameP(q, M)) continue;
        const ang = Math.abs(q[1] - M[1]) / (q[0] - M[0] + 1e-15);
        const d = Math.hypot(q[0] - M[0], q[1] - M[1]);
        if (ang < bestAng - 1e-12 || (Math.abs(ang - bestAng) <= 1e-12 && d < bestD)) { bestAng = ang; bestD = d; cand = j; }
      }
    }
    const hr = [];
    for (let k = 0; k < h.length; k++) hr.push(h[(mi + k) % h.length]);
    hr.push(M);
    poly = [...poly.slice(0, cand + 1), ...hr, poly[cand], ...poly.slice(cand + 1)];
  }
  return poly;
}

// outer: CCW 또는 CW 상관없음, holes 각각도. 결과: [[a,b,c], ...] (CCW 삼각형)
export function triangulate(outer, holes = []) {
  const o = ccw(cleanPoly(outer));
  const hs = holes.map((h) => cw(cleanPoly(h))).filter((h) => h.length >= 3);
  const poly = hs.length ? mergeHoles(o, hs) : o;
  const n = poly.length;
  const prev = new Int32Array(n), next = new Int32Array(n);
  for (let i = 0; i < n; i++) { prev[i] = (i - 1 + n) % n; next[i] = (i + 1) % n; }
  const tris = [];
  let count = n, i = 0, stall = 0;
  const isEar = (ia, ib, ic) => {
    const a = poly[ia], b = poly[ib], c = poly[ic];
    if (crossP(a, b, c) <= 1e-12) return false;
    const minx = Math.min(a[0], b[0], c[0]), maxx = Math.max(a[0], b[0], c[0]);
    const miny = Math.min(a[1], b[1], c[1]), maxy = Math.max(a[1], b[1], c[1]);
    for (let j = next[ic]; j !== ia; j = next[j]) {
      const p = poly[j];
      if (p[0] < minx || p[0] > maxx || p[1] < miny || p[1] > maxy) continue;
      if (sameP(p, a) || sameP(p, b) || sameP(p, c)) continue;
      if (inTri(p, a, b, c)) return false;
    }
    return true;
  };
  while (count > 3) {
    const a = prev[i], c = next[i];
    if (isEar(a, i, c)) {
      tris.push([poly[a], poly[i], poly[c]]);
      next[a] = c; prev[c] = a; count--; i = c; stall = 0;
    } else {
      i = c; stall++;
      if (stall > count) { // 막힘: 퇴화 꼭짓점 먼저, 없으면 강제로 자름
        let j = i, found = -1;
        for (let k = 0; k < count; k++, j = next[j]) {
          if (Math.abs(crossP(poly[prev[j]], poly[j], poly[next[j]])) < 1e-10) { found = j; break; }
        }
        const r = found >= 0 ? found : i;
        const pa = prev[r], pc = next[r];
        if (found < 0 && crossP(poly[pa], poly[r], poly[pc]) > 0) tris.push([poly[pa], poly[r], poly[pc]]);
        next[pa] = pc; prev[pc] = pa; count--; i = pc; stall = 0;
      }
    }
  }
  if (count === 3) {
    const a = prev[i], c = next[i];
    if (crossP(poly[a], poly[i], poly[c]) > 0) tris.push([poly[a], poly[i], poly[c]]);
  }
  return tris;
}

// ---------- 3D 메쉬 ----------
export function pushTri(m, a, b, c) { m.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); }

// 2D 영역(바깥+구멍)을 z0~z1 로 압출. 닫힌 껍질 하나.
export function extrude(region, z0, z1, m = []) {
  const outer = ccw(cleanPoly(region.outer));
  const holes = (region.holes || []).map((h) => cw(cleanPoly(h)));
  const tris = triangulate(outer, holes);
  for (const [a, b, c] of tris) {
    pushTri(m, [a[0], a[1], z1], [b[0], b[1], z1], [c[0], c[1], z1]); // 윗면
    pushTri(m, [a[0], a[1], z0], [c[0], c[1], z0], [b[0], b[1], z0]); // 아랫면
  }
  for (const loop of [outer, ...holes]) {
    for (let i = 0, n = loop.length; i < n; i++) {
      const p = loop[i], q = loop[(i + 1) % n];
      const p0 = [p[0], p[1], z0], q0 = [q[0], q[1], z0], q1 = [q[0], q[1], z1], p1 = [p[0], p[1], z1];
      pushTri(m, p0, q0, q1); pushTri(m, p0, q1, p1);
    }
  }
  return m;
}

// 층 쌓기: layers = [{region, z0, z1}] → 층마다 닫힌 껍질 (슬라이서가 합침)
export function stack(layers) {
  const m = [];
  for (const L of layers) if (L.z1 - L.z0 > 1e-6) extrude(L.region, L.z0, L.z1, m);
  return m;
}

// 비틀어 압출(헤링본 등): contourAt(k) 대신 각 높이에서 회전각 twist(z)
export function extrudeTwist(region, z0, z1, twist, steps, m = []) {
  const outer = ccw(cleanPoly(region.outer));
  const holes = (region.holes || []).map((h) => cw(cleanPoly(h)));
  const loops = [outer, ...holes];
  const at = (pt, z) => { const a = twist(z), c = Math.cos(a), s = Math.sin(a); return [pt[0] * c - pt[1] * s, pt[0] * s + pt[1] * c, z]; };
  const tris = triangulate(outer, holes);
  for (const [a, b, c] of tris) {
    pushTri(m, at(a, z1), at(b, z1), at(c, z1));
    pushTri(m, at(a, z0), at(c, z0), at(b, z0));
  }
  for (let s = 0; s < steps; s++) {
    const za = z0 + ((z1 - z0) * s) / steps, zb = z0 + ((z1 - z0) * (s + 1)) / steps;
    for (const loop of loops) {
      for (let i = 0, n = loop.length; i < n; i++) {
        const p = loop[i], q = loop[(i + 1) % n];
        const p0 = at(p, za), q0 = at(q, za), q1 = at(q, zb), p1 = at(p, zb);
        pushTri(m, p0, q0, q1); pushTri(m, p0, q1, p1);
      }
    }
  }
  return m;
}

// 회전체: profileAt(theta) → 닫힌 (r,z) 윤곽 (모든 각도에서 점 개수 같음). r=0 점 허용.
export function revolve(profileAt, segs = 96, m = []) {
  const prof = typeof profileAt === 'function' ? profileAt : () => profileAt;
  const rings = [];
  for (let k = 0; k < segs; k++) {
    const t = (TAU * k) / segs, c = Math.cos(t), s = Math.sin(t);
    rings.push(prof(t).map(([r, z]) => [r * c, r * s, z]));
  }
  // 방향: 윤곽이 (r,z) 평면에서 CCW 이면 바깥 법선
  const p0 = prof(0);
  const sgn = polyArea(p0) >= 0 ? 1 : -1;
  const n = p0.length;
  const deg = (a, b, c) => {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
    return x * x + y * y + z * z < 1e-14;
  };
  for (let k = 0; k < segs; k++) {
    const A = rings[k], B = rings[(k + 1) % segs];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const a = A[i], b = A[j], c = B[j], d = B[i];
      // (r,z)에서 i→j 가 CCW 이고 θ 증가 방향 B → 법선 = (j-i) × (θ방향) 이 바깥
      let t1 = [a, d, c], t2 = [a, c, b];
      if (sgn < 0) { t1 = [a, c, d]; t2 = [a, b, c]; }
      if (!deg(...t1)) pushTri(m, ...t1);
      if (!deg(...t2)) pushTri(m, ...t2);
    }
  }
  return m;
}

export function meshVolume(m) {
  let v = 0;
  for (let i = 0; i < m.length; i += 9) {
    const ax = m[i], ay = m[i + 1], az = m[i + 2], bx = m[i + 3], by = m[i + 4], bz = m[i + 5], cx = m[i + 6], cy = m[i + 7], cz = m[i + 8];
    v += ax * (by * cz - bz * cy) - ay * (bx * cz - bz * cx) + az * (bx * cy - by * cx);
  }
  return v / 6;
}
export function meshBounds(m) {
  const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < m.length; i += 3) for (let k = 0; k < 3; k++) { const v = m[i + k]; if (v < mn[k]) mn[k] = v; if (v > mx[k]) mx[k] = v; }
  return { min: mn, max: mx, size: [mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]] };
}
export function transform(m, f) {
  const out = new Array(m.length);
  for (let i = 0; i < m.length; i += 3) { const p = f(m[i], m[i + 1], m[i + 2]); out[i] = p[0]; out[i + 1] = p[1]; out[i + 2] = p[2]; }
  return out;
}
export const translate = (m, dx, dy, dz) => transform(m, (x, y, z) => [x + dx, y + dy, z + dz]);
export function rotateZ(m, a) { const c = Math.cos(a), s = Math.sin(a); return transform(m, (x, y, z) => [x * c - y * s, x * s + y * c, z]); }
// X축으로 180° 뒤집기 (손잡이 방향 유지)
export const flipX = (m) => transform(m, (x, y, z) => [x, -y, -z]);
export function toBed(m) { const b = meshBounds(m); return translate(m, 0, 0, -b.min[2]); }

// ---------- STL / ZIP ----------
export function stlBinary(m, name = 'part') {
  const nt = m.length / 9;
  const buf = new ArrayBuffer(84 + nt * 50);
  const dv = new DataView(buf);
  const head = ('gearbox_gen ' + name).slice(0, 79);
  for (let i = 0; i < head.length; i++) dv.setUint8(i, head.charCodeAt(i) & 0x7f);
  dv.setUint32(80, nt, true);
  let o = 84;
  for (let i = 0; i < m.length; i += 9) {
    const ux = m[i + 3] - m[i], uy = m[i + 4] - m[i + 1], uz = m[i + 5] - m[i + 2];
    const vx = m[i + 6] - m[i], vy = m[i + 7] - m[i + 1], vz = m[i + 8] - m[i + 2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    dv.setFloat32(o, nx, true); dv.setFloat32(o + 4, ny, true); dv.setFloat32(o + 8, nz, true); o += 12;
    for (let k = 0; k < 9; k++) { dv.setFloat32(o, m[i + k], true); o += 4; }
    dv.setUint16(o, 0, true); o += 2;
  }
  return new Uint8Array(buf);
}

const CRC_T = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(u8) { let c = 0xffffffff; for (let i = 0; i < u8.length; i++) c = CRC_T[(c ^ u8[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
// 무압축 ZIP. files = [{name, data:Uint8Array}] (이름은 영문 권장, UTF-8 플래그 사용)
export function zipStore(files) {
  const enc = new TextEncoder();
  const chunks = [], central = [];
  let off = 0;
  for (const f of files) {
    const nm = enc.encode(f.name), crc = crc32(f.data), sz = f.data.length;
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
    h.setUint16(10, 0, true); h.setUint16(12, 0x21, true); h.setUint32(14, crc, true); h.setUint32(18, sz, true); h.setUint32(22, sz, true);
    h.setUint16(26, nm.length, true); h.setUint16(28, 0, true);
    chunks.push(new Uint8Array(h.buffer), nm, f.data);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true);
    c.setUint16(12, 0, true); c.setUint16(14, 0x21, true); c.setUint32(16, crc, true); c.setUint32(20, sz, true); c.setUint32(24, sz, true);
    c.setUint16(28, nm.length, true); c.setUint32(42, off, true);
    central.push(new Uint8Array(c.buffer), nm);
    off += 30 + nm.length + sz;
  }
  const cdSize = central.reduce((s, a) => s + a.length, 0);
  const e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true);
  e.setUint32(12, cdSize, true); e.setUint32(16, off, true);
  const all = [...chunks, ...central, new Uint8Array(e.buffer)];
  const out = new Uint8Array(all.reduce((s, a) => s + a.length, 0));
  let p = 0; for (const a of all) { out.set(a, p); p += a.length; }
  return out;
}
