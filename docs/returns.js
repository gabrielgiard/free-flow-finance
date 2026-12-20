/* FreeFlow Finance — Five-Year Return (#/returns): what a buyer at today's
   price would earn a year if our forecast came true.

   A fair value needs a discount rate. This does not. It takes the same
   five-year forecast the DCF uses, sells the share at the end of year five at
   a multiple you choose, adds the cash collected on the way, and works out the
   yearly return. Then it says where that return came from.

     Companies   value in year five = free cash flow in year five x exit multiple
                 + five years of free cash flow - net debt and its interest
     Banks       book value in year five x exit price-to-book + payouts

   The parts add up exactly to the return (returns_test.js checks every
   company). It never changes a fair value or a rating. */

const FF_RETURNS = (() => {
  const N = 5, LOW = 6, HIGH = 35, DEBT_COST = 0.04;
  const EXITS = [
    { id: 'half', n: 'Halfway', d: 'The multiple moves half the way from where it is today to the sector’s middle.' },
    { id: 'now', n: 'Stays put', d: 'Buyers in five years pay the same multiple as today.' },
    { id: 'peer', n: 'Sector middle', d: 'The premium or discount to the sector disappears completely.' },
  ];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rate = x => x > 0 ? Math.pow(x, 1 / N) - 1 : null;

  /* Splits a yearly return into parts that add up to it. Growth, margin and
     multiple compound, so their logs add; cash and debt are what is left. */
  function split(r, logs) {
    const total = Math.log(1 + r) * N, k = Math.abs(r) < 1e-9 ? 1 / N : r / total;
    const out = {}; let sum = 0;
    for (const p in logs) { out[p] = logs[p] * k; sum += out[p]; }
    out.cash = r - sum;
    return out;
  }

  function run(c, exit = 'half', sectors) {
    const price = c.price * c.shares;
    if (!(price > 0)) return null;
    if (c.ri) {
      const { bv, roe0, roe1, pay } = c.ri, ke = c.wacc, tg = c.tg;
      if (!(bv > 0) || !(roe1 > 0)) return null;
      const now = price / bv, fair = clamp((roe1 - tg) / (ke - tg), 0.3, 6);
      const out = exit === 'now' ? now : exit === 'peer' ? fair : (now + fair) / 2;
      let b = bv, paid = 0;
      for (let y = 1; y <= N; y++) { const roe = roe0 + (roe1 - roe0) * y / N, p = clamp(pay, 0, 1); paid += b * roe * p; b *= 1 + roe * (1 - p); }
      const r = rate((b * out + paid) / price);
      if (r == null) return null;
      return { r, need: ke, bank: true, now, out, end: (b * out + paid) / c.shares, cash: paid / c.shares, parts: split(r, { growth: Math.log(b / bv), multiple: Math.log(out / now) }) };
    }
    const ev = price + c.netdebt, f0 = c.rev * c.m0;
    if (!(f0 > 0) || !(ev > 0) || !(c.m1 > 0)) return null;
    let rev = c.rev, cash = 0, f = f0;
    for (let y = 1; y <= N; y++) { rev *= 1 + c.growth[y - 1]; f = rev * (c.m0 + (c.m1 - c.m0) * y / N); cash += f; }
    const now = ev / f0, s = (sectors || FF_DATA.sectors).find(x => x.k === c.sec);
    const mid = clamp(s && s.med_ev_fcf || 20, LOW, HIGH);
    const raw = exit === 'now' ? now : exit === 'peer' ? mid : (now + mid) / 2;
    const out = clamp(raw, LOW, HIGH);
    const interest = Math.max(0, c.netdebt) * DEBT_COST * N;
    const end = f * out + cash - interest - c.netdebt, r = rate(end / price);
    if (r == null) return { r: -1, wiped: true, need: c.wacc, now, out, capped: raw !== out, end: 0, parts: null };
    return { r, need: c.wacc, now, out, capped: raw !== out, end: end / c.shares, cash: (cash - interest) / c.shares,
      parts: split(r, { growth: Math.log(rev / c.rev), margin: Math.log(c.m1 / c.m0), multiple: Math.log(out / now) }) };
  }
  return { run, EXITS, N, LOW, HIGH, DEBT_COST };
})();
if (typeof module !== 'undefined') module.exports = FF_RETURNS;

const RT = { exit: 'half', sec: 'all', sure: true, n: 20, co: 'half' };
const RT_PARTS = [['growth', 'Growth', 'bigger sales', 'bigger book value'], ['margin', 'Margins', 'cash kept from each sale'], ['cash', 'Cash and debt', 'cash collected, less debt', 'payouts to shareholders'], ['multiple', 'Multiple', 'what buyers pay at the end']];
function rtPct(v, sign) { return v == null ? '—' : `${v < -0.0005 ? '−' : sign && v > 0.0005 ? '+' : ''}${Math.abs(v * 100).toFixed(1)}%`; }
function rtX(v) { return (v >= 100 ? Math.round(v) : v.toFixed(1)) + 'x'; }
function rtRows() {
  return FF_DATA.companies.filter(c => RT.sec === 'all' || c.sec === RT.sec).filter(c => !RT.sure || trustOf(c).conf.level !== 'Low')
    .map(c => ({ c, x: FF_RETURNS.run(c, RT.exit) })).filter(o => o.x).sort((a, b) => b.x.r - a.x.r);
}
function rtQuery() { const q = new URLSearchParams(); if (RT.exit !== 'half') q.set('x', RT.exit); if (RT.sec !== 'all') q.set('s', RT.sec); const t = q.toString(); return '#/returns' + (t ? '?' + t : ''); }

/* How many companies land in each band. One hue; the line is a 10% return. */
function rtHistHTML(rows) {
  const lo = -10, step = 2.5, n = 18, bins = Array.from({ length: n }, () => 0);
  rows.forEach(o => { bins[Math.min(n - 1, Math.max(0, Math.floor((o.x.r * 100 - lo) / step)))]++; });
  const top = Math.max(...bins, 1), at = (10 - lo) / step / n * 100;
  const name = i => i === 0 ? `below ${(lo + step).toFixed(1)}%` : i === n - 1 ? `${(lo + step * i).toFixed(1)}% or more` : `${(lo + step * i).toFixed(1)}% to ${(lo + step * (i + 1)).toFixed(1)}%`;
  return `<div class="card rt-hist"><h2>How the library spreads out</h2><div class="rt-plot" role="img" aria-label="Number of companies by expected yearly return">
      ${bins.map((b, i) => `<div class="rt-bin" tabindex="0" data-tip="${b} ${b === 1 ? 'company' : 'companies'}, ${name(i)} a year"><i style="height:${(b / top * 100).toFixed(1)}%"></i></div>`).join('')}
      <span class="rt-line" style="left:${at}%"><em>10% a year</em></span></div>
    <div class="rt-ax">${[-10, 0, 10, 20, 30].map(v => `<span style="left:${(v - lo) / step / n * 100}%">${v === -10 ? 'less' : v + '%'}</span>`).join('')}</div>
    <p class="rt-tip" role="status">Point at or tap a bar to count the companies in it.</p></div>`;
}
function rtOutHTML() {
  const rows = rtRows();
  if (!rows.length) return '<div class="empty-state">No company here has a return we can work out. Include the low-confidence values to see more.</div>';
  const v = rows.map(o => o.x.r).sort((a, b) => a - b), med = v[v.length >> 1], ten = rows.filter(o => o.x.r >= 0.10).length, beat = rows.filter(o => o.x.r >= o.x.need).length;
  const cell = (o, k) => { const p = o.x.parts && o.x.parts[k]; return `<td class="num hide-sm">${p == null ? '—' : rtPct(p, true)}</td>`; };
  return `<div class="lab-kpis rt-k">
      <div><span>Middle company</span><b>${rtPct(med)}</b><small>a year, for five years</small></div>
      <div><span>Earning 10% or more</span><b>${ten}</b><small>of ${rows.length} companies</small></div>
      <div><span>Beating their own hurdle</span><b>${beat}</b><small>return above the discount rate</small></div></div>
    ${rtHistHTML(rows)}
    <div class="table-wrap"><table class="ff-table rt-table"><thead><tr><th>Company</th><th class="num">Return a year</th>${RT_PARTS.map(p => `<th class="num hide-sm">${p[1]}</th>`).join('')}<th class="num hide-sm">Multiple now</th><th class="num">Multiple in year five</th></tr></thead>
      <tbody>${rows.slice(0, RT.n).map(o => `<tr data-route="company" data-ticker="${escapeHtml(o.c.t)}"><td><a href="#/company/${encodeURIComponent(o.c.t)}"><b>${escapeHtml(shortName(o.c))}</b></a><div class="row-name">${escapeHtml(o.c.t)}</div></td>
        <td class="num rt-r">${rtPct(o.x.r)}</td>${RT_PARTS.map(p => cell(o, p[0])).join('')}<td class="num hide-sm">${rtX(o.x.now)}</td><td class="num">${rtX(o.x.out)}</td></tr>`).join('')}</tbody></table></div>
    ${rows.length > RT.n ? `<div style="text-align:center;margin-top:18px"><button type="button" class="btn btn-ghost" data-rt-more>Show 20 more</button></div>` : ''}`;
}
function viewReturns() {
  const q = new URLSearchParams(location.hash.split('?')[1] || '');
  RT.exit = FF_RETURNS.EXITS.some(e => e.id === q.get('x')) ? q.get('x') : 'half';
  RT.sec = FF_DATA.sectors.some(s => s.k === q.get('s')) ? q.get('s') : 'all'; RT.n = 20;
  return `<section class="co-hero"><div class="wrap">
      ${crumbs({ href: '#/', label: 'Home' }, { label: 'Five-Year Return' })}
      <h1 style="font-size:clamp(30px,4vw,42px);max-width:760px;">Buy today, sell in five years. What would you earn?</h1>
      <p style="max-width:660px;font-size:15px;">We take the forecast behind each fair value, collect the cash for five years, then sell. If the forecast is right, this is your yearly return. Most forecasts are not exactly right, so treat it as a way to compare companies.</p>
    </div></section>
    <section style="padding-top:12px;"><div class="wrap" data-rt>
      <h2 class="rt-q">What will buyers pay in year five?</h2>
      <div class="lab-presets" role="group" aria-label="Multiple in year five">${FF_RETURNS.EXITS.map(e => `<button type="button" class="filter-pill" data-rt-x="${e.id}">${e.n}</button>`).join('')}</div>
      <p class="rt-why" role="status"></p>
      <div class="lab-act"><select class="scr-input fx-sec" data-rt-sec aria-label="Sector"><option value="all">Every sector</option>${FF_DATA.sectors.map(s => `<option value="${s.k}">${s.n}</option>`).join('')}</select>
        <label class="fx-chk"><input type="checkbox" data-rt-sure> Leave out low-confidence fair values</label></div>
      <div data-rt-out></div>
      <div class="rt-how"><h2>How it is worked out</h2>
        <p>Year-five value is free cash flow in year five times the exit multiple, plus the free cash flow collected on the way, less net debt and its interest (4% a year after tax). The exit multiple is kept between ${FF_RETURNS.LOW}x and ${FF_RETURNS.HIGH}x, because few companies hold a higher one for long. Banks and insurers use book value, payouts and price-to-book instead.</p>
        <p>This is usually kinder than the DCF. The DCF lets growth fade for ten years and then values what is left cautiously. Here you sell in year five to buyers who still pay a full market multiple. When the two disagree, the return depends on that multiple holding.</p>
        <p>The four parts add up to the return. A company with no cash flow today has no multiple to start from, so it is left out.</p></div>
    </div></section>`;
}
function mountReturns(root) {
  const box = root.querySelector('[data-rt]');
  if (box) {
    const out = box.querySelector('[data-rt-out]');
    const draw = () => {
      box.querySelectorAll('[data-rt-x]').forEach(b => { const on = b.dataset.rtX === RT.exit; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on); });
      box.querySelector('.rt-why').textContent = FF_RETURNS.EXITS.find(e => e.id === RT.exit).d;
      box.querySelector('[data-rt-sec]').value = RT.sec; box.querySelector('[data-rt-sure]').checked = RT.sure;
      out.innerHTML = rtOutHTML(); markScrollRegions();
    };
    const go = () => { RT.n = 20; draw(); try { history.replaceState(null, '', rtQuery()); } catch (e) { /* embedded */ } };
    box.addEventListener('click', e => { const x = e.target.closest('[data-rt-x]'); if (x) { RT.exit = x.dataset.rtX; go(); } else if (e.target.closest('[data-rt-more]')) { RT.n += 20; draw(); } });
    box.addEventListener('change', e => { if (e.target.matches('[data-rt-sec]')) { RT.sec = e.target.value; go(); } else if (e.target.matches('[data-rt-sure]')) { RT.sure = e.target.checked; go(); } });
    const tip = e => { const b = e.target.closest('.rt-bin'), t = out.querySelector('.rt-tip'); if (b && t) t.textContent = b.dataset.tip; };
    out.addEventListener('pointerover', tip); out.addEventListener('focusin', tip); out.addEventListener('click', tip);
    draw();
  }
  root.querySelectorAll('[data-rt-co]').forEach(p => p.addEventListener('click', e => {
    const b = e.target.closest('[data-rt-c]'); if (!b) return;
    RT.co = b.dataset.rtC; const c = byT(p.dataset.rtCo); p.innerHTML = rtCoBody(c);
    const f = p.querySelector(`[data-rt-c="${RT.co}"]`); if (f) f.focus();
  }));
  const h = root.querySelector('[data-rt-home]');
  if (h) h.addEventListener('click', e => { const b = e.target.closest('[data-rt-h]'); if (!b) return; h.querySelectorAll('[data-rt-h]').forEach(x => x.setAttribute('aria-pressed', x === b)); h.querySelector('[data-rt-hb]').innerHTML = rtHomeBody(byT(b.dataset.rtH)); });
  const qs = root.querySelector('[data-hq]');
  if (qs) qs.addEventListener('click', e => {
    const b = e.target.closest('[data-hq-t]'); if (!b) return;
    qs.querySelectorAll('[data-hq-t]').forEach(x => x.setAttribute('aria-selected', x === b));
    qs.querySelectorAll('[data-hq-p]').forEach(x => { x.hidden = x.dataset.hqP !== b.dataset.hqT; });
  });
}
/* Where the return comes from: one bar per part, all from the same zero. */
function rtBarsHTML(x) {
  const P = RT_PARTS.filter(p => x.parts[p[0]] != null), top = Math.max(...P.map(p => Math.abs(x.parts[p[0]])), 0.01);
  return `<div class="rt-bars">${P.map(([k, n, d0, db]) => { const d = x.bank && db || d0; if (x.bank && k === 'cash') n = 'Payouts'; const v = x.parts[k], w = (Math.abs(v) / top * 50).toFixed(1);
    return `<div><span>${n}<small>${d}</small></span><span class="lab-track"><i class="${v < 0 ? 'dn' : 'up'}" style="${v < 0 ? 'right' : 'left'}:50%;width:${w}%"></i></span><b>${rtPct(v, true)}</b></div>`; }).join('')}
    <div class="rt-sum"><span>Return a year</span><span></span><b>${rtPct(x.r, true)}</b></div></div>`;
}
function rtCoBody(c) {
  const x = FF_RETURNS.run(c, RT.co), nm = escapeHtml(shortName(c));
  const pick = `<div class="pc-ranges rt-pick" role="group" aria-label="Multiple in year five">${FF_RETURNS.EXITS.map(e => `<button type="button" class="pc-range${e.id === RT.co ? ' on' : ''}" data-rt-c="${e.id}" aria-pressed="${e.id === RT.co}">${e.n}</button>`).join('')}</div>`;
  if (!x) return `<div><h2>If you bought today</h2><p>${nm} does not generate cash yet, so there is no multiple to start from and no return to work out.</p><a class="section-link" href="#/returns">See the companies that do</a></div>`;
  if (x.wiped) return `<div><h2>If you bought today</h2><p>On this forecast, ${nm}’s debt is larger than everything the business would be worth in five years, so shareholders would be left with nothing.</p>${pick}<a class="section-link" href="#/returns">Compare every company</a></div>`;
  const good = x.r >= x.need, kind = x.bank ? 'book value' : 'free cash flow';
  return `<div><h2>If you bought today</h2>
      <div class="rt-big"><b>${rtPct(x.r)}</b><span>a year for five years, if our forecast comes true</span></div>
      <p>${FMT.usd(c.price)} would become ${FMT.usd(x.end)}${x.cash > 0 ? `, including ${FMT.usd(x.cash)} of cash collected on the way` : ''}. That is ${good ? 'above' : 'below'} the ${rtPct(x.need)} we ask for taking the risk.</p>
      <p>Buyers pay ${rtX(x.now)} ${kind} today. Here they pay ${rtX(x.out)} in year five${x.capped ? `, the ${x.out === FF_RETURNS.HIGH ? 'most' : 'least'} we allow` : ''}.</p>
      ${pick}<a class="section-link" href="#/returns">Compare every company</a></div>
    <div><h3>Where it comes from</h3>${rtBarsHTML(x)}</div>`;
}
function rtPanelHTML(c) { RT.co = 'half'; return `<section class="card rt-co" aria-label="Five-year return" data-rt-co="${escapeHtml(c.t)}">${rtCoBody(c)}</section>`; }
function rtHomeBody(c) { const x = FF_RETURNS.run(c); return x && x.parts ? `<div class="rt-big"><b>${rtPct(x.r)}</b><span>a year from ${escapeHtml(shortName(c))}, if our forecast comes true</span></div>${rtBarsHTML(x)}` : ''; }
function homeReturnsHTML() {
  const L = [...FF_DATA.companies].sort((a, b) => b.mcap - a.mcap).filter(c => { const x = FF_RETURNS.run(c); return x && x.parts && trustOf(c).conf.level !== 'Low'; }).slice(0, 6);
  if (!L.length) return '';
  return `<div class="card hx rt-home" data-rt-home><div><h2>Buy today, sell in five years. What would you earn?</h2><p>Pick a company to see the yearly return and what it is made of.</p>
      <div class="rt-chips">${L.map((c, i) => `<button type="button" class="filter-pill" data-rt-h="${escapeHtml(c.t)}" aria-pressed="${!i}">${escapeHtml(shortName(c))}</button>`).join('')}</div>
      <a class="btn btn-violet" href="#/returns">See all companies</a></div><div data-rt-hb>${rtHomeBody(L[0])}</div></div>`;
}
/* Homepage: the three questions share one place instead of three long bands. */
function homeQuestionsHTML() {
  const bare = h => h.replace(/^\s*<section class="home-band"><div class="wrap">/, '').replace(/<\/div><\/section>\s*$/, '');
  const T = [['earn', 'Return', homeReturnsHTML()], ['bet', 'Expectations', typeof homeExpectHTML === 'function' ? bare(homeExpectHTML()) : ''], ['rates', 'Interest rates', typeof homeStressHTML === 'function' ? bare(homeStressHTML()) : '']].filter(t => t[2]);
  return `<section class="home-band"><div class="wrap" data-hq><div class="hb-head"><div><h2>Ask the model something</h2></div></div>
    <div class="hq-tabs" role="tablist" aria-label="Questions">${T.map((t, i) => `<button type="button" role="tab" id="hq-t-${t[0]}" aria-controls="hq-${t[0]}" data-hq-t="${t[0]}" aria-selected="${!i}">${t[1]}</button>`).join('')}</div>
    ${T.map((t, i) => `<div role="tabpanel" id="hq-${t[0]}" aria-labelledby="hq-t-${t[0]}" data-hq-p="${t[0]}"${i ? ' hidden' : ''}>${t[2]}</div>`).join('')}</div></section>`;
}
