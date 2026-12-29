// The rules of one visit: ship, weapons, tenants, money. Knows nothing about graphics or sound; it only emits events.
import { makeRng, clamp, lerp, sin, cos, atan2, hypot, min, max, floor, PI, TAU, abs, wrapA, sat, approach } from '../core/math.js';
import { maxHull } from './shop.js';
import { makeBoss } from './boss.js';
export const DT = 1 / 60, SCROLL = 3.3, VH = 9.3, VW = 15.6;
export const THRUST = [{ name: 'STEADY', v: 9 }, { name: 'BRISK', v: 12.5 }, { name: 'URGENT', v: 16.5 }];
export const LEVELS = [{ name: 'TRAINEE', hp: .72, bul: .78, rate: .72, dmg: .6, price: .85 }, { name: 'BAILIFF', hp: 1, bul: 1, rate: 1, dmg: 1, price: 1 }, { name: 'MERCILESS', hp: 1.3, bul: 1.22, rate: 1.35, dmg: 1.35, price: 1.15 }];
//            hp, radius, contact damage, dues, score
export const FOES = { spinner: [2, .7, 12, 8, 100], snap: [4, .75, 14, 12, 150], puff: [5, .75, 12, 14, 200], burr: [8, .7, 18, 14, 200], gourd: [70, 1.25, 26, 130, 1500], turret: [14, .8, 14, 32, 400], bramble: [26, .7, 18, 90, 1200], radish: [5, .6, 20, 12, 200], cone: [52, .95, 24, 100, 1200], tumbler: [16, 1.05, 22, 26, 300], pitcher: [80, 1.2, 24, 140, 1600], snowdrop: [9, .85, 14, 18, 250], drift: [7, .8, 14, 16, 200], crate: [6, .7, 0, 0, 100], seed: [1, .35, 8, 0, 20], mini: [6, .7, 14, 8, 80] };
export class World {
  constructor(level, kit, o = {}) {
    this.L = level; this.T = level.T; this.kit = kit; this.D = LEVELS[o.diff ?? 1]; this.diff = o.diff ?? 1; this.thrust = o.thrust ?? 1; this.r = makeRng(o.seed || 7); this.tier = level.n; this.hpk = (1 + .42 * level.n) * this.D.hp;
    this.t = 0; this.cam = 0; this.pcam = 0; this.v = SCROLL; this.foes = []; this.shots = []; this.bul = []; this.items = []; this.events = []; this.waves = {}; this.id = 1; this.next = 0; this.over = false; this.won = false; this.wonT = 0; this.boss = null; this.earned = 0; this.start = kit.cash; this.hits = 0; this.dead = 0; this.combo = 0; this.comboT = 0; this.overtime = 0; this.kills = 0; this.total = 0; this.freeze = 0; this.taken = {}; this.beam = 0;
    this.p = { x: 0, y: -5, px: 0, py: -5, vx: 0, vy: 0, inv: 2.5, alive: true, cd: {}, fire: false, ang: 0, ghost: 0 }; this.drones = [0, 1, 2].map(() => ({ x: 0, y: -8, px: 0, py: -8 })); this.blades = [];
  }
  ev(e, x = 0, y = 0, a = 0, o = null) { this.events.push({ e, x, y, a, o }); }
  // ---------------------------------------------------------------- one step of 1/60 s; y is always relative to the camera
  step(I) {
    if (this.over) return; const dt = DT; this.t += dt; this.pcam = this.cam; const end = this.L.end; if (this.won) this.v = approach(this.v, 9, dt * 4); else if (this.cam >= end) { this.v = 0; if (!this.boss) { this.boss = makeBoss(this, this.L.V.boss); this.ev('bossin', 0, 6); } } else this.v = SCROLL;
    if (!this.warned && this.cam > end - 13) { this.warned = 1; this.ev('warning'); } this.cam += this.v * dt; const mv = this.v * dt;
    const W = this.L.V.waves; while (this.next < W.length && W[this.next][0] < this.cam + 1) this.wave(W[this.next++]);
    this.player(I, dt, mv); this.moveShots(dt); this.moveBullets(dt); for (const f of this.foes) if (!f.dead) this.foe(f, dt, mv); if (this.boss) this.boss.step(dt); this.foes = this.foes.filter(f => !f.dead); this.moveItems(dt, mv);
    if ((this.comboT -= dt) < 0) this.combo = 0; if (this.overtime > 0) this.overtime -= dt; if (this.won) { this.wonT += dt; }
  }
  // distance to the scenery at a screen position
  wall(x, y) { return this.T.dist(x, y + this.cam); }
  player(I, dt, mv) {
    const p = this.p; p.px = p.x; p.py = p.y; if (!p.alive) { this.dead += dt; if (this.dead > 1.7) { if (this.kit.lives > 0) { this.kit.lives--; this.kit.hull = maxHull(this.kit); Object.assign(p, { x: clamp(p.x, -4, 4), y: -6.5, vx: 0, vy: 0, alive: true, inv: 3, ghost: 1.5 }); p.px = p.x; p.py = p.y; this.dead = 0; this.ev('spawn', p.x, p.y); } else this.over = true; } return; }
    if (p.inv > 0) p.inv -= dt; if (p.ghost > 0) p.ghost -= dt; const V = THRUST[this.thrust].v, l = hypot(I.x, I.y), k = l > 1 ? 1 / l : 1, ac = min(1, dt * 15); p.vx += (I.x * k * V - p.vx) * ac; p.vy += (I.y * k * V - p.vy) * ac; p.x += p.vx * dt; p.y += p.vy * dt;
    // scenery pushes the ship aside and scratches the paint
    if (p.ghost <= 0) for (let i = 0; i < 3; i++) { const d = this.wall(p.x, p.y) - .62; if (d < 0) { const n = this.T.normal(p.x, p.y + this.cam); p.x += n[0] * -d; p.y += n[1] * -d; if (i === 0) { p.scr = (p.scr || 0) + dt; if (p.scr > .28) { p.scr = 0; this.hurt(4, p.x - n[0] * .6, p.y - n[1] * .6, 1); } } } }
    p.x = clamp(p.x, -VW, VW); if (p.y < -VH + .9) { p.y = -VH + .9; if (p.ghost <= 0 && this.wall(p.x, p.y) < .45) { this.hurt(15, p.x, p.y, 1); p.ghost = 1.4; } } p.y = min(p.y, VH - 1.2);
    p.fire = !!I.fire && !this.won; if (I.bomb && !p.bombHeld && this.kit.notice > 0 && !this.won) { this.kit.notice--; this.ev('notice', p.x, p.y); this.bul.length = 0; this.noticeT = .5; for (const f of this.foes) if (this.seen(f)) this.damage(f, 45 + 14 * this.tier, f.x, f.y); if (this.boss) this.boss.blast(45 + 14 * this.tier); p.inv = max(p.inv, 1.2); } p.bombHeld = !!I.bomb;
    this.weapons(dt);
  }
  weapons(dt) {
    const p = this.p, w = this.kit.w, haste = (1 + .15 * (w.coffee || 0)) * (this.overtime > 0 ? 1.8 : 1), go = (k, cd) => { p.cd[k] = (p.cd[k] || 0) - dt * haste; if (p.fire && p.cd[k] <= 0) { p.cd[k] = max(p.cd[k] + cd, cd * .5); return true; } if (p.cd[k] < 0) p.cd[k] = 0; return false; }, S = (k, x, y, a, v, dmg, r, o) => this.shots.push(Object.assign({ k, x, y, px: x, py: y, a, vx: cos(a) * v, vy: sin(a) * v, dmg, r, t: 0, hit: null }, o)), U = PI / 2;
    const n = w.stapler; if (go('stapler', .115)) { const heavy = n === 4 ? 1.5 : 1, c = [2, 3, 4, 5][n - 1]; for (let i = 0; i < c; i++) { const q = i - (c - 1) / 2; S('staple', p.x + q * .30, p.y + 1.0 - abs(q) * .14, U - q * (n > 2 ? .035 : .012), 27, heavy, .24); } this.ev('shot', p.x, p.y + 1); }
    if (w.wings && go('wings', .17)) { for (let i = 0; i < w.wings; i++) for (const s of [-1, 1]) S('ring', p.x + s * 1.15, p.y + .3, U - s * (.10 + i * .26), 23, 1.1, .24); this.ev('ring', p.x, p.y); }
    if (w.rear && go('rear', .2)) { S('ring', p.x, p.y - .9, -U, 21, 1.6, .26); if (w.rear > 1) for (const s of [-1, 1]) { S('ring', p.x + s * .9, p.y - .4, -U + s * .9, 21, 1.4, .24); S('ring', p.x + s * 1, p.y, U - s * U, 21, 1.4, .24); } }
    if (w.darts && go('darts', .85)) { for (let i = 0; i < w.darts * 2; i++) { const s = i % 2 ? 1 : -1; S('dart', p.x + s * .7, p.y, U - s * (1.0 + .28 * (i >> 1)), 9, 3.2, .3, { home: 1 }); } this.ev('dart', p.x, p.y); }
    if (w.stamp && go('stamp', .95)) { S('stamp', p.x, p.y + 1.2, U, 15, 10 + 6 * w.stamp, .5 + .14 * w.stamp, { boom: 1.6 + .5 * w.stamp }); this.ev('stamp', p.x, p.y + 1); }
    this.beam = approach(this.beam, w.lamp && p.fire ? 1 : 0, dt * 6); if (w.lamp && this.beam > .5) { const hw = .26 + .13 * w.lamp, d = (9 + 8 * w.lamp) * haste * dt; let top = VH + .6; for (let y = p.y + 1; y < VH + .6; y += .3) if (this.wall(p.x, y) < 0) { top = y; break; } this.beamTop = top; for (const f of this.foes) if (this.seen(f) && f.y > p.y && f.y < top + f.r && abs(f.x - p.x) < f.r + hw) this.damage(f, d, p.x, f.y, 1); if (this.boss) this.boss.beam(p.x, p.y, hw, top, d); }
    const nb = w.shears || 0; p.ang += dt * 4.6; this.blades.length = 0; for (let i = 0; i < nb; i++) { const a = p.ang + i / nb * TAU, x = p.x + cos(a) * 2.1, y = p.y + sin(a) * 2.1; this.blades.push([x, y]); for (const f of this.foes) if (this.seen(f) && hypot(f.x - x, f.y - y) < f.r + .75) this.damage(f, 26 * dt, x, y, 1); if (this.boss) this.boss.touch(x, y, .75, 26 * dt); for (const b of this.bul) if (!b.dead && hypot(b.x - x, b.y - y) < .85) { b.dead = 1; this.ev('snip', b.x, b.y); } }
    const nc = w.clerks || 0, OFF = [[-2.1, -.6], [2.1, -.6], [0, -2.0]]; for (let i = 0; i < 3; i++) { const d = this.drones[i]; d.px = d.x; d.py = d.y; const k = min(1, dt * 7); d.x += (p.x + OFF[i][0] - d.x) * k; d.y += (p.y + OFF[i][1] - d.y) * k; } if (nc && go('clerks', .2)) for (let i = 0; i < nc; i++) { const d = this.drones[i]; S('ring', d.x, d.y + .5, U, 24, 1.5, .24); }
  }
  seen(f) { return !f.dead && f.y < VH + f.r * .6 && f.y > -VH - 1 && abs(f.x) < VW + 2; }
  moveShots(dt) {
    for (const s of this.shots) {
      s.px = s.x; s.py = s.y; s.t += dt; if (s.home && s.t > .12) { let q = null, bd = 1e9; const see = (x, y) => { const d = hypot(x - s.x, y - s.y); if (d < bd) { bd = d; q = [x, y]; } }; for (const f of this.foes) if (this.seen(f) && f.k !== 'crate') see(f.x, f.y); if (this.boss) this.boss.targets(see); if (q) { const d = wrapA(atan2(q[1] - s.y, q[0] - s.x) - s.a); s.a += clamp(d, -8 * dt, 8 * dt); } const v = min(21, 9 + s.t * 22); s.vx = cos(s.a) * v; s.vy = sin(s.a) * v; if (s.t > 2.6) s.dead = 1; }
      s.x += s.vx * dt; s.y += s.vy * dt; if (abs(s.x) > 18 || s.y > VH + 1.4 || s.y < -VH - 1.4) { s.dead = 1; continue; } if (!s.home && this.wall(s.x, s.y) < 0) { s.dead = 1; if (s.boom) this.burst(s); else this.ev('wall', s.x, s.y); continue; }
      let hit = false; for (const f of this.foes) if (!f.dead && f.y < VH + .8 && f.t > .05) { let h = hypot(f.x - s.x, f.y - s.y) < f.r + s.r; if (!h && f.seg) for (const g of f.seg) if (hypot(g[0] - s.x, g[1] - s.y) < .55 + s.r) { h = 1; break; } if (h) { this.damage(f, s.dmg, s.x, s.y); hit = true; break; } } if (!hit && this.boss && this.boss.shot(s)) hit = true; if (hit) { s.dead = 1; if (s.boom) this.burst(s); else this.ev('hit', s.x, s.y, s.dmg); }
    } this.shots = this.shots.filter(s => !s.dead);
  }
  burst(s) { this.ev('burst', s.x, s.y, s.boom); for (const f of this.foes) if (!f.dead && hypot(f.x - s.x, f.y - s.y) < f.r + s.boom) this.damage(f, s.dmg * .6, f.x, f.y); if (this.boss) this.boss.touch(s.x, s.y, s.boom, s.dmg * .5); }
  damage(f, d, x, y, soft = 0) { if (f.dead) return; f.hp -= d; f.flash = 1; if (f.hp <= 0) this.kill(f); }
  kill(f) {
    f.dead = 1; this.kills++; const F = FOES[f.k]; this.combo++; this.comboT = 2.2; this.kit.score += F[4] * (1 + floor(min(this.combo, 50) / 10)); this.ev('boom', f.x, f.y, f.r * (F[0] > 20 ? 1.5 : 1.1), f); if (f.k === 'crate') this.crate(f); else this.pay(f.x, f.y, F[3]);
    if (f.seg) f.seg.forEach((g, i) => { if (i % 2 === 0) this.ev('boom', g[0], g[1], .8, f); });
    if (f.k === 'puff') for (let i = 0; i < 6; i++) this.bullet(f.x, f.y, i / 6 * TAU + .3, 3.4, 'seed'); if (f.k === 'burr') for (let i = 0; i < 8; i++) this.bullet(f.x, f.y, i / 8 * TAU, 4.4, 'thorn');
    const w = this.waves[f.w]; if (w) { w.left--; w.killed++; if (w.left === 0 && w.killed === w.n && w.n > 2) { this.items.push({ k: 'writ', x: f.x, y: f.y, px: f.x, py: f.y, vx: 0, vy: 1.5, t: 0, v: 40 + 6 * w.n + 5 * this.tier }); this.ev('wavedone', f.x, f.y, w.n); } }
  }
  pay(x, y, v) { v = Math.max(1, Math.round(v * .75 / (1 + .12 * this.tier))); let n = clamp(floor(v / 7), 1, 14); const each = v / n; let acc = 0, given = 0; for (let i = 0; i < n; i++) { acc += each; const q = Math.round(acc) - given; given += q; if (!q) continue; const a = this.r() * TAU, s = 1.5 + this.r() * 3.5; this.items.push({ k: 'coin', x, y, px: x, py: y, vx: cos(a) * s, vy: sin(a) * s + 1.5, t: 0, v: q, s: this.r() }); } }
  crate(f) { const need = this.kit.hull < maxHull(this.kit) * .55, q = this.r(), k = need ? (q < .75 ? 'can' : 'over') : q < .30 ? 'can' : q < .62 ? 'over' : q < .80 ? 'post' : 'writ'; this.items.push({ k, x: f.x, y: f.y, px: f.x, py: f.y, vx: 0, vy: 1, t: 0, v: 90 + 12 * this.tier }); }
  moveItems(dt, mv) {
    const p = this.p, m = this.kit.w.magnet || 0, R = [1.9, 4.6, 9][m]; for (const i of this.items) { i.px = i.x; i.py = i.y; i.t += dt; const dx = p.x - i.x, dy = p.y - i.y, d = hypot(dx, dy); if (p.alive && (d < R || this.won) && i.t > .25) { const f = 60 * dt * (this.won ? 1.4 : 1); i.vx += dx / d * f; i.vy += dy / d * f; i.vx *= .93; i.vy *= .93; } else { i.vx *= 1 - 1.6 * dt; i.vy += (-2.1 - i.vy) * dt * 1.6; } i.x += i.vx * dt; i.y += i.vy * dt; const e = VW - .4; if (abs(i.x) > e) { i.x = clamp(i.x, -e, e); i.vx *= -.6; } const wd = this.wall(i.x, i.y); if (wd < .3 && !(d < R)) { const n = this.T.normal(i.x, i.y + this.cam); i.x += n[0] * (.3 - wd) * .5; i.y += n[1] * (.3 - wd) * .5; }
      if (p.alive && d < 1.15) { i.dead = 1; this.pick(i); } if (i.y < -VH - 1.5) i.dead = 1; } this.items = this.items.filter(i => !i.dead);
  }
  pick(i) { const K = this.kit; if (i.k === 'coin' || i.k === 'writ') { K.cash += i.v; this.earned += i.v; K.score += i.v; this.ev(i.k, i.x, i.y, i.v); return; } if (i.k === 'can') K.hull = min(maxHull(K), K.hull + 30); if (i.k === 'over') this.overtime = 9; if (i.k === 'post') K.notice = min(5, K.notice + 1); this.ev('item', i.x, i.y, 0, i.k); }
  hurt(d, x, y, soft = 0) { const p = this.p, K = this.kit; if (!p.alive || p.inv > 0 || this.won) return false; if (K.brolly > 0 && !soft) { K.brolly--; p.inv = 1.2; this.ev('brolly', p.x, p.y); return true; } K.hull -= d * this.D.dmg; this.hits++; p.inv = soft ? .05 : .55; this.ev(soft ? 'scrape' : 'ouch', x, y, d); if (K.hull <= 0) { K.hull = 0; p.alive = false; this.dead = 0; this.combo = 0; this.ev('die', p.x, p.y); } return true; }
  bullet(x, y, a, v, k = 'seed') { if (this.bul.length > 420) return; const s = v * this.D.bul * (1 + .025 * this.tier); this.bul.push({ k, x, y, px: x, py: y, vx: cos(a) * s, vy: sin(a) * s, a, t: 0, r: k === 'big' ? .45 : .2, d: k === 'big' ? 18 : 10, seed: this.r() }); }
  aim(x, y) { return atan2(this.p.y - y, this.p.x - x); }
  fan(x, y, n, spread, v, k, a = this.aim(x, y)) { for (let i = 0; i < n; i++) this.bullet(x, y, a + (n > 1 ? (i / (n - 1) - .5) * spread : 0), v, k); this.ev('fire', x, y); }
  ring(x, y, n, v, k, a = 0) { for (let i = 0; i < n; i++) this.bullet(x, y, a + i / n * TAU, v, k); this.ev('fire', x, y); }
  moveBullets(dt) { const p = this.p; for (const b of this.bul) { if (b.dead) continue; b.px = b.x; b.py = b.y; b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; if (abs(b.x) > 18 || abs(b.y) > VH + 1.2 || this.wall(b.x, b.y) < -.25) { b.dead = 1; continue; } if (p.alive && hypot(b.x - p.x, b.y - p.y) < b.r + .34 && this.hurt(b.d, b.x, b.y)) b.dead = 1; } this.bul = this.bul.filter(b => !b.dead); }
  // ---------------------------------------------------------------- tenants
  wave([y, k, path, n, x, c]) { const id = this.id++; this.waves[id] = { left: n, n, killed: 0 }; this.total += n; const gap = { S: .28, arcL: .24, arcR: .24, circle: .16, V: 0, float: .55, drift: .5, aim: .55, rear: .4, roll: .8, heavy: 1.6, snake: 1.4, wall: 0, drop: 0 }[path] ?? .4; for (let i = 0; i < n; i++) this.spawn(k, { path, i, n, x0: x || 0, c, w: id, wait: i * gap }); }
  spawn(k, o = {}) {
    const F = FOES[k], f = Object.assign({ id: this.id++, k, x: 0, y: VH + 2, px: 0, py: 0, a: -PI / 2, t: 0, hp: F[0] * (k === 'crate' ? 1 : this.hpk), r: F[1], flash: 0, seed: this.r(), cd: 1 + this.r() * 1.5, tell: 0, wait: 0, i: 0, n: 1, x0: 0 }, o); f.maxHp = f.hp; const c = this.cam, inn = (x, y) => clamp(x, this.L.edge(y + c, -1) + 2, this.L.edge(y + c, 1) - 2);
    if (f.path === 'wall') { const Y = c + VH + 1.6, q = this.T.surface(0, Y, f.x0) || { x: f.x0 * 12, y: Y, nx: -f.x0, ny: 0 }; f.wy = q.y; f.x = q.x + q.nx * .15; f.nx = q.nx; f.ny = q.ny; f.na = atan2(q.ny, q.nx); f.ga = f.na; f.y = f.wy - c; } else if (['drift', 'float', 'aim', 'roll'].includes(f.path)) { f.x = inn((f.n > 1 ? (((f.i * 7) % f.n) / (f.n - 1) - .5) * 18 : 0) + f.x0, VH); } else if (f.path === 'heavy') f.x = inn(f.x0 + (f.n > 1 ? (f.i / (f.n - 1) - .5) * 11 : 0), VH); else if (f.path === 'drop') f.x = f.x0; else if (f.path === 'snake') { f.x = inn(f.x0 + (f.n > 1 ? (f.i / (f.n - 1) - .5) * 14 : 0), VH); f.hx = f.x; f.seg = Array.from({ length: 9 }, (_, i) => [f.x, f.y + i * .75, -PI / 2]); }
    f.px = f.x; f.py = f.y; this.foes.push(f); return f;
  }
  foe(f, dt, mv) {
    if (f.wait > 0) { f.wait -= dt; return; } f.px = f.x; f.py = f.y; f.t += dt; f.flash = max(0, f.flash - dt * 9); const t = f.t, p = this.p, R = this.D.rate * (1 + .05 * this.tier); let gone = false; const face = () => { const dx = f.x - f.px, dy = f.y - f.py; if (hypot(dx, dy) > .01) f.a += wrapA(atan2(dy, dx) - f.a) * min(1, dt * 10); };
    switch (f.path) {
      case 'S': f.x = f.x0 + sin(t * 1.5 + 0) * 6.5; f.y = VH + 1.5 - t * 4.4; gone = f.y < -VH - 2; break;
      case 'arcL': case 'arcR': { const s = f.path === 'arcL' ? -1 : 1, u = t * .36, q = PI * .5 * u * 1.25; f.x = s * (15.5 - 21 * sin(min(q, PI) * .5) * 1.0 + 0) + s * max(0, q - 2.2) * 9; f.y = VH + 1 - 15 * sin(min(q, PI)) * .8 - q * 1.4; gone = t > 7.4 || (t > 2 && abs(f.x) > 18); break; }
      case 'V': { const q = f.i - (f.n - 1) / 2; f.x = q * (16 / max(8, f.n)); f.y = VH + 1.6 + abs(q) * .9 - t * (3.1 + (t > 1.7 ? (t - 1.7) * 2.6 : 0)); gone = f.y < -VH - 2; break; }
      case 'circle': { const e = min(1, t * .7), a = t * 1.35 + 0, cy = VH + 3 - e * 7.4, R2 = 4.6 * e; if (t < 7.2) { f.x = cos(a) * R2 * 1.5; f.y = cy + sin(a) * R2 * .75; } else { f.y -= 7 * dt; f.x += cos(a) * 4 * dt; } gone = f.y < -VH - 2; break; }
      case 'rear': { const s = f.i % 2 ? 1 : -1; if (t < .02) this.ev('behind'); f.x = s * (6.5 - .5 * (f.i >> 1)) + sin(t * 2) * .8; f.y = -VH - 1.6 + 4.2 * t; gone = f.y > VH + 2.5; break; }
      case 'float': f.x += sin(t * .9 + f.seed * 6) * 1.2 * dt; f.y -= (1.9 + .7 * sin(t * 1.7 + f.seed * 6)) * dt; gone = f.y < -VH - 2; break;
      case 'drift': f.x += sin(t * .7 + f.seed * 9) * .9 * dt; f.y -= 2.5 * dt; f.a += dt * (f.seed - .5) * 2; gone = f.y < -VH - 2; break;
      case 'aim': if (t < 1.1) f.y -= 3.6 * dt; else { const v = min(13, 3 + (t - 1.1) * 9), d = wrapA(this.aim(f.x, f.y) - f.a); if (t < 3.4 && p.alive) f.a += clamp(d, -1.9 * dt, 1.9 * dt); f.x += cos(f.a) * v * dt; f.y += sin(f.a) * v * dt; if (this.wall(f.x, f.y) < .1) this.kill(f); } gone = f.y < -VH - 2 || abs(f.x) > 19 || t > 9; break;
      case 'roll': { if (!f.vx) f.vx = (f.seed < .5 ? -1 : 1) * 4.2; f.x += f.vx * dt; f.y -= 4.2 * dt; if (this.wall(f.x, f.y) < f.r * .8) { const n = this.T.normal(f.x, f.y + this.cam); if (n[0] * f.vx < 0) f.vx *= -1; f.x += n[0] * .12; } if (abs(f.x) > 15) f.vx = -Math.sign(f.x) * abs(f.vx); gone = f.y < -VH - 2; break; }
      case 'heavy': { const hy = 4.6 + (f.i % 2) * 1.5; if (t < 14) { f.y += (hy - f.y) * dt * 1.1; f.x += cos(t * .8 + f.i * 2) * 2.0 * dt; } else f.y -= 5 * dt; const d = this.wall(f.x, f.y) - f.r; if (d < 0) f.x += this.T.normal(f.x, f.y + this.cam)[0] * -d; gone = f.y < -VH - 3; break; }
      case 'snake': { const v = 5.0; if (t < 16) { const tx = clamp(p.x, -11, 11) * .7 + sin(t * 1.1 + f.i * 2) * 6, ty = 2.5 + 5 * sin(t * .8 + f.i); f.a += clamp(wrapA(atan2(ty - f.y, tx - f.x) - f.a), -2.3 * dt, 2.3 * dt); } else f.a += wrapA(-PI / 2 - f.a) * dt * 2; f.x += cos(f.a) * v * dt; f.y += sin(f.a) * v * dt; let q = [f.x, f.y]; for (const g of f.seg) { const dx = g[0] - q[0], dy = g[1] - q[1], l = hypot(dx, dy) || 1; g[0] = q[0] + dx / l * .75; g[1] = q[1] + dy / l * .75; g[2] = atan2(-dy, -dx); q = g; } gone = f.seg[8][1] < -VH - 2 && f.y < -VH - 2; break; }
      case 'wall': f.y = f.wy - this.cam; gone = f.y < -VH - 2; break; case 'drop': f.y -= 1.9 * dt; f.a += dt; gone = f.y < -VH - 2; break;
      default: f.x += (f.vx || 0) * dt; f.y += (f.vy || -4) * dt; gone = abs(f.y) > VH + 2.5 || abs(f.x) > 18;
    } if (gone && t > .3) { f.dead = 1; const w = this.waves[f.w]; if (w) w.left--; return; }
    if (['spinner', 'snap'].includes(f.k)) face(); const on = f.y < VH - .3 && f.y > -VH + 2.5 && p.alive && !this.won, near = hypot(p.x - f.x, p.y - f.y) < 3.2;
    if (on && !near) switch (f.k) {
      case 'spinner': if (this.tier > 0 && this.r() < dt * .10 * R) this.fan(f.x, f.y, 1, 0, 5.4, 'seed'); break; case 'snap': if (this.r() < dt * .22 * R) this.fan(f.x, f.y, 1, 0, 6.4, 'thorn'); break;
      case 'turret': { f.ga += clamp(wrapA(this.aim(f.x, f.y) - f.ga), -2 * dt, 2 * dt); f.cd -= dt * R; f.tell = sat(1 - f.cd / .5); if (f.cd < 0) { f.cd = 2.5; this.fan(f.x + cos(f.ga), f.y + sin(f.ga), this.tier > 2 ? 3 : 2, this.tier > 2 ? .34 : .16, 6, 'seed', f.ga); } break; }
      case 'gourd': f.cd -= dt * R; f.tell = sat(1 - f.cd / .6); if (f.cd < 0) { f.vol = (f.vol || 0) + 1; if (f.vol % 3) { f.cd = .32; this.fan(f.x, f.y - 1, 3, .5, 6.6, 'seed'); } else { f.cd = 2.1; this.ring(f.x, f.y, 12, 4.2, 'seed', f.t); } } break;
      case 'cone': f.cd -= dt * R; f.tell = sat(1 - f.cd / .6); if (f.cd < 0) { f.cd = 1.9; this.ring(f.x, f.y, 10 + this.tier, 5, 'thorn', this.r() * 6); } break;
      case 'pitcher': f.cd -= dt * R; f.tell = sat(1 - f.cd / .7); if (f.cd < 0) { f.cd = 2.3; if ((f.vol = (f.vol || 0) + 1) % 3 === 0 && this.foes.length < 30) { const a = this.aim(f.x, f.y); this.spawn('radish', { path: 'aim', x: f.x, y: f.y - 1, a, t: 1.1 }).x = f.x; const q = this.foes[this.foes.length - 1]; q.y = q.py = f.y - 1; q.px = f.x; } else this.fan(f.x, f.y - 1.2, 5, .9, 5.2, 'big'); } break;
      case 'bramble': f.cd -= dt * R; if (f.cd < 0) { f.cd = 1.7; this.fan(f.x, f.y, 2, .25, 6.5, 'thorn'); } break; case 'drift': case 'snowdrop': f.cd -= dt * R * .6; f.tell = sat(1 - f.cd / .4); if (f.cd < 0) { f.cd = 2.6; if (f.k === 'drift') this.ring(f.x, f.y, 5, 3.6, 'seed', f.t); else this.fan(f.x, f.y, 3, .6, 5, 'seed'); } break;
    }
    if (p.alive && p.inv <= 0 && FOES[f.k][2]) { let h = hypot(p.x - f.x, p.y - f.y) < f.r * .85 + .45; if (!h && f.seg) h = f.seg.some(g => hypot(p.x - g[0], p.y - g[1]) < .8); if (h && this.hurt(FOES[f.k][2], (p.x + f.x) / 2, (p.y + f.y) / 2)) this.damage(f, 12, f.x, f.y); }
  }
  bossDown() { this.won = true; this.bul.length = 0; for (const f of this.foes) if (!f.dead && this.seen(f)) this.kill(f); }
}
