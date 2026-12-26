/* Checks for the home page's dot picture (docs/field.js) on the real library.
   Run: node field_test.js */
const fs = require('fs'), vm = require('vm');
const F = require('./docs/field.js');
const D = vm.runInContext(fs.readFileSync('./docs/data.js', 'utf8') + ';FF_DATA', vm.createContext({}));
let ok = 0, bad = 0;
const check = (n, v, x = '') => { v ? ok++ : bad++; console.log(`  ${v ? 'ok  ' : 'FAIL'}  ${n}${v ? '' : '  -> ' + x}`); };
const items = D.companies.filter(c => c.fv > 0).map(c => ({ c, cap: c.mcap, up: c.upside }));
for (const [W, H] of [[1048, 340], [1400, 420], [358, 284]]) {
  const t = Date.now(), L = F.layout(items, W, H), ms = Date.now() - t, N = L.nodes;
  check(`${W}px: every company has a dot`, N.length === items.length);
  let hit = 0;
  for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) if (Math.hypot(N[i].x - N[j].x, N[i].y - N[j].y) < N[i].r + N[j].r - 0.05) hit++;
  check(`${W}px: no two dots overlap`, hit === 0, hit);
  check(`${W}px: all of it fits`, L.reach <= H / 2 + 0.5 && N.every(n => n.x - n.r > -14 && n.x + n.r < W + 14), L.reach);
  check(`${W}px: cheaper is right of the line, dearer is left`, N.every(n => (n.d.up > 0.001 ? n.x > L.line : n.d.up < -0.001 ? n.x < L.line : true)));
  check(`${W}px: quick enough for a phone (${ms} ms here)`, ms < 400, ms);
}
check('twice our value and half our value sit equally far from the line', Math.abs(F.pos(-0.5) + F.pos(1)) < 1e-9);
console.log(`\n${ok} passed, ${bad} failed`); process.exit(bad ? 1 : 0);
