// Level collision field: a 2D distance grid built from the same cross-sections the scenery was cut from.
import { floor, ceil, min, max, cos, sin, hypot, clamp } from '../core/math.js';
const G = .125, X0 = -20, W = 321;
export class Terrain {
  constructor(y0, y1) { this.y0 = y0; this.h = ceil((y1 - y0) / G) + 1; this.d = new Float32Array(W * this.h).fill(3); }
  stamp(p, sl) {
    const s = p.s || 1, c = cos(p.rot || 0), n = sin(p.rot || 0), cx = [], cy = []; for (let i = 0; i < 4; i++) { const u = (sl.x0 + (i & 1 ? (sl.w - 1) * sl.r : 0)) * s, v = (sl.y0 + (i & 2 ? (sl.h - 1) * sl.r : 0)) * s; cx.push(p.x + u * c - v * n); cy.push(p.y + u * n + v * c); }
    const i0 = max(0, floor((min(...cx) - X0) / G)), i1 = min(W - 1, ceil((max(...cx) - X0) / G)), j0 = max(0, floor((min(...cy) - this.y0) / G)), j1 = min(this.h - 1, ceil((max(...cy) - this.y0) / G));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const X = X0 + i * G - p.x, Y = this.y0 + j * G - p.y, u = ((X * c + Y * n) / s - sl.x0) / sl.r, v = ((-X * n + Y * c) / s - sl.y0) / sl.r, a = floor(u), b = floor(v); if (a < 0 || b < 0 || a >= sl.w - 1 || b >= sl.h - 1) continue;
      const fu = u - a, fv = v - b, q = b * sl.w + a, D = sl.d, d = ((D[q] * (1 - fu) + D[q + 1] * fu) * (1 - fv) + (D[q + sl.w] * (1 - fu) + D[q + sl.w + 1] * fu) * fv) / 40 * s, k = j * W + i; if (d < this.d[k]) this.d[k] = d;
    }
  }
  dist(x, y) { const u = clamp((x - X0) / G, 0, W - 1.01), v = (y - this.y0) / G, i = floor(u), j = floor(v); if (j < 0 || j >= this.h - 1) return 3; const a = u - i, b = v - j, k = j * W + i, D = this.d; return (D[k] * (1 - a) + D[k + 1] * a) * (1 - b) + (D[k + W] * (1 - a) + D[k + W + 1] * a) * b; }
  normal(x, y) { const e = .14, nx = this.dist(x + e, y) - this.dist(x - e, y), ny = this.dist(x, y + e) - this.dist(x, y - e), l = hypot(nx, ny); return l > 1e-5 ? [nx / l, ny / l] : [0, 0]; }
  surface(x, y, dx) { for (let i = 0; i < 200; i++) { const d = this.dist(x, y); if (d < .03) break; x += dx * max(d * .8, .03); if (Math.abs(x) > 18) return null; } const n = this.normal(x, y); return { x, y, nx: n[0], ny: n[1] }; }
}
