// Checks the five-year return on every company: node returns_test.js
const fs = require('fs'), path = require('path');
const raw = fs.readFileSync(path.join(__dirname, 'docs', 'data.js'), 'utf8');
global.FF_DATA = JSON.parse(raw.slice(raw.indexOf('{')).trim().replace(/;$/, ''));
const R = require('./docs/returns.js'); let bad = 0, n = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
// By hand: no growth, no debt, margin flat, multiple 20 stays 20: five years of 5% cash on top of the price = 1.25^(1/5)-1.
const flat = { price: 100, shares: 1, netdebt: 0, rev: 50, m0: .1, m1: .1, growth: [0, 0, 0, 0, 0], wacc: .09, sec: 'x' };
ok(Math.abs(R.run(flat, 'now', []).r - (1.25 ** .2 - 1)) < 1e-12, 'flat company');
ok(Math.abs(R.run(flat, 'now', []).parts.cash - R.run(flat, 'now', []).r) < 1e-12, 'flat company earns only cash');
const bank = { price: 10, shares: 1, wacc: .1, tg: .03, ri: { bv: 10, roe0: .1, roe1: .1, pay: 0 } };
ok(Math.abs(R.run(bank, 'now').r - .1) < 1e-12, 'bank at book with 10% ROE returns 10%');
for (const c of FF_DATA.companies) for (const e of R.EXITS) {
  const x = R.run(c, e.id); if (!x || x.wiped) continue; n++;
  ok(isFinite(x.r) && Math.abs(Object.values(x.parts).reduce((a, b) => a + b, 0) - x.r) < 1e-9, c.t + ' parts do not add up');
  ok(Math.abs(c.price * (1 + x.r) ** 5 / x.end - 1) < 1e-9, c.t + ' end value');
}
const banks = FF_DATA.companies.filter(c => c.ri);
ok(banks.length > 50 && banks.every(c => R.run(c)), 'every bank and insurer has a result');
const v = FF_DATA.companies.map(c => R.run(c)).filter(x => x && !x.wiped).map(x => x.r).sort((a, b) => a - b);
console.log(`${n} results checked, ${bad} failed. Covered ${v.length} of ${FF_DATA.companies.length}; median ${(v[v.length >> 1] * 100).toFixed(1)}%, middle 80% from ${(v[Math.floor(v.length * .1)] * 100).toFixed(1)}% to ${(v[Math.floor(v.length * .9)] * 100).toFixed(1)}%`);
process.exit(bad ? 1 : 0);
