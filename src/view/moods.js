// Light and air for each house.
import { hypot } from '../core/math.js';
const N = v => { const l = hypot(...v); return v.map(x => x / l); };
const base = { envK: [2.4, 2.3, 2.1], exp: 1.05, bloom: .22, sat: 1.12, tint: [1, 1, 1], vig: .34, air: .005 };
export const MOOD = {
  // late sun through dirty glass
  palm: { ...base, L: N([-.55, .42, .72]), key: [7.2, 6.0, 4.1], sky: [.13, .20, .22], gnd: [.10, .13, .06], fillD: N([.8, -.5, .30]), fill: [.12, .34, .42], rim: [.75, .85, .55], envS: [.22, .32, .30], envR: [1.0, .8, .4], fogA: [.016, .034, .026], fogK: [.20, .19, .12], fog: [.022, -7, 5, .7], deep: [.26, .40, .36, 8] },
  // spores and lamplight
  cellar: { ...base, L: N([-.45, .60, .66]), key: [3.7, 3.3, 4.6], sky: [.10, .10, .20], gnd: [.16, .07, .05], fillD: N([.75, -.6, .2]), fill: [.75, .26, .12], rim: [.35, .95, 1.1], envS: [.17, .15, .30], envR: [.4, 1.1, 1.0], fogA: [.010, .012, .032], fogK: [.09, .08, .15], fog: [.030, -7, 5, .85], deep: [.30, .30, .52, 7], bloom: .30, exp: 1.12 },
  // hot, dry, white light
  cactus: { ...base, L: N([-.62, .30, .70]), key: [8.4, 6.5, 4.6], sky: [.20, .20, .22], gnd: [.22, .11, .05], fillD: N([.7, -.6, .25]), fill: [.42, .20, .38], rim: [1.1, .70, .40], envS: [.34, .28, .24], envR: [1.3, .7, .3], fogA: [.050, .026, .014], fogK: [.22, .15, .09], fog: [.018, -7, 5, .6], deep: [.55, .38, .28, 10], exp: .98 },
  // blue morning
  frost: { ...base, L: N([-.45, .52, .73]), key: [4.3, 4.6, 5.4], sky: [.13, .18, .28], gnd: [.10, .13, .20], fillD: N([.8, -.5, .3]), fill: [.62, .34, .52], rim: [.6, .85, 1.3], envS: [.30, .40, .55], envR: [.6, .9, 1.3], fogA: [.026, .040, .068], fogK: [.16, .20, .28], fog: [.022, -7, 5, .7], deep: [.20, .28, .46, 7] },
  // Mrs. Crimp's counter
  shop: { ...base, L: N([-.45, -.35, .82]), key: [5.8, 4.8, 3.5], sky: [.16, .15, .15], gnd: [.10, .06, .04], fillD: N([.8, -.3, .4]), fill: [.30, .42, .40], rim: [.7, .6, .45], envS: [.28, .24, .20], envR: [.9, .7, .5], fogA: [0, 0, 0], fogK: [0, 0, 0], fog: [0, -5, 5, .7], deep: [1, 1, 1, 60], vig: .5 },
};
//  lamps: three colours per house, and what floats in the air
export const AIR = { palm: { lamps: [[1.0, .55, .18], [.35, .9, .35], [1.0, .75, .3]], mote: [1.3, 1.1, .5], n: 90 }, cellar: { lamps: [[.12, .95, .85], [1.0, .38, .12], [.45, .25, 1.0]], mote: [.3, 1.5, 1.2], n: 130 }, cactus: { lamps: [[1.0, .5, .2], [1.0, .28, .45], [1.0, .75, .35]], mote: [1.2, .9, .6], n: 70 }, frost: { lamps: [[.35, .65, 1.0], [1.0, .4, .5], [.6, .8, 1.0]], mote: [1.3, 1.5, 1.8], n: 170 } };
