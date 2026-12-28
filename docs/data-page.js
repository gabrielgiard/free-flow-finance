/* FreeFlow Finance — Use our data (#/data): the whole library as a file, and
   a card for any company that other websites can show. The card is the picture
   the daily update already draws, so it stays current by itself. */

const FF_SITE = 'https://free-flow-finance.pages.dev';
function embedName(t) { return t.replace(/[^A-Za-z0-9.\-]/g, '_'); }
function embedCode(c) {
  const n = escapeHtml(c.n);
  return `<a href="${FF_SITE}/company/${embedName(c.t)}/"><img src="${FF_SITE}/company/_cards/${embedName(c.t)}.jpg" alt="${n}: fair value by FreeFlow Finance" width="600" style="max-width:100%;border-radius:14px"></a>`;
}
/* The daily update writes the files. This copy is built in the page, so the
   button also works in a saved copy of the site or a preview. */
function dataCSV() {
  const cols = ['ticker', 'name', 'sector', 'price_usd', 'price_date', 'fair_value_usd', 'fair_value_bear_usd', 'fair_value_bull_usd', 'upside', 'rating', 'peer_value_usd', 'market_cap_bn', 'net_debt_bn', 'revenue_bn', 'fcf_margin', 'growth_5y', 'discount_rate'];
  const pos = v => v > 0 ? v : '';
  const q = v => { const s = v == null ? '' : String(v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const rows = FF_DATA.companies.map(c => { const d = c._dcf || c; return [c.t, c.n, fmtSector(c.sec), c.price, c.pd || '', pos(d.fv), pos(d.fv_bear), pos(d.fv_bull), d.fv > 0 ? d.upside : '', d.rating, c.mx ? c.mx.fv : '', c.mcap, c.netdebt, c.rev, c.m0, c.cagr5, c.wacc].map(q).join(','); });
  return '\ufeff' + [cols.join(','), ...rows].join('\r\n');
}
const DP = { t: 'AAPL' };
function dpCardHTML(c) {
  const d = c._dcf || c;
  return `<div class="dp-card" role="img" aria-label="Preview of the ${escapeHtml(c.n)} card"><div class="dp-top"><span>FreeFlow Finance</span><small>${escapeHtml(c.pd || '')}</small></div>
    <div class="dp-id"><em>${escapeHtml(c.t)}</em><span class="rating-pill ${ratingClass(d.rating)}">${d.rating}</span></div><strong>${escapeHtml(c.n)}</strong>
    <div class="dp-nums"><div><small>Our fair value</small><b class="g">${fvStr(d.fv)}</b></div><div><small>Share price</small><b>${FMT.usd(c.price)}</b></div><div><small>${d.upside >= 0 ? 'Upside' : 'Downside'}</small><b>${d.fv > 0 ? FMT.pct(d.upside) : 'N/M'}</b></div></div></div>`;
}
function viewData() {
  const t = new URLSearchParams(location.hash.split('?')[1] || '').get('t'), c = byT(t) || byT(DP.t) || FF_DATA.companies[0]; DP.t = c.t;
  const F = [['Price and date', 'The last close in US dollars'], ['Fair value', 'Cautious, base and optimistic, with the rating'], ['Peer value', 'The same share at its peers’ multiples'], ['Inputs', 'Revenue, cash margin, growth, net debt and discount rate']];
  return `<section class="co-hero"><div class="wrap">
      ${crumbs({ href: '#/', label: 'Home' }, { label: 'Use our data' })}
      <h1 style="font-size:clamp(30px,4vw,42px);max-width:760px;">Take the whole library with you</h1>
      <p style="max-width:640px;font-size:15px;">Every fair value and the inputs behind it, free to use in class, in a newsletter or in your own project. We only ask for a link back.</p>
    </div></section>
    <section style="padding-top:12px;"><div class="wrap" data-dp>
      <div class="dp-two"><div class="card"><h2>Spreadsheet</h2><p>${FF_DATA.companies.length.toLocaleString('en-US')} companies, one row each. Opens in Excel, Google Sheets or Numbers.</p>
          <div class="dp-f">${F.map(f => `<div><b>${f[0]}</b><span>${f[1]}</span></div>`).join('')}</div>
          <button type="button" class="btn btn-violet" data-dp-csv>Download the spreadsheet</button></div>
        <div class="card"><h2>For developers</h2><p>The same table as JSON, rebuilt after each US market close. No key, and any website may read it.</p>
          <pre class="dp-code" tabindex="0">fetch("${FF_SITE}/data.json")
  .then(r =&gt; r.json())
  .then(d =&gt; d.companies.find(c =&gt; c.ticker === "AAPL"))</pre>
          <button type="button" class="btn btn-ghost" data-dp-copy="${FF_SITE}/data.json">Copy the address</button></div></div>
      <div class="card dp-embed"><div><h2>Put a company on your site</h2><p>Paste the code into a blog or a page. The card redraws itself when our numbers change.</p>
          <label for="dp-sel">Company</label><select id="dp-sel" class="scr-input" data-dp-t>${[...FF_DATA.companies].sort((a, b) => a.n.localeCompare(b.n)).map(x => `<option value="${escapeHtml(x.t)}"${x === c ? ' selected' : ''}>${escapeHtml(x.n)}</option>`).join('')}</select>
          <label for="dp-code">Code</label><textarea id="dp-code" class="dp-code" readonly rows="5">${escapeHtml(embedCode(c))}</textarea>
          <button type="button" class="btn btn-violet" data-dp-embed>Copy the code</button></div>
        <div data-dp-prev>${dpCardHTML(c)}</div></div>
      <p class="dp-msg" role="status"></p>
      <p class="tr-note">These are model outputs for education, and they are not investment advice. Please keep that note if you publish them.</p>
    </div></section>`;
}
function mountData(root) {
  const b = root.querySelector('[data-dp]'); if (!b) return;
  const msg = t => { b.querySelector('.dp-msg').textContent = t; };
  const copy = (s, el) => {
    const no = () => { if (el) { el.focus(); el.select(); } msg(el ? 'Your browser blocked copying. The code is selected, so press Ctrl or Command and C.' : 'Your browser blocked copying. The address is ' + s); };
    if (navigator.clipboard) navigator.clipboard.writeText(s).then(() => msg('Copied.'), no); else no();
  };
  b.addEventListener('change', e => { if (!e.target.matches('[data-dp-t]')) return; DP.t = e.target.value; const c = byT(DP.t); b.querySelector('#dp-code').value = embedCode(c); b.querySelector('[data-dp-prev]').innerHTML = dpCardHTML(c); msg(''); });
  b.addEventListener('click', e => {
    const c = e.target.closest('[data-dp-copy]');
    if (c) copy(c.dataset.dpCopy);
    else if (e.target.closest('[data-dp-embed]')) copy(b.querySelector('#dp-code').value, b.querySelector('#dp-code'));
    else if (e.target.closest('[data-dp-csv]')) {
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([dataCSV()], { type: 'text/csv;charset=utf-8' })); a.download = `freeflow-${FF_DATA.meta.price_date || 'data'}.csv`;
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); msg('Your download has started.');
    }
  });
}
