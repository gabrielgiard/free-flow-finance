/* Checks for the FreeFlow Terminal's logic (docs/terminal.js, FF_TERM_CORE).

       node terminal_test.js

   The terminal is only as good as its command line: a ticker that loads the
   wrong company, a screen that quietly drops a condition, or a market clock
   that says "open" on Thanksgiving would all look fine on screen and be
   wrong. These run the real parser, screener, index and clock on awkward
   inputs and on the live library. */

const fs = require('fs');
const T = require('./docs/terminal.js');

let passed = 0, failed = 0;
function check(name, ok, detail) {
  if (ok) { passed++; console.log('  ok    ' + name); }
  else { failed++; console.log('  FAIL  ' + name + (detail !== undefined ? '  -> ' + JSON.stringify(detail) : '')); }
}

// the live library
const src = fs.readFileSync(__dirname + '/docs/data.js', 'utf8');
const FF_DATA = JSON.parse(src.slice(src.indexOf('=') + 1).trim().replace(/;\s*$/, ''));
const ix = T.index(FF_DATA.companies);
const P = q => T.parse(q, ix);

console.log('commands');
{
  check('a ticker alone loads it', P('nvda').kind === 'run' && P('nvda').t === 'NVDA' && P('nvda').fn === null);
  check('ticker and function, either order', P('NVDA CH').fn === 'CH' && P('ch nvda').t === 'NVDA' && P('ch nvda').fn === 'CH');
  check('a function alone keeps the panel\'s company', P('dcf').fn === 'DCF' && P('dcf').t === null);
  check('aliases: chart, model, peers, screen, ?', P('chart').fn === 'CH' && P('model').fn === 'DCF' && P('peers').fn === 'COMP' && P('screen').fn === 'SCR' && P('?').fn === 'HELP');
  check('two tickers compare', P('AAPL MSFT').fn === 'CMP' && P('AAPL MSFT').t2 === 'MSFT');
  check('CMP needs two', P('CMP AAPL').kind === 'error');
  check('ticker punctuation: brkb, brk-b, BRK/B', ['brkb', 'brk-b', 'BRK/B', 'brk.b'].every(q => P(q).t === 'BRK.B'));
  check('company names: coca cola, Coca-Cola, hermes (no accent), toyota', P('coca cola').t === 'KO' && P('Coca-Cola').t === 'KO' && P('hermes').t === 'RMS' && P('toyota').t === 'TM');
  check('names people use: tsmc, google, facebook', P('tsmc').t === 'TSM' && P('google ch').t === 'GOOGL' && P('facebook').t === 'META');
  check('a name with a function: "toyota dcf"', P('toyota dcf').fn === 'DCF' && P('toyota dcf').t === 'TM');
  check('nonsense is an error with a hint', P('zzqqx').kind === 'error' && /HELP/.test(P('zzqqx').msg));
  check('empty is an error, not a crash', P('   ').kind === 'error');
  check('the screener keeps its conditions as typed', JSON.stringify(P('SCR up>20 sec:semis').args) === '["up>20","sec:semis"]');
  check('a market function with a ticker sends the ticker to linked panels', P('aapl mkt').fn === 'MKT' && P('aapl mkt').also === 'AAPL' && !P('aapl mkt').t);
  check('REL with a ticker: its sector, and the ticker is followed', P('REL NVDA').fn === 'REL' && P('REL NVDA').also === 'NVDA');
  check('workspace words', P('LAYOUT 6').kind === 'word' && P('LAYOUT 6').arg === '6' && P('reset').word === 'RESET' && P('link b').arg === 'b');
  check('a number runs that line of the panel menu', P('3').kind === 'word' && P('3').word === 'MENU' && P('12').arg === '12');
  check('P1 to P6 picks a panel', P('p3').word === 'FOCUS' && P('p3').arg === '3' && P('P7').kind !== 'word');
  check('BACK is a workspace word', P('back').word === 'BACK');
  check('market codes: SPX, eurusd, EUR/USD, gold, oil, 10y', P('SPX').k === '^GSPC' && P('eurusd').k === 'EURUSD=X' && P('EUR/USD').k === 'EURUSD=X' && P('gold').k === 'GC=F' && P('oil').k === 'CL=F' && P('10y').k === '^TNX' && P('SPX').fn === 'MCH');
  check('a market with CH or MCH charts it', P('dax ch').k === '^GDAXI' && P('MCH NIKKEI').k === '^N225');
  check('MCH without a market says what to type', P('MCH').kind === 'error' && P('MCH zzz').kind === 'error');
  check('"3m" is still the company 3M, not a Treasury bill', P('3m').t === 'MMM');
  check('the market functions', ['WORLD', 'FX', 'COMM', 'CURVE', 'MACRO'].every(f => P(f).fn === f) && P('yields').fn === 'CURVE' && P('forex').fn === 'FX');
  // no ticker may be swallowed by a function name or a workspace word
  const words = Object.keys(T.FUNCS).concat(Object.keys(T.ALIAS), ['LAYOUT', 'RESET', 'CLEAR', 'EXIT', 'QUIT', 'LINK', 'MAX', 'BACK'],
    T.TMKT.map(m => m.c), ...T.TMKT.map(m => m.also || []));
  const clash = FF_DATA.companies.filter(c => words.includes(c.t.toUpperCase())).map(c => c.t);
  check('no ticker in the library is also a command word', clash.length === 0, clash);
  // every company can be loaded by its own ticker
  const codes = T.TMKT.map(m => m.c);
  check('every market has its own code', new Set(codes).size === codes.length && T.TMKT.every(m => T.marketOf(m.c) === m && T.marketOf(m.k) === m));
  check('every menu line is a real function, and each menu fits two digits', ['sec', 'mkt'].every(k => T.MENU[k].every(f => T.FUNCS[f]) && T.MENU[k].length <= 99) && T.MENU.sec.every(f => T.FUNCS[f].sec) && T.MENU.mkt.every(f => !T.FUNCS[f].sec));
  const lost = FF_DATA.companies.filter(c => P(c.t).t !== c.t).map(c => c.t);
  check(`every one of ${FF_DATA.companies.length} tickers loads itself`, lost.length === 0, lost.slice(0, 10));
  const lostName = FF_DATA.companies.filter(c => !T.nameSearch(c.n, ix, 8).some(x => x.t === c.t)).map(c => c.t);
  check('every company is found by its own name', lostName.length === 0, lostName.slice(0, 10));
}

console.log('screener');
{
  const S = a => T.parseScreen(a, FF_DATA.sectors);
  const s1 = S(['up>20', 'sec:semis', 'fcfy>=3', 'sort:+evfcf']);
  check('parses metric conditions', s1.filters.some(f => f.k === 'up' && f.op === '>' && f.v === 20) && s1.filters.some(f => f.k === 'fcfy' && f.op === '>=' && f.v === 3));
  check('parses a sector', s1.filters.some(f => f.k === 'sec' && f.v === 'semis'));
  check('sort ascending with +', s1.sort === 'evfcf' && s1.desc === false);
  check('sectors by prefix of the name', S(['sec:health']).filters[0].v === 'health' && S(['sector:Semi']).filters[0].v === 'semis');
  check('trillions: mcap>1t means 1000 ($B)', S(['mcap>1t']).filters[0].v === 1000);
  check('percent signs are fine', S(['up>20%']).filters[0].v === 20);
  check('aliases: upside, yield, growth', S(['upside>10', 'yield>2', 'growth>5']).filters.map(f => f.k).join() === 'up,fcfy,g');
  check('ratings: sb, buy+, hold', S(['rating:sb']).filters[0].v === 'Strong Buy' && S(['buy+']).filters[0].v === 'Buy+' && S(['r:hold']).filters[0].v === 'Hold');
  const bad = S(['foo>3', 'sec:moon', 'gibberish']);
  check('mistakes are reported, not ignored', bad.errors.length === 3 && bad.filters.length === 0, bad.errors);

  const all = FF_DATA.companies;
  const run = a => T.screen(all, S(a), { hist: null });
  const r1 = run(['up>20']);
  check('up>20 returns only upside above 20%', r1.rows.every(c => c.upside > 0.20) && r1.total === all.filter(c => c.upside > 0.20).length);
  const r2 = run(['up>20', 'sec:semis']);
  check('conditions all hold together', r2.rows.every(c => c.upside > 0.20 && c.sec === 'semis'));
  const r3 = run(['sort:mcap', 'limit:5']);
  check('sort and limit', r3.rows.length === 5 && r3.rows.every((c, i, a) => !i || a[i - 1].mcap >= c.mcap));
  const r4 = run(['buy+']);
  check('Buy or better', r4.rows.every(c => c.rating === 'Buy' || c.rating === 'Strong Buy'));
  const r5 = run(['bank']);
  check('bank: only companies on the excess-return model', r5.total > 0 && r5.rows.every(c => c.ri));
  const r6 = run(['evfcf<15']);
  check('negative cash flow never passes "EV/FCF below 15"', r6.rows.every(c => c.ev_fcf > 0 && c.ev_fcf < 15));
  const r7 = run(['sort:+up', 'limit:3']);
  check('ascending sort puts the most downside first', r7.rows[0].upside <= r7.rows[1].upside);
}

console.log('price changes and the index');
{
  const hist = {
    AAA: { from: '2026-01-05', to: '2026-01-09', c: [100, 110, 121, 121, 133.1], d: [0, 1, 2, 3, 4] },
    BBB: { from: '2026-01-05', to: '2026-01-09', c: [50, 50, 50, 50, 50], d: [0, 1, 2, 3, 4] },
  };
  const a = { t: 'AAA', price: 133.1, mcap: 300 }, b = { t: 'BBB', price: 50, mcap: 100 };
  check('1-day change from the last two closes', Math.abs(T.changeOver(hist, a, 1) - 0.1) < 1e-9);
  check('a price newer than the history counts as today', Math.abs(T.changeOver(hist, { t: 'AAA', price: 146.41 }, 1) - 0.1) < 1e-9);
  check('4-session change', Math.abs(T.changeOver(hist, a, 4) - 0.331) < 1e-9);
  check('no history, no number', T.changeOver(hist, { t: 'ZZZ', price: 1 }, 1) === null && T.changeOver(hist, a, 99) === null);
  const ix2 = T.composite([a, b], hist);
  check('the index starts at 100', Math.abs(ix2.v[0] - 100) < 1e-9);
  // cap-weighted with today's share counts: AAA is $300B of $400B today and
  // was 300 x 100/133.1 a week ago; BBB is flat at $100B
  check('the index is cap-weighted', Math.abs(ix2.v[4] - 100 * 400 / (300 * 100 / 133.1 + 100)) < 1e-6, ix2.v);
  const gap = { CCC: { from: '2026-01-05', to: '2026-01-09', c: [10, 20], d: [0, 4] } };
  const ix3 = T.composite([{ t: 'CCC', mcap: 1, price: 20 }, a], Object.assign({}, hist, gap));
  check('a company missing a day carries its last close', ix3.v.length === 5 && ix3.v.every(isFinite));
  check('no history at all: no index', T.composite([a], {}) === null);
}

console.log('the market clock (New York)');
{
  const at = iso => T.marketStatus(new Date(iso));
  check('Tuesday 10:00 New York: open', at('2026-12-01T15:00:00Z').state === 'open');
  check('open: minutes to the close', at('2026-12-01T15:00:00Z').until === 360);
  check('8:00: pre-market, 90 minutes to the open', at('2026-12-01T13:00:00Z').state === 'pre' && at('2026-12-01T13:00:00Z').until === 90);
  check('17:00: after hours', at('2026-12-01T22:00:00Z').state === 'after');
  check('Saturday: closed', at('2026-12-05T16:00:00Z').state === 'closed');
  check('Thanksgiving: closed, a holiday', at('2026-11-26T16:00:00Z').state === 'closed' && at('2026-11-26T16:00:00Z').holiday);
  check('the day after Thanksgiving closes at 1 p.m.', at('2026-11-27T17:30:00Z').state === 'open' && at('2026-11-27T18:30:00Z').state === 'after' && at('2026-11-27T18:30:00Z').early);
  check('Christmas Eve 2026 closes early too', at('2026-12-24T17:00:00Z').state === 'open' && at('2026-12-24T17:00:00Z').until === 60);
  check('summer time is handled (July: UTC-4)', at('2026-07-15T13:45:00Z').state === 'open' && at('2026-07-15T13:25:00Z').state === 'pre');
  check('winter time is handled (January: UTC-5)', at('2027-01-12T14:45:00Z').state === 'open' && at('2027-01-12T14:25:00Z').state === 'pre');
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
