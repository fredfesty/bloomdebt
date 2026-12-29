// What Mrs. Crimp keeps behind the counter. Everything stacks; price[i] buys level i + 1.
export const ITEMS = {
  stapler: { n: 'STAPLER', t: 'GUN', max: 4, price: [0, 350, 800, 1500], d: ['Two staples a time. Standard issue.', 'Three abreast.', 'Four, and they mean it.', 'Five heavy staples. Stationery is worried.'] },
  wings: { n: 'RING GUNS', t: 'GUN', max: 3, price: [400, 850, 1500], d: ['A gun on each ring fan, angled outward.', 'Two on each side.', 'Three on each side. Wide as a gate.'] },
  rear: { n: 'TAIL DESK', t: 'GUN', max: 2, price: [250, 600], d: ['Covers your back.', 'Covers your back and both hips.'] },
  darts: { n: 'PAPER DARTS', t: 'SEEKER', max: 3, price: [600, 1100, 1800], d: ['Folded by hand. They find the address.', 'Four at a time.', 'Six at a time. The post never sleeps.'] },
  stamp: { n: 'RUBBER STAMP', t: 'HEAVY', max: 3, price: [700, 1300, 2100], d: ['Slow, enormous, and final. Bursts on impact.', 'Bigger stamp, bigger burst.', 'OVERDUE, in letters a yard high.'] },
  lamp: { n: 'GROW LAMP', t: 'BEAM', max: 3, price: [900, 1600, 2600], d: ['A beam that goes through everything in line.', 'Wider and hotter.', 'Noon, on demand.'] },
  shears: { n: 'SHEARS', t: 'BLADE', max: 3, price: [500, 950, 1600], d: ['A blade that circles the ship. Cuts bullets too.', 'Two blades.', 'Three blades. Mind your fingers.'] },
  clerks: { n: 'JUNIOR CLERKS', t: 'DRONE', max: 3, price: [650, 1200, 1900], d: ['A small helper that fires when you do.', 'Two helpers.', 'Three. They have started a union.'] },
  coffee: { n: 'STRONG COFFEE', t: 'ENGINE', max: 3, price: [450, 900, 1500], d: ['Every weapon fires 15 percent faster.', '30 percent faster.', '45 percent faster. You can hear colours.'] },
  hull: { n: 'THICKER ENAMEL', t: 'HULL', max: 3, price: [400, 800, 1300], d: ['Hull holds 30 more.', 'Another 30.', 'Another 30. Practically a bathtub.'] },
  magnet: { n: 'COIN MAGNET', t: 'TOOL', max: 2, price: [300, 700], d: ['Dues drift towards you.', 'Dues come running.'] },
};
export const SUPPLIES = {
  repair: { n: 'REPAIR', t: 'SERVICE', price: 160, d: 'Beats out the dents: 50 hull.' },
  notice: { n: 'FINAL NOTICE', t: 'CLEARS THE ROOM', price: 300, cap: 5, d: 'One very loud letter. Hurts everything in sight.' },
  brolly: { n: 'BROLLY', t: 'SHIELD', price: 260, cap: 3, d: 'Stops one hit completely, then breaks.' },
  ship: { n: 'SPARE LAUNCH', t: 'LIFE', price: 1200, cap: 5, d: 'One more Summons, still in its wrapping.' },
};
export const SELL = .6;
export const freshKit = () => ({ w: { stapler: 1 }, cash: 0, hull: 100, notice: 2, brolly: 0, lives: 2, score: 0 });
export const maxHull = k => 100 + 30 * (k.w.hull || 0);
export const priceOf = (k, id, mul = 1) => { const I = ITEMS[id], S = SUPPLIES[id]; if (S) return Math.round(S.price * mul / 10) * 10; const l = k.w[id] || 0; return l >= I.max ? null : Math.round(I.price[l] * mul / 10) * 10; };
export const sellPrice = (k, id, mul = 1) => { const I = ITEMS[id], l = k.w[id] || 0; if (!I || l < 1 || (id === 'stapler' && l < 2)) return null; return Math.round(I.price[l - 1] * mul * SELL / 10) * 10; };
export function canBuy(k, id, mul = 1) { const p = priceOf(k, id, mul); if (p === null) return 'full'; if (id === 'repair' && k.hull >= maxHull(k)) return 'full'; const S = SUPPLIES[id]; if (S && S.cap && (id === 'ship' ? k.lives : k[id]) >= S.cap) return 'full'; return k.cash >= p ? 'ok' : 'poor'; }
export function buy(k, id, mul = 1) { if (canBuy(k, id, mul) !== 'ok') return false; k.cash -= priceOf(k, id, mul); if (id === 'repair') k.hull = Math.min(maxHull(k), k.hull + 50); else if (id === 'ship') k.lives++; else if (SUPPLIES[id]) k[id]++; else { k.w[id] = (k.w[id] || 0) + 1; if (id === 'hull') k.hull += 30; } return true; }
export function sell(k, id, mul = 1) { const p = sellPrice(k, id, mul); if (p === null) return false; k.cash += p; k.w[id]--; k.hull = Math.min(k.hull, maxHull(k)); return true; }
