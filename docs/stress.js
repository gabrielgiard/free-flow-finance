/* FreeFlow Finance — the Stress Lab, the no-growth value, tear sheets and the
   quick finder.

     FF_LAB.shock      reprices one company under a scenario, with the site's own
                       DCF or bank model. With no shock it returns the published
                       fair value, to the cent (stress_test.js checks all).
     FF_LAB.noGrowth   what a share is worth if today's cash flow never grows.
     #/stress          every company repriced at once under a scenario.
     #/tearsheet/T     one printable page per company.

   Nothing here changes a published fair value or rating. Needs no extra data:
   everything is worked out in the browser from data.js. */

const FF_LAB = (() => {
  const ZERO = { r: 0, g: 0, m: 0, sec: 'all', id: '' };
  /* r: points on the discount rate. g: points on yearly growth, years 1-5.
     m: change in cash margins (for banks and insurers, return on equity), in
     percent of the margin. by: extra shocks for single sectors. */
  const PRESETS = [
    { id: 'rates-up', n: 'Rates rise', s: { r: 1, g: 0, m: 0 }, d: 'Investors ask for one point more return from every company. Nothing about the businesses changes.' },
    { id: 'rates-down', n: 'Rates fall', s: { r: -1, g: 0, m: 0 }, d: 'The required return drops one point. Companies whose cash is far in the future gain most.' },
    { id: 'recession', n: 'Recession', s: { r: 0, g: -2, m: -10 }, by: { autos: { g: -3, m: -20 }, consumer: { g: -1, m: -8 }, industrials: { g: -2, m: -10 }, financials: { m: -8 }, realestate: { g: -1, m: 0 }, utilities: { g: 1, m: 8 } },
      d: 'Growth is two points slower for five years and margins are a tenth thinner. Cars, industrials, consumer names and banks are hit harder.' },
    { id: 'ai-slump', n: 'AI spending slump', s: { r: 0, g: 0, m: 0 }, by: { semis: { g: -10, m: -25 }, frontier: { g: -8, m: -15 }, software: { g: -2, m: 0 } },
      d: 'Chip and AI hardware growth is ten points slower each year and margins fall by a quarter. Frontier names suffer too, software a little.' },
    { id: 'commodity', n: 'Commodities cool', s: { r: 0, g: 0, m: 0 }, by: { energy: { g: -10, m: -10 } },
      d: 'Energy and materials growth is ten points slower each year, as if today’s prices faded. Other sectors are left alone.' },
  ];
  const eff = (c, s) => {
    const on = s.sec === 'all' || !s.sec || s.sec === c.sec, p = s.id && PRESETS.find(x => x.id === s.id), b = p && p.by && p.by[c.sec] || {};
    return { r: on ? s.r : 0, g: (on ? s.g : 0) + (b.g || 0), m: (on ? s.m : 0) + (b.m || 0) };
  };
  function shock(c, s) {
    const k = eff(c, s), w = c.wacc + k.r / 100, cut = v => v + Math.abs(v) * k.m / 100;
    if (c.ri) return FF_ENGINE.excessReturn(c.ri.bv, cut(c.ri.roe0), cut(c.ri.roe1), w, c.tg, c.ri.pay, c.shares).perShare;
    return FF_ENGINE.dcf(c.rev, c.growth.map(g => g + k.g / 100), cut(c.m0), cut(c.m1), w, c.tg, c.netdebt, c.shares).perShare;
  }
  /* Today's cash flow, flat forever: cash flow / discount rate, less net debt.
     For a bank, book value x return on equity / cost of equity. */
  function noGrowth(c, dw = 0) {
    const w = c.wacc + dw;
    if (c.ri) return c.ri.bv * c.ri.roe0 / w / c.shares;
    return c.m0 > 0 ? (c.rev * c.m0 / w - c.netdebt) / c.shares : null;
  }
  function run(companies, s) {
    return companies.map(c => {
      const base = (c._dcf || c).fv, v = shock(c, s), ok = base > 0;
      return { c, base, v, chg: ok ? Math.max(-1, v / base - 1) : null, was: (c._dcf || c).rating, now: FF_ENGINE.rate(v / c.price - 1) };
    });
  }
  const median = a => { const v = a.filter(x => x != null && isFinite(x)).sort((x, y) => x - y), n = v.length; return n ? (n % 2 ? v[n >> 1] : (v[n / 2 - 1] + v[n / 2]) / 2) : 0; };
  return { ZERO, PRESETS, eff, shock, noGrowth, run, median };
})();
if (typeof module !== 'undefined') module.exports = FF_LAB;

/* ============================== #/stress ================================ */
const LAB = { s: { ...FF_LAB.ZERO, ...FF_LAB.PRESETS[0].s, id: 'rates-up' }, list: 'hit' };
const LAB_DIALS = [
  { k: 'r', n: 'Discount rate', h: 'the return investors require', lo: -2, hi: 3, st: 0.25, u: ' pts' },
  { k: 'g', n: 'Yearly growth', h: 'revenue, years one to five', lo: -10, hi: 5, st: 0.5, u: ' pts' },
  { k: 'm', n: 'Cash margins', h: 'for banks, return on equity', lo: -40, hi: 20, st: 1, u: '%' },
];
const labSign = (v, d = 0) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(d);
const labPct = (v, d = 0) => v == null ? '—' : labSign(+(v * 100).toFixed(d), d) + '%';
const labCls = v => v == null || Math.abs(v) < 0.0005 ? '' : v > 0 ? 'upside-pos' : 'upside-neg';
const labDial = (d, v) => labSign(v, d.st < 1 && v % 1 ? (v * 10 % 1 ? 2 : 1) : 0) + d.u;

function labRead() {
  const q = new URLSearchParams(location.hash.split('?')[1] || '');
  if (![...q.keys()].length) return;
  const s = { ...FF_LAB.ZERO }, p = FF_LAB.PRESETS.find(x => x.id === q.get('s'));
  if (p) Object.assign(s, p.s, { id: p.id });
  else LAB_DIALS.forEach(d => { const v = parseFloat(q.get(d.k)); if (isFinite(v)) s[d.k] = Math.min(d.hi, Math.max(d.lo, v)); });
  if (FF_DATA.sectors.some(x => x.k === q.get('sec'))) s.sec = q.get('sec');
  LAB.s = s;
}
function labQuery() {
  const s = LAB.s, q = new URLSearchParams();
  if (s.id) q.set('s', s.id); else LAB_DIALS.forEach(d => { if (s[d.k]) q.set(d.k, s[d.k]); });
  if (s.sec !== 'all') q.set('sec', s.sec);
  const t = q.toString();
  return '#/stress' + (t ? '?' + t : '');
}
function labTitle() {
  const p = FF_LAB.PRESETS.find(x => x.id === LAB.s.id);
  if (p) return p.d;
  const on = LAB_DIALS.filter(d => LAB.s[d.k]).map(d => `${d.n.toLowerCase()} ${labDial(d, LAB.s[d.k])}`);
  return on.length ? `Your scenario: ${on.join(', ')}${LAB.s.sec === 'all' ? '' : `, for ${fmtSector(LAB.s.sec)} only`}.` : 'Nothing is shocked yet, so these are the published fair values. Move a slider or pick a scenario.';
}
function labSectorsHTML(rows, link = true) {
  const S = FF_DATA.sectors.map(s => ({ s, v: FF_LAB.median(rows.filter(r => r.c.sec === s.k).map(r => r.chg)) })).sort((a, b) => a.v - b.v);
  const top = Math.max(0.1, ...S.map(x => Math.abs(x.v)));
  return S.map(({ s, v }) => {
    const w = Math.abs(v) / top * 50;
    return `<${link ? `a href="#/sector/${s.k}"` : 'div'} class="lab-row"><span class="lab-n">${s.n}</span>
      <span class="lab-track"><i class="${v < 0 ? 'dn' : 'up'}" style="width:${w.toFixed(1)}%;${v < 0 ? `left:${(50 - w).toFixed(1)}%` : 'left:50%'}"></i></span>
      <span class="lab-v ${labCls(v)}">${labPct(v)}</span></${link ? 'a' : 'div'}>`;
  }).join('');
}
function labMoversHTML(rows) {
  const ok = rows.filter(r => r.chg != null && (typeof trustOf !== 'function' || trustOf(r.c).conf.level !== 'Low'));
  const pick = LAB.list === 'hit' ? [...ok].sort((a, b) => a.chg - b.chg) : LAB.list === 'safe' ? [...ok].sort((a, b) => b.chg - a.chg) : [...ok].sort((a, b) => b.c.mcap - a.c.mcap);
  return `<div class="table-wrap"><table class="ff-table lab-table"><thead><tr><th>Company</th><th class="num hide-sm">Price</th><th class="num hide-sm">Fair value</th><th class="num">Stressed</th><th class="num">Change</th><th class="hide-sm">Rating</th></tr></thead><tbody>
    ${pick.slice(0, 12).map(r => `<tr data-route="company" data-ticker="${escapeHtml(r.c.t)}"><td><a href="#/company/${encodeURIComponent(r.c.t)}">${escapeHtml(shortName(r.c))}</a><div class="row-name">${fmtSector(r.c.sec)}</div></td>
      <td class="num hide-sm">${FMT.usd(r.c.price)}</td><td class="num hide-sm">${fvStr(r.base)}</td><td class="num">${r.v > 0 ? FMT.usd(r.v) : 'None'}</td>
      <td class="num ${labCls(r.chg)}">${labPct(r.chg)}</td><td class="hide-sm">${r.was === r.now ? `<span class="rating-pill ${ratingClass(r.now)}">${r.now}</span>` : `<span class="lab-was">${r.was} to</span> <span class="rating-pill ${ratingClass(r.now)}">${r.now}</span>`}</td></tr>`).join('')}</tbody></table></div>`;
}
function labPortfolioHTML(rows) {
  if (typeof pfLoad !== 'function') return '';
  pfLoad();
  const by = new Map(rows.map(r => [r.c.t, r])), P = PF.positions.map(p => ({ p, r: by.get(p.t) })).filter(x => x.r && x.r.base > 0);
  if (!P.length) return `<div class="card lab-pf"><h2>Your portfolio under stress</h2><p>Add what you own and this page shows what the scenario does to it. Holdings stay in your browser.</p><a class="btn btn-ghost" href="#/portfolio">Add holdings</a></div>`;
  const sum = f => P.reduce((a, x) => a + x.p.sh * f(x.r), 0), b = sum(r => r.base), v = sum(r => Math.max(0, r.v)), px = sum(r => r.c.price), chg = v / b - 1;
  return `<div class="card lab-pf"><h2>${PF.example ? 'The example portfolio' : 'Your portfolio'} under stress</h2>
    <div class="lab-pfn"><b class="${labCls(chg)}">${labPct(chg, 1)}</b><span>Fair value goes from ${FMT.usd(b, 0)} to ${FMT.usd(v, 0)}. It costs ${FMT.usd(px, 0)} at today’s prices.</span></div>
    ${[...P].sort((x, y) => x.r.chg - y.r.chg).slice(0, 6).map(x => `<a class="fin-row" href="#/company/${encodeURIComponent(x.p.t)}"><span>${escapeHtml(shortName(x.r.c))}</span><span class="mono ${labCls(x.r.chg)}">${labPct(x.r.chg)}</span></a>`).join('')}</div>`;
}
function labOutHTML() {
  const rows = FF_LAB.run(FF_DATA.companies, LAB.s), med = FF_LAB.median(rows.map(r => r.chg));
  const o = r => RATING_ORDER.indexOf(r), down = rows.filter(r => o(r.now) > o(r.was)).length, up = rows.filter(r => o(r.now) < o(r.was)).length;
  const below = rows.filter(r => r.v > r.c.price).length, b0 = rows.filter(r => r.base > r.c.price).length;
  return `<p class="lab-say">${labTitle()}</p>
    <div class="lab-kpis">
      <div><span>Typical fair value</span><b class="${labCls(med)}">${labPct(med, 1)}</b><small>the middle company of ${rows.length}</small></div>
      <div><span>Still below fair value</span><b>${below}</b><small>companies, against ${b0} today</small></div>
      <div><span>Ratings cut</span><b>${down}</b><small>companies</small></div>
      <div><span>Ratings raised</span><b>${up}</b><small>companies</small></div>
    </div>
    <div class="lab-two"><div class="card"><h2>Which sectors move most</h2><p class="sub">Change in the typical fair value of each sector.</p>${labSectorsHTML(rows)}</div>${labPortfolioHTML(rows)}</div>
    <div class="lab-lh"><div><h2>Company by company</h2><p class="sub">Low-confidence fair values are left out of this list.</p></div>
      <div class="pc-ranges" role="group" aria-label="Which companies">${[['hit', 'Hit hardest'], ['safe', 'Hold up best'], ['big', 'Largest']].map(([k, l]) => `<button type="button" class="pc-range${LAB.list === k ? ' on' : ''}" data-lab-list="${k}" aria-pressed="${LAB.list === k}">${l}</button>`).join('')}</div></div>
    ${labMoversHTML(rows)}
    <p class="tr-note">Each company is revalued with its own DCF, or the excess-return model for banks, insurers and regulated utilities, after changing only the inputs shown. Share prices stay where they are. For banks and insurers the growth slider does nothing, because their growth comes from profits they keep. The scenarios are our own round numbers for testing the models. They are not forecasts.</p>`;
}
function viewStress() {
  labRead();
  return `<section class="co-hero"><div class="wrap">
      ${crumbs({ href: '#/', label: 'Home' }, { label: 'Stress Lab' })}
      <h1 style="font-size:clamp(30px,4vw,42px);max-width:760px;">What breaks if you are wrong about the world?</h1>
      <p style="max-width:640px;font-size:15px;">Change the economy and watch all ${FF_DATA.companies.length} fair values move at once. A value that survives a bad scenario deserves more trust than one that needs everything to go right.</p>
    </div></section>
    <section style="padding-top:12px;"><div class="wrap" data-lab>
      <div class="lab-presets" role="group" aria-label="Scenarios">${FF_LAB.PRESETS.map(p => `<button type="button" class="filter-pill" data-lab-p="${p.id}">${p.n}</button>`).join('')}</div>
      <div class="card lab-ctl">${LAB_DIALS.map(d => `<div class="lab-dial"><label for="lab-${d.k}">${d.n}<small>${d.h}</small></label><output for="lab-${d.k}" data-lab-o="${d.k}"></output>
          <input id="lab-${d.k}" type="range" min="${d.lo}" max="${d.hi}" step="${d.st}" data-lab-d="${d.k}"></div>`).join('')}
        <div class="lab-dial"><label for="lab-sec">Apply to<small>one sector or all of them</small></label>
          <select id="lab-sec" class="scr-input" data-lab-sec><option value="all">Every sector</option>${FF_DATA.sectors.map(s => `<option value="${s.k}">${s.n}</option>`).join('')}</select></div></div>
      <div class="lab-act"><button type="button" class="co-share" data-lab-copy>Copy link to this scenario</button><button type="button" class="co-share" data-lab-reset>Reset</button><span role="status" data-lab-msg></span></div>
      <div data-lab-out></div></div></section>`;
}
function mountStress(root) {
  const box = root.querySelector('[data-lab]'); if (!box) return;
  const out = box.querySelector('[data-lab-out]'); let raf = 0;
  const draw = () => {
    raf = 0; if (!box.isConnected) return;
    const s = LAB.s;
    LAB_DIALS.forEach(d => {
      const i = box.querySelector(`[data-lab-d="${d.k}"]`); i.value = s[d.k]; i.setAttribute('aria-valuetext', labDial(d, s[d.k]));
      i.style.setProperty('--z', (-d.lo / (d.hi - d.lo) * 100) + '%'); i.style.setProperty('--p', ((s[d.k] - d.lo) / (d.hi - d.lo) * 100) + '%');
      box.querySelector(`[data-lab-o="${d.k}"]`).textContent = labDial(d, s[d.k]);
    });
    box.querySelector('[data-lab-sec]').value = s.sec;
    box.querySelectorAll('[data-lab-p]').forEach(b => { const on = b.dataset.labP === s.id; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on); });
    out.innerHTML = labOutHTML(); markScrollRegions();
  };
  const go = () => {
    if (!raf) raf = requestAnimationFrame(draw);
    try { history.replaceState(null, '', labQuery()); } catch (e) { /* embedded: the address just stays put */ }
  };
  box.addEventListener('input', e => { const k = e.target.dataset.labD; if (!k) return; LAB.s = { ...LAB.s, id: '', [k]: +e.target.value }; go(); });
  box.addEventListener('change', e => { if (e.target.matches('[data-lab-sec]')) { LAB.s = { ...LAB.s, id: '', sec: e.target.value }; go(); } });
  box.addEventListener('click', e => {
    const p = e.target.closest('[data-lab-p]'), l = e.target.closest('[data-lab-list]'), msg = box.querySelector('[data-lab-msg]');
    if (p) { const x = FF_LAB.PRESETS.find(q => q.id === p.dataset.labP); LAB.s = { ...FF_LAB.ZERO, ...x.s, id: x.id }; go(); }
    else if (l) { LAB.list = l.dataset.labList; draw(); box.querySelector(`[data-lab-list="${LAB.list}"]`).focus(); }
    else if (e.target.closest('[data-lab-reset]')) { LAB.s = { ...FF_LAB.ZERO }; go(); }
    else if (e.target.closest('[data-lab-copy]')) {
      const u = location.href.split('#')[0] + labQuery(), no = () => { msg.textContent = 'Your browser blocked copying. The link is in the address bar.'; };
      if (navigator.clipboard) navigator.clipboard.writeText(u).then(() => { msg.textContent = 'Link copied.'; }, no); else no();
    }
  });
  draw();
}

/* ========================= company page: the range ======================= */
function labFieldRows(c) {
  const d = c._dcf || c, n = FF_LAB.noGrowth(c), h = typeof tHiLo === 'function' ? tHiLo(c.t, 252) : null, R = [];
  if (d.fv > 0) R.push({ k: 'dcf', n: intrinsicName(c), h: 'bear to bull', lo: Math.max(0, d.fv_bear), hi: d.fv_bull, at: d.fv });
  if (c.mx && c.mx.fv > 0) R.push({ k: 'mx', n: 'Peer multiples', h: 'low to high peers', lo: c.mx.fv_bear, hi: c.mx.fv_bull, at: c.mx.fv });
  if (n > 0) { const a = FF_LAB.noGrowth(c, 0.01), b = FF_LAB.noGrowth(c, -0.01); R.push({ k: 'ng', n: 'No growth, ever', h: 'discount rate ±1 pt', lo: Math.max(0, a), hi: b, at: n }); }
  if (h) R.push({ k: 'px', n: 'Share price', h: 'past year', lo: h.lo, hi: h.hi });
  return R;
}
function labFieldHTML(c) {
  const R = labFieldRows(c); if (R.length < 2) return '';
  const lo = Math.min(c.price, ...R.map(r => r.lo)), hi = Math.max(c.price, ...R.map(r => r.hi)), pad = (hi - lo) * 0.04, a = Math.max(0, lo - pad), z = hi + pad;
  const X = v => ((v - a) / (z - a) * 100).toFixed(2), p = X(c.price), $ = v => FMT.usd(v, v >= 1000 ? 0 : 2);
  return `<div class="ff-field" role="group" aria-label="Value ranges against today's price of ${$(c.price)}">
    <div class="ff-top"><span></span><span class="ff-lane"><em style="left:${p}%" class="${p > 80 ? 'r' : p < 20 ? 'l' : ''}">Price ${$(c.price)}</em></span><span></span></div>
    ${R.map(r => `<div class="ff-r"><span class="ff-n">${r.n}<small>${r.h}</small></span>
      <span class="ff-lane"><u style="left:${p}%"></u><i class="${r.k}" style="left:${X(r.lo)}%;width:${Math.max(0.8, X(r.hi) - X(r.lo)).toFixed(2)}%"></i>${r.at ? `<b class="${r.k}" style="left:${X(r.at)}%"></b>` : ''}</span>
      <span class="ff-v">${r.at ? `<b>${$(r.at)}</b>` : ''}<small>${FMT.usd(r.lo, 0)} to ${FMT.usd(r.hi, 0)}</small></span></div>`).join('')}</div>`;
}
function labSplit(c) {
  const n = FF_LAB.noGrowth(c);
  return n == null ? null : { n, today: Math.min(1, Math.max(0, n / c.price)), over: n >= c.price };
}
function labPanelHTML(c) {
  const s = labSplit(c), nm = escapeHtml(shortName(c)), base = (c._dcf || c).fv;
  const t = s ? Math.round(s.today * 100) : 0;
  const say = !s ? `${nm} does not generate cash yet, so the whole price is a bet on the future.`
    : s.over ? `${c.ri ? 'Today’s profits' : 'Today’s cash flow'}, held flat forever, would already be worth ${FMT.usd(s.n)} a share. At ${FMT.usd(c.price)} you pay nothing for growth. The market expects ${c.ri ? 'profits' : 'cash flow'} to shrink, or sees a risk the model does not.`
    : s.n <= 0 ? `After paying its debts, ${nm}’s current cash flow is worth nothing to shareholders. The whole price is a bet on growth.`
    : `If ${c.ri ? 'profits' : 'cash flow'} never grew again, a share would be worth ${FMT.usd(s.n)}. The other ${FMT.usd(c.price - s.n)} of the price is paid for growth that has not happened yet.`;
  const ST = base > 0 ? FF_LAB.PRESETS.map(p => ({ p, v: FF_LAB.shock(c, { ...FF_LAB.ZERO, ...p.s, id: p.id }) })).map(x => ({ ...x, chg: Math.max(-1, x.v / base - 1) })) : [];
  return `<section class="card lab-co" aria-label="What you are paying for">
    <div class="lab-co1"><h2>What you are paying for</h2>
      <div class="lab-split" role="img" aria-label="${t}% of the price is covered by today's business, ${100 - t}% is paid for growth">${t ? `<i class="a" style="flex:${t}"></i>` : ''}${t < 100 ? `<i class="b" style="flex:${100 - t}"></i>` : ''}</div>
      <div class="lab-sk"><span><i class="a"></i>Today’s business <b>${t}%</b></span><span><i class="b"></i>Growth to come <b>${100 - t}%</b></span></div>
      <p>${say}</p>
      ${ST.length ? `<h3>If the world changes</h3><div class="lab-st">${ST.map(x => `<a href="#/stress?s=${x.p.id}"><span>${x.p.n}</span><b class="${labCls(x.chg)}">${Math.abs(x.chg) < 0.0005 ? 'no change' : labPct(x.chg)}</b></a>`).join('')}</div><p class="tr-note">Change in our fair value. Open one to see all ${FF_DATA.companies.length} companies.</p>` : ''}
    </div>
    <div class="lab-co2"><h2>Every way we value it</h2>${labFieldHTML(c)}
      <a class="section-link" href="#/tearsheet/${encodeURIComponent(c.t)}">One-page tear sheet</a></div>
  </section>`;
}

/* ============================== tear sheet ============================== */
function tsChart(c) {
  const s = typeof tSeries === 'function' ? tSeries(c.t) : null; if (!s || s.v.length < 20) return '';
  const W = 340, H = 116, f = (c._dcf || c).fv, v = s.v.slice(-252), fit = f > 0 && f < Math.max(...v) * 2.2, lo = Math.min(...v, fit ? f : Infinity) * 0.97, hi = Math.max(...v, fit ? f : 0) * 1.03;
  const y = x => (H - 4 - (x - lo) / (hi - lo) * (H - 12)).toFixed(1), x = i => (i / (v.length - 1) * W).toFixed(1);
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Share price over the past year${fit ? ' with our fair value' : ''}"><path d="M${v.map((q, i) => x(i) + ' ' + y(q)).join('L')}" fill="none" stroke="#52349a" stroke-width="1.6" stroke-linejoin="round"/>
    ${fit ? `<line x1="0" x2="${W}" y1="${y(f)}" y2="${y(f)}" stroke="#8a6a08" stroke-width="1.4" stroke-dasharray="5 4"/>` : ''}</svg>
    <p class="ts-k"><span><i style="background:#52349a"></i>Share price, one year</span>${fit ? '<span><i style="background:#8a6a08"></i>Our fair value</span>' : ''}</p>`;
}
function viewTearsheet(t) {
  const c = byT(t); if (!c) return view404();
  const d = c._dcf || c, conf = trustOf(c).conf.level, $ = FMT.usd, b = FMT.usdB, e = c.erm && c.erm.rows;
  const li = (a, n) => (a || []).slice(0, n).map(x => `<li>${x}</li>`).join('');
  const yrs = e ? e.slice(0, 5) : (c.model || []).slice(0, 5);
  const row = (n, f) => `<tr><th scope="row">${n}</th>${yrs.map(y => `<td>${f(y)}</td>`).join('')}</tr>`;
  const p1 = v => FMT.pctPlain(v);
  const facts = [['Market value', b(c.mcap)], ['Revenue, 12 months', b(c.rev)], c.ri ? ['Price / book', FMT.x(c.pb, 2)] : ['Free cash flow', b(repFcf(c))], c.ri ? ['Return on equity', p1(c.ri.roe0)] : ['FCF yield', p1(c.fcf_yield)], [c.ri ? 'Cost of equity' : 'Discount rate', p1(c.wacc)], ['Long-term growth', p1(c.tg)], ...(c.ri ? [] : [[c.netdebt >= 0 ? 'Net debt' : 'Net cash', b(Math.abs(c.netdebt))]]), ['Confidence', conf]];
  return `<section class="ts-page"><div class="wrap">
    <div class="ts-bar"><a class="co-share" href="#/company/${encodeURIComponent(c.t)}">Back to ${escapeHtml(shortName(c))}</a><button type="button" class="btn btn-violet" data-ts-print>Print or save as PDF</button></div>
    <article class="ts">
      <header><div><small>${fmtSector(c.sec)}, ${c.exch}</small><h1>${c.n}</h1><p>${c.t}. ${c.hq}. Chief executive: ${c.ceo}.</p></div>
        <div class="ts-r"><b>${d.rating}</b><span>FreeFlow Finance, ${FF_DATA.meta.asof}</span></div></header>
      <div class="ts-n"><div><span>Price</span><b>${$(c.price)}</b></div><div><span>${intrinsicName(c)} fair value</span><b>${fvStr(d.fv)}</b></div><div><span>Upside</span><b>${d.fv > 0 ? FMT.pct(d.upside) : 'N/M'}</b></div><div><span>Bear to bull</span><b>${d.fv_bull > 0 ? `${$(Math.max(0, d.fv_bear), 0)} to ${$(d.fv_bull, 0)}` : 'N/M'}</b></div></div>
      <div class="ts-g"><div><h2>The case for it</h2><ul>${li(c.bull, 3)}</ul><h2>What could go wrong</h2><ul>${li(c.risks, 3)}</ul></div>
        <div><h2>Price and value</h2>${tsChart(c)}<h2>Key figures</h2><dl>${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></div></div>
      <h2>Every way we value it</h2>${labFieldHTML(c)}
      <h2>${e ? 'Excess-return model' : 'Cash flow forecast'}, next five years</h2>
      <div class="ts-tw"><table><thead><tr><th></th>${yrs.map(y => `<th scope="col">Year ${y.y}</th>`).join('')}</tr></thead><tbody>${e
        ? row('Book value', y => b(y.bv)) + row('Return on equity', y => p1(y.roe)) + row('Excess return', y => b(y.ri)) + row('Worth today', y => b(y.pv))
        : row('Revenue', y => b(y.rev)) + row('Growth', y => p1(y.growth)) + row('Cash margin', y => p1(y.margin)) + row('Free cash flow', y => b(y.fcf)) + row('Worth today', y => b(y.pv))}</tbody></table></div>
      <footer>Educational research by Gabriel Giard, a high school student. Not investment advice. Figures are in US dollars, approximate, and use the ${FF_DATA.meta.asof} close. Full model: free-flow-finance.pages.dev/#/company/${c.t}</footer>
    </article></div></section>`;
}

/* ============================ homepage band ============================= */
function homeStressHTML() {
  return `<section class="home-band"><div class="wrap"><div class="card hx lab-home" data-lab-home>
    <div><h2>What if rates rise?</h2><p>Drag the slider. Every company on the site is revalued as you move it.</p>
      <div class="lab-dial"><label for="lab-h">Discount rate</label><output for="lab-h"></output><input id="lab-h" type="range" min="-2" max="3" step="0.25" value="1"></div>
      <p class="lab-hs" role="status"></p><a class="btn btn-violet" href="#/stress">Open the Stress Lab</a></div>
    <div class="lab-hr"></div></div></div></section>`;
}
function mountLab(root) {
  mountStress(root);
  const h = root.querySelector('[data-lab-home]');
  if (h) {
    const i = h.querySelector('input'), d = LAB_DIALS[0], draw = () => {
      const v = +i.value, rows = FF_LAB.run(FF_DATA.companies, { ...FF_LAB.ZERO, r: v }), m = FF_LAB.median(rows.map(r => r.chg));
      i.style.setProperty('--z', '40%'); i.style.setProperty('--p', ((v + 2) / 5 * 100) + '%'); i.setAttribute('aria-valuetext', labDial(d, v));
      h.querySelector('output').textContent = labDial(d, v);
      h.querySelector('.lab-hs').innerHTML = v ? `The typical fair value ${m < 0 ? 'falls' : 'rises'} <b class="${labCls(m)}">${Math.abs(m * 100).toFixed(0)}%</b>.` : 'These are the published fair values.';
      h.querySelector('.lab-hr').innerHTML = labSectorsHTML(rows, false);
    };
    let raf = 0; i.addEventListener('input', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; draw(); }); });
    draw();
  }
  const pr = root.querySelector('[data-ts-print]'); if (pr) pr.addEventListener('click', () => window.print());
}

/* ============================ quick finder ===============================
   Ctrl+K or Cmd+K anywhere (and the button in the header). Companies, pages
   and scenarios in one list; the Terminal keeps its own command line. */
const QF = { el: null, ix: 0, items: [], back: null };
const QF_PAGES = [['What the S&P 500 is worth', 'sp500'], ['DCF Builder', 'build'], ['Your first valuation', 'start'], ['Five-Year Return', 'returns'], ['Scorecard', 'factors'], ['Stress Lab', 'stress'], ['Market map', 'map'], ['Screener', 'screener'], ['Compare two companies', 'compare'], ['Portfolio', 'portfolio'], ['The Daily Ten', 'play'], ['Terminal', 'terminal'], ['Expectations', 'expectations'], ['Earnings calendar', 'earnings'], ['Track record', 'track-record'], ['Methodology', 'methodology'], ['Use our data', 'data'], ['Glossary', 'learn'], ['About', 'about'], ['Privacy', 'privacy']];
function qfFind(q) {
  const l = q.trim().toLowerCase(), has = n => n.toLowerCase().split(/\s+/).some(w => w.startsWith(l)) || n.toLowerCase().includes(l);
  const pages = QF_PAGES.filter(p => !l || has(p[0])).map(p => ({ n: p[0], m: 'Page', h: '#/' + p[1] }));
  if (!l) return pages.slice(0, 9);
  const cos = searchCompanies(q, 7).flatMap((c, i) => {
    const d = c._dcf || c, o = [{ n: shortName(c), m: `${c.t}, ${d.rating}`, h: '#/company/' + encodeURIComponent(c.t) }];
    if (!i) o.push({ n: shortName(c) + ' tear sheet', m: 'One page', h: '#/tearsheet/' + encodeURIComponent(c.t) });
    return o;
  });
  return [...cos, ...pages, ...FF_LAB.PRESETS.filter(p => has(p.n)).map(p => ({ n: p.n, m: 'Scenario', h: '#/stress?s=' + p.id })),
    ...FF_DATA.sectors.filter(s => has(s.n)).map(s => ({ n: s.n, m: 'Sector', h: '#/sector/' + s.k }))].slice(0, 10);
}
function qfDraw() {
  const q = QF.el.querySelector('input').value; QF.items = qfFind(q); QF.ix = Math.min(QF.ix, Math.max(0, QF.items.length - 1));
  QF.el.querySelector('input').setAttribute('aria-activedescendant', QF.items.length ? 'qf-' + QF.ix : '');
  QF.el.querySelector('ul').innerHTML = QF.items.map((r, i) => `<li role="option" id="qf-${i}" aria-selected="${i === QF.ix}" data-qf="${i}"><span>${escapeHtml(r.n)}</span><small>${escapeHtml(r.m)}</small></li>`).join('') || `<li class="none">Nothing matches “${escapeHtml(q)}”. Try a ticker or part of a name.</li>`;
}
function qfClose() { if (!QF.el) return; QF.el.remove(); QF.el = null; if (QF.back && QF.back.isConnected) QF.back.focus(); }
function qfGo(i) { const r = QF.items[i]; if (!r) return; QF.back = null; qfClose(); location.hash = r.h; }
function qfOpen() {
  if (QF.el) return; QF.back = document.activeElement; QF.ix = 0;
  const el = QF.el = document.createElement('div'); el.className = 'qf';
  el.innerHTML = `<div class="qf-box" role="dialog" aria-modal="true" aria-label="Quick finder"><input type="text" id="qf-in" role="combobox" aria-expanded="true" aria-controls="qf-list" aria-label="Find a company, page or scenario" placeholder="Company, page or scenario" autocomplete="off" spellcheck="false"><ul id="qf-list" role="listbox" aria-label="Results"></ul></div>`;
  document.body.appendChild(el); const inp = el.querySelector('input');
  inp.addEventListener('input', () => { QF.ix = 0; qfDraw(); });
  el.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.key === 'Escape') { e.preventDefault(); qfClose(); }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const n = QF.items.length; if (n) QF.ix = (QF.ix + (e.key === 'ArrowDown' ? 1 : n - 1)) % n; qfDraw(); }
    else if (e.key === 'Enter') { e.preventDefault(); qfGo(QF.ix); }
    else if (e.key === 'Tab') e.preventDefault();
  });
  el.addEventListener('click', e => { const r = e.target.closest('[data-qf]'); if (r) qfGo(+r.dataset.qf); else if (e.target === el) qfClose(); });
  qfDraw(); inp.focus();
}
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k') { e.preventDefault(); QF.el ? qfClose() : qfOpen(); }
});

/* Every page gets its own browser title, so tabs, bookmarks and history can
   be told apart. The Terminal sets its own. */
const LAB_SITE = 'FreeFlow Finance';
function labPageTitle(route, arg) {
  if (route === 'terminal') return;
  const c = (route === 'company' || route === 'tearsheet') && arg ? byT(arg) : null;
  const n = c ? `${shortName(c)} (${c.t}) ${route === 'company' ? 'fair value' : 'tear sheet'}` : route === 'sector' && arg ? fmtSector(arg) : (QF_PAGES.find(p => p[1] === route) || [])[0];
  document.title = n ? `${n} | ${LAB_SITE}` : `${LAB_SITE}: fair values for ${FF_DATA.companies.length} companies`;
}
