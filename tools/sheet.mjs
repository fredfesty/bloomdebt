// Contact sheet of models: node tools/sheet.mjs out.png name[:zoom[:mood]] ...
import { open } from './shot.mjs'; import { execFileSync } from 'node:child_process'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
const [out, ...names] = process.argv.slice(2), g = await open({ query: 'test=1&q=high', w: 480, h: 360 }), files = [], big = +(process.env.VIEWS || 2);
for (const n of names) { const f = n.split(':'); for (const [i, v] of [{ el: 1.5707 }, { el: .75, az: -1.0 }].slice(0, big).entries()) { const r = await g.eval(`JSON.stringify(KX.view(${JSON.stringify({ name: f[0], zoom: +(f[1] || 1.25), mood: f[2] || 'palm', ...v })}))`); const p = join(tmpdir(), `v_${process.pid}_${files.length}.png`); await g.shot(p); files.push(p); } }
if (g.logs.length) console.log(g.logs.slice(0, 6).join('\n').slice(0, 2500)); g.close();
execFileSync('python3', ['-c', `import sys
from PIL import Image
fs=sys.argv[2:]; ims=[Image.open(f).convert('RGB') for f in fs]; n=min(len(ims),int(${process.env.COLS || 4})); w,h=ims[0].size; S=Image.new('RGB',(w*n,h*((len(ims)+n-1)//n)))
for i,im in enumerate(ims): S.paste(im,((i%n)*w,(i//n)*h))
S.save(sys.argv[1])`, out, ...files]); process.exit(0);
