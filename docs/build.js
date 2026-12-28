/* ============================== DCF BUILDER ==============================
   #/build — value any company, listed here or not, with the exact engine the
   site uses for its own fair values (FF_ENGINE). Start from a covered
   company and the builder reproduces that page's DCF to the cent; change
   anything and every output updates live. The visitor's model lives in the
   URL, so a link reproduces it exactly. Nothing is stored or sent anywhere. */
const BD = { s: null, root: null };

const BD_PRESETS = {
  blank: { name: 'My company', t: '', price: 50, shares: 1, netdebt: 0, rev: 10, g: [0.08, 0.07, 0.06, 0.05, 0.04], m0: 0.12, m1: 0.14, wacc: 0.09, tg: 0.025 },
  compounder: { name: 'Example: steady compounder', t: '', price: 120, shares: 2, netdebt: 8, rev: 60, g: [0.06, 0.06, 0.055, 0.05, 0.045], m0: 0.16, m1: 0.18, wacc: 0.075, tg: 0.025 },
  growth: { name: 'Example: fast-growing software', t: '', price: 85, shares: 0.6, netdebt: -3, rev: 6, g: [0.30, 0.26, 0.22, 0.18, 0.15], m0: 0.12, m1: 0.28, wacc: 0.10, tg: 0.03 },
  cyclical: { name: 'Example: cyclical industrial', t: '', price: 40, shares: 1.5, netdebt: 12, rev: 45, g: [0.02, -0.03, 0.04, 0.05, 0.03], m0: 0.07, m1: 0.08, wacc: 0.095, tg: 0.02 },
};

function bdFromCompany(c) {
  return { name: shortName(c), t: c.t, price: c.price, shares: c.shares, netdebt: c.netdebt, rev: c.rev,
    g: c.growth.slice(0, 5), m0: c.m0, m1: c.m1, wacc: c.wacc, tg: c.tg, src: c.t };
}
function bdEncode(s) {
  const o = [s.name, s.t, s.price, s.shares, s.netdebt, s.rev, s.g, s.m0, s.m1, s.wacc, s.tg, s.src || ''];
  try { return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/=+$/, ''); } catch (e) { return ''; }
}
function bdDecode(str) {
  try {
    const o = JSON.parse(decodeURIComponent(escape(atob(str))));
    const n = v => (typeof v === 'number' && isFinite(v) ? v : 0);
    if (!Array.isArray(o) || !Array.isArray(o[6])) return null;
    return { name: String(o[0] || '').slice(0, 80), t: String(o[1] || '').slice(0, 12), price: n(o[2]), shares: n(o[3]), netdebt: n(o[4]), rev: n(o[5]),
      g: o[6].slice(0, 5).map(n), m0: n(o[7]), m1: n(o[8]), wacc: n(o[9]), tg: n(o[10]), src: String(o[11] || '') || null };
  } catch (e) { return null; }
}
function bdInitial() {
  const q = new URLSearchParams(location.hash.split('?')[1] || '');
  if (q.get('s')) { const s = bdDecode(q.get('s')); if (s && s.g.length === 5) return s; }
  if (q.get('t')) { const c = byT(q.get('t').toUpperCase()); if (c && c.growth) return bdFromCompany(c); }
  if (BD.s) return BD.s;   // coming back to the page keeps the last model
  return { ...BD_PRESETS.compounder, g: BD_PRESETS.compounder.g.slice() };
}
function bdRating(up) {
  return up >= 0.30 ? 'Strong Buy' : up >= 0.12 ? 'Buy' : up >= -0.12 ? 'Hold' : up >= -0.30 ? 'Reduce' : 'Sell';
}
function bdRun(s, over) {
  const x = Object.assign({}, s, over || {});
  return FF_ENGINE.dcf(x.rev, x.g, x.m0, x.m1, x.wacc, x.tg, x.netdebt, x.shares);
}
/* The growth today's price implies: shift all five years of growth by the
   same amount until the model's value equals the price. */
function bdImplied(s) {
  if (!(s.price > 0) || !(s.shares > 0)) return null;
  const f = d => bdRun(s, { g: s.g.map(g => g + d) }).perShare - s.price;
  let lo = -0.6, hi = 1.5;
  if (f(lo) > 0 || f(hi) < 0) return null;
  for (let i = 0; i < 70; i++) { const mid = (lo + hi) / 2; (f(mid) > 0 ? hi = mid : lo = mid); }
  const d = (lo + hi) / 2;
  const avg = a => a.reduce((x, y) => x + y, 0) / a.length;
  return { d, mine: avg(s.g), implied: avg(s.g) + d };
}
/* The margin today's price implies, holding growth: solve year-5 margin. */
function bdImpliedMargin(s) {
  if (!(s.price > 0) || !(s.shares > 0)) return null;
  const f = m => bdRun(s, { m1: m }).perShare - s.price;
  let lo = -0.5, hi = 1.5;
  if (f(lo) > 0 || f(hi) < 0) return null;
  for (let i = 0; i < 70; i++) { const mid = (lo + hi) / 2; (f(mid) > 0 ? hi = mid : lo = mid); }
  return (lo + hi) / 2;
}

function bdField(id, label, val, unit, hint, extra = '') {
  return `<div class="bd-f"><label for="bd-${id}">${label}</label>
    <div class="bd-unit"><input class="bd-in" id="bd-${id}" data-bd="${id}" type="number" inputmode="decimal" step="any" value="${val}" ${extra}><span>${unit}</span></div>
    ${hint ? `<small>${hint}</small>` : ''}</div>`;
}
const bdP = v => +(v * 100).toFixed(2);   // a share of one, shown as a percent

function viewBuild() {
  const s = BD.s = bdInitial();
  const chips = [['compounder', 'Steady compounder'], ['growth', 'Fast grower'], ['cyclical', 'Cyclical'], ['blank', 'Blank']]
    .map(([k, l]) => `<button type="button" class="bd-chip" data-bd-preset="${k}">${l}</button>`).join('');
  const years = s.g.map((g, i) => `<div class="bd-f"><label for="bd-g${i}">Year ${i + 1}</label><input class="bd-in" id="bd-g${i}" data-bd="g${i}" type="number" inputmode="decimal" step="any" value="${bdP(g)}"></div>`).join('');
  return `
  <section class="co-hero">
    <div class="wrap">
      ${crumbs({ href: '#/', label: 'Home' }, { label: 'DCF Builder' })}
            <h1 style="font-size:38px;max-width:760px;">Value any company. Yours, a private one, or one of the ${FF_DATA.companies.length.toLocaleString('en-US')} here.</h1>
      <p style="max-width:680px;font-size:15px;">The same discounted cash flow engine behind every fair value on this site, opened up. Fill in five steps, or start from a company we cover and the builder reproduces its page to the cent. Then change anything and watch the value move. Your model lives in the link, so you can send it to anyone.</p>
      <div class="bd-start" role="group" aria-label="Starting point">
        <span class="lbl">Start from</span>
        <div class="bd-find">
          <input class="bd-in txt" id="bd-find" type="text" placeholder="A covered company, e.g. Apple or ASML" autocomplete="off" aria-label="Start from a covered company">
          <div class="bd-find-list" id="bd-find-list" role="listbox"></div>
        </div>
        ${chips}
      </div>
    </div>
  </section>
  <section style="padding-top:0;">
    <div class="wrap bd-grid" id="bd-root">
      <div>
        <div class="card bd-step">
          <div class="bd-step-h"><div class="bd-num">1</div><div><h3>The company today</h3><p>What you would pay for one share, how many shares exist, and how much debt sits ahead of shareholders. Net debt is debt minus cash; type a negative number if the company holds more cash than debt.</p></div></div>
          <div class="bd-fields">
            <div class="bd-f"><label for="bd-name">Name</label><input class="bd-in txt" id="bd-name" data-bd="name" type="text" maxlength="80" value="${escapeHtml(s.name)}"></div>
            ${bdField('price', 'Share price', s.price, '$', '')}
            ${bdField('shares', 'Shares outstanding', s.shares, 'bn', 'Diluted, in billions')}
            ${bdField('netdebt', 'Net debt', s.netdebt, '$bn', 'Negative = net cash')}
          </div>
        </div>
        <div class="card bd-step">
          <div class="bd-step-h"><div class="bd-num">2</div><div><h3>How fast sales grow</h3><p>Last year's revenue, then your growth rate for each of the next five years. After year five the model fades growth in a straight line down to the long-run rate in step 5, over five more years.</p></div></div>
          <div class="bd-fields" style="margin-bottom:12px;">${bdField('rev', 'Revenue, last 12 months', s.rev, '$bn', '')}</div>
          <div class="bd-years">${years}</div>
          <div class="bd-mini"><button type="button" class="bd-link" data-bd-fill="flat">Same as year 1 for all five</button><button type="button" class="bd-link" data-bd-fill="fade">Fade year 1 toward 5%</button></div>
        </div>
        <div class="card bd-step">
          <div class="bd-step-h"><div class="bd-num">3</div><div><h3>How much of it becomes cash</h3><p>The cash margin: the share of every dollar of sales left after running the business and investing in it, before interest and after pay in shares. The model moves from today's margin to your year-5 margin in equal steps.</p></div></div>
          <div class="bd-fields">
            ${bdField('m0', 'Cash margin today', bdP(s.m0), '%', '')}
            ${bdField('m1', 'Cash margin in year 5', bdP(s.m1), '%', 'Held from year 5 onward')}
          </div>
          <details class="bd-wacc">
            <summary>Only have the free cash flow from the annual report?</summary>
            <div class="bd-fields">
              ${bdField('c-fcf', 'Free cash flow reported', '', '$bn', 'Operating cash flow less capital spending')}
              ${bdField('c-int', 'Interest paid', '', '$bn', 'Added back after tax: the debt is subtracted at the end')}
              ${bdField('c-sbc', 'Pay in shares', '', '$bn', 'Called stock-based compensation; a real cost')}
            </div>
            <div class="bd-wacc-out" id="bd-cash-out"></div>
          </details>
        </div>
        <div class="card bd-step">
          <div class="bd-step-h"><div class="bd-num">4</div><div><h3>How risky it is</h3><p>The discount rate (WACC): the yearly return investors demand for holding this business. A riskier company gets a higher rate, which makes its future cash worth less today. Most large companies sit between 7% and 11%.</p></div></div>
          <div class="bd-fields">${bdField('wacc', 'Discount rate (WACC)', bdP(s.wacc), '%', '')}</div>
          <details class="bd-wacc">
            <summary>Not sure? Estimate it from a few numbers</summary>
            <div class="bd-fields">
              ${bdField('w-rf', 'Risk-free rate', +(((FF_DATA.meta || {}).rf || 0.045) * 100).toFixed(2), '%', '10-year Treasury yield')}
              ${bdField('w-beta', 'Beta', 1.1, '×', '1 = moves with the market')}
              ${bdField('w-erp', 'Equity risk premium', 5, '%', 'Extra return for stocks')}
              ${bdField('w-kd', 'Cost of debt', 5.5, '%', 'Before tax')}
              ${bdField('w-tax', 'Tax rate', 21, '%', '')}
              ${bdField('w-dw', 'Debt share of capital', 15, '%', 'Debt ÷ (debt + market cap)')}
            </div>
            <div class="bd-wacc-out" id="bd-wacc-out"></div>
          </details>
        </div>
        <div class="card bd-step">
          <div class="bd-step-h"><div class="bd-num">5</div><div><h3>Growth forever after</h3><p>The rate cash flow grows every year after year 10, for good. It should sit at or below long-run economic growth, usually 2% to 3%: no company outgrows the economy forever.</p></div></div>
          <div class="bd-fields">${bdField('tg', 'Terminal growth', bdP(s.tg), '%', '')}</div>
        </div>
        <div class="card">
          <h3 style="font:500 19px var(--font-display);margin:0 0 4px;">Sensitivity: discount rate × terminal growth</h3>
          <p style="font-size:13px;color:var(--text-muted);margin:0 0 14px;">Fair value per share for 25 combinations of the two assumptions nobody can know for sure. Green cells sit above today's price, red below. Gold outline: your case.</p>
          <div class="table-wrap" id="bd-sens"></div>
        </div>
      </div>
      <div class="bd-side">
        <div class="card" id="bd-res" aria-live="polite"></div>
        <div class="bd-mbar" id="bd-mbar" aria-hidden="true"></div>
        <div class="card">
          <div class="bd-h4">Free cash flow, next ten years</div>
          <div class="bd-chart" id="bd-chart"></div>
          <div class="bd-legend" style="margin-top:8px;"><span style="--c:var(--lilac)">Years 1–5, your path</span><span style="--c:var(--violet-500)">Years 6–10, fading</span></div>
        </div>
      </div>
    </div>
  </section>
  <section style="padding-top:0;">
    <div class="wrap">
      <div class="card">
        <h3 style="font:500 19px var(--font-display);margin:0 0 14px;">The full ten-year model</h3>
        <div class="table-wrap" id="bd-proj"></div>
        <p class="bd-note">Cash flows are discounted from the middle of each year, as the site's own model does. Terminal value = year-10 free cash flow × (1 + terminal growth) ÷ (discount rate − terminal growth). Educational tool, not investment advice.</p>
      </div>
    </div>
  </section>`;
}

function bdNum(v) { return Number.isFinite(v) ? v : 0; }
function bdRead() {
  const r = BD.root; if (!r) return;
  const get = id => { const el = r.querySelector(`[data-bd="${id}"]`); return el ? parseFloat(el.value) : NaN; };
  const s = BD.s;
  const nameEl = r.querySelector('[data-bd="name"]');
  s.name = (nameEl && nameEl.value.trim()) || 'My company';
  s.price = bdNum(get('price')); s.shares = bdNum(get('shares')); s.netdebt = bdNum(get('netdebt')); s.rev = bdNum(get('rev'));
  s.g = [0, 1, 2, 3, 4].map(i => bdNum(get('g' + i)) / 100);
  s.m0 = bdNum(get('m0')) / 100; s.m1 = bdNum(get('m1')) / 100; s.wacc = bdNum(get('wacc')) / 100; s.tg = bdNum(get('tg')) / 100;
}
function bdWrite() {
  const r = BD.root, s = BD.s; if (!r) return;
  const set = (id, v) => { const el = r.querySelector(`[data-bd="${id}"]`); if (el) el.value = v; };
  set('name', s.name); set('price', s.price); set('shares', s.shares); set('netdebt', s.netdebt); set('rev', s.rev);
  s.g.forEach((g, i) => set('g' + i, bdP(g)));
  set('m0', bdP(s.m0)); set('m1', bdP(s.m1)); set('wacc', bdP(s.wacc)); set('tg', bdP(s.tg));
}
function bdUpClass(u) { return u >= 0.12 ? 'up' : u <= -0.12 ? 'down' : ''; }
function bdColor(u) { return u >= 0.12 ? 'var(--green)' : u <= -0.12 ? 'var(--red)' : 'var(--amber)'; }

function bdRender() {
  const s = BD.s, r = BD.root; if (!r) return;
  const ok = s.shares > 0 && s.rev > 0;
  const res = r.querySelector('#bd-res');
  if (!ok) {
    res.innerHTML = `<div class="bd-res-name">${escapeHtml(s.name)}</div><p class="bd-sent">Enter revenue and shares outstanding above zero to see a value.</p>`;
    r.querySelector('#bd-chart').innerHTML = ''; r.querySelector('#bd-sens').innerHTML = ''; document.getElementById('bd-proj').innerHTML = '';
    return;
  }
  const out = bdRun(s);
  const fv = out.perShare, up = s.price > 0 ? fv / s.price - 1 : null;
  const rows = FF_ENGINE.project(s.rev, s.g, s.m0, s.m1, s.tg);
  const sc = FF_ENGINE.scenarios({ rev: s.rev, growth: s.g, m0: s.m0, m1: s.m1, wacc: s.wacc, tg: s.tg, netdebt: s.netdebt, shares: s.shares });
  const imp = bdImplied(s), impM = bdImpliedMargin(s);
  const pvExp = out.ev - out.pvTv;
  const rev10 = rows[rows.length - 1].rev;
  const rating = up == null ? null : bdRating(up);
  const src = s.src ? byT(s.src) : null;
  const same = src && src.growth && Math.abs(src.rev - s.rev) < 1e-9 && src.growth.every((g, i) => Math.abs(g - s.g[i]) < 1e-9) &&
    Math.abs(src.m0 - s.m0) < 1e-9 && Math.abs(src.m1 - s.m1) < 1e-9 && Math.abs(src.wacc - s.wacc) < 1e-9 && Math.abs(src.tg - s.tg) < 1e-9 &&
    Math.abs(src.netdebt - s.netdebt) < 1e-9 && Math.abs(src.shares - s.shares) < 1e-9;

  const warns = [];
  if (s.wacc <= s.tg + 0.010) warns.push('The discount rate must sit at least one point above terminal growth, or the value runs to infinity. The model is using ' + FMT.pctPlain(s.tg + 0.01) + '.');
  if (out.tvShare > 0.85) warns.push('More than 85% of this value comes from after year 10. Small changes in steps 4 and 5 will swing it a lot.');
  if (s.m1 > 0.5) warns.push('A year-5 cash margin above 50% is rare: only a handful of companies in the world have ever sustained one.');
  if (s.g.some(g => g > 0.6)) warns.push('Growth above 60% a year is very hard to keep up for long; check it is the rate you meant.');
  if (s.tg > 0.04) warns.push('Terminal growth above 4% assumes this company outgrows the world economy forever.');
  if (fv < 0) warns.push('Negative value: debt is larger than the business is worth on these assumptions.');

  // gauge: bear, base, bull and price on one line
  const pts = [sc.bear, sc.base, sc.bull, s.price].filter(v => v > 0);
  const lo = Math.min(...pts) * 0.9, hi = Math.max(...pts) * 1.06, pos = v => Math.max(0, Math.min(100, (v - lo) / (hi - lo) * 100));
  const gauge = pts.length >= 2 && hi > lo ? `<div class="bd-gauge" aria-hidden="true">
      <i style="left:${pos(sc.bear)}%;background:var(--red)"></i><i style="left:${pos(sc.bull)}%;background:var(--green)"></i>
      <i style="left:${pos(fv)}%;background:var(--gold);width:16px;height:16px;"></i>
      ${s.price > 0 ? `<i style="left:${pos(s.price)}%;background:#fff;width:4px;height:20px;border-radius:2px;border:0"></i><em style="left:${pos(s.price)}%;top:-20px">Price ${FMT.usd(s.price, 0)}</em>` : ''}
    </div>` : '';

  const tot = Math.max(pvExp, 0) + Math.max(out.pvTv, 0);
  const pctW = v => tot > 0 ? Math.max(0, v) / tot * 100 : 0;

  res.innerHTML = `
    <div class="bd-res-top">
      <div>
        <div class="bd-res-name">${escapeHtml(s.name)}${s.t ? ` · <span class="mono">${escapeHtml(s.t)}</span>` : ''}</div>
        <div class="bd-fv">${FMT.usd(fv)}<small>fair value a share</small></div>
        ${up != null ? `<div class="bd-up"><span class="rating-pill ${ratingClass(rating)}">${rating}</span><span style="color:${bdColor(up)}">${FMT.pct(up)}</span><span style="color:var(--text-dim);font-family:var(--font-body);font-size:12.5px;">vs ${FMT.usd(s.price)}</span></div>` : ''}
      </div>
    </div>
    ${gauge}
    <div class="bd-scen"><div><span>Bear</span><b style="color:var(--red)">${FMT.usd(sc.bear)}</b></div><div><span>Your case</span><b style="color:var(--gold-soft)">${FMT.usd(sc.base)}</b></div><div><span>Bull</span><b style="color:var(--green)">${FMT.usd(sc.bull)}</b></div></div>
    <p class="bd-sent">If ${escapeHtml(s.name)} grows sales from <b>${FMT.usdB(s.rev)}</b> to <b>${FMT.usdB(rev10)}</b> over ten years and turns <b>${FMT.pctPlain(s.m1, 0)}</b> of them into free cash, the business is worth <b>${FMT.usdB(out.ev)}</b>${s.netdebt ? `, or <b>${FMT.usdB(out.equity)}</b> for shareholders once ${s.netdebt > 0 ? 'its debt is paid' : 'its net cash is added'}` : ''}. That is <b>${FMT.usd(fv)}</b> a share${up != null ? `, <b>${Math.abs(up * 100).toFixed(0)}% ${up >= 0 ? 'above' : 'below'}</b> today's price` : ''}.</p>
    ${imp || impM != null ? `<div style="margin-top:16px;padding-top:14px;border-top:1px solid var(--line-soft);">
      <div class="bd-h4">What today's price is betting on</div>
      ${imp ? `<p class="bd-imp">Keeping everything else, the price makes sense if sales grow about <b>${FMT.pctPlain(imp.implied)}</b> a year for five years. You assume <b>${FMT.pctPlain(imp.mine)}</b>.</p>` : ''}
      ${impM != null ? `<p class="bd-imp">Or, keeping your growth, if the year-5 cash margin reaches <b>${FMT.pctPlain(impM)}</b>. You assume <b>${FMT.pctPlain(s.m1)}</b>.</p>` : ''}
    </div>` : ''}
    <div class="bd-kpis">
      <div class="bd-kpi"><span>Enterprise value</span><b>${FMT.usdB(out.ev)}</b></div>
      <div class="bd-kpi"><span>Equity value</span><b>${FMT.usdB(out.equity)}</b></div>
      <div class="bd-kpi"><span>From after year 10</span><b>${FMT.pctPlain(out.tvShare, 0)}</b></div>
    </div>
    <div class="bd-stack" aria-hidden="true"><i style="width:${pctW(pvExp)}%;background:var(--lilac)"></i><i style="width:${pctW(out.pvTv)}%;background:var(--violet-500)"></i></div>
    <div class="bd-legend"><span style="--c:var(--lilac)">Years 1–10 ${FMT.usdB(pvExp)}</span><span style="--c:var(--violet-500)">Terminal value ${FMT.usdB(out.pvTv)}</span></div>
    ${warns.length ? `<div class="bd-warn">${warns.map(w => `<div>${w}</div>`).join('')}</div>` : ''}
    ${src ? `<p class="bd-note">${same ? `These are FreeFlow's own assumptions for ${escapeHtml(shortName(src))}, so the value matches its <a href="#/company/${encodeURIComponent(src.t)}">research page</a>${src.ri ? ' DCF cross-check (its headline value uses book value and return on equity, as for all banks, insurers and regulated utilities)' : ''}.` : `Started from FreeFlow's model of <a href="#/company/${encodeURIComponent(src.t)}">${escapeHtml(shortName(src))}</a>, whose DCF says ${FMT.usd(src._dcf ? src._dcf.fv : src.fv)}. Your changes move it ${FMT.pct(fv / (src._dcf ? src._dcf.fv : src.fv) - 1)}.`}</p>` : ''}
    <div class="bd-acts">
      <button type="button" class="btn btn-violet" data-bd-act="link">Copy link to this model</button>
      <button type="button" class="btn btn-ghost" data-bd-act="csv">Download CSV</button>
      ${src && !same ? `<button type="button" class="btn btn-ghost" data-bd-act="reset">Back to FreeFlow's numbers</button>` : ''}
    </div>`;

  const mb = r.querySelector('#bd-mbar');
  if (mb) mb.innerHTML = `<span>Fair value</span><b>${FMT.usd(fv)}</b>${up != null ? `<em style="color:${bdColor(up)}">${FMT.pct(up)}</em><span class="rating-pill ${ratingClass(rating)}">${rating}</span>` : ''}`;
  // FCF chart
  const W = 520, H = 200, pad = 26, bw = (W - pad * 2) / rows.length;
  const max = Math.max(...rows.map(x => x.fcf), 0.0001), min = Math.min(0, ...rows.map(x => x.fcf));
  const y = v => H - 24 - (v - min) / (max - min) * (H - 50);
  const bars = rows.map((x, i) => {
    const y0 = y(Math.max(0, x.fcf)), h = Math.abs(y(x.fcf) - y(0));
    return `<rect x="${pad + i * bw + 4}" y="${x.fcf >= 0 ? y0 : y(0)}" width="${bw - 8}" height="${Math.max(h, 1)}" rx="4" fill="${i < 5 ? 'var(--lilac)' : 'var(--violet-500)'}" opacity="${i < 5 ? .9 : .85}"><title>Year ${x.year}: ${FMT.usdB(x.fcf)} free cash flow</title></rect>
      <text x="${pad + i * bw + bw / 2}" y="${H - 8}" text-anchor="middle" font-size="10.5" fill="var(--text-dim)" font-family="var(--font-mono)">Y${x.year}</text>
      ${i === 0 || i === 4 || i === 9 ? `<text x="${pad + i * bw + bw / 2}" y="${(x.fcf >= 0 ? y0 : y(0)) - 6}" text-anchor="middle" font-size="10.5" fill="var(--text-muted)" font-family="var(--font-mono)">${FMT.usdB(x.fcf)}</text>` : ''}`;
  }).join('');
  r.querySelector('#bd-chart').innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Free cash flow by year, from ${FMT.usdB(rows[0].fcf)} in year 1 to ${FMT.usdB(rows[9].fcf)} in year 10"><line x1="${pad}" x2="${W - pad}" y1="${y(0)}" y2="${y(0)}" stroke="var(--line)"/>${bars}</svg>`;

  // sensitivity
  const ws = [-0.01, -0.005, 0, 0.005, 0.01].map(d => s.wacc + d), ts = [-0.005, -0.0025, 0, 0.0025, 0.005].map(d => Math.max(0, s.tg + d));
  const cell = (w, t, base) => {
    const v = bdRun(s, { wacc: w, tg: t }).perShare;
    const u = s.price > 0 ? v / s.price - 1 : 0, a = Math.min(Math.abs(u), 0.6) / 0.6 * 0.38 + 0.06;
    const bg = !(s.price > 0) ? 'rgba(255,255,255,.04)' : u >= 0 ? `rgba(79,183,135,${a})` : `rgba(221,107,127,${a})`;
    return `<td class="${base ? 'base' : ''}" style="background:${bg}">${FMT.usd(v, v >= 100 ? 0 : 2)}</td>`;
  };
  r.querySelector('#bd-sens').innerHTML = `<table class="bd-sens"><thead><tr><th>WACC ↓ · g →</th>${ts.map(t => `<th>${FMT.pctPlain(t, 2)}</th>`).join('')}</tr></thead><tbody>
    ${ws.map((w, i) => `<tr><th>${FMT.pctPlain(w)}</th>${ts.map((t, j) => cell(w, t, i === 2 && j === 2)).join('')}</tr>`).join('')}</tbody></table>`;

  // projection
  const wacc = Math.max(s.wacc, s.tg + 0.010);
  const df = rows.map(x => 1 / Math.pow(1 + wacc, x.year - 0.5));
  const line = (lab, f) => `<tr><td>${lab}</td>${rows.map((x, i) => `<td class="${i >= 5 ? 's2' : ''}">${f(x, i)}</td>`).join('')}</tr>`;
  document.getElementById('bd-proj').innerHTML = `<table class="bd-proj"><thead><tr><th></th>${rows.map(x => `<th>Year ${x.year}</th>`).join('')}</tr></thead><tbody>
    ${line('Revenue', x => FMT.usdB(x.rev))}
    ${line('Growth', x => FMT.pctPlain(x.growth))}
    ${line('Cash margin', x => FMT.pctPlain(x.margin))}
    ${line('Free cash flow', x => FMT.usdB(x.fcf))}
    ${line('Discount factor', (x, i) => df[i].toFixed(3))}
    ${line('Present value', (x, i) => FMT.usdB(x.fcf * df[i]))}
  </tbody></table>`;
  markScrollRegions();

  // keep the address in step with the model, without re-rendering the page
  try { history.replaceState(null, '', '#/build?s=' + bdEncode(s)); } catch (e) { /* sandboxed frame */ }
}

function bdWacc() {
  const r = BD.root, out = r && r.querySelector('#bd-wacc-out'); if (!out) return;
  const g = id => parseFloat(r.querySelector('#bd-' + id).value) / 100;
  const rf = g('w-rf'), beta = parseFloat(r.querySelector('#bd-w-beta').value), erp = g('w-erp'), kd = g('w-kd'), tax = g('w-tax'), dw = Math.min(Math.max(g('w-dw'), 0), 1);
  const ke = rf + beta * erp, w = (1 - dw) * ke + dw * kd * (1 - tax);
  if (!isFinite(w)) { out.innerHTML = ''; return; }
  out.innerHTML = `Cost of equity <b>${FMT.pctPlain(ke)}</b> · after-tax cost of debt <b>${FMT.pctPlain(kd * (1 - tax))}</b> · WACC <b>${FMT.pctPlain(w)}</b>
    <button type="button" class="bd-chip" data-bd-usewacc="${w}">Use ${FMT.pctPlain(w)}</button>`;
}

function bdCash() {
  const r = BD.root, out = r && r.querySelector('#bd-cash-out'); if (!out) return;
  const g = id => parseFloat(r.querySelector('#bd-c-' + id).value), f = g('fcf'), rev = BD.s.rev;
  if (!isFinite(f) || !(rev > 0)) { out.innerHTML = ''; return; }
  const m = (f + (isFinite(g('int')) ? g('int') : 0) * 0.79 - (isFinite(g('sbc')) ? g('sbc') : 0)) / rev;
  out.innerHTML = `On ${FMT.usdB(rev)} of sales that is a cash margin of <b>${FMT.pctPlain(m)}</b> <button type="button" class="bd-chip" data-bd-usem="${m}">Use ${FMT.pctPlain(m)}</button>`;
}

function bdToast(msg) {
  let t = document.querySelector('.bd-toast');
  if (!t) { t = document.createElement('div'); t.className = 'bd-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2200);
}
function bdCSV() {
  const s = BD.s, rows = FF_ENGINE.project(s.rev, s.g, s.m0, s.m1, s.tg), out = bdRun(s);
  const wacc = Math.max(s.wacc, s.tg + 0.010);
  const q = v => /[",\n]/.test(String(v)) ? '"' + String(v).replace(/"/g, '""') + '"' : v;
  const L = [['FreeFlow Finance DCF Builder'], ['Company', s.name], ['Ticker', s.t || ''], ['Share price ($)', s.price], ['Shares (bn)', s.shares], ['Net debt ($bn)', s.netdebt],
    ['Revenue LTM ($bn)', s.rev], ['WACC', s.wacc], ['Terminal growth', s.tg], [],
    ['Year', ...rows.map(x => x.year)], ['Revenue ($bn)', ...rows.map(x => x.rev.toFixed(3))], ['Growth', ...rows.map(x => x.growth.toFixed(4))],
    ['FCF margin', ...rows.map(x => x.margin.toFixed(4))], ['FCF ($bn)', ...rows.map(x => x.fcf.toFixed(3))],
    ['Discount factor', ...rows.map(x => (1 / Math.pow(1 + wacc, x.year - 0.5)).toFixed(5))], [],
    ['PV of years 1-10 ($bn)', (out.ev - out.pvTv).toFixed(3)], ['PV of terminal value ($bn)', out.pvTv.toFixed(3)], ['Enterprise value ($bn)', out.ev.toFixed(3)],
    ['Equity value ($bn)', out.equity.toFixed(3)], ['Fair value per share ($)', out.perShare.toFixed(2)], [], ['Model link', location.href], ['Educational tool, not investment advice.']];
  const blob = new Blob([L.map(r => r.map(q).join(',')).join('\n')], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = ((s.t || s.name).replace(/[^\w-]+/g, '_') || 'model') + '_dcf.csv';
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
function bdLoad(s) { BD.s = s; bdWrite(); bdRender(); }

function mountBuild(root) {
  const el = root.querySelector('#bd-root');
  BD.root = el ? root : null;
  if (!el) return;
  bdRender(); bdWacc();
  // APP stays the same element across pages, so its listeners go on once;
  // each one checks the builder is the page on screen.
  if (root._bdBound) return;
  root._bdBound = true;
  root.addEventListener('input', e => {
    if (!BD.root) return;
    const t = e.target;
    if (t.id && t.id.startsWith('bd-w-')) bdWacc();
    else if (t.id && t.id.startsWith('bd-c-')) bdCash();
    else if (t.dataset && t.dataset.bd) { bdRead(); bdRender(); bdCash(); }
    else if (t.id === 'bd-find') bdFind(t.value);
  });
  root.addEventListener('click', e => {
    if (!BD.root) return;
    const p = e.target.closest('[data-bd-preset]');
    if (p) { const x = BD_PRESETS[p.dataset.bdPreset]; bdLoad({ ...x, g: x.g.slice(), src: null }); bdToast('Loaded: ' + p.textContent); return; }
    const f = e.target.closest('[data-bd-fill]');
    if (f) {
      bdRead(); const g1 = BD.s.g[0];
      BD.s.g = f.dataset.bdFill === 'flat' ? [g1, g1, g1, g1, g1] : [0, 1, 2, 3, 4].map(i => g1 + (0.05 - g1) * i / 4);
      bdWrite(); bdRender(); return;
    }
    const w = e.target.closest('[data-bd-usewacc]');
    if (w) { BD.s.wacc = +(+w.dataset.bdUsewacc).toFixed(4); bdWrite(); bdRender(); bdToast('Discount rate set to ' + FMT.pctPlain(BD.s.wacc)); return; }
    const um = e.target.closest('[data-bd-usem]');
    if (um) { BD.s.m0 = +(+um.dataset.bdUsem).toFixed(4); bdWrite(); bdRender(); bdToast('Cash margin set to ' + FMT.pctPlain(BD.s.m0)); return; }
    const pick = e.target.closest('[data-bd-pick]');
    if (pick) { bdPick(pick.dataset.bdPick); return; }
    const a = e.target.closest('[data-bd-act]');
    if (!a) return;
    if (a.dataset.bdAct === 'csv') bdCSV();
    else if (a.dataset.bdAct === 'reset') { const c = byT(BD.s.src); if (c) { bdLoad(bdFromCompany(c)); bdToast('Back to FreeFlow\'s assumptions'); } }
    else if (a.dataset.bdAct === 'link') {
      const url = location.href;
      const done = () => bdToast('Link copied: anyone who opens it sees this exact model');
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, () => window.prompt('Copy this link', url));
      else window.prompt('Copy this link', url);
    }
  });
  root.addEventListener('keydown', e => {
    if (!BD.root || e.target.id !== 'bd-find') return;
    const list = root.querySelector('#bd-find-list'), items = [...list.querySelectorAll('button')];
    if (!items.length) return;
    let i = items.findIndex(b => b.classList.contains('on'));
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); i = (i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
      items.forEach((b, k) => b.classList.toggle('on', k === i));
    } else if (e.key === 'Enter') { e.preventDefault(); bdPick((items[i] || items[0]).dataset.bdPick); }
    else if (e.key === 'Escape') list.classList.remove('open');
  });
  root.addEventListener('focusout', e => {
    if (e.target.id === 'bd-find') setTimeout(() => { const l = root.querySelector('#bd-find-list'); if (l) l.classList.remove('open'); }, 160);
  });
}
function bdMatch(q, limit) {
  q = q.trim().toLowerCase(); if (!q) return [];
  const scored = [];
  for (const c of FF_DATA.companies) {
    const t = c.t.toLowerCase(), n = c.n.toLowerCase(), sn = shortName(c).toLowerCase();
    let sc = t === q ? 100 : t.startsWith(q) ? 80 : sn.startsWith(q) ? 70 : n.startsWith(q) ? 65 : new RegExp('\\b' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(n) ? 50 : n.includes(q) ? 30 : 0;
    if (sc) scored.push([sc + Math.min(c.mcap || 0, 5000) / 1000, c]);
  }
  return scored.sort((a, b) => b[0] - a[0]).slice(0, limit).map(x => x[1]);
}
function bdFind(q) {
  const list = BD.root && BD.root.querySelector('#bd-find-list'); if (!list) return;
  const hits = bdMatch(q, 8).filter(c => c.growth);
  list.innerHTML = hits.map((c, i) => `<button type="button" role="option" class="${i === 0 ? 'on' : ''}" data-bd-pick="${c.t}"><b>${c.t}</b><span>${escapeHtml(shortName(c))}</span></button>`).join('')
    || (q.trim() ? `<div style="padding:10px 12px;font-size:13px;color:var(--text-dim)">Not covered yet: use Blank and type its numbers in.</div>` : '');
  list.classList.toggle('open', !!q.trim());
}
function bdPick(t) {
  const c = byT(t); if (!c) return;
  const fi = BD.root.querySelector('#bd-find'); fi.value = ''; BD.root.querySelector('#bd-find-list').classList.remove('open');
  bdLoad(bdFromCompany(c)); bdToast('Loaded FreeFlow\'s model of ' + shortName(c));
}
