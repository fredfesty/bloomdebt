// Scenes from play: node tools/cap.mjs out.jpg visit:cam[:sec[:kit]] ... ; kit "full" fits everything
import { open } from './shot.mjs'; import { execFileSync } from 'node:child_process'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
const [out, ...S] = process.argv.slice(2), g = await open({ query: 'test=1&q=high', w: +(process.env.W || 960), h: +(process.env.H || 540) }), files = [], FULL = { w: { stapler: 4, wings: 3, rear: 1, darts: 3, stamp: 2, lamp: 2, shears: 2, clerks: 3, coffee: 2, magnet: 1 }, cash: 1200, hull: 100, notice: 3, brolly: 1, lives: 2, score: 0 }, MID = { ...FULL, w: { stapler: 3, wings: 2, darts: 1, shears: 1 } };
for (const s of S) { const [n, cam, sec = 6, k] = s.split(':'); const r = await g.eval(`KX.visit(${n},${JSON.stringify({ cam: +cam, god: 1, kit: k === 'full' ? FULL : k === 'mid' ? MID : {} })});KX.run(${Math.max(0, sec - .5)});KX.play(.5,20);JSON.stringify([KX.w.cam|0,KX.w.foes.length,KX.w.boss&&KX.w.boss.st])`); console.log(s, r); const p = join(tmpdir(), `c_${process.pid}_${files.length}.png`); await g.shot(p); files.push(p); }
const l = g.logs.filter(q => !/GPU stall/.test(q)); if (l.length) console.log(l.slice(0, 6).join('\n').slice(0, 2500)); g.close();
execFileSync('python3', ['-c', `import sys
from PIL import Image
fs=sys.argv[2:]; ims=[Image.open(f).convert('RGB') for f in fs]; n=min(len(ims),2); w,h=ims[0].size; S=Image.new('RGB',(w*n,h*((len(ims)+n-1)//n)))
for i,im in enumerate(ims): S.paste(im,((i%n)*w,(i//n)*h))
S.save(sys.argv[1],quality=88)`, out, ...files]); process.exit(0);
