#!/usr/bin/env node
// 사용법: node gen.mjs [params.json] [출력폴더]
//   params.json 은 lib/design.js 의 DEFAULTS 와 같은 모양(바꿀 것만 써도 됨). 없으면 기본값.
//   출력폴더(기본 ./out)에 부품별 STL + design.json(계산 결과) 저장. npm 설치 필요 없음.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { designAll } from './lib/design.js';
import { stlBinary } from './lib/geom.js';

const [, , pfile, outDir = 'out'] = process.argv;
const params = pfile ? JSON.parse(readFileSync(pfile, 'utf8')) : {};
const t0 = Date.now();
const C = designAll(params);
if (C.error) { console.error('오류:', C.error); process.exit(1); }
mkdirSync(outDir, { recursive: true });
for (const p of C.parts) {
  if (!p.printable || !p.print) continue;
  const f = `${outDir}/${p.key}_x${p.qty}.stl`;
  writeFileSync(f, stlBinary(p.print, p.key));
  console.log(`${f}  (${p.name}, ${p.print.length / 9} 삼각형)`);
}
const summary = { ratio: C.ratio, Zs: C.Zs, Zp: C.Zp, Zr: C.Zr, perf: C.perf, strength: C.strength, layout: C.L, planetBearing: { ...C.pb, printed: undefined, spec: undefined }, outputBearing: { ...C.ob, printed: undefined, spec: undefined }, bom: C.bom, warnings: C.W, mass: C.mass };
writeFileSync(`${outDir}/design.json`, JSON.stringify(summary, null, 1));
console.log(`감속비 ${C.ratio.toFixed(2)}:1 (선${C.Zs}/유성${C.Zp}/링${C.Zr}), 관절 피크 ${C.perf.joint.peak.toFixed(1)} N·m, ${Date.now() - t0} ms`);
for (const w of C.W) console.log(`[${w.lv}] ${w.t}`);
