// Rough fight simulator: node tools/simulate.js [campaigns]
// Covers dice, suits, rests, class abilities and levels.
// Leaves out gear, each monster's own trick, and player cleverness.
const G = require('../data.js'), N = +process.argv[2] || 400;
const R = n => 1 + Math.floor(Math.random() * n), pick = a => a[R(a.length) - 1];
const roll = (s, dbl = 1) => { const [, a, b, c] = s.match(/(\d+)d(\d+)\+?(\d+)?/); let t = +(c || 0); for (let i = 0; i < a * dbl; i++) t += R(+b); return t; };
const C = {
  Tank: { hd: 12, ac: 17, w: 6 }, Fighter: { hd: 10, ac: 16, w: 10 }, Rogue: { hd: 10, ac: 15, w: 6 },
  Healer: { hd: 10, ac: 14, w: 6 }, Sharpshooter: { hd: 10, ac: 14, w: 10 }, Summoner: { hd: 6, ac: 13, w: 6 }, Mage: { hd: 6, ac: 13, w: 10 }, Bard: { hd: 6, ac: 14, w: 6 } };
function hero(cls, L) {
  const c = C[cls], mod = 3 + (L >= 4) + (L >= 8), con = 2;
  const max = c.hd + con + (L - 1) * (c.hd / 2 + 1 + con) + 6;
  return { cls, L, ...c, mod, hit: mod + (L < 5 ? 2 : L < 9 ? 3 : 4), max, hp: max, a1: 1, a2: L >= 3, ult: L >= 10, ac: c.ac + (L >= 5) + (L >= 9) };
}
const deck = () => { const d = []; for (const s of 'SHDC') for (let v = 1; v <= 13; v++) d.push({ s, r: v == 1 ? 10 : v >= 10 ? 1 : 11 - v }); for (let i = 51; i; i--) { const j = R(i + 1) - 1; [d[i], d[j]] = [d[j], d[i]]; } return d; };
function foe(c, t) { const b = G.ranks[c.r - 1], T = G.tide; return { s: c.s, n: 1, hp: b.hp * T.hp[t], max: b.hp * T.hp[t], ac: b.ac + T.ac[t], hit: b.hit + T.hit[t], dmg: b.dmg, plus: T.dmg[t], xp: b.xp }; }
const up = a => a.filter(x => x.hp > 0);
function fight(H, F, big) {
  const song = { on: 0 }; let guard = 0, pets = [], rounds = 0; H.forEach(h => { h.hold = h.vanish = h.unsink = 0; });
  const hurt = (f, d) => { if (f.hp <= 0) return; f.hp -= d; if (f.hp <= 0 && f.s == 'S' && !f.rose) { f.rose = 1; if (R(6) >= 5) f.hp = Math.ceil(f.max / 4); } };
  const acOf = f => f.ac + (f.s == 'D' ? Math.min(2, up(F).filter(x => x.s == 'D' && x != f).length) : 0);
  const swing = (h, f, dice, sides, bonus = 0) => { if (!f || f.hp <= 0) return; const r = R(20); if (r == 20 || (r > 1 && r + h.hit + (song.on ? R(4) : 0) >= acOf(f))) hurt(f, roll(`${dice}d${sides}`, r == 20 ? 2 : 1) + h.mod + bonus + (song.on ? R(4) : 0)); };
  const target = () => up(F).sort((a, b) => a.hp - b.hp)[0];
  const act = h => {
    const L = h.L, II = L >= 5, III = L >= 7, w = L >= 5 ? 2 : 1, alive = up(F), t = target(); if (!t) return;
    const lost = H.some(x => x.hp <= 0), low = up(H).some(x => x.hp < x.max * .45), worth = big || alive.length >= 3 || alive.some(f => f.hp > 18 * G.tide.hp[Math.floor((L - 1) / 3)] || 0);
    const basic = () => swing(h, target(), w, h.w);
    switch (h.cls) {
      case 'Tank': if (h.a1 && worth) { h.a1 = 0; h.hold = II ? 3 : 2; const all = Math.random() < .441; F.forEach(f => f.taunt = 0); (all ? alive : [alive.reduce((a, b) => b.hp > a.hp ? b : a)]).forEach(f => f.taunt = h); return basic(); } if (h.a2 && worth) { h.a2 = 0; hurt(t, roll(`${III ? 5 : 3}d10`) + L); t.skip = 1; return; } if (h.ult && h.hp < h.max / 3) { h.ult = 0; h.unsink = 3; } return basic();
      case 'Healer': if (h.ult && H.filter(x => x.hp <= 0).length > 1) { h.ult = 0; H.forEach(x => x.hp = Math.max(x.hp, x.max / 2)); return; } if (h.a1 && (lost || low)) { h.a1 = 0; const x = [...H].sort((a, b) => a.hp / a.max - b.hp / b.max)[0]; x.hp = Math.min(x.max, Math.max(0, x.hp) + roll(`${II ? 4 : 2}d10`) + h.mod + L); return; } if (h.a2 && (lost || low)) { h.a2 = 0; H.forEach(x => x.hp = Math.min(x.max, Math.max(0, x.hp) + roll(`${III ? 4 : 2}d6`) + L)); return; } return basic();
      case 'Sharpshooter': if (h.a1 && worth) { h.a1 = 0; return hurt(alive.at(-1), roll(`${II ? 4 : 2}d10`) + h.mod + L); } if (h.a2 && worth) { h.a2 = 0; alive.slice(0, III ? 9 : 3).forEach(f => swing(h, f, w, 10)); return; } if (h.ult && big) { h.ult = 0; return hurt(alive.at(-1), roll('8d10') + L); } return basic();
      case 'Summoner': if (h.a1 && worth) { h.a1 = 0; for (let i = 0; i < (II ? 2 : 1); i++) pets.push({ hp: 6 + 4 * L, pet: 1, ac: 13, hit: h.hit, mod: h.mod, max: 1 }); return; } if (h.a2 && worth) { h.a2 = 0; alive.slice(0, III ? 4 : 2).forEach(f => { hurt(f, roll('2d10') + L); if (!f.boss) f.skip = 1; }); return; } if (h.ult && big) { h.ult = 0; for (let i = 0; i < 4; i++) pets.push({ hp: 6 + 4 * L, pet: 1, ac: 13, hit: h.hit, mod: h.mod, max: 1 }); return; } return basic();
      case 'Mage': if (h.a1 && worth) { h.a1 = 0; alive.forEach(f => hurt(f, Math.floor((roll(`${II ? 4 : 2}d6`) + L) / (R(20) + f.hit >= 8 + h.hit ? 2 : 1)))); return; } if (h.a2 && worth) { h.a2 = 0; alive.slice(-3).forEach(f => hurt(f, roll(`${III ? 5 : 3}d6`) + L)); return; } if (h.ult && big) { h.ult = 0; alive.forEach(f => hurt(f, roll('8d6') + L)); return; } return basic();
      case 'Fighter': if (h.a1 && worth) { h.a1 = 0; for (let i = 0; i < (II ? 4 : 3); i++) swing(h, target(), w, 10); return; } if (h.a2 && h.hp < h.max / 2) { h.a2 = 0; h.hp = Math.min(h.max, h.hp + roll(`${III ? 4 : 2}d10`) + L); return basic(); } if (h.ult && big) { h.ult = 0; alive.forEach(f => { swing(h, f, 2, 10); swing(h, f, 2, 10); }); return; } return basic();
      case 'Rogue': if (h.a1 && worth) { h.a1 = 0; return swing(h, alive.at(-1), w + (II ? 6 : 3), 6, L); } if (h.a2 && worth) { h.a2 = 0; h.vanish = III ? 3 : 2; hurt(t, roll(`${2 * w}d6`) + h.mod); return; } if (h.ult) { const v = alive.filter(f => !f.boss && f.hp <= f.max / 2 && f.hp > 25)[0]; if (v) { h.ult = 0; v.hp = 0; return; } } return basic();
      case 'Bard': if (h.a1 && worth) { h.a1 = 0; song.on = 1; if (II) H.forEach(x => x.hp > 0 && (x.hp = Math.min(x.max, x.hp + L + h.mod))); return; } if (h.a2 && worth) { h.a2 = 0; alive.slice(III ? -4 : -2).forEach(f => f.skip = f.boss ? 1 : 2); return; } if (h.ult && big) { h.ult = 0; H.forEach(x => x.a1 = 1); return; } return basic();
    }
  };
  // D4 picks the target; a fallen or hidden hero passes it to the next one along.
  const mad = (f, h) => f.taunt === h && h.hold;
  const aim = f => { const tank = up(H).find(h => mad(f, h)); if (tank) return tank; const p = up(pets); if (p.length && R(4 + p.length) > 4) return p[0]; let i = R(4) - 1; for (let k = 0; k < 4; k++, i = (i + 1) % 4) if (H[i].hp > 0 && !H[i].vanish) return H[i]; return p[0] || up(H)[0]; };
  const wound = (t, d, f) => { if (mad(f, t)) d = Math.floor(d / 2); t.hp -= d; if (t.unsink && t.hp < 1) t.hp = 1; };
  const hits = f => {
    if (f.boss) { for (let i = f.skip ? 1 : 0; i < f.cards; i++) { const v = R(13); if (v == 1) up(H).forEach(h => wound(h, 5 + Math.floor(f.plus / 2), f)); else { const t = aim(f); if (t) wound(t, Math.min(v, 10) + f.plus, f); } } f.skip = 0; return; }
    if (f.skip) { f.skip--; return; }
    const t = aim(f); if (!t) return;
    const r = R(20), crit = r >= (f.s == 'C' ? 19 : 20), h = f.hit + (f.s == 'H' ? Math.min(2, up(F).filter(x => x.s == 'H' && x != f).length) : 0);
    if (crit || (r > 1 && r + h >= t.ac)) wound(t, roll(f.dmg, crit ? 2 : 1) + (f.plus || 0), f);
  };
  while (up(F).length && up(H).length && rounds < 60) {
    rounds++; const order = [...H.map(h => ({ h, i: R(20) })), { f: 1, i: R(20) }].sort((a, b) => b.i - a.i);
    for (const o of order) { if (o.h) o.h.hp > 0 && act(o.h); else [...F].forEach(f => f.hp > 0 && hits(f)); }
    up(pets).forEach(p => swing(p, target(), 1, 6, 0));
    H.forEach(h => { if (h.hold) h.hold--; if (h.vanish) h.vanish--; if (h.unsink) h.unsink--; });
  }
  const win = !up(F).length; H.forEach(h => { if (h.hp <= 0) h.hp = win ? 1 : Math.floor(h.max / 2); }); return { win, rounds };
}
const rest = (H, long) => H.forEach(h => { h.a1 = 1; if (long) { h.a2 = h.L >= 3; h.hp = h.max; } else h.hp = Math.min(h.max, h.hp + h.max / 2); });
function campaign(party, draw, out) {
  let xp = 0;
  for (let s = 1; s <= 6; s++) {
    const lvl = () => Math.max(G.floor[s - 1], Math.min(G.cap[s - 1], 1 + Math.floor(xp / G.xpPerLevel)));
    const L0 = lvl(), t = G.tideOf[s - 1], o = out[s] ||= { n: 0, f: 0, w: 0, bw: 0, r: 0, br: 0, L: 0 }; let H = party.map(c => hero(c, L0));
    o.n++; o.L += L0;
    for (let i = 1; i <= 4; i++) { const F = deck().slice(0, draw).map(c => foe(c, t)), x = F.reduce((a, f) => a + f.xp, 0), q = fight(H, F, draw > 3); o.f++; o.w += q.win; o.r += q.rounds; if (q.win) xp += x; if (i > 1) rest(H, i == 3); }
    const b = G.bosses[s - 1], q = fight(H, [{ ...b, max: b.hp, boss: 1 }, ...deck().slice(0, b.minions[Math.min(3, Math.floor((draw - 1) / 3))]).map(c => foe(c, t))], 1); o.bw += q.win; o.br += q.rounds; if (q.win) xp += b.xp;
  }
}
const P = [['Tank', 'Healer', 'Mage', 'Rogue'], ['Fighter', 'Bard', 'Sharpshooter', 'Summoner'], ['Tank', 'Fighter', 'Healer', 'Sharpshooter'], ['Rogue', 'Fighter', 'Mage', 'Bard'], ['Tank', 'Healer', 'Bard', 'Summoner']];
const arg = process.argv[3]; let LAST;
for (const [nm, d] of [['Draw 2', 2], ['Draw 4', 4], ['Draw 6', 6], ['Draw 8', 8], ['Draw 10', 10]]) {
  for (const set of arg ? P.map(p => [p]) : [P]) { const out = {}; for (let i = 0; i < N; i++) campaign(set[i % set.length], d, out); LAST = out;
  if (arg) console.log(nm, set[0].join('/')); else console.log(nm);
  for (const s in out) { const o = out[s], p = x => (100 * x).toFixed(0).padStart(4) + '%'; if (!arg || s % 2 == 0) console.log(`  scenario ${s}  start level ${(o.L / o.n).toFixed(1)}  card fights won ${p(o.w / o.f)} in ${(o.r / o.f).toFixed(1)} rounds   boss won ${p(o.bw / o.n)} in ${(o.br / o.n).toFixed(1)}`); } }
  if (!arg) { const all = Object.values(LAST), sum = k => all.reduce((a, o) => a + o[k], 0); console.log(`  all card fights won ${(100 * sum('w') / sum('f')).toFixed(1)}%`); }
}
