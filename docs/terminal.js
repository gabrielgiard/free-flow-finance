/* FreeFlow Finance — the FreeFlow Terminal (#/terminal).

   A keyboard-first, multi-panel workspace over the whole library: type a
   ticker and a function ("NVDA CH", "SCR up>20 sec:semis"), and up to six
   linked panels show charts, models, peers, screens and market monitors side
   by side. Everything comes from data the site already publishes (FF_DATA,
   FF_HISTORY, the fair-value history); nothing here is fetched separately,
   and prices are the last close, refreshed by the daily update.

   Layout of this file
     FF_TERM_CORE   pure logic (no page needed, tested by terminal_test.js):
                    command parsing, the screener, metrics, day changes,
                    the composite index, NYSE hours
     TERM / TFN     the workspace: state, panels, linking, the command line
                    and every function a panel can show
*/

/* ================================================================ core === */

const FF_TERM_CORE = (function () {
  'use strict';

  // Functions a panel can show. sec: needs a company. Aliases are what
  // people naturally type.
  const FUNCS = {
    OV:   { sec: true,  name: 'Overview',          help: 'Price, fair value, rating, key numbers and the business in brief' },
    CH:   { sec: true,  name: 'Chart',             help: 'Price over time with fair value, bear and bull lines' },
    DCF:  { sec: true,  name: 'Valuation model',   help: 'The ten-year model behind the fair value, with its sensitivity table' },
    FIN:  { sec: true,  name: 'Financials',        help: 'Revenue, cash flow, margins, multiples and segments' },
    COMP: { sec: true,  name: 'Peers',             help: 'The company against its peers, sortable' },
    BET:  { sec: true,  name: "Market's bet",      help: 'What growth today’s price is assuming' },
    FVH:  { sec: true,  name: 'Fair value history', help: 'How our fair value and rating have moved' },
    NEWS: { sec: true,  name: 'News & catalysts',  help: 'Dated news, upcoming catalysts and the Street view' },
    THES: { sec: true,  name: 'Thesis & risks',    help: 'Bull points, risks and quality scores' },
    EARN: { sec: true,  name: 'Earnings',          help: 'Next report date and the latest results' },
    MKT:  { sec: false, name: 'Market monitor',    help: 'Indices, rates, currencies, commodities and the library on one screen' },
    WORLD:{ sec: false, name: 'World indices',     help: 'Stock markets by region: last close, day, month, year' },
    FX:   { sec: false, name: 'Currencies',        help: 'The dollar, major and emerging currencies, and crypto' },
    COMM: { sec: false, name: 'Commodities',       help: 'Energy, metals and crops' },
    CURVE:{ sec: false, name: 'Treasury curve',    help: 'US yields from 3 months to 30 years, now and a month and a year ago' },
    MACRO:{ sec: false, name: 'Economic calendar', help: 'Fed decisions, inflation and jobs reports, market holidays' },
    MCH:  { sec: false, name: 'Market chart',      help: 'Chart any index, currency, rate or commodity: SPX, EURUSD, UST10Y, GOLD' },
    MOV:  { sec: false, name: 'Movers',            help: 'Biggest gainers and losers, over a day, a week or a month' },
    HEAT: { sec: false, name: 'Heatmap',           help: 'Every company as a tile, coloured by move or upside' },
    SCR:  { sec: false, name: 'Screener',          help: 'Filter the library: SCR up>20 sec:semis fcfy>3' },
    REL:  { sec: false, name: 'Relative value',    help: 'Growth against upside for a sector, as a scatter' },
    CMP:  { sec: false, name: 'Compare',           help: 'Two companies side by side: CMP AAPL MSFT' },
    CAL:  { sec: false, name: 'Earnings calendar', help: 'Who reports in the next weeks' },
    WIRE: { sec: false, name: 'News wire',         help: 'The latest news across every company' },
    WL:   { sec: false, name: 'Watchlist',         help: 'Your starred companies' },
    PORT: { sec: false, name: 'Portfolio',         help: 'Your holdings against fair value' },
    HELP: { sec: false, name: 'Help',              help: 'Every function and shortcut' },
  };
  const ALIAS = {
    OVERVIEW: 'OV', INFO: 'OV', CHART: 'CH', GRAPH: 'CH', PRICE: 'CH', MODEL: 'DCF', VAL: 'DCF', VALUATION: 'DCF',
    FINANCIALS: 'FIN', PEERS: 'COMP', COMPS: 'COMP', IMPLIED: 'BET', FAIR: 'FVH', HISTORY: 'FVH', N: 'NEWS',
    THESIS: 'THES', RISK: 'THES', RISKS: 'THES', EARNINGS: 'EARN', MARKET: 'MKT', MON: 'MKT', MOVERS: 'MOV',
    MAP: 'HEAT', SCREEN: 'SCR', SCREENER: 'SCR', SCATTER: 'REL', VS: 'CMP', COMPARE: 'CMP', CALENDAR: 'CAL',
    WATCH: 'WL', WATCHLIST: 'WL', PORTFOLIO: 'PORT', '?': 'HELP', H: 'HELP',
    INDICES: 'WORLD', WORLDS: 'WORLD', CURRENCIES: 'FX', CURRENCY: 'FX', FOREX: 'FX', COMMODITIES: 'COMM', COMMODITY: 'COMM',
    YIELDS: 'CURVE', RATES: 'CURVE', BONDS: 'CURVE', ECONOMY: 'MACRO', ECON: 'MACRO', FED: 'MACRO', NEWSWIRE: 'WIRE',
  };
  // Short labels for the numbered menus.
  const SHORT = { OV: 'Overview', CH: 'Chart', DCF: 'Model', FIN: 'Financials', COMP: 'Peers', BET: "Market's bet", FVH: 'FV history',
    NEWS: 'News', THES: 'Thesis', EARN: 'Earnings', MKT: 'Monitor', WORLD: 'World', FX: 'FX', COMM: 'Commodities', CURVE: 'Rates',
    MACRO: 'Economy', MOV: 'Movers', HEAT: 'Heatmap', SCR: 'Screener', REL: 'Rel value', CAL: 'Earnings cal', WIRE: 'News wire',
    WL: 'Watchlist', PORT: 'Portfolio', HELP: 'Help', CMP: 'Compare', MCH: 'Chart' };
  // The numbered menu on every panel: a number and Enter runs that line.
  const MENU = {
    sec: ['OV', 'CH', 'DCF', 'FIN', 'COMP', 'BET', 'FVH', 'NEWS', 'THES', 'EARN'],
    mkt: ['MKT', 'WORLD', 'FX', 'COMM', 'CURVE', 'MACRO', 'MOV', 'HEAT', 'SCR', 'REL', 'CAL', 'WIRE', 'WL', 'PORT'],
  };

  /* Markets beyond the companies, one close a day (fetch_history.py WORLD).
     g: equity, fx, rate, comm; r: the group they are listed under; c: the
     code people type; u: how to show it; ten: years to maturity. */
  const TMKT = [
    { k: '^GSPC', n: 'S&P 500', g: 'eq', r: 'Americas', c: 'SPX' },
    { k: '^DJI', n: 'Dow Jones Industrials', g: 'eq', r: 'Americas', c: 'DJIA', also: ['DOWJONES'] },
    { k: '^IXIC', n: 'Nasdaq Composite', g: 'eq', r: 'Americas', c: 'NASDAQ' },
    { k: '^RUT', n: 'Russell 2000', g: 'eq', r: 'Americas', c: 'RUSSELL' },
    { k: '^GSPTSE', n: 'S&P/TSX Composite', g: 'eq', r: 'Americas', c: 'TSX' },
    { k: '^BVSP', n: 'Bovespa (Brazil)', g: 'eq', r: 'Americas', c: 'BOVESPA' },
    { k: '^MXX', n: 'IPC (Mexico)', g: 'eq', r: 'Americas', c: 'IPC' },
    { k: '^STOXX50E', n: 'Euro Stoxx 50', g: 'eq', r: 'Europe', c: 'STOXX50' },
    { k: '^FTSE', n: 'FTSE 100', g: 'eq', r: 'Europe', c: 'FTSE' },
    { k: '^GDAXI', n: 'DAX', g: 'eq', r: 'Europe', c: 'DAX' },
    { k: '^FCHI', n: 'CAC 40', g: 'eq', r: 'Europe', c: 'CAC' },
    { k: '^IBEX', n: 'IBEX 35', g: 'eq', r: 'Europe', c: 'IBEX' },
    { k: 'FTSEMIB.MI', n: 'FTSE MIB', g: 'eq', r: 'Europe', c: 'FTSEMIB' },
    { k: '^SSMI', n: 'SMI (Switzerland)', g: 'eq', r: 'Europe', c: 'SMI' },
    { k: '^AEX', n: 'AEX (Netherlands)', g: 'eq', r: 'Europe', c: 'AEX' },
    { k: '^N225', n: 'Nikkei 225', g: 'eq', r: 'Asia-Pacific', c: 'NIKKEI' },
    { k: '^HSI', n: 'Hang Seng', g: 'eq', r: 'Asia-Pacific', c: 'HANGSENG' },
    { k: '000001.SS', n: 'Shanghai Composite', g: 'eq', r: 'Asia-Pacific', c: 'SHANGHAI' },
    { k: '^KS11', n: 'KOSPI', g: 'eq', r: 'Asia-Pacific', c: 'KOSPI' },
    { k: '^TWII', n: 'Taiwan Weighted', g: 'eq', r: 'Asia-Pacific', c: 'TAIEX' },
    { k: '^BSESN', n: 'BSE Sensex', g: 'eq', r: 'Asia-Pacific', c: 'SENSEX' },
    { k: '^AXJO', n: 'S&P/ASX 200', g: 'eq', r: 'Asia-Pacific', c: 'ASX200' },
    { k: '^STI', n: 'Straits Times', g: 'eq', r: 'Asia-Pacific', c: 'STI' },
    { k: '^VIX', n: 'VIX volatility', g: 'eq', r: 'Volatility', c: 'VIX', inv: true },
    { k: 'DX-Y.NYB', n: 'Dollar index', g: 'fx', r: 'The dollar', c: 'DXY', d: 2 },
    { k: 'EURUSD=X', n: 'Euro', g: 'fx', r: 'Majors', c: 'EURUSD', pair: 'EUR/USD', d: 4 },
    { k: 'GBPUSD=X', n: 'British pound', g: 'fx', r: 'Majors', c: 'GBPUSD', pair: 'GBP/USD', d: 4 },
    { k: 'JPY=X', n: 'Japanese yen', g: 'fx', r: 'Majors', c: 'USDJPY', pair: 'USD/JPY', d: 2 },
    { k: 'CHF=X', n: 'Swiss franc', g: 'fx', r: 'Majors', c: 'USDCHF', pair: 'USD/CHF', d: 4 },
    { k: 'CAD=X', n: 'Canadian dollar', g: 'fx', r: 'Majors', c: 'USDCAD', pair: 'USD/CAD', d: 4 },
    { k: 'AUDUSD=X', n: 'Australian dollar', g: 'fx', r: 'Majors', c: 'AUDUSD', pair: 'AUD/USD', d: 4 },
    { k: 'CNY=X', n: 'Chinese yuan', g: 'fx', r: 'Emerging', c: 'USDCNY', pair: 'USD/CNY', d: 4 },
    { k: 'MXN=X', n: 'Mexican peso', g: 'fx', r: 'Emerging', c: 'USDMXN', pair: 'USD/MXN', d: 3 },
    { k: 'INR=X', n: 'Indian rupee', g: 'fx', r: 'Emerging', c: 'USDINR', pair: 'USD/INR', d: 2 },
    { k: 'BTC-USD', n: 'Bitcoin', g: 'fx', r: 'Crypto', c: 'BTC', also: ['BITCOIN'], u: 'usd' },
    { k: 'ETH-USD', n: 'Ether', g: 'fx', r: 'Crypto', c: 'ETH', also: ['ETHER', 'ETHEREUM'], u: 'usd' },
    { k: 'SOL-USD', n: 'Solana', g: 'fx', r: 'Crypto', c: 'SOL', u: 'usd' },
    { k: '^IRX', n: '3-month bill', g: 'rate', r: 'Treasuries', c: 'UST3M', ten: 0.25 },
    { k: '^FVX', n: '5-year note', g: 'rate', r: 'Treasuries', c: 'UST5Y', ten: 5 },
    { k: '^TNX', n: '10-year note', g: 'rate', r: 'Treasuries', c: 'UST10Y', ten: 10, also: ['10Y', 'TNOTE'] },
    { k: '^TYX', n: '30-year bond', g: 'rate', r: 'Treasuries', c: 'UST30Y', ten: 30, also: ['30Y'] },
    { k: 'CL=F', n: 'WTI crude', g: 'comm', r: 'Energy', c: 'WTI', unit: '$/bbl', also: ['OIL', 'CRUDE'] },
    { k: 'BZ=F', n: 'Brent crude', g: 'comm', r: 'Energy', c: 'BRENT', unit: '$/bbl' },
    { k: 'NG=F', n: 'Natural gas', g: 'comm', r: 'Energy', c: 'NATGAS', unit: '$/MMBtu', d: 3 },
    { k: 'RB=F', n: 'Gasoline', g: 'comm', r: 'Energy', c: 'GASOLINE', unit: '$/gal', d: 3 },
    { k: 'GC=F', n: 'Gold', g: 'comm', r: 'Metals', c: 'GOLD', unit: '$/oz' },
    { k: 'SI=F', n: 'Silver', g: 'comm', r: 'Metals', c: 'SILVER', unit: '$/oz' },
    { k: 'PL=F', n: 'Platinum', g: 'comm', r: 'Metals', c: 'PLATINUM', unit: '$/oz' },
    { k: 'HG=F', n: 'Copper', g: 'comm', r: 'Metals', c: 'COPPER', unit: '$/lb', d: 3 },
    { k: 'ZC=F', n: 'Corn', g: 'comm', r: 'Crops', c: 'CORN', unit: '¢/bu' },
    { k: 'ZW=F', n: 'Wheat', g: 'comm', r: 'Crops', c: 'WHEAT', unit: '¢/bu' },
    { k: 'ZS=F', n: 'Soybeans', g: 'comm', r: 'Crops', c: 'SOYBEANS', unit: '¢/bu' },
    { k: 'KC=F', n: 'Coffee', g: 'comm', r: 'Crops', c: 'COFFEE', unit: '¢/lb' },
    { k: 'CC=F', n: 'Cocoa', g: 'comm', r: 'Crops', c: 'COCOA', unit: '$/t', d: 0 },
    { k: 'SB=F', n: 'Sugar', g: 'comm', r: 'Crops', c: 'SUGAR', unit: '¢/lb' },
  ];
  /* TMKT end */
  const MKTBY = new Map();
  TMKT.forEach(m => { MKTBY.set(m.k, m); MKTBY.set(m.c, m); (m.also || []).forEach(a => MKTBY.set(a, m)); });
  function marketOf(tok) {
    const u = String(tok || '').toUpperCase().replace(/[\s/]/g, '');
    return MKTBY.get(u) || MKTBY.get(String(tok || '')) || null;
  }
  // Workspace words: they change the workspace rather than a panel.
  const WORDS = new Set(['LAYOUT', 'RESET', 'CLEAR', 'EXIT', 'QUIT', 'LINK', 'MAX', 'BACK']);

  function index(companies) {
    const byT = new Map(), byU = new Map();
    for (const c of companies) { byT.set(c.t, c); byU.set(c.t.toUpperCase(), c); }
    return { companies, byT, byU };
  }

  function fnOf(tok) {
    const u = String(tok || '').toUpperCase();
    if (FUNCS[u]) return u;
    if (ALIAS[u]) return ALIAS[u];
    return null;
  }

  // A ticker as typed: exact, then with the punctuation people drop or change
  // ("BRKB", "BRK-B", "EL PA" is not handled: that would be two tokens).
  function tickerOf(tok, ix) {
    const u = String(tok || '').toUpperCase();
    if (!u) return null;
    if (ix.byU.has(u)) return ix.byU.get(u).t;
    const loose = u.replace(/[-/]/g, '.');
    if (ix.byU.has(loose)) return ix.byU.get(loose).t;
    for (const c of ix.companies) if (c.t.replace(/[.\-]/g, '').toUpperCase() === u.replace(/[.\-]/g, '')) return c.t;
    return null;
  }

  // Free-text company names: "nvidia", "coca cola", "hermes".
  // "Coca-Cola" and "coca cola", "Hermès" and "hermes" are the same name.
  function fold(s) { return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9.]+/g, ' ').trim(); }
  // Names people use that are not in the company's legal name.
  const NICK = { tsmc: 'TSM', google: 'GOOGL', facebook: 'META', instagram: 'META', coke: 'KO', bofa: 'BAC', 'jp morgan': 'JPM', berkshire: 'BRK.B', 'j&j': 'JNJ', lilly: 'LLY', tiktok: null };
  function nameSearch(q, ix, limit = 8) {
    const f = fold(q);
    if (!f) return [];
    const scored = [];
    const nick = NICK[f] && ix.byT.get(NICK[f]);
    if (nick) scored.push([200, nick]);
    for (const c of ix.companies) {
      const n = fold(c.n), t = c.t.toLowerCase();
      let s = 0;
      if (nick === c) continue;
      if (t === f) s = 100;
      else if (t.startsWith(f)) s = 80 - t.length;
      else if (n.startsWith(f)) s = 70;
      else if (new RegExp('\\b' + f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(n)) s = 55;
      else if (n.includes(f)) s = 35;
      if (s) scored.push([s + Math.min(10, Math.log10(1 + (c.mcap || 0)) * 2), c]);
    }
    return scored.sort((a, b) => b[0] - a[0]).slice(0, limit).map(x => x[1]);
  }

  /* Parse one command line. Returns
       { kind: 'run', fn, t, t2, args }   a function in the active panel
       { kind: 'word', word, arg }        a workspace command
       { kind: 'error', msg }                                              */
  function parse(input, ix) {
    const raw = String(input || '').trim();
    if (!raw) return { kind: 'error', msg: 'Type a ticker or a function. HELP lists them all.' };
    const toks = raw.split(/\s+/);
    const first = toks[0].toUpperCase();
    if (WORDS.has(first)) return { kind: 'word', word: first, arg: toks.slice(1).join(' ') };
    // a number runs that line of the panel's menu; P1 to P6 picks a panel
    if (/^\d{1,2}$/.test(first) && toks.length === 1) return { kind: 'word', word: 'MENU', arg: first };
    if (/^P[1-6]$/.test(first) && toks.length === 1) return { kind: 'word', word: 'FOCUS', arg: first.slice(1) };
    // a market: "SPX", "eurusd ch", "MCH GOLD"
    {
      const fnHead = fnOf(toks[0]);
      const rest0 = fnHead ? toks.slice(1) : toks;
      const tail = rest0.length === 2 ? fnOf(rest0[1]) : null;
      const mk = rest0.length >= 1 && rest0.length <= 2 && (rest0.length === 1 || tail === 'CH' || tail === 'MCH') && !tickerOf(rest0[0], ix) ? marketOf(rest0[0]) : null;
      if (mk && (!fnHead || fnHead === 'CH' || fnHead === 'MCH')) return { kind: 'run', fn: 'MCH', t: null, k: mk.k, args: [] };
    }

    let fn = null, t = null, t2 = null;
    const rest = [];
    toks.forEach((tok, i) => {
      const f = fn ? null : fnOf(tok);
      // the screener keeps its own arguments as typed
      if (fn === 'REL' && !t && tickerOf(tok, ix)) { t = tickerOf(tok, ix); return; }
      if (['SCR', 'HEAT', 'MOV', 'REL', 'CAL', 'WIRE', 'WORLD', 'FX', 'COMM', 'CURVE', 'MACRO', 'MCH'].includes(fn)) { rest.push(tok); return; }
      if (f && !(i > 0 && tickerOf(tok, ix) && fn)) { fn = f; return; }
      const tk = tickerOf(tok, ix);
      if (tk && !t) { t = tk; return; }
      if (tk && !t2) { t2 = tk; return; }
      rest.push(tok);
    });
    // "nvidia", "coca cola ch": try the leftover words as a company name
    if (!t && rest.length && !['SCR', 'HEAT', 'MOV', 'REL', 'CAL', 'WIRE', 'WORLD', 'FX', 'COMM', 'CURVE', 'MACRO', 'MCH'].includes(fn)) {
      const hit = nameSearch(rest.join(' '), ix, 1)[0];
      if (hit) { t = hit.t; rest.length = 0; }
    }
    if (!fn && t && t2 && !rest.length) fn = 'CMP';   // "AAPL MSFT"
    if (fn === 'CMP') {
      if (!t || !t2) return { kind: 'error', msg: 'CMP needs two tickers, for example CMP AAPL MSFT.' };
      return { kind: 'run', fn, t, t2, args: rest };
    }
    if (!fn && !t) return { kind: 'error', msg: `Nothing called “${raw}”. Try a ticker (NVDA), a company name, or HELP.` };
    if (fn === 'MCH') return { kind: 'error', msg: 'MCH needs a market, for example MCH SPX, MCH GOLD or MCH EURUSD. WORLD, FX and COMM list them.' };
    if (fn && FUNCS[fn].sec === false && t) {
      // "AAPL MKT": the ticker goes to the linked panels, the function here
      return { kind: 'run', fn, t: null, args: rest, also: t };
    }
    return { kind: 'run', fn, t, args: rest };
  }

  /* ---------------------------------------------------------- numbers --- */

  // Daily change from the price history: the last close against the one
  // before it (or against the latest close if the price is newer).
  function closes(hist, t) {
    const h = hist && hist[t];
    return h && Array.isArray(h.c) && h.c.length ? h : null;
  }
  function changeOver(hist, c, sessions) {
    const h = closes(hist, c.t);
    if (!h) return null;
    const a = h.c, last = a[a.length - 1];
    const fresh = Math.abs(last / c.price - 1) < 0.0005;
    const i = a.length - 1 - (fresh ? sessions : sessions - 1);
    if (i < 0 || !(a[i] > 0)) return null;
    return c.price / a[i] - 1;
  }

  // Values the screener and the tables sort by. Percentages are in percent,
  // money in $ billions, as people type them.
  const METRICS = {
    up:    { k: 'Upside to fair value', u: '%', get: c => c.upside * 100 },
    mx:    { k: 'Upside, peer multiples', u: '%', get: c => (c.mx ? c.mx.upside * 100 : null) },
    price: { k: 'Price', u: '$', get: c => c.price },
    fv:    { k: 'Fair value', u: '$', get: c => c.fv },
    mcap:  { k: 'Market cap', u: '$B', get: c => c.mcap },
    fcfy:  { k: 'FCF yield', u: '%', get: c => (c.fcf_yield == null ? null : c.fcf_yield * 100) },
    evfcf: { k: 'EV / FCF', u: 'x', get: c => (c.ev_fcf > 0 ? c.ev_fcf : null) },
    evs:   { k: 'EV / sales', u: 'x', get: c => c.ev_sales },
    g:     { k: '5-yr revenue growth', u: '%', get: c => (c.cagr5 == null ? null : c.cagr5 * 100) },
    m:     { k: 'Cash margin', u: '%', get: c => (c.m0 == null ? null : c.m0 * 100) },
    wacc:  { k: 'Discount rate', u: '%', get: c => c.wacc * 100 },
    tv:    { k: 'Value after year 10', u: '%', get: c => c.tv_pct },
    pb:    { k: 'Price / book', u: 'x', get: c => (c.pb > 0 ? c.pb : null) },
    r40:   { k: 'Rule of 40', u: '', get: c => c.rule40 },
    chg:   { k: '1-day change', u: '%', get: (c, x) => pctOrNull(changeOver(x.hist, c, 1)) },
    w:     { k: '1-week change', u: '%', get: (c, x) => pctOrNull(changeOver(x.hist, c, 5)) },
    mo:    { k: '1-month change', u: '%', get: (c, x) => pctOrNull(changeOver(x.hist, c, 21)) },
    y:     { k: '1-year change', u: '%', get: (c, x) => pctOrNull(changeOver(x.hist, c, 250)) },
  };
  const METRIC_ALIAS = { upside: 'up', cap: 'mcap', marketcap: 'mcap', yield: 'fcfy', fcf: 'fcfy', growth: 'g', margin: 'm', day: 'chg', '1d': 'chg', '1w': 'w', week: 'w', '1m': 'mo', month: 'mo', '1y': 'y', year: 'y', 'p/b': 'pb' };
  function pctOrNull(v) { return v == null ? null : v * 100; }
  function metricKey(k) { const l = String(k).toLowerCase(); return METRICS[l] ? l : METRIC_ALIAS[l] || null; }

  const RATINGS = ['Strong Buy', 'Buy', 'Hold', 'Reduce', 'Sell'];
  const RATING_ALIAS = { sb: 'Strong Buy', strongbuy: 'Strong Buy', 'strong-buy': 'Strong Buy', buy: 'Buy', hold: 'Hold', reduce: 'Reduce', sell: 'Sell', buys: 'Buy+' };

  /* SCR arguments -> { filters: [...], sort, desc, limit, errors }.
     Filters: metric>n  metric<n  metric>=n  metric=n  (n may end in %, B, T)
              sec:semis  rating:buy  rating:buy+ (Buy or better)  name:bank
              bank (banks and insurers only)  sp500 (index members)      */
  function parseScreen(args, sectors) {
    const out = { filters: [], sort: 'up', desc: true, limit: 100, errors: [] };
    const secKeys = (sectors || []).map(s => s.k);
    for (const raw of args) {
      const a = String(raw);
      let m = a.match(/^([a-z0-9/]+)\s*(>=|<=|>|<|=)\s*(-?[\d.]+)\s*(%|b|t|x)?$/i);
      if (m) {
        const k = metricKey(m[1]);
        if (!k) { out.errors.push(`unknown field “${m[1]}”`); continue; }
        let v = parseFloat(m[3]);
        if (m[4] && /t/i.test(m[4]) && k === 'mcap') v *= 1000;
        out.filters.push({ k, op: m[2], v });
        continue;
      }
      m = a.match(/^(sec|sector|rating|r|name|sort|limit|top):(.+)$/i);
      if (m) {
        const key = m[1].toLowerCase(), val = m[2];
        if (key === 'sec' || key === 'sector') {
          const hit = secKeys.find(k => k === val.toLowerCase()) ||
            (sectors || []).find(s => s.n.toLowerCase().startsWith(val.toLowerCase()) || s.k.startsWith(val.toLowerCase()));
          if (!hit) { out.errors.push(`no sector “${val}” (try ${secKeys.join(', ')})`); continue; }
          out.filters.push({ k: 'sec', op: '=', v: typeof hit === 'string' ? hit : hit.k });
        } else if (key === 'rating' || key === 'r') {
          const r = RATING_ALIAS[val.toLowerCase().replace(/\s/g, '')] || RATINGS.find(x => x.toLowerCase() === val.toLowerCase());
          if (!r) { out.errors.push(`no rating “${val}”`); continue; }
          out.filters.push({ k: 'rating', op: '=', v: r });
        } else if (key === 'name') {
          out.filters.push({ k: 'name', op: '~', v: val.toLowerCase() });
        } else if (key === 'sort') {
          const desc = !val.startsWith('+');
          const k = metricKey(val.replace(/^[+-]/, ''));
          if (!k) { out.errors.push(`can’t sort by “${val}”`); continue; }
          out.sort = k; out.desc = desc;
        } else {
          const n = parseInt(val, 10);
          if (n > 0) out.limit = Math.min(n, 500);
        }
        continue;
      }
      if (/^(bank|banks|insurers?)$/i.test(a)) { out.filters.push({ k: 'bank', op: '=', v: true }); continue; }
      if (/^(sp500|s&p500|sp)$/i.test(a)) { out.filters.push({ k: 'sp500', op: '=', v: true }); continue; }
      if (/^(buy\+|buys)$/i.test(a)) { out.filters.push({ k: 'rating', op: '=', v: 'Buy+' }); continue; }
      out.errors.push(`didn’t understand “${a}”`);
    }
    return out;
  }

  function screen(companies, spec, ctx) {
    const x = ctx || {};
    const pass = c => spec.filters.every(f => {
      if (f.k === 'sec') return c.sec === f.v;
      if (f.k === 'bank') return !!c.ri && c.ri.kind !== 'utility';
      if (f.k === 'sp500') return !!c.sp;
      if (f.k === 'name') return (c.n + ' ' + c.t).toLowerCase().includes(f.v);
      if (f.k === 'rating') return f.v === 'Buy+' ? (c.rating === 'Buy' || c.rating === 'Strong Buy') : c.rating === f.v;
      const v = METRICS[f.k].get(c, x);
      if (v == null || isNaN(v)) return false;
      switch (f.op) {
        case '>': return v > f.v;
        case '<': return v < f.v;
        case '>=': return v >= f.v;
        case '<=': return v <= f.v;
        default: return Math.abs(v - f.v) < 1e-9 || Math.round(v) === f.v;
      }
    });
    const key = METRICS[spec.sort] || METRICS.up;
    const rows = companies.filter(pass).map(c => ({ c, v: key.get(c, x) }));
    rows.sort((a, b) => {
      if (a.v == null && b.v == null) return 0;
      if (a.v == null) return 1;
      if (b.v == null) return -1;
      return spec.desc ? b.v - a.v : a.v - b.v;
    });
    return { total: rows.length, rows: rows.slice(0, spec.limit).map(r => r.c) };
  }

  /* A cap-weighted index of the whole library from the price histories,
     rebased to 100 a year ago: the FreeFlow index. Each company's weight is
     its market cap; days where a company has no close carry its last one. */
  function composite(companies, hist) {
    const series = [];
    let start = null;
    for (const c of companies) {
      const h = closes(hist, c.t);
      if (!h || !h.d || h.d.length !== h.c.length) continue;
      const from = Date.parse(h.from + 'T00:00:00Z');
      series.push({ c, h, from });
      if (start == null || from < start) start = from;
    }
    if (!series.length) return null;
    // the union of trading days
    const days = new Set();
    for (const s of series) for (const d of s.h.d) days.add(s.from + d * 86400000);
    const axis = Array.from(days).sort((a, b) => a - b);
    const total = series.reduce((a, s) => a + (s.c.mcap || 0), 0);
    const val = new Float64Array(axis.length);
    for (const s of series) {
      const w = (s.c.mcap || 0) / total, a = s.h.c, last = a[a.length - 1];
      if (!(last > 0) || !w) continue;
      let j = 0, cur = a[0];
      for (let i = 0; i < axis.length; i++) {
        while (j < s.h.d.length && s.from + s.h.d[j] * 86400000 <= axis[i]) { cur = a[j]; j++; }
        val[i] += w * (cur / last);
      }
    }
    const base = val[0] || 1;
    return { t: axis, v: Array.from(val, x => (x / base) * 100) };
  }

  /* NYSE hours, in New York time. Holidays from market_calendar.py. */
  const HOLIDAYS = new Set([
    '2026-01-01', '2026-01-19', '2026-02-16', '2026-04-03', '2026-05-25', '2026-06-19', '2026-07-03',
    '2026-09-07', '2026-11-26', '2026-12-25',
    '2027-01-01', '2027-01-18', '2027-02-15', '2027-03-26', '2027-05-31', '2027-06-18', '2027-07-05',
    '2027-09-06', '2027-11-25', '2027-12-24',
  ]);
  const EARLY = new Set(['2026-11-27', '2026-12-24', '2027-11-26']);   // 1 p.m. closes
  function nyParts(date) {
    const f = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour12: false, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', weekday: 'short' });
    const p = {};
    for (const x of f.formatToParts(date)) p[x.type] = x.value;
    return { ymd: `${p.year}-${p.month}-${p.day}`, wd: p.weekday, h: +p.hour % 24, m: +p.minute, s: +p.second };
  }
  function marketStatus(date) {
    const p = nyParts(date || new Date());
    const mins = p.h * 60 + p.m;
    const closeAt = EARLY.has(p.ymd) ? 13 * 60 : 16 * 60;
    const trading = !['Sat', 'Sun'].includes(p.wd) && !HOLIDAYS.has(p.ymd);
    let state, until;
    if (!trading) { state = 'closed'; until = null; }
    else if (mins < 4 * 60) { state = 'closed'; until = 4 * 60 - mins; }
    else if (mins < 9 * 60 + 30) { state = 'pre'; until = 9 * 60 + 30 - mins; }
    else if (mins < closeAt) { state = 'open'; until = closeAt - mins; }
    else if (mins < 20 * 60) { state = 'after'; until = 20 * 60 - mins; }
    else { state = 'closed'; until = null; }
    return { state, until, ny: p, holiday: HOLIDAYS.has(p.ymd), early: EARLY.has(p.ymd) };
  }

  const api = { HOLIDAYS, EARLY, FUNCS, ALIAS, SHORT, MENU, TMKT, marketOf, METRICS, RATINGS, index, fnOf, tickerOf, nameSearch, parse, parseScreen, screen, changeOver, metricKey, composite, marketStatus, fold };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  return api;
})();

/* =========================================================== workspace === */

const TERM = {
  key: 'freeflow.term.v2',
  st: null, ix: null, root: null, timers: [], ro: null, comp: undefined,
  sug: { items: [], i: -1 }, histPos: -1, saveT: 0, box: null,
};
const TLAYOUTS = { 1: 1, 2: 2, 3: 3, 4: 4, 6: 6 };
const TGROUPS = ['a', 'b', 'c', 'none'];
const TSIZES = () => ({ 2: { c: [1, 1], r: [1] }, 3: { c: [1.35, 1], r: [1, 1] }, 4: { c: [1, 1], r: [1, 1] }, 6: { c: [1, 1, 1], r: [1, 1] } });

function termDefault() {
  return {
    v: 2, layout: 4, active: 1, max: -1, hist: [], sz: TSIZES(),
    panels: [
      { fn: 'MKT', t: null, g: 'a', args: [] },
      { fn: 'CH', t: 'NVDA', g: 'a', args: [] },
      { fn: 'OV', t: 'NVDA', g: 'a', args: [] },
      { fn: 'DCF', t: 'NVDA', g: 'a', args: [] },
      { fn: 'WORLD', t: null, g: 'a', args: [] },
      { fn: 'NEWS', t: 'NVDA', g: 'a', args: [] },
    ].map(p => Object.assign({ opt: {}, back: [] }, p)),
  };
}
function termCleanPanel(p, dp) {
  const F = FF_TERM_CORE.FUNCS;
  p = p && typeof p === 'object' ? p : dp;
  let fn = F[p.fn] ? p.fn : dp.fn;
  const t = p.t && TERM.ix.byT.has(p.t) ? p.t : (F[fn].sec ? 'NVDA' : null);
  const t2 = p.t2 && TERM.ix.byT.has(p.t2) ? p.t2 : null;
  const mk = p.k && FF_TERM_CORE.marketOf(p.k);
  if (fn === 'CMP' && !t2) fn = 'OV';
  if (fn === 'MCH' && !mk) fn = 'WORLD';
  return {
    fn, t, t2, k: mk ? mk.k : null, g: TGROUPS.includes(p.g) ? p.g : 'a',
    args: Array.isArray(p.args) ? p.args.slice(0, 20).map(String) : [],
    opt: p.opt && typeof p.opt === 'object' && !Array.isArray(p.opt) ? p.opt : {},
    back: [],
  };
}
function termLoad() {
  let s = null;
  try { s = JSON.parse(localStorage.getItem(TERM.key) || 'null'); } catch (e) { s = null; }
  const d = termDefault();
  if (!s || s.v !== 2 || !Array.isArray(s.panels)) return d;
  s.panels = d.panels.map((dp, i) => {
    const p = termCleanPanel(s.panels[i], dp);
    const b = s.panels[i] && Array.isArray(s.panels[i].back) ? s.panels[i].back : [];
    p.back = b.slice(-20).map(x => termCleanPanel(x, dp)).map(x => { delete x.back; return x; });
    return p;
  });
  s.layout = TLAYOUTS[s.layout] ? +s.layout : 4;
  s.active = Math.min(Math.max(0, s.active | 0), s.layout - 1);
  s.max = -1;
  s.hist = Array.isArray(s.hist) ? s.hist.slice(-60).map(String) : [];
  const def = TSIZES();
  const okArr = (a, n) => Array.isArray(a) && a.length === n && a.every(x => typeof x === 'number' && x > 0.1 && x < 10);
  s.sz = s.sz && typeof s.sz === 'object' ? s.sz : {};
  for (const k of Object.keys(def)) {
    const z = s.sz[k] || {};
    s.sz[k] = { c: okArr(z.c, def[k].c.length) ? z.c : def[k].c, r: okArr(z.r, def[k].r.length) ? z.r : def[k].r };
  }
  return s;
}
function termSave() {
  clearTimeout(TERM.saveT);
  TERM.saveT = setTimeout(() => {
    try { localStorage.setItem(TERM.key, JSON.stringify(TERM.st)); } catch (e) { /* private mode: workspace lasts the visit */ }
  }, 250);
}

/* ------------------------------------------------------------ helpers --- */
const tEsc = s => escapeHtml(String(s == null ? '' : s));
const tCo = t => (TERM.ix || (TERM.ix = FF_TERM_CORE.index(FF_DATA.companies))).byT.get(t);
function tHist() { return typeof FF_HISTORY !== 'undefined' ? FF_HISTORY : null; }
function tChg(c, n = 1) { return FF_TERM_CORE.changeOver(tHist(), c, n); }
function tPct(v, d = 1) { return v == null || isNaN(v) ? '—' : (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v * 100).toFixed(d) + '%'; }
function tCls(v) { return v == null || isNaN(v) ? '' : v > 0.0005 ? 'up' : v < -0.0005 ? 'dn' : 'fl'; }
function tPx(v) { return v == null || isNaN(v) ? '—' : FMT.usd(v, v >= 1000 ? 0 : 2); }
function tRate(r) { return `<span class="tr-r ${ratingClass(r)}">${tEsc(r)}</span>`; }
function tSecName(k) { const s = FF_DATA.sectors.find(x => x.k === k); return s ? s.n : k; }
function tSecShort(k) {
  return ({ semis: 'Semis', software: 'Software', health: 'Health', financials: 'Financials', consumer: 'Consumer', energy: 'Energy & Mat.', realestate: 'Real Estate', utilities: 'Utilities', industrials: 'Industrials', frontier: 'Frontier tech', telecom: 'Telecom & Media', global: 'Global', autos: 'Autos' })[k] || tSecName(k);
}
function tLink(t, inner) { return `<a class="tl" href="#/terminal/${encodeURIComponent(t)}" data-t="${tEsc(t)}">${inner || tEsc(t)}</a>`; }
function tPriceDate() {
  const m = FF_DATA.meta || {};
  if (m.price_date) return m.price_date;
  const h = tHist(), s = h && h.NVDA;
  return s ? s.to : null;
}
function tDay(iso, opts) {
  if (!iso) return '—';
  const d = new Date(iso + (iso.length === 10 ? 'T12:00:00' : ''));
  return isNaN(d) ? iso : d.toLocaleDateString('en-US', opts || { month: 'short', day: 'numeric' });
}

/* ------------------------------------------------------------- shell --- */
function viewTerminal() {
  return `<div class="term" id="term" data-nogloss role="application" aria-label="FreeFlow Terminal">
    <header class="tm-top">
      <a class="tm-brand" href="#/" title="Back to FreeFlow Finance"><b>FF</b><span>FreeFlow<i>Terminal</i></span></a>
      <div class="tm-quotes" aria-label="Markets"></div>
      <div class="tm-lay" role="group" aria-label="Panels">
        ${[1, 2, 3, 4, 6].map(n => `<button type="button" data-lay="${n}" aria-label="${n} panel${n > 1 ? 's' : ''}" title="${n} panel${n > 1 ? 's' : ''}">${layIcon(n)}</button>`).join('')}
      </div>
      <div class="tm-clock" aria-live="off"><span class="tm-time"></span><span class="tm-mkt"></span></div>
      <a class="tm-exit" href="#/" title="Leave the terminal">Exit</a>
    </header>
    <div class="tm-msg" role="status" aria-live="polite"></div>
    <div class="tm-grid" role="region" aria-label="Terminal panels"></div>
    <div class="tm-crawl"><span class="tm-crawl-k">Headlines</span><div class="tm-crawl-v"><div class="tm-crawl-in"></div></div></div>
    <div class="tm-status"></div>
    <div class="tm-park" hidden>
      <div class="tm-cmd" id="tm-cmdbox">
        <span class="tm-prompt" aria-hidden="true">▸</span>
        <input id="tm-in" type="text" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="tm-sug"
          aria-label="Command for the active panel: a ticker, a company name, a market, a function, or a menu number" autocomplete="off" autocapitalize="characters" spellcheck="false">
        <ul id="tm-sug" class="tm-sug" role="listbox" hidden></ul>
      </div>
    </div>
  </div>`;
}
function layIcon(n) {
  const r = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`;
  const shapes = {
    1: r(1, 1, 16, 12),
    2: r(1, 1, 7.5, 12) + r(9.5, 1, 7.5, 12),
    3: r(1, 1, 9, 12) + r(11, 1, 6, 5.5) + r(11, 7.5, 6, 5.5),
    4: r(1, 1, 7.5, 5.5) + r(9.5, 1, 7.5, 5.5) + r(1, 7.5, 7.5, 5.5) + r(9.5, 7.5, 7.5, 5.5),
    6: [0, 1, 2].map(i => r(1 + i * 5.5, 1, 4.6, 5.5) + r(1 + i * 5.5, 7.5, 4.6, 5.5)).join(''),
  };
  return `<svg viewBox="0 0 18 14" aria-hidden="true">${shapes[n]}</svg>`;
}

function mountTerminal(root) {
  const el = root && root.querySelector('#term');
  if (!el) return;
  termUnmount();
  document.documentElement.classList.add('term-on');
  TERM.root = el;
  TERM.box = el.querySelector('#tm-cmdbox');
  TERM.ix = FF_TERM_CORE.index(FF_DATA.companies);
  TERM.st = termLoad();
  TERM.comp = undefined;
  // #/terminal/NVDA or #/terminal/NVDA/DCF opens that in the active panel
  const parts = location.hash.replace(/^#\/?/, '').split('?')[0].split('/');
  if (parts[1]) {
    const t = FF_TERM_CORE.tickerOf(decodeURIComponent(parts[1]), TERM.ix);
    const fn = parts[2] && FF_TERM_CORE.fnOf(parts[2]);
    if (t) {
      const st = TERM.st, p = st.panels[st.active], F = FF_TERM_CORE.FUNCS;
      const showing = (q, j) => j < st.layout && F[q.fn].sec && q.fn !== 'CMP';
      if (fn && F[fn].sec) { p.fn = fn; p.t = t; termBroadcast(st.active, t); }
      else if (showing(p, st.active)) { p.t = t; termBroadcast(st.active, t); }
      else {
        // the link only names a company: leave the panels as they were set up,
        // and show it wherever this panel's group shows a company
        const j = st.panels.findIndex((q, k) => showing(q, k) && q.g === p.g && p.g !== 'none');
        if (j >= 0) { st.panels[j].t = t; termBroadcast(j, t); }
        else { p.fn = 'OV'; p.t = t; }
      }
    }
  }
  TERM.title = document.title;
  document.title = 'FreeFlow Terminal';
  termQuotes();
  termCrawl();
  termGrid(true);
  termStatus();
  termClock();
  TERM.timers.push(setInterval(termClock, 1000));
  el.addEventListener('click', termClick);
  el.addEventListener('dblclick', termDbl);
  el.addEventListener('change', termChange);
  el.addEventListener('pointerdown', termGutDown);
  const input = el.querySelector('#tm-in');
  input.addEventListener('input', termSuggest);
  input.addEventListener('keydown', termInputKey);
  input.addEventListener('blur', () => setTimeout(() => { if (TERM.root && document.activeElement !== input) termSugClose(); }, 150));
  document.addEventListener('keydown', termKey, true);
  if (typeof ResizeObserver !== 'undefined') {
    TERM.ro = new ResizeObserver(entries => {
      for (const en of entries) {
        const sec = en.target.closest('.tp');
        if (sec && sec._redraw) { clearTimeout(sec._rt); sec._rt = setTimeout(sec._redraw, 60); }
      }
    });
    el.querySelectorAll('.tp-b').forEach(b => TERM.ro.observe(b));
  }
  if (!matchMedia('(pointer: coarse)').matches) setTimeout(() => input.focus({ preventScroll: true }), 50);
}
function termUnmount() {
  document.documentElement.classList.remove('term-on');
  if (TERM.title) { document.title = TERM.title; TERM.title = null; }
  TERM.timers.forEach(clearInterval); TERM.timers = [];
  if (TERM.ro) { TERM.ro.disconnect(); TERM.ro = null; }
  document.removeEventListener('keydown', termKey, true);
  TERM.root = null;
}
if (typeof window !== 'undefined') window.addEventListener('hashchange', () => {
  const r = location.hash.replace(/^#\/?/, '').split('/')[0];
  if (r !== 'terminal' && TERM.root) termUnmount();
});

/* --------------------------------------------------------------- grid --- */
function termVisible() { return TERM.st.max >= 0 ? [TERM.st.max] : [...Array(TERM.st.layout).keys()]; }
function termPark() {
  // the command line moves between panels; keep it safe while they redraw
  const box = TERM.box, input = box.querySelector('input');
  const had = document.activeElement === input;
  const park = TERM.root.querySelector('.tm-park');
  if (box.parentNode !== park) park.appendChild(box);
  return had;
}
function termPlaceCmd(focus) {
  const st = TERM.st, box = TERM.box, input = box.querySelector('input');
  const el = termPanelEl(st.active);
  const slot = el && el.querySelector('.tp-slot');
  TERM.root.querySelectorAll('.tp-slot').forEach(s => {
    if (s === slot) return;
    if (s.contains(box)) TERM.root.querySelector('.tm-park').appendChild(box);
    if (!s.querySelector('.tp-line')) s.innerHTML = termLine(+s.closest('.tp').dataset.i);
  });
  if (!slot) return;
  if (box.parentNode !== slot) { slot.innerHTML = ''; slot.appendChild(box); }
  const p = st.panels[st.active];
  input.placeholder = `${termLabel(p)}  ·  ticker, function or menu number`;
  if (focus) input.focus({ preventScroll: true });
}
function termLabel(p) {
  const mk = p.k && FF_TERM_CORE.marketOf(p.k);
  const who = FF_TERM_CORE.FUNCS[p.fn].sec ? p.t : p.fn === 'CMP' ? `${p.t} ${p.t2}` : mk ? mk.c : '';
  return `${who ? who + ' ' : ''}${p.fn}${p.fn === 'SCR' && p.args && p.args.length ? ' ' + p.args.join(' ') : ''}`;
}
function termLine(i) {
  const p = TERM.st.panels[i];
  return `<span class="tp-line" title="Click to type in this panel">▸ ${tEsc(termLabel(p))}</span>`;
}
function termGrid(boot) {
  const g = TERM.root.querySelector('.tm-grid');
  const st = TERM.st;
  const had = termPark();
  const lay = st.max >= 0 ? 1 : st.layout;
  g.className = `tm-grid lay-${lay}${boot ? ' boot' : ''}`;
  if (boot) setTimeout(() => g.classList.remove('boot'), 900);
  g.innerHTML = termVisible().map((i, k) => `<div class="tp${i === st.active ? ' on' : ''}" style="--k:${k}" data-i="${i}" role="region" aria-label="Panel ${i + 1}">
      <div class="tp-h"></div><div class="tp-m"></div><div class="tp-b"></div></div>`).join('');
  termSizes();
  termVisible().forEach(i => termRender(i, true));
  termPlaceCmd(had);
  TERM.root.querySelectorAll('.tm-lay button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.lay === st.layout && st.max < 0)));
  if (TERM.ro) g.querySelectorAll('.tp-b').forEach(b => TERM.ro.observe(b));
}
function termPanelEl(i) { return TERM.root && TERM.root.querySelector(`.tp[data-i="${i}"]`); }

/* Panel sizes: fractions per layout, dragged with the gutters. */
function termSizes() {
  const g = TERM.root.querySelector('.tm-grid'), st = TERM.st;
  g.querySelectorAll('.tm-gut').forEach(x => x.remove());
  const lay = st.max >= 0 ? 1 : st.layout;
  const z = st.sz && st.sz[lay];
  if (z) {
    z.c.slice(0, -1).forEach((f, b) => g.insertAdjacentHTML('beforeend', `<div class="tm-gut v" data-gut="c${b}" title="Drag to resize; double-click to even out"></div>`));
    z.r.slice(0, -1).forEach((f, b) => g.insertAdjacentHTML('beforeend', `<div class="tm-gut h" data-gut="r${b}" title="Drag to resize; double-click to even out"></div>`));
  }
  termSizePos();
}
function termSizePos() {
  const g = TERM.root.querySelector('.tm-grid'), st = TERM.st;
  const lay = st.max >= 0 ? 1 : st.layout;
  const z = st.sz && st.sz[lay];
  if (!z) { g.style.gridTemplateColumns = g.style.gridTemplateRows = ''; return; }
  const fr = a => a.map(f => `minmax(0,${f.toFixed(3)}fr)`).join(' ');
  g.style.gridTemplateColumns = fr(z.c);
  g.style.gridTemplateRows = fr(z.r);
  const sum = a => a.reduce((s, x) => s + x, 0);
  const cs = sum(z.c), rs = sum(z.r);
  let acc = 0;
  z.c.slice(0, -1).forEach((f, b) => { acc += f; const el = g.querySelector(`[data-gut="c${b}"]`); if (el) el.style.left = (acc / cs * 100).toFixed(3) + '%'; });
  acc = 0;
  z.r.slice(0, -1).forEach((f, b) => {
    acc += f;
    const el = g.querySelector(`[data-gut="r${b}"]`);
    if (el) { el.style.top = (acc / rs * 100).toFixed(3) + '%'; el.style.left = lay === 3 ? (z.c[0] / cs * 100).toFixed(3) + '%' : '0'; }
  });
}
function termGutDown(e) {
  const gut = e.target.closest('.tm-gut');
  if (!gut || e.button !== 0) return;
  e.preventDefault();
  const st = TERM.st, z = st.sz[st.layout], g = TERM.root.querySelector('.tm-grid');
  const axis = gut.dataset.gut[0] === 'c' ? 'c' : 'r', b = +gut.dataset.gut.slice(1);
  const arr = z[axis], rect = g.getBoundingClientRect();
  const total = arr.reduce((s, x) => s + x, 0), before = arr.slice(0, b).reduce((s, x) => s + x, 0), pair = arr[b] + arr[b + 1];
  gut.setPointerCapture(e.pointerId);
  gut.classList.add('drag');
  const move = ev => {
    const pos = axis === 'c' ? (ev.clientX - rect.left) / rect.width : (ev.clientY - rect.top) / rect.height;
    const min = total * 0.14;
    const a = Math.max(min, Math.min(pair - min, pos * total - before));
    arr[b] = a; arr[b + 1] = pair - a;
    termSizePos();
  };
  const up = () => {
    gut.removeEventListener('pointermove', move);
    gut.removeEventListener('pointerup', up);
    gut.removeEventListener('pointercancel', up);
    gut.classList.remove('drag');
    termSave();
  };
  gut.addEventListener('pointermove', move);
  gut.addEventListener('pointerup', up);
  gut.addEventListener('pointercancel', up);
}

function termMenu(p) {
  const C = FF_TERM_CORE;
  return C.FUNCS[p.fn].sec ? C.MENU.sec : C.MENU.mkt;
}
function termHead(i) {
  const p = TERM.st.panels[i], F = FF_TERM_CORE.FUNCS[p.fn], c = p.t ? tCo(p.t) : null;
  let q = '';
  if (F.sec && c) {
    const ch = tChg(c);
    q = `<span class="tp-q"><em>${tEsc(c.n)}</em><b>${tPx(c.price)}</b><span class="${tCls(ch)}">${tPct(ch, 2)}</span></span>`;
  } else if (p.fn === 'MCH' && p.k) {
    const s = tMk(p.k);
    q = s ? `<span class="tp-q"><em>${tEsc(s.m.n)}</em><b>${tMkFmt(s.m, s.last)}</b><span class="${tMkCls(s.m, s.chg)}">${tMkChg(s.m, s)}</span></span>` : '';
  } else q = `<span class="tp-q"><em class="fnm">${tEsc(F.name)}</em></span>`;
  return `<button type="button" class="tp-g g-${p.g}" data-act="group" title="Link group ${p.g === 'none' ? '(not linked)' : p.g.toUpperCase()}: panels with the same letter follow the same company" aria-label="Link group ${p.g === 'none' ? 'off' : p.g.toUpperCase()}">${p.g === 'none' ? '–' : p.g.toUpperCase()}</button>
    <span class="tp-n">P${i + 1}</span>
    <div class="tp-slot">${termLine(i)}</div>
    ${q}
    <span class="tp-tools">
      <button type="button" class="tp-x" data-act="back" title="Back (Alt+←)" aria-label="Back"${p.back && p.back.length ? '' : ' disabled'}>◀</button>
      <button type="button" class="tp-x" data-act="max" title="${TERM.st.max === i ? 'Restore (Esc)' : 'Fill the screen (double-click the bar)'}" aria-label="${TERM.st.max === i ? 'Restore' : 'Maximise'} panel ${i + 1}">${TERM.st.max === i ? '▭' : '□'}</button>
    </span>`;
}
function termMenuHTML(i) {
  const p = TERM.st.panels[i], C = FF_TERM_CORE;
  const cur = p.fn === 'MCH' ? '' : p.fn;
  return termMenu(p).map((k, n) => `<button type="button" data-fn="${k}" class="${k === cur ? 'on' : ''}" title="${tEsc(C.FUNCS[k].name)}: ${tEsc(C.FUNCS[k].help)} (type ${n + 1} and Enter)"><i>${n + 1}</i>${tEsc(C.SHORT[k] || k)}</button>`).join('');
}

function termRender(i, inGrid) {
  const el = termPanelEl(i);
  if (!el) return;
  if (!inGrid && el.contains(TERM.box)) {
    const had = termPark();
    termRender(i, true);
    termPlaceCmd(had);
    return;
  }
  const p = TERM.st.panels[i];
  const F = TFN[p.fn];
  el.querySelector('.tp-h').innerHTML = termHead(i);
  el.querySelector('.tp-m').innerHTML = termMenuHTML(i);
  const body = el.querySelector('.tp-b');
  el._redraw = null;
  let html;
  try {
    const c = p.t ? tCo(p.t) : null;
    if (FF_TERM_CORE.FUNCS[p.fn].sec && !c) html = tEmpty('Type a ticker to load a company into this panel.');
    else html = F.render(p, c, i);
  } catch (err) {
    html = tEmpty('This function hit a problem here. Try another function.');
    if (window.console) console.error(err);
  }
  body.innerHTML = html;
  body.scrollTop = 0;
  el.setAttribute('aria-label', `Panel ${i + 1}: ${FF_TERM_CORE.FUNCS[p.fn].name}${p.t ? ' — ' + p.t : ''}`);
  if (F.mount) {
    const run = () => { try { F.mount(body, p, p.t ? tCo(p.t) : null, i); } catch (err) { if (window.console) console.error(err); } };
    el._redraw = run;
    requestAnimationFrame(run);
  }
}
function tEmpty(msg) { return `<div class="tp-empty">${msg}</div>`; }

/* ------------------------------------------------- panel history (back) --- */
function termSnap(p) { return { fn: p.fn, t: p.t, t2: p.t2 || null, k: p.k || null, args: (p.args || []).slice(), opt: Object.assign({}, p.opt || {}) }; }
function termPush(p) {
  p.back = p.back || [];
  const s = termSnap(p), last = p.back[p.back.length - 1];
  if (last && JSON.stringify(last) === JSON.stringify(s)) return;
  p.back.push(s);
  if (p.back.length > 20) p.back.shift();
}
function termBack(i) {
  const p = TERM.st.panels[i];
  if (!p.back || !p.back.length) { termSay('Nothing to go back to in this panel'); return; }
  Object.assign(p, p.back.pop());
  termSave(); termRender(i);
}

/* ----------------------------------------------------------- linking --- */
function termBroadcast(from, t) {
  const st = TERM.st, g = st.panels[from].g;
  if (g === 'none') return [];
  const hit = [];
  st.panels.forEach((p, j) => {
    if (j === from || p.g !== g || !FF_TERM_CORE.FUNCS[p.fn].sec) return;
    if (p.fn === 'CMP' || p.t === t) return;
    termPush(p);
    p.t = t; hit.push(j);
  });
  return hit;
}
// A company picked inside a panel (a row, a tile, a dot): it goes to the
// linked panels, or, if none can show a company, to the next panel along.
function termSend(from, t) {
  const st = TERM.st;
  let hit = termBroadcast(from, t).filter(j => j < st.layout);
  const fp = st.panels[from];
  if (FF_TERM_CORE.FUNCS[fp.fn].sec && fp.fn !== 'CMP' && fp.g !== 'none') { if (fp.t !== t) termPush(fp); fp.t = t; hit.push(from); }
  if (!hit.length) {
    const j = st.layout > 1 ? (from + 1) % st.layout : from;
    termPush(st.panels[j]);
    st.panels[j].fn = 'OV'; st.panels[j].t = t; hit = [j];
  }
  if (st.max >= 0 && !hit.includes(st.max)) st.max = -1;
  termSave();
  if (st.max < 0) termGrid(); else hit.forEach(i => termRender(i));
  hit.forEach(termFlash);
  termUrl(t);
}
// A market picked inside a panel: shown in a market chart beside it.
function termSendMk(from, k) {
  const st = TERM.st, g = st.panels[from].g;
  let j = st.panels.findIndex((p, n) => n !== from && n < st.layout && p.fn === 'MCH' && g !== 'none' && p.g === g);
  if (j < 0) j = st.layout > 1 ? (from + 1) % st.layout : from;
  const p = st.panels[j];
  termPush(p);
  p.fn = 'MCH'; p.k = k; p.args = []; p.opt = {};
  if (st.max >= 0 && st.max !== j) st.max = -1;
  termSave();
  if (st.max < 0) termRender(j); else termGrid();
  termFlash(j);
}
function termFlash(i) {
  const el = termPanelEl(i);
  if (!el) return;
  el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
}
function termUrl(t) {
  try { history.replaceState(null, '', '#/terminal' + (t ? '/' + encodeURIComponent(t) : '')); } catch (e) { /* file:// */ }
}
function termFocus(i, focusInput) {
  const st = TERM.st;
  if (i < 0 || i >= st.layout) return;
  const had = document.activeElement === TERM.box.querySelector('input');
  st.active = i;
  if (st.max >= 0 && st.max !== i) { st.max = i; termGrid(); }
  TERM.root.querySelectorAll('.tp').forEach(s => s.classList.toggle('on', +s.dataset.i === i));
  termPlaceCmd(had || focusInput);
  termSave();
}
function termSetFn(i, fn) {
  const st = TERM.st, p = st.panels[i], C = FF_TERM_CORE;
  if (fn === p.fn && fn !== 'MCH') return;
  termPush(p);
  p.fn = fn; p.args = []; p.opt = {};
  if (C.FUNCS[fn].sec && !p.t) {
    const mate = st.panels.find(q => q.g === p.g && q.t && C.FUNCS[q.fn].sec);
    p.t = mate ? mate.t : 'NVDA';
  }
  termSave(); termRender(i);
}

/* ----------------------------------------------------------- commands --- */
function termRun(text) {
  const st = TERM.st, C = FF_TERM_CORE;
  const cmd = C.parse(text, TERM.ix);
  const t0 = String(text).trim();
  if (t0 && !/^\d{1,2}$/.test(t0) && st.hist[st.hist.length - 1] !== t0) { st.hist.push(t0); if (st.hist.length > 60) st.hist.shift(); }
  TERM.histPos = -1;
  if (cmd.kind === 'error') { termSay(cmd.msg, true); termSave(); return false; }
  if (cmd.kind === 'word') return termWord(cmd);
  const i = st.active, p = st.panels[i];
  termPush(p);
  let fn = cmd.fn;
  if (!fn) fn = C.FUNCS[p.fn].sec && p.fn !== 'CMP' ? p.fn : 'OV';
  p.fn = fn;
  p.args = cmd.args || [];
  p.opt = {};
  if (fn === 'CMP') { p.t = cmd.t; p.t2 = cmd.t2; }
  else if (C.FUNCS[fn].sec) p.t = cmd.t || p.t;
  if (fn === 'MCH') p.k = cmd.k;
  if (fn === 'REL' && cmd.also && !p.args.length) p.args = [tCo(cmd.also).sec];
  let linked = [];
  if (C.FUNCS[fn].sec && p.t && fn !== 'CMP') linked = termBroadcast(i, p.t);
  if (cmd.also) linked = termBroadcast(i, cmd.also);
  if (st.max >= 0 && st.max !== i) st.max = -1;
  termSave();
  termGrid();
  linked = linked.filter(j => j < st.layout && (st.max < 0 || j === st.max));
  linked.concat([i]).forEach(termFlash);
  const c = p.t ? tCo(p.t) : null, mk = fn === 'MCH' ? C.marketOf(p.k) : null;
  termSay(`${C.FUNCS[fn].name}${C.FUNCS[fn].sec && c ? ' · ' + c.n : ''}${mk ? ' · ' + mk.n : ''}${linked.length ? ` · ${linked.length} linked panel${linked.length > 1 ? 's' : ''} followed` : ''}`);
  termUrl(C.FUNCS[fn].sec && p.t && fn !== 'CMP' ? p.t : null);
  return true;
}
function termWord(cmd) {
  const st = TERM.st;
  if (cmd.word === 'MENU') {
    const p = st.panels[st.active], list = termMenu(p), n = +cmd.arg;
    if (!(n >= 1 && n <= list.length)) { termSay(`This panel's menu goes from 1 to ${list.length}.`, true); return false; }
    termSetFn(st.active, list[n - 1]);
    termSay(`${n}  ${FF_TERM_CORE.FUNCS[list[n - 1]].name}`);
    return true;
  }
  if (cmd.word === 'FOCUS') { termFocus(+cmd.arg - 1); termSay(`Panel ${cmd.arg}`); return true; }
  if (cmd.word === 'BACK') { termBack(st.active); return true; }
  if (cmd.word === 'LAYOUT') {
    const n = parseInt(cmd.arg, 10);
    if (!TLAYOUTS[n]) { termSay('LAYOUT takes 1, 2, 3, 4 or 6.', true); return false; }
    termLayout(n); return true;
  }
  if (cmd.word === 'MAX') { termMax(st.active); return true; }
  if (cmd.word === 'LINK') {
    const g = cmd.arg.trim().toLowerCase();
    const v = g === 'off' || g === 'none' ? 'none' : g;
    if (!TGROUPS.includes(v)) { termSay('LINK takes A, B, C or OFF.', true); return false; }
    st.panels[st.active].g = v; termSave(); termRender(st.active);
    termSay(v === 'none' ? 'Panel unlinked' : `Panel linked to group ${v.toUpperCase()}`); return true;
  }
  if (cmd.word === 'RESET') { const h = st.hist; TERM.st = termDefault(); TERM.st.hist = h; termSave(); termGrid(); termSay('Workspace reset to the starting four panels'); return true; }
  if (cmd.word === 'CLEAR') { st.hist = []; termSave(); termSay('Command history cleared'); return true; }
  if (cmd.word === 'EXIT' || cmd.word === 'QUIT') { location.hash = '#/'; return true; }
  return false;
}
function termLayout(n) {
  const st = TERM.st;
  st.layout = n; st.max = -1;
  if (st.active >= n) st.active = 0;
  termSave(); termGrid();
  termSay(`${n} panel${n > 1 ? 's' : ''}`);
}
function termMax(i) {
  const st = TERM.st;
  st.max = st.max === i ? -1 : i;
  st.active = i;
  termSave(); termGrid();
}
let termSayT = 0;
function termSay(msg, err) {
  const m = TERM.root && TERM.root.querySelector('.tm-msg');
  if (!m) return;
  m.textContent = msg;
  m.className = 'tm-msg show' + (err ? ' err' : '');
  clearTimeout(termSayT);
  termSayT = setTimeout(() => { m.className = 'tm-msg'; }, err ? 5000 : 2200);
}

/* -------------------------------------------------- the command line --- */
function termSuggest() {
  const input = TERM.root.querySelector('#tm-in');
  const v = input.value, C = FF_TERM_CORE;
  const toks = v.split(/\s+/);
  const last = toks[toks.length - 1];
  const head = toks[0].toUpperCase();
  let items = [];
  if (!v.trim()) return termSugClose();
  if (/^\d{1,2}$/.test(v.trim())) {
    const list = termMenu(TERM.st.panels[TERM.st.active]), n = +v.trim();
    if (list[n - 1]) items.push({ code: String(n), note: `${C.FUNCS[list[n - 1]].name} — ${C.FUNCS[list[n - 1]].help}`, fn: true, ins: String(n) });
  } else if ((C.fnOf(head) === 'SCR') && toks.length > 1) {
    const lk = last.toLowerCase();
    const fields = Object.keys(C.METRICS).map(k => ({ code: k, note: C.METRICS[k].k + (C.METRICS[k].u ? ` (${C.METRICS[k].u})` : ''), ins: k }))
      .concat([{ code: 'sec:', note: 'sector: ' + FF_DATA.sectors.map(s => s.k).join(', '), ins: 'sec:' },
               { code: 'rating:', note: 'strong buy (sb), buy, buy+, hold, reduce, sell', ins: 'rating:' },
               { code: 'sort:', note: 'sort:up  sort:+evfcf (ascending)', ins: 'sort:' },
               { code: 'bank', note: 'banks and insurers only', ins: 'bank' },
               { code: 'sp500', note: 'S&P 500 companies only', ins: 'sp500' }]);
    items = fields.filter(f => !lk || f.code.startsWith(lk.replace(/[<>=].*$/, ''))).slice(0, 9);
  } else if (last) {
    const up = last.toUpperCase();
    if (last.length <= 6) {
      for (const k of Object.keys(C.FUNCS)) if (k.startsWith(up)) items.push({ code: k, note: C.FUNCS[k].name + ' — ' + C.FUNCS[k].help, fn: true, ins: k });
      for (const m of C.TMKT) if (m.c.startsWith(up) && up.length >= 2) {
        const s = tMk(m.k);
        items.push({ code: m.c, note: m.n, sec: m.r, px: s ? tMkFmt(m, s.last) : '', mkch: s ? tMkChg(m, s) : '', mkcls: s ? tMkCls(m, s.chg) : '', ins: m.c, mk: true });
      }
    }
    const q = toks.length > 1 && C.fnOf(toks[0]) ? last : toks.filter(x => !C.fnOf(x)).join(' ') || last;
    for (const c of C.nameSearch(q, TERM.ix, 8)) {
      const ch = tChg(c);
      items.push({ code: c.t, note: c.n, sec: tSecShort(c.sec), px: tPx(c.price), ch, r: c.rating, ins: c.t, whole: q !== last });
    }
    items = items.slice(0, 10);
  }
  TERM.sug = { items, i: items.length ? 0 : -1 };
  const ul = TERM.root.querySelector('#tm-sug');
  if (!items.length) return termSugClose();
  ul.innerHTML = items.map((s, k) => `<li role="option" id="tm-o${k}" data-k="${k}" aria-selected="${k === 0}" class="${k === 0 ? 'on' : ''}">
      <b class="${s.fn ? 'fn' : s.mk ? 'mk' : ''}">${tEsc(s.code)}</b><span class="nt">${tEsc(s.note)}</span>
      ${s.mk ? `<span class="sc">${tEsc(s.sec)}</span><span class="px">${s.px}</span><span class="${s.mkcls}">${s.mkch}</span><span></span>`
        : s.sec ? `<span class="sc">${tEsc(s.sec)}</span><span class="px">${s.px}</span><span class="${tCls(s.ch)}">${tPct(s.ch)}</span>${tRate(s.r)}` : ''}</li>`).join('');
  ul.hidden = false;
  // open upward from a panel low on the screen
  const r = input.getBoundingClientRect();
  ul.classList.toggle('up', r.bottom > innerHeight * 0.58 && innerWidth > 760);
  input.setAttribute('aria-expanded', 'true');
  input.setAttribute('aria-activedescendant', 'tm-o0');
}
function termSugClose() {
  if (!TERM.root) return;
  const ul = TERM.root.querySelector('#tm-sug'), input = TERM.root.querySelector('#tm-in');
  ul.hidden = true; ul.innerHTML = '';
  input.setAttribute('aria-expanded', 'false');
  input.removeAttribute('aria-activedescendant');
  TERM.sug = { items: [], i: -1 };
}
function termSugMove(d) {
  const s = TERM.sug;
  if (!s.items.length) return false;
  s.i = (s.i + d + s.items.length) % s.items.length;
  TERM.root.querySelectorAll('#tm-sug li').forEach((li, k) => { li.classList.toggle('on', k === s.i); li.setAttribute('aria-selected', String(k === s.i)); });
  TERM.root.querySelector('#tm-in').setAttribute('aria-activedescendant', 'tm-o' + s.i);
  return true;
}
function termSugAccept(k) {
  const s = TERM.sug, it = s.items[k == null ? s.i : k];
  if (!it) return false;
  const input = TERM.root.querySelector('#tm-in');
  const toks = input.value.split(/\s+/);
  if (it.whole) {
    // a name typed as several words ("coca cola") is replaced as a whole
    const keep = toks.filter(x => FF_TERM_CORE.fnOf(x));
    input.value = keep.concat([it.ins]).join(' ') + ' ';
  } else {
    toks[toks.length - 1] = it.ins;
    input.value = toks.join(' ') + (it.ins.endsWith(':') ? '' : ' ');
  }
  termSugClose();
  input.focus();
  return true;
}
function termInputKey(e) {
  const input = e.target, st = TERM.st;
  const open = TERM.sug.items.length > 0;
  if (e.key === 'ArrowDown' && open) { e.preventDefault(); termSugMove(1); return; }
  if (e.key === 'ArrowUp' && open) { e.preventDefault(); termSugMove(-1); return; }
  if (e.key === 'Tab' && open) { e.preventDefault(); termSugAccept(); return; }
  if (e.key === 'Tab' && !input.value) {
    // Tab on an empty line moves to the next panel, Shift+Tab to the one before
    e.preventDefault();
    const n = st.max >= 0 ? 1 : st.layout;
    termFocus((st.active + (e.shiftKey ? n - 1 : 1)) % n, true);
    return;
  }
  if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
    // command history
    if (!st.hist.length) return;
    e.preventDefault();
    if (TERM.histPos < 0) TERM.histPos = st.hist.length;
    TERM.histPos = Math.max(0, Math.min(st.hist.length, TERM.histPos + (e.key === 'ArrowUp' ? -1 : 1)));
    input.value = st.hist[TERM.histPos] || '';
    return;
  }
  if (e.key === 'Enter') {
    e.preventDefault();
    let text = input.value;
    // Enter on a highlighted company that the user has not finished typing
    if (open && TERM.sug.i >= 0) {
      const it = TERM.sug.items[TERM.sug.i];
      const parsed = FF_TERM_CORE.parse(text, TERM.ix);
      if (parsed.kind === 'error' || (!it.fn && !it.mk && it.code !== (parsed.t || '') && !text.trim().toUpperCase().split(/\s+/).includes(it.code.toUpperCase()))) {
        termSugAccept(); text = input.value;
      }
    }
    termSugClose();
    if (termRun(text)) input.value = '';
    return;
  }
  if (e.key === 'Backspace' && !input.value && e.altKey) { e.preventDefault(); termBack(st.active); return; }
  if (e.key === 'Escape') {
    e.preventDefault();
    if (open) termSugClose(); else if (input.value) input.value = ''; else if (st.max >= 0) termMax(st.max); else input.blur();
  }
}

/* Anywhere in the terminal: start typing and it goes to the command line. */
function termKey(e) {
  if (!TERM.root) return;
  const tag = (e.target && e.target.tagName) || '';
  const inField = /^(INPUT|TEXTAREA|SELECT)$/.test(tag);
  const input = TERM.root.querySelector('#tm-in');
  if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); input.focus(); input.select(); return; }
  if (e.altKey && /^Digit[1-6]$/.test(e.code)) { e.preventDefault(); termFocus(+e.code.slice(5) - 1, true); return; }
  if (e.altKey && e.key === 'ArrowLeft') { e.preventDefault(); termBack(TERM.st.active); return; }
  if (inField) return;
  if (e.key === 'Escape' && TERM.st.max >= 0) { e.preventDefault(); termMax(TERM.st.max); return; }
  if (e.key === '/' ) { e.preventDefault(); input.focus(); return; }
  if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey && /[\w?.\-:<>=+/]/.test(e.key)) {
    if (document.querySelector('.acct-back')) return;   // a dialog is open
    e.preventDefault();
    input.focus();
    input.value += e.key;
    termSuggest();
  }
}

function termClick(e) {
  const st = TERM.st;
  if (e.target.closest('.tm-gut')) return;
  const sug = e.target.closest('#tm-sug li');
  if (sug) { e.preventDefault(); termSugAccept(+sug.dataset.k); return; }
  const lay = e.target.closest('[data-lay]');
  if (lay) { termLayout(+lay.dataset.lay); return; }
  const sec = e.target.closest('.tp');
  const i = sec ? +sec.dataset.i : -1;
  if (sec && i !== st.active) termFocus(i, !!e.target.closest('.tp-slot'));
  else if (sec && e.target.closest('.tp-slot')) TERM.box.querySelector('input').focus();
  const act = e.target.closest('[data-act]');
  if (act && sec) {
    if (act.dataset.act === 'group') {
      const p = st.panels[i];
      p.g = TGROUPS[(TGROUPS.indexOf(p.g) + 1) % TGROUPS.length];
      termSave(); termRender(i);
      termSay(p.g === 'none' ? `Panel ${i + 1} unlinked` : `Panel ${i + 1} follows group ${p.g.toUpperCase()}`);
    } else if (act.dataset.act === 'max') termMax(i);
    else if (act.dataset.act === 'back') termBack(i);
    else if (act.dataset.act === 'watch' && typeof FF_ACCT !== 'undefined') { FF_ACCT.toggleWatch(st.panels[i].t); termRender(i); }
    else if (act.dataset.act === 'csv') termCSV(i);
    return;
  }
  if (e.target.closest('[data-act="model"]')) {
    applyModel(MODEL.cur === 'mx' ? 'dcf' : 'mx');
    termStatus(); termVisible().forEach(i => termRender(i));
    termSay(`Fair values and ratings now from ${MODEL.cur === 'mx' ? 'peer multiples' : 'the intrinsic model (DCF, or excess return for banks)'}`);
    return;
  }
  const fnb = e.target.closest('[data-fn]');
  if (fnb && sec) { termSetFn(i, fnb.dataset.fn); return; }
  const opt = e.target.closest('[data-opt]');
  if (opt && sec) {
    const p = st.panels[i];
    p.opt = p.opt || {};
    const [k, v] = opt.dataset.opt.split('=');
    p.opt[k] = v === 'toggle' ? !p.opt[k] : v;
    termSave(); termRender(i);
    return;
  }
  const srt = e.target.closest('[data-sort]');
  if (srt && sec) {
    const p = st.panels[i];
    p.opt = p.opt || {};
    const k = srt.dataset.sort;
    p.opt.desc = p.opt.sort === k ? !p.opt.desc : true;
    p.opt.sort = k;
    termSave(); termRender(i);
    return;
  }
  const run = e.target.closest('[data-run]');
  if (run) { e.preventDefault(); termRun(run.dataset.run); return; }
  const mk = e.target.closest('[data-mk]');
  if (mk) {
    e.preventDefault();
    if (sec) termSendMk(i, mk.dataset.mk);
    else {   // the quote strip: into the active panel
      const p = st.panels[st.active];
      termPush(p); p.fn = 'MCH'; p.k = mk.dataset.mk; p.args = []; p.opt = {};
      termSave(); termRender(st.active); termFlash(st.active);
    }
    return;
  }
  const tk = e.target.closest('[data-t]');
  if (tk) {
    e.preventDefault();
    if (!sec) {   // the headline crawl
      const p = st.panels[st.active];
      termPush(p);
      if (!FF_TERM_CORE.FUNCS[p.fn].sec || p.fn === 'CMP') p.fn = 'NEWS';
      p.t = tk.dataset.t;
      termBroadcast(st.active, p.t);
      termSave(); termGrid(); termFlash(st.active); termUrl(p.t);
      return;
    }
    termSend(i, tk.dataset.t);
  }
}
function termDbl(e) {
  const gut = e.target.closest('.tm-gut');
  if (gut) {
    const st = TERM.st, z = st.sz[st.layout], axis = gut.dataset.gut[0] === 'c' ? 'c' : 'r';
    z[axis] = TSIZES()[st.layout][axis].map(() => 1);
    termSizePos(); termSave();
    return;
  }
  const h = e.target.closest('.tp-h');
  if (h && !e.target.closest('button') && !e.target.closest('.tm-cmd')) termMax(+h.closest('.tp').dataset.i);
}
function termChange(e) {
  const s = e.target.closest('[data-optsel]');
  const sec = e.target.closest('.tp');
  if (!s || !sec) return;
  const p = TERM.st.panels[+sec.dataset.i];
  p.opt = p.opt || {};
  p.opt[s.dataset.optsel] = s.value;
  termSave(); termRender(+sec.dataset.i);
}

/* ------------------------------------------ quotes, headlines, status --- */
function termComposite() {
  if (TERM.comp === undefined) TERM.comp = FF_TERM_CORE.composite(FF_DATA.companies, tHist());
  return TERM.comp;
}
function termQuotes() {
  const keys = ['^GSPC', '^IXIC', '^DJI', '^VIX', '^TNX', 'CL=F', 'GC=F', 'EURUSD=X', 'BTC-USD'];
  const comp = termComposite();
  let html = '';
  if (comp && comp.v.length > 1) {
    const v = comp.v, ch = v[v.length - 1] / v[v.length - 2] - 1;
    html += `<button type="button" class="tq" data-run="MKT" title="The FreeFlow index: every company in the library as one"><b>FFALL</b><span>${v[v.length - 1].toFixed(2)}</span><i class="${tCls(ch)}">${tPct(ch, 2)}</i></button>`;
  }
  for (const k of keys) {
    const s = tMk(k);
    if (!s) continue;
    html += `<button type="button" class="tq" data-mk="${tEsc(k)}" title="${tEsc(s.m.n)}: chart it"><b>${tEsc(s.m.c)}</b><span>${tMkFmt(s.m, s.last)}</span><i class="${tMkCls(s.m, s.chg)}">${tMkChg(s.m, s)}</i></button>`;
  }
  TERM.root.querySelector('.tm-quotes').innerHTML = html;
}
function termCrawl() {
  const all = [];
  FF_DATA.companies.forEach(c => (c.news || []).forEach(n => all.push({ c, n })));
  all.sort((a, b) => (a.n.d < b.n.d ? 1 : a.n.d > b.n.d ? -1 : b.c.mcap - a.c.mcap));
  const top = all.slice(0, 40);
  const wrap = TERM.root.querySelector('.tm-crawl');
  if (!top.length) { wrap.hidden = true; return; }
  const items = top.map(({ c, n }) => `<a class="tc-i" tabindex="-1" href="#/terminal/${encodeURIComponent(c.t)}" data-t="${tEsc(c.t)}"><b>${tEsc(c.t)}</b><time>${tDay(n.d)}</time>${tEsc(n.h)}</a>`).join('');
  TERM.root.querySelector('.tm-crawl-in').innerHTML = `<div class="tc-run">${items}</div><div class="tc-run" aria-hidden="true">${items}</div>`;
}
function termClock() {
  if (!TERM.root) return;
  const ms = FF_TERM_CORE.marketStatus(new Date());
  const lab = { open: 'NYSE OPEN', pre: 'PRE-MARKET', after: 'AFTER HOURS', closed: 'NYSE CLOSED' }[ms.state];
  const left = ms.until != null ? ` ${ms.state === 'open' ? 'closes' : ms.state === 'pre' ? 'opens' : ms.state === 'after' ? 'ends' : 'pre-mkt'} ${Math.floor(ms.until / 60)}h${String(ms.until % 60).padStart(2, '0')}` : (ms.holiday ? ' holiday' : '');
  const mk = TERM.root.querySelector('.tm-mkt');
  mk.className = 'tm-mkt s-' + ms.state;
  mk.textContent = lab + left + (ms.early ? ' (early)' : '');
  TERM.root.querySelector('.tm-time').textContent = `${String(ms.ny.h).padStart(2, '0')}:${String(ms.ny.m).padStart(2, '0')}:${String(ms.ny.s).padStart(2, '0')} NY`;
}
function termStatus() {
  const cs = FF_DATA.companies;
  let up = 0, dn = 0;
  for (const c of cs) { const ch = tChg(c); if (ch > 0.0005) up++; else if (ch < -0.0005) dn++; }
  const pd = tPriceDate(), m = FF_DATA.meta || {};
  TERM.root.querySelector('.tm-status').innerHTML = `
    <span><b>${cs.length}</b> COS</span>
    <span>CLOSE ${pd ? tEsc(tDay(pd, { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase()) : '—'} · DAILY UPDATE</span>
    ${m.rf ? `<span>MODEL RISK-FREE <b>${(m.rf * 100).toFixed(2)}%</b></span>` : ''}
    <button type="button" class="tm-model" data-act="model" title="Switch every upside and rating between the intrinsic model and peer multiples">MODEL <b>${MODEL.cur === 'mx' ? 'MULTIPLES' : 'DCF'}</b> ⇄</button>
    ${up + dn ? `<span class="tm-br">BREADTH <b class="up">${up}▲</b> <b class="dn">${dn}▼</b></span>` : ''}
    <span class="tm-keys"><kbd>1</kbd>–<kbd>14</kbd> menu <kbd>Tab</kbd> next panel <kbd>Alt</kbd><kbd>←</kbd> back <kbd>↑</kbd> history <a href="#/terminal" data-run="HELP">HELP</a></span>`;
}

/* The screener's rows as a CSV file. */
function termCSV(i) {
  const p = TERM.st.panels[i];
  if (p.fn !== 'SCR') return;
  const spec = FF_TERM_CORE.parseScreen(p.args || [], FF_DATA.sectors);
  const res = FF_TERM_CORE.screen(FF_DATA.companies, spec, { hist: tHist() });
  const M = FF_TERM_CORE.METRICS, keys = ['up', 'mx', 'mcap', 'fcfy', 'evs', 'evfcf', 'g', 'm', 'chg', 'mo'];
  const q = v => { const s = v == null ? '' : String(v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const lines = [['Ticker', 'Name', 'Sector', 'Price', 'Fair value', 'Rating'].concat(keys.map(k => M[k].k + (M[k].u ? ` (${M[k].u})` : ''))).map(q).join(',')];
  const x = { hist: tHist() };
  res.rows.forEach(c => lines.push([c.t, c.n, tSecName(c.sec), c.price, c.fv > 0 ? c.fv : '', c.rating].concat(keys.map(k => { const v = M[k].get(c, x); return v == null || isNaN(v) ? '' : +v.toFixed(2); })).map(q).join(',')));
  const blob = new Blob([lines.join('\n') + '\n'], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'freeflow-screen-' + (tPriceDate() || 'today') + '.csv';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  termSay(`Downloaded ${res.rows.length} rows`);
}

/* ============================================================ drawing === */

const TRANGES = [['1', '1M'], ['3', '3M'], ['6', '6M'], ['ytd', 'YTD'], ['12', '1Y']];
const TCOL = { line: '#b9a3f5', fv: '#f2b53a', bear: '#ff5c6c', bull: '#2ed47a', mx: '#5ec8ff', two: '#f2b53a', dim: 'rgba(255,255,255,.4)', ma50: '#ff9f43', ma200: '#5ec8ff' };

function tSeries(t) {
  const s = typeof pcSeries === 'function' && typeof hasHistory === 'function' && hasHistory(t) ? pcSeries(t) : null;
  if (!s) return null;
  const x = s.dates.map(d => +d), v = s.closes.slice();
  // the price can be a day newer than the history: show it as the last point
  const c = tCo(t), pd = tPriceDate();
  if (c && pd) {
    const ms = Date.parse(pd + 'T00:00:00Z');
    if (ms > x[x.length - 1] && Math.abs(c.price / v[v.length - 1] - 1) > 0.0005) { x.push(ms); v.push(c.price); }
  }
  return { x, v };
}
function tRangeStart(lastMs, r) {
  const d = new Date(lastMs);
  if (r === 'ytd') return Date.UTC(d.getUTCFullYear(), 0, 1);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - (+r || 12), d.getUTCDate());
}
function tSlice(s, r) {
  if (!s || !s.x.length) return s;
  const start = tRangeStart(s.x[s.x.length - 1], r);
  let i = s.x.findIndex(x => x >= start);
  if (i < 0) i = 0;
  if (s.x.length - i < 2) i = Math.max(0, s.x.length - 2);
  return { x: s.x.slice(i), v: s.v.slice(i) };
}
function tSeg(key, cur, opts, label) {
  return `<div class="tseg" role="group" aria-label="${tEsc(label || key)}">${opts.map(([v, l]) =>
    `<button type="button" data-opt="${key}=${v}" aria-pressed="${String(v) === String(cur)}">${l}</button>`).join('')}</div>`;
}
function tTog(key, on, label, color) {
  return `<button type="button" class="ttog" data-opt="${key}=${on ? '' : '1'}" aria-pressed="${!!on}">${color ? `<i style="background:${color}"></i>` : ''}${label}</button>`;
}
function tNice(lo, hi, n) {
  const span = hi - lo || Math.abs(hi) || 1;
  const raw = span / Math.max(1, n), mag = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / mag;
  const step = (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * mag;
  const out = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi + step * 1e-6; v += step) out.push(+v.toFixed(10));
  return out;
}
function tAxisNum(v) {
  const a = Math.abs(v);
  if (a >= 10000) return (v / 1000).toFixed(a >= 100000 ? 0 : 1) + 'k';
  if (a >= 1000) return v.toLocaleString('en-US', { maximumFractionDigits: 0 });
  if (a >= 100) return v.toFixed(0);
  if (a >= 10) return v.toFixed(1);
  return v.toFixed(2);
}
const TMON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function tDateLab(ms, long) {
  const d = new Date(ms);
  return `${TMON[d.getUTCMonth()]} ${d.getUTCDate()}${long ? ', ' + d.getUTCFullYear() : ''}`;
}

/* One line chart, drawn to fit its box, with a crosshair and a readout.
   cfg: { x: [ms], series: [{ v, color, name, w, area, fmt }],
          steps: [{ pts: [[ms, v]], color, name }],
          hl: [{ y, color, label, dash }], fmt, pct (values are % changes) } */
function tChart(fig, cfg) {
  const W = Math.max(220, Math.floor(fig.clientWidth)), H = Math.max(cfg.minH || 120, Math.floor(fig.clientHeight));
  const xs = cfg.x, n = xs ? xs.length : 0;
  if (n < 2) { fig.innerHTML = tEmpty(cfg.empty || 'No price history for this one yet. It fills in as the daily update runs.'); return; }
  const fmt = cfg.fmt || (v => tPx(v));
  const L = 6, R = 58, T = 10, B = 20;
  const x0 = xs[0], x1 = xs[n - 1];
  let lo = Infinity, hi = -Infinity;
  const see = v => { if (v != null && isFinite(v)) { if (v < lo) lo = v; if (v > hi) hi = v; } };
  (cfg.series || []).forEach(s => s.v.forEach(see));
  const steps = (cfg.steps || []).map(s => {
    const pts = s.pts.filter(p => isFinite(p[1])).sort((a, b) => a[0] - b[0]);
    let start = null; const inner = [];
    for (const p of pts) { if (p[0] <= x0) start = p; else if (p[0] <= x1) inner.push(p); }
    const seq = (start ? [[x0, start[1]]] : []).concat(inner);
    seq.forEach(p => see(p[1]));
    return Object.assign({}, s, { seq });
  }).filter(s => s.seq.length);
  const dataLo = lo, dataHi = hi, span0 = (hi - lo) || Math.abs(hi) * 0.1 || 1;
  const hls = (cfg.hl || []).filter(h => h.y != null && isFinite(h.y));
  // reference lines widen the scale only when they are near the data; a fair
  // value far away is shown as a marker at the edge instead
  hls.forEach(h => { if (h.y >= dataLo - span0 * 0.9 && h.y <= dataHi + span0 * 0.9) see(h.y); });
  const pad = (hi - lo) * 0.08 || Math.abs(hi) * 0.05 || 1;
  const ylo = cfg.y ? cfg.y[0] : lo - pad, yhi = cfg.y ? cfg.y[1] : hi + pad;
  const X = t => L + (t - x0) / (x1 - x0 || 1) * (W - L - R);
  const Y = v => T + (yhi - v) / (yhi - ylo) * (H - T - B);
  const yt = tNice(ylo, yhi, Math.max(2, Math.round((H - T - B) / 42)));
  const tagYs = hls.filter(h => h.y >= ylo && h.y <= yhi).map(h => Y(h.y));
  const mainLast = cfg.series && cfg.series[0] ? [...cfg.series[0].v].reverse().find(v => v != null) : null;
  if (mainLast != null) tagYs.push(Y(mainLast));
  const grid = yt.map(v => `<line x1="${L}" x2="${W - R}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" class="tg"/>${tagYs.some(y => Math.abs(y - Y(v)) < 13) ? '' : `<text x="${W - R + 6}" y="${(Y(v) + 3.5).toFixed(1)}" class="tax">${cfg.pct ? (v > 0 ? '+' : '') + v.toFixed(Math.abs(v) < 10 ? 1 : 0) + '%' : tAxisNum(v)}</text>`}`).join('');
  // x ticks: months, or weeks on a short range
  const days = (x1 - x0) / 864e5, xt = [];
  const d0 = new Date(x0);
  if (days > 50) {
    const every = days > 300 ? 2 : 1;
    for (let k = 1; ; k++) {
      const t = Date.UTC(d0.getUTCFullYear(), d0.getUTCMonth() + k, 1);
      if (t > x1) break;
      if ((new Date(t).getUTCMonth()) % every === 0) xt.push([t, new Date(t).getUTCMonth() === 0 ? String(new Date(t).getUTCFullYear()) : TMON[new Date(t).getUTCMonth()]]);
    }
  } else {
    const step = days > 25 ? 7 : days > 10 ? 3 : 1;
    for (let t = x0 + 864e5 * step; t < x1; t += 864e5 * step) xt.push([t, tDateLab(t)]);
  }
  let lastX = -99;
  const xlab = xt.filter(([t]) => { const px = X(t); if (px - lastX < 46 || px > W - R - 16) return false; lastX = px; return true; })
    .map(([t, l]) => `<line x1="${X(t).toFixed(1)}" x2="${X(t).toFixed(1)}" y1="${T}" y2="${H - B}" class="tg v"/><text x="${X(t).toFixed(1)}" y="${H - 6}" class="tax" text-anchor="middle">${l}</text>`).join('');
  const path = v => { let d = '', pen = false; v.forEach((y, i) => { if (y == null || !isFinite(y)) { pen = false; return; } d += (pen ? 'L' : 'M') + X(xs[i]).toFixed(1) + ',' + Y(y).toFixed(1); pen = true; }); return d; };
  const id = 'tg' + Math.random().toString(36).slice(2, 8);
  let defs = '', body = '';
  (cfg.series || []).forEach((s, k) => {
    const d = path(s.v);
    if (s.area) {
      defs += `<linearGradient id="${id}${k}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${s.color}" stop-opacity=".28"/><stop offset="1" stop-color="${s.color}" stop-opacity="0"/></linearGradient>`;
      const first = s.v.findIndex(v => v != null), last = s.v.length - 1 - [...s.v].reverse().findIndex(v => v != null);
      body += `<path d="${d}L${X(xs[last]).toFixed(1)},${H - B}L${X(xs[first]).toFixed(1)},${H - B}Z" fill="url(#${id}${k})"/>`;
    }
    body += `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="${s.w || 1.6}" stroke-linejoin="round" stroke-linecap="round"${s.dash ? ` stroke-dasharray="${s.dash}"` : ''}/>`;
  });
  steps.forEach(s => {
    let d = `M${X(s.seq[0][0]).toFixed(1)},${Y(s.seq[0][1]).toFixed(1)}`;
    for (let k = 1; k < s.seq.length; k++) d += `H${X(s.seq[k][0]).toFixed(1)}V${Y(s.seq[k][1]).toFixed(1)}`;
    d += `H${X(x1).toFixed(1)}`;
    body += `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="1.5" stroke-dasharray="${s.dash || ''}"/>`;
  });
  let tags = '';
  const tag = (y, txt, color, solid) => {
    const yy = Math.max(T + 7, Math.min(H - B - 7, Y(y)));
    return `<g class="ttag"><rect x="${W - R + 2}" y="${(yy - 8).toFixed(1)}" width="${R - 3}" height="16" rx="3" fill="${solid ? color : 'var(--tm-bg)'}" stroke="${color}"/><text x="${W - R + 6}" y="${(yy + 3.5).toFixed(1)}" style="fill:${solid ? '#0b0816' : color}">${txt}</text></g>`;
  };
  hls.forEach(h => {
    const inside = h.y >= ylo && h.y <= yhi;
    if (inside) {
      body += `<line x1="${L}" x2="${W - R}" y1="${Y(h.y).toFixed(1)}" y2="${Y(h.y).toFixed(1)}" stroke="${h.color}" stroke-width="1" stroke-dasharray="${h.dash || '4 3'}" opacity=".9"/>`;
      if (h.label) body += `<text x="${W - R - 4}" y="${(Y(h.y) - 4).toFixed(1)}" text-anchor="end" class="thl" style="fill:${h.color}">${tEsc(h.label)}</text>`;
      tags += tag(h.y, tAxisNum(h.y), h.color, false);
    } else {
      const up = h.y > yhi, yy = up ? T + 10 : H - B - 6;
      body += `<text x="${W - R - 4}" y="${yy}" text-anchor="end" class="thl" style="fill:${h.color}">${up ? '▲' : '▼'} ${tEsc(h.label || '')} ${fmt(h.y)} ${up ? 'above' : 'below'}</text>`;
    }
  });
  const main = (cfg.series || [])[0];
  if (main) {
    const lv = [...main.v].reverse().find(v => v != null);
    if (lv != null) tags += tag(lv, tAxisNum(lv), main.color, true);
  }
  fig.innerHTML = `<svg class="tc-svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${tEsc(cfg.label || 'Chart')}">
      <defs>${defs}</defs>${grid}${xlab}${body}${tags}
      <g class="tx" style="display:none"><line class="tx-v" y1="${T}" y2="${H - B}"/>${(cfg.series || []).map((s, k) => `<circle class="tx-d" data-k="${k}" r="3.2" fill="${s.color}"/>`).join('')}</g>
    </svg><div class="tc-ro"></div>`;
  const svg = fig.querySelector('svg'), ro = fig.querySelector('.tc-ro'), cross = svg.querySelector('.tx');
  const readout = i => {
    const ser = (cfg.series || []);
    const parts = ser.map(s => {
      const v = s.v[i];
      if (v == null) return '';
      const base = s.v.find(x => x != null);
      const ch = cfg.pct ? null : (base ? v / base - 1 : null);
      return `<span><i style="background:${s.color}"></i>${s.name ? tEsc(s.name) + ' ' : ''}<b>${(s.fmt || fmt)(v)}</b>${ch != null && ser.length === 1 ? ` <em class="${tCls(ch)}">${tPct(ch)}</em>` : ''}</span>`;
    }).join('');
    const st = steps.map(s => { let cur = null; for (const p of s.seq) if (p[0] <= xs[i]) cur = p[1]; return cur == null ? '' : `<span><i style="background:${s.color}"></i>${tEsc(s.name)} <b>${fmt(cur)}</b></span>`; }).join('');
    ro.innerHTML = `<span class="tc-d">${tDateLab(xs[i], true)}</span>${parts}${st}`;
  };
  readout(n - 1);
  const near = px => {
    const t = x0 + (px - L) / (W - L - R) * (x1 - x0);
    let a = 0, b = n - 1;
    while (b - a > 1) { const m = (a + b) >> 1; if (xs[m] < t) a = m; else b = m; }
    return Math.abs(xs[a] - t) < Math.abs(xs[b] - t) ? a : b;
  };
  const move = e => {
    const r = svg.getBoundingClientRect();
    const px = (e.clientX - r.left) * (W / r.width);
    if (px < L || px > W - R) return;
    const i = near(px);
    cross.style.display = '';
    const xx = X(xs[i]).toFixed(1);
    cross.querySelector('.tx-v').setAttribute('x1', xx); cross.querySelector('.tx-v').setAttribute('x2', xx);
    cross.querySelectorAll('.tx-d').forEach(dot => {
      const v = cfg.series[+dot.dataset.k].v[i];
      if (v == null) { dot.style.display = 'none'; return; }
      dot.style.display = ''; dot.setAttribute('cx', xx); dot.setAttribute('cy', Y(v).toFixed(1));
    });
    readout(i);
  };
  svg.addEventListener('pointermove', move);
  svg.addEventListener('pointerdown', move);
  svg.addEventListener('pointerleave', () => { cross.style.display = 'none'; readout(n - 1); });
}

/* A tiny sparkline, scaled to its box. */
function tSpark(v, color, ref) {
  if (!v || v.length < 2) return '';
  let lo = Math.min(...v), hi = Math.max(...v);
  if (ref != null && ref > lo - (hi - lo) && ref < hi + (hi - lo)) { lo = Math.min(lo, ref); hi = Math.max(hi, ref); }
  const sp = hi - lo || 1, w = 100, h = 30;
  const pts = v.map((y, i) => `${(i / (v.length - 1) * w).toFixed(2)},${(h - 1 - (y - lo) / sp * (h - 2)).toFixed(2)}`);
  const rl = ref != null && ref >= lo && ref <= hi ? `<line x1="0" x2="${w}" y1="${(h - 1 - (ref - lo) / sp * (h - 2)).toFixed(2)}" y2="${(h - 1 - (ref - lo) / sp * (h - 2)).toFixed(2)}" stroke="${TCOL.fv}" stroke-dasharray="2 2" vector-effect="non-scaling-stroke"/>` : '';
  return `<svg class="tspark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">${rl}<path d="M${pts.join('L')}" fill="none" stroke="${color}" stroke-width="1.4" vector-effect="non-scaling-stroke"/></svg>`;
}

/* Bear, base and bull values on one line, with today's price. */
function tRangeBar(bear, base, bull, price) {
  const vals = [bear, base, bull, price].filter(v => v != null && isFinite(v));
  if (vals.length < 2) return '';
  let lo = Math.min(...vals), hi = Math.max(...vals);
  const pad = (hi - lo) * 0.08 || 1; lo -= pad; hi += pad;
  const P = v => ((v - lo) / (hi - lo) * 100).toFixed(1) + '%';
  const near = Math.abs(price - base) / (hi - lo) < 0.22;
  return `<div class="trb${near ? ' near' : ''}" aria-label="Bear ${fvStr(bear)}, base ${fvStr(base)}, bull ${fvStr(bull)}, price ${tPx(price)}">
    <div class="trb-band" style="left:${P(Math.min(bear, bull))};right:calc(100% - ${P(Math.max(bear, bull))})"></div>
    <span class="trb-m bear${(bear - lo) / (hi - lo) < 0.15 ? ' edge' : ''}" style="left:${P(bear)}"><i></i><em>Bear ${fvStr(bear)}</em></span>
    <span class="trb-m base" style="left:${P(base)}"><i></i><em>Fair ${fvStr(base)}</em></span>
    <span class="trb-m bull${(bull - lo) / (hi - lo) > 0.85 ? ' edge' : ''}" style="left:${P(bull)}"><i></i><em>Bull ${fvStr(bull)}</em></span>
    <span class="trb-p" style="left:${P(price)}"><i></i><em>Price ${tPx(price)}</em></span>
  </div>`;
}

/* ------------------------------------------------------------ tables --- */
/* cols: [{ k, h, get, fmt, cls, title, al }]; rows: objects with a .c or a company */
function tTable(p, cols, rows, o) {
  o = o || {};
  const opt = p.opt || {};
  const sk = cols.some(c => c.k === opt.sort) ? opt.sort : o.sort;
  const desc = cols.some(c => c.k === opt.sort) ? opt.desc !== false : o.desc !== false;
  const col = cols.find(c => c.k === sk);
  let list = rows.slice();
  if (col && col.get && !o.fixed) {
    list.sort((a, b) => {
      const va = col.get(a), vb = col.get(b);
      if (va == null && vb == null) return 0;
      if (va == null) return 1;
      if (vb == null) return -1;
      if (typeof va === 'string') return desc ? vb.localeCompare(va) : va.localeCompare(vb);
      return desc ? vb - va : va - vb;
    });
  }
  if (o.limit) list = list.slice(0, o.limit);
  const tOf = r => (r.c ? r.c.t : r.t);
  const head = cols.map(c => `<th scope="col" class="${c.al === 'l' ? 'l' : ''}${c.get ? ' s' : ''}" ${c.get ? `data-sort="${c.k}" aria-sort="${c.k === sk ? (desc ? 'descending' : 'ascending') : 'none'}" tabindex="0"` : ''}${c.title ? ` title="${tEsc(c.title)}"` : ''}>${c.h}${c.k === sk ? `<i>${desc ? '▾' : '▴'}</i>` : ''}</th>`).join('');
  const body = list.map((r, i) => {
    const t = tOf(r);
    return `<tr${t ? ` data-t="${tEsc(t)}"` : ''} class="${o.hl && o.hl(r) ? 'me' : ''}">${cols.map(c => {
      const v = c.get ? c.get(r) : null;
      return `<td class="${c.al === 'l' ? 'l' : ''} ${c.cls ? (typeof c.cls === 'function' ? c.cls(v, r) : c.cls) : ''}">${c.fmt ? c.fmt(v, r, i) : (v == null ? '—' : tEsc(v))}</td>`;
    }).join('')}</tr>`;
  }).join('');
  const foot = o.foot ? `<tfoot><tr>${cols.map(c => `<td class="${c.al === 'l' ? 'l' : ''}">${o.foot(c) || ''}</td>`).join('')}</tr></tfoot>` : '';
  return `<div class="tt-wrap"><table class="tt${o.cls ? ' ' + o.cls : ''}"><thead><tr>${head}</tr></thead><tbody>${body || `<tr><td colspan="${cols.length}" class="l tt-none">${o.none || 'Nothing to show.'}</td></tr>`}</tbody>${foot}</table></div>`;
}
const TC = {
  tk: { k: 't', h: 'Ticker', al: 'l', get: r => (r.c || r).t, fmt: (v, r) => tLink((r.c || r).t, `<b>${tEsc((r.c || r).t)}</b>`) },
  name: { k: 'n', h: 'Name', al: 'l', get: r => (r.c || r).n, fmt: (v) => `<span class="tn">${tEsc(v)}</span>` },
  sec: { k: 'sec', h: 'Sector', al: 'l', get: r => tSecShort((r.c || r).sec), fmt: v => `<span class="tdim">${tEsc(v)}</span>` },
  px: { k: 'price', h: 'Price', get: r => (r.c || r).price, fmt: v => tPx(v) },
  chg: { k: 'chg', h: '1D', get: r => tChg(r.c || r, 1), fmt: v => `<span class="${tCls(v)}">${tPct(v, 2)}</span>` },
  cap: { k: 'mcap', h: 'Mkt cap', get: r => (r.c || r).mcap, fmt: v => FMT.usdB(v) },
  up: { k: 'up', h: 'Upside', title: 'To fair value, on the model the site is set to', get: r => (r.c || r).upside, fmt: v => `<span class="${tCls(v)}">${tPct(v, 0)}</span>` },
  fv: { k: 'fv', h: 'Fair value', get: r => (r.c || r).fv, fmt: v => fvStr(v) },
  rate: { k: 'rating', h: 'Rating', get: r => ['Sell', 'Reduce', 'Hold', 'Buy', 'Strong Buy'].indexOf((r.c || r).rating), fmt: (v, r) => tRate((r.c || r).rating) },
  evs: { k: 'evs', h: 'EV/Sales', get: r => (r.c || r).ev_sales, fmt: v => FMT.x(v) },
  evf: { k: 'evfcf', h: 'EV/FCF', get: r => ((r.c || r).ev_fcf > 0 ? (r.c || r).ev_fcf : null), fmt: v => (v == null ? '<span class="tdim">n/m</span>' : FMT.x(v)) },
  fcfy: { k: 'fcfy', h: 'FCF yld', get: r => (r.c || r).fcf_yield, fmt: v => FMT.pctPlain(v) },
  g: { k: 'g', h: '5y grw', title: 'Revenue growth a year, next five years in the model', get: r => (r.c || r).cagr5, fmt: v => FMT.pctPlain(v) },
  m: { k: 'm', h: 'FCF mgn', get: r => (r.c || r).m0, fmt: v => FMT.pctPlain(v) },
};
function tMetricCol(k) {
  const M = FF_TERM_CORE.METRICS[k];
  if (!M) return null;
  const x = { hist: tHist() };
  return { k, h: tEsc(M.k.replace('Upside to fair value', 'Upside').replace('Upside, peer multiples', 'Peer upside')), title: M.k,
    get: r => M.get(r.c || r, x),
    fmt: v => v == null || isNaN(v) ? '—' : M.u === '%' ? `<span class="${['chg', 'w', 'mo', 'y', 'up', 'mx'].includes(k) ? tCls(v) : ''}">${(['chg', 'w', 'mo', 'y', 'up', 'mx'].includes(k) && v > 0 ? '+' : '')}${v.toFixed(Math.abs(v) < 10 ? 1 : 0)}%</span>`
      : M.u === '$B' ? FMT.usdB(v) : M.u === '$' ? tPx(v) : M.u === 'x' ? FMT.x(v) : v.toFixed(0) };
}
function tBridge(rows) {
  return `<div class="tbr">${rows.filter(Boolean).map(([k, v, cls]) => `<div class="${cls || ''}"><span>${k}</span><b>${v}</b></div>`).join('')}</div>`;
}
function tList(pairs) {
  return `<div class="tt-wrap"><table class="tt tlist"><tbody>${pairs.map(([k, v]) => `<tr><td class="l">${k}</td><td class="l tdim">${v}</td></tr>`).join('')}</tbody></table></div>`;
}
function tKV(pairs) {
  return `<dl class="tk">${pairs.filter(Boolean).map(([k, v, title]) => `<div${title ? ` title="${tEsc(title)}"` : ''}><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
}
function tH(txt, right) { return `<h3 class="th">${txt}${right ? `<span>${right}</span>` : ''}</h3>`; }
function tNum(v, d) { if (v == null || isNaN(v)) return '—'; const r = +v.toFixed(d == null ? 1 : d); return (r === 0 ? 0 : r).toLocaleString('en-US', { maximumFractionDigits: d == null ? 1 : d }); }
function tAvg(a) { return a.reduce((s, x) => s + x, 0) / a.length; }
function tMedian(a) { const s = a.filter(v => v != null && isFinite(v)).sort((x, y) => x - y); if (!s.length) return null; const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }
function tHiLo(t, sessions) {
  const s = tSeries(t);
  if (!s) return null;
  const v = s.v.slice(-sessions);
  return { hi: Math.max(...v), lo: Math.min(...v) };
}
function tBase(c) { return { dg: 0, m1: c.ri ? c.ri.roe1 : c.m1, wacc: c.wacc, tg: c.tg }; }
function tSolve(c, s, k, target, lo, hi) {
  const f = v => caseValue(c, Object.assign({}, s, { [k]: v })).perShare - target;
  let flo = f(lo), fhi = f(hi);
  if (!isFinite(flo) || !isFinite(fhi) || flo * fhi > 0) return null;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2, fm = f(mid);
    if (fm * flo <= 0) { hi = mid; fhi = fm; } else { lo = mid; flo = fm; }
  }
  return (lo + hi) / 2;
}
function tStar(t) { return typeof FF_ACCT !== 'undefined' && FF_ACCT.isWatched(t); }

/* ========================================================= functions === */

const TFN = {};

/* OV — overview */
TFN.OV = {
  render(p, c) {
    const d = dcfOf(c), mx = c.mx, ch = tChg(c, 1), y1 = tChg(c, 250), hl = tHiLo(c.t, 252);
    const e = c.earn && c.earn.next;
    const pm = (k, label) => c.pctl && c.pctl[k] != null ? `<div class="tpm"><span>${label}</span><b><i style="width:${Math.max(3, c.pctl[k])}%"></i></b><em>${c.pctl[k]}</em></div>` : '';
    return `<div class="tov">
      <div class="tov-top">
        <div class="tov-px"><b>${tPx(c.price)}</b><span class="${tCls(ch)}">${tPct(ch, 2)}</span><small>1D</small>${y1 != null ? `<span class="${tCls(y1)}">${tPct(y1, 1)}</span><small>1Y</small>` : ''}</div>
        <div class="tov-act">
          ${typeof FF_ACCT !== 'undefined' ? `<button type="button" class="tbtn${tStar(c.t) ? ' on' : ''}" data-act="watch" aria-pressed="${tStar(c.t)}">${tStar(c.t) ? '★ Watching' : '☆ Watch'}</button>` : ''}
          <a class="tbtn" href="#/company/${encodeURIComponent(c.t)}">Research page ↗</a>
        </div>
      </div>
      <div class="tov-meta">${tEsc(c.exch || '')}${c.hq ? ' · ' + tEsc(c.hq) : ''} · ${tEsc(tSecName(c.sec))}${c.ri ? ` · <span class="tchip">${riName(c)} model</span>` : ''}</div>
      <div class="tov-fv">
        <div><span>${intrinsicName(c)} fair value</span><b>${fvStr(d.fv)}</b><em class="${tCls(d.upside)}">${tPct(d.upside, 1)}</em>${tRate(d.rating)}</div>
        ${mx ? `<div><span>Peer multiples</span><b>${fvStr(mx.fv)}</b><em class="${tCls(mx.upside)}">${tPct(mx.upside, 1)}</em>${tRate(mx.rating)}</div>` : ''}
        ${c.cf ? `<div><span>Cash-flow cross-check</span><b>${fvStr(c.cf.fv)}</b><em class="${tCls(c.cf.upside)}">${tPct(c.cf.upside, 1)}</em></div>` : ''}
      </div>
      ${tRangeBar(d.fv_bear, d.fv, d.fv_bull, c.price)}
      <div class="tov-sp" data-spark></div>
      ${tKV([
        ['Market cap', FMT.usdB(c.mcap)],
        ['Enterprise value', FMT.usdB(c.ev_now)],
        c.ri ? ['Book value / share', tPx(c.bvps)] : ['Revenue', FMT.usdB(c.rev)],
        c.ri ? ['Price / book', FMT.x(c.pb, 2)] : ['Free cash flow', FMT.usdB(repFcf(c))],
        c.ri ? ['Return on equity', FMT.pctPlain(c.ri.roe0)] : ['Cash margin', FMT.pctPlain(c.m0)],
        ['FCF yield', FMT.pctPlain(c.fcf_yield)],
        ['EV / sales', FMT.x(c.ev_sales)],
        ['EV / FCF', c.ev_fcf > 0 ? FMT.x(c.ev_fcf) : 'n/m'],
        ['5-yr growth', FMT.pctPlain(c.cagr5), 'Revenue growth a year, next five years in the model'],
        [c.ri ? 'Cost of equity' : 'Discount rate', FMT.pctPlain(c.wacc)],
        hl ? ['52-wk range', `${tAxisNum(hl.lo)} – ${tAxisNum(hl.hi)}`] : null,
        ['Net debt', c.netdebt < 0 ? `<span class="up">${FMT.usdB(-c.netdebt)} cash</span>` : FMT.usdB(c.netdebt)],
        c.ceo ? ['CEO', tEsc(c.ceo)] : null,
        c.founded ? ['Founded', tEsc(c.founded)] : null,
      ])}
      ${c.pctl ? `<div class="tpms">${tH('Rank in sector', 'percentile')}${pm('m0', 'Cash margin')}${pm('fcf_yield', 'FCF yield')}${pm('cagr5', 'Growth')}${pm('rule40', 'Rule of 40')}${pm('upside', 'Upside')}</div>` : ''}
      ${e ? `<p class="tov-earn"><b>Next report</b> ${tEsc(typeof earnDay === 'function' ? earnDay(e.d, true) : e.d)}${typeof earnWhen === 'function' && earnWhen(e.h) ? ', ' + earnWhen(e.h) : ''}${typeof earnRel === 'function' ? ` <span class="tdim">(${tEsc(earnRel(e.d))})</span>` : ''} · <a href="#" data-run="${tEsc(c.t)} EARN">EARN</a></p>` : ''}
      <p class="tdesc">${tEsc(c.desc || '')}</p>
    </div>`;
  },
  mount(b, p, c) {
    const el = b.querySelector('[data-spark]'), s = tSeries(c.t);
    if (el && s) el.innerHTML = tSpark(s.v.slice(-252), TCOL.line, dcfOf(c).fv) + `<span>1 year · gold line is fair value</span>`;
  },
};

/* CH — price chart, with moving averages and RSI */
function tSMA(v, n) { const out = new Array(v.length).fill(null); let sum = 0; for (let i = 0; i < v.length; i++) { sum += v[i]; if (i >= n) sum -= v[i - n]; if (i >= n - 1) out[i] = sum / n; } return out; }
function tRSI(v, n = 14) {
  const out = new Array(v.length).fill(null);
  if (v.length <= n) return out;
  let g = 0, l = 0;
  for (let i = 1; i <= n; i++) { const d = v[i] - v[i - 1]; if (d > 0) g += d; else l -= d; }
  g /= n; l /= n;
  out[n] = l === 0 ? 100 : 100 - 100 / (1 + g / l);
  for (let i = n + 1; i < v.length; i++) {
    const d = v[i] - v[i - 1];
    g = (g * (n - 1) + Math.max(d, 0)) / n; l = (l * (n - 1) + Math.max(-d, 0)) / n;
    out[i] = l === 0 ? 100 : 100 - 100 / (1 + g / l);
  }
  return out;
}
function tStudyBar(o) {
  return `${tTog('ma50', !!o.ma50, '50D', TCOL.ma50)}${tTog('ma200', !!o.ma200, '200D', TCOL.ma200)}${tTog('rsi', !!o.rsi, 'RSI', TCOL.dim)}`;
}
/* Draws a price series with its studies into fig (and an RSI pane into rsiFig). */
function tStudyChart(fig, rsiFig, s, o, extra) {
  const r = o.r || '6';
  const sl = s && tSlice(s, r);
  const off = s && sl ? s.x.length - sl.x.length : 0;
  const series = [{ v: sl ? sl.v : [], color: TCOL.line, name: extra.name, area: true, fmt: extra.fmt }];
  if (s && o.ma50) series.push({ v: tSMA(s.v, 50).slice(off), color: TCOL.ma50, name: '50D', w: 1.2, fmt: extra.fmt });
  if (s && o.ma200) series.push({ v: tSMA(s.v, 200).slice(off), color: TCOL.ma200, name: '200D', w: 1.2, fmt: extra.fmt });
  tChart(fig, Object.assign({ x: sl ? sl.x : [], series }, extra.cfg || {}, { fmt: extra.fmt }));
  if (rsiFig) {
    if (o.rsi && s && sl && sl.x.length > 1) {
      rsiFig.hidden = false;
      tChart(rsiFig, { minH: 56, x: sl.x, y: [0, 100], series: [{ v: tRSI(s.v).slice(off), color: TCOL.ma50, name: 'RSI 14', w: 1.2, fmt: v => v.toFixed(1) }], hl: [{ y: 70, color: TCOL.bear, dash: '2 3' }, { y: 30, color: TCOL.bull, dash: '2 3' }], fmt: v => v.toFixed(0), label: 'Relative strength index, 14 days' });
    } else rsiFig.hidden = true;
  }
}
TFN.CH = {
  render(p, c) {
    const o = p.opt || {}, r = o.r || '6';
    const s = tSeries(c.t), sl = s && tSlice(s, r);
    let stats = '';
    if (sl && sl.v.length > 1) {
      const a = sl.v, ret = a[a.length - 1] / a[0] - 1, d = dcfOf(c);
      const ma50 = s.v.length >= 50 ? tSMA(s.v, 50).pop() : null, ma200 = s.v.length >= 200 ? tSMA(s.v, 200).pop() : null;
      stats = tKV([
        ['Range return', `<span class="${tCls(ret)}">${tPct(ret, 1)}</span>`],
        ['High', tPx(Math.max(...a))], ['Low', tPx(Math.min(...a))],
        ['To fair value', `<span class="${tCls(d.upside)}">${tPct(d.upside, 1)}</span>`],
        ma50 ? ['vs 50-day avg', `<span class="${tCls(c.price / ma50 - 1)}">${tPct(c.price / ma50 - 1, 1)}</span>`] : null,
        ma200 ? ['vs 200-day avg', `<span class="${tCls(c.price / ma200 - 1)}">${tPct(c.price / ma200 - 1, 1)}</span>`] : null,
        c.mx ? ['To peer value', `<span class="${tCls(c.mx.upside)}">${tPct(c.mx.upside, 1)}</span>`] : null,
        (() => { const rs = tRSI(s.v).pop(); return rs != null ? ['RSI (14)', rs.toFixed(0)] : null; })(),
      ]);
    }
    return `<div class="tcol">
      <div class="tbar">${tSeg('r', r, TRANGES, 'Range')}${tStudyBar(o)}
        <span class="tbar-r">${tTog('nofv', !o.nofv, 'Fair value', TCOL.fv)}${tTog('band', !!o.band, 'Bear/bull', TCOL.bull)}${c.mx ? tTog('mx', !!o.mx, 'Peers', TCOL.mx) : ''}</span></div>
      <div class="tc-fig" data-chart></div>
      <div class="tc-fig rsi" data-rsi hidden></div>
      ${stats}</div>`;
  },
  mount(b, p, c) {
    const o = p.opt || {}, fig = b.querySelector('[data-chart]');
    if (!fig) return;
    const s = tSeries(c.t), d = dcfOf(c);
    const hl = [];
    if (!o.nofv) hl.push({ y: d.fv, color: TCOL.fv, label: 'Fair value' });
    if (o.band) { hl.push({ y: d.fv_bear, color: TCOL.bear, label: 'Bear', dash: '2 3' }); hl.push({ y: d.fv_bull, color: TCOL.bull, label: 'Bull', dash: '2 3' }); }
    if (o.mx && c.mx) hl.push({ y: c.mx.fv, color: TCOL.mx, label: 'Peers', dash: '6 3' });
    const fvh = FF_DATA.fvh && FF_DATA.fvh.s && FF_DATA.fvh.s[c.t];
    const steps = !o.nofv && fvh && fvh.p && fvh.p.length > 1 && MODEL.cur !== 'mx'
      ? [{ pts: fvh.p.map(([dd, v]) => [Date.parse(dd + 'T00:00:00Z'), +v]), color: TCOL.fv, name: 'Fair value then', dash: '1 0' }] : [];
    tStudyChart(fig, b.querySelector('[data-rsi]'), s, o, { name: c.t, fmt: v => tPx(v), cfg: { hl, steps, label: `${c.n} share price` } });
  },
};

/* DCF — the model */
function tGridHTML(grid, price, ax) {
  if (!grid || !grid.values) return '';
  const rows = grid.waccs, cols = grid.tgs, mid = r => Math.floor(r.length / 2);
  const cell = v => {
    const u = price > 0 ? v / price - 1 : 0, a = Math.min(1, Math.abs(u) / 0.6);
    const bg = u >= 0 ? `rgba(79,183,135,${(0.08 + a * 0.42).toFixed(2)})` : `rgba(221,107,127,${(0.08 + a * 0.42).toFixed(2)})`;
    return `style="background:${bg}" title="${fvStr(v)}, ${tPct(u, 0)} vs price"`;
  };
  return `<div class="tt-wrap"><table class="tt tgrid"><thead><tr><th class="l">${ax[0]} ↓ / ${ax[1]} →</th>${cols.map((g, j) => `<th class="${j === mid(cols) ? 'mid' : ''}">${g.toFixed(2).replace(/0$/, '')}%</th>`).join('')}</tr></thead>
    <tbody>${rows.map((w, i) => `<tr><th class="l${i === mid(rows) ? ' mid' : ''}">${w.toFixed(2).replace(/0$/, '')}%</th>${grid.values[i].map((v, j) => `<td ${cell(v)} class="${i === mid(rows) && j === mid(cols) ? 'ctr' : ''}">${v > 0 ? tAxisNum(v) : 'n/m'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
TFN.DCF = {
  render(p, c) {
    const d = dcfOf(c);
    if (c.ri && c.erm) {
      const e = c.erm;
      const rows = e.rows || [];
      return `<div class="tdcf">
        <p class="tlead">Excess-return model: what the ${riKind(c)} earns above its ${FMT.pctPlain(e.ke)} cost of equity, on a book that grows with retained profit. Fair value <b>${fvStr(d.fv)}</b> against a price of ${tPx(c.price)} (${tPct(d.upside, 1)}).</p>
        ${tH('Projection', '$ billions')}
        <div class="tt-wrap"><table class="tt"><thead><tr><th class="l">Year</th><th>Book</th><th>ROE</th><th>Profit</th><th>Equity charge</th><th>Excess return</th><th>Disc.</th><th>PV</th></tr></thead><tbody>
          ${rows.map(r => `<tr class="${r.stage === 2 ? 's2' : ''}"><td class="l">${r.y}</td><td>${tNum(r.bv, 1)}</td><td>${FMT.pctPlain(r.roe)}</td><td>${tNum(r.ni, 1)}</td><td>${tNum(r.charge, 1)}</td><td class="${tCls(r.ri)}">${tNum(r.ri, 1)}</td><td>${r.df.toFixed(3)}</td><td>${tNum(r.pv, 1)}</td></tr>`).join('')}
        </tbody></table></div>
        ${tH('From book to value per share')}
        ${tBridge([
          ['Book value today', FMT.usdB(e.bv)],
          ['+ Excess returns, years 1–10, today’s value', FMT.usdB(e.pv_ri)],
          ['+ Excess returns after year 10, today’s value', `<span class="tdim">${FMT.pctPlain(e.tv_share, 0)} of value</span> ${FMT.usdB(e.pv_tv)}`],
          ['= Equity value', FMT.usdB(e.equity), 'sum'],
          ['÷ Shares', `${tNum(c.shares, 2)}B`],
          ['= Fair value per share', fvStr(d.fv), 'sum gold'],
          ['Fair price / book', `${FMT.x(e.pb_fair, 2)} <span class="tdim">today ${FMT.x(c.pb, 2)}</span>`],
        ])}
        ${e.grid ? tH('Sensitivity', 'value per share') + tGridHTML({ waccs: e.grid.kes, tgs: e.grid.roes, values: e.grid.values }, c.price, ['Cost of equity', 'Return on equity']) : ''}
      </div>`;
    }
    const m = c.model || [], k = c.dcf || {};
    return `<div class="tdcf">
      <p class="tlead">Two-stage free cash flow model: five years at our growth and a margin that moves to ${FMT.pctPlain(c.m1)}, five years fading to ${FMT.pctPlain(c.tg)}, discounted at ${FMT.pctPlain(c.wacc)}. Fair value <b>${fvStr(d.fv)}</b> against ${tPx(c.price)} (<span class="${tCls(d.upside)}">${tPct(d.upside, 1)}</span>).</p>
      ${tH('Projection', '$ billions')}
      <div class="tt-wrap"><table class="tt"><thead><tr><th class="l">Year</th><th>Revenue</th><th>Growth</th><th>FCF margin</th><th>FCF</th><th>Disc.</th><th>PV</th></tr></thead><tbody>
        <tr class="t0"><td class="l">Today</td><td>${tNum(c.rev, 1)}</td><td></td><td>${FMT.pctPlain(c.m0)}</td><td>${tNum(c.ttm_fcf, 1)}</td><td></td><td></td></tr>
        ${m.map(r => `<tr class="${r.stage === 2 ? 's2' : ''}"><td class="l">${r.y}</td><td>${tNum(r.rev, 1)}</td><td>${FMT.pctPlain(r.growth)}</td><td>${FMT.pctPlain(r.margin)}</td><td>${tNum(r.fcf, 1)}</td><td>${r.df.toFixed(3)}</td><td>${tNum(r.pv, 1)}</td></tr>`).join('')}
      </tbody></table></div>
      ${tH('From cash flows to value per share')}
      ${tBridge([
        ['Cash flows, years 1–10, today’s value', FMT.usdB(k.pv_explicit)],
        ['+ Everything after year 10, today’s value', `<span class="tdim">${FMT.pctPlain(k.tv_share, 0)} of value</span> ${FMT.usdB(k.pv_tv)}`],
        ['= Enterprise value', FMT.usdB(k.ev), 'sum'],
        [k.netdebt < 0 ? '+ Net cash' : '− Net debt', FMT.usdB(Math.abs(k.netdebt || 0))],
        ['= Equity value', FMT.usdB(k.equity), 'sum'],
        ['÷ Shares', `${tNum(c.shares, 2)}B`],
        ['= Fair value per share', fvStr(d.fv), 'sum gold'],
        ['The market’s price', `<span class="tdim">EV ${FMT.usdB(c.ev_now)}</span> ${tPx(c.price)}`],
      ])}
      ${c.grid ? tH('Sensitivity', 'value per share, green above today’s price') + tGridHTML(c.grid, c.price, ['Discount rate', 'Long-term growth']) : ''}
      <p class="tdim tsmall">Try your own assumptions on the <a href="#/company/${encodeURIComponent(c.t)}">research page</a>, or see what the price implies with <a href="#" data-run="${tEsc(c.t)} BET">BET</a>.</p>
    </div>`;
  },
};

/* FIN — financials */
TFN.FIN = {
  render(p, c) {
    const segs = (c.segs || []).map((s, i) => `<div class="tseg-r"><span>${tEsc(s[0])}</span><b><i style="width:${s[1]}%;background:${SEG_COLORS[i % SEG_COLORS.length]}"></i></b><em>${s[1]}%</em><small>${FMT.usdB(c.rev * s[1] / 100)}</small></div>`).join('');
    const m = c.model || [];
    const bars = m.length ? (() => {
      const mx = Math.max(...m.map(r => r.rev));
      return `<div class="tbars" role="img" aria-label="Revenue and free cash flow in the model, years 1 to 10">${m.map(r => `<div title="Year ${r.y}: revenue ${FMT.usdB(r.rev)}, free cash flow ${FMT.usdB(r.fcf)}"><b style="height:${(r.rev / mx * 100).toFixed(1)}%"><i style="height:${(Math.max(0, r.fcf) / r.rev * 100).toFixed(1)}%"></i></b><span>${r.y}</span></div>`).join('')}</div>
        <div class="tleg"><span><i style="background:rgba(185,163,245,.5)"></i>Revenue</span><span><i style="background:${TCOL.fv}"></i>Free cash flow</span><span class="tdim">years 1–10 · year 10 revenue ${FMT.usdB(m[m.length - 1].rev)}</span></div>`;
    })() : '';
    const mx = c.mx;
    const methods = mx && mx.methods ? `<div class="tt-wrap"><table class="tt"><thead><tr><th class="l">Method</th><th>Own</th><th>Peer median</th><th>Middle half</th><th>Implies</th><th>Weight</th></tr></thead><tbody>
      ${mx.methods.map(x => `<tr><td class="l">${tEsc(x.k)} <span class="tdim">· ${x.n} ${x.from === 'sector' ? 'in sector' : 'peers'}</span></td><td>${x.own != null ? FMT.x(x.own) : '—'}</td><td>${FMT.x(x.med)}</td><td>${FMT.x(x.q25)}–${FMT.x(x.q75)}</td><td><b>${tPx(x.ps)}</b> <span class="tdim">${tAxisNum(x.ps_lo)}–${tAxisNum(x.ps_hi)}</span></td><td>${Math.round(x.w * 100)}%</td></tr>`).join('')}
      <tr class="tot"><td class="l">Blended peer value</td><td></td><td></td><td></td><td><b>${fvStr(mx.fv)}</b> <span class="${tCls(mx.upside)}">${tPct(mx.upside, 0)}</span></td><td></td></tr>
    </tbody></table></div>` : '';
    const g = c.growth || [];
    return `<div class="tfin">
      <div class="tsplit">
        <div>${tH(c.ri ? 'Balance sheet and returns' : 'Cash generation')}
        ${c.ri ? tKV([
          ['Book value', FMT.usdB(c.ri.bv)], ['Per share', tPx(c.bvps)], ['Price / book', FMT.x(c.pb, 2)],
          ['ROE today', FMT.pctPlain(c.ri.roe0)], ['ROE by year 5', FMT.pctPlain(c.ri.roe1)], ['Payout', FMT.pctPlain(c.ri.pay, 0)],
          ['Cost of equity', FMT.pctPlain(c.wacc)], ['Fair P/B', c.erm ? FMT.x(c.erm.pb_fair, 2) : '—'],
          ['Market cap', FMT.usdB(c.mcap)], ['FCF yield', FMT.pctPlain(c.fcf_yield)],
        ]) : tKV([
          ['Revenue', FMT.usdB(c.rev)], ['Free cash flow', FMT.usdB(repFcf(c))],
          ['FCF margin now', FMT.pctPlain(c.m0)], ['by year 5', FMT.pctPlain(c.m1)],
          ['Rule of 40', c.rule40 != null ? c.rule40.toFixed(0) : '—', 'Growth plus margin; 40 is the usual bar'],
          ['5-yr growth', FMT.pctPlain(c.cagr5)],
          [c.netdebt < 0 ? 'Net cash' : 'Net debt', FMT.usdB(Math.abs(c.netdebt))],
          ['Debt / FCF', c.netdebt <= 0 ? '—' : c.nd_fcf == null ? 'n/m' : FMT.x(c.nd_fcf)],
          ['EV / sales', FMT.x(c.ev_sales)], ['EV / FCF', c.ev_fcf > 0 ? FMT.x(c.ev_fcf) : 'n/m'],
        ])}
        ${g.length ? `<div class="tgrow">${g.map((x, i) => `<span><small>Y${i + 1}</small>${FMT.pctPlain(x, 0)}</span>`).join('')}<em>revenue growth in the model</em></div>` : ''}
        </div>
        <div>${segs ? tH('Revenue by segment', 'share') + `<div class="tsegs">${segs}</div>` : ''}${bars ? tH('The next ten years') + bars : ''}</div>
      </div>
      ${methods ? tH('Valued on peer multiples') + methods : ''}
    </div>`;
  },
};

/* COMP — peers */
TFN.COMP = {
  render(p, c) {
    const list = [c].concat((c.peers || []).map(tCo).filter(Boolean));
    const cols = [TC.tk, TC.name, TC.px, TC.chg, TC.cap, c.ri ? { k: 'pb', h: 'P/B', get: r => r.pb, fmt: v => FMT.x(v, 2) } : TC.evs, TC.evf, TC.fcfy, TC.g, TC.m, TC.up, TC.rate];
    const med = k => tMedian(list.slice(1).map(x => { const col = cols.find(cc => cc.k === k); return col && col.get ? col.get(x) : null; }));
    return `${tTable(p, cols, list, { sort: 'mcap', hl: r => r.t === c.t, foot: col => col.k === 't' ? '<b>Peer median</b>' : ['price', 't', 'n', 'rating'].includes(col.k) ? '' : (col.get ? col.fmt(med(col.k), {}) : '') })}
      <p class="tdim tsmall">Click a peer to load it in the linked panels. The highlighted row is ${tEsc(c.t)}.</p>`;
  },
};

/* BET — what the price implies */
TFN.BET = {
  render(p, c) {
    const s = tBase(c), d = dcfOf(c);
    if (typeof caseValue !== 'function') return tEmpty('The model engine is not loaded.');
    if (c.ri) {
      const roe = tSolve(c, s, 'm1', c.price, -0.3, 0.8);
      const rows = [-0.04, -0.02, 0, 0.02, 0.04].map(x => { const v = caseValue(c, Object.assign({}, s, { m1: s.m1 + x })).perShare; return { x, v }; });
      const prices = [0.8, 0.9, 1, 1.1, 1.2].map(f => ({ f, roe: tSolve(c, s, 'm1', c.price * f, -0.3, 0.8) }));
      return `<div class="tbet">
        <div class="tbet-big"><span>Today’s price assumes a return on equity of</span><b>${roe == null ? 'n/m' : FMT.pctPlain(roe)}</b><span>by year five. Our model: <b>${FMT.pctPlain(s.m1)}</b>, today ${FMT.pctPlain(c.ri.roe0)}, cost of equity ${FMT.pctPlain(c.wacc)}.</span></div>
        ${tH('If the price moved')}
        <div class="tt-wrap"><table class="tt"><thead><tr><th class="l">Price</th>${prices.map(x => `<th>${tPx(c.price * x.f)}</th>`).join('')}</tr></thead><tbody><tr><td class="l">Implied ROE</td>${prices.map(x => `<td class="${x.f === 1 ? 'ctr' : ''}">${x.roe == null ? 'n/m' : FMT.pctPlain(x.roe)}</td>`).join('')}</tr></tbody></table></div>
        ${tH('What each return is worth')}
        <div class="tt-wrap"><table class="tt"><thead><tr><th class="l">ROE by year 5</th>${rows.map(r => `<th>${FMT.pctPlain(s.m1 + r.x)}</th>`).join('')}</tr></thead><tbody><tr><td class="l">Value / share</td>${rows.map(r => `<td class="${r.x === 0 ? 'ctr' : ''}">${fvStr(r.v)}</td>`).join('')}</tr><tr><td class="l">vs price</td>${rows.map(r => `<td class="${tCls(r.v / c.price - 1)}">${tPct(r.v / c.price - 1, 0)}</td>`).join('')}</tr></tbody></table></div>
      </div>`;
    }
    const avg = tAvg(c.growth), dg = tSolve(c, s, 'dg', c.price, -0.5, 1.0), m1 = tSolve(c, s, 'm1', c.price, -0.3, 0.9);
    const shifts = [-0.10, -0.05, -0.025, 0, 0.025, 0.05, 0.10].filter(x => avg + x > -0.5);
    const rows = shifts.map(x => ({ x, v: caseValue(c, Object.assign({}, s, { dg: x })).perShare }));
    const prices = [0.8, 0.9, 1, 1.1, 1.2].map(f => ({ f, dg: tSolve(c, s, 'dg', c.price * f, -0.5, 1.0) }));
    const marks = [['Price implies', dg == null ? null : avg + dg, TCOL.line], ['Our model', avg, TCOL.fv], ['Bear', avg - 0.03, TCOL.bear], ['Bull', avg + 0.03, TCOL.bull]].filter(m => m[1] != null);
    const lo = Math.min(...marks.map(m => m[1])) - 0.03, hi = Math.max(...marks.map(m => m[1])) + 0.03;
    const P = v => ((v - lo) / (hi - lo) * 100).toFixed(1);
    return `<div class="tbet">
      <div class="tbet-big"><span>Today’s ${tPx(c.price)} assumes revenue grows</span><b>${dg == null ? 'beyond any plausible rate' : FMT.pctPlain(avg + dg) + ' a year'}</b><span>for five years, with every other assumption ours. Our model: <b>${FMT.pctPlain(avg)}</b>${dg != null ? `, a gap of <b class="${tCls(-dg)}">${(dg > 0 ? '+' : '') + (dg * 100).toFixed(1)} points</b>` : ''}.${m1 != null ? ` Or, at our growth, a year-5 cash margin of <b>${FMT.pctPlain(m1)}</b> (ours ${FMT.pctPlain(c.m1)}).` : ''}</span></div>
      <div class="tbet-scale">${marks.map(m => `<span style="left:${P(m[1])}%;--c:${m[2]}"><i></i><em>${m[0]}<b>${FMT.pctPlain(m[1])}</b></em></span>`).join('')}</div>
      ${tH('If the price moved', 'growth it would imply')}
      <div class="tt-wrap"><table class="tt"><thead><tr><th class="l">Price</th>${prices.map(x => `<th>${tPx(c.price * x.f)}</th>`).join('')}</tr></thead><tbody><tr><td class="l">Implied growth</td>${prices.map(x => `<td class="${x.f === 1 ? 'ctr' : ''}">${x.dg == null ? 'n/m' : FMT.pctPlain(avg + x.dg)}</td>`).join('')}</tr></tbody></table></div>
      ${tH('What each growth rate is worth')}
      <div class="tt-wrap"><table class="tt"><thead><tr><th class="l">Growth a year</th>${rows.map(r => `<th>${FMT.pctPlain(avg + r.x)}</th>`).join('')}</tr></thead><tbody>
        <tr><td class="l">Value / share</td>${rows.map(r => `<td class="${r.x === 0 ? 'ctr' : ''}">${fvStr(r.v)}</td>`).join('')}</tr>
        <tr><td class="l">vs price</td>${rows.map(r => `<td class="${tCls(r.v / c.price - 1)}">${r.v > 0 ? tPct(r.v / c.price - 1, 0) : 'n/m'}</td>`).join('')}</tr></tbody></table></div>
      <p class="tdim tsmall">Same engine as the research page’s “Your case”. Fair value ${fvStr(d.fv)}.</p>
    </div>`;
  },
};

/* FVH — fair value history */
TFN.FVH = {
  render(p, c) {
    const h = FF_DATA.fvh && FF_DATA.fvh.s && FF_DATA.fvh.s[c.t];
    const ups = (FF_DATA.fvh && FF_DATA.fvh.updates) || [];
    const pts = h && h.p ? h.p.slice().sort((a, b) => a[0] < b[0] ? -1 : 1) : [];
    const rev = pts.map((x, i) => {
      const prev = i ? pts[i - 1][1] : null, u = ups.filter(u => u.d <= x[0]).slice(-1)[0];
      return `<tr><td class="l">${tDay(x[0], { month: 'short', day: 'numeric', year: 'numeric' })}</td><td><b>${fvStr(x[1])}</b></td><td class="${prev ? tCls(x[1] / prev - 1) : ''}">${prev ? tPct(x[1] / prev - 1, 1) : 'first'}</td><td class="l tdim">${u ? tEsc(u.label) : ''}</td></tr>`;
    }).reverse().join('');
    const tr = (typeof FF_TRACK_RECORD !== 'undefined' ? FF_TRACK_RECORD : []).filter(r => r.ticker === c.t);
    const calls = tr.map(r => { const ret = c.price / r.price_then - 1; return `<tr><td class="l">${tDay(r.date, { month: 'short', day: 'numeric', year: 'numeric' })}</td><td class="l">${tRate(r.from)} → ${tRate(r.to)}</td><td>${tPx(r.price_then)}</td><td class="${tCls(ret)}">${tPct(ret, 1)}</td></tr>`; }).join('');
    return `<div class="tcol">
      <div class="tc-fig sm" data-chart></div>
      ${tH('Revisions', 'intrinsic model')}
      <div class="tt-wrap"><table class="tt"><thead><tr><th class="l">Date</th><th>Fair value</th><th>Change</th><th class="l">Why</th></tr></thead><tbody>${rev || '<tr><td class="l tt-none" colspan="4">No revisions on file yet.</td></tr>'}</tbody></table></div>
      ${tH('Rating changes', 'since the call')}
      <div class="tt-wrap"><table class="tt"><thead><tr><th class="l">Date</th><th class="l">Call</th><th>Price then</th><th>Since</th></tr></thead><tbody>${calls || '<tr><td class="l tt-none" colspan="4">The rating has not changed since coverage began.</td></tr>'}</tbody></table></div>
    </div>`;
  },
  mount(b, p, c) {
    const fig = b.querySelector('[data-chart]'), s = tSeries(c.t), d = dcfOf(c);
    const h = FF_DATA.fvh && FF_DATA.fvh.s && FF_DATA.fvh.s[c.t];
    const steps = h && h.p && h.p.length ? [{ pts: h.p.map(([dd, v]) => [Date.parse(dd + 'T00:00:00Z'), +v]), color: TCOL.fv, name: 'Fair value' }] : [];
    tChart(fig, { x: s ? s.x : [], series: [{ v: s ? s.v : [], color: TCOL.line, name: c.t }], steps, hl: [{ y: d.fv, color: TCOL.fv, label: 'Fair value now', dash: '2 3' }], label: `${c.n}: price against fair value over time` });
  },
};

/* NEWS — news and catalysts */
TFN.NEWS = {
  render(p, c) {
    const news = (c.news || []).slice().sort((a, b) => (a.d < b.d ? 1 : -1));
    return `<div class="tnews">
      ${tH('News', `${news.length} item${news.length === 1 ? '' : 's'}`)}
      <ul class="tnl">${news.map(n => `<li><time>${tDay(n.d, { month: 'short', day: 'numeric' })}</time>${n.u ? `<a href="${tEsc(n.u)}" target="_blank" rel="noopener">${tEsc(n.h)} ↗</a>` : `<span>${tEsc(n.h)}</span>`}</li>`).join('') || '<li class="tdim">No dated news for this company yet.</li>'}</ul>
      ${c.cat ? tH('Catalysts ahead') + `<p class="tp-txt">${tEsc(catalystItems(c.cat).join('; '))}</p>` : ''}
      ${c.street ? tH('The Street’s view') + `<p class="tp-txt">${tEsc(c.street)}</p>` : ''}
    </div>`;
  },
};

/* THES — thesis, risks and scores */
TFN.THES = {
  render(p, c) {
    const labels = ['Business quality', 'Growth outlook', 'Balance sheet', 'Moat & durability'];
    const sc = (c.scores || []).map((v, i) => `<div class="tsc"><span>${labels[i] || ''}</span><b>${[1, 2, 3, 4, 5].map(k => `<i class="${k <= v ? 'on' : ''}"></i>`).join('')}</b><em>${v}/5</em></div>`).join('');
    return `<div class="tthes">
      ${sc ? `<div class="tscs">${sc}</div>` : ''}
      <div class="tsplit">
        <div>${tH('Bull case')}<ul class="tbl up">${(c.bull || []).map(x => `<li>${tEsc(x)}</li>`).join('')}</ul></div>
        <div>${tH('Risks')}<ul class="tbl dn">${(c.risks || []).map(x => `<li>${tEsc(x)}</li>`).join('')}</ul></div>
      </div>
    </div>`;
  },
};

/* EARN — earnings */
TFN.EARN = {
  render(p, c) {
    const e = c.earn || {}, nx = e.next, ls = e.last;
    const day = iso => (typeof earnDay === 'function' ? earnDay(iso, true) : iso);
    const when = h => (typeof earnWhen === 'function' ? earnWhen(h) : '');
    const eps = v => (v == null ? '—' : (typeof earnEps === 'function' ? earnEps(v) : '$' + v));
    const rv = v => (v == null ? '—' : FMT.usdB(v));
    const surp = (a, x) => (a != null && x ? `<span class="${tCls(a / x - 1)}">${tPct((a - x) / Math.abs(x), 1)}</span>` : '');
    if (!nx && !ls) return tEmpty(`No report date on file for ${tEsc(c.t)} yet. Dates arrive with the daily update; the <a href="#" data-run="CAL">CAL</a> function lists everyone who has one.`);
    return `<div class="tearn">
      ${nx ? `<div class="tbet-big"><span>Next report${nx.q ? ` · ${typeof earnQ === 'function' ? earnQ(nx) : ''}` : ''}</span><b>${tEsc(day(nx.d))}</b><span>${tEsc(when(nx.h))}${typeof earnRel === 'function' ? ` · ${tEsc(earnRel(nx.d))}` : ''}</span></div>
        ${tKV([['EPS expected', eps(nx.eps_e)], ['Revenue expected', rv(nx.rev_e)], ['Our fair value', fvStr(dcfOf(c).fv)], ['Upside', `<span class="${tCls(dcfOf(c).upside)}">${tPct(dcfOf(c).upside, 1)}</span>`]])}` : ''}
      ${ls ? tH('Latest results', tEsc(day(ls.d))) + `<div class="tt-wrap"><table class="tt"><thead><tr><th class="l"></th><th>Expected</th><th>Actual</th><th>Surprise</th></tr></thead><tbody>
          <tr><td class="l">EPS</td><td>${eps(ls.eps_e)}</td><td><b>${eps(ls.eps_a)}</b></td><td>${surp(ls.eps_a, ls.eps_e)}</td></tr>
          <tr><td class="l">Revenue</td><td>${rv(ls.rev_e)}</td><td><b>${rv(ls.rev_a)}</b></td><td>${surp(ls.rev_a, ls.rev_e)}</td></tr></tbody></table></div>` : ''}
    </div>`;
  },
};

/* ------------------------------------------------------ market functions */

function tSectorStats() {
  const x = { hist: tHist() };
  return FF_DATA.sectors.map(s => {
    const cs = FF_DATA.companies.filter(c => c.sec === s.k);
    let cap = 0, d1 = 0, w1 = 0, m1 = 0, wm = 0;
    for (const c of cs) {
      cap += c.mcap || 0;
      const a = tChg(c, 1), b = tChg(c, 21);
      if (a != null) { d1 += a * c.mcap; w1 += c.mcap; }
      if (b != null) { m1 += b * c.mcap; wm += c.mcap; }
    }
    return { s, k: s.k, n: cs.length, cap, d1: w1 ? d1 / w1 : null, m1: wm ? m1 / wm : null,
      up: tMedian(cs.map(c => c.upside)), buy: cs.filter(c => c.rating === 'Buy' || c.rating === 'Strong Buy').length,
      sell: cs.filter(c => c.rating === 'Sell' || c.rating === 'Reduce').length };
  });
}

/* MOV — movers */
TFN.MOV = {
  render(p) {
    const o = p.opt || {}, n = o.n || '1';
    const sec = o.sec || (p.args && p.args[0] ? (FF_DATA.sectors.find(s => s.k === p.args[0].toLowerCase() || s.n.toLowerCase().startsWith(p.args[0].toLowerCase())) || {}).k : '') || '';
    const cs = FF_DATA.companies.filter(c => !sec || c.sec === sec).map(c => ({ c, v: tChg(c, +n) })).filter(r => r.v != null);
    const lab = { 1: '1 day', 5: '1 week', 21: '1 month', 250: '1 year' }[n];
    const cols = [TC.tk, TC.name, TC.px, { k: 'v', h: lab, get: r => r.v, fmt: v => `<b class="${tCls(v)}">${tPct(v, 2)}</b>` }, TC.up];
    const ups = cs.slice().sort((a, b) => b.v - a.v).slice(0, 12), dns = cs.slice().sort((a, b) => a.v - b.v).slice(0, 12);
    const sel = `<select data-optsel="sec" aria-label="Sector"><option value="">All sectors</option>${FF_DATA.sectors.map(s => `<option value="${s.k}"${s.k === sec ? ' selected' : ''}>${tEsc(tSecShort(s.k))}</option>`).join('')}</select>`;
    if (!cs.length) return tEmpty('Movers appear once price history is available.');
    return `<div class="tbar">${tSeg('n', n, [['1', '1D'], ['5', '1W'], ['21', '1M'], ['250', '1Y']], 'Period')}<span class="tbar-r">${sel}</span></div>
      <div class="tsplit">
        <div>${tH('Gainers', lab)}${tTable({ opt: {} }, cols, ups, { fixed: true, cls: 'tclick' })}</div>
        <div>${tH('Losers', lab)}${tTable({ opt: {} }, cols, dns, { fixed: true, cls: 'tclick' })}</div>
      </div>`;
  },
};

/* HEAT — heatmap */
TFN.HEAT = {
  render(p) {
    const o = p.opt || {}, m = o.c || 'd1';
    return `<div class="tcol"><div class="tbar">${tSeg('c', m, [['d1', '1 day'], ['m1', '1 month'], ['gap', 'vs fair value']], 'Colour')}<span class="tbar-r tdim">size: market cap · click a tile to load it</span></div>
      <div class="theat" data-heat></div></div>`;
  },
  mount(b, p) {
    const host = b.querySelector('[data-heat]');
    if (!host || typeof FF_MAP === 'undefined') return;
    const m = (p.opt || {}).c || 'd1';
    const W = host.clientWidth, H = Math.max(200, host.clientHeight);
    const val = c => m === 'gap' ? (c.fv > 0 ? c.upside : null) : tChg(c, m === 'd1' ? 1 : 21);
    const clamp = m === 'gap' ? 0.5 : m === 'd1' ? 0.03 : 0.15;
    const groups = FF_DATA.sectors.map(s => ({ s, cs: FF_DATA.companies.filter(c => c.sec === s.k && c.mcap > 0).sort((a, b) => b.mcap - a.mcap) })).filter(g => g.cs.length);
    const outer = FF_MAP.squarify(groups.map(g => g.cs.reduce((a, c) => a + c.mcap, 0)), 0, 0, W, H);
    let html = '';
    groups.forEach((g, gi) => {
      const r = outer[gi], head = r.h > 40 && r.w > 50 ? 14 : 0;
      html += `<div class="th-sec" style="left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px">${head ? `<span>${tEsc(tSecShort(g.s.k))}</span>` : ''}</div>`;
      const inner = FF_MAP.squarify(g.cs.map(c => c.mcap), r.x + 1, r.y + head + 1, Math.max(0, r.w - 2), Math.max(0, r.h - head - 2));
      g.cs.forEach((c, i) => {
        const q = inner[i];
        if (q.w < 2 || q.h < 2) return;
        const v = val(c), f = FF_MAP.fill(v, clamp);
        const big = q.w > 46 && q.h > 26, mid = q.w > 28 && q.h > 14;
        html += `<a class="th-t${f && f.dark ? ' dk' : ''}" href="#/terminal/${encodeURIComponent(c.t)}" data-t="${tEsc(c.t)}" style="left:${q.x.toFixed(1)}px;top:${q.y.toFixed(1)}px;width:${(q.w - 1).toFixed(1)}px;height:${(q.h - 1).toFixed(1)}px;background:${f ? f.css : 'rgba(255,255,255,.05)'}" title="${tEsc(c.t)} · ${tEsc(c.n)} · ${v == null ? 'no data' : tPct(v, 1)}">${mid ? `<b style="font-size:${Math.max(9, Math.min(16, Math.sqrt(q.w * q.h) / 5)).toFixed(0)}px">${tEsc(c.t)}</b>` : ''}${big ? `<em>${v == null ? '' : tPct(v, 1)}</em>` : ''}</a>`;
      });
    });
    host.innerHTML = html;
  },
};

/* SCR — screener */
const TSCR_EXAMPLES = [
  ['SCR up>30 rating:buy+ sort:up', 'Deepest value, rated Buy or better'],
  ['SCR fcfy>5 g>8 sort:fcfy', 'Cash yield with growth'],
  ['SCR sec:semis sort:up', 'Chips, by upside'],
  ['SCR r40>40 mcap>50 sort:r40', 'Rule of 40, large caps'],
  ['SCR bank pb<1.2 sort:up', 'Cheap banks and insurers'],
  ['SCR mo<-10 up>15 sort:mo', 'Fallen a lot, still undervalued'],
  ['SCR evfcf<15 m>20 sort:+evfcf', 'High margins, low multiples'],
  ['SCR mcap>1t sort:mcap', 'The trillion-dollar club'],
];
TFN.SCR = {
  render(p) {
    const args = p.args || [];
    const fieldList = Object.keys(FF_TERM_CORE.METRICS).map(k => `<code>${k}</code> ${tEsc(FF_TERM_CORE.METRICS[k].k)}`).join(' · ');
    if (!args.length) {
      return `<div class="tscr">
        <p class="tlead">Type <code>SCR</code> and conditions, for example <code>SCR up&gt;20 sec:semis fcfy&gt;3</code>. Conditions all have to hold; <code>sort:</code> picks the order (<code>sort:+evfcf</code> for smallest first).</p>
        ${tH('Try one')}
        <div class="tex">${TSCR_EXAMPLES.map(([q, l]) => `<button type="button" data-run="${tEsc(q)}"><code>${tEsc(q.slice(4))}</code><span>${tEsc(l)}</span></button>`).join('')}</div>
        ${tH('Fields')}<p class="tsmall tfields">${fieldList} · <code>sec:</code> ${FF_DATA.sectors.map(s => s.k).join(', ')} · <code>rating:</code> sb, buy, buy+, hold, reduce, sell · <code>bank</code> · <code>sp500</code> · <code>name:</code></p>
      </div>`;
    }
    const spec = FF_TERM_CORE.parseScreen(args, FF_DATA.sectors);
    const res = FF_TERM_CORE.screen(FF_DATA.companies, spec, { hist: tHist() });
    const extra = [];
    spec.filters.forEach(f => { if (FF_TERM_CORE.METRICS[f.k] && !extra.includes(f.k) && f.k !== 'up') extra.push(f.k); });
    if (FF_TERM_CORE.METRICS[spec.sort] && !extra.includes(spec.sort) && spec.sort !== 'up') extra.push(spec.sort);
    const cols = [{ k: '#', h: '#', fmt: (v, r, i) => `<span class="tdim">${i + 1}</span>` }, TC.tk, TC.name, TC.sec, TC.px, TC.chg]
      .concat(extra.slice(0, 5).map(tMetricCol)).concat([TC.up, TC.rate]);
    const o = p.opt || {};
    const table = tTable(p, cols, res.rows, { sort: o.sort ? null : spec.sort, fixed: !o.sort, cls: 'tclick', none: 'No company passes all of these. Loosen a condition.' });
    return `<div class="tscr">
      <div class="tbar"><span class="tqry"><code>${tEsc(args.join(' '))}</code></span><span class="tbar-r"><b>${res.total}</b>&nbsp;match${res.total === 1 ? '' : 'es'}${res.total > res.rows.length ? `, top ${res.rows.length}` : ''}<button type="button" class="tbtn" data-act="csv" title="Download these rows as a CSV file">CSV</button></span></div>
      ${spec.errors.length ? `<p class="terr">Skipped: ${spec.errors.map(tEsc).join('; ')}.</p>` : ''}
      ${table}
    </div>`;
  },
};

/* REL — relative value scatter */
TFN.REL = {
  render(p) {
    const o = p.opt || {};
    const a0 = (p.args || [])[0];
    const sec = o.sec != null ? o.sec : a0 ? ((FF_DATA.sectors.find(s => s.k === String(a0).toLowerCase() || s.n.toLowerCase().startsWith(String(a0).toLowerCase())) || {}).k || '') : '';
    const sel = `<select data-optsel="sec" aria-label="Sector"><option value="">All sectors</option>${FF_DATA.sectors.map(s => `<option value="${s.k}"${s.k === sec ? ' selected' : ''}>${tEsc(tSecShort(s.k))}</option>`).join('')}</select>`;
    return `<div class="tcol"><div class="tbar">${sel}${tSeg('y', o.y || 'up', [['up', 'Upside'], ['evs', 'EV/Sales'], ['fcfy', 'FCF yield']], 'Vertical axis')}<span class="tbar-r tdim">across: 5-yr growth · dot: market cap</span></div>
      <div class="tc-fig" data-rel data-sec="${tEsc(sec)}"></div></div>`;
  },
  mount(b, p) {
    const fig = b.querySelector('[data-rel]');
    if (!fig) return;
    const sec = fig.dataset.sec, yk = (p.opt || {}).y || 'up';
    const Mx = FF_TERM_CORE.METRICS, ctx = { hist: tHist() };
    const pts = FF_DATA.companies.filter(c => (!sec || c.sec === sec)).map(c => ({ c, x: Mx.g.get(c, ctx), y: Mx[yk].get(c, ctx) }))
      .filter(q => q.x != null && q.y != null && isFinite(q.x) && isFinite(q.y));
    if (pts.length < 3) { fig.innerHTML = tEmpty('Not enough companies with these numbers.'); return; }
    // trim the most extreme 2% so one outlier does not flatten the rest
    const q = (a, f) => { const s = a.slice().sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.max(0, Math.floor(f * (s.length - 1))))]; };
    const xs = pts.map(d => d.x), ys = pts.map(d => d.y);
    let xl = q(xs, 0.01), xh = q(xs, 0.99), yl = q(ys, 0.02), yh = q(ys, 0.98);
    const W = Math.max(240, fig.clientWidth), H = Math.max(180, fig.clientHeight), L = 40, R = 12, T = 10, B = 26;
    const px = (xh - xl) * 0.06 || 1, py = (yh - yl) * 0.06 || 1; xl -= px; xh += px; yl -= py; yh += py;
    const X = v => L + (Math.max(xl, Math.min(xh, v)) - xl) / (xh - xl) * (W - L - R);
    const Y = v => T + (yh - Math.max(yl, Math.min(yh, v))) / (yh - yl) * (H - T - B);
    const maxCap = Math.max(...pts.map(d => d.c.mcap || 0));
    const rad = c => 2.5 + Math.sqrt((c.mcap || 0) / maxCap) * (sec ? 13 : 9);
    const n = pts.length, mx = tAvg(xs), my = tAvg(ys);
    const sl = pts.reduce((a, d) => a + (d.x - mx) * (d.y - my), 0) / (pts.reduce((a, d) => a + (d.x - mx) ** 2, 0) || 1);
    const xt = tNice(xl, xh, 6), yt = tNice(yl, yh, 5);
    const fmtY = v => yk === 'evs' ? v.toFixed(0) + 'x' : (v > 0 && yk === 'up' ? '+' : '') + v.toFixed(0) + '%';
    const linked = TERM.st.panels.find(pp => pp.t && FF_TERM_CORE.FUNCS[pp.fn].sec && pp.g === p.g);
    const me = linked ? linked.t : null;
    const dots = pts.sort((a, b) => b.c.mcap - a.c.mcap).map(d => `<circle cx="${X(d.x).toFixed(1)}" cy="${Y(d.y).toFixed(1)}" r="${rad(d.c).toFixed(1)}" fill="${ratingColor(d.c.rating)}" fill-opacity="${d.c.t === me ? 1 : 0.55}" stroke="${d.c.t === me ? '#fff' : 'rgba(0,0,0,.35)'}" stroke-width="${d.c.t === me ? 2 : 0.6}" data-t="${tEsc(d.c.t)}" class="tdot"><title>${tEsc(d.c.t)} · ${tEsc(d.c.n)} · growth ${d.x.toFixed(1)}% · ${tEsc(Mx[yk].k)} ${fmtY(d.y)}</title></circle>`).join('');
    const labs = pts.filter(d => sec ? d.c.mcap >= q(pts.map(z => z.c.mcap), 0.6) || d.c.t === me : d.c.mcap >= q(pts.map(z => z.c.mcap), 0.96) || d.c.t === me)
      .map(d => `<text x="${(X(d.x) + rad(d.c) + 2).toFixed(1)}" y="${(Y(d.y) + 3).toFixed(1)}" class="tdl">${tEsc(d.c.t)}</text>`).join('');
    fig.innerHTML = `<svg class="tc-svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Growth against ${tEsc(Mx[yk].k)}, ${n} companies">
      ${xt.map(v => `<line x1="${X(v).toFixed(1)}" x2="${X(v).toFixed(1)}" y1="${T}" y2="${H - B}" class="tg v"/><text x="${X(v).toFixed(1)}" y="${H - 8}" text-anchor="middle" class="tax">${v.toFixed(0)}%</text>`).join('')}
      ${yt.map(v => `<line x1="${L}" x2="${W - R}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" class="tg${v === 0 ? ' z' : ''}"/><text x="${L - 5}" y="${(Y(v) + 3.5).toFixed(1)}" text-anchor="end" class="tax">${fmtY(v)}</text>`).join('')}
      <line x1="${X(xl)}" x2="${X(xh)}" y1="${Y(my + sl * (xl - mx)).toFixed(1)}" y2="${Y(my + sl * (xh - mx)).toFixed(1)}" stroke="${TCOL.dim}" stroke-dasharray="5 4"/>
      ${dots}${labs}</svg><div class="tc-ro"><span class="tc-d">${n} companies</span><span><i style="background:var(--green)"></i>Buy</span><span><i style="background:var(--amber)"></i>Hold</span><span><i style="background:var(--red)"></i>Sell</span><span class="tdim">dashed: trend</span></div>`;
  },
};

/* CMP — two companies */
TFN.CMP = {
  render(p) {
    const a = tCo(p.t), b = tCo(p.t2);
    if (!a || !b) return tEmpty('Type CMP and two tickers, for example CMP AAPL MSFT.');
    const ctx = { hist: tHist() };
    const rows = [
      ['Price', c => c.price, tPx, 0], ['1 day', c => tChg(c, 1), v => tPct(v, 2), 1], ['1 year', c => tChg(c, 250), v => tPct(v, 1), 1],
      ['Market cap', c => c.mcap, FMT.usdB, 0], ['Fair value', c => dcfOf(c).fv, fvStr, 0],
      ['Upside', c => dcfOf(c).upside, v => tPct(v, 1), 1], ['Peer-multiple upside', c => (c.mx ? c.mx.upside : null), v => tPct(v, 1), 1],
      ['Rating', c => dcfOf(c).rating, v => tRate(v), 0], ['EV / sales', c => c.ev_sales, v => FMT.x(v), -1], ['EV / FCF', c => (c.ev_fcf > 0 ? c.ev_fcf : null), v => (v == null ? 'n/m' : FMT.x(v)), -1],
      ['FCF yield', c => c.fcf_yield, v => FMT.pctPlain(v), 1], ['5-yr growth', c => c.cagr5, v => FMT.pctPlain(v), 1], ['Cash margin', c => c.m0, v => FMT.pctPlain(v), 1],
      ['Rule of 40', c => c.rule40, v => (v == null ? '—' : v.toFixed(0)), 1], ['Discount rate', c => c.wacc, v => FMT.pctPlain(v), 0], ['Value after yr 10', c => (c.tv_pct != null ? c.tv_pct / 100 : null), v => FMT.pctPlain(v, 0), 0],
      ['Quality scores', c => (c.scores ? tAvg(c.scores) : null), v => (v == null ? '—' : v.toFixed(1) + ' / 5'), 1],
    ];
    const body = rows.map(([k, get, f, dir]) => {
      const va = get(a), vb = get(b);
      const win = dir && va != null && vb != null && va !== vb ? ((va > vb) === (dir > 0) ? 'a' : 'b') : '';
      return `<tr><td class="${win === 'a' ? 'win' : ''}">${f(va)}</td><th>${k}</th><td class="${win === 'b' ? 'win' : ''}">${f(vb)}</td></tr>`;
    }).join('');
    return `<div class="tcmp">
      <div class="tc-fig sm" data-chart></div>
      <div class="tt-wrap"><table class="tt tvs"><thead><tr><th>${tLink(a.t, `<b style="color:${TCOL.line}">${tEsc(a.t)}</b>`)}<small>${tEsc(a.n)}</small></th><th></th><th>${tLink(b.t, `<b style="color:${TCOL.two}">${tEsc(b.t)}</b>`)}<small>${tEsc(b.n)}</small></th></tr></thead><tbody>${body}</tbody></table></div>
      <p class="tdim tsmall">Highlighted: the better of the two on that line. Price and fair value are not ranked.</p>
    </div>`;
  },
  mount(b, p) {
    const fig = b.querySelector('[data-chart]');
    const sa = tSeries(p.t), sb = tSeries(p.t2);
    if (!fig) return;
    if (!sa || !sb) { fig.innerHTML = tEmpty('Price history is missing for one of these.'); return; }
    const A = tSlice(sa, '12');
    const start = A.x[0];
    const mapB = new Map(sb.x.map((x, i) => [x, sb.v[i]]));
    let bi = sb.x.findIndex(x => x >= start); if (bi < 0) bi = 0;
    const b0 = sb.v[bi], a0 = A.v[0];
    let lastB = null;
    const vb = A.x.map(x => { if (mapB.has(x)) lastB = mapB.get(x); return lastB == null ? null : (lastB / b0 - 1) * 100; });
    tChart(fig, { x: A.x, pct: true, fmt: v => (v > 0 ? '+' : '') + v.toFixed(1) + '%', series: [{ v: A.v.map(v => (v / a0 - 1) * 100), color: TCOL.line, name: p.t }, { v: vb, color: TCOL.two, name: p.t2 }], hl: [{ y: 0, color: TCOL.dim, dash: '2 3' }], label: `${p.t} against ${p.t2} over a year` });
  },
};

/* CAL — earnings calendar */
TFN.CAL = {
  render(p) {
    const today = new Date().toISOString().slice(0, 10);
    const nx = FF_DATA.companies.filter(c => c.earn && c.earn.next && c.earn.next.d >= today).sort((a, b) => a.earn.next.d < b.earn.next.d ? -1 : a.earn.next.d > b.earn.next.d ? 1 : b.mcap - a.mcap);
    const ls = FF_DATA.companies.filter(c => c.earn && c.earn.last).sort((a, b) => (a.earn.last.d < b.earn.last.d ? 1 : -1)).slice(0, 25);
    if (!nx.length && !ls.length) return tEmpty('No report dates on file yet. They arrive with the daily update, and the <a href="#/earnings">earnings calendar page</a> shows them too.');
    let html = '', cur = '';
    nx.slice(0, 80).forEach(c => {
      const e = c.earn.next;
      if (e.d !== cur) { cur = e.d; html += `<tr class="tday"><th colspan="6" class="l">${tEsc(typeof earnDay === 'function' ? earnDay(e.d, true) : e.d)} <span class="tdim">${typeof earnRel === 'function' ? tEsc(earnRel(e.d)) : ''}</span></th></tr>`; }
      html += `<tr data-t="${tEsc(c.t)}"><td class="l">${tLink(c.t, `<b>${tEsc(c.t)}</b>`)}</td><td class="l"><span class="tn">${tEsc(c.n)}</span></td><td class="l tdim">${e.h === 'bmo' ? 'pre-open' : e.h === 'amc' ? 'after close' : ''}</td><td>${e.eps_e != null ? (typeof earnEps === 'function' ? earnEps(e.eps_e) : e.eps_e) : '—'}</td><td class="${tCls(c.upside)}">${tPct(c.upside, 0)}</td><td>${tRate(c.rating)}</td></tr>`;
    });
    const last = ls.map(c => { const e = c.earn.last, s = e.eps_a != null && e.eps_e ? (e.eps_a - e.eps_e) / Math.abs(e.eps_e) : null; return `<tr data-t="${tEsc(c.t)}"><td class="l">${tLink(c.t, `<b>${tEsc(c.t)}</b>`)}</td><td class="l tdim">${tDay(e.d)}</td><td>${e.eps_a != null ? (typeof earnEps === 'function' ? earnEps(e.eps_a) : e.eps_a) : '—'}</td><td class="${tCls(s)}">${s == null ? '—' : tPct(s, 1)}</td></tr>`; }).join('');
    return `<div class="tcal">
      ${nx.length ? `${tH('Coming up', `${nx.length} report${nx.length === 1 ? '' : 's'} · EPS expected · our upside`)}<div class="tt-wrap"><table class="tt tclick"><tbody>${html}</tbody></table></div>` : ''}
      ${last ? `${tH('Just reported', 'EPS · surprise')}<div class="tt-wrap"><table class="tt tclick"><tbody>${last}</tbody></table></div>` : ''}
    </div>`;
  },
};

/* WIRE — news across the library */
TFN.WIRE = {
  render(p) {
    const o = p.opt || {};
    const all = [];
    FF_DATA.companies.forEach(c => (c.news || []).forEach(n => { if (!o.sec || c.sec === o.sec) all.push({ c, n }); }));
    all.sort((a, b) => (a.n.d < b.n.d ? 1 : a.n.d > b.n.d ? -1 : b.c.mcap - a.c.mcap));
    const sel = `<select data-optsel="sec" aria-label="Sector"><option value="">All sectors</option>${FF_DATA.sectors.map(s => `<option value="${s.k}"${s.k === o.sec ? ' selected' : ''}>${tEsc(tSecShort(s.k))}</option>`).join('')}</select>`;
    return `<div class="twire"><div class="tbar">${sel}<span class="tbar-r tdim">${all.length} items, newest first</span></div>
      <ul class="tnl">${all.slice(0, 160).map(({ c, n }) => `<li><time>${tDay(n.d)}</time>${tLink(c.t, `<b>${tEsc(c.t)}</b>`)}${n.u ? `<a href="${tEsc(n.u)}" target="_blank" rel="noopener">${tEsc(n.h)} ↗</a>` : `<span>${tEsc(n.h)}</span>`}</li>`).join('')}</ul></div>`;
  },
};

/* WL — watchlist */
TFN.WL = {
  render(p) {
    const list = typeof FF_ACCT !== 'undefined' ? FF_ACCT.watched() : [];
    if (!list.length) return tEmpty('Your watchlist is empty. Load a company with <b>OV</b> and press ☆ Watch, or use the star on any research page.');
    const rows = list.map(x => Object.assign({ c: x.c, since: x.e && x.e.p ? x.c.price / x.e.p - 1 : null }));
    const cols = [TC.tk, TC.name, TC.px, TC.chg, { k: 'since', h: 'Since starred', get: r => r.since, fmt: v => `<span class="${tCls(v)}">${tPct(v, 1)}</span>` }, TC.fv, TC.up, TC.rate];
    return tTable(p, cols, rows, { sort: 'up', cls: 'tclick' });
  },
};

/* PORT — portfolio */
TFN.PORT = {
  render(p) {
    if (typeof pfLoad === 'function') pfLoad();
    const pos = typeof PF !== 'undefined' ? PF.positions : [];
    if (!pos.length) return tEmpty('No holdings yet. Add them on the <a href="#/portfolio">portfolio page</a>; they stay in this browser and show up here.');
    let val = 0, cost = 0, fvv = 0, day = 0;
    const rows = pos.map(x => {
      const c = tCo(x.t); if (!c) return null;
      const v = c.price * x.sh, ch = tChg(c, 1);
      val += v; cost += x.cost * x.sh; fvv += (dcfOf(c).fv > 0 ? dcfOf(c).fv : c.price) * x.sh;
      if (ch != null) day += v - v / (1 + ch);
      return { c, sh: x.sh, cost: x.cost, v, pl: x.cost > 0 ? c.price / x.cost - 1 : null };
    }).filter(Boolean);
    rows.forEach(r => { r.w = r.v / val; });
    const cols = [TC.tk, { k: 'sh', h: 'Shares', get: r => r.sh, fmt: v => FMT.num(v, 4) }, { k: 'cost', h: 'Cost', get: r => r.cost, fmt: v => tPx(v) }, TC.px, TC.chg,
      { k: 'v', h: 'Value', get: r => r.v, fmt: v => FMT.usd(v, 0) }, { k: 'w', h: 'Weight', get: r => r.w, fmt: v => FMT.pctPlain(v, 1) },
      { k: 'pl', h: 'Gain', get: r => r.pl, fmt: v => `<span class="${tCls(v)}">${tPct(v, 1)}</span>` }, TC.up, TC.rate];
    return `${tKV([['Value', `<b>${FMT.usd(val, 0)}</b>`], ['Today', `<span class="${tCls(day)}">${day >= 0 ? '+' : '−'}${FMT.usd(Math.abs(day), 0)}</span>`], ['Gain', `<span class="${tCls(val / cost - 1)}">${cost > 0 ? tPct(val / cost - 1, 1) : '—'}</span>`], ['At fair value', `${FMT.usd(fvv, 0)} <span class="${tCls(fvv / val - 1)}">${tPct(fvv / val - 1, 1)}</span>`]])}
      ${tTable(p, cols, rows, { sort: 'v', cls: 'tclick' })}`;
  },
};

/* ---------------------------------------------- the homepage teaser --- */
/* A small, real preview of the terminal for the homepage: today's numbers,
   drawn with the terminal's own parts. The whole card opens #/terminal. */
function homeTermHTML() {
  try {
    if (!TERM.ix) TERM.ix = FF_TERM_CORE.index(FF_DATA.companies);
    const cs = FF_DATA.companies;
    // Until every company's history has loaded (it only does on the pages
    // that need it), use the index and the daily moves build.py worked out.
    const full = typeof FFD === 'undefined' || FFD.ready('all');
    const comp = full ? termComposite() : (FF_DATA.ffi ? { v: FF_DATA.ffi } : null);
    const chg1 = c => full ? tChg(c, 1) : (c.mv && c.mv.c1 != null ? c.mv.c1 : null);
    const ff = comp && comp.v.length > 1 ? comp.v.slice(-120) : null;
    const ffCh = ff ? ff[ff.length - 1] / ff[ff.length - 2] - 1 : null;
    const nv = tCo('NVDA') || cs[0], d = dcfOf(nv);
    const movers = cs.map(c => ({ c, v: chg1(c) })).filter(r => r.v != null).sort((a, b) => Math.abs(b.v) - Math.abs(a.v)).slice(0, 4);
    const big = cs.slice().sort((a, b) => b.mcap - a.mcap).slice(0, 16);
    const tiles = big.map(c => { const v = chg1(c), f = typeof FF_MAP !== 'undefined' ? FF_MAP.fill(v, 0.03) : null; return `<i style="background:${f ? f.css : 'rgba(255,255,255,.06)'};flex-grow:${Math.max(1, Math.round(Math.sqrt(c.mcap)))}" title="${tEsc(c.t)}">${tEsc(c.t)}</i>`; }).join('');
    return `
  <section class="home-band">
    <div class="wrap">
      <a class="htm" href="#/terminal" aria-label="Open the FreeFlow Terminal">
        <div class="htm-copy">
          <div class="eyebrow">New · FreeFlow Terminal</div>
          <h2>The whole library on one screen</h2>
          <p class="sub">A trading-floor screen for the whole library: up to six linked panels, each with its own command line. Charts against fair value, the full model, peers, a screener and a heatmap, plus world indices, currencies, the Treasury curve, commodities and the Fed calendar. Type a ticker, a function or a menu number, press Enter.</p>
          <div class="htm-cmds">${['NVDA DCF', 'SCR up>20 sec:semis', 'SPX', 'CURVE', 'HEAT'].map(q => `<code>${tEsc(q)}</code>`).join('')}</div>
          <span class="htm-go">Open the terminal <span aria-hidden="true">→</span></span>
        </div>
        <div class="htm-screen" aria-hidden="true">
          <div class="htm-bar"><b>FF</b><span class="htm-in">&gt; NVDA DCF<i></i></span><em>${FF_DATA.companies.length} cos</em></div>
          <div class="htm-grid">
            <div><h6>MKT <span>FreeFlow ${FF_DATA.companies.length}</span></h6>${ff ? tSpark(ff, '#b9a3f5') : ''}<p><b>${ff ? ff[ff.length - 1].toFixed(2) : '—'}</b> <span class="${tCls(ffCh)}">${tPct(ffCh, 2)}</span></p></div>
            <div><h6>OV <span>${tEsc(nv.t)}</span></h6><p class="htm-px">${tPx(nv.price)}</p><p>Fair value <b class="gold">${fvStr(d.fv)}</b></p><p><span class="${tCls(d.upside)}">${tPct(d.upside, 1)}</span> ${tRate(d.rating)}</p></div>
            <div><h6>MOV <span>1 day</span></h6>${movers.map(r => `<p class="htm-row"><b>${tEsc(r.c.t)}</b><span class="${tCls(r.v)}">${tPct(r.v, 1)}</span></p>`).join('')}</div>
            <div><h6>HEAT <span>largest</span></h6><div class="htm-heat">${tiles}</div></div>
          </div>
        </div>
      </a>
    </div>
  </section>`;
  } catch (e) { return ''; }
}

/* ====================================================== market screens === */
/* Indices, currencies, rates and commodities: one close a day, from the
   same price history as the charts (fetch_history.py, WORLD). */

TCOL.mx = '#e879f9';
const TMKC = { h: null, m: new Map() };
function tMk(k) {
  const m = FF_TERM_CORE.marketOf(k);
  if (!m) return null;
  if (TMKC.h !== tHist()) { TMKC.h = tHist(); TMKC.m.clear(); }
  if (TMKC.m.has(m.k)) return TMKC.m.get(m.k);
  const s = typeof pcSeries === 'function' && typeof hasHistory === 'function' && hasHistory(m.k) ? pcSeries(m.k) : null;
  let out = null;
  if (s && s.closes.length >= 2) {
    const x = s.dates.map(d => +d);
    let v = s.closes.slice();
    // Yahoo has quoted Treasury yields both as 4.31 and as 43.1
    if (m.g === 'rate' && v[v.length - 1] > 20) v = v.map(y => y / 10);
    const n = v.length, last = v[n - 1];
    const back = days => { const t = x[n - 1] - days * 864e5; let i = -1; for (let j = n - 1; j >= 0; j--) if (x[j] <= t) { i = j; break; } return i < 0 ? null : v[i]; };
    const y0 = Date.UTC(new Date(x[n - 1]).getUTCFullYear(), 0, 1);
    let yi = -1; for (let j = n - 1; j >= 0; j--) if (x[j] < y0) { yi = j; break; }
    const pd = tPriceDate(), ref = pd ? Date.parse(pd + 'T00:00:00Z') : null;
    out = { m, x, v, last, prev: v[n - 2], chg: last / v[n - 2] - 1, diff: last - v[n - 2],
      m1: back(30), y1: x[n - 1] - x[0] > 350 * 864e5 ? v[0] : null, ytd: yi >= 0 ? v[yi] : null,
      when: x[n - 1], stale: ref != null && (ref - x[n - 1]) / 864e5 > 6 };
  }
  TMKC.m.set(m.k, out);
  return out;
}
function tMkFmt(m, v) {
  if (v == null || isNaN(v)) return '—';
  if (m.g === 'rate') return v.toFixed(3) + '%';
  if (m.u === 'usd') return tPx(v);
  const d = m.d != null ? m.d : m.g === 'fx' ? 4 : 2;
  return v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
}
// a change: basis points for yields, percent for everything else
function tMkMove(m, from, to) {
  if (from == null || to == null) return null;
  return m.g === 'rate' ? to - from : to / from - 1;
}
function tMkMoveFmt(m, d, dp) {
  if (d == null || isNaN(d)) return '—';
  if (m.g === 'rate') { const bp = d * 100; return (bp > 0 ? '+' : bp < 0 ? '−' : '') + Math.abs(bp).toFixed(Math.abs(bp) < 10 ? 1 : 0) + 'bp'; }
  return tPct(d, dp == null ? 2 : dp);
}
function tMkChg(m, s) { return tMkMoveFmt(m, m.g === 'rate' ? s.diff : s.chg); }
function tMkCls(m, d) { const c = tCls(m.g === 'rate' ? d / 100 * 10 : d); return m.inv ? (c === 'up' ? 'dn' : c === 'dn' ? 'up' : c) : c; }
function tMkSpark(s, n) {
  const v = s.v.slice(-(n || 63));
  return tSpark(v, v[v.length - 1] >= v[0] ? TCOL.bull : TCOL.bear);
}
function tMkRows(list, o) {
  o = o || {};
  return list.map(m => {
    const s = tMk(m.k);
    if (!s) return `<tr class="na"><td class="l"><b class="mkc">${tEsc(m.c)}</b></td><td class="l"><span class="tn">${tEsc(m.n)}</span></td><td colspan="${o.unit ? 7 : 6}" class="l tdim">no data yet</td></tr>`;
    const mv = (from) => { const d = tMkMove(m, from, s.last); return `<span class="${tMkCls(m, m.g === 'rate' && d != null ? d : d)}">${tMkMoveFmt(m, d, 1)}</span>`; };
    return `<tr data-mk="${tEsc(m.k)}" class="${s.stale ? 'stale' : ''}" title="${tEsc(m.n)}: open its chart${s.stale ? ' · last close ' + tDateLab(s.when, true) : ''}">
      <td class="l"><b class="mkc">${tEsc(m.c)}</b></td><td class="l"><span class="tn">${tEsc(m.pair || m.n)}</span></td>
      ${o.unit ? `<td class="l tdim">${tEsc(m.unit || '')}</td>` : ''}
      <td class="hi">${tMkFmt(m, s.last)}</td>
      <td class="${tMkCls(m, m.g === 'rate' ? s.diff : s.chg)}">${tMkChg(m, s)}</td>
      <td>${mv(s.m1)}</td><td>${mv(s.ytd)}</td><td>${mv(s.y1)}</td>
      <td class="sp">${tMkSpark(s)}</td></tr>`;
  }).join('');
}
function tMkTable(groups, o) {
  o = o || {};
  const head = `<tr><th class="l">Code</th><th class="l">Name</th>${o.unit ? '<th class="l">Unit</th>' : ''}<th>Last</th><th>1 day</th><th>1 month</th><th>YTD</th><th>1 year</th><th>3 months</th></tr>`;
  const body = groups.map(([g, list]) => `<tr class="tgrp"><th colspan="${o.unit ? 9 : 8}" class="l">${tEsc(g)}</th></tr>${tMkRows(list, o)}`).join('');
  return `<div class="tt-wrap"><table class="tt tmk tclick"><thead>${head}</thead><tbody>${body}</tbody></table></div>`;
}
function tMkGroups(g) {
  const out = [];
  FF_TERM_CORE.TMKT.filter(m => m.g === g).forEach(m => {
    let grp = out.find(x => x[0] === m.r);
    if (!grp) { grp = [m.r, []]; out.push(grp); }
    grp[1].push(m);
  });
  return out;
}
function tMkAsOf(g) {
  const ws = FF_TERM_CORE.TMKT.filter(m => m.g === g).map(m => tMk(m.k)).filter(Boolean).map(s => s.when);
  if (!ws.length) return '';
  return `closes to ${tDateLab(Math.max(...ws), true)} · click a row to chart it`;
}
function tMkNone() { return tEmpty('Market prices arrive with the daily update. Once fetch_history.py has run, this screen fills in.'); }
function tMkAny(g) { return FF_TERM_CORE.TMKT.some(m => m.g === g && tMk(m.k)); }

TFN.WORLD = {
  render() {
    if (!tMkAny('eq')) return tMkNone();
    return `<div class="tbar"><span class="tdim">${tMkAsOf('eq')}</span></div>${tMkTable(tMkGroups('eq'))}
      <p class="tdim tsmall">Each market's own last close, in its own currency; markets in Asia close before New York opens.</p>`;
  },
};
TFN.FX = {
  render() {
    if (!tMkAny('fx')) return tMkNone();
    return `<div class="tbar"><span class="tdim">${tMkAsOf('fx')}</span></div>${tMkTable(tMkGroups('fx'))}
      <p class="tdim tsmall">Pairs read as the price of the first currency in the second: EUR/USD 1.10 means a euro costs $1.10. A rising USD/JPY is a stronger dollar.</p>`;
  },
};
TFN.COMM = {
  render() {
    if (!tMkAny('comm')) return tMkNone();
    return `<div class="tbar"><span class="tdim">${tMkAsOf('comm')}</span></div>${tMkTable(tMkGroups('comm'), { unit: true })}
      <p class="tdim tsmall">Front-month futures. When a contract rolls to the next month the price can jump without the market moving.</p>`;
  },
};

/* CURVE — the US Treasury curve */
TFN.CURVE = {
  render(p) {
    if (!tMkAny('rate')) return tMkNone();
    const rates = FF_TERM_CORE.TMKT.filter(m => m.g === 'rate');
    const rows = rates.map(m => {
      const s = tMk(m.k);
      if (!s) return '';
      const bp = d => tMkMoveFmt(m, d);
      return `<tr data-mk="${tEsc(m.k)}"><td class="l"><b class="mkc">${tEsc(m.c)}</b></td><td class="l"><span class="tn">${tEsc(m.n)}</span></td><td class="hi">${tMkFmt(m, s.last)}</td>
        <td class="${tMkCls(m, s.diff)}">${bp(s.diff)}</td><td class="${tMkCls(m, s.m1 != null ? s.last - s.m1 : null)}">${bp(s.m1 != null ? s.last - s.m1 : null)}</td>
        <td class="${tMkCls(m, s.ytd != null ? s.last - s.ytd : null)}">${bp(s.ytd != null ? s.last - s.ytd : null)}</td><td class="${tMkCls(m, s.y1 != null ? s.last - s.y1 : null)}">${bp(s.y1 != null ? s.last - s.y1 : null)}</td></tr>`;
    }).join('');
    const y = k => { const s = tMk(k); return s ? s.last : null; };
    const spread = (a, b, lab) => { const va = y(a), vb = y(b); if (va == null || vb == null) return null; const bp = (va - vb) * 100; return [lab, `<span class="${bp < 0 ? 'dn' : ''}">${bp > 0 ? '+' : bp < 0 ? '−' : ''}${Math.abs(bp).toFixed(0)}bp</span>${bp < 0 ? ' <span class="tdim">inverted</span>' : ''}`]; };
    const m = FF_DATA.meta || {};
    return `<div class="tcol tcurve">
      <div class="tbar"><span class="tleg"><span><i style="background:${TCOL.fv}"></i>Today</span><span><i style="background:${TCOL.ma200}"></i>1 month ago</span><span><i style="background:${TCOL.dim}"></i>1 year ago</span></span><span class="tbar-r tdim">yield by maturity, %</span></div>
      <div class="tc-fig sm" data-curve></div>
      <div class="tt-wrap"><table class="tt tclick"><thead><tr><th class="l">Code</th><th class="l">Maturity</th><th>Yield</th><th>1 day</th><th>1 month</th><th>YTD</th><th>1 year</th></tr></thead><tbody>${rows}</tbody></table></div>
      ${tKV([spread('^TNX', '^IRX', '10Y − 3M'), spread('^TYX', '^FVX', '30Y − 5Y'), spread('^TNX', '^FVX', '10Y − 5Y'),
        m.rf ? ['Risk-free in the models', `${(m.rf * 100).toFixed(2)}%`, 'The 10-year yield every discount rate in the library starts from'] : null])}
      <p class="tdim tsmall">When short yields sit above long ones the curve is “inverted”, which has often come before a recession. Every DCF in the library moves with the 10-year.</p>
    </div>`;
  },
  mount(b) {
    const fig = b.querySelector('[data-curve]');
    if (!fig) return;
    const rates = FF_TERM_CORE.TMKT.filter(m => m.g === 'rate').map(m => ({ m, s: tMk(m.k) })).filter(r => r.s);
    if (rates.length < 2) { fig.innerHTML = tEmpty('Not enough maturities yet.'); return; }
    const W = Math.max(240, fig.clientWidth), H = Math.max(140, fig.clientHeight), L = 62, R = 24, T = 16, B = 24;
    const lines = [
      { k: 'now', color: TCOL.fv, v: rates.map(r => r.s.last), w: 2.2 },
      { k: 'm1', color: TCOL.ma200, v: rates.map(r => r.s.m1), w: 1.4 },
      { k: 'y1', color: TCOL.dim, v: rates.map(r => r.s.y1), w: 1.4, dash: '4 3' },
    ].filter(l => l.v.every(v => v != null));
    const all = lines.flatMap(l => l.v);
    let lo = Math.min(...all), hi = Math.max(...all); const pad = (hi - lo) * 0.15 || 0.2; lo -= pad; hi += pad;
    // maturities on a square-root scale, so 3 months and 5 years do not crowd
    const tx = t => Math.sqrt(t), x0 = tx(rates[0].m.ten), x1 = tx(rates[rates.length - 1].m.ten);
    const X = t => L + (tx(t) - x0) / (x1 - x0) * (W - L - R), Y = v => T + (hi - v) / (hi - lo) * (H - T - B);
    const yt = tNice(lo, hi, 4);
    let svg = yt.map(v => `<line x1="${L}" x2="${W - R}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" class="tg"/><text x="${L - 6}" y="${(Y(v) + 3.5).toFixed(1)}" text-anchor="end" class="tax">${v.toFixed(2)}</text>`).join('');
    svg += rates.map(r => `<line x1="${X(r.m.ten).toFixed(1)}" x2="${X(r.m.ten).toFixed(1)}" y1="${T}" y2="${H - B}" class="tg v"/><text x="${X(r.m.ten).toFixed(1)}" y="${H - 7}" text-anchor="middle" class="tax">${r.m.ten < 1 ? '3M' : r.m.ten + 'Y'}</text>`).join('');
    lines.slice().reverse().forEach(l => {
      svg += `<path d="${l.v.map((v, i) => `${i ? 'L' : 'M'}${X(rates[i].m.ten).toFixed(1)},${Y(v).toFixed(1)}`).join('')}" fill="none" stroke="${l.color}" stroke-width="${l.w}"${l.dash ? ` stroke-dasharray="${l.dash}"` : ''}/>`;
      if (l.k === 'now') svg += l.v.map((v, i) => `<circle cx="${X(rates[i].m.ten).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="3.5" fill="${l.color}"/><text x="${(X(rates[i].m.ten) + (i === 0 ? 6 : i === rates.length - 1 ? -6 : 0)).toFixed(1)}" y="${(Y(v) - 8).toFixed(1)}" text-anchor="${i === 0 ? 'start' : i === rates.length - 1 ? 'end' : 'middle'}" class="tdl" style="fill:${l.color}">${v.toFixed(2)}</text>`).join('');
    });
    fig.innerHTML = `<svg class="tc-svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="US Treasury yield curve">${svg}</svg>`;
  },
};

/* MCH — chart of any market */
TFN.MCH = {
  render(p) {
    const m = FF_TERM_CORE.marketOf(p.k), s = m && tMk(m.k);
    if (!m) return tEmpty('Type a market: SPX, NASDAQ, DAX, EURUSD, UST10Y, GOLD, WTI, BTC. WORLD, FX and COMM list them all.');
    if (!s) return tMkNone();
    const o = p.opt || {}, r = o.r || '6';
    const sl = tSlice({ x: s.x, v: s.v }, r), a = sl.v;
    const hi = Math.max(...s.v.slice(-252)), lo = Math.min(...s.v.slice(-252));
    const mv = from => { const d = tMkMove(m, from, s.last); return `<span class="${tMkCls(m, d)}">${tMkMoveFmt(m, d, 1)}</span>`; };
    return `<div class="tcol">
      <div class="tmh"><b>${tMkFmt(m, s.last)}</b><span class="${tMkCls(m, m.g === 'rate' ? s.diff : s.chg)}">${tMkChg(m, s)}</span><em>${tEsc(m.r)}${m.unit ? ' · ' + tEsc(m.unit) : ''} · close ${tDateLab(s.when, true)}</em></div>
      <div class="tbar">${tSeg('r', r, TRANGES, 'Range')}${tStudyBar(o)}</div>
      <div class="tc-fig" data-chart></div>
      <div class="tc-fig rsi" data-rsi hidden></div>
      ${tKV([['Range', mv(a[0])], ['1 month', mv(s.m1)], ['Year to date', mv(s.ytd)], ['1 year', mv(s.y1)], ['52-wk high', tMkFmt(m, hi)], ['52-wk low', tMkFmt(m, lo)]])}
    </div>`;
  },
  mount(b, p) {
    const m = FF_TERM_CORE.marketOf(p.k), s = m && tMk(m.k), fig = b.querySelector('[data-chart]');
    if (!fig || !s) return;
    tStudyChart(fig, b.querySelector('[data-rsi]'), { x: s.x, v: s.v }, p.opt || {}, { name: m.c, fmt: v => tMkFmt(m, v), cfg: { label: m.n } });
  },
};

/* MACRO — economic calendar: scheduled dates from the Federal Reserve and
   the Bureau of Labor Statistics (bls.gov/schedule), plus NYSE holidays and
   the library's own earnings dates. Update the list once a year. */
const TECO = [
  ['2026-12-04', '08:30', 'Jobs report', 'Nov', 'BLS'], ['2026-12-09', '14:00', 'Fed rate decision', '', 'FOMC'], ['2026-12-10', '08:30', 'CPI inflation', 'Nov', 'BLS'],
  ['2027-01-08', '08:30', 'Jobs report', 'Dec', 'BLS'], ['2027-01-13', '08:30', 'CPI inflation', 'Dec', 'BLS'], ['2027-01-27', '14:00', 'Fed rate decision', '', 'FOMC'],
  ['2027-02-05', '08:30', 'Jobs report', 'Jan', 'BLS'], ['2027-02-11', '08:30', 'CPI inflation', 'Jan', 'BLS'],
  ['2027-03-05', '08:30', 'Jobs report', 'Feb', 'BLS'], ['2027-03-10', '08:30', 'CPI inflation', 'Feb', 'BLS'], ['2027-03-17', '14:00', 'Fed rate decision', '', 'FOMC'],
  ['2027-04-02', '08:30', 'Jobs report', 'Mar', 'BLS'], ['2027-04-13', '08:30', 'CPI inflation', 'Mar', 'BLS'], ['2027-04-28', '14:00', 'Fed rate decision', '', 'FOMC'],
  ['2027-05-07', '08:30', 'Jobs report', 'Apr', 'BLS'], ['2027-05-12', '08:30', 'CPI inflation', 'Apr', 'BLS'],
  ['2027-06-04', '08:30', 'Jobs report', 'May', 'BLS'], ['2027-06-09', '14:00', 'Fed rate decision', '', 'FOMC'], ['2027-06-10', '08:30', 'CPI inflation', 'May', 'BLS'],
  ['2027-07-02', '08:30', 'Jobs report', 'Jun', 'BLS'], ['2027-07-14', '08:30', 'CPI inflation', 'Jun', 'BLS'], ['2027-07-28', '14:00', 'Fed rate decision', '', 'FOMC'],
  ['2027-08-06', '08:30', 'Jobs report', 'Jul', 'BLS'], ['2027-08-11', '08:30', 'CPI inflation', 'Jul', 'BLS'],
  ['2027-09-03', '08:30', 'Jobs report', 'Aug', 'BLS'], ['2027-09-14', '08:30', 'CPI inflation', 'Aug', 'BLS'], ['2027-09-15', '14:00', 'Fed rate decision', '', 'FOMC'],
  ['2027-10-08', '08:30', 'Jobs report', 'Sep', 'BLS'], ['2027-10-14', '08:30', 'CPI inflation', 'Sep', 'BLS'], ['2027-10-27', '', 'Fed strategy meeting (no rate decision)', '', 'FOMC'],
  ['2027-11-05', '08:30', 'Jobs report', 'Oct', 'BLS'], ['2027-11-10', '08:30', 'CPI inflation', 'Oct', 'BLS'], ['2027-11-17', '14:00', 'Fed rate decision', '', 'FOMC'],
  ['2027-12-03', '08:30', 'Jobs report', 'Nov', 'BLS'], ['2027-12-10', '08:30', 'CPI inflation', 'Nov', 'BLS'],
];
const THOLNAMES = { '2026-12-25': 'Christmas', '2027-01-01': "New Year's Day", '2027-01-18': 'Martin Luther King Jr. Day', '2027-02-15': "Washington's Birthday",
  '2027-03-26': 'Good Friday', '2027-05-31': 'Memorial Day', '2027-06-18': 'Juneteenth (observed)', '2027-07-05': 'Independence Day (observed)',
  '2027-09-06': 'Labor Day', '2027-11-25': 'Thanksgiving', '2027-12-24': 'Christmas (observed)' };
function tEcoEvents() {
  const C = FF_TERM_CORE, ev = TECO.map(([d, t, e, per, src]) => ({ d, t, e, per, src, k: src === 'FOMC' ? 'fed' : 'data' }));
  C.HOLIDAYS.forEach(d => ev.push({ d, t: '', e: `NYSE closed: ${THOLNAMES[d] || 'holiday'}`, per: '', src: 'NYSE', k: 'hol' }));
  C.EARLY.forEach(d => ev.push({ d, t: '13:00', e: 'NYSE closes early', per: '', src: 'NYSE', k: 'hol' }));
  FF_DATA.companies.slice().sort((a, b) => b.mcap - a.mcap).slice(0, 60).forEach(c => {
    const e = c.earn && c.earn.next;
    if (e) ev.push({ d: e.d, t: e.h === 'bmo' ? 'pre-open' : e.h === 'amc' ? 'after close' : '', e: `${c.n} earnings`, per: typeof earnQ === 'function' ? earnQ(e) : '', src: c.t, k: 'earn', tk: c.t });
  });
  return ev.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : (a.t || '99') < (b.t || '99') ? -1 : 1));
}
TFN.MACRO = {
  render(p) {
    const o = p.opt || {}, span = o.span || '90';
    const today = new Date(), iso = d => d.toISOString().slice(0, 10);
    const from = iso(new Date(today.getTime() - 3 * 864e5)), to = iso(new Date(today.getTime() + (+span) * 864e5)), now = iso(today);
    const evs = tEcoEvents().filter(e => e.d >= from && e.d <= to && (o.k ? e.k === o.k : true));
    let cur = '', rows = '';
    evs.forEach(e => {
      if (e.d !== cur) { cur = e.d; rows += `<tr class="tday${e.d < now ? ' past' : ''}"><th colspan="4" class="l">${tEsc(tDay(e.d, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }))}${e.d === now ? ' <span class="tchip">today</span>' : ''}</th></tr>`; }
      rows += `<tr class="k-${e.k}${e.d < now ? ' past' : ''}"${e.tk ? ` data-t="${tEsc(e.tk)}"` : ''}><td class="l">${tEsc(e.t || '—')}</td><td class="l"><b>${tEsc(e.e)}</b></td><td class="l tdim">${tEsc(e.per)}</td><td class="l tdim">${tEsc(e.src)}</td></tr>`;
    });
    return `<div class="tmacro">
      <div class="tbar">${tSeg('span', span, [['30', '1M'], ['90', '3M'], ['365', '1Y']], 'Horizon')}${tSeg('k', o.k || '', [['', 'All'], ['fed', 'Fed'], ['data', 'Data'], ['earn', 'Earnings'], ['hol', 'Holidays']], 'Show')}<span class="tbar-r tdim">times are New York</span></div>
      <div class="tt-wrap"><table class="tt teco tclick"><thead><tr><th class="l">Time</th><th class="l">Event</th><th class="l">Period</th><th class="l">Source</th></tr></thead><tbody>${rows || '<tr><td class="l tt-none" colspan="4">Nothing scheduled in this window.</td></tr>'}</tbody></table></div>
      <p class="tdim tsmall">Scheduled dates from the Federal Reserve and the Bureau of Labor Statistics release calendars; earnings dates for the 60 largest companies in the library. Dates can move: check the source before trading on one.</p>
    </div>`;
  },
};

/* MKT — the market monitor: everything on one screen */
function tMon(title, body, cls) { return `<section class="tmon-b${cls ? ' ' + cls : ''}"><h4>${title}</h4>${body}</section>`; }
function tMonRows(keys) {
  return `<table class="tt tmini tclick"><tbody>${keys.map(k => FF_TERM_CORE.marketOf(k)).filter(Boolean).map(m => {
    const s = tMk(m.k);
    if (!s) return '';
    return `<tr data-mk="${tEsc(m.k)}" title="${tEsc(m.n)}"><td class="l"><b class="mkc">${tEsc(m.c)}</b></td><td class="hi">${tMkFmt(m, s.last)}</td><td class="${tMkCls(m, m.g === 'rate' ? s.diff : s.chg)}">${tMkChg(m, s)}</td></tr>`;
  }).join('')}</tbody></table>`;
}
TFN.MKT = {
  render(p) {
    const o = p.opt || {}, r = o.r || '12';
    const cs = FF_DATA.companies, m = FF_DATA.meta || {};
    let up = 0, dn = 0, below = 0;
    for (const c of cs) { const ch = tChg(c); if (ch > 0.0005) up++; else if (ch < -0.0005) dn++; if (c.upside > 0) below++; }
    const secs = tSectorStats();
    const secRows = secs.map(x => `<tr data-run="SCR sec:${x.k} sort:mcap"><td class="l">${tEsc(tSecShort(x.k))}</td><td class="${tCls(x.d1)}">${tPct(x.d1, 2)}</td><td class="${tCls(x.m1)}">${tPct(x.m1, 1)}</td><td class="${tCls(x.up)}">${tPct(x.up, 0)}</td></tr>`).join('');
    const movers = cs.map(c => ({ c, v: tChg(c, 1) })).filter(x => x.v != null);
    const mvRow = x => `<tr data-t="${tEsc(x.c.t)}"><td class="l"><b class="tkc">${tEsc(x.c.t)}</b></td><td>${tPx(x.c.price)}</td><td class="${tCls(x.v)}">${tPct(x.v, 2)}</td></tr>`;
    const gain = movers.slice().sort((a, b) => b.v - a.v).slice(0, 6), lose = movers.slice().sort((a, b) => a.v - b.v).slice(0, 6);
    const withFv = cs.filter(c => c.fv > 0);
    const ext = l => l.map(c => `<tr data-t="${tEsc(c.t)}"><td class="l"><b class="tkc">${tEsc(c.t)}</b></td><td class="l"><span class="tn">${tEsc(c.n)}</span></td><td class="${tCls(c.upside)}">${tPct(c.upside, 0)}</td></tr>`).join('');
    const anyMk = FF_TERM_CORE.TMKT.some(x => tMk(x.k));
    return `<div class="tmon">
      ${anyMk ? tMon('Equities <span>1 day</span>', tMonRows(['^GSPC', '^IXIC', '^DJI', '^RUT', '^STOXX50E', '^FTSE', '^GDAXI', '^N225', '^HSI', '^VIX'])) : ''}
      ${anyMk ? tMon('Rates · FX <span>1 day</span>', tMonRows(['^IRX', '^FVX', '^TNX', '^TYX', 'DX-Y.NYB', 'EURUSD=X', 'JPY=X', 'GBPUSD=X', 'BTC-USD'])) : ''}
      ${anyMk ? tMon('Commodities <span>1 day</span>', tMonRows(['CL=F', 'BZ=F', 'NG=F', 'GC=F', 'SI=F', 'HG=F', 'ZW=F', 'KC=F'])) : ''}
      ${tMon(`FreeFlow index <span>all ${cs.length} companies, cap-weighted</span>`, `<div class="tbar">${tSeg('r', r, TRANGES, 'Range')}</div><div class="tc-fig xs" data-chart></div>
        ${tKV([['Library value', FMT.usdB((m.total_mcap || 0) * 1000)], ['Median upside', `<span class="${tCls(m.median_upside)}">${tPct(m.median_upside, 1)}</span>`],
          ['Below fair value', `${below}/${cs.length}`], up + dn ? ['Breadth', `<span class="up">${up}▲</span> <span class="dn">${dn}▼</span>`] : null,
          ['Buy or better', `<span class="up">${m.n_buy != null ? m.n_buy : '—'}</span>`], ['Sell or Reduce', `<span class="dn">${m.n_sell != null ? m.n_sell : '—'}</span>`]])}`, 'wide')}
      ${tMon('Sectors <span>cap-weighted · median upside</span>', `<table class="tt tmini tclick"><thead><tr><th class="l">Sector</th><th>1D</th><th>1M</th><th>Upside</th></tr></thead><tbody>${secRows}</tbody></table>`)}
      ${movers.length ? tMon('Gainers <span>1 day</span>', `<table class="tt tmini tclick"><tbody>${gain.map(mvRow).join('')}</tbody></table>`) : ''}
      ${movers.length ? tMon('Losers <span>1 day</span>', `<table class="tt tmini tclick"><tbody>${lose.map(mvRow).join('')}</tbody></table>`) : ''}
      ${tMon('Most upside <span>to fair value</span>', `<table class="tt tmini tclick"><tbody>${ext(withFv.slice().sort((a, b) => b.upside - a.upside).slice(0, 6))}</tbody></table>`)}
      ${tMon('Most downside', `<table class="tt tmini tclick"><tbody>${ext(withFv.slice().sort((a, b) => a.upside - b.upside).slice(0, 6))}</tbody></table>`)}
    </div>`;
  },
  mount(b, p) {
    const fig = b.querySelector('[data-chart]'), comp = termComposite();
    if (!fig) return;
    if (!comp) { fig.innerHTML = tEmpty('The index fills in once price history is available.'); return; }
    const sl = tSlice({ x: comp.t, v: comp.v }, (p.opt || {}).r || '12');
    const base = sl.v[0];
    tChart(fig, { x: sl.x, series: [{ v: sl.v.map(v => v / base * 100), color: TCOL.line, name: 'FreeFlow index', area: true }], fmt: v => v.toFixed(2), label: 'FreeFlow index' });
  },
};

/* HELP */
TFN.HELP = {
  render() {
    const C = FF_TERM_CORE, F = C.FUNCS;
    const list = keys => keys.map((k, n) => `<tr><td class="l"><a href="#" data-run="${F[k].sec ? 'NVDA ' : ''}${k}"><b>${k}</b></a></td><td class="l tdim">${n + 1}</td><td class="l">${tEsc(F[k].name)}</td><td class="l tdim">${tEsc(F[k].help)}</td></tr>`).join('');
    const codes = g => C.TMKT.filter(m => m.g === g).map(m => `<a href="#" data-run="${m.c}"><code>${m.c}</code></a>`).join(' ');
    return `<div class="thelp">
      <p class="tlead">Every panel has its own command line: click a panel's bar or press <kbd>Tab</kbd> to move between them, then type. A ticker or company name loads it (<code>AAPL</code>, <code>coca cola</code>), a function changes the view (<code>DCF</code>), both do both (<code>MSFT CH</code>), and a number runs that line of the panel's menu (<code>3</code>). Markets have codes too: <code>SPX</code>, <code>EURUSD</code>, <code>UST10Y</code>, <code>GOLD</code>.</p>
      <div class="tsplit">
        <div>${tH('Company functions', 'menu number')}<div class="tt-wrap"><table class="tt"><tbody>${list(C.MENU.sec)}</tbody></table></div></div>
        <div>${tH('Market functions', 'menu number')}<div class="tt-wrap"><table class="tt"><tbody>${list(C.MENU.mkt)}</tbody></table></div>
          <p class="tsmall">Also <a href="#" data-run="CMP AAPL MSFT"><b>CMP</b></a> two companies side by side and <a href="#" data-run="HELP"><b>HELP</b></a>.</p></div>
      </div>
      ${tH('Market codes')}
      ${tList([['Equities', codes('eq')], ['Currencies and crypto', codes('fx')], ['Treasuries', codes('rate')], ['Commodities', codes('comm')]])}
      ${tH('Workspace')}
      ${tList([
        ['<code>LAYOUT 1–6</code>', 'one, two, three, four or six panels; drag the lines between them to resize'],
        ['<code>P1</code> … <code>P6</code>', 'make that panel the active one'],
        ['<code>LINK A</code> / <code>OFF</code>', 'panels sharing a letter follow the same company'],
        ['<code>BACK</code>', 'the panel’s previous screen'],
        ['<code>MAX</code>', 'fill the screen with the active panel'],
        ['<code>RESET</code>', 'back to the starting workspace'],
        ['<code>EXIT</code>', 'back to the site'],
      ])}
      ${tH('Keys')}
      ${tList([
        ['Just type', 'goes to the active panel’s command line'],
        ['<kbd>Enter</kbd>', 'run it'],
        ['<kbd>Tab</kbd>', 'accept a suggestion; on an empty line, next panel (<kbd>Shift</kbd>+<kbd>Tab</kbd> the one before)'],
        ['<kbd>↑</kbd> <kbd>↓</kbd>', 'previous commands'],
        ['<kbd>Alt</kbd>+<kbd>←</kbd>', 'back'],
        ['<kbd>Alt</kbd>+<kbd>1–6</kbd>', 'jump to a panel'],
        ['<kbd>Esc</kbd>', 'clear the line, close suggestions, restore a full-screen panel'],
        ['Double-click a bar', 'fill the screen with that panel'],
      ])}
      <p class="tdim tsmall">Prices are the last close and refresh with the daily update; this is research, not a trading screen. The workspace is saved in this browser.</p>
    </div>`;
  },
};
