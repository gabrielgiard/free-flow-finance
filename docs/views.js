/* FreeFlow Finance — view renderers. Each function returns an HTML string
   for the #app outlet. Company/sector pages carry their own light client
   state (active tab, table sort) via the STATE object below. */

const STATE = {
  sectorSort: {},          // { [sectorKey]: {col, dir} }
  sectorFilter: {},        // { [sectorKey]: rating|'all' }
  activeTab: {},           // { [ticker]: tabId }
};

function byT(t) { return FF_DATA.companies.find(c => c.t === t); }

/* ============================== VALUATION MODEL ========================= */
/* Two models: the DCF (the site's official one) and peer multiples. Every
   page reads c.fv, c.upside, c.rating and the bear/bull values, so switching
   swaps those fields on every company and redraws; the DCF's own numbers are
   kept in c._dcf so pages that are DCF by definition can still read them. */
const MODEL_KEY = 'freeflow.model';
const MODEL_FIELDS = ['fv', 'fv_bear', 'fv_bull', 'upside', 'up_bear', 'up_bull', 'rating'];
const MODEL = { cur: 'dcf' };
function modelName(m = MODEL.cur) { return m === 'mx' ? 'Multiples' : 'DCF'; }
/* The intrinsic model behind a company's headline value: a cash-flow DCF,
   or for banks and insurers the excess-return model. */
function intrinsicName(c) { return c.ri ? 'Excess return' : 'DCF'; }
/* Banks, insurers and regulated utilities share one model (book value plus
   excess returns); only the words differ. */
function riKind(c) { return c.ri ? (c.ri.kind === 'insurer' ? 'insurer' : c.ri.kind === 'utility' ? 'utility' : 'bank') : null; }
function riName(c) { return { insurer: 'Insurer', utility: 'Utility', bank: 'Bank' }[riKind(c)] || 'Bank'; }
function dcfOf(c) { return c._dcf || c; }
function applyModel(mode) {
  const want = mode === 'mx' && FF_DATA.companies.some(c => c.mx) ? 'mx' : 'dcf';
  FF_DATA.companies.forEach(c => {
    if (!c._dcf) { c._dcf = {}; MODEL_FIELDS.forEach(k => { c._dcf[k] = c[k]; }); }
    const src = want === 'mx' && c.mx ? c.mx : c._dcf;
    MODEL_FIELDS.forEach(k => { c[k] = src[k]; });
  });
  MODEL.cur = want;
  document.documentElement.dataset.model = want;
  document.querySelectorAll('button[data-model]:not(.mtog-sw)').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.model === want)));
  if (typeof syncModelControls === 'function') syncModelControls();
  try { localStorage.setItem(MODEL_KEY, want); } catch (e) { /* private mode: in-session only */ }
}
function savedModel() {
  try { return localStorage.getItem(MODEL_KEY) || 'dcf'; } catch (e) { return 'dcf'; }
}
function modelSwitchHTML(variant = 'sb') { return modelSliderHTML(variant); }   // interact.js
/* Search ranking shared by the header box and the homepage finder: exact
   ticker, then ticker prefix, then a word in the name that starts with the
   query, then the query anywhere in the name; larger companies first within
   each. "re" finds REGN, RELIANCE and Reddit before Lam Research. */
function searchCompanies(q, limit = 8) {
  q = String(q || '').trim().toLowerCase();
  if (!q) return [];
  const rank = c => {
    const t = c.t.toLowerCase(), n = c.n.toLowerCase();
    if (t === q) return 0;
    if (t.startsWith(q)) return 1;
    if (n.startsWith(q)) return 2;
    if (n.split(/[^a-z0-9&]+/).some(w => w.startsWith(q))) return 3;
    if (n.includes(q)) return 4;
    return 9;
  };
  return FF_DATA.companies.map(c => [rank(c), c]).filter(([r]) => r < 9)
    .sort((a, b) => a[0] - b[0] || b[1].mcap - a[1].mcap).slice(0, limit).map(([, c]) => c);
}
function sectorMeta(k) { return FF_DATA.sectors.find(s => s.k === k); }
function inSector(k) { return FF_DATA.companies.filter(c => c.sec === k); }
function fmtSector(k) { const s = sectorMeta(k); return s ? s.n : k; }

/* "close · Sep 30" next to a price, so a visit at 9am reads as yesterday's
   close rather than as a broken live quote. A company with no market price
   at all is labelled as an estimate. */
function priceDateLabel(c) {
  if (!c.pd) return 'estimate';
  const d = pcParseISO(c.pd);
  return d ? 'close · ' + pcFmtDate(d, false) : 'close';
}

function crumbs(...parts) {
  return `<div class="co-crumb">` + parts.map((p, i) =>
    i === parts.length - 1
      ? `<span style="color:var(--text-muted)">${p.label}</span>`
      : `<a href="${p.href}">${p.label}</a><span>/</span>`
  ).join('') + `</div>`;
}

/* ============================== HOME ================================= */
/* Homepage strip figures, computed from the loaded data rather than baked in
   at build time. Keeps the strip working regardless of what build.py emits,
   and it recalculates itself the moment a company is added. */
function coverageStats() {
  const cs = FF_DATA.companies;
  const ups = cs.map(c => c.upside).sort((a, b) => a - b);
  const mid = Math.floor(ups.length / 2);
  const medianUpside = ups.length % 2 ? ups[mid] : (ups[mid - 1] + ups[mid]) / 2;
  return {
    n: cs.length,
    sectors: FF_DATA.sectors.length,
    mcap: (cs.reduce((a, c) => a + c.mcap, 0) / 1000).toFixed(1),
    medianUpside,
    strongBuys: cs.filter(c => c.rating === 'Strong Buy').length,
    buys: cs.filter(c => c.rating === 'Strong Buy' || c.rating === 'Buy').length,
    sells: cs.filter(c => c.rating === 'Sell' || c.rating === 'Reduce').length,
  };
}

/* ============================== HOMEPAGE ==============================
   Top to bottom, one idea per band:
     markets      the indices, oil, gold, the 10-year: what moved today
     hero         what this site is, beside a live company chart
     the library  how the ratings split, under whichever model is selected
     top ideas    most upside / most downside, one table with a switch
     sectors      every sector as a compact tile
     about        who built it and how the model works                    */

/* Keep in step with MARKET in fetch_history.py. */
const MARKETS = [
  { k: '^GSPC',   n: 'S&P 500',        u: 'pts', note: 'The 500 largest US companies, weighted by size.' },
  { k: '^IXIC',   n: 'Nasdaq',         u: 'pts', note: 'Every stock on the Nasdaq exchange; heavy in technology.' },
  { k: '^DJI',    n: 'Dow Jones',      u: 'pts', note: 'Thirty large US companies, weighted by share price.' },
  { k: '^VIX',    n: 'VIX',            u: 'pts', inv: true, note: 'The volatility the options market expects for the S&P 500 over the next 30 days. Higher means more fear.' },
  { k: '^TNX',    n: '10-yr Treasury', u: 'pct', note: 'The ten-year US Treasury yield. Every discount rate in this library starts from it, so when it moves, every fair value moves.' },
  { k: 'BZ=F',    n: 'Brent crude',    u: 'usd', note: 'The global oil benchmark, in dollars a barrel.' },
  { k: 'GC=F',    n: 'Gold',           u: 'usd', note: 'Gold futures, in dollars a troy ounce.' },
  { k: 'BTC-USD', n: 'Bitcoin',        u: 'usd', note: 'Bitcoin in dollars. It trades every day, so its last point can be a weekend.' },
];

function marketRows() {
  const ref = pcParseISO((FF_DATA.meta && FF_DATA.meta.price_date) || '');
  return MARKETS.map(m => {
    const s = typeof hasHistory === 'function' && hasHistory(m.k) ? pcSeries(m.k) : null;
    if (!s || s.closes.length < 2) return null;
    const n = s.closes.length, last = s.closes[n - 1], prev = s.closes[n - 2], when = s.dates[n - 1];
    // a series that stopped updating is hidden rather than shown as today's
    if (ref && (ref - when) / 86400000 > 6) return null;
    return Object.assign({}, m, { s, last, prev, when, chg: last / prev - 1, diff: last - prev });
  }).filter(Boolean);
}

function mktSpark(r) {
  const v = r.s.closes.slice(-23), w = 96, h = 26;
  const lo = Math.min(...v), hi = Math.max(...v), sp = (hi - lo) || 1;
  const pts = v.map((x, i) => `${(i / (v.length - 1) * w).toFixed(1)},${(h - 2 - (x - lo) / sp * (h - 4)).toFixed(1)}`);
  // same colour as the day's change beside it, so a tile never says two things
  const good = (r.chg >= 0) !== !!r.inv;
  return `<svg class="mkt-sp ${good ? 'up' : 'down'}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><path d="M${pts.join(' L')}"/></svg>`;
}

function marketStripHTML() {
  const rows = marketRows();
  if (!rows.length) return '';
  const asof = rows.find(r => r.k === '^GSPC') || rows[0];
  const tiles = rows.map(r => {
    const good = (r.chg >= 0) !== !!r.inv;
    const chg = r.u === 'pct' ? `${r.diff >= 0 ? '+' : '−'}${Math.abs(r.diff * 100).toFixed(Math.abs(r.diff * 100) < 10 ? 1 : 0)} bp` : `${r.chg >= 0 ? '+' : '−'}${Math.abs(r.chg * 100).toFixed(2)}%`;
    return `
      <button type="button" class="mkt-tile" data-mkt="${r.k}" aria-pressed="false" aria-label="${r.n}: ${pcFmtUnit(r.last, r.u)}, ${chg} on the day. Show the chart.">
        <span class="mkt-n">${r.n}</span>
        <span class="mkt-v">${pcFmtUnit(r.last, r.u)}</span>
        <span class="mkt-c ${good ? 'up' : 'down'}">${r.chg >= 0 ? '▲' : '▼'} ${chg}</span>
        ${mktSpark(r)}
      </button>`;
  }).join('');
  return `
  <section class="mkt-band" data-markets>
    <div class="wrap">
      <div class="mkt-head"><span class="mkt-k">Markets</span><span class="mkt-when">close · ${pcFmtDate(asof.when, false)} · tap any to chart it</span></div>
      <div class="mkt-row">${tiles}</div>
      <div class="mkt-panel" hidden></div>
    </div>
  </section>`;
}

function mountMarkets(root) {
  (root || document).querySelectorAll('[data-markets]').forEach(band => {
    if (band._mk) return; band._mk = true;
    const panel = band.querySelector('.mkt-panel');
    band.addEventListener('click', e => {
      const t = e.target.closest('[data-mkt]'), x = e.target.closest('.mkt-x');
      if (x || (t && t.getAttribute('aria-pressed') === 'true')) {
        band.querySelectorAll('[data-mkt]').forEach(b => b.setAttribute('aria-pressed', 'false'));
        panel.hidden = true; panel.innerHTML = '';
        return;
      }
      if (!t) return;
      const m = MARKETS.find(r => r.k === t.dataset.mkt);
      const s = pcSeries(m.k);
      band.querySelectorAll('[data-mkt]').forEach(b => b.setAttribute('aria-pressed', String(b === t)));
      panel.innerHTML = `
        <div class="mkt-ph"><div><b>${m.n}</b><span>${m.note}</span></div>
          <button type="button" class="mkt-x" aria-label="Close the chart">×</button></div>
        ${priceChartSVG(m.k, 0, s.closes[s.closes.length - 1], m.u)}`;
      panel.hidden = false;
      mountPriceCharts(panel);
    });
  });
}

const IDEA_TABS = [['up', 'Most upside'], ['down', 'Most downside'], ['big', 'Largest companies'],
  ...(typeof FF_LBO !== 'undefined' ? [['lbo', 'Buyout targets']] : [])];
function ideaRows(kind) {
  if (kind === 'lbo' && typeof FF_LBO === 'undefined') kind = 'up';
  // Fair values we have little confidence in stay on their own pages, and out
  // of the lists that say "look at this one first".
  const sure = c => typeof trustOf !== 'function' || trustOf(c).conf.level !== 'Low';
  const all = FF_DATA.companies.filter(c => kind === 'big' || (kind === 'lbo' ? lboGap(c) > 0 : (c.fv > 0 && sure(c))));
  const list = kind === 'up' ? [...all].sort((a, b) => b.upside - a.upside)
    : kind === 'down' ? [...all].sort((a, b) => a.upside - b.upside)
    : kind === 'lbo' ? [...all].sort((a, b) => lboGap(b) - lboGap(a))
    : [...all].sort((a, b) => b.mcap - a.mcap);
  // Buyout targets: a private-equity firm could pay more than today's price and still earn 20% a year.
  const sub = c => kind === 'lbo'
    ? `<span title="The most a buyout firm could pay for a 20% return, versus today's price">LBO value ${FMT.pct(lboGap(c), 0)} vs price</span>`
    : fmtSector(c.sec);
  return list.slice(0, 8).map((c, i) => `
    <tr data-route="company" data-ticker="${c.t}">
      <td class="idx hide-sm">${i + 1}</td>
      <td class="tk">${c.t}</td>
      <td title="${escapeHtml(c.n)}">${escapeHtml(shortName(c))}<div class="row-name">${sub(c)}</div></td>
      <td class="num hide-sm">${FMT.usd(c.price)}</td>
      <td class="num hide-sm" style="color:var(--gold-soft)">${fvStr(c.fv)}</td>
      ${upCellHTML(c)}
      <td class="hide-sm"><span class="rating-pill ${ratingClass(c.rating)}">${c.rating}</span></td>
    </tr>`).join('');
}

function mountHomeIdeas(root) {
  (root || document).querySelectorAll('[data-ideas]').forEach(box => {
    if (box._id) return; box._id = true;
    box.querySelector('.pc-ranges').addEventListener('click', e => {
      const b = e.target.closest('[data-idea]');
      if (!b) return;
      box.querySelectorAll('[data-idea]').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', String(x === b)); });
      STATE.homeIdeas = b.dataset.idea;
      const tb = box.querySelector('tbody');
      tb.innerHTML = ideaRows(b.dataset.idea);
      tb.classList.remove('fresh'); void tb.offsetWidth; tb.classList.add('fresh');
    });
  });
}

const RATING_ORDER = ['Strong Buy', 'Buy', 'Hold', 'Reduce', 'Sell'];
function sectorTileHTML(s) {
  const cs = inSector(s.k);
  const ups = cs.filter(c => c.fv > 0).map(c => c.upside).sort((a, b) => a - b);
  const med = ups.length ? (ups.length % 2 ? ups[(ups.length - 1) / 2] : (ups[ups.length / 2 - 1] + ups[ups.length / 2]) / 2) : null;
  const mix = RATING_ORDER.map(r => {
    const n = cs.filter(c => c.rating === r).length;
    return n ? `<i style="flex:${n};background:${ratingColor(r)}" title="${r}: ${n}"></i>` : '';
  }).join('');
  const w = med == null ? 0 : Math.min(1, Math.abs(med) / 0.4) * 50;
  return `
    <div class="st-tile" data-route="sector" data-key="${s.k}" tabindex="0" role="link">
      <div class="st-top"><span class="st-ico">${SECTOR_ICONS[s.k] || ''}</span><span class="st-n">${s.count}</span></div>
      <h3>${s.n}</h3>
      <div class="st-mix" aria-hidden="true">${mix}</div>
      <div class="st-row">
        <span class="st-k">Median upside</span>
        <span class="st-ub" aria-hidden="true"><i class="${med >= 0 ? 'pos' : 'neg'}" data-tw="st-${s.k}" style="${med >= 0 ? 'left:50%' : 'right:50%'};width:${w.toFixed(1)}%"></i></span>
        <span class="st-v ${med == null ? '' : upClass(med)}" data-num="st-${s.k}" data-val="${med}" data-fmt="pct">${med == null ? '—' : FMT.pct(med)}</span>
      </div>
    </div>`;
}

function viewHome() {
  const m = FF_DATA.meta;
  const cov = coverageStats();
  const all = FF_DATA.companies;
  const counts = {}; RATING_ORDER.forEach(r => counts[r] = 0);
  all.forEach(c => counts[c.rating]++);
  const total = all.length;
  const tab = STATE.homeIdeas || 'up';
  const modelWord = MODEL.cur === 'mx' ? 'peer multiples' : 'the DCF';

  const ratingSegs = RATING_ORDER.map(r => `
    <button type="button" class="rb-seg" data-screen-rating="${r}" style="flex:${counts[r] || 0.001};--c:${ratingColor(r)}"
      aria-label="${r}: ${counts[r]} companies. Open them in the screener.">
      ${counts[r] / total > 0.07 ? `<span>${counts[r]}</span>` : ''}</button>`).join('');
  const ratingKey = RATING_ORDER.map(r => `
    <button type="button" class="rb-key" data-screen-rating="${r}"><i style="background:${ratingColor(r)}"></i>${r}<b>${counts[r]}</b></button>`).join('');

  return `
  ${marketStripHTML()}

  <section class="hero hero-split home-hero">
    ${heroFlowSVG()}
    <div class="wrap">
      ${(m.price_lag ?? ((m.price_age_days ?? 0) > 3 ? 2 : 0)) >= 2 ? `
      <div class="comp-note" style="border-left-color:var(--red);margin-bottom:22px">
        <b>Prices are from the ${m.asof} close.</b> The daily update has missed
        ${m.price_lag ?? 'several'} market sessions since then &mdash; every
        valuation below uses those closing prices rather than the latest ones.
      </div>` : ''}
      <div class="hsplit">
        <div class="hero-inner">
          <div class="eyebrow">FreeFlow Finance · Independent Equity Research</div>
          <h1>Two models. ${cov.n} companies. Every fair value built the same way.</h1>
          <p class="lede">A discounted cash flow and a peer-multiples valuation for ${cov.n} of the world's largest and most-talked-about companies, each with its comparables, thesis and target price. One consistent method, so you can actually compare them.</p>
          <div class="hero-cta">
            <button class="btn btn-violet" data-route="screener">${ICN.arrow.replace('currentColor', '#fff')} Screen all ${cov.n}</button>
            <a class="btn btn-ghost" href="#/start">Value one yourself</a>
          </div>
          <div class="hero-kpis">
            <div><b>${cov.n}</b><span>companies</span></div>
            <div><b>$${cov.mcap}T</b><span>market value covered</span></div>
            <div data-kpi="median"><b class="${cov.medianUpside >= 0 ? 'upside-pos' : 'upside-neg'}" data-num="kpi-med" data-val="${cov.medianUpside}" data-fmt="pct">${FMT.pct(cov.medianUpside)}</b><span>median upside</span></div>
          </div>
        </div>
        ${heroFindHTML()}
      </div>
    </div>
  </section>

  ${typeof homeMapHTML === 'function' ? homeMapHTML() : ''}

  ${typeof homeSp500HTML === 'function' ? homeSp500HTML() : ''}

  ${typeof homeStartHTML === 'function' ? homeStartHTML() : ''}

  ${typeof homeQuestionsHTML === 'function' ? homeQuestionsHTML() : ''}

  ${typeof homePlayHTML === 'function' ? homePlayHTML() : ''}

  <section class="home-band">
    <div class="wrap">
      <div class="hb-head">
        <div><div class="eyebrow">The library today</div><h2>How ${total} companies are rated</h2>
          <p class="sub">On the same five-point scale, from the upside under ${modelWord}. Click a rating to see those companies.</p></div>
        <div class="hb-model"><span>Rated with</span>${modelSliderHTML('hdr')}</div>
      </div>
      <div class="rb" role="group" aria-label="Ratings across the library">${ratingSegs}</div>
      <div class="rb-keys">${ratingKey}</div>
    </div>
  </section>

  <section class="home-band">
    <div class="wrap">
      <div class="hb-head">
        <div><div class="eyebrow">Ideas</div><h2>Where the model disagrees with the market</h2>
          <p class="sub">Ranked by the gap between the price and the fair value under ${modelWord}.</p></div>
        <span class="section-link" data-route="screener">Screen all ${cov.n} companies</span>
      </div>
      <div class="ideas" data-ideas>
        <div class="pc-ranges" role="group" aria-label="Which list">
          ${IDEA_TABS.map(([k, l]) => `<button type="button" class="pc-range${k === tab ? ' on' : ''}" data-idea="${k}" aria-pressed="${k === tab}">${l}</button>`).join('')}
        </div>
        <div class="table-wrap">
          <table class="ff-table ideas-table">
            <thead><tr><th class="hide-sm"><span class="sr-only">Rank</span></th><th>Ticker</th><th>Company</th><th class="num hide-sm">Price</th><th class="num hide-sm">Fair value</th><th class="num">Upside</th><th class="hide-sm">Rating</th></tr></thead>
            <tbody>${ideaRows(tab)}</tbody>
          </table>
        </div>
        ${typeof trustOf === 'function' ? `<p class="ideas-note">${all.filter(c => trustOf(c).conf.level === 'Low').length} low-confidence fair values are left out of the upside and downside lists. Each company page explains its own.</p>` : ''}
      </div>
    </div>
  </section>

  ${typeof homeTermHTML === 'function' ? homeTermHTML() : ''}

  <section class="home-band">
    <div class="wrap">
      <div class="hb-head">
        <div><div class="eyebrow">Coverage</div><h2>${cov.sectors} sectors</h2>
          <p class="sub">Each bar is the sector's rating mix; open one for the full sortable list.</p></div>
      </div>
      <div class="st-grid">${FF_DATA.sectors.map(sectorTileHTML).join('')}</div>
    </div>
  </section>

  <section class="home-band">
    <div class="wrap">
      <div class="two-col home-about">
        <div class="card">
          <span class="tag tag-lilac" style="margin-bottom:14px;">About the analyst</span>
          <h2 style="font-size:22px;">Built by a 17-year-old who got a couple of stocks for Christmas.</h2>
          <p>I'm Gabriel Giard, a high school senior. FreeFlow Finance is my attempt to build the kind of coverage a junior analyst at a bank would produce — for anyone to read, whether you know what a discount rate is or you're about to learn.</p>
          <button class="btn btn-ghost" data-route="about">Read the full story ${ICN.arrow}</button>
        </div>
        <div class="card">
          <span class="tag tag-lilac" style="margin-bottom:14px;">Methodology</span>
          <h2 style="font-size:22px;">Same models, every time. On purpose.</h2>
          <p>Every company runs through the identical two-stage discounted cash flow, and a second model values it at the multiples of its closest peers. No cherry-picked assumptions to hit a target: the models decide, then the pages explain what they decided. Flip between the two anywhere on the site.</p>
          <button class="btn btn-ghost" data-route="methodology">See how it works ${ICN.arrow}</button>
        </div>
      </div>
    </div>
  </section>`;
}

/* ====================== HOMEPAGE: COMPANY FINDER ======================
   Beside the headline: a search box for the whole library, with the
   largest names one tap away. Light on purpose; the charts live on the
   company pages. */
function heroFindRow(c) {
  return `
    <a class="hfind-row" href="#/company/${encodeURIComponent(c.t)}">
      <span class="tk">${escapeHtml(c.t)}</span>
      <span class="nm">${escapeHtml(shortName(c))}</span>
      <span class="up ${c.fv > 0 ? upClass(c.upside) : ''}" data-num="hf-${c.t}" data-val="${c.upside}" data-fmt="pct">${c.fv > 0 ? FMT.pct(c.upside) : 'N/M'}</span>
      <span class="dot" style="background:${ratingColor(c.rating)}" title="${c.rating}"></span>
    </a>`;
}
function heroFindDefault() {
  return [...FF_DATA.companies].sort((a, b) => b.mcap - a.mcap).slice(0, 6);
}
function heroFindHTML() {
  return `
  <div class="hfind" data-hfind>
    <label class="hfind-k" for="hfind-q">Look up any of the ${FF_DATA.companies.length} companies</label>
    <div class="hfind-box">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>
      <input id="hfind-q" type="text" autocomplete="off" spellcheck="false" placeholder="Ticker or name, e.g. Apple" aria-describedby="hfind-cap">
    </div>
    <div class="hfind-head"><span id="hfind-cap">Largest companies</span><span>upside · rating</span></div>
    <div class="hfind-list">${heroFindDefault().map(heroFindRow).join('')}</div>
  </div>`;
}
function mountHeroFind(root) {
  (root || document).querySelectorAll('[data-hfind]').forEach(box => {
    if (box._hf) return; box._hf = true;
    const q = box.querySelector('input'), list = box.querySelector('.hfind-list'), cap = box.querySelector('#hfind-cap');
    const show = () => {
      const v = q.value.trim().toLowerCase();
      let hits = v ? searchCompanies(v, 6) : heroFindDefault();
      cap.textContent = v ? (hits.length ? `${hits.length === 6 ? 'Top matches' : 'Matches'}` : `Nothing matches "${q.value.trim()}"`) : 'Largest companies';
      list.innerHTML = hits.map(heroFindRow).join('');
    };
    q.addEventListener('input', show);
    q.addEventListener('keydown', e => {
      const rows = [...list.querySelectorAll('.hfind-row')];
      const i = rows.indexOf(document.activeElement);
      if (e.key === 'Enter' && rows[0]) { e.preventDefault(); rows[0].click(); }
      if (e.key === 'ArrowDown' && rows[0]) { e.preventDefault(); rows[0].focus(); }
    });
    list.addEventListener('keydown', e => {
      const rows = [...list.querySelectorAll('.hfind-row')], i = rows.indexOf(document.activeElement);
      if (e.key === 'ArrowDown' && rows[i + 1]) { e.preventDefault(); rows[i + 1].focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); (rows[i - 1] || q).focus(); }
    });
  });
}

/* ============================ HOMEPAGE HERO ============================ */
/* One company's real price chart against our fair value, beside the
   headline, switchable between the largest names. */

const HF_PICKS = () => [...FF_DATA.companies].filter(c => c.fv > 0)
  .sort((a, b) => b.mcap - a.mcap).slice(0, 6);

function heroFeaturedBody(c) {
  return `
    <div class="hf-head">
      <div class="hf-id">
        <span class="hf-t">${escapeHtml(c.t)}</span>
        <span class="hf-n">${escapeHtml(shortName(c))}</span>
      </div>
      <div class="hf-nums">
        <span class="rating-pill ${ratingClass(c.rating)}">${c.rating}</span>
        <span class="hf-fv">Fair value <b>${fvStr(c.fv)}</b></span>
      </div>
    </div>
    ${priceChartSVG(c.t, c.fv, c.price)}
    <a class="hf-open" href="#/company/${encodeURIComponent(c.t)}">Read the full ${escapeHtml(shortName(c))} valuation</a>`;
}

function heroFeaturedHTML() {
  const picks = HF_PICKS();
  const first = picks[0];
  return `
  <div class="hf" data-hf>
    <div class="hf-tabs" role="tablist" aria-label="Featured company">
      ${picks.map((c, i) => `<button type="button" role="tab" data-hf-t="${escapeHtml(c.t)}" aria-selected="${i === 0}">${escapeHtml(c.t)}</button>`).join('')}
    </div>
    <div class="hf-body" role="tabpanel">${heroFeaturedBody(first)}</div>
  </div>`;
}

function mountHomeHero(root) {
  const r = root || document;
  r.querySelectorAll('[data-hf]').forEach(el => {
    if (el._hf) return; el._hf = true;
    el.querySelectorAll('[data-hf-t]').forEach(btn => btn.addEventListener('click', () => {
      const c = byT(btn.dataset.hfT);
      if (!c) return;
      el.querySelectorAll('[data-hf-t]').forEach(b => b.setAttribute('aria-selected', String(b === btn)));
      const body = el.querySelector('.hf-body');
      body.innerHTML = heroFeaturedBody(c);
      mountPriceCharts(body);
    }));
  });
}

/* Upside with a small bar, for every table: green to the right when the
   price is below fair value, red to the left when it is above. */
function upCellHTML(c) {
  if (!(c.fv > 0)) return `<td class="num up-cell"><span class="ub nm"></span><span class="upside-neg">N/M</span></td>`;
  const w = Math.min(1, Math.abs(c.upside) / 0.6) * 50;
  const side = c.upside >= 0 ? `left:50%;width:${w.toFixed(1)}%` : `right:50%;width:${w.toFixed(1)}%`;
  return `<td class="num up-cell"><span class="ub" aria-hidden="true"><i class="${c.upside >= 0 ? 'pos' : 'neg'}" data-tw="ub-${c.t}" style="${side}"></i></span><span class="${c.fv > 0 ? upClass(c.upside) : ''}" data-num="up-${c.t}" data-val="${c.upside}" data-fmt="pct">${c.fv > 0 ? FMT.pct(c.upside) : 'N/M'}</span></td>`;
}

/* The bear / base / bull range with today's price on it, for the company header. */
function valuationStripHTML(c) {
  const vals = [c.fv_bear, c.fv, c.fv_bull].filter(v => v > 0);
  if (vals.length < 3 || !(c.price > 0)) return '';
  const lo = Math.min(c.fv_bear, c.price) * 0.92, hi = Math.max(c.fv_bull, c.price) * 1.06;
  const P = v => ((v - lo) / (hi - lo) * 100).toFixed(2) + '%';
  const priceInside = c.price >= c.fv_bear && c.price <= c.fv_bull;
  return `
  <div class="vstrip">
    <div class="vs-track" role="img" aria-label="Fair value range: bear ${FMT.usd(c.fv_bear)}, base ${FMT.usd(c.fv)}, bull ${FMT.usd(c.fv_bull)}; price ${FMT.usd(c.price)}">
      <span class="vs-band" data-tw="vs-band" style="left:${P(c.fv_bear)};width:calc(${P(c.fv_bull)} - ${P(c.fv_bear)})"></span>
      <span class="vs-base" data-tw="vs-base" style="left:${P(c.fv)}"></span>
      <span class="vs-price" data-tw="vs-price" style="left:${P(c.price)}"></span>
    </div>
    <div class="vs-cap">${MODEL.cur === 'mx' ? 'At the low to high end of peer multiples' : 'Bear to bull'}: ${FMT.usd(c.fv_bear, 0)} to ${FMT.usd(c.fv_bull, 0)}. The price is ${priceInside ? 'inside' : c.price > c.fv_bull ? 'above' : 'below'} that range.</div>
  </div>`;
}

/* ============================== SECTOR ================================ */
function viewSector(key) {
  const s = sectorMeta(key);
  if (!s) return view404();
  if (!STATE.sectorSort[key]) STATE.sectorSort[key] = { col: 'mcap', dir: -1 };
  if (!STATE.sectorFilter[key]) STATE.sectorFilter[key] = 'all';

  return `
  <section class="co-hero">
    <div class="wrap">
      ${crumbs({ href: '#/', label: 'Home' }, { label: s.n })}
      <div style="display:flex;gap:18px;align-items:flex-start;margin-bottom:10px;">
        <span style="color:var(--lilac);width:40px;height:40px;flex:none;">${SECTOR_ICONS[key]||''}</span>
        <div>
          <h1 style="font-size:32px;margin-bottom:8px;">${s.n}</h1>
          <p style="max-width:640px;font-size:14.5px;">${s.d}</p>
        </div>
      </div>
      ${s.note ? `<div class="comp-note">${s.note}</div>` : ''}
      <div class="stat-grid" style="margin:26px 0 32px;">
        <div class="stat-cell"><div class="label">Companies Covered</div><div class="value">${s.count}</div></div>
        <div class="stat-cell"><div class="label">Combined Market Cap</div><div class="value">$${s.mcap}T</div></div>
        <div class="stat-cell"><div class="label">Median EV / Sales</div><div class="value">${s.med_ev_sales}x</div></div>
        <div class="stat-cell"><div class="label">Median EV / FCF</div><div class="value">${s.med_ev_fcf}x</div></div>
      </div>
    </div>
  </section>
  <section style="padding-top:0;">
    <div class="wrap">
      <div class="pill-row" id="sector-filters" style="margin-bottom:18px;">
        ${['all','Strong Buy','Buy','Hold','Reduce','Sell'].map(r => `<span class="filter-pill ${STATE.sectorFilter[key]===r?'active':''}" data-filter="${r}">${r === 'all' ? 'All ratings' : r}</span>`).join('')}
      </div>
      <div id="sector-table-wrap">${sectorTableHTML(key)}</div>
    </div>
  </section>`;
}

function sectorTableHTML(key) {
  const sort = STATE.sectorSort[key];
  const filter = STATE.sectorFilter[key];
  let rows = inSector(key);
  if (filter !== 'all') rows = rows.filter(c => c.rating === filter);
  const colMap = {
    t: c => c.t, n: c => c.n, price: c => c.price, fv: c => c.fv,
    upside: c => c.upside, mcap: c => c.mcap, ev_sales: c => c.ev_sales, ev_fcf: c => c.ev_fcf,
  };
  rows.sort((a, b) => (colMap[sort.col](a) > colMap[sort.col](b) ? 1 : -1) * sort.dir);
  const cols = [
    ['t', 'Ticker', ''], ['n', 'Company', ''], ['price', 'Price', 'num'],
    ['fv', 'Fair Value', 'num'], ['upside', 'Upside', 'num'], ['mcap', 'Mkt Cap', 'num'],
    ['ev_sales', 'EV/Sales', 'num'], ['ev_fcf', 'EV/FCF', 'num'],
  ];
  const head = cols.map(([k, label, cls]) =>
    `<th class="${cls} ${sort.col === k ? 'sorted' : ''}" data-sort-col="${k}">${label} ${sort.col === k ? (sort.dir === 1 ? '↑' : '↓') : ''}</th>`
  ).join('');
  const body = rows.map(c => `
    <tr data-route="company" data-ticker="${c.t}">
      <td class="tk">${c.t}</td>
      <td title="${escapeHtml(c.n)}">${escapeHtml(shortName(c))}</td>
      <td class="num">${FMT.usd(c.price)}</td>
      <td class="num" style="color:var(--gold-soft)">${fvStr(c.fv)}</td>
      ${upCellHTML(c)}
      <td class="num">${FMT.usdB(c.mcap)}</td>
      <td class="num">${FMT.x(c.ev_sales)}</td>
      <td class="num">${c.ev_fcf > 0 && c.ev_fcf < 999 ? FMT.x(c.ev_fcf) : '—'}</td>
    </tr>`).join('');
  if (!rows.length) return `<div class="empty-state">No companies match that filter in this sector.</div>`;
  return `<div class="table-wrap"><table class="ff-table"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
}

/* ============================== COMPANY ================================ */
const TABS = [
  ['overview', 'Overview'],
  ['model', 'Financial Model'],
  ['financials', 'Financial Analysis'],
  ['dcf', 'DCF & Valuation'],
  ['comps', 'Comparables'],
  ['lbo', 'LBO'],
  ['thesis', 'Thesis & Ratings'],
  ['case', 'Your Case'],
];

function viewCompany(ticker) {
  const c = byT(ticker);
  if (!c) return view404();
  if (!STATE.activeTab[ticker]) STATE.activeTab[ticker] = 'overview';
  // A shared "Your case" link opens on the tab that shows the sender's numbers.
  if (caseDecode(caseQuery())) STATE.activeTab[ticker] = 'case';
  const active = STATE.activeTab[ticker];

  const mx = MODEL.cur === 'mx' && c.mx;
  const MX_LABEL = { model: 'Peer Set', dcf: 'Multiples & Valuation' };
  if (!mx && c.erm) MX_LABEL.dcf = riName(c) + ' Valuation';
  const tabsHTML = TABS.map(([id, label0]) => [id, (mx || (id === 'dcf' && c.erm)) && MX_LABEL[id] ? MX_LABEL[id] : label0]).map(([id, label]) =>
    `<button type="button" role="tab" id="tab-${id}" aria-controls="panel-${id}" aria-selected="${active === id}" tabindex="${active === id ? 0 : -1}" class="co-tab ${active === id ? 'active' : ''}" data-tab="${id}" data-ticker="${ticker}">${label}</button>`
  ).join('');

  const panels = {
    overview: panelOverview(c),
    model: mx ? panelPeerSet(c) : panelModel(c),
    financials: panelFinancials(c),
    dcf: mx ? panelMxValuation(c) : panelDCF(c),
    comps: panelComps(c),
    lbo: typeof FF_LBO !== 'undefined' ? FF_LBO.panelHTML(c) : '',
    thesis: panelThesis(c),
    case: mx ? panelMxCase(c) : panelCase(c),
  };
  const panelsHTML = TABS.map(([id]) =>
    `<div class="co-panel ${active === id ? 'active' : ''}" data-panel="${id}" id="panel-${id}" role="tabpanel" aria-labelledby="tab-${id}">${panels[id]}</div>`
  ).join('');

  return `
  <section class="co-hero">
    <div class="wrap">
      ${crumbs({ href: '#/', label: 'Home' }, { href: '#/sector/' + c.sec, label: fmtSector(c.sec) }, { label: c.t })}
      <div class="co-top">
        <div class="co-id">
          <div class="co-mono">${c.t.length > 5 ? c.t.slice(0,4) : c.t}</div>
          <div>
            <h1 class="co-name">${c.n}</h1>
            <div class="co-sub">
              <span>Listed on <span class="mono">${c.exch}</span>. Based in ${c.hq}, founded ${c.founded}.${c.sp ? ' <a class="co-sp" href="#/sp500">In the S&amp;P 500</a>' : ''}</span>
            </div>
          </div>
        </div>
        <div class="co-price-block">
          <div class="co-price">${FMT.usd(c.price)}<span class="cur"> ${priceDateLabel(c)}</span></div>
          <div class="co-fv-row">
            <span class="rating-pill ${ratingClass(c.rating)}" data-swap="co-rating">${c.rating}</span>
            <span class="co-fv"><small>${MODEL.cur === 'mx' ? 'Multiples' : intrinsicName(c)}</small> <span data-num="co-fv" data-val="${c.fv}" data-fmt="usd">${fvStr(c.fv)}</span></span>
            <span class="co-up ${c.fv > 0 ? upClass(c.upside) : ''}" data-num="co-up" data-val="${c.upside}" data-fmt="pct">${c.fv > 0 ? FMT.pct(c.upside) : '—'}</span>
          </div>
          ${valuationStripHTML(c)}
          ${typeof earnChipHTML === 'function' ? earnChipHTML(c) : ''}
          <div class="co-actions">
          ${typeof FF_ACCT !== 'undefined' ? FF_ACCT.watchBtnHTML(c) : ''}
          ${typeof viewCompare === 'function' ? `<a class="co-share" href="#/compare/${encodeURIComponent(c.t)}" aria-label="Compare ${escapeHtml(c.n)} with another company">
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 4v12M6 4L3 7M6 4l3 3M14 16V4M14 16l-3-3M14 16l3-3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
            <span>Compare</span>
          </a>` : ''}
          ${typeof FF_XLSX !== 'undefined' ? `<button type="button" class="co-share" data-xlsx="${c.t}" aria-label="Excel model: download ${escapeHtml(c.n)} as a workbook">
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 3h8l4 4v10H4zM12 3v4h4M7 10l4 5M11 10l-4 5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/></svg>
            <span>Excel model</span>
          </button>` : ''}
          ${typeof viewTerminal === 'function' ? `<a class="co-share" href="#/terminal/${encodeURIComponent(c.t)}" aria-label="Terminal: open ${escapeHtml(c.n)} in the FreeFlow Terminal">
            <svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2.5" y="3.5" width="15" height="13" rx="2" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M6 8l2.5 2L6 12M10.5 12.5h3.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
            <span>Terminal</span>
          </a>` : ''}
          <button type="button" class="co-share" data-share="${c.t}" aria-label="Share ${c.n}">
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 13V3M6 7l4-4 4 4M4 11v5h12v-5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
            <span>Share</span>
          </button>
          </div>
          ${typeof FF_ACCT !== 'undefined' ? FF_ACCT.watchNoteHTML(c) : ''}
        </div>
      </div>
      ${c.mx ? modelBarHTML(c) : ''}
      <div class="co-tabs" role="tablist" aria-label="Sections of the ${escapeHtml(c.n)} report">${tabsHTML}</div>
    </div>
  </section>
  <section style="padding-top:34px;">
    <div class="wrap">${panelsHTML}</div>
  </section>`;
}

/* Your Case: the visitor's own DCF. The tab carries its own copy of the
   price chart so the fair-value line and gap bracket can follow the
   sliders, while the Overview chart keeps showing the model's view. */
function panelCase(c) {
  return `
  <div style="margin-bottom:18px">${priceChartSVG(c.t, c.fv, c.price)}</div>
  ${caseHTML(c)}
  ${typeof viewBuild === 'function' && c.growth && !c.ri ? `<p class="bd-invite">Want to change every input, year by year? <a class="section-link" href="#/build?t=${encodeURIComponent(c.t)}">Open ${escapeHtml(shortName(c))} in the DCF Builder</a></p>` : ''}`;
}

/* Where the company sits in its sector on one measure, as a small meter. */
function pmHTML(c, k, verb) {
  const p = c.pctl && c.pctl[k];
  if (p == null) return '';
  const n = inSector(c.sec).length - 1;
  return `<div class="pm" title="${verb} ${p}% of the other ${n} ${escapeHtml(fmtSector(c.sec))} companies">
    <span class="pm-t"><i class="grow" style="width:${Math.max(2, p)}%"></i></span><span class="pm-l">${verb} ${p}% of sector</span></div>`;
}

function panelOverview(c) {
  return `
  <div style="margin-bottom:32px">${priceChartSVG(c.t, c.fv, c.price)}</div>
  ${typeof trustPanelHTML === 'function' ? trustPanelHTML(c) : ''}
  ${typeof rtPanelHTML === 'function' ? rtPanelHTML(c) : ''}
  ${typeof labPanelHTML === 'function' ? labPanelHTML(c) : ''}
  ${typeof fxPanelHTML === 'function' ? fxPanelHTML(c) : ''}
  <div class="two-col">
    <div class="prose">
      <h4>Company Overview</h4>
      <p>${c.desc}</p>
      <h4>Revenue Mix</h4>
      ${segBarHTML(c.segs)}
      <h4>Key People &amp; Facts</h4>
      <ul class="bullets cat">
        <li>Chief Executive: <strong style="color:var(--text)">${c.ceo}</strong></li>
        <li>Headquarters: ${c.hq}</li>
        <li>Founded: ${c.founded}</li>
        <li>Primary listing: ${c.exch}</li>
      </ul>
    </div>
    <div>
      <div class="stat-grid" style="grid-template-columns:1fr 1fr;">
        <div class="stat-cell"><div class="label">Market Cap</div><div class="value">${FMT.usdB(c.mcap)}</div></div>
        ${c.ri ? `<div class="stat-cell"><div class="label">Book Value</div><div class="value">${FMT.usdB(c.ri.bv)}</div></div>`
          : `<div class="stat-cell"><div class="label">Enterprise Value</div><div class="value">${FMT.usdB(c.ev_now)}</div></div>`}
        <div class="stat-cell"><div class="label">TTM Revenue</div><div class="value">${FMT.usdB(c.rev)}</div></div>
        ${c.ri ? `<div class="stat-cell"><div class="label">Return on Equity</div><div class="value">${FMT.pctPlain(c.ri.roe0)}</div></div>
        <div class="stat-cell"><div class="label">Price / Book</div><div class="value">${FMT.x(c.pb)}</div></div>
        <div class="stat-cell"><div class="label">Book Value / Share</div><div class="value">${FMT.usd(c.bvps)}</div></div>`
          : `<div class="stat-cell"><div class="label">${c.sec === 'realestate' ? 'AFFO, 2026 Estimate' : 'TTM Free Cash Flow'}</div><div class="value">${FMT.usdB(repFcf(c))}</div>${pmHTML(c, 'm0', 'Margin above')}</div>
        <div class="stat-cell"><div class="label">${c.sec === 'realestate' ? 'AFFO Yield' : 'FCF Yield'}</div><div class="value">${FMT.pctPlain(c.fcf_yield)}</div>${pmHTML(c, 'fcf_yield', 'Higher than')}</div>
        <div class="stat-cell"><div class="label">Net ${c.netdebt>=0?'Debt':'Cash'}</div><div class="value">${FMT.usdB(Math.abs(c.netdebt))}</div></div>`}
        <div class="stat-cell"><div class="label">Shares Out.</div><div class="value">${FMT.num(c.shares,2)}B</div></div>
        <div class="stat-cell"><div class="label">EV / Sales</div><div class="value">${FMT.x(c.ev_sales)}</div>${pmHTML(c, 'ev_sales', 'Pricier than')}</div>
      </div>
    </div>
  </div>`;
}

/* Free cash flow as the company reports it. c.ttm_fcf is the version the model
   values: before interest and after pay in shares (build.py, owner_cash). */
const repFcf = c => c.fcf_rep != null ? c.fcf_rep : c.ttm_fcf;

/* From the cash flow a company reports to the one the model values. */
function cashStepsHTML(c) {
  const b = c.br;
  if (!b || c.ri) return '';
  const re = c.sec === 'realestate', $ = m => (m < 0 ? '−' : '') + FMT.usdB(Math.abs(m * c.rev));
  const act = b.act != null ? b.act : b.rep, keep = b.way === 'keep' && b.act != null;
  const row = (l, m, cls = '', sub = '') => `<div class="cs-row ${cls}"><span>${l}${sub ? `<small>${sub}</small>` : ''}</span><b class="mono">${$(m)}</b><i class="mono">${FMT.pctPlain(m)}</i></div>`;
  const step = (l, m, sub) => `<div class="cs-row step"><span>${l}<small>${sub}</small></span><b class="mono">${m < 0 ? '−' : '+'}${FMT.usdB(Math.abs(m * c.rev))}</b><i class="mono">${m < 0 ? '−' : '+'}${FMT.pctPlain(Math.abs(m))}</i></div>`;
  const notes = [];
  if (keep) notes.push(`${shortName(c)} reports ${FMT.pctPlain(b.act)} of sales as free cash flow, but that is not a guide this year: ${b.why || 'it is distorted'}. We start from ${FMT.pctPlain(b.rep)} instead.`);
  else if (b.way === 'norm' && b.norm != null) notes.push(b.norm > b.rep
    ? `This is unusually low, as it often is during a building boom or a hard year. The model starts here and assumes a recovery to ${FMT.pctPlain(b.norm)}, before these steps, by year five.`
    : `This is unusually high. The model starts here and assumes ${FMT.pctPlain(b.norm)}, before these steps, by year five.`);
  if (re) notes.push('AFFO is the cash left after interest and the upkeep of the buildings. It is our estimate for 2026, from company guidance.');
  if (c.ck && FF_DATA.meta.ck) notes.push(`Revenue, debt${re ? ' and shares' : ', shares and cash flow'} checked against the latest reported figures on ${ffDay(FF_DATA.meta.ck)}.`);
  return `
      <div class="card cash-steps">
        <div class="cs-h"><b>The cash flow we value</b><span>share of sales</span></div>
        ${row(re ? 'Adjusted funds from operations' : keep ? 'Free cash flow we use' : 'Free cash flow reported', b.rep)}
        ${Math.abs(b.int) >= 0.0005 ? step(b.int > 0 ? 'Interest paid, after tax' : 'Interest earned on its cash', b.int,
          b.int > 0 ? 'added back, because the debt itself is subtracted at the end' : 'taken off, because the cash itself is added at the end') : ''}
        ${b.sbc >= 0.0005 ? step('Pay in shares', -b.sbc, 'a real cost that reported cash flow leaves out') : ''}
        ${row('Cash flow the model values', c.m0, 'total')}
        ${notes.map(n => `<p>${n}</p>`).join('')}
      </div>`;
}
function ffDay(iso) {
  const [y, m, d] = String(iso).split('-').map(Number);
  return `${d} ${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m - 1]} ${y}`;
}

function panelModel(c) {
  const rows = c.model.map((r, i) => `
    ${i === 5 ? `<tr class="stage-divider"><td colspan="6" style="color:var(--text-dim);font-size:11px;text-transform:uppercase;letter-spacing:.08em;">Years 6–10 · fade to terminal growth</td></tr>` : ''}
    <tr class="${r.stage === 2 ? 'stage2' : ''}" data-pj-i="${i + 1}">
      <td>Year ${r.y}</td>
      <td>${FMT.usdB(r.rev)}</td>
      <td>${FMT.pct(r.growth)}</td>
      <td>${FMT.pctPlain(r.margin)}</td>
      <td>${FMT.usdB(r.fcf)}</td>
      <td>${FMT.usdB(r.pv)}</td>
    </tr>`).join('');
  return `
  <div class="two-col">
    <div>
      <h4 style="font-family:var(--font-display);font-size:19px;font-weight:400;color:var(--text);letter-spacing:-.01em;margin-bottom:12px;">Revenue &amp; Free Cash Flow Projection</h4>
      ${projChartHTML(c)}
      <div class="table-wrap" style="margin-top:18px;">
        <table class="ff-table model-table">
          <thead><tr><th>Period</th><th>Revenue</th><th>Growth</th><th>Cash Margin</th><th>Free Cash Flow</th><th>PV of FCF</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
      <p style="font-size:11.5px;color:var(--text-dim);margin-top:14px;">Years 1–5 use our explicit growth and margin assumptions for ${shortName(c)}. Years 6–10 fade growth in a straight line toward the ${FMT.pctPlain(c.tg)} terminal rate — this is standard analyst practice and avoids the common mistake of jumping straight from a high growth rate to a low perpetual one.</p>
    </div>
    <div>
      <div class="card" style="margin-bottom:16px;">
        <div class="label" style="font-size:12px;color:var(--text-muted);letter-spacing:.01em;margin-bottom:14px;">Model Assumptions</div>
        <div class="score-row" style="grid-template-columns:1fr auto;"><span class="label">Discount rate (WACC)</span><span class="n" style="font-size:14px;color:var(--text)">${FMT.pctPlain(c.wacc)}</span></div>
        <div class="score-row" style="grid-template-columns:1fr auto;"><span class="label">Terminal growth rate</span><span class="n" style="font-size:14px;color:var(--text)">${FMT.pctPlain(c.tg)}</span></div>
        <div class="score-row" style="grid-template-columns:1fr auto;"><span class="label">5-yr revenue CAGR</span><span class="n" style="font-size:14px;color:var(--text)">${FMT.pct(c.cagr5)}</span></div>
        <div class="score-row" style="grid-template-columns:1fr auto;"><span class="label">Cash margin today</span><span class="n" style="font-size:14px;color:var(--text)">${FMT.pctPlain(c.m0)}</span></div>
        <div class="score-row" style="grid-template-columns:1fr auto;"><span class="label">Cash margin in year 5</span><span class="n" style="font-size:14px;color:var(--text)">${FMT.pctPlain(c.m1)}</span></div>
        <div class="score-row" style="grid-template-columns:1fr auto;"><span class="label">Implied Year-5 revenue</span><span class="n" style="font-size:14px;color:var(--text)">${FMT.usdB(c.rev5)}</span></div>
      </div>
      ${cashStepsHTML(c)}
      <p style="font-size:12px;color:var(--text-dim);">The discount rate approximates ${shortName(c)}'s weighted average cost of capital — higher for smaller, riskier, or more cyclical businesses, lower for stable cash generators. It is the single most sensitive input in any DCF; see the sensitivity grid on the DCF tab.</p>
    </div>
  </div>`;
}

function panelDCF(c) {
  if (c.erm) return panelExcessReturn(c);
  return `
  <div class="two-col">
    <div>
      <h4 style="font-family:var(--font-display);font-size:19px;font-weight:400;color:var(--text);letter-spacing:-.01em;margin-bottom:16px;">Discounted Cash Flow Build-Up</h4>
      <div class="card">${dcfWaterfallHTML(c.dcf, c.shares, dcfOf(c).fv)}</div>
      <h4 style="font-family:var(--font-display);font-size:19px;font-weight:400;color:var(--text);letter-spacing:-.01em;margin:28px 0 14px;">Sensitivity: Fair Value by WACC &amp; Terminal Growth</h4>
      <div class="table-wrap" style="padding:18px;">${sensitivityGridHTML(c.grid, c.price)}</div>
      <p style="font-size:11.5px;color:var(--text-dim);margin-top:12px;">Green cells sit above the current share price of ${FMT.usd(c.price)}; red cells sit below it. Small changes to either input move the fair value a lot — that sensitivity is the honest reason no DCF should be read as a precise number.</p>
      ${growthMarginGridHTML(c)}
    </div>
    <div>
      <div class="card" style="margin-bottom:16px;">
        <div class="label" style="font-size:12px;color:var(--text-muted);letter-spacing:.01em;margin-bottom:16px;">Target Price</div>
        <div style="font-family:var(--font-mono);font-size:38px;color:var(--gold-soft);line-height:1;" data-num="dcf-fv" data-val="${c.fv}" data-fmt="usd">${fvStr(c.fv)}</div>
        <div style="margin-top:10px;"><span class="rating-pill ${ratingClass(c.rating)}">${c.rating}</span> <span class="mono ${c.fv > 0 ? upClass(c.upside) : ''}" style="margin-left:10px;font-size:13px;">${c.fv > 0 ? FMT.pct(c.upside) : '—'} vs current price</span></div>
      </div>
      <h4 style="font-family:var(--font-display);font-size:19px;font-weight:400;color:var(--text);letter-spacing:-.01em;margin-bottom:14px;">Bear / Base / Bull Range</h4>
      <div class="card">
        ${(c.fv_bear <= 0 && c.fv <= 0 && c.fv_bull <= 0)
          ? `<p style="font-size:13px;color:var(--text-muted);margin-bottom:16px;">Every scenario here — bear, base, and even bull — comes out at or below zero, so a visual range bar against the ${FMT.usd(c.price)} current price would just be three overlapping points miles from the mark. That's the finding: on a conventional cash-flow basis, we can't construct a scenario where the operating business justifies the current price.</p>`
          : rangeBarHTML(c.fv_bear, c.fv, c.fv_bull, c.price)}
        <div class="stat-grid" style="grid-template-columns:1fr 1fr 1fr;margin-top:4px;">
          <div class="stat-cell" style="padding:14px;"><div class="label">Bear</div><div class="value" style="font-size:16px;">${fvStr(c.fv_bear)}</div><div class="sub ${upClass(c.up_bear)}">${FMT.pct(c.up_bear)}</div></div>
          <div class="stat-cell" style="padding:14px;"><div class="label">Base</div><div class="value" style="font-size:16px;color:var(--gold-soft);">${fvStr(c.fv)}</div><div class="sub ${upClass(c.upside)}">${FMT.pct(c.upside)}</div></div>
          <div class="stat-cell" style="padding:14px;"><div class="label">Bull</div><div class="value" style="font-size:16px;">${fvStr(c.fv_bull)}</div><div class="sub ${upClass(c.up_bull)}">${FMT.pct(c.up_bull)}</div></div>
        </div>
      </div>
      ${dcfChecksHTML(c)}
      ${xlsxCardHTML(c)}
    </div>
  </div>`;
}


/* ===================== banks and insurers: excess return ================ */
const H4 = 'font-family:var(--font-display);font-size:19px;font-weight:400;color:var(--text);letter-spacing:-.01em;';

function ermBridgeHTML(c) {
  const e = c.erm, line = (label, v, strong, dim) => `
    <div class="erm-line${strong ? ' strong' : ''}${dim ? ' dim' : ''}"><span>${label}</span><span class="mono">${v}</span></div>`;
  const parts = [
    { label: 'Book value today', val: e.bv, color: 'var(--violet-700)' },
    { label: 'PV of excess returns, years 1–10', val: e.pv_ri, color: 'var(--violet-500)' },
    { label: 'PV of excess returns after year 10', val: e.pv_tv, color: 'var(--lilac)' },
  ];
  const max = Math.max(...parts.map(p => Math.abs(p.val)), e.equity, 1e-9);
  const bars = parts.map(p => `
    <div class="erm-bar">
      <div class="erm-bar-h"><span>${p.label}</span><span class="mono">${p.val < 0 ? '−' : ''}${FMT.usdB(Math.abs(p.val))}</span></div>
      <div class="erm-track"><div class="grow${p.val < 0 ? ' neg' : ''}" style="width:${(Math.abs(p.val) / max * 100).toFixed(1)}%;background:${p.val < 0 ? 'var(--red)' : p.color}"></div></div>
    </div>`).join('');
  return `${bars}
    ${line('Equity value', FMT.usdB(e.equity), true)}
    ${line('÷ Shares outstanding', FMT.num(c.shares, 2) + 'B', false, true)}
    <div class="erm-line fv"><span>Fair value per share</span><span class="mono">${fvStr(c.fv)}</span></div>
    <div class="erm-pb">
      <div><span>Book value per share</span><b>${FMT.usd(c.bvps)}</b></div>
      <div><span>Fair price-to-book</span><b>${FMT.x(e.pb_fair)}</b></div>
      <div><span>Market price-to-book</span><b>${FMT.x(c.pb)}</b></div>
    </div>`;
}

function ermTableHTML(c) {
  const e = c.erm, pc = v => (v * 100).toFixed(1) + '%';
  const rows = e.rows.map(r => `
    <tr class="${r.stage === 2 ? 'fade' : ''}">
      <td>${r.y}</td><td>${FMT.usdB(r.bv)}</td>
      <td>${pc(r.roe)} <small class="${r.roe - e.ke >= 0 ? 'up' : 'down'}">${(r.roe - e.ke >= 0 ? '+' : '−') + (Math.abs(r.roe - e.ke) * 100).toFixed(1)}</small></td>
      <td>${r.ri < 0 ? '−' : ''}${FMT.usdB(Math.abs(r.ri))}</td><td>${r.pv < 0 ? '−' : ''}${FMT.usdB(Math.abs(r.pv))}</td>
    </tr>`).join('');
  return `<div class="table-wrap erm-table"><table class="ff-table">
    <thead><tr><th>Year</th><th>Book value</th><th>ROE <small>vs ${pc(e.ke)}</small></th><th>Excess return</th><th>Present value</th></tr></thead>
    <tbody>${rows}</tbody></table></div>`;
}

function ermChecks(c) {
  const e = c.erm, r = c.ri, out = [];
  const spread = r.roe1 - e.ke;
  out.push(spread >= 0
    ? { ok: true, k: 'Return vs cost of equity', v: `+${(spread * 100).toFixed(1)} pts`,
        t: `The model has ${shortName(c)} earning ${FMT.pctPlain(r.roe1)} on equity from year 5, above the ${FMT.pctPlain(e.ke)} shareholders require, so it is worth more than its book value.` }
    : { ok: false, k: 'Return vs cost of equity', v: `−${(Math.abs(spread) * 100).toFixed(1)} pts`,
        t: `A ${FMT.pctPlain(r.roe1)} return on equity is below the ${FMT.pctPlain(e.ke)} shareholders require, so each year destroys a little value and the shares are worth less than book value.` });
  const fromBook = e.equity > 0 ? e.bv / e.equity : 0;
  out.push({ ok: true, info: true, k: 'Value already on the balance sheet', v: FMT.pctPlain(Math.min(fromBook, 9.99), 0),
    t: `The share of the fair value that is simply today's book value. The rest is the excess return the model expects. ${r.kind === 'utility' ? 'Utilities' : 'Banks'} are usually 50–90% book; a low share means the value leans on future returns.` });
  if (e.tv_share > 0.5) out.push({ ok: false, k: 'Value after year 10', v: FMT.pctPlain(e.tv_share, 0),
    t: 'More than half the value comes from excess returns after year 10, which depends on the return on equity staying high for decades.' });
  const roeMove = r.roe1 - r.roe0;
  if (Math.abs(roeMove) >= 0.03) out.push({ ok: false, k: 'Return on equity path', v: `${FMT.pctPlain(r.roe0)} → ${FMT.pctPlain(r.roe1)}`,
    t: roeMove > 0 ? 'The model assumes a clear improvement in profitability. That is the assumption to test first.' : 'The model assumes today\'s returns come down, as unusually strong years usually do.' });
  out.push(c.tg > 0.035
    ? { ok: false, k: 'Long-term growth', v: FMT.pctPlain(c.tg), t: 'Above 3.5% a year forever is faster than the economy can grow for long.' }
    : { ok: true, k: 'Long-term growth', v: FMT.pctPlain(c.tg), t: 'At or below long-run economic growth.' });
  return out;
}

function panelExcessReturn(c) {
  const e = c.erm, r = c.ri;
  const kind = riKind(c), util = kind === 'utility';
  const g = e.grid;
  const flags = ermChecks(c), nflag = flags.filter(x => !x.ok).length;
  const cf = c.cf || {};
  return `
  <div class="erm-intro card">
    <b>How ${util ? 'a regulated utility' : kind === 'insurer' ? 'an insurer' : 'a bank'} is valued here.</b> ${util
      ? 'A cash-flow DCF does not work for a regulated utility. It spends more than it earns for decades, on lines and plants the regulator then lets it earn a return on, so its free cash flow is negative by design.'
      : `A cash-flow DCF does not work for ${kind === 'insurer' ? 'an insurer' : 'a bank'}: ${kind === 'bank' ? 'deposits and loans are the business itself, not its financing' : 'the float it invests is the business itself, not its financing'}, so there is no meaningful “free cash flow”.`}
    What matters is how much it earns on its shareholders' money. We start from book value, the shareholders' equity on the balance sheet, and add the present value of every future year's <i>excess return</i>: return on equity above the ${FMT.pctPlain(e.ke)} shareholders require.
    ${kind === 'insurer' ? 'An insurer' : util ? 'A utility' : 'A bank'} that earns exactly its cost of equity is worth its book value.
  </div>
  <div class="two-col">
    <div>
      <h4 style="${H4}margin-bottom:16px;">Excess Return Build-Up</h4>
      <div class="card">${ermBridgeHTML(c)}</div>
      <h4 style="${H4}margin:28px 0 14px;">Return on Equity, Year by Year</h4>
      ${ermTableHTML(c)}
      <p class="erm-note">Return on equity moves from ${FMT.pctPlain(r.roe0)} today to ${FMT.pctPlain(r.roe1)} by year 5 and holds. Each year ${FMT.pctPlain(1 - r.pay, 0)} of profit stays in the business and builds book value; the other ${FMT.pctPlain(r.pay, 0)} goes to shareholders ${util ? 'as dividends, less the new shares it sells to help pay for building' : 'as dividends and buybacks'}. After year 10 the excess return grows at ${FMT.pctPlain(c.tg)} a year.</p>
      <h4 style="${H4}margin:28px 0 14px;">Sensitivity: Fair Value by Cost of Equity &amp; Return on Equity</h4>
      <div class="table-wrap" style="padding:18px;">${sensitivityGridHTML({ waccs: g.kes, tgs: g.roes, values: g.values }, c.price, {
        corner: 'Cost of equity ↓ / ROE →', rn: 'cost of equity', cn: 'year-5 return on equity', base: 'the model' })}</div>
      <p style="font-size:11.5px;color:var(--text-dim);margin-top:12px;">Green cells sit above today's ${FMT.usd(c.price)}, red below. For ${kind === 'insurer' ? 'an insurer' : 'a ' + kind} the two numbers that matter are the return it earns and the return its owners demand; a point on either moves the value a lot.</p>
    </div>
    <div>
      <div class="card" style="margin-bottom:16px;">
        <div class="label" style="font-size:12px;color:var(--text-muted);letter-spacing:.01em;margin-bottom:16px;">Target Price · excess-return model</div>
        <div style="font-family:var(--font-mono);font-size:38px;color:var(--gold-soft);line-height:1;" data-num="dcf-fv" data-val="${c.fv}" data-fmt="usd">${fvStr(c.fv)}</div>
        <div style="margin-top:10px;"><span class="rating-pill ${ratingClass(c.rating)}">${c.rating}</span> <span class="mono ${c.fv > 0 ? upClass(c.upside) : ''}" style="margin-left:10px;font-size:13px;">${c.fv > 0 ? FMT.pct(c.upside) : '—'} vs current price</span></div>
      </div>
      <h4 style="${H4}margin-bottom:14px;">Bear / Base / Bull Range</h4>
      <div class="card">
        ${rangeBarHTML(c.fv_bear, c.fv, c.fv_bull, c.price)}
        <div class="stat-grid" style="grid-template-columns:1fr 1fr 1fr;margin-top:4px;">
          <div class="stat-cell" style="padding:14px;"><div class="label">Bear</div><div class="value" style="font-size:16px;">${fvStr(c.fv_bear)}</div><div class="sub ${upClass(c.up_bear)}">${FMT.pct(c.up_bear)}</div></div>
          <div class="stat-cell" style="padding:14px;"><div class="label">Base</div><div class="value" style="font-size:16px;color:var(--gold-soft);">${fvStr(c.fv)}</div><div class="sub ${upClass(c.upside)}">${FMT.pct(c.upside)}</div></div>
          <div class="stat-cell" style="padding:14px;"><div class="label">Bull</div><div class="value" style="font-size:16px;">${fvStr(c.fv_bull)}</div><div class="sub ${upClass(c.up_bull)}">${FMT.pct(c.up_bull)}</div></div>
        </div>
        <p style="font-size:11.5px;color:var(--text-dim);margin-top:12px;">Bear: return on equity 2 points lower and a cost of equity half a point higher. Bull: the reverse.</p>
      </div>
      <h4 style="${H4}margin:28px 0 14px;">Model Checks</h4>
      <div class="card chk">
        <p class="chk-lede">${nflag ? `${nflag} thing${nflag > 1 ? 's' : ''} to keep in mind when reading this valuation.` : 'This valuation passes the standard checks for ' + (kind === 'insurer' ? 'an insurer' : 'a ' + kind) + '.'}</p>
        <ul class="chk-list">${flags.map(x => `
          <li class="${x.info ? 'info' : x.ok ? 'ok' : 'flag'}">
            <span class="chk-ico" aria-hidden="true">${x.info ? 'i' : x.ok ? '✓' : '!'}</span>
            <div><div class="chk-h"><b>${x.k}</b><span class="mono">${x.v}</span></div><p>${x.t}</p></div>
          </li>`).join('')}
        </ul>
      </div>
      <details class="card erm-cross">
        <summary><span>Cash-flow DCF cross-check</span><b class="mono">${fvStr(cf.fv)}</b></summary>
        <p>${util
          ? `The ten-year DCF run only on the cash paid out to shareholders, growing with the business, gives ${fvStr(cf.fv)} (${escapeHtml(cf.rating || '')}).`
          : `The standard ten-year DCF run on net revenue and distributable income gives ${fvStr(cf.fv)} (${escapeHtml(cf.rating || '')}). It ignores that a growing ${kind} has to keep part of its profit to grow its balance sheet, which is why it usually comes out higher.`} It is shown only as a cross-check; the rating uses the excess-return model.</p>
        ${dcfWaterfallHTML(c.dcf, c.shares, dcfOf(c).fv)}
      </details>
      ${xlsxCardHTML(c)}
    </div>
  </div>`;
}

/* Second sensitivity table: the two operating assumptions that matter most,
   revenue growth (moved in every year) against the year-5 cash margin. Every
   cell reruns the full ten-year DCF in the browser with the site's own
   engine, so the centre is the model's value to the cent. */
function growthMarginGrid(c) {
  if (typeof FF_ENGINE === 'undefined') return null;
  const dgs = [-0.04, -0.02, 0, 0.02, 0.04], dms = [-0.04, -0.02, 0, 0.02, 0.04];
  const values = dgs.map(dg => dms.map(dm => +FF_ENGINE.dcf(c.rev, c.growth.map(g => g + dg), c.m0, c.m1 + dm,
    c.wacc, c.tg, c.netdebt, c.shares).perShare.toFixed(2)));
  return { waccs: dgs.map(x => x * 100), tgs: dms.map(dm => (c.m1 + dm) * 100), values };
}

function growthMarginGridHTML(c) {
  const g = growthMarginGrid(c);
  if (!g) return '';
  const pts = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(0) + ' pts';
  return `
      <h4 style="font-family:var(--font-display);font-size:19px;font-weight:400;color:var(--text);letter-spacing:-.01em;margin:28px 0 14px;">Sensitivity: Fair Value by Growth &amp; Cash Margin</h4>
      <div class="table-wrap" style="padding:18px;">${sensitivityGridHTML(g, c.price, {
        corner: 'Growth ↓ / margin →', row: pts, col: v => v.toFixed(1) + '%',
        rn: 'growth', cn: 'year-5 cash margin', base: 'the model' })}</div>
      <p style="font-size:11.5px;color:var(--text-dim);margin-top:12px;">Rows move revenue growth in every forecast year by up to four points either way; columns set the free cash flow margin reached in year 5. The first grid tests the discount rate, this one tests the business.</p>`;
}

/* The checks a reviewer runs on any DCF before trusting it, drawn from
   standard banking practice: how much of the value sits beyond the forecast,
   whether long-run growth is plausible, what exit multiple the terminal
   value implies, what the discount rate implies at today's interest rates,
   and how much debt stands between the business and the shares. */
function dcfChecks(c) {
  const out = [];
  const d = c.dcf || {}, last = (c.model || [])[c.model.length - 1] || {};
  const s = sectorMeta(c.sec) || {};
  const tv = d.tv_share;
  if (d.ev > 0 && tv != null) {
    if (tv > 1) out.push({ ok: false, k: 'Value beyond year 10', v: 'all of it',
      t: 'The first ten years use more cash than they make, so the whole value rests on the long-run assumptions. Read the sensitivity grids before the headline number.' });
    else if (tv > 0.75) out.push({ ok: false, k: 'Value beyond year 10', v: FMT.pctPlain(tv, 0),
      t: 'Above the 50–75% that is usual, so the value leans heavily on the long-run assumptions. Treat the headline number with extra care.' });
    else if (tv < 0.40) out.push({ ok: true, k: 'Value beyond year 10', v: FMT.pctPlain(tv, 0),
      t: 'Below the usual 50–75%: the next ten years of cash do most of the work, which is common at a cyclical high. Check the near-term margins.' });
    else out.push({ ok: true, k: 'Value beyond year 10', v: FMT.pctPlain(tv, 0), t: 'Inside the usual 50–75% range for a ten-year model.' });
  }
  out.push(c.tg > 0.035
    ? { ok: false, k: 'Terminal growth', v: FMT.pctPlain(c.tg), t: 'Above 3.5% a year forever, faster than the economy can grow for long. Most analysts stay at or below 3%.' }
    : { ok: true, k: 'Terminal growth', v: FMT.pctPlain(c.tg), t: c.tg > 0.03 ? 'At the top of the usual range; at or below 3% is the norm.' : 'At or below long-run economic growth, as it should be.' });
  if (last.fcf > 0 && d.tv > 0) {
    const mult = d.tv / last.fcf, med = s.med_ev_fcf;
    const rich = med > 0 && mult > med;
    out.push({ ok: !rich, k: 'Implied exit multiple', v: FMT.x(mult),
      t: med > 0 ? `The terminal value equals ${FMT.x(mult)} year-10 free cash flow; the sector trades at ${FMT.x(med)} today.${rich ? ' The model assumes it stays priced richly in ten years.' : ' A cautious exit, as a mature business should be.'}` : `The terminal value equals ${FMT.x(mult)} year-10 free cash flow.` });
  } else if (last.fcf <= 0) {
    out.push({ ok: false, k: 'Cash flow in year 10', v: 'negative', t: 'Still burning cash at the end of the forecast, so no terminal value can be supported.' });
  }
  if (typeof FF_XLSX !== 'undefined') {
    const rf = FF_XLSX.RF, erp = 0.055, kd = (rf + 0.015) * 0.79;
    const mc = c.price * c.shares, nd = Math.max(c.netdebt, 0), we = mc / (mc + nd), wd = 1 - we;
    const beta = ((c.wacc - wd * kd) / we - rf) / erp;
    const rank = FF_DATA.companies.filter(x => x.wacc < c.wacc).length + 1;
    out.push({ ok: true, info: true, k: 'Discount rate', v: FMT.pctPlain(c.wacc),
      t: `Lower than ${Math.round((1 - rank / FF_DATA.companies.length) * 100)}% of the library. At today's ${FMT.pctPlain(rf, 2)} 10-year Treasury yield and a 5.5% equity premium it implies a beta of ${beta.toFixed(2)} (the market is 1.0). The Excel model lets you swap in a measured beta.` });
  }
  if (d.equity <= 0) out.push({ ok: false, k: 'Debt', v: 'exceeds value', t: 'Net debt is larger than the value of the business\'s cash flows, so the cash-flow model leaves nothing for shareholders.' });
  else if (d.ev > 0 && c.netdebt / d.ev > 0.5) out.push({ ok: false, k: 'Debt', v: FMT.pctPlain(c.netdebt / d.ev, 0) + ' of value',
    t: 'Debt takes more than half of the business value, so a small change in the business swings the share value a lot.' });
  return out;
}

function dcfChecksHTML(c) {
  const list = dcfChecks(c);
  if (!list.length) return '';
  const flags = list.filter(x => !x.ok).length;
  return `
      <h4 style="font-family:var(--font-display);font-size:19px;font-weight:400;color:var(--text);letter-spacing:-.01em;margin:28px 0 14px;">Model Checks</h4>
      <div class="card chk">
        <p class="chk-lede">${flags ? `${flags} thing${flags > 1 ? 's' : ''} to keep in mind when reading this valuation.` : 'This valuation passes the standard checks an analyst would run.'}</p>
        <ul class="chk-list">${list.map(x => `
          <li class="${x.info ? 'info' : x.ok ? 'ok' : 'flag'}">
            <span class="chk-ico" aria-hidden="true">${x.info ? 'i' : x.ok ? '✓' : '!'}</span>
            <div><div class="chk-h"><b>${x.k}</b><span class="mono">${x.v}</span></div><p>${x.t}</p></div>
          </li>`).join('')}
        </ul>
      </div>`;
}

function xlLbo(c) { return typeof FF_LBO !== 'undefined' && FF_LBO.applicable(c).ok; }
function xlsxCardHTML(c) {
  if (typeof FF_XLSX === 'undefined') return '';
  return `
      <div class="card xl-card">
        <div class="xl-h"><b>Take the model with you</b><span>Excel · ${c.ri ? 6 : 5 + (xlLbo(c) ? 1 : 0)} sheets</span></div>
        <p>${c.ri ? `The ${riKind(c)} model in live formulas (book value, return on equity, the excess-return projection and a sensitivity table), plus the cash-flow DCF cross-check, ` : 'The same DCF in live formulas: '} bear, base and bull cases with a switch, the ten-year projection, sensitivity tables, a CAPM check on the discount rate${xlLbo(c) ? ', a leveraged-buyout model with a debt schedule and IRR,' : ''} and the peer comparison with quartiles. Change any blue cell and everything updates.</p>
        <button type="button" class="btn btn-violet" data-xlsx="${c.t}"><span>Download ${escapeHtml(c.t)} model (.xlsx)</span></button>
      </div>`;
}

/* A short summary of the multiples value; the full working is on the
   Multiples & Valuation tab when the switch is set to peer multiples. */
function multiplesHTML(c) {
  const m = c.mx;
  if (!m) return '';
  const meaningful = m.fv > 0;
  return `
    <div class="card mx-card">
      <div class="mx-head">
        <div>
          <div class="mx-k">Value at peer multiples</div>
          <div class="mx-v">${meaningful ? FMT.usd(m.fv) : 'N/M'}</div>
          <div class="mx-s">${meaningful ? `${FMT.pct(m.upside)} vs. ${FMT.usd(c.price)} · range ${FMT.usd(m.fv_bear)} to ${FMT.usd(m.fv_bull)}` : ''}</div>
        </div>
        <div class="mx-vs">
          <div><span>${intrinsicName(c)}</span><b>${fvStr(dcfOf(c).fv)}</b></div>
          <div><span>Peer multiples</span><b>${meaningful ? FMT.usd(m.fv) : 'N/M'}</b></div>
        </div>
      </div>
      <p class="mx-how">${m.methods.map(x => `${x.k} ${FMT.x(x.med)}`).join(', ')}, blended ${m.methods.map(x => Math.round(x.w * 100) + '%').join(' / ')}.
        ${MODEL.cur === 'mx' ? 'The full working is on the Multiples &amp; Valuation tab.' : 'Flip the switch above to peer multiples to see the full working.'}</p>
    </div>`;
}

function panelComps(c) {
  const s = sectorMeta(c.sec);
  const peers = c.peers.map(t => byT(t)).filter(Boolean);
  const eq = FF_MX.eq(c), soft = c.sec === 'software';
  // Following standard comps practice: size, growth and margin first, then the
  // multiples, then the peers' quartiles so the subject can be placed among them.
  const sales = p => eq ? (p.rev > 0 ? p.mcap / p.rev : null) : (p.ev_sales > 0 ? p.ev_sales : null);
  const cash = p => eq ? (p.ttm_fcf > 0 ? p.mcap / p.ttm_fcf : null) : (p.ev_fcf > 0 && p.ev_fcf < 999 ? p.ev_fcf : null);
  const cols = [
    { h: 'Market value', f: p => p.mcap, fmt: v => FMT.usdB(v), stat: false },
    { h: '5-yr growth', f: p => p.cagr5, fmt: v => FMT.pct(v), stat: true },
    { h: 'Cash margin', f: p => p.m0, fmt: v => FMT.pctPlain(v), stat: true },
    ...(soft ? [{ h: 'Rule of 40', f: p => p.cagr5 + p.m0, fmt: v => FMT.pctPlain(v), stat: true }] : []),
    { h: eq ? 'P/Sales' : 'EV/Sales', f: sales, fmt: v => FMT.x(v), stat: true },
    { h: eq ? 'P/FCF' : 'EV/FCF', f: cash, fmt: v => FMT.x(v), stat: true },
    { h: 'FCF yield', f: p => p.fcf_yield, fmt: v => FMT.pctPlain(v), stat: true },
  ];
  const q = (vals, p) => {               // inclusive quartile, as Excel's QUARTILE
    const v = vals.filter(x => x != null && isFinite(x)).sort((a, b) => a - b);
    if (!v.length) return null;
    const h = (v.length - 1) * p, lo = Math.floor(h);
    return v[lo] + (v[Math.min(lo + 1, v.length - 1)] - v[lo]) * (h - lo);
  };
  const cell = (col, v) => `<td class="num">${v == null ? '<span class="cmp-na">n/m</span>' : col.fmt(v)}</td>`;
  const row = p => `
    <tr ${p.t !== c.t ? `data-route="company" data-ticker="${p.t}"` : 'class="cps-me"'}>
      <td class="tk">${p.t}${p.t === c.t ? ' <span class="tag tag-lilac" style="margin-left:6px;">this page</span>' : ''}</td>
      <td title="${escapeHtml(p.n)}">${escapeHtml(shortName(p))}</td>
      ${cols.map(col => cell(col, col.f(p))).join('')}
    </tr>`;
  const statRow = (label, pp) => `
    <tr class="cps-stat"><td></td><td>${label}</td>
      ${cols.map(col => col.stat ? cell(col, q(peers.map(col.f), pp)) : '<td></td>').join('')}
    </tr>`;
  // where the subject sits on its peers' cash multiple
  const own = cash(c), qs = [0.25, 0.5, 0.75].map(pp => q(peers.map(cash), pp));
  let where = '';
  if (own != null && qs[1] != null) {
    const pos = own < qs[0] ? 'below the peers\' 25th percentile, the cheap end of the group'
      : own < qs[1] ? 'between the 25th percentile and the median'
      : own <= qs[2] ? 'between the median and the 75th percentile'
      : 'above the peers\' 75th percentile, the expensive end of the group';
    where = `<p class="cps-where">On ${eq ? 'price' : 'enterprise value'} to free cash flow, ${c.t} trades at ${FMT.x(own)}, ${pos} (peer median ${FMT.x(qs[1])}).</p>`;
  } else if (own == null) {
    where = `<p class="cps-where">${c.t} has no positive free cash flow yet, so its cash multiple is not meaningful; compare it on ${eq ? 'price' : 'EV'} to sales instead.</p>`;
  }
  return `
  <div class="prose">
    ${multiplesHTML(c)}
    <h4>Comparable companies</h4>
    <p>The ${s.n} companies most like ${shortName(c)} on size, growth, cash margin and leverage. Their multiples set the value above. ${eq ? 'Banks and insurers are compared on price rather than enterprise value, because debt is part of how they operate.' : ''}</p>
    ${s.note ? `<div class="comp-note">${s.note}</div>` : ''}
    ${where}
    <div class="table-wrap">
      <table class="ff-table cps">
        <thead><tr><th>Ticker</th><th>Company</th>${cols.map(col => `<th class="num">${col.h}</th>`).join('')}</tr></thead>
        <tbody>${row(c)}${peers.map(row).join('')}
          <tr class="cps-gap"><td colspan="${cols.length + 2}"></td></tr>
          ${statRow('Peers, 75th percentile', 0.75)}${statRow('Peers, median', 0.5)}${statRow('Peers, 25th percentile', 0.25)}
        </tbody>
      </table>
    </div>
    <p class="cps-foot">Growth is the model's five-year forecast, so every company is measured on the same forward basis. Statistics cover the peers only, not ${c.t}. "n/m" marks a multiple that means nothing because the cash flow is negative.${typeof FF_XLSX !== 'undefined' ? ' The Excel model has this table with live formulas.' : ''}</p>
  </div>`;
}

/* Dated, sourced headlines from the latest news review. The summary is our
   own wording; the link goes to the source so anyone can check it. */
function newsHTML(c) {
  const items = Array.isArray(c.news) ? c.news : [];
  if (!items.length) return '';
  const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return 'source'; } };
  const day = d => {
    const [y, m, dd] = d.split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, dd)).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  };
  const rows = items.map(n => {
    const safe = /^https?:\/\//.test(n.u) ? n.u : '#';
    return `<li>
      <time datetime="${escapeHtml(n.d)}">${escapeHtml(day(n.d))}</time>
      <div><p>${escapeHtml(n.h)}</p>
      <a href="${escapeHtml(safe)}" target="_blank" rel="noopener nofollow">${escapeHtml(host(n.u))} ↗</a></div>
    </li>`;
  }).join('');
  return `
      <div class="card news-card">
        <div class="label">Recent developments</div>
        <ul class="news-list">${rows}</ul>
      </div>`;
}

function panelThesis(c) {
  return `
  <div class="two-col">
    <div class="prose">
      <h4>Investment Thesis</h4>
      <ul class="bullets bull">${c.bull.map(b => `<li>${b}</li>`).join('')}</ul>
      <h4>Key Risks</h4>
      <ul class="bullets risk">${c.risks.map(r => `<li>${r}</li>`).join('')}</ul>
      <h4>Street View</h4>
      <p>${c.street}</p>
      <h4>Catalysts to Watch</h4>
      <ul class="bullets cat">${catalystItems(c.cat).map(x => `<li>${x}</li>`).join('')}</ul>
    </div>
    <div>
      ${newsHTML(c)}
      <div class="card" style="margin-bottom:16px;">
        <div class="label" style="font-size:12px;color:var(--text-muted);letter-spacing:.01em;margin-bottom:16px;">FreeFlow Score</div>
        ${scoreRowsHTML(c.scores)}
      </div>
      <div class="card">
        <div class="label" style="font-size:12px;color:var(--text-muted);letter-spacing:.01em;margin-bottom:12px;">Rating &amp; Target</div>
        <span class="rating-pill ${ratingClass(c.rating)}" style="font-size:14px;padding:8px 16px;">${c.rating}</span>
        <div style="margin-top:14px;font-family:var(--font-mono);font-size:26px;color:var(--gold-soft)" data-num="th-fv" data-val="${c.fv}" data-fmt="usd">${fvStr(c.fv)}</div>
        <div style="font-size:12px;color:var(--text-dim);margin-top:2px;">${MODEL.cur === 'mx' ? 'Value at peer multiples' : '12-month DCF fair value'} · ${c.fv > 0 ? FMT.pct(c.upside) : '—'} vs. ${FMT.usd(c.price)} current</div>
      </div>
      <p style="font-size:11px;color:var(--text-dim);margin-top:16px;">This page is educational research produced for FreeFlow Finance and is not investment advice. Ratings are generated mechanically from the upside under the model you have selected (${modelName()}), not analyst discretion — see the Methodology page for the exact thresholds.</p>
    </div>
  </div>`;
}

/* ============================== ABOUT ================================== */
function viewAbout() {
  return `
  <section class="co-hero">
    <div class="wrap">
      ${crumbs({ href: '#/', label: 'Home' }, { label: 'About' })}
      <div class="about-hero">
        <svg class="avatar" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
          <defs><linearGradient id="avgrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#422a7a"/><stop offset="100%" stop-color="#0d0c16"/>
          </linearGradient></defs>
          <rect width="200" height="200" rx="28" fill="url(#avgrad)"/>
          <circle cx="100" cy="100" r="72" fill="none" stroke="#b9a3f5" stroke-width="1" opacity=".5"/>
          <text x="100" y="122" font-family="Newsreader, serif" font-size="72" fill="#f1eef8" text-anchor="middle">GG</text>
        </svg>
        <div>
          <div class="eyebrow">About the Analyst</div>
          <h1 style="font-size:36px;">Gabriel Giard</h1>
          <p style="max-width:520px;font-size:15px;">High school senior, and the person behind every model in this library. FreeFlow Finance started because a couple of stocks I was given for Christmas in 2022 turned into a genuine obsession with figuring out what companies are actually worth.</p>
          <div class="social-row">
            <a class="social-btn" href="https://www.linkedin.com/in/gabriel-giard-95694a406" target="_blank" rel="noopener">${ICN.linkedin} Connect on LinkedIn</a>
            <a class="social-btn" href="https://www.instagram.com/gab.giard" target="_blank" rel="noopener">${ICN.instagram} @gab.giard</a>
          </div>
        </div>
      </div>
    </div>
  </section>
  <section style="padding-top:10px;">
    <div class="wrap">
      <div class="two-col">
        <div class="prose">
          <h4>The Story</h4>
          <p>It started at Christmas in 2022, with a couple of stocks unwrapped without much fanfare. Most people would have let them sit in a brokerage account. Instead they turned into the question that built this entire site: what makes a company actually worth what the market says it's worth?</p>
          <p>Since then I've taken every finance, economics and sociology class my high school offers, and gone looking well beyond the classroom — including Yale's Financial Markets course on Coursera, taught by Nobel laureate Robert Shiller, which is where a lot of the thinking behind the discounted cash flow model on this site was sharpened.</p>
          <p>FreeFlow Finance is the result: a self-built equity research shop covering ${FF_DATA.companies.length} companies, using the same rigor I'd want to apply if I were a junior analyst at a bank, explained clearly enough that a friend with zero finance background could open any page and actually follow it.</p>
          <h4>Why "FreeFlow"</h4>
          <p>Free cash flow is the number at the center of almost every serious valuation — what's left over after a business pays for everything it needs to keep running and growing. The name is a small nod to that idea, and to the goal of making financial analysis flow more freely to anyone curious enough to look.</p>
        </div>
        <div>
          <div class="timeline">
            <div class="tl-item"><h4>The spark</h4><p>Given a couple of stocks as a Christmas gift in 2022, and started asking why they were priced the way they were.</p></div>
            <div class="tl-item"><h4>The classroom</h4><p>Took finance, economics and sociology courses in high school to build a foundation across markets and human behavior.</p></div>
            <div class="tl-item"><h4>Yale Financial Markets</h4><p>Completed the online course taught by Nobel Prize–winning economist Robert Shiller.</p></div>
            <div class="tl-item"><h4>FreeFlow Finance</h4><p>Built a DCF library to apply everything learned, one ticker at a time. It started at 100 companies and now covers ${FF_DATA.companies.length}.</p></div>
          </div>
        </div>
      </div>
    </div>
  </section>`;
}

/* ============================== METHODOLOGY ============================ */
function viewTrackRecord() {
  const log = (typeof FF_TRACK_RECORD !== 'undefined' && Array.isArray(FF_TRACK_RECORD))
    ? FF_TRACK_RECORD : [];
  const rows = [...log].reverse();

  const SHOW = 50;
  const body = rows.length ? rows.map((r, i) => {
    const actual = r.fv > 0 ? (r.price_now / r.fv - 1) : null;
    return `
      <tr${i >= SHOW ? ' class="trk-more"' : ''}>
        <td class="mono nw">${r.date}</td>
        <td class="tk nw" data-route="company" data-ticker="${r.ticker}" style="cursor:pointer">${r.ticker}</td>
        <td>${r.name}</td>
        <td class="num nw">${r.from}</td>
        <td class="num nw">${r.to}${r.rev ? '<span class="trk-fix">Correction</span>' : ''}</td>
        <td class="num nw">${FMT.usd(r.price_then)} &rarr; ${FMT.usd(r.price_now)}</td>
        <td class="num ${actual!==null && actual>=0 ? 'up':'down'}">${actual!==null ? FMT.pct(actual) : '—'}</td>
      </tr>`;
  }).join('') : '';

  return `
  <section class="co-hero">
    <div class="wrap">
      ${crumbs({ href: '#/', label: 'Home' }, { label: 'Track Record' })}
      <div class="eyebrow">Every rating change, dated</div>
      <h1 style="font-size:32px;max-width:700px;">What the model has changed its mind about, and when.</h1>
      <p style="max-width:640px;font-size:14.5px;">Ratings move when the recalibration engine updates on real data — a
        price move, a margin change, a rate shift. Every change is logged here automatically, with the price at the
        time. There is no backfilled history: this only records what happens from the day it was switched on. A rating marked Correction moved because we fixed the model or its data, and it says nothing about the company.</p>
      ${MODEL.cur === 'mx' ? `<p class="mx-trk-note">You are viewing peer multiples. The track record always follows the DCF, the site's official model, so every rating on this page is a DCF rating.</p>` : ''}
    </div>
  </section>
  <section style="padding-top:8px;">
    <div class="wrap">
      ${rows.length ? `
        <div class="table-wrap">
          <table class="ff-table" id="trk-table">
            <thead><tr>
              <th>Date</th><th>Ticker</th><th>Company</th><th class="num">From</th>
              <th class="num">To</th><th class="num">Price then &rarr; now</th>
              <th class="num">vs. fair value now</th>
            </tr></thead>
            <tbody>${body}</tbody>
          </table>
        </div>
        ${rows.length > SHOW ? `<div style="text-align:center;margin-top:18px;"><button type="button" class="btn btn-ghost" data-trk-more>Show all ${rows.length} changes</button></div>` : ''}` : `
        <div class="empty-state">
          <h3 style="color:var(--text);font-size:18px;">No changes logged yet</h3>
          <p>This page updates automatically the next time a rating changes on real data — nothing to do,
             and nothing here is backfilled. Check back after the model's next recalibration.</p>
        </div>`}
    </div>
  </section>`;
}

function viewMethodology() {
  const steps = [
    ['1', 'Start from the cash that is really there', 'We begin with the free cash flow a company reports: cash from its business, less what it spends on buildings and equipment. Then two corrections. Interest is added back after tax, because the debt itself is subtracted at the end and should not count twice. Pay in shares is taken off, because reported cash flow leaves it out although shareholders pay for it. The Financial Model tab of every company shows the steps. Property trusts start from adjusted funds from operations (AFFO) instead.'],
    ['1b', 'Project revenue and that cash, five years out', 'For each company we set a five-year revenue growth path and a cash margin that glides from where it is today toward a realistic year-5 level. A company in the middle of a building boom starts from its low reported figure and is allowed to recover, and its page says so.'],
    ['2', 'Fade growth toward a terminal rate, five more years', 'Jumping straight from a high growth rate to a low permanent one is the most common shortcut in a bad DCF. We add a second five-year stage where growth glides down in a straight line to the terminal rate, so the model does not overstate value by assuming a sudden slowdown.'],
    ['3', 'Discount every year of cash flow back to today', 'A dollar of cash flow five years from now is worth less than a dollar today — partly for inflation, mostly because the future is uncertain. We discount each year\'s free cash flow using the company\'s weighted average cost of capital (WACC), and use the mid-year convention because businesses generate cash all year, not in a lump on December 31st.'],
    ['4', 'Add a terminal value for everything after year 10', 'No company can be forecast forever, so after year 10 we assume cash flow grows at a modest, permanent rate (the "terminal growth rate," typically close to long-run GDP growth) and capitalize it into a single terminal value using the Gordon Growth formula.'],
    ['5', 'Subtract net debt, divide by shares outstanding', 'Enterprise value belongs to both lenders and shareholders. We subtract net debt (or add back net cash) to isolate the equity value, then divide by diluted shares outstanding to get a fair value per share we can compare to the market price.'],
    ['6', 'Stress-test it — and rate it mechanically', 'We rebuild the entire model with more optimistic (bull) and more pessimistic (bear) assumptions, and generate a 5×5 grid showing fair value across a range of discount rates and terminal growth rates. The rating itself is not a judgment call: it is assigned purely from the upside or downside the base-case fair value implies versus the current price.'],
    ['7', 'Check it against a company that never grows', 'The no-growth value takes today\'s free cash flow, holds it flat forever, divides it by the discount rate and subtracts net debt. For banks, insurers and regulated utilities it is today\'s profit divided by the cost of equity. The gap between that and the share price is what you are paying for growth. It is a reference point and never sets a rating.'],
    ['8', 'Shock the whole library at once', 'The <a href="#/stress" style="color:var(--lilac)">Stress Lab</a> reruns every model with a different discount rate, growth path or margin, and keeps share prices still. Its scenarios are our own round numbers, chosen to show which values depend on the world staying kind.'],
    ['9', 'Score the company, not just the price', 'The <a href="#/factors" style="color:var(--lilac)">Scorecard</a> ranks every company on value, quality, growth, momentum and safety. Each score is the share of the library that a company beats. The weights are yours to choose. Scores never change a fair value or a rating, and they are not a forecast of returns.'],
    ['10', 'Ask what a buyer would earn', 'The <a href="#/returns" style="color:var(--lilac)">Five-Year Return</a> takes the same five-year forecast, collects the cash, then sells at a multiple you choose. It needs no discount rate, so it is a useful second opinion on the DCF. The return splits into growth, margins, cash and the multiple, and the parts add up exactly.'],
    ['11', 'Add the companies up', '<a href="#/sp500" style="color:var(--lilac)">What is the S&amp;P 500 worth?</a> takes the fair value of every company in the index, multiplies it by its shares, and compares the total with what they cost together. A company whose debts exceed our value counts as zero.'],
  ];
  const stepsHTML = steps.map(([, t, p], i) => `
    <div class="method-step"><div class="method-num">${i + 1}</div><div><h3>${t}</h3><p>${p}</p></div></div>`).join('');

  const ratingRows = [
    ['Strong Buy', '+30% or more', 'var(--green)'],
    ['Buy', '+12% to +30%', 'var(--green)'],
    ['Hold', '-12% to +12%', 'var(--amber)'],
    ['Reduce', '-30% to -12%', 'var(--red)'],
    ['Sell', 'below -30%', 'var(--red)'],
  ].map(([r, range]) => `
    <tr><td><span class="rating-pill ${ratingClass(r)}">${r}</span></td><td class="num mono">${range}</td></tr>`).join('');

  const faqs = [
    ['What is a discounted cash flow (DCF), in plain English?', 'It\'s a way of estimating what a company is worth today by adding up all the cash it\'s expected to generate in the future, and discounting each future dollar back to a present-day value — because a dollar next year is worth less than a dollar right now.'],
    ['What is WACC?', 'The Weighted Average Cost of Capital: roughly, the return a company needs to generate to satisfy both its lenders and its shareholders. It\'s the discount rate we use to bring future cash flow back to today\'s value. Riskier or smaller companies get a higher WACC; stable, large companies get a lower one.'],
    ['Why does the "terminal value" matter so much?', 'For most companies here, more than 70% of the calculated value comes from the terminal value — the estimate of everything that happens after year 10. That is completely normal in a DCF, but it also means the model rests heavily on a single assumption (the terminal growth rate), which is exactly why we show a sensitivity grid on every company page.'],
    ['Why do banks and payment networks get modeled differently?', 'A standard free cash flow DCF assumes debt is financing. For a bank, deposits and lending are the actual business, so a conventional DCF breaks. So banks and insurers are valued with an excess-return model instead: book value plus the present value of every future year\'s return on equity above what shareholders require. A bank earning exactly its cost of equity is worth its book value. Payment networks, exchanges and asset managers are ordinary businesses and get the normal DCF.'],
    ['Why are utilities valued like banks?', 'A regulated electricity or water company spends more than it earns for decades, because its regulator lets it earn a set return on everything it builds. Its free cash flow is negative by design, so a DCF would call every one of them worthless. What counts is the return on the money shareholders have put in, which is what the excess-return model measures. Power producers and the European energy groups sell at market prices and keep the normal DCF.'],
    ['Why take off pay in shares?', 'Many technology companies pay a good part of their staff in new shares. No cash leaves, so free cash flow looks better than it would if they paid salaries. But each new share takes a slice of the company from its owners, or the company spends cash buying shares back to hide it. For most companies this is under 1% of sales. For some software companies it is more than 15%, and it changes the answer.'],
    ['What do High, Medium and Low confidence mean?', 'Every fair value starts with 100 points and loses some for each warning sign: our two models disagreeing, a result very far from the market price, a wide gap between the bear and bull cases, thin or negative cash margins, very fast growth, or no live price. High is 85 or more, Medium 60 to 84, Low below 60. Low-confidence values still appear on the company page, with the reasons, but are left out of the upside and downside lists on the homepage. Confidence never changes a rating.'],
    ['What growth does a share price imply?', 'The same model, run backwards. We keep our margin, discount rate and terminal growth, then find the revenue growth that makes the fair value equal today\'s price. If the price needs 24% a year and we forecast 11%, the market is far more optimistic than we are. For banks, insurers and regulated utilities we solve for return on equity instead. The <a href="#/expectations">Expectations page</a> shows it for the whole library.'],
    ['Are the ratings real investment advice?', 'No. FreeFlow Finance is an educational project built by a high school student. The ratings are generated mechanically from one model\'s output, not from proprietary research, management access, or professional judgment a licensed analyst would apply. Treat every page here as a way to learn how valuation works, not as a signal to trade on.'],
    ['Where does the company and market data come from?', 'Company financials, share counts, and prices are sourced from public filings and financial data providers as of the date noted on the homepage; figures for early-stage or recently listed companies (like the frontier sector) can be especially rough given limited history. Every projection beyond that is our own assumption, built the same way for every company.'],
    ['How carefully is the company information checked?', 'Share prices update automatically. The written material — leadership, history, segments, analyst views — is checked by hand, and priority goes to the claims most likely to be wrong or most damaging if they were: named analysts with specific price targets, recent corporate events, and current CEOs, since leadership changes and a written profile can quietly go stale. That is triage, not a guarantee. If you spot something out of date, it probably is, and I would rather hear about it than not.'],
  ];
  const faqHTML = faqs.map(([q, a], i) => `
    <div class="faq-item" data-faq="${i}">
      <div class="faq-q">${q}<span class="faq-plus">+</span></div>
      <div class="faq-a">${a}</div>
    </div>`).join('');

  return `
  <section class="co-hero">
    <div class="wrap">
      ${crumbs({ href: '#/', label: 'Home' }, { label: 'Methodology' })}
      <div class="eyebrow">Methodology</div>
      <h1 style="font-size:36px;max-width:680px;">How every fair value on this site gets built.</h1>
      <p style="max-width:600px;font-size:15px;">The same process, applied identically whether the company is a 150-year-old oil major or a rocket company that listed this year. Consistency is the entire point — it's what makes ${FF_DATA.companies.length} companies actually comparable.</p>
    </div>
  </section>
  <section style="padding-top:10px;">
    <div class="wrap">
      <div class="two-col">
        <div>${stepsHTML}</div>
        <div>
          <div class="card" style="margin-bottom:20px;">
            <div class="label" style="font-size:12px;color:var(--text-muted);letter-spacing:.01em;margin-bottom:14px;">Rating Scale</div>
            <table style="width:100%;font-size:13px;border-collapse:collapse;">
              <tbody>${ratingRows}</tbody>
            </table>
            <p style="font-size:11px;color:var(--text-dim);margin-top:14px;margin-bottom:0;">Thresholds are fixed and mechanical — applied identically to every company, every sector.</p>
          </div>
          <div class="formula">FV = Σ [FCFₜ ÷ (1+WACC)^(t−0.5)]<br>&nbsp;&nbsp;&nbsp;&nbsp; + [TV ÷ (1+WACC)^(n−0.5)]</div>
          <p style="font-size:12px;color:var(--text-dim);">Where TV = FCF₁₀ × (1 + g) ÷ (WACC − g), and g is the terminal growth rate.</p>
        </div>
      </div>
      <div style="margin-top:50px;" id="multiples">
        <h2 style="font-size:22px;margin-bottom:14px;">The second model: peer multiples</h2>
        <p style="max-width:720px;font-size:14px;">The switch at the top of every page, and the slider on every company page, lets you see each company valued a second way: at the multiples its closest peers trade on. After the DCF, this is the method analysts use most, and it answers a different question. The DCF asks what a company is worth on its own future cash; multiples ask what it would be worth if the market priced it like the companies most similar to it. Flip the slider on a company page and every tab follows: the Financial Model becomes the Peer Set, DCF &amp; Valuation becomes Multiples &amp; Valuation, and Your Case lets you choose the peers and the multiple yourself.</p>
        <div class="card" style="margin:18px 0 10px;">
          <ul class="bullets cat">
            <li><strong style="color:var(--text)">Peers</strong>: within the sector, the eight companies closest on size (market value on a log scale), five-year growth, cash margin and leverage. A sector label alone is too coarse, since a chip designer and a disk-drive maker share one. Each peer gets a closeness score from 0 to 100.</li>
            <li><strong style="color:var(--text)">Three readings, blended</strong>: the peers' median multiple of trailing free cash flow (35%), their median multiple of next year's forecast free cash flow (35%, the single reading research finds most accurate), and a growth-adjusted multiple (30%) read off the line that best fits multiple against five-year growth across the whole sector, at the company's own growth rate. That last reading stops a fast grower being priced like slower peers, or the reverse; when the line explains too little in a sector, its weight goes to the other two.</li>
            <li><strong style="color:var(--text)">Which multiple</strong>: enterprise value to free cash flow. For banks, insurers, exchanges, asset managers and regulated utilities, where debt is part of the business, price to free cash flow instead.</li>
            <li><strong style="color:var(--text)">Value</strong>: each multiple times the company's own cash flow, blended by weight, less net debt, divided by shares. The peers' 25th and 75th percentile multiples give the low and high ends, and the valuation tab shows every step, a football field, and a grid of value by multiple and cash flow.</li>
            <li><strong style="color:var(--text)">No cash flow yet</strong>: the few companies without positive free cash flow are valued on sales instead, and their page says so, because a sales multiple borrowed from more profitable peers flatters them.</li>
            <li><strong style="color:var(--text)">Guard rails</strong>: multiples that are negative or above 150 times cash flow are left out, and if fewer than three peers give a usable figure, the whole sector is used.</li>
            <li><strong style="color:var(--text)">Ratings</strong>: the same fixed thresholds, applied to the upside under whichever model you have selected. The DCF stays the site's official model: the track record, link previews and search pages use it.</li>
          </ul>
        </div>
        <p style="max-width:720px;font-size:13px;color:var(--text-dim);">The limit to keep in mind: if a whole sector is expensive, every company in it can look fairly valued next to its peers. When the two models disagree, that gap is usually the most interesting thing on the page.</p>
      </div>
      <div style="margin-top:50px;" id="lbo">
        <h2 style="font-size:22px;margin-bottom:14px;">The third check: a leveraged buyout</h2>
        <p style="max-width:720px;font-size:14px;">Every non-financial company page has an LBO tab. It asks what a private-equity firm could pay for the whole company and still earn its usual target return of 20% a year, using the DCF's own base-case free cash flow. That price is the <strong style="color:var(--text)">LBO value</strong>. Because a buyout firm wants more than the cost of capital, it usually sits below the DCF value, and it works best as a floor: a share price well under it would invite a bid.</p>
        <div class="card" style="margin:18px 0 10px;">
          <ul class="bullets cat">
            <li><strong style="color:var(--text)">Purchase</strong>: today's price plus a 30% takeover premium, plus the company's net debt (refinanced), plus 2% fees.</li>
            <li><strong style="color:var(--text)">Debt</strong>: 60% of the cost, but never more than 8 times next year's free cash flow, at 9% interest. Interest is tax-deductible at 25%.</li>
            <li><strong style="color:var(--text)">Five years</strong>: all free cash flow left after interest repays debt. No dividends are paid before the sale.</li>
            <li><strong style="color:var(--text)">Exit</strong>: at the lower of what the market pays today (enterprise value over next year's free cash flow) and what the DCF says the business is worth at year five. A buyer gets no free lift from a richer valuation.</li>
            <li><strong style="color:var(--text)">LBO value</strong>: the offer price at which the buyer's return is exactly 20% a year, found by bisection. Sliders on the tab change the premium, debt, interest rate, exit multiple and target.</li>
            <li><strong style="color:var(--text)">Left out</strong>: banks and insurers, whose debt is their raw material, regulated utilities, whose regulator decides how much they may borrow, and companies with no free cash flow next year, which could not borrow against it.</li>
          </ul>
        </div>
        <p style="max-width:720px;font-size:13px;color:var(--text-dim);">The Excel download rebuilds the same buyout in live formulas on its LBO sheet. Most companies here are far larger than any buyout ever done, so for them the LBO value is a lens on the price, not a prediction of a deal. It does not change any rating.</p>
      </div>
      <div style="margin-top:50px;">
        <h2 style="font-size:22px;margin-bottom:14px;">How the model stays current</h2>
        <p style="max-width:720px;font-size:14px;margin-bottom:22px;">A valuation library that never revises its inputs goes stale. Some of that updating can be done mechanically, and some cannot. This is the line between them.</p>
        <div class="card" style="margin-bottom:26px;">
          <div class="label" style="font-size:12px;color:var(--text-muted);letter-spacing:.01em;margin-bottom:14px;">Updated automatically</div>
          <ul class="bullets cat">
            <li><strong style="color:var(--text)">Share prices</strong> — every weekday, from market data.</li>
            <li><strong style="color:var(--text)">Revenue, share count and free cash flow</strong> — refreshed about once a week from a data feed. For ${(FF_DATA.meta.n_checked || 0) || 'many'} companies these figures and net debt were also checked against their latest reported results${FF_DATA.meta.ck ? ` in the ${ffDay(FF_DATA.meta.ck)} review` : ''}, and the feed may only move them a little. A bigger change is held back until someone checks it, because feeds make mistakes: this one has sent revenue in the wrong currency and share counts from before a split.</li>
            <li><strong style="color:var(--text)">Discount rates</strong> — every WACC here was set against a 4.63% ten-year Treasury yield. When that rate moves, the cost of capital moves for everyone, so each company's WACC shifts by the same amount. Each keeps its own risk premium exactly as written, so the relative ranking between companies is unchanged.</li>
            <li><strong style="color:var(--text)">Starting cash margin</strong> — reported free cash flow divided by revenue, then the two corrections in step 1. Interest is taken at 4.5% of net debt, less 21% tax. The part of pay in shares above 10% of sales is assumed to halve by year five.</li>
            <li><strong style="color:var(--text)">The five-year growth path</strong> — year one is set to the company's actual trailing revenue growth, then faded in a straight line. By year five it is halfway between the sector's long-run growth and the economy's 4.5%, never more than three quarters of a fast starting rate, and never far above what the company itself has managed over five years. Year one is clamped to a &minus;25% to +45% band and may not move more than 20 points in a single run. Commodity companies, property trusts and companies that have just merged keep a forecast written by hand.</li>
            <li><strong style="color:var(--text)">The year-five margin target</strong> — set to the current margin plus one third of the gap to the sector median, capped at 8 points of movement either way. A company earning far below its peers is assumed to close part of that gap; one earning far above is assumed to give some back. Businesses that live on thin margins, such as drug distributors and grocers, are left where they are.</li>
          </ul>
          <p style="font-size:12px;color:var(--text-dim);margin:16px 0 0;">Every automatic change runs through guard rails. A figure that moves more than 15 percentage points, or produces a discount rate below the terminal growth rate, is reported and ignored rather than applied — those are almost always data problems, not real changes.</p>
        </div>
        <div class="card" style="margin-bottom:26px;">
          <div class="label" style="font-size:12px;color:var(--text-muted);letter-spacing:.01em;margin-bottom:14px;">Not updated automatically, on purpose</div>
          <ul class="bullets risk">
            <li>The terminal growth rate — the assumption about the very long run, where no recent data point is informative.</li>
            <li>Every word of the thesis, risks, catalysts and street view.</li>
            <li>Which companies are covered at all.</li>
          </ul>
          <p style="font-size:12px;color:var(--text-dim);margin:14px 0 0;">This makes the library systematic rather than hand-tuned, and that is a genuine trade-off worth stating. A rules-based model is consistent and reproducible across every company, and it cannot be quietly nudged toward a conclusion. What it cannot do is capture an insight the numbers do not yet show — a management change, a regulatory shift, a product about to land. That judgement lives in the written sections, which is exactly why they are still written by hand.</p>
        </div>
        <div class="comp-note" style="margin-bottom:34px;">
          <b>One consequence worth stating plainly.</b> Falling interest rates raise every fair value in this library, because a lower discount rate makes future cash flows worth more today. If the ratings here look more positive than they did last quarter, check the risk-free rate before concluding the companies improved. The arithmetic moves before the businesses do.
        </div>

        <h2 style="font-size:22px;margin-bottom:14px;">Market context</h2>
        <p style="max-width:720px;font-size:14px;margin-bottom:22px;">Valuations do not sit in a vacuum. This is the environment these models were built in, updated as it changes.</p>
        <div class="card">
          <div class="label" style="font-size:12px;color:var(--text-muted);letter-spacing:.01em;margin-bottom:14px;">As of 22 December 2026</div>
          <ul class="bullets cat">
            <li><strong style="color:var(--text)">Interest rates are rising.</strong> On 9 December the Federal Reserve lifted its target range to 4.00&ndash;4.25%, its second increase of 2026. The 10-year Treasury pays about 5%. Every discount rate here moves with it, so each one is now about 0.4 points higher than when the models were first written, and every fair value is lower for it.</li>
            <li><strong style="color:var(--text)">The biggest companies are spending their cash.</strong> Amazon, Alphabet, Microsoft and Meta plan to invest about $720&ndash;740bn between them in 2026, and Amazon and Alphabet have said to expect more in 2027. Their reported free cash flow has shrunk or vanished. Our models start from that low figure and let it recover over five years. If it does not recover, those fair values are too high.</li>
            <li><strong style="color:var(--text)">Profits look better than cash.</strong> On expected profits for the next twelve months the S&amp;P 500 cost about 17.5 times earnings on 8 December, below its ten-year average of 19.1 (FactSet). We come out lower than the market because we count cash rather than profit, and because we ask for a higher return than today's price offers. The <a href="#/sp500">S&amp;P 500 page</a> shows by how much.</li>
          </ul>
        </div>
      </div>

      <div style="margin-top:50px;">
        <h2 style="font-size:22px;margin-bottom:20px;">Frequently asked questions</h2>
        <div class="faq-list">${faqHTML}</div>
      </div>
    </div>
  </section>`;
}

/* ============================== 404 ===================================== */
function view404() {
  return `<section><div class="wrap"><div class="empty-state">
    <h2 style="color:var(--text);">Page not found</h2>
    <p>That ticker or section doesn't exist in the FreeFlow Finance library.</p>
    <button class="btn btn-violet" data-route="home" style="margin-top:16px;">Back to home</button>
  </div></div></section>`;
}

/* ============================== SCREENER ==============================
   Filter the whole 100-company universe on the metrics the model already
   computes. Everything is client-side over FF_DATA — no server, no lag. */

const SCREEN = {
  limit: 100,          // rows drawn; "Show more" adds another hundred
  sectors: new Set(),
  ratings: new Set(),
  upsideMin: null,
  mcapMin: null,
  evsMax: null,
  fcfyMin: null,
  netCashOnly: false,
  hideLow: false,
  spOnly: false,
  belowLbo: false,
  sort: { col: 'upside', dir: -1 },
};

/* LBO value vs today's price, from lbo.js: positive means a buyout firm
   could pay more than the market does and still earn its 20% target.
   Memoised per company and price; null where a buyout is not meaningful. */
const LBO_GAP = new Map();
function lboGap(c) {
  if (typeof FF_LBO === 'undefined') return null;
  const key = c.t + '|' + c.price;
  if (!LBO_GAP.has(key)) {
    const r = FF_LBO.run(c);
    LBO_GAP.set(key, r.ok && r.value != null && r.value < c.price * 19.9 ? r.vsPrice : null);
  }
  return LBO_GAP.get(key);
}

function screenerMatches(c) {
  if (SCREEN.sectors.size && !SCREEN.sectors.has(c.sec)) return false;
  if (SCREEN.ratings.size && !SCREEN.ratings.has(c.rating)) return false;
  if (SCREEN.upsideMin !== null && c.upside * 100 < SCREEN.upsideMin) return false;
  if (SCREEN.mcapMin !== null && c.mcap < SCREEN.mcapMin) return false;
  if (SCREEN.evsMax !== null && c.ev_sales > SCREEN.evsMax) return false;
  if (SCREEN.spOnly && !c.sp) return false;
  if (SCREEN.fcfyMin !== null && c.fcf_yield * 100 < SCREEN.fcfyMin) return false;
  if (SCREEN.netCashOnly && c.netdebt >= 0) return false;
  if (SCREEN.hideLow && typeof trustOf === 'function' && trustOf(c).conf.level === 'Low') return false;
  if (SCREEN.belowLbo && !(lboGap(c) > 0)) return false;
  return true;
}

function screenerResults() {
  const rows = FF_DATA.companies.filter(screenerMatches);
  const k = SCREEN.sort.col, dir = SCREEN.sort.dir;
  rows.sort((a, b) => {
    const av = k === 'lbo_gap' ? lboGap(a) : a[k], bv = k === 'lbo_gap' ? lboGap(b) : b[k];
    if (typeof av === 'string') return av.localeCompare(bv) * dir;
    return ((av ?? -Infinity) > (bv ?? -Infinity) ? 1 : -1) * dir;
  });
  return rows;
}

const SHORT_SECTOR = { semis: 'Semis & AI hardware', software: 'Software', health: 'Healthcare', financials: 'Financials',
  consumer: 'Consumer', energy: 'Energy & materials', realestate: 'Real estate', utilities: 'Utilities & power', industrials: 'Industrials', autos: 'Autos',
  global: 'Global', telecom: 'Telecom & media', frontier: 'Frontier' };
function screenerTableHTML() {
  const rows = screenerResults();
  if (!rows.length) {
    return `<div class="empty-state">
      <h3 style="color:var(--text);font-size:18px;">No companies match those filters</h3>
      <p>Try loosening one: the whole library is ${FF_DATA.companies.length} companies.</p>
    </div>`;
  }
  const cols = [
    ['t', 'Ticker', ''], ['n', 'Company', ''], ['sec', 'Sector', ''],
    ['price', 'Price', 'num'], ['fv', 'Fair Value', 'num'], ['upside', 'Upside', 'num'],
    ...(typeof FF_LBO !== 'undefined' ? [['lbo_gap', 'LBO vs Price', 'num']] : []),
    ['mcap', 'Mkt Cap', 'num'], ['ev_sales', 'EV/Sales', 'num'],
    ['fcf_yield', 'FCF Yield', 'num'], ['rule40', 'Rule of 40', 'num'],
  ];
  const head = cols.map(([k, label, cls]) =>
    `<th class="${cls} ${SCREEN.sort.col === k ? 'sorted' : ''}" data-screen-sort="${k}">${label} ${SCREEN.sort.col === k ? (SCREEN.sort.dir === 1 ? '↑' : '↓') : ''}</th>`
  ).join('');
  const body = rows.slice(0, SCREEN.limit).map(c => `
    <tr data-route="company" data-ticker="${c.t}">
      <td class="tk">${c.t}</td>
      <td title="${escapeHtml(c.n)}">${escapeHtml(shortName(c))}</td>
      <td class="sec-cell">${SHORT_SECTOR[c.sec] || fmtSector(c.sec)}</td>
      <td class="num">${FMT.usd(c.price)}</td>
      <td class="num" style="color:var(--gold-soft)">${fvStr(c.fv)}</td>
      ${upCellHTML(c)}
      ${typeof FF_LBO !== 'undefined' ? (g => `<td class="num ${g == null ? '' : upClass(g)}" title="${g == null ? 'A leveraged buyout is not a meaningful test for this company' : 'The most a private-equity buyer could pay for a 20% return, versus today\'s price'}">${g == null ? '—' : FMT.pct(g, 0)}</td>`)(lboGap(c)) : ''}
      <td class="num">${FMT.usdB(c.mcap)}</td>
      <td class="num">${FMT.x(c.ev_sales)}</td>
      <td class="num">${FMT.pctPlain(c.fcf_yield)}</td>
      <td class="num">${c.rule40.toFixed(0)}</td>
    </tr>`).join('');
  const more = rows.length > SCREEN.limit
    ? `<div style="text-align:center;margin-top:18px;"><button type="button" class="btn btn-ghost" data-screen-more>Show ${Math.min(100, rows.length - SCREEN.limit)} more <span style="opacity:.6">· ${SCREEN.limit} of ${rows.length} shown</span></button></div>` : '';
  return `<div class="table-wrap"><table class="ff-table"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>${more}`;
}

function viewScreener() {
  const sectorPills = FF_DATA.sectors.map(s =>
    `<span class="filter-pill ${SCREEN.sectors.has(s.k) ? 'active' : ''}" data-screen-sector="${s.k}">${s.n} <span style="opacity:.6">${s.count}</span></span>`).join('');
  const ratingPills = ['Strong Buy', 'Buy', 'Hold', 'Reduce', 'Sell'].map(r =>
    `<span class="filter-pill ${SCREEN.ratings.has(r) ? 'active' : ''}" data-screen-rating="${r}">${r}</span>`).join('');

  const num = (id, label, val, ph, hint) => `
    <div class="scr-field">
      <label for="${id}">${label}</label>
      <input id="${id}" type="number" class="scr-input" placeholder="${ph}" value="${val ?? ''}" data-screen-num="${id}">
      <span class="scr-hint">${hint}</span>
    </div>`;

  return `
  <section class="co-hero">
    <div class="wrap">
      ${crumbs({ href: '#/', label: 'Home' }, { label: 'Screener' })}
      <div class="eyebrow">Stock Screener</div>
      <h1 style="font-size:32px;max-width:680px;">Filter all ${FF_DATA.companies.length} companies on the model's own output.</h1>
      <p style="max-width:600px;font-size:14.5px;">Every number here comes from the same ${MODEL.cur === 'mx' ? 'peer multiples model' : 'DCF'}, so the comparisons hold. Combine filters to find, say, every net-cash company trading below 5x sales with upside to fair value.</p>
    </div>
  </section>
  <section style="padding-top:8px;">
    <div class="wrap">
      <div class="card" style="margin-bottom:22px;">
        <div class="scr-label">Sector <span class="scr-sub">click to include; none selected means all</span></div>
        <div class="pill-row" style="margin-bottom:20px;">${sectorPills}</div>
        <div class="scr-label">Rating</div>
        <div class="pill-row" style="margin-bottom:20px;">${ratingPills}</div>
        <div class="scr-grid">
          ${num('upsideMin', 'Min upside %', SCREEN.upsideMin, 'e.g. 15', 'vs our fair value')}
          ${num('mcapMin', 'Min market cap ($B)', SCREEN.mcapMin, 'e.g. 500', 'in billions')}
          ${num('evsMax', 'Max EV / Sales', SCREEN.evsMax, 'e.g. 8', 'lower is cheaper')}
          ${num('fcfyMin', 'Min FCF yield %', SCREEN.fcfyMin, 'e.g. 3', 'cash return on price')}
        </div>
        <div style="display:flex;align-items:center;gap:14px;margin-top:18px;flex-wrap:wrap;">
          <span class="filter-pill ${SCREEN.spOnly ? 'active' : ''}" data-screen-toggle="spOnly">S&amp;P 500 only</span>
          <span class="filter-pill ${SCREEN.netCashOnly ? 'active' : ''}" data-screen-toggle="netCashOnly">Net cash only</span>
          <span class="filter-pill ${SCREEN.hideLow ? 'active' : ''}" data-screen-toggle="hideLow">Hide low confidence</span>
          ${typeof FF_LBO !== 'undefined' ? `<span class="filter-pill ${SCREEN.belowLbo ? 'active' : ''}" data-screen-toggle="belowLbo" title="Companies a buyout firm could buy at today's price and still earn 20% a year">Priced below its LBO value</span>` : ''}
          <button class="btn btn-ghost" data-screen-reset style="padding:8px 16px;font-size:12.5px;">Reset all filters</button>
          <span id="screen-count" style="font-size:12.5px;color:var(--text-dim);margin-left:auto;font-family:var(--font-mono);"></span>
        </div>
      </div>
      <div id="screen-results">${screenerTableHTML()}</div>
    </div>
  </section>`;
}

/* ============================== PORTFOLIO ==============================
   Positions live in the visitor's own browser (localStorage). Nothing is
   sent anywhere — there is no server to send it to.

   The page answers three questions, in this order: what is it worth, am I
   up, and does our model think I'm paying too much? The third is the one
   only this site can answer, so it gets the visual: the same "gap to fair
   value" idea as the company chart, applied to the whole portfolio. */

const PF = { positions: [], loaded: false, example: false, editing: null };
const PF_KEY = 'freeflow.portfolio.v1';           // unchanged: old saves still load
const PF_EXAMPLE_KEY = 'freeflow.portfolio.example';
const PF_EXAMPLE = [
  { t: 'AAPL', sh: 15, cost: 190 },
  { t: 'NVDA', sh: 20, cost: 120 },
  { t: 'KO',   sh: 40, cost: 62 },
  { t: 'JPM',  sh: 10, cost: 210 },
];

/* Add by number of shares or by dollar amount: with an amount, the shares
   (fractional, like most brokers allow) are the amount divided by the price
   paid, or by today's price when none is given. */
const PF_MODE_KEY = 'freeflow.pf.mode';
function pfMode() {
  if (!PF.mode) { try { PF.mode = localStorage.getItem(PF_MODE_KEY) === 'sh' ? 'sh' : 'cash'; } catch (e) { PF.mode = 'cash'; } }
  return PF.mode;
}
function pfSetMode(m) {
  PF.mode = m === 'sh' ? 'sh' : 'cash';
  try { localStorage.setItem(PF_MODE_KEY, PF.mode); } catch (e) { /* this visit only */ }
}
const pfShares = v => (+v.toFixed(6)).toLocaleString('en-US', { maximumFractionDigits: v >= 100 ? 2 : v >= 1 ? 4 : 6 });

function pfLoad() {
  if (PF.loaded) return;
  PF.loaded = true;
  try {
    const raw = localStorage.getItem(PF_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        PF.positions = parsed.filter(p =>
          p && typeof p.t === 'string' && byT(p.t) &&
          typeof p.sh === 'number' && p.sh > 0 &&
          typeof p.cost === 'number' && p.cost >= 0);
      }
    }
    PF.example = localStorage.getItem(PF_EXAMPLE_KEY) === '1' && PF.positions.length > 0;
  } catch (e) {
    // Private browsing, disabled storage, or corrupted JSON. The portfolio
    // still works for this session; it just won't persist.
    console.info('Portfolio storage unavailable — running in-session only.');
  }
}

function pfSave() {
  try {
    localStorage.setItem(PF_KEY, JSON.stringify(PF.positions));
    if (PF.example) localStorage.setItem(PF_EXAMPLE_KEY, '1');
    else localStorage.removeItem(PF_EXAMPLE_KEY);
    return true;
  } catch (e) {
    return false;
  }
}

function pfAdd(ticker, shares, cost) {
  const c = byT(ticker);
  if (!c || !(shares > 0) || !(cost >= 0)) return false;
  const existing = PF.positions.find(p => p.t === ticker);
  if (existing) {
    // buying more: average the cost across the combined position
    const totalSh = existing.sh + shares;
    existing.cost = (existing.cost * existing.sh + cost * shares) / totalSh;
    existing.sh = totalSh;
  } else {
    PF.positions.push({ t: ticker, sh: shares, cost });
  }
  pfSave();
  return true;
}

function pfUpdate(ticker, shares, cost) {
  const p = PF.positions.find(x => x.t === ticker);
  if (!p || !(shares > 0) || !(cost >= 0)) return false;
  p.sh = shares; p.cost = cost;
  pfSave();
  return true;
}

function pfRemove(ticker) {
  PF.positions = PF.positions.filter(p => p.t !== ticker);
  if (!PF.positions.length) PF.example = false;
  pfSave();
}

function pfStats() {
  let value = 0, cost = 0, fvValue = 0, nm = 0;
  const bySector = {};
  for (const p of PF.positions) {
    const c = byT(p.t);
    if (!c) continue;
    const v = c.price * p.sh;
    value += v;
    cost += p.cost * p.sh;
    if (c.fv > 0) fvValue += c.fv * p.sh;
    else { fvValue += v; nm += 1; }      // no meaningful fair value: count at market
    bySector[c.sec] = (bySector[c.sec] || 0) + v;
  }
  return { value, cost, fvValue, nm, bySector };
}

const pfMoney = v => FMT.usd(v, Math.abs(v) >= 100 ? 0 : 2);
const pfSigned = v => (v >= 0 ? '+' : '−') + pfMoney(Math.abs(v));

/* The summary card's signature: market value and model value on one scale,
   with the gap between them coloured. Same idea as the bracket on every
   company chart, so the reader already knows how to read it. */
function pfMeterHTML(st) {
  const hi = Math.max(st.value, st.fvValue) * 1.08 || 1;
  const pm = st.value / hi * 100, pf = st.fvValue / hi * 100;
  const lo = Math.min(pm, pf), span = Math.abs(pf - pm);
  const up = st.fvValue >= st.value;
  const near = Math.abs(pf - pm) < 14;   // labels would collide: stack them
  return `
  <div class="pf-meter" role="img" aria-label="Market value ${FMT.usd(st.value, 0)}, our model's value ${FMT.usd(st.fvValue, 0)}">
    <div class="pf-meter-track">
      <div class="pf-meter-gap ${up ? 'up' : 'down'}" style="left:${lo.toFixed(2)}%;width:${span.toFixed(2)}%"></div>
      <div class="pf-meter-mark mkt" style="left:${pm.toFixed(2)}%"></div>
      <div class="pf-meter-mark fv" style="left:${pf.toFixed(2)}%"></div>
    </div>
    <div class="pf-meter-labels${near ? ' near' : ''}">
      <span class="mkt${pm > 55 ? ' r' : ''}" style="left:${pm.toFixed(2)}%"><i></i>Market ${FMT.usd(st.value, 0)}</span>
      <span class="fv${pf > 55 ? ' r' : ''}" style="left:${pf.toFixed(2)}%"><i></i>Our model ${FMT.usd(st.fvValue, 0)}</span>
    </div>
  </div>`;
}

function pfVerdict(st) {
  const gap = st.value > 0 ? st.fvValue / st.value - 1 : 0;
  const pts = Math.abs(gap * 100).toFixed(0);
  if (gap > 0.10) return `Our model values your holdings <b>${pts}% above</b> what they trade for today.`;
  if (gap < -0.10) return `Our model values your holdings <b>${pts}% below</b> what they trade for today.`;
  return `Your holdings trade <b>close to</b> what our model thinks they're worth.`;
}

function pfRowHTML(p, total) {
  const c = byT(p.t);
  const v = c.price * p.sh;
  const g = v - p.cost * p.sh;
  const gp = p.cost > 0 ? c.price / p.cost - 1 : 0;
  const w = total > 0 ? v / total : 0;
  const editing = PF.editing === p.t;
  const id = 'pf-' + c.t.replace(/[^a-z0-9]/gi, '');
  const second = editing ? `
      <div class="pf-edit">
        <label>Amount invested ($) <input id="${id}-amt" type="number" min="0" step="any" value="${+(p.sh * p.cost).toFixed(2)}" data-pf-sync="amt"></label>
        <label>Shares <input id="${id}-sh" type="number" min="0" step="any" value="${+p.sh.toFixed(6)}" data-pf-sync="sh"></label>
        <label>Avg. price paid <input id="${id}-cost" type="number" min="0" step="any" value="${+p.cost.toFixed(4)}" data-pf-sync="cost"></label>
        <button type="button" class="pf-btn primary" data-pf-save="${c.t}">Save</button>
        <button type="button" class="pf-btn" data-pf-cancel>Cancel</button>
      </div>` : `
      <div class="pf-sub">${pfShares(p.sh)} share${p.sh === 1 ? '' : 's'} · avg. ${FMT.usd(p.cost)} · now ${FMT.usd(c.price)}</div>`;
  return `
  <li class="pf-row${editing ? ' editing' : ''}" style="--w:${(w * 100).toFixed(2)}%">
    <a class="pf-id" href="#/company/${encodeURIComponent(c.t)}">
      <span class="pf-tk">${c.t}</span><span class="pf-nm">${escapeHtml(shortName(c))}</span>
    </a>
    <div class="pf-val"><b>${pfMoney(v)}</b><span>${(w * 100).toFixed(0)}% of portfolio</span></div>
    <div class="pf-gain ${g >= 0 ? 'up' : 'down'}"><b>${pfSigned(g)}</b><span>${FMT.pct(gp)}</span></div>
    <a class="pf-model" href="#/company/${encodeURIComponent(c.t)}" title="Our fair value ${fvStr(c.fv)}">
      <span class="rating-pill ${ratingClass(c.rating)}">${c.rating}</span>
      <span class="pf-fv">FV ${fvStr(c.fv)}</span>
    </a>
    <div class="pf-actions">
      ${editing ? '' : `<button type="button" class="pf-icon" data-pf-edit="${c.t}" aria-label="Edit ${c.t}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 20h4L19 9l-4-4L4 16v4z"/></svg></button>`}
      <button type="button" class="pf-icon" data-pf-remove="${c.t}" aria-label="Remove ${c.t}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
    </div>
    ${second}
    <div class="pf-weight" aria-hidden="true"></div>
  </li>`;
}

function pfAddFormHTML() {
  return `
  <form class="pf-addform" id="pf-addform" autocomplete="off">
    <div class="pf-field pf-search">
      <label for="pf-q">Company</label>
      <input id="pf-q" type="text" placeholder="Search a ticker or name, e.g. NVDA" aria-autocomplete="list" aria-controls="pf-suggest">
      <ul class="pf-suggest" id="pf-suggest" role="listbox" hidden></ul>
    </div>
    <div class="pf-field pf-qty">
      <div class="pf-qtyhead">
        <label for="pf-sh" id="pf-sh-lab">${pfMode() === 'cash' ? 'Amount ($)' : 'Shares'}</label>
        <span class="pf-mode" role="group" aria-label="Enter a dollar amount or a number of shares">
          <button type="button" data-pf-mode="cash" aria-pressed="${pfMode() === 'cash'}">$</button><button type="button" data-pf-mode="sh" aria-pressed="${pfMode() === 'sh'}">Shares</button>
        </span>
      </div>
      <input id="pf-sh" type="number" min="0" step="any" placeholder="${pfMode() === 'cash' ? '1000' : '10'}" inputmode="decimal">
      <small class="pf-hint" id="pf-hint" aria-live="polite"></small>
    </div>
    <div class="pf-field">
      <label for="pf-cost">Price paid <small>optional</small></label>
      <input id="pf-cost" type="number" min="0" step="any" placeholder="today's price">
    </div>
    <button type="submit" class="btn btn-violet pf-addbtn">Add</button>
    <p class="pf-msg" id="pf-msg" role="status"></p>
  </form>`;
}

function viewPortfolio() {
  pfLoad();
  const st = pfStats();
  const empty = PF.positions.length === 0;
  const gain = st.value - st.cost;
  const gainPct = st.cost > 0 ? gain / st.cost : 0;

  const head = `
  <section class="co-hero pf-hero">
    <div class="wrap">
      ${crumbs({ href: '#/', label: 'Home' }, { label: 'Portfolio' })}
      <h1 class="pf-title">Your portfolio</h1>
      <p class="pf-lede">${typeof FF_ACCT !== 'undefined' ? FF_ACCT.ledeText() : 'Add what you own, see it against our fair values, then stress-test it with a Monte Carlo simulation. Saved on this device only: no account, nothing sent anywhere.'}</p>
    </div>
  </section>`;

  if (empty) {
    return head + `
    <section style="padding-top:6px"><div class="wrap" id="pf-root">
      <div class="pf-empty">
        <h2>Start with one stock</h2>
        <p>Type a ticker or company name. You'll see what your holdings are worth, how much you're up, whether our model thinks they're cheap or expensive, and a Monte Carlo simulation of where they could go.</p>
        ${pfAddFormHTML()}
        <button type="button" class="pf-link" data-pf-example>Or look at an example portfolio first</button>
      </div>
      ${typeof FF_ACCT !== 'undefined' ? FF_ACCT.mineHTML() : ''}
    </div></section>`;
  }

  const rows = PF.positions.slice()
    .sort((a, b) => byT(b.t).price * b.sh - byT(a.t).price * a.sh)
    .map(p => pfRowHTML(p, st.value)).join('');

  const alloc = Object.entries(st.bySector).sort((a, b) => b[1] - a[1]);
  const allocBar = alloc.map(([k, v], i) =>
    `<div style="flex:${v.toFixed(2)};background:${SEG_COLORS[i % SEG_COLORS.length]}" title="${fmtSector(k)} ${(v / st.value * 100).toFixed(0)}%"></div>`).join('');
  const allocKey = alloc.map(([k, v], i) =>
    `<span><i style="background:${SEG_COLORS[i % SEG_COLORS.length]}"></i>${fmtSector(k)} <b>${(v / st.value * 100).toFixed(0)}%</b></span>`).join('');

  return head + `
  <section style="padding-top:6px"><div class="wrap" id="pf-root">
    ${PF.example ? `
    <div class="pf-example">This is an example portfolio, so you can see how it works.
      <button type="button" class="pf-link" data-pf-clear>Clear it and add your own</button></div>` : ''}

    <div class="pf-summary">
      <div class="pf-figs">
        <div><div class="pf-big">${FMT.usd(st.value, 0)}</div><div class="pf-cap">Worth today</div></div>
        <div class="pf-gainbig ${gain >= 0 ? 'up' : 'down'}">
          <div class="pf-big2">${pfSigned(gain)} <span>${FMT.pct(gainPct)}</span></div>
          <div class="pf-cap">Since you bought</div></div>
      </div>
      ${pfMeterHTML(st)}
      <p class="pf-verdict">${pfVerdict(st)}${st.nm ? ` <span>${st.nm} holding${st.nm > 1 ? 's have' : ' has'} no meaningful fair value and ${st.nm > 1 ? 'are' : 'is'} counted at market price.</span>` : ''}</p>
      ${typeof FF_MC !== 'undefined' ? `<button type="button" class="pf-link pf-mcjump" data-pf-mcjump>Stress-test this portfolio: what could the next few years look like? ↓</button>` : ''}
    </div>

    <div class="pf-addcard">
      <div class="pf-h3">Add a stock</div>
      ${pfAddFormHTML()}
    </div>

    <div class="pf-listhead"><span>Holding</span><span>Value</span><span>Gain</span><span>Our view</span><span></span></div>
    <ul class="pf-list">${rows}</ul>

    <div class="pf-alloc">
      <div class="pf-h3">Where your money is</div>
      <div class="pf-allocbar">${allocBar}</div>
      <div class="pf-allockey">${allocKey}</div>
    </div>
    ${typeof FF_MC !== 'undefined' ? mcPanelHTML() : ''}
    ${typeof FF_ACCT !== 'undefined' ? FF_ACCT.mineHTML() : ''}
    <p class="pf-foot">Fair values come from ${MODEL.cur === 'mx' ? 'the peer multiples model' : 'our DCF model'} and update every market day. Not investment advice.</p>
  </div></section>`;
}

/* ------------------------------------------------------------ behaviour --- */

function pfRefresh(focusSearch, loaded) {
  // A newly added holding's price history arrives with its detail file
  // (detail.js); the simulation needs it, so fetch it first.
  const need = PF.positions.map(p => p.t);
  if (!loaded && typeof FFD !== 'undefined' && !FFD.ready(need)) {
    const go = () => pfRefresh(focusSearch, true);
    FFD.load(need).then(go, go);
    return;
  }
  // Re-render the page in place, without the router's jump to the top.
  const y = window.scrollY;
  APP.innerHTML = viewPortfolio();
  mountPortfolio(APP);
  if (typeof glossAnnotate === 'function') glossAnnotate(APP);
  window.scrollTo(0, y);
  if (focusSearch) document.getElementById('pf-q')?.focus({ preventScroll: true });
}

function pfMsg(text, ok) {
  const el = document.getElementById('pf-msg');
  if (!el) return;
  el.textContent = text;
  el.className = 'pf-msg ' + (ok ? 'ok' : 'err');
  if (ok) setTimeout(() => { if (el.textContent === text) el.textContent = ''; }, 2600);
}

function pfMatches(q) {
  q = q.trim().toLowerCase();
  if (!q) return [];
  const scored = [];
  for (const c of FF_DATA.companies) {
    const t = c.t.toLowerCase(), n = c.n.toLowerCase();
    let s = -1;
    if (t === q) s = 0;
    else if (t.startsWith(q)) s = 1;
    else if (n.startsWith(q)) s = 2;
    else if (n.includes(' ' + q)) s = 3;
    else if (n.includes(q)) s = 4;
    if (s >= 0) scored.push([s, c]);
  }
  return scored.sort((a, b) => a[0] - b[0] || a[1].t.localeCompare(b[1].t)).slice(0, 6).map(x => x[1]);
}

function mountPortfolio(root) {
  const el = (root || document).querySelector('#pf-root');
  if (!el || el.dataset.mounted) return;
  el.dataset.mounted = '1';

  const form = el.querySelector('#pf-addform');
  const q = el.querySelector('#pf-q'), list = el.querySelector('#pf-suggest');
  const shIn = el.querySelector('#pf-sh'), costIn = el.querySelector('#pf-cost');
  let picked = null, hits = [], active = -1;

  const hint = el.querySelector('#pf-hint'), shLab = el.querySelector('#pf-sh-lab');
  const current = () => picked || (hits.length === 1 ? hits[0] : byT(q.value.trim().toUpperCase()));
  const priceFor = c => { const raw = costIn.value.trim(); return raw === '' ? (c ? c.price : NaN) : parseFloat(raw); };
  // what the number typed comes to: shares for an amount, an amount for shares
  const updHint = () => {
    const c = current(), v = parseFloat(shIn.value), px = priceFor(c);
    if (!c || !(v > 0) || !(px > 0)) { hint.textContent = ''; return; }
    hint.textContent = pfMode() === 'cash'
      ? `≈ ${pfShares(v / px)} ${c.t} share${v / px === 1 ? '' : 's'} at ${FMT.usd(px)}`
      : `= ${FMT.usd(v * px, 2)} at ${FMT.usd(px)}`;
  };
  const setMode = m => {
    pfSetMode(m);
    el.querySelectorAll('[data-pf-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.pfMode === pfMode())));
    shLab.textContent = pfMode() === 'cash' ? 'Amount ($)' : 'Shares';
    shIn.placeholder = pfMode() === 'cash' ? '1000' : '10';
    updHint();
    shIn.focus();
  };
  el.querySelectorAll('[data-pf-mode]').forEach(b => b.addEventListener('click', () => setMode(b.dataset.pfMode)));
  shIn.addEventListener('input', updHint);
  costIn.addEventListener('input', updHint);

  const pick = c => {
    picked = c;
    q.value = `${c.t} · ${c.n}`;
    costIn.placeholder = `today ${FMT.usd(c.price)}`;
    list.hidden = true;
    updHint();
    shIn.focus();
  };
  const draw = () => {
    list.innerHTML = hits.map((c, i) => `
      <li role="option" data-i="${i}" class="${i === active ? 'on' : ''}" aria-selected="${i === active}">
        <b>${c.t}</b><span>${c.n}</span><em>${FMT.usd(c.price)}</em></li>`).join('');
    list.hidden = !hits.length;
  };

  q.addEventListener('input', () => {
    picked = null;
    costIn.placeholder = "today's price";
    hits = pfMatches(q.value); active = hits.length ? 0 : -1; draw();
    updHint();
  });
  q.addEventListener('keydown', e => {
    if (list.hidden) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); active = Math.min(hits.length - 1, active + 1); draw(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); active = Math.max(0, active - 1); draw(); }
    else if (e.key === 'Enter' && hits[active]) { e.preventDefault(); pick(hits[active]); }
    else if (e.key === 'Escape') { list.hidden = true; }
  });
  q.addEventListener('blur', () => setTimeout(() => { list.hidden = true; }, 150));
  list.addEventListener('mousedown', e => {
    const li = e.target.closest('li');
    if (li) { e.preventDefault(); pick(hits[+li.dataset.i]); }
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const c = current();
    const qty = parseFloat(shIn.value);
    const cost = priceFor(c);
    const cash = pfMode() === 'cash';
    if (!c) { pfMsg('Pick a company from the list.', false); q.focus(); return; }
    if (!(qty > 0)) { pfMsg(cash ? 'Enter how much you put in, in dollars.' : 'Enter how many shares you own.', false); shIn.focus(); return; }
    if (!(cost >= 0) || (cash && !(cost > 0))) { pfMsg('Enter the price you paid per share, or leave it blank.', false); costIn.focus(); return; }
    const sh = cash ? qty / cost : qty;
    if (sh > 1e9 || cost > 1e7 || (cash && qty > 1e10)) { pfMsg('That looks like a typo. Check the numbers.', false); return; }
    if (PF.example) { PF.positions = []; PF.example = false; }
    const had = PF.positions.some(p => p.t === c.t);
    pfAdd(c.t, sh, cost);
    pfRefresh(true);
    const what = cash ? ` (${pfShares(sh)} share${sh === 1 ? '' : 's'})` : '';
    pfMsg(had ? `Added to your ${c.t} position${what}. Average price updated.` : `${c.t} added${what}.`, true);
  });

  el.addEventListener('click', e => {
    const t = e.target.closest('[data-pf-edit],[data-pf-remove],[data-pf-save],[data-pf-cancel],[data-pf-example],[data-pf-clear],[data-pf-mcjump]');
    if (!t) return;
    if ('pfMcjump' in t.dataset) {
      const panel = document.getElementById('pf-mc');
      if (panel) panel.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    }
    else if (t.dataset.pfEdit) { PF.editing = t.dataset.pfEdit; pfRefresh(); document.querySelector('.pf-edit input')?.focus(); }
    else if (t.dataset.pfRemove) { if (PF.editing === t.dataset.pfRemove) PF.editing = null; pfRemove(t.dataset.pfRemove); pfRefresh(); }
    else if (t.dataset.pfSave) {
      const id = 'pf-' + t.dataset.pfSave.replace(/[^a-z0-9]/gi, '');
      const sh = parseFloat(document.getElementById(id + '-sh').value);
      const cost = parseFloat(document.getElementById(id + '-cost').value);
      if (!(sh > 0) || !(cost >= 0)) { alertRow(t); return; }
      pfUpdate(t.dataset.pfSave, sh, cost); PF.editing = null; pfRefresh();
    }
    else if ('pfCancel' in t.dataset) { PF.editing = null; pfRefresh(); }
    else if ('pfExample' in t.dataset) {
      PF.positions = PF_EXAMPLE.filter(p => byT(p.t)).map(p => ({ ...p }));
      PF.example = true; pfSave(); pfRefresh();
    }
    else if ('pfClear' in t.dataset) { PF.positions = []; PF.example = false; pfSave(); pfRefresh(true); }
  });

  // in the edit row, amount = shares × average price: change one, the other follows
  el.addEventListener('input', e => {
    const f = e.target.dataset && e.target.dataset.pfSync;
    if (!f) return;
    const box = e.target.closest('.pf-edit');
    const get = k => box.querySelector(`[data-pf-sync="${k}"]`);
    const amt = parseFloat(get('amt').value), sh = parseFloat(get('sh').value), cost = parseFloat(get('cost').value);
    if (f === 'amt' && amt >= 0 && cost > 0) get('sh').value = +(amt / cost).toFixed(6);
    else if ((f === 'sh' || f === 'cost') && sh >= 0 && cost >= 0) get('amt').value = +(sh * cost).toFixed(2);
  });

  el.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.closest('.pf-edit')) {
      e.preventDefault();
      e.target.closest('.pf-row').querySelector('[data-pf-save]')?.click();
    } else if (e.key === 'Escape' && e.target.closest('.pf-edit')) {
      PF.editing = null; pfRefresh();
    }
  });

  function alertRow(btn) {
    const box = btn.closest('.pf-edit');
    box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake');
  }

  mcMount(el);
}

/* ===================== MONTE CARLO PANEL (Portfolio page) =====================
   The maths lives in montecarlo.js and is tested on its own. This is the part
   that asks it the question and draws the answer.

   The picture is a fan: the lilac bands are where the portfolio could land if
   every stock simply earns a normal return, and the dashed gold line is the
   middle outcome if prices also move toward OUR fair values. Gold is the site's
   colour for "what we think it's worth", so the reader sees at a glance what
   the valuations add, and how much of the picture is just luck. */

const MC_KEY = 'freeflow.mc.v1';
const MCUI = { years: 3, method: 'normal', salt: 0, loaded: false, key: '', out: null };

function mcLoad() {
  if (MCUI.loaded) return;
  MCUI.loaded = true;
  try {
    const s = JSON.parse(localStorage.getItem(MC_KEY) || 'null');
    if (s && [1, 3, 5].includes(s.years)) MCUI.years = s.years;
    if (s && (s.method === 'normal' || s.method === 'bootstrap')) MCUI.method = s.method;
  } catch (e) { /* storage blocked: the defaults are fine */ }
}
function mcSave() {
  try { localStorage.setItem(MC_KEY, JSON.stringify({ years: MCUI.years, method: MCUI.method })); } catch (e) { /* ignore */ }
}

const mcDay = d => Math.round(d.getTime() / 86400000);
const mcPct = p => p < 0.005 ? '<1%' : p > 0.995 ? '>99%' : Math.round(p * 100) + '%';
const mcYears = y => y === 1 ? '1 year' : y + ' years';

/* $12.5k, $1.2M: short enough for an axis or the end of a line. */
function mcShort(v) {
  const a = Math.abs(v), s = v < 0 ? '-' : '';
  const f = (x, d) => String(+x.toFixed(d));
  if (a >= 1e9) return s + '$' + f(a / 1e9, 2) + 'B';
  if (a >= 1e6) return s + '$' + f(a / 1e6, a >= 1e7 ? 1 : 2) + 'M';
  if (a >= 1e5) return s + '$' + f(a / 1e3, 0) + 'k';
  if (a >= 1e3) return s + '$' + f(a / 1e3, a >= 1e4 ? 1 : 2) + 'k';
  return s + '$' + f(a, 0);
}

function mcWhen(m) {
  if (m === 0) return 'Today';
  if (m < 12) return m + (m === 1 ? ' month' : ' months');
  const y = Math.floor(m / 12), r = m % 12;
  return y + (y === 1 ? ' year' : ' years') + (r ? ' ' + r + ' mo' : '');
}

function mcKey() {
  return JSON.stringify([PF.positions.map(p => { const c = byT(p.t); return [p.t, p.sh, c.price, c.fv]; }),
    MCUI.years, MCUI.method, MCUI.salt, MODEL.cur]);
}

function mcInputs() {
  const holdings = PF.positions.map(p => {
    const c = byT(p.t), s = pcSeries(p.t);
    return { t: p.t, value: c.price * p.sh, price: c.price, fv: c.fv,
             dates: s ? s.dates.map(mcDay) : [], closes: s ? s.closes : [] };
  });
  const m = pcSeries('^GSPC');
  return { holdings, market: m ? { dates: m.dates.map(mcDay), closes: m.closes } : null };
}

/* One run. Same portfolio, same settings, same answer every time: the seed comes
   from the tickers, and only "run again" changes it. */
function mcCompute() {
  const inp = mcInputs();
  const prep = FF_MC.prepare(inp.holdings, inp.market);
  if (!prep.ok) return { err: 'history' };
  const seed = FF_MC.hashSeed(inp.holdings.map(h => h.t).sort().join(',') + '|' + MCUI.method + '|' + MCUI.salt);
  const res = FF_MC.run(prep, inp.holdings, { months: MCUI.years * 12, method: MCUI.method, seed });
  return { res, holdings: inp.holdings };
}

function mcPanelHTML() {
  mcLoad();
  const seg = (attr, cur, opts) => opts.map(([v, label, tip]) =>
    `<button type="button" class="pc-range${String(cur) === String(v) ? ' on' : ''}" ${attr}="${v}" aria-pressed="${String(cur) === String(v)}"${tip ? ` title="${tip}"` : ''}>${label}</button>`).join('');
  return `
  <section class="pf-mc" id="pf-mc" aria-labelledby="pf-mc-h">
    <div class="pf-mc-top">
      <div>
        <div class="pf-mc-kicker">Monte Carlo simulation</div>
        <h2 class="pf-mc-title" id="pf-mc-h">Where could your portfolio go?</h2>
      </div>
      <div class="pf-mc-ctl">
        <div class="pc-ranges" role="group" aria-label="How far ahead">${seg('data-mc-years', MCUI.years, [[1, '1 year'], [3, '3 years'], [5, '5 years']])}</div>
        <div class="pc-ranges" role="group" aria-label="How the futures are drawn">${seg('data-mc-method', MCUI.method, [
          ['normal', 'Bell curve', 'Smooth random moves, as big as the past year’s and moving together the same way'],
          ['bootstrap', 'Replay', 'Reshuffles real month-long stretches from the past year, so a past crash can happen again']])}</div>
      </div>
    </div>
    <p class="pf-mc-lede">We play out thousands of possible futures for exactly what you hold. Each one uses how these stocks really moved over the past year, and how they moved <em>together</em>, then shows the range of places you could end up.</p>
    <div class="pf-mc-body" id="pf-mc-body" aria-live="polite"><div class="pf-mc-wait">Running the simulation…</div></div>
  </section>`;
}

/* ---- the fan chart ------------------------------------------------------- */

function mcFanSVG(res, W, geo) {
  const N = res.neutral, V = res.view, S = res.start, M = res.months;
  const hasView = res.tilted.length > 0;
  const narrow = W < 520;
  const H = narrow ? 250 : 320;

  let lo = S, hi = S;
  for (let m = 0; m <= M; m++) {
    lo = Math.min(lo, N.bands[0][m], hasView ? V.bands[2][m] : lo);
    hi = Math.max(hi, N.bands[4][m], hasView ? V.bands[2][m] : hi);
  }
  const pad = (hi - lo) * 0.06 || hi * 0.05;
  lo = Math.max(0, lo - pad); hi += pad;
  const ticks = pcNiceTicks(lo, hi, narrow ? 3 : 4);
  const padL = Math.max(44, 14 + 6.6 * Math.max(...ticks.map(t => mcShort(t).length)));
  const padR = narrow ? 58 : 74, padT = 12, padB = 26;
  const X = m => padL + (m / M) * (W - padL - padR);
  const Y = v => padT + (1 - (v - lo) / (hi - lo)) * (H - padT - padB);
  Object.assign(geo, { X, Y, M, W, H, padL, padR, padT, padB });

  const line = a => Array.from(a, (v, m) => (m ? 'L' : 'M') + X(m).toFixed(1) + ',' + Y(v).toFixed(1)).join('');
  const band = (top, bot) => {
    let d = line(top);
    for (let m = M; m >= 0; m--) d += 'L' + X(m).toFixed(1) + ',' + Y(bot[m]).toFixed(1);
    return d + 'Z';
  };

  const grid = ticks.filter(t => Y(t) > padT - 2 && Y(t) < H - padB + 1).map(t => `
    <line x1="${padL}" x2="${W - padR}" y1="${Y(t).toFixed(1)}" y2="${Y(t).toFixed(1)}" class="pc-grid"/>
    <text x="${padL - 10}" y="${(Y(t) + 3.5).toFixed(1)}" class="pc-axis" text-anchor="end">${mcShort(t)}</text>`).join('');

  const monthly = M <= 12;
  const step = monthly ? 3 : (X(12) - X(0) < 56 ? 24 : 12);       // thin the labels when the plot is narrow
  const marks = [];
  for (let m = 0; m <= M; m += step) marks.push(m);
  if (marks[marks.length - 1] !== M && X(M) - X(marks[marks.length - 1]) >= 36) marks.push(M);
  const xl = marks.map(m => {
    const lab = m === 0 ? 'Today' : monthly ? (m === 12 ? '1y' : m + 'm') : (m / 12) + 'y';
    return `<text x="${X(m).toFixed(1)}" y="${H - 8}" class="pc-axis" text-anchor="${m === 0 ? 'start' : m === M ? 'end' : 'middle'}">${lab}</text>`;
  });

  // line-end labels, nudged apart if the two medians finish close together
  let yn = Y(N.median), yv = hasView ? Y(V.median) : null;
  if (hasView && Math.abs(yn - yv) < 13) {
    const push = (13 - Math.abs(yn - yv)) / 2;
    if (yn <= yv) { yn -= push; yv += push; } else { yn += push; yv -= push; }
  }
  const ex = (W - padR + 7).toFixed(1);

  return `
  <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="pc-svg mc-svg" aria-hidden="true">
    ${grid}
    <path d="${band(N.bands[4], N.bands[0])}" class="mc-band wide"/>
    <path d="${band(N.bands[3], N.bands[1])}" class="mc-band mid"/>
    <line x1="${padL}" x2="${W - padR}" y1="${Y(S).toFixed(1)}" y2="${Y(S).toFixed(1)}" class="mc-today"/>
    <path d="${line(N.bands[2])}" class="mc-median"/>
    ${hasView ? `<path d="${line(V.bands[2])}" class="mc-view"/>` : ''}
    <text x="${ex}" y="${(yn + 4).toFixed(1)}" class="mc-endlab">${mcShort(N.median)}</text>
    ${hasView ? `<text x="${ex}" y="${(yv + 4).toFixed(1)}" class="mc-endlab gold">${mcShort(V.median)}</text>` : ''}
    ${xl.join('')}
    <g class="mc-cross" style="display:none">
      <line class="mc-cross-line" y1="${padT}" y2="${H - padB}"/>
      <circle class="mc-dot" r="4"/>${hasView ? '<circle class="mc-dot gold" r="4"/>' : ''}
    </g>
  </svg>`;
}

function mcReadHTML(res, m) {
  const N = res.neutral, V = res.view, hasView = res.tilted.length > 0;
  return `<span class="mc-r-when">${m === res.months ? 'After ' + mcWhen(m) : mcWhen(m)}</span>
    <span>Bad case <b>${pfMoney(N.bands[0][m])}</b></span>
    <span class="mid">Middle <b>${pfMoney(N.bands[2][m])}</b></span>
    <span>Good case <b>${pfMoney(N.bands[4][m])}</b></span>
    ${hasView ? `<span class="gold">With our view <b>${pfMoney(V.bands[2][m])}</b></span>` : ''}`;
}

/* ---- the numbers under the chart ---------------------------------------- */

function mcBodyHTML(out) {
  const { res, holdings } = out;
  const N = res.neutral, V = res.view, S = res.start, rk = res.risk;
  const yrs = mcYears(MCUI.years);
  const chg = v => FMT.pct(v / S - 1, 0);
  const hasView = res.tilted.length > 0;

  const tile = (k, v, s, cls = '') => `<div class="mc-tile ${cls}"><div class="mc-k">${k}</div><div class="mc-v">${v}</div><div class="mc-s">${s}</div></div>`;
  const tiles = [
    tile('Bad case', pfMoney(N.p05), `${chg(N.p05)}. 1 in 20 futures end lower, averaging ${pfMoney(N.avgWorst5)}`, 'bad'),
    tile('Middle outcome', pfMoney(N.median), `${chg(N.median)} after ${yrs}`),
    tile('Good case', pfMoney(N.p95), `${chg(N.p95)}. 1 in 20 futures end higher`, 'good'),
    tile('Chance you end lower', mcPct(N.probLoss), `of futures finish below what you hold today`),
    tile('Chance of a 20% fall', mcPct(N.probDrop20), `at some point on the way (month-end values)`),
  ].join('');

  // our view
  const modelName = MODEL.cur === 'mx' ? 'peer-multiples' : 'DCF';
  let viewHTML = '';
  if (hasView) {
    const d = V.median / N.median - 1;
    const lead = Math.abs(d) < 0.01
      ? `Our fair values are close to today’s prices, so they barely change this picture.`
      : d > 0
        ? `If prices move toward our fair values, the middle outcome rises to <b>${pfMoney(V.median)}</b> (${chg(V.median)}) and the chance of ending lower goes from ${mcPct(N.probLoss)} to <b>${mcPct(V.probLoss)}</b>.`
        : `On balance our fair values sit below today’s prices. If prices move toward them, the middle outcome falls to <b>${pfMoney(V.median)}</b> (${chg(V.median)}) and the chance of ending lower rises from ${mcPct(N.probLoss)} to <b>${mcPct(V.probLoss)}</b>.`;
    const left = holdings.filter(h => !res.tilted.includes(h.t)).map(h => h.t);
    viewHTML = `
    <div class="pf-mc-view">
      <div class="pf-mc-viewtag"><i></i>With our view</div>
      <p>${lead}</p>
      <small>A scenario, not a forecast: it assumes half the gap to each ${modelName} fair value closes over three years, at most 10% a year.${left.length ? ` ${left.length > 3 ? left.length + ' holdings' : left.join(', ')} ${left.length === 1 ? 'has' : 'have'} no usable fair value to move toward, so ${left.length === 1 ? 'it is' : 'they are'} left alone.` : ''}</small>
    </div>`;
  }

  // where the risk comes from
  const rows = rk.holdings.slice(0, 6);
  const topScale = Math.max(...rows.map(r => Math.max(r.weight, r.share)), 1e-9);
  const gapRow = rk.holdings.slice().sort((a, b) => (b.share - b.weight) - (a.share - a.weight))[0];
  const insight = gapRow && gapRow.share - gapRow.weight >= 0.06 && gapRow.share >= 0.2
    ? `<b>${gapRow.t}</b> is ${Math.round(gapRow.weight * 100)}% of your money but ${Math.round(gapRow.share * 100)}% of your risk.`
    : `Your risk is spread about in line with your money.`;
  const swing = Math.round(rk.portVol * 100), avg = Math.round(rk.avgVol * 100);
  const cut = rk.avgVol > 0 ? 1 - rk.portVol / rk.avgVol : 0;
  const divers = rk.holdings.length < 2
    ? `A typical year moves your portfolio by about ±${swing}%. It is one stock, so nothing is cushioning that.`
    : cut >= 0.05
      ? `A typical year moves your portfolio by about ±${swing}%. Its holdings average ±${avg}% on their own; owning them together cuts that by ${Math.round(cut * 100)}% because they don’t all move at once.`
      : `A typical year moves your portfolio by about ±${swing}%. Your holdings mostly move together, so owning several doesn’t smooth the ride much.`;
  const riskRows = rows.map(r => `
    <li class="mc-risk-row">
      <a class="mc-rt" href="#/company/${encodeURIComponent(r.t)}">${r.t}</a>
      <div class="mc-bars" aria-hidden="true">
        <div class="mc-bar money" style="width:${Math.max(1.5, r.weight / topScale * 100).toFixed(1)}%"></div>
        <div class="mc-bar risk" style="width:${Math.max(1.5, r.share / topScale * 100).toFixed(1)}%"></div>
      </div>
      <div class="mc-rn"><span>${Math.round(r.weight * 100)}% of money</span><b>${Math.round(r.share * 100)}% of risk</b></div>
    </li>`).join('');

  // honest notes about the data
  const stand = [], flat = [];
  holdings.forEach((h, k) => { if (res.kinds[k] === 'proxy') stand.push(h.t); else if (res.kinds[k] === 'flat') flat.push(h.t); });
  const list = a => a.length > 3 ? a.length + ' holdings' : a.join(', ');
  const dataNote = [
    stand.length ? `${list(stand)} ${stand.length === 1 ? 'has' : 'have'} too little price history, so ${stand.length === 1 ? 'it moves' : 'they move'} like the S&P 500 here.` : '',
    flat.length ? `${list(flat)} ${flat.length === 1 ? 'has' : 'have'} no price history and ${flat.length === 1 ? 'is' : 'are'} held at today’s value.` : '',
  ].filter(Boolean).join(' ');
  const fromTo = d => new Date(d * 86400000).toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', year: 'numeric' });
  const how = MCUI.method === 'bootstrap'
    ? `Each future is built from random month-long stretches of what these stocks actually did between ${fromTo(res.from)} and ${fromTo(res.to)} (${res.T} trading days), so real crashes and rallies can repeat. One year is a short memory, so treat the bad case as a floor you shouldn’t count on.`
    : `Each future adds random price moves, month by month, as big as these stocks’ moves between ${fromTo(res.from)} and ${fromTo(res.to)} (${res.T} trading days) and moving together the same way. Real markets have fatter tails than a bell curve, so try Replay as well.`;

  return `
  <div class="pf-mc-read" id="pf-mc-read" aria-live="off">${mcReadHTML(res, res.months)}</div>
  <figure class="pf-mc-chart" id="pf-mc-plot" tabindex="0" role="img"
    aria-label="Fan chart of ${res.paths.toLocaleString('en-US')} simulated futures. After ${yrs}, your ${mcShort(S)} could end between ${mcShort(N.p05)} and ${mcShort(N.p95)} in nine futures out of ten, with a middle outcome of ${mcShort(N.median)}."></figure>
  <div class="pf-mc-legend">
    <span><i class="lg-wide"></i>9 in 10 futures land here</span>
    <span><i class="lg-mid"></i>Middle half</span>
    <span><i class="lg-med"></i>Middle outcome</span>
    ${hasView ? '<span><i class="lg-view"></i>If our fair values are right</span>' : ''}
    <span><i class="lg-today"></i>What you hold today</span>
  </div>

  <div class="mc-tiles">${tiles}</div>
  ${viewHTML}

  <div class="pf-mc-risk">
    <div class="pf-h3">Where your risk comes from</div>
    <p class="pf-mc-insight">${insight} ${divers}</p>
    <ul class="mc-risk">${riskRows}</ul>
    ${rk.holdings.length > rows.length ? `<p class="pf-mc-more">and ${rk.holdings.length - rows.length} smaller holding${rk.holdings.length - rows.length === 1 ? '' : 's'}</p>` : ''}
    <div class="mc-risk-key"><span><i class="money"></i>Share of your money</span><span><i class="risk"></i>Share of your risk</span></div>
  </div>

  <div class="pf-mc-note">
    <p><b>How to read this.</b> ${res.paths.toLocaleString('en-US')} futures, each starting from what you hold today. ${how} Every stock is assumed to earn ${Math.round(res.baseDrift * 100)}% a year on average, because one year of past returns says very little about the next. No trading, dividends, fees or tax. It shows the range of what could happen, not what will.${dataNote ? ' ' + dataNote : ''}</p>
    <button type="button" class="pf-link" data-mc-again>Run it again with new random numbers</button>
  </div>`;
}

function mcShow(body, out) {
  body.classList.remove('busy');
  if (out.err) {
    body.innerHTML = out.err === 'history'
      ? `<div class="pf-mc-empty"><b>Not enough price history yet.</b> The simulation needs about three months of daily prices for your holdings. They build up on their own with every daily update, and everything else on this page already works.</div>`
      : `<div class="pf-mc-empty"><b>The simulation couldn’t run for this portfolio.</b> Everything else on this page still works.</div>`;
    return;
  }
  body.innerHTML = mcBodyHTML(out);
  mcMountFan(body, out.res);
}

function mcMountFan(body, res) {
  const fig = body.querySelector('#pf-mc-plot'), read = body.querySelector('#pf-mc-read');
  if (!fig) return;
  const geo = {};
  const draw = () => {
    const W = Math.round(fig.clientWidth);
    if (W < 200) return;
    fig.innerHTML = mcFanSVG(res, W, geo);
  };
  draw();
  if ('ResizeObserver' in window) {
    let last = 0;
    new ResizeObserver(() => { const w = Math.round(fig.clientWidth); if (w && w !== last) { last = w; draw(); } }).observe(fig);
  } else window.addEventListener('resize', draw);

  // scrub along the fan to read any month
  const show = m => {
    const svg = fig.querySelector('.mc-svg');
    if (!svg || !geo.X) return;
    const g = svg.querySelector('.mc-cross'), x = geo.X(m);
    g.style.display = m === res.months && !fig.matches(':hover, :focus') ? 'none' : '';
    g.querySelector('.mc-cross-line').setAttribute('x1', x); g.querySelector('.mc-cross-line').setAttribute('x2', x);
    const dots = g.querySelectorAll('.mc-dot');
    dots[0].setAttribute('cx', x); dots[0].setAttribute('cy', geo.Y(res.neutral.bands[2][m]));
    if (dots[1]) { dots[1].setAttribute('cx', x); dots[1].setAttribute('cy', geo.Y(res.view.bands[2][m])); }
    read.innerHTML = mcReadHTML(res, m);
  };
  const monthAt = ev => {
    const r = fig.getBoundingClientRect();
    const f = (ev.clientX - r.left - geo.padL) / (geo.W - geo.padL - geo.padR);
    return Math.max(0, Math.min(res.months, Math.round(f * res.months)));
  };
  let cur = res.months;
  fig.addEventListener('pointermove', ev => { cur = monthAt(ev); show(cur); });
  fig.addEventListener('pointerleave', () => { cur = res.months; show(cur); });
  fig.addEventListener('keydown', ev => {
    if (ev.key === 'ArrowLeft') { cur = Math.max(0, cur - 1); show(cur); ev.preventDefault(); }
    else if (ev.key === 'ArrowRight') { cur = Math.min(res.months, cur + 1); show(cur); ev.preventDefault(); }
    else if (ev.key === 'Home') { cur = 0; show(cur); ev.preventDefault(); }
    else if (ev.key === 'End') { cur = res.months; show(cur); ev.preventDefault(); }
  });
  fig.addEventListener('blur', () => { cur = res.months; show(cur); });
}

function mcRun(root) {
  const body = root.querySelector('#pf-mc-body');
  if (!body) return;
  const key = mcKey();
  if (MCUI.key === key && MCUI.out) { mcShow(body, MCUI.out); return; }
  if (body.querySelector('.pf-mc-chart')) body.classList.add('busy');
  // Let the page paint first; the run itself takes a fraction of a second.
  setTimeout(() => {
    if (!body.isConnected || mcKey() !== key) return;
    let out;
    try { out = mcCompute(); } catch (e) { console.warn('Monte Carlo run failed:', e); out = { err: 'failed' }; }
    MCUI.key = key; MCUI.out = out;
    mcShow(body, out);
  }, 30);
}

function mcMount(el) {
  const panel = el.querySelector('#pf-mc');
  if (!panel) return;
  panel.addEventListener('click', e => {
    const t = e.target.closest('[data-mc-years],[data-mc-method],[data-mc-again]');
    if (!t) return;
    if (t.dataset.mcYears) MCUI.years = +t.dataset.mcYears;
    else if (t.dataset.mcMethod) MCUI.method = t.dataset.mcMethod;
    else MCUI.salt += 1;
    mcSave();
    panel.querySelectorAll('[data-mc-years]').forEach(b => { const on = +b.dataset.mcYears === MCUI.years; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    panel.querySelectorAll('[data-mc-method]').forEach(b => { const on = b.dataset.mcMethod === MCUI.method; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    mcRun(panel);
  });
  mcRun(panel);
}

/* ======================= FINANCIAL ANALYSIS TAB =======================
   Deliberately NOT a fabricated three-statement model. We don't hold filed
   income statements or balance sheets for 100 companies, and inventing them
   on a valuation site would be worse than useless. What this does instead is
   analyse the figures we genuinely have — revenue, free cash flow, net
   debt/cash, share count — the way an analyst reads a company: margin
   quality, leverage, capital returns, and where each metric sits against
   its own sector. Every number here traces back to a model input or a
   published market price. */

function pctlBar(label, value, pctl, hint) {
  const p = Math.max(0, Math.min(100, pctl ?? 50));
  return `
    <div class="fin-metric">
      <div class="fin-metric-top">
        <span class="fin-metric-label">${label}</span>
        <span class="fin-metric-value">${value}</span>
      </div>
      <div class="fin-track"><div class="fin-fill" style="width:${p}%"></div>
        <div class="fin-marker" style="left:${p}%"></div></div>
      <div class="fin-metric-hint">${p}th percentile in sector · ${hint}</div>
    </div>`;
}

function panelFinancials(c) {
  const s = sectorMeta(c.sec);
  const isBank = !!c.ri || (c.sec === 'financials' && c.netdebt === 0);
  const y1 = c.model[0], y5 = c.model[4];
  const marginDelta = (c.m1 - c.m0) * 100;

  // Common-size revenue: each segment as a share of the total.
  const segRows = c.segs.map((sg, i) => `
    <tr>
      <td>${sg[0]}</td>
      <td class="num">${FMT.usdB(c.rev * sg[1] / 100)}</td>
      <td class="num">${sg[1]}%</td>
      <td style="width:34%">
        <div style="height:7px;background:var(--surface-3);border-radius:4px;overflow:hidden">
          <div style="width:${sg[1]}%;height:100%;background:${SEG_COLORS[i % SEG_COLORS.length]}"></div>
        </div>
      </td>
    </tr>`).join('');

  const leverage = c.nd_fcf === null ? '—'
    : c.netdebt < 0 ? `Net cash` : `${c.nd_fcf.toFixed(1)}x FCF`;
  const leverageNote = c.netdebt < 0
    ? `Holds ${FMT.usdB(Math.abs(c.netdebt))} more cash than debt — no solvency question here.`
    : c.nd_fcf === null ? 'Free cash flow is negative, so this ratio is not meaningful.'
    : c.nd_fcf > 5 ? `Would take about ${c.nd_fcf.toFixed(0)} years of current free cash flow to clear the debt. That's high, and it constrains what management can do next.`
    : `About ${c.nd_fcf.toFixed(1)} years of free cash flow would clear the debt — comfortable.`;

  return `
  <div class="comp-note" style="margin-bottom:26px;">
    This is an analysis of the figures behind the valuation — revenue, free cash flow, leverage and capital structure — not a reproduction of the company's filed income statement and balance sheet. Everything below traces to a model input or a market price, and each metric is ranked against the ${s.n} companies in this library.
  </div>

  <div class="two-col">
    <div>
      <h4 style="font-family:var(--font-display);font-size:19px;font-weight:400;color:var(--text);letter-spacing:-.01em;margin-bottom:16px;">Earnings Quality &amp; Margins</h4>
      <div class="card" style="margin-bottom:20px;">
        ${pctlBar('Cash margin', FMT.pctPlain(c.m0), c.pctl.m0,
          'share of revenue that becomes cash the model values')}
        ${pctlBar('Free cash flow yield', FMT.pctPlain(c.fcf_yield), c.pctl.fcf_yield,
          'reported free cash flow per dollar of market cap')}
        ${pctlBar('Rule of 40', c.rule40.toFixed(0), c.pctl.rule40,
          'growth plus margin; above 40 is the usual bar')}
        <p style="font-size:11.5px;color:var(--text-dim);margin:14px 0 0;">
          ${marginDelta >= 0
            ? `Our model assumes the margin expands by about ${marginDelta.toFixed(1)} points by year five, from ${FMT.pctPlain(c.m0)} to ${FMT.pctPlain(c.m1)}. That expansion is an assumption, not a fact — if it doesn't happen, the fair value falls.`
            : `Our model assumes the margin compresses by about ${Math.abs(marginDelta).toFixed(1)} points by year five, from ${FMT.pctPlain(c.m0)} to ${FMT.pctPlain(c.m1)}.`}
          ${riKind(c) === 'utility' ? ' For a regulated utility the margin here is the cash paid out to shareholders, because free cash flow is negative while it builds.' : isBank ? ' For banks we treat net revenue as the top line and distributable net income as the margin, so these are not directly comparable to an industrial company.' : ''}
        </p>
      </div>

      <h4 style="font-family:var(--font-display);font-size:19px;font-weight:400;color:var(--text);letter-spacing:-.01em;margin-bottom:16px;">Revenue Composition</h4>
      <div class="table-wrap" style="margin-bottom:20px;">
        <table class="ff-table seg-table" style="font-size:13px;">
          <thead><tr><th>Segment</th><th class="num">Revenue</th><th class="num">Share</th><th><span class="sr-only">Share bar</span></th></tr></thead>
          <tbody>${segRows}</tbody>
          <tfoot><tr style="border-top:1px solid var(--line)">
            <td style="padding:12px 16px;color:var(--text)">Total</td>
            <td class="num" style="padding:12px 16px;color:var(--text)">${FMT.usdB(c.rev)}</td>
            <td class="num" style="padding:12px 16px;color:var(--text)">100%</td><td></td>
          </tr></tfoot>
        </table>
      </div>

      <h4 style="font-family:var(--font-display);font-size:19px;font-weight:400;color:var(--text);letter-spacing:-.01em;margin-bottom:16px;">Valuation vs Sector</h4>
      <div class="card">
        ${pctlBar('EV / Sales', FMT.x(c.ev_sales), c.pctl.ev_sales,
          `sector median ${s.med_ev_sales}x`)}
        ${c.ev_fcf > 0 && c.ev_fcf < 999
          ? pctlBar('EV / Free Cash Flow', FMT.x(c.ev_fcf), c.pctl.ev_fcf, `sector median ${s.med_ev_fcf}x`)
          : ''}
        ${pctlBar('5-yr revenue CAGR', FMT.pct(c.cagr5), c.pctl.cagr5,
          'our forecast, years one to five')}
        <p style="font-size:11.5px;color:var(--text-dim);margin:14px 0 0;">
          ${c.prem_sales >= 0
            ? `Trades at a ${FMT.pctPlain(c.prem_sales)} premium to the ${s.n} median on sales. A premium is only a problem if the growth or margin doesn't justify it.`
            : `Trades at a ${FMT.pctPlain(Math.abs(c.prem_sales))} discount to the ${s.n} median on sales. Cheap relative to peers — the question is always why.`}
        </p>
      </div>
    </div>

    <div>
      <h4 style="font-family:var(--font-display);font-size:19px;font-weight:400;color:var(--text);letter-spacing:-.01em;margin-bottom:16px;">Balance Sheet</h4>
      <div class="stat-grid" style="grid-template-columns:1fr 1fr;margin-bottom:16px;">
        ${c.ri ? `<div class="stat-cell"><div class="label">Book Value</div><div class="value">${FMT.usdB(c.ri.bv)}</div></div>
        <div class="stat-cell"><div class="label">Price / Book</div><div class="value">${FMT.x(c.pb)}</div></div>
        <div class="stat-cell"><div class="label">Return on Equity</div><div class="value">${FMT.pctPlain(c.ri.roe0)}</div></div>` : `<div class="stat-cell"><div class="label">Net ${c.netdebt >= 0 ? 'Debt' : 'Cash'}</div>
          <div class="value" style="color:${c.netdebt >= 0 ? 'var(--text)' : 'var(--green)'}">${FMT.usdB(Math.abs(c.netdebt))}</div></div>
        <div class="stat-cell"><div class="label">Leverage</div><div class="value">${leverage}</div></div>
        <div class="stat-cell"><div class="label">Net Debt / EV</div><div class="value">${FMT.pctPlain(c.nd_ev)}</div></div>`}
        <div class="stat-cell"><div class="label">Shares Out.</div><div class="value">${FMT.num(c.shares, 2)}B</div></div>
      </div>
      <p style="font-size:12px;color:var(--text-dim);margin-bottom:26px;">${c.ri ? `Net debt is not shown for ${riKind(c) === 'utility' ? 'a regulated utility, because its regulator sets how much it may borrow and lets it charge customers for the interest' : riKind(c) === 'insurer' ? 'an insurer, because the money it holds belongs largely to policyholders' : 'a bank, because borrowing and lending is the business itself'}.` : leverageNote}</p>

      <h4 style="font-family:var(--font-display);font-size:19px;font-weight:400;color:var(--text);letter-spacing:-.01em;margin-bottom:16px;">Cash Flow Bridge</h4>
      <div class="card" style="margin-bottom:20px;">
        <div class="fin-row"><span>Trailing revenue</span><span class="mono">${FMT.usdB(c.rev)}</span></div>
        <div class="fin-row"><span>× Cash margin</span><span class="mono">${FMT.pctPlain(c.m0)}</span></div>
        <div class="fin-row fin-row-total"><span>Cash flow the model values</span><span class="mono">${FMT.usdB(c.ttm_fcf)}</span></div>
        <div class="fin-row" style="margin-top:12px"><span>Year-5 forecast revenue</span><span class="mono">${FMT.usdB(y5.rev)}</span></div>
        <div class="fin-row"><span>× Year-5 margin</span><span class="mono">${FMT.pctPlain(c.m1)}</span></div>
        <div class="fin-row fin-row-total"><span>Year-5 cash flow</span><span class="mono">${FMT.usdB(y5.fcf)}</span></div>
        <div class="fin-row" style="margin-top:12px;color:var(--text-dim)">
          <span>Implied growth in cash flow</span>
          <span class="mono">${FMT.pct(c.ttm_fcf > 0 ? y5.fcf / c.ttm_fcf - 1 : 0)}</span></div>
      </div>

      <h4 style="font-family:var(--font-display);font-size:19px;font-weight:400;color:var(--text);letter-spacing:-.01em;margin-bottom:16px;">Where the Value Sits</h4>
      <div class="card">
        <div class="fin-row"><span>Next 10 years of cash flow</span><span class="mono">${(100 - c.tv_pct).toFixed(0)}%</span></div>
        <div class="fin-row"><span>Everything after year 10</span><span class="mono">${c.tv_pct.toFixed(0)}%</span></div>
        <div style="height:8px;background:var(--surface-3);border-radius:4px;overflow:hidden;margin:12px 0;display:flex">
          <div style="width:${100 - c.tv_pct}%;background:var(--violet-500)"></div>
          <div style="width:${c.tv_pct}%;background:var(--lilac)"></div>
        </div>
        <p style="font-size:11.5px;color:var(--text-dim);margin:0;">
          ${c.tv_pct > 75
            ? 'Most of the value depends on what happens beyond the forecast window, which makes this valuation especially sensitive to the terminal growth rate.'
            : c.tv_pct > 55
            ? 'A normal split for a mature, cash-generative company — the near term matters, but the long tail matters more.'
            : 'Unusually front-loaded: a large share of the value comes from cash flows we forecast explicitly, which makes this less dependent on distant assumptions.'}
        </p>
      </div>
    </div>
  </div>`;
}
