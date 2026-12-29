import { Model, P, M, tint, loft, box, cbox, cyl, cap, torus, sphere, ellipsoid, extrude, mirY, union, sunion, sub, inter, move, rot, at, rep, polar, lathe, tube, shell, grow, groove, FOE } from './_leaf.mjs';
// The Summons: a bailiff's launch. Enamelled body slung between two ring fans. Nose +x.
const B = P.blueE, C = P.creamE, O = P.orangeE;
export const models = {
  ship: () => {
    const m = new Model('ship', { res: .0135, ao: .5, err: .24, maxLen: 14, wear: .15, dirt: .5 });
    const hull = loft(-1.05, 1.25, [[-1.05, .10], [-.8, .22], [-.2, .30], [.35, .27], [.8, .17], [1.12, .07], [1.25, .02]], [[-1.05, .10], [-.6, .25], [0, .30], [.5, .20], [.95, .09], [1.25, .01]], [[-1.05, -.05], [-.5, -.20], [.3, -.20], [.9, -.09], [1.25, -.01]], 2.3);
    m.add(hull, B); m.paint(box(1.18, 0, 0, .20, 1, 1), O); m.paint(box(0, 0, -.30, 3, 3, .25), C); m.paint(mirY(at(box(0, 0, 0, 1.2, .035, 1), -.1, .19, 0, 0, 0, -5)), C);
    // ring fans
    const ring = lathe([[.40, -.17], [.47, -.20], [.53, -.12], [.545, .05], [.50, .17], [.44, .19], [.40, .10]], 'z');
    m.add(mirY(move(ring, -.22, .86, 0)), C); m.paint(mirY(union(...[0, 1, 2, 3].map(i => at(box(.5, 0, 0, .12, .10, .4), -.22, .86, 0, 0, 0, i * 90 + 45)))), O);
    m.add(mirY(union(move(polar(box(.24, 0, -.05, .19, .018, .035, .008), 3, 'z'), -.22, .86, 0), cyl(-.22, .86, -.02, 'z', .10, .12, .03))), M.gun);
    m.add(mirY(tube([[.05, .22, .02, .09], [-.05, .34, .02, .075], [-.10, .42, .0, .08]], 4)), B, .03);
    // guns under the chin and on the rings
    m.add(mirY(union(cyl(.55, .20, -.08, 'x', .045, .30, .012), cyl(.95, .20, -.08, 'x', .026, .16))), M.gun); m.add(mirY(union(torus(1.09, .20, -.08, 'x', .026, .012), torus(.72, .20, -.08, 'x', .046, .012))), M.brass);
    m.add(mirY(union(cyl(.24, 1.37, 0, 'x', .040, .26, .012), cyl(-.05, 1.37, 0, 'x', .062, .10, .02))), M.gun);
    // cockpit and paper seal
    const can = ellipsoid(.24, 0, .20, .36, .17, .17); m.cut(grow(can, .02), M.brass); m.add(can, { c: [.10, .50, .55], m: 0, r: .06, k: 2, l: 7, v: 0 }); m.add(inter(shell(grow(can, .005), .013), union(box(.24, 0, .3, .012, .4, .3), box(.24, 0, .3, .5, .010, .3))), M.brass);
    m.add(cyl(-.42, 0, .27, 'z', .15, .035, .01), P.paper); m.add(polar(ellipsoid(-0, 0, 0, .01, .01, .01), 3, 'z'), P.paper); m.add(cyl(-.42, 0, .305, 'z', .085, .025, .01), P.toad);
    // tail
    m.add(mirY(at(extrude([[.10, 0], [-.30, .34], [-.46, .34], [-.38, 0]], -.02, .02, { bevel: .014 }), -.62, .12, .10, 48, 0, 0)), O, .01);
    m.add(union(cyl(-1.06, 0, .02, 'x', .115, .10, .02), torus(-1.16, 0, .02, 'x', .10, .022)), M.brass); m.add(cyl(-1.15, 0, .02, 'x', .08, .015), P.glowO);
    m.add(mirY(rep(move(box(0, 0, 0, .012, .06, .02, .005), -.75, .10, .235), 'x', .05, -2, 2)), M.brass); m.cut(groove(hull, union(box(-.12, 0, 0, .007, 1, 1), box(.72, 0, 0, .007, 1, 1), box(-.72, 0, 0, .007, 1, 1)), .010), P.dark);
    m.add(mirY(sphere(-.22, 1.40, .06, .03)), P.glowR);
    return m;
  },
  rotor: () => { const m = new Model('rotor', { res: .012, ao: .3 }); m.add(polar(at(box(.23, 0, 0, .165, .055, .012, .008), 0, 0, .06, 24, 0, 0), 5, 'z'), O); m.add(cyl(0, 0, .07, 'z', .075, .05, .025), M.brass); return m; },
  clerk: () => { const m = new Model('clerk', { res: .013, ao: .3 }); m.add(ellipsoid(0, 0, 0, .30, .20, .18), C); m.paint(box(0, 0, -.1, 1, 1, .12), B); m.add(cyl(.26, 0, -.02, 'x', .045, .16, .01), M.gun); m.add(torus(-.05, 0, .06, 'z', .30, .035), O); m.add(sphere(.12, 0, .13, .075), P.glowY); return m; },
  dart: () => { const m = new Model('dart', { res: .012, ao: .25 }); m.add(cap(-.22, 0, 0, .26, 0, 0, .07, .03), P.paper); m.paint(box(.22, 0, 0, .1, 1, 1), P.toad); m.add(polar(box(-.20, .10, 0, .10, .09, .012, .004), 4, 'x'), O); return m; },
  shears: () => { const m = new Model('shears', { res: .015, ao: .3 }); m.add(polar(extrude([[.14, -.05], [.70, -.12], [.98, .04], [.60, .10], [.14, .06]], -.025, .025, { bevel: .02 }), 4, 'z'), M.steel); m.add(cyl(0, 0, 0, 'z', .19, .07, .02), O); m.add(cyl(0, 0, .06, 'z', .08, .04, .02), M.brass); return m; },
  coin: () => { const m = new Model('coin', { res: .016, ao: .2, wear: .1 }); m.add({ d: (x, y, z) => { const a = Math.atan2(y, x), q = Math.hypot(x, y), k = Math.cos(((a + Math.PI / 8) % (Math.PI / 4) + Math.PI / 4) % (Math.PI / 4) - Math.PI / 8) * q; return Math.max(k - .30, Math.abs(z) - .055); }, b: [-.34, -.34, -.06, .34, .34, .06] }, P.gold); m.add(union(torus(0, 0, .05, 'z', .24, .022), torus(0, 0, -.05, 'z', .24, .022)), P.gold); m.add(union(cbox(0, 0, 0, .035, .15, .085, .01), cbox(0, .0, 0, .11, .035, .085, .01)), P.toad); return m; },
  writ: () => { const m = new Model('writ', { res: .018, ao: .25 }); m.add(cyl(0, 0, 0, 'x', .17, .42, .02), P.paper); m.add(union(cyl(.40, 0, 0, 'x', .185, .03, .01), cyl(-.40, 0, 0, 'x', .185, .03, .01)), P.gold); m.add(cyl(0, 0, 0, 'x', .188, .06, .01), P.toad); m.add(cyl(0, 0, .19, 'z', .11, .05, .02), P.gold); return m; },
  crate: () => { const m = new Model('crate', { res: .022, ao: .4 }); m.add(cbox(0, 0, 0, .46, .46, .40, .05), P.creamE); m.add(union(cbox(0, 0, 0, .49, .09, .43, .02), cbox(0, 0, 0, .09, .49, .43, .02)), O); m.add(cyl(0, 0, .43, 'z', .20, .05, .02), P.toad); return m; },
  can: () => { const m = new Model('can', { res: .016, ao: .35 }); m.add(cyl(-.05, 0, 0, 'z', .30, .26, .05), { c: [.10, .62, .30], m: .1, r: .3, l: 7, v: .03 }); m.add(tube([[.18, 0, -.10, .06], [.42, 0, .05, .05], [.56, 0, .20, .045]], 4), P.creamE); m.add(cyl(.58, 0, .22, 'x', .09, .03, .01), M.brass); m.add(tube([[-.22, 0, .22, .035], [-.50, 0, .16, .035], [-.50, 0, -.12, .035], [-.24, 0, -.18, .035]], 5), P.creamE); m.add(union(box(-.05, 0, .27, .17, .05, .03, .01), box(-.05, 0, .27, .05, .17, .03, .01)), P.white); return m; },
};
