/* FreeFlow Finance — how far to trust a fair value, and what the price implies.

   Three things, all computed in the browser from the published model, so they
   follow every daily update without extra data:

     confidence   High / Medium / Low for each DCF, from seven plain checks.
                  Low-confidence names are left out of the homepage ideas.
     odds         the DCF run 3,000 times with its four main inputs moved at
                  random, to show the range behind the single number.
     implied      the reverse DCF: the growth (for banks, the return on
                  equity) that today's price needs. #/expectations compares it
                  with our own forecast for the whole library.

   Nothing here changes a fair value or a rating. Tested by trust_test.js. */

const FF_TRUST = (() => {
  const RUNS = 3000;

  /* ---- confidence: start at 100, each concern costs points ---- */
  function confidence(c) {
    const d = c._dcf || c, m = c.mx || {}, why = [];
    let s = 100;
    const hit = (pts, text) => { s -= pts; why.push({ pts, text }); };
    if (!(d.fv > 0)) hit(45, 'The DCF finds no positive value, so there is no target price to lean on.');
    else {
      if (m.fv > 0) {
        const r = Math.max(d.fv / m.fv, m.fv / d.fv);
        if (r > 2) hit(30, `Our two models disagree widely: one fair value is ${r.toFixed(1)} times the other.`);
        else if (r > 1.4) hit(15, 'Our two models give noticeably different fair values.');
      }
      if (d.upside > 1 || d.upside < -0.7) hit(d.upside > 1.5 ? 45 : 30, 'The result is very far from the market price. When that happens, an input is wrong more often than the market is.');
      else if (d.upside > 0.6 || d.upside < -0.5) hit(12, 'The result is a long way from the market price.');
      const w = (d.fv_bull - d.fv_bear) / d.fv;
      if (w > 1.2) hit(20, 'Small changes to the inputs move the value enormously.');
      else if (w > 0.75) hit(10, 'The gap between the bear and bull cases is wide.');
    }
    if (!c.ri) {
      const ev = d.fv * c.shares + c.netdebt;      // the DCF's enterprise value
      if (ev > 0 && d.fv > 0 && c.netdebt / ev > 0.6) hit(25, 'Debt takes most of what the business is worth, so a small change in the forecast moves the share value a lot.');
      if (c.m0 <= 0) hit(20, 'The company does not generate cash yet, so the value rests on a turnaround.');
      else if (c.m0 < 0.04) hit(10, 'Cash margins are very thin, so a one-point error matters a lot.');
      if (c.sec === 'energy' && c.growth[0] >= 0.12 && c.growth[c.growth.length - 1] >= 0.08) hit(25, 'Recent revenue growth comes with a commodity upswing, and the forecast carries much of it forward for five years. Upswings rarely last that long.');
      if (c.growth[0] > 0.35) hit(10, 'Growth is so fast that any forecast is a guess.');
    }
    if (!c.pd) hit(15, 'We have no live market price for this company.');
    s = Math.max(0, s);
    return { score: s, level: s >= 85 ? 'High' : s >= 60 ? 'Medium' : 'Low', why: why.sort((a, b) => b.pts - a.pts) };
  }

  /* ---- odds: seeded, so a company shows the same picture every visit ---- */
  function rng(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return () => {
      h = (h + 0x6D2B79F5) | 0;
      let t = Math.imul(h ^ (h >>> 15), 1 | h);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  /* One standard deviation is the same step the bear and bull cases use:
     3 points of growth, 2 of margin (or return on equity), half a point on
     the discount rate, a quarter on terminal growth. */
  function odds(c, value, runs = RUNS) {
    const u = rng(c.t), norm = () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());
    const m1 = c.ri ? c.ri.roe1 : c.m1;
    const sm = c.ri ? 0.02 : Math.min(0.02, Math.max(0.004, Math.abs(m1) * 0.35));
    const v = [];
    for (let i = 0; i < runs; i++) {
      const x = value(c, {
        dg: c.ri ? 0 : norm() * 0.03, m1: m1 + norm() * sm,
        wacc: Math.max(0.03, c.wacc + norm() * 0.005), tg: Math.max(0, c.tg + norm() * 0.0025),
      }).perShare;
      if (isFinite(x)) v.push(x);
    }
    v.sort((a, b) => a - b);
    const q = p => v[Math.min(v.length - 1, Math.floor(p * v.length))];
    return { v, above: v.filter(x => x > c.price).length / v.length, p10: q(0.1), p50: q(0.5), p90: q(0.9) };
  }

  /* ---- what the price implies ---- */
  const cagr = (growth, shift = 0) => Math.pow(growth.reduce((a, g) => a * (1 + g + shift), 1), 1 / growth.length) - 1;
  function implied(c, solve) {
    if (c.ri) {
      const roe = solve(c, { dg: 0, m1: c.ri.roe1, wacc: c.wacc, tg: c.tg });
      return roe == null ? null : { kind: 'roe', ours: c.ri.roe1, market: roe };
    }
    if (!(c.m1 > 0)) return null;      // more growth would mean more losses
    const s = solve(c, { dg: 0, m1: c.m1, wacc: c.wacc, tg: c.tg }, -0.4, 0.8);
    return s == null ? null : { kind: 'growth', ours: cagr(c.growth), market: cagr(c.growth, s) };
  }
  return { confidence, odds, implied, cagr, RUNS };
})();

if (typeof module !== 'undefined') module.exports = FF_TRUST;

/* ================================ shared ================================ */
const TR_CACHE = new Map();
function trustOf(c) {
  let r = TR_CACHE.get(c.t);
  if (!r) TR_CACHE.set(c.t, r = { conf: FF_TRUST.confidence(c), imp: FF_TRUST.implied(c, caseImpliedShift) });
  return r;
}
const trPct = (v, d = 0) => { const s = Math.abs(v * 100).toFixed(d); return (v < 0 && +s ? '−' : '') + s + '%'; };
// Numeric tickers (005930) mean nothing on a chart; use the name instead.
const exName = c => /^\d/.test(c.t) ? shortName(c) : c.t;
function confBadgeHTML(c) {
  const k = trustOf(c).conf.level;
  return `<span class="cf cf-${k.toLowerCase()}"><i></i><i></i><i></i>${k} confidence</span>`;
}

/* ============================ company page ============================== */
function impliedSentence(c, imp) {
  const n = escapeHtml(shortName(c));
  if (!imp) return `No reasonable growth rate makes our model equal ${FMT.usd(c.price)}. The market is valuing something a cash-flow model does not capture.`;
  const what = imp.kind === 'roe' ? 'a return on equity of' : 'revenue growth of';
  const tail = imp.kind === 'roe' ? 'by year five' : 'a year for five years';
  const gap = imp.market - imp.ours;
  const verdict = Math.abs(gap) < 0.015 ? 'That is close to our own forecast' : gap > 0 ? 'The market is more optimistic than we are' : 'The market is more cautious than we are';
  return `At ${FMT.usd(c.price)}, ${n} needs <b>${what} ${trPct(imp.market, 1)}</b> ${tail} to be fairly priced. We assume ${trPct(imp.ours, 1)}. ${verdict}.`;
}
function oddsSVG(o, price) {
  const W = 560, H = 150, B = 22;
  const lo = Math.min(o.v[Math.floor(o.v.length * 0.01)], price), hi = Math.max(o.v[Math.floor(o.v.length * 0.98)], price);
  const pad = (hi - lo) * 0.04 || 1, a = lo - pad, z = hi + pad, n = 44, bins = Array(n).fill(0);
  o.v.forEach(x => { const i = Math.floor((x - a) / (z - a) * n); if (i >= 0 && i < n) bins[i]++; });
  const top = Math.max(...bins), bw = W / n, X = v => (v - a) / (z - a) * W, px = X(price);
  const bars = bins.map((k, i) => {
    const h = k / top * (H - B - 26), mid = a + (i + 0.5) / n * (z - a);
    return k ? `<rect x="${(i * bw + 1).toFixed(1)}" y="${(H - B - h).toFixed(1)}" width="${(bw - 2).toFixed(1)}" height="${h.toFixed(1)}" rx="1.5" class="${mid > price ? 'od-up' : 'od-dn'}"/>` : '';
  }).join('');
  const end = px > W * 0.72;
  return `<svg viewBox="0 0 ${W} ${H}" class="od-svg" role="img" aria-label="Spread of fair values across ${o.v.length} runs. ${Math.round(o.above * 100)} percent are above today's price.">
    ${bars}<line x1="0" x2="${W}" y1="${H - B}" y2="${H - B}" class="od-base"/>
    <line x1="${px.toFixed(1)}" x2="${px.toFixed(1)}" y1="6" y2="${H - B}" class="od-px"/>
    <text x="${(px + (end ? -7 : 7)).toFixed(1)}" y="15" text-anchor="${end ? 'end' : 'start'}" class="od-lab">Price ${FMT.usd(price)}</text>
    <text x="0" y="${H - 5}" class="od-ax">${FMT.usd(Math.max(0, a), 0)}</text><text x="${W}" y="${H - 5}" text-anchor="end" class="od-ax">${FMT.usd(z, 0)}</text></svg>`;
}
/* Sits under the price chart on the Overview tab. Always about the DCF (or
   the bank model), whichever model the rest of the page is showing. */
function trustPanelHTML(c) {
  const { conf, imp } = trustOf(c), o = FF_TRUST.odds(c, caseValue), pct = Math.round(o.above * 100);
  const shown = pct < 1 ? 'Under 1%' : pct > 99 ? 'Over 99%' : pct + '%';
  return `
  <section class="tr card" aria-label="How much to trust this fair value">
    <div class="tr-col">
      <div class="tr-h"><h2>How sure is this number?</h2>${confBadgeHTML(c)}</div>
      ${conf.why.length ? `<ul class="tr-why">${conf.why.slice(0, 3).map(w => `<li>${w.text}</li>`).join('')}</ul>`
        : '<p>Both models agree, the inputs are stable and the result is within reach of the market price. It is still an estimate.</p>'}
      <h3>What the price is betting on</h3>
      <p>${impliedSentence(c, imp)}</p>
      ${c.ri ? '' : '<a class="section-link" href="#/expectations">Compare with every other company</a>'}
    </div>
    <div class="tr-col">
      <div class="tr-odds"><b>${shown}</b><span>of ${FF_TRUST.RUNS.toLocaleString('en-US')} runs of the ${c.ri ? 'book-value model' : 'DCF'} come out above today's price</span></div>
      ${oddsSVG(o, c.price)}
      <p class="tr-note">Each run nudges ${c.ri ? 'return on equity, the cost of equity and terminal growth' : 'growth, margin, discount rate and terminal growth'} at random. Eight in ten land between ${FMT.usd(Math.max(0, o.p10), 0)} and ${FMT.usd(Math.max(0, o.p90), 0)}. This is the spread of our model, not a forecast of the share price.</p>
    </div>
  </section>`;
}

/* ========================== #/expectations ============================== */
const EXPUI = { sec: 'all', low: false };
function expRows() {
  return FF_DATA.companies.map(c => ({ c, ...trustOf(c) }))
    .filter(r => r.imp && r.imp.kind === 'growth' && (EXPUI.sec === 'all' || r.c.sec === EXPUI.sec) && (EXPUI.low || r.conf.level !== 'Low'));
}
const EX = { W: 900, H: 520, L: 52, R: 16, T: 18, B: 46, x0: -0.05, x1: 0.35, y0: -0.2, y1: 0.5 };
const exX = v => EX.L + (Math.min(EX.x1, Math.max(EX.x0, v)) - EX.x0) / (EX.x1 - EX.x0) * (EX.W - EX.L - EX.R);
const exY = v => EX.H - EX.B - (Math.min(EX.y1, Math.max(EX.y0, v)) - EX.y0) / (EX.y1 - EX.y0) * (EX.H - EX.T - EX.B);
function expPlotHTML(rows) {
  const gx = [0, 0.1, 0.2, 0.3], gy = [-0.2, -0.1, 0, 0.1, 0.2, 0.3, 0.4, 0.5];
  const big = [...rows].sort((a, b) => b.c.mcap - a.c.mcap);
  const placed = [], labels = [];
  for (const r of big) {
    if (labels.length >= 16) break;
    const x = exX(r.imp.ours), y = exY(r.imp.market), w = exName(r.c).length * 8 + 8;
    if (placed.some(p => Math.abs(p.x - x) < (p.w + w) / 2 + 6 && Math.abs(p.y - y) < 17)) continue;
    placed.push({ x, y, w });
    labels.push(`<text x="${x.toFixed(1)}" y="${(y < 45 ? y + rad(r) + 13 : y - rad(r) - 5).toFixed(1)}" text-anchor="middle" class="ex-lab">${escapeHtml(exName(r.c))}</text>`);
  }
  function rad(r) { return Math.max(3, Math.min(15, Math.sqrt(r.c.mcap) / 4.2)); }
  return `<svg viewBox="0 0 ${EX.W} ${EX.H}" class="ex-svg" role="group" aria-label="Our growth forecast against the growth the price implies">
    ${gy.map(v => `<line x1="${EX.L}" x2="${EX.W - EX.R}" y1="${exY(v)}" y2="${exY(v)}" class="ex-grid"/><text x="${EX.L - 9}" y="${exY(v) + 4}" text-anchor="end" class="ex-ax">${trPct(v)}</text>`).join('')}
    ${gx.map(v => `<text x="${exX(v)}" y="${EX.H - EX.B + 19}" text-anchor="middle" class="ex-ax">${trPct(v)}</text>`).join('')}
    <line x1="${exX(EX.x0)}" y1="${exY(EX.x0)}" x2="${exX(EX.x1)}" y2="${exY(EX.x1)}" class="ex-diag"/>
    <text x="${EX.L + 14}" y="${EX.T + 16}" class="ex-zone">Market expects more than we do</text>
    <text x="${EX.W - EX.R - 8}" y="${EX.H - EX.B - 14}" text-anchor="end" class="ex-zone">Market expects less than we do</text>
    ${big.map(r => `<circle cx="${exX(r.imp.ours).toFixed(1)}" cy="${exY(r.imp.market).toFixed(1)}" r="${rad(r).toFixed(1)}" class="ex-dot ${r.imp.market > r.imp.ours ? 'hi' : 'lo'}" data-ex="${escapeHtml(r.c.t)}"/>`).join('')}
    ${labels.join('')}
    <text x="${(EX.L + EX.W) / 2}" y="${EX.H - 5}" text-anchor="middle" class="ex-ax">Yearly growth we forecast, next five years</text></svg>`;
}
function expTableHTML(rows) {
  return `<div class="table-wrap"><table class="ff-table ex-table"><thead><tr><th>Company</th><th class="num">Price implies</th><th class="num">We forecast</th></tr></thead><tbody>${rows.map(r => `
    <tr data-route="company" data-ticker="${escapeHtml(r.c.t)}"><td><a href="#/company/${encodeURIComponent(r.c.t)}">${escapeHtml(shortName(r.c))}</a></td>
    <td class="num">${trPct(r.imp.market)}</td><td class="num">${trPct(r.imp.ours)}</td></tr>`).join('')}</tbody></table></div>`;
}
function expBodyHTML() {
  const rows = expRows(), gap = r => r.imp.market - r.imp.ours, s = [...rows].sort((a, b) => gap(b) - gap(a));
  if (!rows.length) return '<div class="empty-state">No companies to show here. Try including low-confidence names.</div>';
  const more = rows.filter(r => gap(r) > 0).length, hid = FF_DATA.companies.filter(c => (EXPUI.sec === 'all' || c.sec === EXPUI.sec)).length - rows.length;
  const of = x => x.filter(r => r).slice(0, 8);
  return `<p class="ex-sum">The market expects faster growth than we do for <b>${more} of ${rows.length}</b> companies shown.</p>
    <div class="card ex-card"><div class="ex-y">Yearly growth the price implies</div><div class="ex-plot">${expPlotHTML(rows)}<div class="ex-tip" hidden></div></div></div>
    <div class="ex-two"><div><h2>Priced for the most</h2><p class="sub">The share price needs far more growth than we forecast.</p>${expTableHTML(of(s.filter(r => gap(r) > 0)))}</div>
    <div><h2>Priced for the least</h2><p class="sub">We forecast far more growth than the price needs.</p>${expTableHTML(of([...s].reverse().filter(r => gap(r) < 0)))}</div></div>
    <p class="tr-note">${hid ? `${hid} not shown: banks, insurers and regulated utilities (their pages show an implied return on equity instead), companies no growth rate can explain${EXPUI.low ? '' : ', and fair values we rate low confidence'}. ` : ''}Growth outside the chart's range sits on its edge.</p>`;
}
function viewExpectations() {
  return `<section class="co-hero"><div class="wrap">
      ${crumbs({ href: '#/', label: 'Home' }, { label: 'Expectations' })}
      <h1 style="font-size:clamp(30px,4vw,42px);max-width:720px;">What is each share price betting on?</h1>
      <p style="max-width:640px;font-size:15px;">A normal DCF turns a growth forecast into a price. This runs it backwards: it takes today's price and finds the growth a company would need to deserve it. Margins and discount rates stay as we set them. Then you can judge whether the bet looks reasonable.</p>
    </div></section>
    <section style="padding-top:12px;"><div class="wrap" data-exp>
      <div class="ex-ctl"><label>Sector <select class="scr-input" data-ex-sec><option value="all">All sectors</option>${FF_DATA.sectors.map(s => `<option value="${s.k}"${EXPUI.sec === s.k ? ' selected' : ''}>${s.n}</option>`).join('')}</select></label>
      <label class="ex-chk"><input type="checkbox" data-ex-low${EXPUI.low ? ' checked' : ''}> Include low-confidence names</label></div>
      <div data-ex-body>${expBodyHTML()}</div></div></section>`;
}
function mountExpectations(root) {
  const box = root.querySelector('[data-exp]'); if (!box) return;
  const body = box.querySelector('[data-ex-body]'), redraw = () => { body.innerHTML = expBodyHTML(); markScrollRegions(); };
  box.querySelector('[data-ex-sec]').addEventListener('change', e => { EXPUI.sec = e.target.value; redraw(); });
  box.querySelector('[data-ex-low]').addEventListener('change', e => { EXPUI.low = e.target.checked; redraw(); });
  let armed = null;
  const tip = el => {
    const t = body.querySelector('.ex-tip'); if (!t) return;
    if (!el) { t.hidden = true; return; }
    const c = byT(el.dataset.ex), r = trustOf(c), p = body.querySelector('.ex-plot').getBoundingClientRect(), d = el.getBoundingClientRect();
    t.innerHTML = `<b>${escapeHtml(shortName(c))}</b><span>Price implies <em>${trPct(r.imp.market, 1)}</em> a year</span><span>We forecast <em>${trPct(r.imp.ours, 1)}</em></span>`;
    t.hidden = false;
    t.style.left = Math.max(0, Math.min(p.width - t.offsetWidth, d.left - p.left + d.width / 2 - t.offsetWidth / 2)) + 'px';
    t.style.top = Math.max(0, d.top - p.top - t.offsetHeight - 8) + 'px';
  };
  body.addEventListener('pointerover', e => tip(e.target.closest('[data-ex]')));
  body.addEventListener('pointerleave', () => tip(null));
  body.addEventListener('click', e => {
    const d = e.target.closest('[data-ex]'); if (!d) return;
    // On a touch screen the first tap shows the numbers, the second opens the page.
    if (matchMedia('(hover: none)').matches && armed !== d) { armed = d; tip(d); return; }
    location.hash = '#/company/' + encodeURIComponent(d.dataset.ex);
  });
}

/* ============================== homepage ================================ */
function homeExpectHTML() {
  const rows = FF_DATA.companies.map(c => ({ c, ...trustOf(c) })).filter(r => r.imp && r.imp.kind === 'growth' && r.conf.level !== 'Low')
    .sort((a, b) => b.c.mcap - a.c.mcap).slice(0, 5);
  if (rows.length < 3) return '';
  const top = Math.max(0.1, ...rows.flatMap(r => [r.imp.market, r.imp.ours])), w = v => Math.max(0.5, v / top * 100).toFixed(1) + '%';
  return `<section class="home-band"><div class="wrap"><div class="card hx">
    <div><h2>What is each price betting on?</h2>
      <p>Every share price hides a growth forecast. We run our model backwards to find it, then put it next to our own.</p>
      <a class="btn btn-violet" href="#/expectations">See all companies</a></div>
    <div class="hx-list"><div class="hx-key"><span><i class="m"></i>Price implies</span><span><i class="o"></i>We forecast</span><em>growth a year</em></div>
      ${rows.map(r => `<a class="hx-row" href="#/company/${encodeURIComponent(r.c.t)}"><span class="hx-n">${escapeHtml(shortName(r.c))}</span>
        <span class="hx-b"><i class="m" style="width:${w(r.imp.market)}"></i><i class="o" style="width:${w(r.imp.ours)}"></i></span>
        <span class="hx-v"><b>${trPct(r.imp.market)}</b><small>${trPct(r.imp.ours)}</small></span></a>`).join('')}</div>
  </div></div></section>`;
}
