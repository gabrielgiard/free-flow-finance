/* Checks for the confidence, odds and implied-growth maths (docs/trust.js),
   on the real library and the real engine. Run: node trust_test.js */
const fs = require('fs'), vm = require('vm');
const T = require('./docs/trust.js');
const ctx = vm.createContext({ console });
const D = vm.runInContext(fs.readFileSync('./docs/data.js', 'utf8') + ';FF_DATA', ctx);
const src = fs.readFileSync('./docs/case.js', 'utf8');
const grab = n => { const i = src.indexOf('function ' + n); return src.slice(i, src.indexOf('\n}\n', i) + 3); };
const eng = src.slice(src.indexOf('const FF_ENGINE'), src.indexOf('})();', src.indexOf('const FF_ENGINE')) + 5);
const E = vm.runInContext(`(() => { ${eng}; ${grab('caseInputs')} ${grab('caseValue')} ${grab('caseImpliedShift')} return { caseValue, caseImpliedShift }; })()`, ctx);
let ok = 0, bad = 0;
const check = (name, v, extra = '') => { v ? ok++ : bad++; if (!v) console.log('  FAILED', name, extra); };
const cs = D.companies, by = t => cs.find(c => c.t === t);

// implied growth: putting it back into the model must return the price
let worst = 0, solved = 0;
for (const c of cs) {
  const s0 = { dg: 0, m1: c.ri ? c.ri.roe1 : c.m1, wacc: c.wacc, tg: c.tg };
  const i = T.implied(c, E.caseImpliedShift); if (!i) continue;
  solved++;
  const k = E.caseImpliedShift(c, s0, ...(c.ri ? [] : [-0.4, 0.8]));
  worst = Math.max(worst, Math.abs(E.caseValue(c, { ...s0, [c.ri ? 'm1' : 'dg']: k }).perShare / c.price - 1));
  if (!c.ri && c.fv > 0 && Math.abs(c.upside) > 0.02) check(c.t + ' direction', (i.market > i.ours) === (c.upside < 0), JSON.stringify(i) + c.upside);
}
check('implied growth reproduces the price', worst < 1e-4, worst);
check('most companies have an answer', solved > cs.length * 0.85, solved);

// odds: repeatable, centred near the fair value, and bracketing it
for (const t of ['MSFT', 'KO', 'JPM', 'NVDA', '8766']) {
  const c = by(t), a = T.odds(c, E.caseValue), b = T.odds(c, E.caseValue);
  check(t + ' repeatable', a.above === b.above && a.p50 === b.p50);
  check(t + ' centred on the model', Math.abs(a.p50 / c.fv - 1) < 0.06, `${a.p50} vs ${c.fv}`);
  check(t + ' spread brackets it', a.p10 < c.fv && c.fv < a.p90);
  check(t + ' agrees with the upside', (a.above > 0.5) === (a.p50 > c.price));
}

// confidence: every level used, nonsense never rated High
const lv = { High: 0, Medium: 0, Low: 0 };
cs.forEach(c => { const r = T.confidence(c); lv[r.level]++; if (Math.abs(c.upside) > 1 || c.fv <= 0) check(c.t + ' extreme not High', r.level !== 'High'); });
check('levels are spread out', Object.values(lv).every(n => n > cs.length * 0.1), JSON.stringify(lv));

// share counts after splits: market values in the right range ($bn)
for (const [t, lo, hi] of [['CPG', 35, 90], ['8766', 60, 160], ['8035', 60, 260], ['6861', 70, 190], ['HON', 40, 110], ['INTU', 40, 180], ['TCEHY', 250, 800]])
  check(t + ' market value', by(t).mcap > lo && by(t).mcap < hi, by(t).mcap);
console.log(JSON.stringify(lv), `implied growth solved for ${solved} of ${cs.length}`);
console.log(`\n${ok} passed, ${bad} failed`); process.exit(bad ? 1 : 0);
