// Pictures of the menus: node tools/ui.mjs out.jpg [WxH] name...
import { open } from './shot.mjs'; import { execFileSync } from 'node:child_process'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
const [out, size, ...N] = process.argv.slice(2), [w, h] = size.split('x').map(Number), g = await open({ query: 'test=1&q=medium&icons', w, h }), files = [];
const J = { title: 'KX.title();KX.play(1,10,{idle:1})', settings: 'KX.title();KX.play(.4,5,{idle:1});KX.menu.i=2;KX.menu.t=99;KX.frame(.05,{hit:{fire:1}});KX.play(.4,5,{idle:1})', help: 'KX.title();KX.play(.4,5,{idle:1});KX.menu.i=3;KX.menu.t=99;KX.frame(.05,{hit:{fire:1}});KX.play(.4,5,{idle:1})', shop: 'KX.kit={w:{stapler:2,clerks:2,shears:1,darts:1},cash:1380,hull:62,notice:2,brolly:1,lives:2,score:0};KX.G.visit=1;KX.openShop();KX.play(3,8,{idle:1})', buy: 'KX.G.visit=2;KX.openShop();KX.play(1,8,{idle:1});KX.counter.i=5;KX.frame(.05,{hit:{fire:1}});KX.play(.4,5,{idle:1})', slip: 'KX.newGame();KX.play(1.8,10,{idle:1})', pause: 'KX.visit(2,{cam:60,god:1});KX.run(3);KX.play(.3,10);KX.frame(.05,{hit:{pause:1}});KX.play(.4,5,{idle:1})', warn: 'KX.visit(0,{cam:222,god:1});KX.run(1);KX.play(1.6,10)', over: 'KX.visit(1,{cam:60});KX.run(2);KX.kit.lives=0;KX.w.p.inv=0;KX.w.hurt(999,0,0);KX.play(4.2,5,{idle:1})', end: 'KX.visit(7,{cam:60});KX.go("end");KX.play(12,2.5,{idle:1})', win: 'KX.visit(0,{cam:235,god:1});KX.run(6);KX.w.boss.parts.forEach(p=>KX.w.boss.hit(p,1e5,0,0));KX.play(4.6,12)' };
for (const n of N) { await g.eval(J[n]); const p = join(tmpdir(), `u_${process.pid}_${files.length}.png`); await g.shot(p); files.push(p); }
const l = g.logs.filter(q => !/GPU stall/.test(q)); if (l.length) console.log(l.slice(0, 6).join('\n').slice(0, 2500)); g.close();
execFileSync('python3', ['-c', `import sys
from PIL import Image
fs=sys.argv[2:]; ims=[Image.open(f).convert('RGB') for f in fs]; n=min(len(ims),2); w,h=ims[0].size; S=Image.new('RGB',(w*n,h*((len(ims)+n-1)//n)))
for i,im in enumerate(ims): S.paste(im,((i%n)*w,(i//n)*h))
S.save(sys.argv[1],quality=90)`, out, ...files]); process.exit(0);
