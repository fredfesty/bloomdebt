// Boss portraits: node tools/bosses.mjs out.jpg n[:seconds[:break]] ... ; break removes that many outer parts first
import { open } from './shot.mjs'; import { execFileSync } from 'node:child_process'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
const [out, ...S] = process.argv.slice(2), g = await open({ query: 'test=1&q=high', w: 960, h: 540 }), files = [];
for (const s of S) { const [n, sec = 5, br = 0] = s.split(':').map(Number); await g.eval(`KX.visit(${n},{cam:300,god:1,kit:{w:{stapler:1}}});KX.w.cam=KX.w.pcam=KX.w.L.end-.5;KX.w.next=999;KX.run(5);(()=>{const b=KX.w.boss;let k=${br};for(const p of b.parts)if(k>0&&!p.shut&&!(p.core&&b.parts.filter(q=>q.core).length<2)){b.hit(p,1e5,0,0);k--;}for(const p of b.parts)if(p.hp>0)p.hp=p.max=1e6})();KX.run(${sec});KX.play(.6,15)`); const p = join(tmpdir(), `b_${process.pid}_${files.length}.png`); await g.shot(p); files.push(p); }
const l = g.logs.filter(q => !/GPU stall/.test(q)); if (l.length) console.log(l.slice(0, 6).join('\n').slice(0, 2500)); g.close();
execFileSync('python3', ['-c', `import sys
from PIL import Image
fs=sys.argv[2:]; ims=[Image.open(f).convert('RGB') for f in fs]; n=min(len(ims),2); w,h=ims[0].size; S=Image.new('RGB',(w*n,h*((len(ims)+n-1)//n)))
for i,im in enumerate(ims): S.paste(im,((i%n)*w,(i//n)*h))
S.save(sys.argv[1],quality=90)`, out, ...files]); process.exit(0);
