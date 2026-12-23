/* FreeFlow Finance — the opening picture of the home page.

   Every company in the library is one dot. Left and right say one thing: how
   far today's price is from our value. On the line the two are equal; to the
   left the share costs more than we think it is worth, to the right less.
   Dot size is market value. When the page opens, every dot starts on the line,
   as if the market were right about everything, and then moves to where our
   model puts it.

   FF_FIELD.layout is plain arithmetic (field_test.js checks it under Node):
   dots are placed largest first, as close to the middle row as they fit. */

const FF_FIELD = (() => {
  'use strict';
  const LO = -1.45, HI = 1.1;                    // log of value ÷ price: about 4× our value on the left, a third of it on the right
  const pos = up => Math.max(LO, Math.min(HI, Math.log(Math.max(0.01, 1 + up))));

  function layout(items, W, H, pad = 1.2) {
    const cx = v => { const m = W < 600 ? 14 : 30; return m + (v - LO) / (HI - LO) * (W - 2 * m); };
    const total = items.reduce((a, d) => a + d.cap, 0) || 1;
    const min = W < 600 ? 1.7 : 2.3;
    let k = Math.sqrt(W * H * (W < 600 ? 0.13 : 0.15) / Math.PI / total), out = [], reach = Infinity;
    for (let tries = 0; tries < 9 && reach > H / 2; tries++, k *= 0.9) {
      out = []; reach = 0;
      const cells = new Map(), S = 48;           // a coarse grid by x, so each dot only meets its neighbours
      for (const d of items.slice().sort((a, b) => b.cap - a.cap)) {
        const r = Math.max(min, k * Math.sqrt(d.cap)), x = cx(pos(d.up)), near = [];
        for (let g = Math.floor((x - r - 60) / S); g <= Math.floor((x + r + 60) / S); g++) (cells.get(g) || []).forEach(o => { if (Math.abs(o.x - x) < o.r + r + pad) near.push(o); });
        const spots = [0];
        for (const o of near) { const dx = o.x - x, R = o.r + r + pad, h = Math.sqrt(Math.max(0, R * R - dx * dx)) + 0.01; spots.push(o.y + h, o.y - h); }
        spots.sort((a, b) => Math.abs(a) - Math.abs(b));
        let y = 0;
        for (const s of spots) if (near.every(o => (o.x - x) ** 2 + (o.y - s) ** 2 >= (o.r + r + pad) ** 2 - 0.02)) { y = s; break; }
        const n = { d, x, y, r }; out.push(n); reach = Math.max(reach, Math.abs(y) + r);
        const g = Math.floor(x / S); if (!cells.has(g)) cells.set(g, []); cells.get(g).push(n);
      }
    }
    return { nodes: out, line: cx(0), x: cx, reach };
  }
  const api = { layout, pos, LO, HI };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  return api;
})();

/* red when a share costs more than our value, green when less, the same
   colours as the market map */
function fieldColor(up) {
  const t = Math.max(-1, Math.min(1, up / 0.5)), mix = (a, b, p) => a.map((v, i) => Math.round(v + (b[i] - v) * p));
  const c = t < 0 ? mix([132, 118, 170], [221, 107, 127], -t) : mix([132, 118, 170], [79, 183, 135], t);
  return `rgb(${c})`;
}

function heroFieldHTML() {
  const cs = FF_DATA.companies.filter(c => c.fv > 0), over = cs.filter(c => c.upside < -0.02).length, under = cs.filter(c => c.upside > 0.02).length;
  return `
  <section class="ffield" data-field>
    <div class="wrap">
      <div class="ff-top">
        <h1>Is the price right? ${FF_DATA.companies.length} companies, valued one by one.</h1>
        <div class="ff-side"><p>Each dot is a company. On the line, its price equals what we think it is worth. Further left, it costs more than that. Further right, less.</p>
          <div class="ff-find" data-hfind>
            <label class="sr-only" for="hfind-q">Look up any of the ${FF_DATA.companies.length} companies</label>
            <div class="hfind-box"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>
              <input id="hfind-q" type="text" autocomplete="off" spellcheck="false" placeholder="Find a company, e.g. Apple" aria-describedby="hfind-cap"></div>
            <div class="ff-hits" hidden><div class="hfind-head"><span id="hfind-cap"></span><span>our value against the price</span></div><div class="hfind-list"></div></div>
          </div></div>
      </div>
      <div class="ff-plot"><canvas role="img" aria-label="${over} companies cost more than our value and ${under} cost less. Use the search box or the screener to find one."></canvas>
        <div class="ff-tip" hidden></div></div>
      <div class="ff-axis" aria-hidden="true"><span style="--at:-1.45">4× or more</span><span style="--at:-1.099">3× our value</span><span style="--at:-.693">2× our value</span><span class="mid" style="--at:0">Price = our value</span><span style="--at:.693">Half our value</span></div>
      <div class="ff-keys"><div class="ff-secs" role="group" aria-label="Light up one sector">${FF_DATA.sectors.map(s => `<button type="button" data-ff-sec="${s.k}" aria-pressed="false">${escapeHtml(s.n.split(/,| & /)[0])}</button>`).join('')}</div>
        <div class="ff-go"><a class="btn btn-violet" href="#/screener">Screen all ${FF_DATA.companies.length}</a><a class="btn btn-ghost" href="#/start">Value one yourself</a></div></div>
    </div>
  </section>`;
}

function mountField(root) {
  const box = root.querySelector('[data-field]');
  if (!box) return;
  const cv = box.querySelector('canvas'), plot = box.querySelector('.ff-plot'), tip = box.querySelector('.ff-tip'), g = cv.getContext('2d');
  const items = FF_DATA.companies.filter(c => c.fv > 0 && isFinite(c.upside)).map(c => ({ c, cap: c.mcap, up: c.upside }));
  let L = null, W = 0, H = 0, t0 = 0, sec = null, hot = null, raf = 0, done = FF_REDUCED() || mountField.seen;
  const ease = p => 1 - Math.pow(1 - p, 4);
  const size = () => {
    const w = plot.clientWidth; if (!w || w === W) return;
    W = w; H = W < 600 ? 300 : Math.min(430, Math.max(330, W * 0.31));
    const q = Math.min(2, devicePixelRatio || 1);
    cv.width = W * q; cv.height = H * q; cv.style.height = H + 'px'; g.setTransform(q, 0, 0, q, 0, 0);
    L = FF_FIELD.layout(items, W, H - 16);
    const old = mountField.last;                  // switching models: dots travel from one answer to the other
    L.nodes.forEach((n, i) => {
      const o = old && old.W === W && old.at.get(n.d.c.t);
      n.fx = o ? o[0] : L.line; n.fy = o ? o[1] : n.y;
      n.lag = o ? 0 : (Math.abs(n.x - L.line) / W) * 0.25 + (i % 7) * 0.012; n.col = fieldColor(n.d.up);
    });
    if (old && old.W === W && !FF_REDUCED() && L.nodes.some(n => Math.abs(n.fx - n.x) > 2)) done = false;
    mountField.last = { W, at: new Map(L.nodes.map(n => [n.d.c.t, [n.x, n.y]])) };
    box.querySelectorAll('.ff-axis span').forEach(s => { s.style.left = L.x(parseFloat(s.style.getPropertyValue('--at'))) + 'px'; });
  };
  const part = (n, p) => done ? 1 : ease(Math.max(0, Math.min(1, (p - n.lag) / 0.65)));
  const draw = now => {
    if (!cv.isConnected) return;
    const p = done ? 1 : Math.min(1, (now - t0) / 1700);
    g.clearRect(0, 0, W, H);
    g.fillStyle = 'rgba(228,201,122,.55)'; g.fillRect(L.line - 0.75, 0, 1.5, H);
    const mid = H / 2, font = getComputedStyle(document.documentElement).getPropertyValue('--font-mono') || 'monospace';
    for (const n of L.nodes) {
      const lit = !sec || n.d.c.sec === sec, k = part(n, p), x = n.fx + (n.x - n.fx) * k, y = mid + n.fy + (n.y - n.fy) * k;
      g.globalAlpha = lit ? 0.9 : 0.1;
      g.beginPath(); g.arc(x, y, n.r, 0, 6.2832); g.fillStyle = n.col; g.fill();
      if (n === hot) { g.globalAlpha = 1; g.lineWidth = 2; g.strokeStyle = '#f1eef8'; g.stroke(); }
      const s = n.d.c.t.length;
      if (lit && n.r > 11 && n.r > s * 3.1) {
        g.globalAlpha = 1; g.fillStyle = '#0a0718'; g.font = `600 ${Math.min(15, n.r * 1.7 / s * 1.15).toFixed(1)}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n.d.c.t, x, y + 0.5);
      }
    }
    g.globalAlpha = 1;
    if (p >= 1) done = mountField.seen = true; else raf = requestAnimationFrame(draw);
  };
  const again = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); };
  const find = e => {
    const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top - H / 2;
    let best = null, bd = 9;
    for (const n of L.nodes) { if (sec && n.d.c.sec !== sec) continue; const d = Math.hypot(n.x - x, n.y - y) - n.r; if (d < bd) { bd = d; best = n; } }
    return best;
  };
  const show = n => {
    if (n === hot) return;
    hot = n; again(); cv.style.cursor = n ? 'pointer' : '';
    if (!n) { tip.hidden = true; return; }
    const c = n.d.c;
    tip.innerHTML = `<b>${escapeHtml(shortName(c))}</b><span>${FMT.usd(c.price)} a share, our value ${FMT.usd(c.fv)}</span>`;
    tip.hidden = false;
    const w = tip.offsetWidth; tip.style.left = Math.max(0, Math.min(W - w, n.x - w / 2)) + 'px';
    const top = H / 2 + n.y - n.r - tip.offsetHeight - 10; tip.style.top = (top > 0 ? top : H / 2 + n.y + n.r + 10) + 'px';
  };
  cv.addEventListener('pointermove', e => { if (done) show(find(e)); });
  cv.addEventListener('pointerleave', () => show(null));
  cv.addEventListener('click', e => {
    const n = find(e); if (!n) return;
    // a finger has no hover: the first tap names the dot, the second opens it
    if (matchMedia('(hover: none)').matches && n !== cv._last) { cv._last = n; hot = null; show(n); return; }
    location.hash = '#/company/' + encodeURIComponent(n.d.c.t);
  });
  box.querySelector('.ff-secs').addEventListener('click', e => {
    const b = e.target.closest('[data-ff-sec]'); if (!b) return;
    sec = sec === b.dataset.ffSec ? null : b.dataset.ffSec; show(null);
    box.querySelectorAll('[data-ff-sec]').forEach(x => { const on = x.dataset.ffSec === sec; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
    again();
  });
  const q = box.querySelector('#hfind-q'), hits = box.querySelector('.ff-hits');
  q.addEventListener('input', () => { hits.hidden = !q.value.trim(); });
  document.addEventListener('click', function off(e) { if (!box.isConnected) document.removeEventListener('click', off); else if (!e.target.closest('.ff-find')) hits.hidden = true; });
  size(); t0 = performance.now(); again();
  new ResizeObserver(() => { const w = W; size(); if (W !== w) again(); }).observe(plot);
}
