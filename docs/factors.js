/* FreeFlow Finance — the Scorecard (#/factors).

   A third way to look at a company, beside the DCF and the peer multiples: how
   it ranks against the whole library on five things investors care about.

     FF_FACTORS.build()     five scores per company, each 0 to 100. A score of 80
                            means "ahead of 80% of the library".
     FF_FACTORS.rank(w)     the library in order, for any mix of the five.

   Every input comes from data.js, so scores follow each daily update. Nothing
   here changes a fair value or a rating. */

const FF_FACTORS = (() => {
  const KEYS = [
    { k: 'value', n: 'Value', c: '#c9a227', q: 'Is it cheap?', d: 'Cash yield (profit yield for banks and insurers), plus the upside in our two models.' },
    { k: 'quality', n: 'Quality', c: '#b9a3f5', q: 'Is it a good business?', d: 'Cash margin against its own sector, plus our business-quality and moat scores.' },
    { k: 'growth', n: 'Growth', c: '#4d9ab8', q: 'Is it getting bigger?', d: 'Forecast sales growth, next year and over five years.' },
    { k: 'momentum', n: 'Momentum', c: '#d9825b', q: 'Does the market like it?', d: 'Share price over the past year, leaving out the latest month.' },
    { k: 'safety', n: 'Safety', c: '#4fb787', q: 'Can it take a hit?', d: 'Low debt, a narrow gap between our bear and bull cases, and a low discount rate.' },
  ];
  const STYLES = [
    { id: 'balanced', n: 'Balanced', w: [1, 1, 1, 1, 1], d: 'All five count the same. A company has to be good at most things to lead.' },
    { id: 'bargains', n: 'Bargains', w: [3, 1, 0, 0, 1], d: 'Cheap first, with enough quality and safety to avoid the worst traps.' },
    { id: 'compounders', n: 'Compounders', w: [0, 3, 2, 0, 1], d: 'Good businesses that keep growing. Price is ignored, so many will look expensive.' },
    { id: 'rising', n: 'Rising', w: [0, 0, 2, 3, 0], d: 'Growing sales and a rising share price. The fastest to turn when the mood changes.' },
    { id: 'steady', n: 'Steady', w: [1, 2, 0, 0, 3], d: 'Little debt and a predictable value. Rarely exciting, which is the point.' },
  ];
  /* Share of the group each value beats; ties share the middle of their span. */
  function pct(items, f) {
    const v = items.map(c => [c, f(c)]).filter(x => x[1] != null && isFinite(x[1])).sort((a, b) => a[1] - b[1]), out = new Map(), n = v.length;
    for (let i = 0; i < n;) {
      let j = i; while (j < n && v[j][1] === v[i][1]) j++;
      const p = n > 1 ? (i + j - 1) / 2 / (n - 1) * 100 : 50;
      for (; i < j; i++) out.set(v[i][0].t, p);
    }
    return out;
  }
  const worst = -1e9;
  function build(cs) {
    const D = c => c._dcf || c, all = f => pct(cs, f);
    const groups = {};
    cs.forEach(c => { const k = c.ri ? 'ri' : c.sec; (groups[k] = groups[k] || []).push(c); });
    const margin = new Map();
    Object.values(groups).forEach(g => pct(g, c => c.ri ? c.ri.roe0 : c.m0).forEach((v, t) => margin.set(t, v)));
    const parts = {
      value: [all(c => c.ri ? c.ri.roe0 * c.ri.bv / c.mcap : c.fcf_yield), all(c => D(c).fv > 0 ? D(c).fv / c.price : worst), all(c => c.mx && c.mx.fv > 0 ? c.mx.fv / c.price : c.mx ? worst : null)],
      quality: [margin, all(c => c.scores[0]), all(c => c.scores[3])],
      growth: [all(c => c.cagr5), all(c => c.growth[0])],
      momentum: [all(c => c.mv && c.mv.y1 != null && c.mv.m1 != null ? (1 + c.mv.y1) / (1 + c.mv.m1) : null)],
      safety: [all(c => c.ri ? null : -c.nd_ev), all(c => c.scores[2]), all(c => D(c).fv > 0 ? -(D(c).fv_bull - D(c).fv_bear) / D(c).fv : worst), all(c => -c.wacc)],
    };
    const S = new Map(cs.map(c => [c.t, { c }]));
    KEYS.forEach(({ k }) => {
      const mean = c => { const v = parts[k].map(m => m.get(c.t)).filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
      const p = pct(cs, mean);
      cs.forEach(c => { S.get(c.t)[k] = p.has(c.t) ? p.get(c.t) : null; });
    });
    return S;
  }
  function rank(S, w) {
    const tot = w.reduce((a, b) => a + b, 0); if (!tot) return [];
    return [...S.values()].map(s => {
      let a = 0, b = 0;
      KEYS.forEach(({ k }, i) => { if (s[k] != null && w[i]) { a += s[k] * w[i]; b += w[i]; } });
      return { s, c: s.c, score: b ? a / b : 0 };
    }).sort((x, y) => y.score - x.score || y.c.mcap - x.c.mcap);
  }
  return { KEYS, STYLES, build, rank, pct };
})();
if (typeof module !== 'undefined') module.exports = FF_FACTORS;

const FX = { w: [1, 1, 1, 1, 1], id: 'balanced', sec: 'all', sure: true, n: 20, S: null };
function fxScores() { return FX.S || (FX.S = FF_FACTORS.build(FF_DATA.companies)); }
function fxRead() {
  const q = new URLSearchParams(location.hash.split('?')[1] || '');
  if (![...q.keys()].length) return;
  const st = FF_FACTORS.STYLES.find(x => x.id === q.get('s')), w = (q.get('w') || '').split('').map(Number);
  if (st) { FX.w = [...st.w]; FX.id = st.id; }
  else if (w.length === 5 && w.every(x => x >= 0 && x <= 3) && w.some(x => x)) { FX.w = w; FX.id = ''; }
  FX.sec = FF_DATA.sectors.some(s => s.k === q.get('sec')) ? q.get('sec') : 'all';
}
function fxQuery() {
  const q = new URLSearchParams();
  if (FX.id) q.set('s', FX.id); else q.set('w', FX.w.join(''));
  if (FX.sec !== 'all') q.set('sec', FX.sec);
  return '#/factors?' + q;
}
function fxRows() {
  return FF_FACTORS.rank(fxScores(), FX.w).filter(r => (FX.sec === 'all' || r.c.sec === FX.sec) && (!FX.sure || trustOf(r.c).conf.level !== 'Low'));
}
const fxBar = (f, v) => v == null ? '<span class="fx-c none">no data</span>' : `<span class="fx-c" style="--c:${f.c}"><i style="width:${Math.max(3, v).toFixed(0)}%"></i><b>${Math.round(v)}</b></span>`;

/* Cheap against good: the one picture that says most about a share. */
function fxPlotHTML(rows) {
  const W = 620, H = 440, P = 46, x = v => P + v / 100 * (W - P - 10), y = v => H - P - v / 100 * (H - P - 28), top = rows.slice(0, 20);
  const big = new Set(top.slice(0, 20).map(r => r.c.t)), used = [];
  const lab = top.slice(0, 12).map(r => {
    const px = x(r.s.value), py = y(r.s.quality), w = exName(r.c).length * 7.2 + 8, left = px + w + 10 > W, bx = left ? px - w - 8 : px + 9;
    if (used.some(u => Math.abs(u.y - py) < 14 && bx < u.x + u.w && u.x < bx + w)) return '';
    used.push({ x: bx, y: py, w });
    return `<text x="${(left ? px - 9 : px + 9).toFixed(1)}" y="${(py + 4).toFixed(1)}" text-anchor="${left ? 'end' : 'start'}">${escapeHtml(exName(r.c))}</text>`;
  }).join('');
  return `<div class="fx-plot" data-fx-plot><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Value score across, quality score up. The leaders for this mix are highlighted.">
    <rect x="${x(50)}" y="${y(100)}" width="${x(100) - x(50)}" height="${y(50) - y(100)}" rx="10" class="q"/>
    <line x1="${x(50)}" x2="${x(50)}" y1="${y(0)}" y2="${y(100)}"/><line x1="${x(0)}" x2="${x(100)}" y1="${y(50)}" y2="${y(50)}"/>
    <text class="z" x="${x(100)}" y="14" text-anchor="end">Good and cheap</text><text class="z" x="${x(0)}" y="14">Good, but you pay for it</text>
    <text class="z" x="${x(100)}" y="${H - 24}" text-anchor="end">Cheap for a reason?</text><text class="z" x="${x(0)}" y="${H - 24}">Neither</text>
    <text class="a" x="${(x(0) + x(100)) / 2}" y="${H - 5}" text-anchor="middle">Value score</text><text class="a" transform="translate(14 ${(y(0) + y(100)) / 2}) rotate(-90)" text-anchor="middle">Quality score</text>
    ${rows.filter(r => !big.has(r.c.t)).map(r => `<circle cx="${x(r.s.value).toFixed(1)}" cy="${y(r.s.quality).toFixed(1)}" r="3"/>`).join('')}
    ${top.map(r => `<circle class="on" cx="${x(r.s.value).toFixed(1)}" cy="${y(r.s.quality).toFixed(1)}" r="5.5"/>`).join('')}${lab}
    <circle class="hov" r="8" cx="-50" cy="-50"/></svg><div class="fx-tip" hidden></div></div>`;
}
function fxOutHTML() {
  if (!FX.w.some(x => x)) return '<p class="lab-say">Give at least one of the five some weight to see a ranking.</p>';
  const rows = fxRows(), K = FF_FACTORS.KEYS, st = FF_FACTORS.STYLES.find(s => s.id === FX.id);
  if (!rows.length) return '<p class="lab-say">No company is left with these filters.</p>';
  return `<p class="lab-say">${st ? st.d : 'Your own mix: ' + K.map((f, i) => FX.w[i] ? `${f.n.toLowerCase()} ×${FX.w[i]}` : '').filter(Boolean).join(', ') + '.'}</p>
    <div class="fx-two"><div class="card"><h2>Good, cheap, or both?</h2><p class="sub">Each dot is a company. The bright ones lead this ranking.</p>${fxPlotHTML(rows)}</div>
      <div class="card fx-pod"><h2>In front</h2>${rows.slice(0, 5).map((r, i) => `<a href="#/company/${encodeURIComponent(r.c.t)}"><em>${i + 1}</em><span>${escapeHtml(shortName(r.c))}<small>${fmtSector(r.c.sec)}</small></span><b>${Math.round(r.score)}</b></a>`).join('')}
        <p class="tr-note">Score out of 100. The middle company scores about 50.</p></div></div>
    <div class="table-wrap"><table class="ff-table fx-table"><thead><tr><th class="hide-sm"><span class="sr-only">Rank</span></th><th>Company</th><th class="num">Score</th>${K.map(f => `<th class="hide-sm">${f.n}</th>`).join('')}<th class="hide-sm">Rating</th></tr></thead><tbody>
      ${rows.slice(0, FX.n).map((r, i) => `<tr data-route="company" data-ticker="${escapeHtml(r.c.t)}"><td class="num hide-sm">${i + 1}</td><td><a href="#/company/${encodeURIComponent(r.c.t)}">${escapeHtml(shortName(r.c))}</a><div class="row-name">${escapeHtml(r.c.t)}</div>
        <div class="fx-mini" aria-hidden="true">${K.map(f => `<i style="--c:${f.c};height:${Math.max(8, r.s[f.k] || 0).toFixed(0)}%"></i>`).join('')}</div></td>
        <td class="num"><b class="fx-s">${Math.round(r.score)}</b></td>${K.map(f => `<td class="hide-sm">${fxBar(f, r.s[f.k])}</td>`).join('')}<td class="hide-sm"><span class="rating-pill ${ratingClass(r.c.rating)}">${r.c.rating}</span></td></tr>`).join('')}</tbody></table></div>
    ${rows.length > FX.n ? `<button type="button" class="btn btn-ghost fx-more" data-fx-more>Show 20 more of ${rows.length}</button>` : ''}
    <p class="tr-note">Scores rank companies against each other, so they say "better than most", never "good" on their own. They describe what is known today and do not predict returns. The rating beside each one still comes only from the valuation model.</p>`;
}
function viewFactors() {
  fxRead(); FX.n = 20;
  return `<section class="co-hero"><div class="wrap">
      ${crumbs({ href: '#/', label: 'Home' }, { label: 'Scorecard' })}
      <h1 style="font-size:clamp(30px,4vw,42px);max-width:760px;">What kind of investor are you?</h1>
      <p style="max-width:640px;font-size:15px;">A fair value says what a share might be worth. This says what kind of company you are buying. Choose what matters to you and all ${FF_DATA.companies.length.toLocaleString('en-US')} are ranked again.</p>
    </div></section>
    <section style="padding-top:12px;"><div class="wrap" data-fx>
      <div class="lab-presets" role="group" aria-label="Styles">${FF_FACTORS.STYLES.map(s => `<button type="button" class="filter-pill" data-fx-s="${s.id}">${s.n}</button>`).join('')}</div>
      <div class="card fx-ctl">${FF_FACTORS.KEYS.map((f, i) => `<div class="fx-w" style="--c:${f.c}" role="group" aria-label="${f.n}: how much it counts"><h3>${f.n}</h3><p>${f.q}</p>
        <div>${['Off', '1', '2', '3'].map((l, v) => `<button type="button" data-fx-w="${i}" data-v="${v}" aria-label="${f.n} weight ${l}">${l}</button>`).join('')}</div><small>${f.d}</small></div>`).join('')}</div>
      <div class="lab-act"><select class="scr-input fx-sec" data-fx-sec aria-label="Sector"><option value="all">Every sector</option>${FF_DATA.sectors.map(s => `<option value="${s.k}">${s.n}</option>`).join('')}</select>
        <label class="fx-chk"><input type="checkbox" data-fx-sure> Leave out low-confidence fair values</label>
        <button type="button" class="co-share" data-fx-copy>Copy link</button><span role="status" data-fx-msg></span></div>
      <div data-fx-out></div></div></section>`;
}
function mountFactors(root) {
  const box = root.querySelector('[data-fx]'); if (!box) return;
  const out = box.querySelector('[data-fx-out]');
  const draw = () => {
    box.querySelectorAll('[data-fx-s]').forEach(b => { const on = b.dataset.fxS === FX.id; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on); });
    box.querySelectorAll('[data-fx-w]').forEach(b => { const on = FX.w[+b.dataset.fxW] === +b.dataset.v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    box.querySelectorAll('.fx-w').forEach((e, i) => e.classList.toggle('off', !FX.w[i]));
    box.querySelector('[data-fx-sec]').value = FX.sec; box.querySelector('[data-fx-sure]').checked = FX.sure;
    out.innerHTML = fxOutHTML(); markScrollRegions(); hover();
  };
  const go = () => { draw(); try { history.replaceState(null, '', fxQuery()); } catch (e) { /* embedded */ } };
  function hover() {
    const p = out.querySelector('[data-fx-plot]'); if (!p) return;
    const svg = p.querySelector('svg'), tip = p.querySelector('.fx-tip'), dot = p.querySelector('.hov'), rows = fxRows(), W = 620, H = 440, P = 46; let at = null;
    const X = v => P + v / 100 * (W - P - 10), Y = v => H - P - v / 100 * (H - P - 28);
    const find = e => {
      const b = svg.getBoundingClientRect(), mx = (e.clientX - b.left) / b.width * W, my = (e.clientY - b.top) / b.height * H; let best = 26 * 26; at = null;
      rows.forEach(r => { const d = (X(r.s.value) - mx) ** 2 + (Y(r.s.quality) - my) ** 2; if (d < best) { best = d; at = r; } });
      tip.hidden = !at; svg.style.cursor = at ? 'pointer' : '';
      if (!at) { dot.setAttribute('cx', -50); return; }
      const px = X(at.s.value), py = Y(at.s.quality); dot.setAttribute('cx', px); dot.setAttribute('cy', py);
      tip.innerHTML = `<b>${escapeHtml(shortName(at.c))}</b>Value ${Math.round(at.s.value)}, quality ${Math.round(at.s.quality)}`;
      tip.style.left = Math.min(78, Math.max(22, px / W * 100)) + '%'; tip.style.top = (py / H * 100) + '%'; tip.classList.toggle('below', py < 80);
    };
    svg.addEventListener('pointermove', find); svg.addEventListener('pointerleave', () => { tip.hidden = true; dot.setAttribute('cx', -50); });
    svg.addEventListener('click', e => { const was = at && at.c.t; find(e); if (at && (e.pointerType !== 'touch' || was === at.c.t)) location.hash = '#/company/' + encodeURIComponent(at.c.t); });
  }
  box.addEventListener('click', e => {
    const s = e.target.closest('[data-fx-s]'), w = e.target.closest('[data-fx-w]'), msg = box.querySelector('[data-fx-msg]');
    if (s) { const x = FF_FACTORS.STYLES.find(q => q.id === s.dataset.fxS); FX.w = [...x.w]; FX.id = x.id; FX.n = 20; go(); }
    else if (w) {
      FX.w = FX.w.map((v, i) => i === +w.dataset.fxW ? +w.dataset.v : v);
      FX.id = (FF_FACTORS.STYLES.find(q => q.w.join() === FX.w.join()) || {}).id || ''; FX.n = 20; go();
    }
    else if (e.target.closest('[data-fx-more]')) { FX.n += 20; draw(); }
    else if (e.target.closest('[data-fx-copy]')) {
      const no = () => { msg.textContent = 'Your browser blocked copying. The link is in the address bar.'; };
      if (navigator.clipboard) navigator.clipboard.writeText(location.href.split('#')[0] + fxQuery()).then(() => { msg.textContent = 'Link copied.'; }, no); else no();
    }
  });
  box.addEventListener('change', e => { if (e.target.matches('[data-fx-sec]')) { FX.sec = e.target.value; FX.n = 20; go(); } else if (e.target.matches('[data-fx-sure]')) { FX.sure = e.target.checked; draw(); } });
  draw();
}
/* Company page: where it stands on the five. */
function fxPanelHTML(c) {
  const S = fxScores(), s = S.get(c.t); if (!s) return '';
  const K = FF_FACTORS.KEYS.filter(f => s[f.k] != null), R = FF_FACTORS.rank(S, [1, 1, 1, 1, 1]), at = R.findIndex(r => r.c.t === c.t) + 1;
  const o = [...K].sort((a, b) => s[b.k] - s[a.k]), hi = o[0], lo = o[o.length - 1], nm = escapeHtml(shortName(c));
  const say = s[lo.k] >= 50 ? `${nm} beats the middle of the library on all ${K.length}. Its strongest point is ${hi.n.toLowerCase()}.`
    : s[hi.k] < 50 ? `${nm} trails the middle of the library on all ${K.length}. ${lo.n} is its weakest point.`
    : `Its strongest point is ${hi.n.toLowerCase()}, ahead of ${Math.round(s[hi.k])}% of the library. Its weakest is ${lo.n.toLowerCase()}, ahead of ${Math.round(s[lo.k])}%.`;
  return `<section class="card fx-co" aria-label="Scorecard"><div><h2>What kind of company is it?</h2><p>${say}</p><div class="fx-rk"><b>${at}</b><span>of ${R.length.toLocaleString('en-US')} overall, with all five counted equally</span></div><a class="section-link" href="#/factors">Open the Scorecard</a></div>
    <div class="fx-bars">${FF_FACTORS.KEYS.map(f => `<div><span>${f.n}<small>${f.q}</small></span>${fxBar(f, s[f.k])}</div>`).join('')}<p class="fx-mid">The line marks the middle company.</p></div></section>`;
}
