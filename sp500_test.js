/* Checks for "What is the S&P 500 worth?" (docs/sp500.js) on the real library.
   Run: node sp500_test.js */
const fs = require('fs'), vm = require('vm');
const ctx = vm.createContext({ console, URLSearchParams, location: { hash: '' }, document: { addEventListener() {}, getElementById: () => null }, window: {} });
const read = f => fs.readFileSync('./docs/' + f, 'utf8');
const D = vm.runInContext(read('data.js') + ';FF_DATA', ctx);
vm.runInContext('var FF_HISTORY = {};' + read('company/_data/markets.js').replace(/window\.FF_HISTORY/g, 'FF_HISTORY'), ctx);
const cs = read('case.js');
vm.runInContext(cs.slice(cs.indexOf('const FF_ENGINE'), cs.indexOf('})();', cs.indexOf('const FF_ENGINE')) + 5), ctx);
const st = read('stress.js');
vm.runInContext(st.slice(st.indexOf('const FF_LAB'), st.indexOf('})();', st.indexOf('const FF_LAB')) + 5), ctx);
const sp = read('sp500.js');
const F = vm.runInContext(sp.slice(sp.indexOf('const FF_SP'), sp.indexOf('})();', sp.indexOf('const FF_SP')) + 5) + ';FF_SP', ctx);
let ok = 0, bad = 0;
const check = (n, v, x = '') => { v ? ok++ : bad++; console.log(`  ${v ? 'ok  ' : 'FAIL'}  ${n}${v ? '' : '  -> ' + x}`); };

const z = F.run({ r: 0, g: 0, m: 0 });
check('500 companies', z.rows.length === 500, z.rows.length);
check('the index level is the real one', z.idx && z.base > 1000, z.base);
check('weights add up to 100%', Math.abs(z.rows.reduce((a, x) => a + x.w, 0) - 1) < 1e-9);
check('the points add up to the gap', Math.abs(z.rows.reduce((a, x) => a + x.pts, 0) - (z.value - z.base)) < 1e-6);
const bySec = D.sectors.reduce((a, s) => a + z.rows.filter(x => x.c.sec === s.k).reduce((p, x) => p + x.pts, 0), 0);
check('and so do the sectors', Math.abs(bySec - (z.value - z.base)) < 1e-6);
const near = F.run({ r: 1e-9, g: 0, m: 0 });
check('rerunning every model in the browser gives the published values', Math.abs(near.value / z.value - 1) < 2e-4, near.value + ' ' + z.value);
check('asking for a higher return lowers it', F.run({ r: 1, g: 0, m: 0 }).value < z.value);
check('faster growth raises it', F.run({ r: 0, g: 2, m: 0 }).value > z.value);
check('fatter margins raise it', F.run({ r: 0, g: 0, m: 10 }).value > z.value);
const im = F.implied(), at = F.run({ r: (im.get - im.ask) * 100, g: 0, m: 0 });
check('at the implied return the value equals the price', im.get && Math.abs(at.value / at.base - 1) < 1e-4, at.value + ' ' + at.base);
check('bear < value < bull', F.total(c => c.fv_bear) < z.value && z.value < F.total(c => c.fv_bull));
const page = read('sector/sp-500/index.html').match(/S&amp;P 500 Fair Value: ([\d,]+)/);
check('the page for search engines shows the same number', page && Math.abs(+page[1].replace(/,/g, '') - z.value) < 1.5, page && page[1] + ' vs ' + z.value);
console.log(`\n${ok} passed, ${bad} failed. Index ${Math.round(z.base)}, our value ${Math.round(z.value)}, implied return ${(im.get * 100).toFixed(2)}% against ${(im.ask * 100).toFixed(2)}% asked.`);
process.exit(bad ? 1 : 0);
