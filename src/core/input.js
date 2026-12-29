// Keyboard, gamepads, joysticks, mouse and touch, folded into one state.
const KEY = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', Space: 'fire', KeyZ: 'fire', KeyJ: 'fire', ControlLeft: 'fire', KeyX: 'bomb', KeyK: 'bomb', ShiftLeft: 'bomb', ShiftRight: 'bomb', KeyC: 'speed', KeyL: 'speed', KeyT: 'speed', Enter: 'ok', NumpadEnter: 'ok', KeyP: 'pause', Escape: 'pause', KeyM: 'mute', KeyF: 'full', KeyV: 'crt', KeyG: 'gfx' };
export class Input {
  constructor() {
    this.k = {}; this.hit = {}; this.pad = {}; this.any = false; this.usedPad = false; this.usedTouch = false; this.sticks = {}; this.drag = [0, 0]; this.tap = null; this.zones = []; this.play = false; this.held = {}; this.mouse = null; this.rep = 0;
    addEventListener('keydown', e => { const a = KEY[e.code]; if (!a) return; if (!e.repeat) { this.hit[a] = 1; this.any = true; } else if ('lrud'.includes(a)) this.hit[a] = 1; this.k[a] = 1; if (!e.metaKey && !e.altKey) e.preventDefault(); this.usedTouch = false; this.usedPad = false; }); addEventListener('keyup', e => { const a = KEY[e.code]; if (a) this.k[a] = 0; }); addEventListener('blur', () => { this.k = {}; this.lost = true; });
    addEventListener('mousemove', e => { this.mouse = [e.clientX, e.clientY]; this.moved = 1; }); addEventListener('mousedown', e => { if (this.usedTouch) return; this.any = true; this.tap = [e.clientX, e.clientY]; });
    // touch: drag anywhere to steer; on-screen buttons are listed in zones by the game, in client pixels
    let id = null, last = null; const st = e => { this.usedTouch = true; this.usedPad = false; this.any = true; for (const t of e.changedTouches) { const z = this.zones.find(z => Math.hypot(t.clientX - z.x, t.clientY - z.y) < z.r * 1.25); if (z) { this.hit[z.a] = 1; this.held[t.identifier] = z.a; } else { this.tap = [t.clientX, t.clientY]; if (id === null) { id = t.identifier; last = [t.clientX, t.clientY]; } } } e.preventDefault(); };
    const mv = e => { for (const t of e.changedTouches) if (t.identifier === id) { this.drag[0] += t.clientX - last[0]; this.drag[1] -= t.clientY - last[1]; last = [t.clientX, t.clientY]; } e.preventDefault(); }, en = e => { for (const t of e.changedTouches) { delete this.held[t.identifier]; if (t.identifier === id) id = null; } }; addEventListener('touchstart', st, { passive: false }); addEventListener('touchmove', mv, { passive: false }); addEventListener('touchend', en); addEventListener('touchcancel', en);
  }
  poll(dt = 1 / 60) { // once per frame
    const k = this.k, o = { x: (k.r ? 1 : 0) - (k.l ? 1 : 0), y: (k.u ? 1 : 0) - (k.d ? 1 : 0), fire: !!k.fire, bomb: !!k.bomb }; this.pads(o, dt); for (const i in this.held) if (this.held[i] === 'bomb') o.bomb = true;
    o.x = Math.max(-1, Math.min(1, o.x)); o.y = Math.max(-1, Math.min(1, o.y)); o.hit = this.hit; o.any = this.any; o.tap = this.tap; o.drag = this.drag; o.mouse = this.moved ? this.mouse : null; this.moved = 0; this.hit = {}; this.any = false; this.tap = null; this.drag = [0, 0]; return o;
  }
  // Every connected device counts. A standard gamepad has a known layout. Anything else is treated as a joystick: stick or hat to
  // steer, buttons 1 to 3 for fire, Final Notice and ship speed. Its stick has to be seen at rest once before it may steer,
  // so pedals or a throttle that sit at one end cannot push the ship around.
  pads(o, dt) {
    let L = []; try { L = navigator.getGamepads ? [...navigator.getGamepads()] : []; } catch { } const P = {}; for (const g of L) {
      if (!g || !g.connected || !g.buttons.length) continue; const std = g.mapping === 'standard', m = this.sticks[g.index + g.id] || (this.sticks[g.index + g.id] = { rest: std }), b = i => { const q = g.buttons[i]; return !!q && (q.pressed || q.value > .4); }; let ax = g.axes[0] || 0, ay = g.axes[1] || 0, x = 0, y = 0; if (!m.rest && Math.abs(ax) < .35 && Math.abs(ay) < .35) m.rest = true; if (!m.rest) ax = ay = 0;
      const l = Math.hypot(ax, ay); if (l > .22) { const s = Math.min(1, (l - .22) / .6) / l; x = ax * s; y = -ay * s; } if (std) { x += (b(15) ? 1 : 0) - (b(14) ? 1 : 0); y += (b(12) ? 1 : 0) - (b(13) ? 1 : 0); } else if (g.axes.length > 9) { const h = g.axes[9], k = Math.round((h + 1) * 3.5); if (k >= 0 && k < 8 && Math.abs(h - (k * 2 / 7 - 1)) < .05) { x += [0, 1, 1, 1, 0, -1, -1, -1][k]; y += [1, 1, 0, -1, -1, -1, 0, 1][k]; } } // hat: eight steps clockwise from up
      const q = std ? { fire: b(0) || b(7) || b(5), bomb: b(1) || b(2), speed: b(3) || b(4), pause: b(9), ok: b(0) } : { fire: b(0), bomb: b(1), speed: b(2), pause: b(3) || b(9), ok: b(0) }; q.l = x < -.6; q.r = x > .6; q.u = y > .6; q.d = y < -.6; o.x += x; o.y += y; let act = x || y; for (const k in q) if (q[k]) { P[k] = true; act = true; } if (act) { this.usedPad = std ? 'pad' : 'stick'; this.usedTouch = false; this.gp = g; }
    }
    for (const k in P) if (!this.pad[k]) { this.hit[k] = 1; this.any = true; this.rep = .38; } if (P.l || P.r || P.u || P.d) { this.rep -= dt; if (this.rep < 0) { this.rep = .11; for (const k of 'lrud') if (P[k]) this.hit[k] = 1; } } this.pad = P; o.fire = o.fire || !!P.fire; o.bomb = o.bomb || !!P.bomb;
  }
  rumble(s, ms) { try { this.gp && this.gp.vibrationActuator && this.gp.vibrationActuator.playEffect('dual-rumble', { duration: ms, strongMagnitude: Math.min(1, s), weakMagnitude: Math.min(1, s * .7) }); } catch { } }
}
