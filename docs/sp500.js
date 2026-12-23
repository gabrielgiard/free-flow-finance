/* FreeFlow Finance — "What is the S&P 500 worth?" (#/sp500)

   Every company in the index has its own fair value on this site. This page
   adds them up. Each company counts with its whole market value, the sum is
   put on the index's own scale (today's level = today's total market value),
   and the gap is split by sector and by company.

   The dials rerun every company's own model in the browser through FF_LAB
   (stress.js), so "your" index value is still 500 separate valuations.
   Nothing here changes a published fair value. */

const FF_SP = (() => {
  const val = c => (c._dcf || c);                       // always the intrinsic value, whichever model the switch shows
  const list = () => FF_DATA.companies.filter(c => c.sp && c.mcap > 0);
  function level() {
    const h = typeof FF_HISTORY !== 'undefined' && FF_HISTORY['^GSPC'];
    const v = h && h.c && h.c[h.c.length - 1];
    return v > 500 ? { v, d: h.to } : null;
  }
  const worth = (per, c) => Math.max(0, per || 0) * c.shares;     // shares cannot be worth less than nothing
  /* s: { r, g, m } shifts, as in the Stress Lab. Published values when all are zero. */
  function run(s) {
    const L = list(), on = s && (s.r || s.g || s.m), lv = level(), base = lv ? lv.v : 100;
    const T = L.reduce((a, c) => a + c.mcap, 0);
    const rows = L.map(c => {
      const fv = on ? FF_LAB.shock(c, { r: s.r || 0, g: s.g || 0, m: s.m || 0, sec: 'all', id: '' }) : val(c).fv;
      const v = worth(fv, c);
      return { c, fv, v, w: c.mcap / T, up: v / c.mcap - 1, pts: (v - c.mcap) / T * base };
    });
    const V = rows.reduce((a, x) => a + x.v, 0);
    return { rows, T, V, base, idx: lv, value: V / T * base, up: V / T - 1 };
  }
  const total = f => { const L = list(), T = L.reduce((a, c) => a + c.mcap, 0), lv = level(); return L.reduce((a, c) => a + worth(f(val(c)), c), 0) / T * (lv ? lv.v : 100); };
  /* The yearly return at which our forecasts are worth exactly today's price. */
  let IR = null;
  function implied() {
    if (IR) return IR;
    const L = list(), T = L.reduce((a, c) => a + c.mcap, 0);
    const ask = L.reduce((a, c) => a + c.mcap * c.wacc, 0) / T;
    const f = r => L.reduce((a, c) => a + worth(FF_LAB.shock(c, { r, g: 0, m: 0, sec: 'all', id: '' }), c), 0) / T - 1;
    let lo = -5, hi = 5;
    if (f(lo) < 0 || f(hi) > 0) return (IR = { ask, get: null });
    for (let i = 0; i < 34; i++) { const mid = (lo + hi) / 2; f(mid) > 0 ? lo = mid : hi = mid; }
    return (IR = { ask, get: ask + (lo + hi) / 200 });
  }
  return { run, implied, level, total, list };
})();

const SP = { s: { r: 0, g: 0, m: 0 }, sort: 'w', dir: -1, q: '', all: false };
const SP_DIALS = [
  { k: 'r', n: 'Return investors ask for', lo: -3.5, hi: 2, st: 0.25, u: ' pts' },
  { k: 'g', n: 'Yearly sales growth, five years', lo: -4, hi: 4, st: 0.5, u: ' pts' },
  { k: 'm', n: 'Cash margins', lo: -20, hi: 20, st: 1, u: '%' },
];
const SP_SCEN = [
  ['Our model', { r: 0, g: 0, m: 0 }],
  ['Interest rates of 2021', { r: -3.5, g: 0, m: 0 }],
  ['Growth 3 points faster', { r: 0, g: 3, m: 0 }],
  ['Margins 15% fatter', { r: 0, g: 0, m: 15 }],
  ['Recession', { r: 0, g: -2, m: -10 }],
];
const spN = v => Math.round(v).toLocaleString('en-US');
const spPts = v => (v > 0 ? '+' : v < 0 ? '−' : '') + (Math.abs(v) < 9.95 ? Math.abs(v).toFixed(1) : spN(Math.abs(v)));
const spPct = (v, d = 0) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v * 100).toFixed(d) + '%';
const spCls = v => Math.abs(v) < 0.0005 ? '' : v > 0 ? 'upside-pos' : 'upside-neg';
const spOn = () => !!(SP.s.r || SP.s.g || SP.s.m);

/* price and value on one line, with the range between everyone's cautious and
   everyone's optimistic case behind them */
function spGaugeHTML(x, small) {
  const bear = FF_SP.total(c => c.fv_bear), bull = FF_SP.total(c => c.fv_bull);
  const lo = Math.min(bear, x.base, x.value) * 0.94, hi = Math.max(bull, x.base, x.value) * 1.04;
  const P = v => ((v - lo) / (hi - lo) * 100).toFixed(2) + '%';
  return `<div class="sp-gauge${small ? ' small' : ''}" role="img" aria-label="Index today ${spN(x.base)}, our value ${spN(x.value)}, range ${spN(bear)} to ${spN(bull)}">
    <div class="sp-line"></div>
    <div class="sp-range" style="left:${P(bear)};width:calc(${P(bull)} - ${P(bear)})"></div>
    <div class="sp-end" style="left:${P(bear)}"><span>${spN(bear)}</span><small>every cautious case</small></div>
    <div class="sp-end r" style="left:${P(bull)}"><span>${spN(bull)}</span><small>every hopeful case</small></div>
    <div class="sp-pin val" style="left:${P(x.value)}"></div>
    <div class="sp-pin px" style="left:${P(x.base)}"></div>
  </div>`;
}

/* from today's level to our value, one floating bar per sector */
function spBridgeHTML(x) {
  const S = FF_DATA.sectors.map(s => {
    const r = x.rows.filter(y => y.c.sec === s.k);
    return { s, n: r.length, w: r.reduce((a, y) => a + y.w, 0), pts: r.reduce((a, y) => a + y.pts, 0) };
  }).filter(y => y.n).sort((a, b) => a.pts - b.pts);
  let at = x.base;
  const steps = S.map(y => { const from = at; at += y.pts; return { ...y, from, to: at }; });
  const ends = [x.base, x.value, ...steps.map(y => y.to)];
  const lo = Math.min(...ends), hi = Math.max(...ends), pad = (hi - lo) * 0.06 || 1;
  const P = v => (v - lo + pad) / (hi - lo + 2 * pad) * 100;
  const mark = (v, label, cls) => `<div class="sp-br tot ${cls}"><span class="n"><b>${label}</b></span><span class="t"><i class="tick" style="left:${P(v).toFixed(2)}%"></i></span><span class="v"><b>${spN(v)}</b></span></div>`;
  return `<div class="sp-bridge">
    ${mark(x.base, 'Index today', 'px')}
    ${steps.map(y => {
      const a = Math.min(P(y.from), P(y.to)), w = Math.abs(P(y.to) - P(y.from));
      return `<a class="sp-br" href="#/sector/${y.s.k}" data-tip="<b>${escapeHtml(y.s.n)}</b>: ${y.n} companies, ${(y.w * 100).toFixed(1)}% of the index. We value them ${Math.abs(y.pts / x.base / y.w * 100).toFixed(0)}% ${y.pts < 0 ? 'below' : 'above'} their price.">
        <span class="n">${y.s.n}<small>${(y.w * 100).toFixed(0)}% of the index</small></span>
        <span class="t"><i class="${y.pts < 0 ? 'dn' : 'up'}" style="left:${a.toFixed(2)}%;width:${Math.max(w, 0.35).toFixed(2)}%"></i></span>
        <span class="v ${spCls(y.pts)}">${spPts(y.pts)}</span></a>`;
    }).join('')}
    ${mark(x.value, spOn() ? 'Your value' : 'Our value', 'val')}
  </div>`;
}

function spMoversHTML(x) {
  const by = [...x.rows].sort((a, b) => a.pts - b.pts), n = 7;
  const row = y => `<a class="fin-row" href="#/company/${encodeURIComponent(y.c.t)}"><span>${escapeHtml(shortName(y.c))}<small class="sp-w">${(y.w * 100).toFixed(1)}%</small></span><span class="mono ${spCls(y.pts)}">${spPts(y.pts)}</span></a>`;
  return `<div class="lab-two">
    <div class="card"><h2>What pulls our value down</h2><p class="sub">Index points. The grey figure is the company's share of the index.</p>${by.slice(0, n).map(row).join('')}</div>
    <div class="card"><h2>What pushes it up</h2><p class="sub">Index points, same scale.</p>${by.slice(-n).reverse().map(row).join('')}</div>
  </div>`;
}

function spTableHTML(x) {
  const q = SP.q.trim().toLowerCase();
  const key = { w: y => y.w, n: y => shortName(y.c).toLowerCase(), px: y => y.c.price, fv: y => y.fv, up: y => y.up, pts: y => y.pts }[SP.sort];
  let R = x.rows.filter(y => !q || y.c.t.toLowerCase().startsWith(q) || y.c.n.toLowerCase().includes(q) || shortName(y.c).toLowerCase().includes(q));
  R.sort((a, b) => (key(a) > key(b) ? 1 : key(a) < key(b) ? -1 : 0) * SP.dir);
  const cut = SP.all || q ? R : R.slice(0, 25);
  const th = (k, l, cls = '') => `<th class="${cls}" aria-sort="${SP.sort === k ? (SP.dir > 0 ? 'ascending' : 'descending') : 'none'}"><button type="button" class="sp-th${SP.sort === k ? ' on' : ''}" data-sp-sort="${k}">${l}${SP.sort === k ? (SP.dir > 0 ? ' ↑' : ' ↓') : ''}</button></th>`;
  return `<div class="table-wrap"><table class="ff-table sp-table">
    <thead><tr>${th('n', 'Company')}${th('w', 'Weight', 'num')}${th('px', 'Price', 'num hide-sm')}${th('fv', 'Fair value', 'num hide-sm')}${th('up', 'Gap', 'num')}${th('pts', 'Index points', 'num')}</tr></thead>
    <tbody>${cut.map(y => `<tr data-route="company" data-ticker="${escapeHtml(y.c.t)}"><td><a href="#/company/${encodeURIComponent(y.c.t)}">${escapeHtml(shortName(y.c))}</a><div class="row-name">${fmtSector(y.c.sec)}</div></td>
      <td class="num">${(y.w * 100).toFixed(2)}%</td><td class="num hide-sm">${FMT.usd(y.c.price)}</td><td class="num hide-sm">${y.fv > 0 ? FMT.usd(y.fv) : 'None'}</td>
      <td class="num ${spCls(y.up)}">${spPct(y.up)}</td><td class="num ${spCls(y.pts)}">${spPts(y.pts)}</td></tr>`).join('') || `<tr><td colspan="6">No company in the index matches “${escapeHtml(SP.q)}”.</td></tr>`}</tbody></table></div>
    ${cut.length < R.length ? `<button type="button" class="btn btn-ghost sp-more" data-sp-all>Show all ${R.length} companies</button>` : ''}`;
}

function spSay(x) {
  const im = FF_SP.implied(), rf = FF_DATA.meta.rf;
  const top = [...x.rows].sort((a, b) => b.w - a.w), t10 = top.slice(0, 10), rest = top.slice(10);
  const g = r => r.reduce((a, y) => a + y.v, 0) / r.reduce((a, y) => a + y.c.mcap, 0) - 1, w10 = t10.reduce((a, y) => a + y.w, 0);
  const say = v => `${Math.abs(v * 100).toFixed(0)}% ${v < 0 ? 'less' : 'more'} than they cost`;
  const above = x.rows.filter(y => y.up > 0).length;
  return `<div class="sp-facts">
    ${im.get ? `<div><b>${(im.get * 100).toFixed(1)}%</b><p>a year is what today's price offers if our forecasts come true. We ask for ${(im.ask * 100).toFixed(1)}%${rf ? `, and a 10-year US government bond pays ${(rf * 100).toFixed(1)}%` : ''}.</p></div>` : ''}
    <div><b>${(w10 * 100).toFixed(0)}%</b><p>of the index is its ten largest companies. We value those ten at ${say(g(t10))}, and the other ${rest.length} at ${say(g(rest))}.</p></div>
    <div><b>${above} of ${x.rows.length}</b><p>companies are worth more than their price${spOn() ? ' in your scenario' : ' on our models'}. An index can look expensive while many of its members do not.</p></div>
  </div>`;
}

function spOutHTML() {
  const x = FF_SP.run(SP.s), on = spOn();
  return `
    <div class="sp-top card">
      <div class="sp-nums">
        <div><span>Index today</span><b>${spN(x.base)}</b><small>${x.idx ? `close of ${typeof ffDay === 'function' ? ffDay(x.idx.d) : x.idx.d}` : 'scaled to 100'}</small></div>
        <div class="gold"><span>${on ? 'In your scenario' : 'What we think it is worth'}</span><b data-num="sp-val" data-val="${x.value}">${spN(x.value)}</b><small>${on ? 'all ' + x.rows.length + ' companies valued again' : 'the sum of ' + x.rows.length + ' valuations'}</small></div>
        <div><span>Gap</span><b class="${spCls(x.up)}">${spPct(x.up)}</b><small>${x.up < 0 ? 'priced above our value' : 'priced below our value'}</small></div>
      </div>
      ${spGaugeHTML(x)}
    </div>
    ${spSay(x)}
    <div class="sp-sec"><h2>Where the gap comes from</h2>
      <p class="sub">Start at the index today and walk down the list: each bar is the points one sector takes away or adds. Click one to open it.</p>
      <div class="card">${spBridgeHTML(x)}</div></div>
    ${spMoversHTML(x)}`;
}

function spRead() {
  const q = new URLSearchParams(location.hash.split('?')[1] || '');
  if (![...q.keys()].length) return;
  SP_DIALS.forEach(d => { const v = parseFloat(q.get(d.k)); SP.s[d.k] = isFinite(v) ? Math.min(d.hi, Math.max(d.lo, v)) : 0; });
}
function spQuery() {
  const q = new URLSearchParams(); SP_DIALS.forEach(d => { if (SP.s[d.k]) q.set(d.k, SP.s[d.k]); });
  const t = q.toString(); return '#/sp500' + (t ? '?' + t : '');
}
const spFill = (d, v) => { const z = (0 - d.lo) / (d.hi - d.lo) * 100, p = (v - d.lo) / (d.hi - d.lo) * 100, a = Math.min(z, p), b = Math.max(z, p); return `linear-gradient(90deg,transparent ${a}%,var(--lilac) ${a}%,var(--lilac) ${b}%,transparent ${b}%)`; };

function viewSp500() {
  const n = FF_SP.list().length;
  if (n < 100) return `<section class="co-hero"><div class="wrap">${crumbs({ href: '#/', label: 'Home' }, { label: 'S&P 500' })}
    <h1 style="font-size:38px;">What is the S&amp;P 500 worth?</h1><p>This page opens after the next daily update, when the rest of the index has been added.</p></div></section>`;
  spRead();
  return `<section class="co-hero"><div class="wrap">
      ${crumbs({ href: '#/', label: 'Home' }, { label: 'S&P 500' })}
      <h1 style="font-size:clamp(32px,4.6vw,50px);max-width:820px;">What is the S&amp;P 500 worth?</h1>
      <p style="max-width:680px;font-size:15.5px;">Most answers start from the index. This one starts from the companies: we value all ${n} of them one at a time, then add them up. Move a dial and all ${n} are valued again.</p>
    </div></section>
    <section style="padding-top:0"><div class="wrap">
      <div data-sp-out>${spOutHTML()}</div>
      <div class="sp-sec"><h2>What would have to be true?</h2>
        <p class="sub">Try to get our value up to today's level. It shows what the market is counting on.</p>
        <div class="lab-presets" role="group" aria-label="Scenarios">${SP_SCEN.map(([l, s], i) => `<button type="button" class="filter-pill" data-sp-scen="${i}">${l}</button>`).join('')}</div>
        <div class="card sp-ctl">${SP_DIALS.map(d => `<div class="lab-dial"><label for="sp-${d.k}">${d.n}</label><output data-sp-o="${d.k}">${labDial(d, SP.s[d.k])}</output>
          <input id="sp-${d.k}" data-sp-in="${d.k}" type="range" min="${d.lo}" max="${d.hi}" step="${d.st}" value="${SP.s[d.k]}" style="--t:${spFill(d, SP.s[d.k])}"></div>`).join('')}
          <div class="sp-now" data-sp-now aria-live="polite"></div></div>
      </div>
      <div class="sp-sec"><div class="lab-lh"><div><h2>All ${n} companies</h2><p class="sub">Click a heading to sort. Weight is each company's share of the total market value.</p></div>
        <input class="sp-q" type="search" data-sp-q placeholder="Find a company" aria-label="Find a company in the index" value="${escapeHtml(SP.q)}"></div>
        <div data-sp-table>${spTableHTML(FF_SP.run(SP.s))}</div></div>
      <div class="sp-sec card sp-how"><h2>How to read this</h2>
        <p>Every company uses its own model from its own page: a discounted cash flow for most, book value and return on equity for banks, insurers and regulated utilities. Their market values add up to today's index level, so their fair values add up to ours.</p>
        <p>It is not a forecast. An index can stay above or below any estimate of its value for years. The result depends most on the return we ask for, which is why that dial moves it most. Investors who are happy with less will find a higher value, and they may be right.</p>
        <p>On next year's expected profits the index does not look dear: about 17.5 times earnings on 8 December 2026, below its ten-year average (FactSet). We come out lower because we count cash rather than profit, and because we ask for more than today's price offers.</p>
        <p>Three simplifications: each company counts with all its shares, while the real index leaves out shares that rarely trade; a company whose debts exceed our value counts as zero rather than less; and Alphabet, Fox and News Corp, which have two share classes in the index, count once.</p>
        <p><a class="section-link" href="#/methodology">How the models work</a></p></div>
    </div></section>`;
}

function mountSp500(root) {
  const out = root.querySelector('[data-sp-out]');
  if (!out) return;
  const now = root.querySelector('[data-sp-now]'), tbl = root.querySelector('[data-sp-table]');
  let raf = 0;
  const pills = () => root.querySelectorAll('[data-sp-scen]').forEach(b => { const s = SP_SCEN[+b.dataset.spScen][1], hit = SP_DIALS.every(d => s[d.k] === SP.s[d.k]); b.classList.toggle('active', hit); b.setAttribute('aria-pressed', hit); });
  const say = () => {
    const x = FF_SP.run(SP.s);
    now.innerHTML = `<b>${spN(x.value)}</b><span class="${spCls(x.up)}">${spPct(x.up)} against today's ${spN(x.base)}</span>${spOn() ? '<button type="button" class="btn btn-ghost" data-sp-scen="0">Back to our model</button>' : ''}`;
  };
  const draw = () => {
    root.querySelectorAll('[data-sp-in]').forEach(i => { const d = SP_DIALS.find(y => y.k === i.dataset.spIn), v = SP.s[d.k]; i.value = v; i.style.setProperty('--t', spFill(d, v)); root.querySelector(`[data-sp-o="${d.k}"]`).textContent = labDial(d, v); });
    out.innerHTML = spOutHTML(); tbl.innerHTML = spTableHTML(FF_SP.run(SP.s)); say(); pills();
    markDecorativeSvgs(root);
    try { history.replaceState(null, '', spQuery()); } catch (e) { /* sandboxed */ }
  };
  const later = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); };
  say(); pills();
  const wrap = out.parentElement;
  wrap.addEventListener('input', e => {
    const i = e.target;
    if (i.dataset.spIn) { SP.s[i.dataset.spIn] = parseFloat(i.value); later(); }
    else if ('spQ' in i.dataset) { SP.q = i.value; tbl.innerHTML = spTableHTML(FF_SP.run(SP.s)); }
  });
  wrap.addEventListener('click', e => {
    const s = e.target.closest('[data-sp-scen]'), h = e.target.closest('[data-sp-sort]');
    if (s) { SP.s = { ...SP_SCEN[+s.dataset.spScen][1] }; draw(); }
    else if (h) { const k = h.dataset.spSort; if (SP.sort === k) SP.dir *= -1; else { SP.sort = k; SP.dir = k === 'n' || k === 'pts' ? 1 : -1; } tbl.innerHTML = spTableHTML(FF_SP.run(SP.s)); tbl.querySelector(`[data-sp-sort="${k}"]`)?.focus({ preventScroll: true }); }
    else if (e.target.closest('[data-sp-all]')) { SP.all = true; tbl.innerHTML = spTableHTML(FF_SP.run(SP.s)); }
  });
}

/* homepage band */
function homeSp500HTML() {
  if (typeof FF_LAB === 'undefined' || FF_SP.list().length < 100 || !FF_SP.level()) return '';
  const x = FF_SP.run(null);
  return `
  <section class="home-band">
    <div class="wrap"><a class="sp-home card" href="#/sp500">
      <div class="sp-home-t"><div class="eyebrow">The whole index, one company at a time</div>
        <h2>What is the S&amp;P 500 worth?</h2>
        <p>We value all ${x.rows.length} companies and add them up. Today that comes to <b>${spN(x.value)}</b>, against an index at <b>${spN(x.base)}</b>.</p>
        <span class="section-link">See which companies make the difference</span></div>
      <div class="sp-home-g"><div class="sp-home-n"><b class="${spCls(x.up)}">${spPct(x.up)}</b><span>our value against the price</span></div>${spGaugeHTML(x, true)}</div>
    </a></div>
  </section>`;
}
