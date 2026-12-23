/* FreeFlow Finance — News (#/news): the day in the market, written by
   build.py (brief.py) from the site's own prices and values, plus what the
   companies themselves announced.

   The file it reads, company/_data/brief.js, is fetched when the page opens.
   Four kinds of information, kept apart so nobody mistakes one for another:
     the brief      sentences built from our own numbers
     stories        written by us from a source, always linked
     announcements  documents companies filed with the SEC, always linked
     your companies what changed in your watchlist since you last looked
   The last one stays in this browser. */

const NW = { kind: 'all', q: '', n: 30, loading: null, failed: false };
const NW_SEEN = 'freeflow.seen.v1';
const nwOpt = k => { const v = typeof FF_OPTIONS !== 'undefined' && FF_OPTIONS[k]; return typeof v === 'string' && /^(https:\/\/|mailto:)/.test(v) ? v : ''; };
const nwPct = (v, d = 1) => { const s = (Math.abs(v) * 100).toFixed(d); return `${+s === 0 ? '' : v >= 0 ? '+' : '−'}${s}%`; };
const nwDay = (iso, o) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-US', o || { weekday: 'long', month: 'long', day: 'numeric' }); };
const nwHost = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return 'source'; } };
const nwSafe = u => (/^https:\/\//.test(u || '') ? u : '');
const nwCls = v => (v >= 0 ? 'upside-pos' : 'upside-neg');

function nwLoad() {
  if (typeof FF_BRIEF !== 'undefined') return Promise.resolve();
  if (!NW.loading) NW.loading = new Promise((ok, no) => {
    const s = document.createElement('script'), me = document.querySelector('script[src$="news.js"]');
    s.src = (me ? me.getAttribute('src').replace(/news\.js$/, '') : '') + 'company/_data/brief.js';
    s.onload = ok; s.onerror = () => { NW.loading = null; no(); };
    document.head.appendChild(s);
  });
  return NW.loading;
}

/* what our value says about today's price, in a few words */
function nwGap(c) {
  const d = typeof dcfOf === 'function' ? dcfOf(c) : c;
  if (!(d.fv > 0)) return 'no positive value';
  const k = c.price / d.fv;
  return k >= 1.95 ? `costs ${k.toFixed(1)}× our value` : Math.abs(k - 1) < 0.005 ? 'at our value' : `${Math.abs((k - 1) * 100).toFixed(0)}% ${k > 1 ? 'above' : 'below'} our value`;
}
const nwLink = (c, name) => `<a href="#/company/${encodeURIComponent(c.t)}">${escapeHtml(name || shortName(c))}</a>`;

function nwMovesHTML(title, rows, max) {
  const items = rows.map(r => ({ r, c: byT(r.t) })).filter(x => x.c);
  return `<div class="card nw-moves"><h2>${title}</h2><ol>${items.map(({ r, c }) => `
    <li><div class="nw-mv"><span class="nw-n">${nwLink(c)}<small>${escapeHtml(nwGap(c))}</small></span>
      <span class="nw-bar" aria-hidden="true"><i class="${r.c >= 0 ? 'up' : 'dn'}" style="width:${Math.max(3, Math.abs(r.c) / max * 100).toFixed(1)}%"></i></span>
      <b class="${nwCls(r.c)}">${nwPct(r.c)}</b></div>
      ${r.why ? `<p>${escapeHtml(r.why.h)}. ${nwSafe(r.why.u) ? `<a href="${escapeHtml(r.why.u)}" target="_blank" rel="noopener nofollow">${escapeHtml(nwHost(r.why.u))}, ${nwDay(r.why.d, { month: 'short', day: 'numeric' })}</a>` : ''}</p>` : ''}</li>`).join('')}</ol></div>`;
}

function nwSectorsHTML(sec) {
  const max = Math.max(...sec.map(s => Math.abs(s.c)), 0.005);
  return `<div class="card nw-sec"><h2>By sector</h2><p>Average move, with bigger companies counting for more.</p>
    ${sec.map(s => `<a class="nw-sr" href="#/sector/${encodeURIComponent(s.k)}"><span>${escapeHtml(s.n)}</span>
      <span class="nw-axis" aria-hidden="true"><i class="${s.c >= 0 ? 'up' : 'dn'}" style="${s.c >= 0 ? 'left' : 'right'}:50%;width:${(Math.abs(s.c) / max * 50).toFixed(1)}%"></i></span>
      <b class="${nwCls(s.c)}">${nwPct(s.c)}</b></a>`).join('')}</div>`;
}

function nwListHTML(title, note, rows) {
  return rows.length ? `<div class="card nw-list"><h2>${title}</h2>${note ? `<p>${note}</p>` : ''}<ul>${rows.join('')}</ul></div>` : '';
}

/* ---- your companies since you last looked ------------------------------- */
function nwMine() {
  const t = [];
  try { if (window.FF_ACCT && FF_ACCT.watched) FF_ACCT.watched().forEach(x => t.push(x.c.t)); } catch (e) { /* no watchlist */ }
  try { if (typeof pfLoad === 'function') { pfLoad(); PF.positions.forEach(p => t.push(p.t)); } } catch (e) { /* no portfolio */ }
  return [...new Set(t)].map(byT).filter(Boolean);
}
/* The snapshot moves on only when the prices have, so reading the page twice
   in one evening does not wipe out "since you last looked". */
function nwSeen(list) {
  let s = null;
  try { s = JSON.parse(localStorage.getItem(NW_SEEN) || 'null'); } catch (e) { /* unreadable: start again */ }
  if (!s || typeof s !== 'object' || !s.now || !s.now.c) s = { now: { d: '', c: {} }, was: null };
  const day = FF_DATA.meta.price_date || '';
  if (s.now.d !== day) {
    if (s.now.d) s.was = s.now;
    s.now = { d: day, c: {} };
  }
  list.forEach(c => { const d = dcfOf(c); s.now.c[c.t] = [c.price, d.rating]; });
  try { localStorage.setItem(NW_SEEN, JSON.stringify(s)); } catch (e) { /* storage blocked: nothing to compare next time */ }
  return s.was;
}
function nwMineHTML() {
  const list = nwMine();
  if (!list.length) return `<div class="card nw-mine"><h2>Your companies</h2><p>Open a company and press Watch. This page will then show what changed in it since your last visit. The list stays in this browser.</p><a class="btn btn-ghost" href="#/screener">Find a company</a></div>`;
  const was = nwSeen(list);
  const rows = list.map(c => {
    const o = was && was.c[c.t], d = dcfOf(c), ch = o && o[0] > 0 ? c.price / o[0] - 1 : (c.mv && c.mv.d1 != null ? c.mv.d1 : null);
    return { c, d, ch, from: o && o[1] !== d.rating ? o[1] : null };
  }).sort((a, b) => (b.from ? 1 : 0) - (a.from ? 1 : 0) || Math.abs(b.ch || 0) - Math.abs(a.ch || 0));
  const n = rows.filter(r => r.from).length;
  return `<div class="card nw-mine"><h2>Your companies${was ? ` since ${nwDay(was.d, { weekday: 'short', month: 'short', day: 'numeric' })}` : ', last session'}</h2>
    <p>${was ? (n ? `${n} changed rating.` : 'No rating changed.') : 'Next time you visit, this shows everything that changed since today.'}</p>
    <ul>${rows.slice(0, 12).map(r => `<li><span class="nw-n">${nwLink(r.c)}<small>${r.from ? `${escapeHtml(r.from)} to ${escapeHtml(r.d.rating)}` : escapeHtml(nwGap(r.c))}</small></span><b class="${r.ch == null ? '' : nwCls(r.ch)}">${r.ch == null ? '' : nwPct(r.ch)}</b></li>`).join('')}</ul></div>`;
}

/* ---- the wire ------------------------------------------------------------ */
function nwItems() {
  const B = FF_BRIEF, q = NW.q.trim().toLowerCase();
  const all = [];
  if (NW.kind !== 'filing') (B.st || []).forEach(x => all.push({ ...x, k: 'story' }));
  if (NW.kind !== 'story') (B.fl || []).forEach(x => { if (NW.kind === 'filing' || q || x.b) all.push({ ...x, k: 'filing' }); });
  return all.map(x => ({ ...x, c: byT(x.t) })).filter(x => x.c && (!q || x.t.toLowerCase() === q || x.c.n.toLowerCase().includes(q) || fmtSector(x.c.sec).toLowerCase().includes(q)))
    .sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : (b.k === 'story') - (a.k === 'story') || b.c.mcap - a.c.mcap));
}
function nwWireHTML() {
  const L = nwItems(), cut = L.slice(0, NW.n);
  if (!L.length) return `<p class="nw-none">Nothing for “${escapeHtml(NW.q)}”. Try a company's name, or a sector such as energy.</p>`;
  let day = '', out = '';
  for (const x of cut) {
    if (x.d !== day) { out += `${day ? '</ul>' : ''}<h3>${nwDay(x.d)}</h3><ul>`; day = x.d; }
    const u = nwSafe(x.u);
    out += `<li><span class="nw-w">${nwLink(x.c)}</span><span>${escapeHtml(x.h)}${x.k === 'filing' ? ` <em>${escapeHtml(x.f)}</em>` : ''}
      ${u ? `<a class="nw-src" href="${escapeHtml(u)}" target="_blank" rel="noopener nofollow">${x.k === 'filing' ? 'Read the document' : escapeHtml(nwHost(u))}</a>` : ''}</span></li>`;
  }
  return out + '</ul>' + (cut.length < L.length ? `<button type="button" class="btn btn-ghost" data-nw-more>Show more</button>` : '');
}

function nwPageHTML() {
  const B = FF_BRIEF, max = Math.max(...[...B.up, ...B.dn].map(r => Math.abs(r.c)), 0.01);
  const li = (t, extra) => { const c = byT(t); return c ? `<li><span class="nw-n">${nwLink(c)}</span><b>${extra(c)}</b></li>` : ''; };
  const gap = c => escapeHtml(nwGap(c));
  const mail = nwOpt('newsletter'), hasFl = (B.fl || []).length > 0;
  const earlier = (B.days || []).filter(d => d.d !== B.d);
  return `
  <section class="co-hero nw-hero"><div class="wrap">
      ${crumbs({ href: '#/', label: 'Home' }, { label: 'News' })}
      <h1>${escapeHtml(B.head)}</h1>
      <p class="nw-date"><time datetime="${escapeHtml(B.d)}">${nwDay(B.d, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</time>, after the close</p>
      <div class="nw-lines">${B.lines.map(x => `<p>${escapeHtml(x)}</p>`).join('')}</div>
      <div class="nw-get">${mail ? `<a class="btn btn-violet" href="${escapeHtml(mail)}" target="_blank" rel="noopener">Get it by email</a>` : ''}
        <a class="btn btn-ghost" href="sector/news/feed.xml" target="_blank" rel="noopener">Follow by RSS</a></div>
  </div></section>
  <section class="nw-body"><div class="wrap">
    <div class="nw-two">${nwMovesHTML('Biggest falls', B.dn, max)}${nwMovesHTML('Biggest rises', B.up, max)}</div>
    <p class="nw-note">Companies worth more than $10 billion. A reason is shown only when there is a source for it.</p>
    <div class="nw-two nw-mid">${nwSectorsHTML(B.sec)}${nwMineHTML()}</div>
    <div class="nw-three">
      ${nwListHTML('New ratings', '', (B.rc || []).slice(0, 10).map(r => li(r.t, () => `${escapeHtml(r.from)} to ${escapeHtml(r.to)}`)))}
      ${nwListHTML('Now cost less than our value', 'They cost more the day before.', (B.x.below || []).slice(0, 8).map(t => li(t, gap)))}
      ${nwListHTML('Now cost more than our value', 'They cost less the day before.', (B.x.above || []).slice(0, 8).map(t => li(t, gap)))}
      ${nwListHTML('Highest close in a year', B.nhi > 8 ? `${B.nhi} companies; the largest are here.` : '', B.hi.slice(0, 8).map(t => li(t, gap)))}
      ${nwListHTML('Lowest close in a year', B.nlo > 8 ? `${B.nlo} companies; the largest are here.` : '', B.lo.slice(0, 8).map(t => li(t, gap)))}
      ${nwListHTML('Results due this week', '', (B.soon || []).slice(0, 8).map(e => li(e.t, () => nwDay(e.d, { weekday: 'short', month: 'short', day: 'numeric' }))))}
    </div>
    <div class="nw-wire"><div class="nw-wh"><h2>Company news</h2>
        <p>${hasFl ? 'Stories are our summaries, each with its source. Official documents are what companies filed with the US regulator, the SEC.' : 'Our summaries, each with its source.'}</p></div>
      <div class="nw-ctl">${hasFl ? `<div class="pc-ranges" role="group" aria-label="What to show">${[['all', 'Everything important'], ['story', 'Stories'], ['filing', 'Official documents']].map(([k, l]) => `<button type="button" class="pc-range${NW.kind === k ? ' on' : ''}" data-nw-kind="${k}" aria-pressed="${NW.kind === k}">${l}</button>`).join('')}</div>` : ''}
        <input class="scr-input" type="search" data-nw-q value="${escapeHtml(NW.q)}" placeholder="A company or sector" aria-label="Filter the news by company or sector"></div>
      <div data-nw-wire>${nwWireHTML()}</div></div>
    ${earlier.length ? `<div class="nw-days"><h2>Earlier days</h2><ul>${earlier.slice(0, 20).map(d => `<li><a href="sector/news/${escapeHtml(d.d)}/">${nwDay(d.d, { weekday: 'short', month: 'short', day: 'numeric' })}</a><span>${escapeHtml(d.head)}</span></li>`).join('')}</ul></div>` : ''}
  </div></section>`;
}

function viewNews() {
  if (typeof FF_BRIEF !== 'undefined') return nwPageHTML();
  return `<section class="co-hero"><div class="wrap">${crumbs({ href: '#/', label: 'Home' }, { label: 'News' })}
      <h1>News</h1><p data-nw-wait role="status">Loading today's brief…</p></div></section>`;
}
function mountNews(root) {
  const wait = root.querySelector('[data-nw-wait]');
  if (wait) {
    nwLoad().then(() => { if (/^#\/news/.test(location.hash)) renderRoute({ keepScroll: true }); },
      () => { wait.textContent = 'The first brief arrives with the next daily update, after the US market closes.'; });
    return;
  }
  const wire = root.querySelector('[data-nw-wire]');
  if (!wire) return;
  const box = wire.closest('.nw-wire');
  box.addEventListener('click', e => {
    const k = e.target.closest('[data-nw-kind]');
    if (k) {
      NW.kind = k.dataset.nwKind; NW.n = 30;
      box.querySelectorAll('[data-nw-kind]').forEach(b => { const on = b === k; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      wire.innerHTML = nwWireHTML();
    } else if (e.target.closest('[data-nw-more]')) { NW.n += 40; wire.innerHTML = nwWireHTML(); }
  });
  box.addEventListener('input', e => { if ('nwQ' in e.target.dataset) { NW.q = e.target.value; NW.n = 30; wire.innerHTML = nwWireHTML(); } });
}

/* The home page: the day in two sentences and six names. */
function homeNewsHTML() {
  const b = FF_DATA.brief;
  if (!b || !b.head) return '';
  const pick = (b.top || []).map(([t, m]) => ({ c: byT(t), m })).filter(x => x.c);
  return `
  <section class="home-band nw-home"><div class="wrap"><div class="nw-hg">
      <div><time datetime="${escapeHtml(b.d)}">${nwDay(b.d)}</time><h2><a href="#/news">${escapeHtml(b.head)}</a></h2>
        <p>${b.lines.slice(1, 3).map(escapeHtml).join(' ')}</p><a class="section-link" href="#/news">Read the daily brief</a></div>
      <ul>${pick.map(({ c, m }) => `<li><span class="nw-n">${nwLink(c)}<small>${escapeHtml(nwGap(c))}</small></span><b class="${nwCls(m)}">${nwPct(m)}</b></li>`).join('')}</ul>
  </div></div></section>`;
}
