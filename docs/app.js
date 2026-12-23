/* FreeFlow Finance — app shell: router + all delegated interactivity.
   Deliberately dependency-free and non-module so the site opens straight
   from disk (file://) with no build step and no CORS issues. */

const APP = document.getElementById('app');

// Browsers restore your previous scroll position on reload by default. In a
// single-page site that means reopening the homepage two screens down — which
// looks like it loaded the wrong page. We manage scrolling ourselves instead.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

function renderRoute(opts) {
  // Anything after "?" is options for the page (a shared "Your case" link
  // carries ?case=...), not part of which page to show.
  const hash = location.hash.replace(/^#\/?/, '').split('?')[0];
  const [route, arg] = hash.split('/');
  let html, navKey = 'home';

  // A company's full write-up and model arrive in a small file of their own
  // (detail.js). Wait for it, keeping the current page up for a moment so a
  // quick fetch shows no flash; a slow one gets a loading line.
  const need = routeNeeds(route, arg);
  if (need && !FFD.ready(need)) {
    const h = location.hash, seq = (renderRoute._seq = (renderRoute._seq || 0) + 1);
    clearTimeout(renderRoute._slow);
    renderRoute._slow = setTimeout(() => {
      if (renderRoute._seq === seq) { APP.innerHTML = viewLoading(route, arg); window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); }
    }, 180);
    FFD.load(need).then(() => {
      clearTimeout(renderRoute._slow);
      if (renderRoute._seq === seq && location.hash === h) renderRoute(opts);
    }, () => {
      clearTimeout(renderRoute._slow);
      if (renderRoute._seq === seq && location.hash === h) APP.innerHTML = viewLoadFailed();
    });
    return;
  }
  renderRoute._seq = (renderRoute._seq || 0) + 1;
  clearTimeout(renderRoute._slow);

  if (!route || route === '') { html = viewHome(); navKey = 'home'; }
  else if (route === 'sector' && arg) { html = viewSector(arg); navKey = 'sector'; }
  else if (route === 'company' && arg) { html = viewCompany(decodeURIComponent(arg)); navKey = 'company'; }
  else if (route === 'screener') { html = viewScreener(); navKey = 'screener'; }
  else if (route === 'portfolio') { html = viewPortfolio(); navKey = 'portfolio'; }
  else if (route === 'map' && typeof viewMap === 'function') { html = viewMap(); navKey = 'map'; }
  else if (route === 'play' && typeof viewPlay === 'function') { html = viewPlay(); navKey = 'play'; }
  else if (route === 'compare' && typeof viewCompare === 'function') { html = viewCompare(); navKey = 'compare'; }
  else if (route === 'learn' && typeof viewLearn === 'function') { html = viewLearn(); navKey = 'learn'; }
  else if (route === 'about') { html = viewAbout(); navKey = 'about'; }
  else if (route === 'methodology') { html = viewMethodology(); navKey = 'methodology'; }
  else if (route === 'track-record') { html = viewTrackRecord(); navKey = 'track-record'; }
  else if (route === 'privacy' && typeof viewPrivacy === 'function') { html = viewPrivacy(); navKey = 'privacy'; }
  else if (route === 'earnings' && typeof viewEarnings === 'function') { html = viewEarnings(); navKey = 'earnings'; }
  else if (route === 'expectations' && typeof viewExpectations === 'function') { html = viewExpectations(); navKey = 'expectations'; }
  else if (route === 'terminal' && typeof viewTerminal === 'function') { html = viewTerminal(); navKey = 'terminal'; }
  else if (route === 'stress' && typeof viewStress === 'function') { html = viewStress(); navKey = 'stress'; }
  else if (route === 'factors' && typeof viewFactors === 'function') { html = viewFactors(); navKey = 'factors'; }
  else if (route === 'returns' && typeof viewReturns === 'function') { html = viewReturns(); navKey = 'returns'; }
  else if (route === 'data' && typeof viewData === 'function') { html = viewData(); navKey = 'data'; }
  else if (route === 'news' && typeof viewNews === 'function') { html = viewNews(); navKey = 'news'; }
  else if (route === 'class' && typeof viewClass === 'function') { html = viewClass(arg); navKey = 'class'; }
  else if (route === 'sp500' && typeof viewSp500 === 'function') { html = viewSp500(); navKey = 'sp500'; }
  else if (route === 'build' && typeof viewBuild === 'function') { html = viewBuild(); navKey = 'build'; }
  else if (route === 'start' && typeof viewStart === 'function') { html = viewStart(); navKey = 'start'; }
  else if (route === 'tearsheet' && arg && typeof viewTearsheet === 'function') { html = viewTearsheet(decodeURIComponent(arg)); navKey = 'tearsheet'; }
  else { html = view404(); }

  APP.innerHTML = html;
  APP.classList.remove('route-enter');
  if (opts && opts.swap) {
    // a model switch redraws the same page: no entrance, the values slide instead
    APP.classList.add('swapping'); clearTimeout(APP._sw); APP._sw = setTimeout(() => APP.classList.remove('swapping'), 900);
  } else { void APP.offsetWidth; APP.classList.add('route-enter'); }
  // 'instant' overrides the CSS smooth-scroll, which would otherwise animate
  // on every navigation and look sluggish.
  if (!(opts && opts.keepScroll)) window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  updateNavActive(navKey, arg);
  updateSidebarActive(navKey, arg ? decodeURIComponent(arg) : null);
  markDecorativeSvgs();
  markScrollRegions();
  mountPriceCharts(APP);
  mountCasePanels(APP);
  if (typeof FF_LBO !== 'undefined') FF_LBO.mount(APP);
  mountPortfolio(APP);
  mountHomeHero(APP);
  mountTabInk(APP);
  mountMxCase(APP);
  mountProjCharts(APP);
  mountMarkets(APP);
  mountHomeIdeas(APP);
  mountHeroFind(APP);
  if (typeof mountMap === 'function') mountMap(APP);
  if (typeof mountExpectations === 'function') mountExpectations(APP);
  if (typeof mountPlay === 'function') mountPlay(APP);
  if (typeof mountCompare === 'function') mountCompare(APP);
  if (typeof mountTerminal === 'function') mountTerminal(APP);
  if (typeof mountLab === 'function') { mountLab(APP); labPageTitle(route, arg ? decodeURIComponent(arg) : null); }
  if (typeof mountFactors === 'function') mountFactors(APP);
  if (typeof mountSp500 === 'function') mountSp500(APP);
  if (typeof mountBuild === 'function') mountBuild(APP);
  if (typeof mountField === 'function') mountField(APP);
  if (typeof mountNews === 'function') mountNews(APP);
  if (typeof mountClass === 'function') mountClass(APP);
  if (typeof mountStart === 'function') mountStart(APP);
  if (typeof mountReturns === 'function') mountReturns(APP);
  if (typeof mountData === 'function') mountData(APP);
  if (typeof mountLearn === 'function') mountLearn(APP);
  if (typeof glossAnnotate === 'function') glossAnnotate(APP);   // last: after every panel has drawn its text
  updateCanonical(navKey, arg);
  closeSectorMenu(); closeSearch(); closeMobileNav(); closeSidebar();
}

/* A table wider than the screen scrolls sideways; keyboard users need to be
   able to focus it to scroll it, and screen readers to know what it is. */
function markScrollRegions() {
  requestAnimationFrame(() => APP.querySelectorAll('.table-wrap').forEach(w => {
    if (w.scrollWidth > w.clientWidth + 1 && !w.hasAttribute('tabindex')) {
      w.tabIndex = 0;
      w.setAttribute('role', 'region');
      const cap = w.closest('.card, section')?.querySelector('h2, h3, h4');
      w.setAttribute('aria-label', (cap ? cap.textContent.trim() + ': ' : '') + 'table, scrolls sideways');
    }
  }));
}

/* Which company detail a page needs before it can draw (see detail.js). The
   lists, map, screener and charts work from data.js alone. */
function routeNeeds(route, arg) {
  if ((route === 'company' || route === 'tearsheet') && arg) return [decodeURIComponent(arg)];
  if (route === 'terminal' || route === 'play' || route === 'compare') return 'all';
  if (route === 'class' && arg === 'quiz' && typeof klQuiz === 'function') return klQuiz().t;
  // The portfolio simulation reads each holding's price history.
  if (route === 'portfolio' && typeof pfLoad === 'function') { pfLoad(); return PF.positions.map(p => p.t); }
  return null;
}
function viewLoading(route, arg) {
  const c = route === 'company' && arg ? byT(decodeURIComponent(arg)) : null;
  return `<div class="route-loading" role="status" aria-live="polite"><span class="rl-dot"></span>Loading ${c ? c.n : 'the full library'}…</div>`;
}
function viewLoadFailed() {
  return `<div class="empty-state route-failed" role="alert"><p><b>This page couldn't load.</b> Check your connection, then try again.</p>
    <button class="btn" type="button" onclick="renderRoute()">Try again</button></div>`;
}

/* Fetch a company's detail as soon as a pointer or finger rests on a link to
   it, so the page is usually ready before the click lands. */
['pointerover', 'touchstart', 'focusin'].forEach(ev => document.addEventListener(ev, e => {
  const a = e.target.closest && e.target.closest('a[href*="#/company/"], [data-route="company"][data-ticker]');
  if (!a) return;
  const t = a.dataset.ticker || decodeURIComponent((a.getAttribute('href') || '').split('#/company/')[1] || '').split('?')[0];
  if (t) FFD.load([t]).catch(() => {});
}, { passive: true }));

/* Nearly every SVG here is a decorative icon sitting next to its own text
   label, so a screen reader announcing it adds noise rather than meaning.
   Anything genuinely informative carries its own aria-label and is skipped. */
function markDecorativeSvgs(root) {
  (root || document).querySelectorAll('svg').forEach(svg => {
    if (svg.getAttribute('aria-label') || svg.querySelector('title')) return;
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');   // IE/Edge legacy: keeps SVGs out of tab order
  });
}

function go(hash) { location.hash = hash; }

function currentSectorKey() {
  // strip a leading "#" or "#/" the same way renderRoute does, so this always
  // agrees with which sector view is actually on screen
  return location.hash.replace(/^#\/?/, '').split('?')[0].split('/')[1];
}

/* ---------------------------------- sidebar ------------------------------
   Built once at boot from FF_DATA, then only the active-state classes change
   on navigation — rebuilding 100 rows on every route change would be wasteful
   and would lose the user's expanded/collapsed groups. */
function buildSidebar() {
  const el = document.getElementById('sidebar');
  if (!el) return;

  const groups = FF_DATA.sectors.map(s => {
    const cos = FF_DATA.companies
      .filter(c => c.sec === s.k)
      .sort((a, b) => b.mcap - a.mcap)
      .map(c => `
        <div class="sb-co" data-route="company" data-ticker="${c.t}" data-co="${c.t}"
             title="${escapeHtml(c.n)} — ${c.rating}">
          <span class="dot" style="background:${ratingColor(c.rating)}"></span>
          <span class="tk">${c.t}</span>
          <span class="nm">${escapeHtml(shortName(c))}</span>
        </div>`).join('');
    return `
      <div class="sb-group" data-group="${s.k}">
        <button class="sb-group-head" data-toggle-group="${s.k}" aria-expanded="false">
          <span class="sb-ico">${SECTOR_ICONS[s.k] || ''}</span>
          <span class="sb-name">${s.n}</span>
          <span class="sb-n">${s.count}</span>
          <svg class="sb-caret" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M9 6l6 6-6 6"/></svg>
        </button>
        <div class="sb-list"><div class="sb-inner">
          <div class="sb-co sb-all" data-route="sector" data-key="${s.k}" data-co="sector:${s.k}">
            <span class="nm">Sector overview</span>
          </div>
          ${cos}
        </div></div>
      </div>`;
  }).join('');

  // Page links live in the top bar; the drawer repeats them only on phones,
  // where the top bar has no room. The rest of the sidebar is the coverage.
  el.innerHTML = `
    <div class="sb-pad">
      <div class="sb-modelbox">
        <div class="sb-mk">Valuation model</div>
        ${modelSliderHTML('sb')}
        <p class="sb-mnote">Every fair value, rating and screen on the site follows this.</p>
      </div>
      <nav class="sb-pages" aria-label="Pages">
      <div class="sb-link" data-route="home" data-navlink="home">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/></svg>
        Home
      </div>
      <div class="sb-link" data-route="sp500" data-navlink="sp500">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 19V9M9 19V5M14 19v-7M19 19V7M3 21h18"/></svg>
        S&amp;P 500
      </div>
      <div class="sb-link" data-route="screener" data-navlink="screener">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 5h18l-7 8v6l-4 2v-8z"/></svg>
        Screener
      </div>
      <div class="sb-link" data-route="map" data-navlink="map">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16M12 11h9M3 14h9"/></svg>
        Market map
      </div>
      <div class="sb-link" data-route="play" data-navlink="play">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5"/><path d="M14.5 17.5l2.2 2.2 4-4.4"/></svg>
        The Daily Ten
      </div>
      <div class="sb-link" data-route="compare" data-navlink="compare">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 4v16M7 4L4 7M7 4l3 3M17 20V4M17 20l-3-3M17 20l3-3"/></svg>
        Compare
      </div>
      <div class="sb-link" data-route="portfolio" data-navlink="portfolio">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5.5A1.5 1.5 0 019.5 4h5A1.5 1.5 0 0116 5.5V7M3 12h18"/></svg>
        Portfolio
      </div>
      <div class="sb-link" data-route="build" data-navlink="build">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 20l1-4L16 5l3 3L8 19zM13.5 7.5l3 3"/></svg>
        DCF Builder
      </div>
      <div class="sb-link" data-route="track-record" data-navlink="track-record">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 12h4l3 9 4-18 3 9h4"/></svg>
        Track record
      </div>
      <div class="sb-link" data-route="methodology" data-navlink="methodology">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 5h16M4 12h16M4 19h10"/></svg>
        Methodology
      </div>
      <div class="sb-link" data-route="learn" data-navlink="learn">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 5.5A2.5 2.5 0 016.5 3H20v15H6.5A2.5 2.5 0 004 20.5z"/><path d="M4 20.5A2.5 2.5 0 016.5 18H20v3H6.5A2.5 2.5 0 014 20.5z"/></svg>
        Glossary
      </div>
      <div class="sb-link" data-route="about" data-navlink="about">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="3.2"/><path d="M5 20c1.2-4 4-6 7-6s5.8 2 7 6"/></svg>
        About
      </div>
      </nav>
      ${typeof FF_ACCT !== 'undefined' ? FF_ACCT.sidebarHTML() : ''}
      <div class="sb-head">Sectors</div>
      ${groups}
    </div>`;
}

/* Highlight where you are, and open the group containing it. */
function updateSidebarActive(route, arg) {
  document.querySelectorAll('.sb-link').forEach(l =>
    l.classList.toggle('active', l.dataset.navlink === route));
  document.querySelectorAll('.sb-co').forEach(c =>
    c.classList.toggle('active', !!arg && (c.dataset.co === arg || (route === 'sector' && c.dataset.co === 'sector:' + arg))));

  let openKey = null;
  if (route === 'company' && arg) {
    const co = FF_DATA.companies.find(c => c.t === arg);
    openKey = co && co.sec;
  } else if (route === 'sector') {
    openKey = arg;
  }
  if (openKey) {
    const g = document.querySelector(`.sb-group[data-group="${openKey}"]`);
    document.querySelectorAll('.sb-group.open').forEach(o => {
      if (o !== g) { o.classList.remove('open'); o.querySelector('.sb-group-head')?.setAttribute('aria-expanded', 'false'); }
    });
    if (g && !g.classList.contains('open')) {
      g.classList.add('open');
      g.querySelector('.sb-group-head')?.setAttribute('aria-expanded', 'true');
    }
    // bring the active row into view without yanking the whole page
    // after the group has finished opening, so the row's position is final
    setTimeout(() => {
      const active = document.querySelector('.sb-co.active');
      const sb = document.getElementById('sidebar');
      if (!active || !sb) return;
      const r = active.getBoundingClientRect(), box = sb.getBoundingClientRect();
      if (r.top < box.top + 40 || r.bottom > box.bottom - 40)
        sb.scrollBy({ top: r.top - box.top - sb.clientHeight / 2, behavior: 'smooth' });
    }, 360);
  }
}

function openSidebar() {
  document.getElementById('sidebar')?.classList.add('open');
  document.getElementById('sb-backdrop')?.classList.add('show');
}
function closeSidebar() {
  document.getElementById('sidebar')?.classList.remove('open');
  document.getElementById('sb-backdrop')?.classList.remove('show');
}
function toggleSidebar() {
  const open = document.getElementById('sidebar')?.classList.contains('open');
  open ? closeSidebar() : openSidebar();
}

/* ---------------------------------- nav population ---------------------- */
function buildSectorMenu() {
  const menu = document.getElementById('sector-menu');
  menu.innerHTML = FF_DATA.sectors.map(s =>
    `<a href="#/sector/${s.k}"><span class="sm-name">${s.n}</span><span class="sm-meta">${s.count} companies · $${s.mcap}T</span></a>`
  ).join('');
}
function updateNavActive(navKey) {
  document.querySelectorAll('.main-nav a[data-nav]').forEach(a => {
    a.classList.toggle('active', a.dataset.nav === navKey);
  });
  // the "More" button lights up when the page on screen lives inside its menu
  const more = document.getElementById('more-menu-btn');
  if (more) more.classList.toggle('active', !!document.querySelector(`#more-menu a[data-nav="${navKey}"]`));
}

/* ---------------------------------- sector dropdown ---------------------- */
function toggleSectorMenu(e) {
  e.stopPropagation();
  const m = document.getElementById('sector-menu'), open = m.classList.contains('open');
  closeSectorMenu();
  m.classList.toggle('open', !open);
}
function closeSectorMenu() { document.querySelectorAll('.sector-menu.open').forEach(m => m.classList.remove('open')); }   // both dropdowns
function toggleMoreMenu(e) {
  e.stopPropagation();
  const m = document.getElementById('more-menu'), open = m.classList.contains('open');
  closeSectorMenu();
  m.classList.toggle('open', !open);
}

/* ---------------------------------- mobile nav ---------------------------- */
function toggleMobileNav(e) {
  e.stopPropagation();
  document.querySelector('.main-nav').classList.toggle('mobile-open');
}
function closeMobileNav() { document.querySelector('.main-nav')?.classList.remove('mobile-open'); }

/* ---------------------------------- search --------------------------------- */
const searchInput = document.getElementById('search-input');
const searchResults = document.getElementById('search-results');

/* sectors and pages people look for by name */
const SEARCH_SECTORS = { semis: 'semiconductors chips ai hardware', software: 'software internet tech technology', health: 'healthcare pharma pharmaceuticals drugs biotech', financials: 'financials banks insurers insurance', consumer: 'consumer retail luxury food restaurants', realestate: 'real estate reits property landlords', utilities: 'utilities utility power electricity water', energy: 'energy oil gas materials mining chemicals', industrials: 'industrials defence defense aerospace', autos: 'autos cars carmakers mobility', global: 'global emerging markets', telecom: 'telecom media', frontier: 'frontier high-momentum momentum' };
const SEARCH_PAGES = [['news', 'News: the daily brief', 'news daily brief today headlines market'], ['class', 'For teachers', 'class teacher teachers school lesson lessons students quiz'], ['sp500', 'What is the S&P 500 worth?', 's&p 500 sp500 sp 500 index market'], ['build', 'DCF Builder', 'dcf builder build model calculator valuation'], ['screener', 'Stock screener', 'screener screen filter'], ['stress', 'Stress lab', 'stress lab scenario rates'], ['map', 'Market map', 'market map heatmap'], ['methodology', 'How the models work', 'methodology method how'], ['earnings', 'Earnings calendar', 'earnings calendar'], ['learn', 'Learn', 'learn guide glossary'], ['portfolio', 'Portfolio', 'portfolio watchlist'], ['terminal', 'Terminal', 'terminal']];
function searchPlaces(q) {
  if (q.length < 3) return [];
  const hit = words => words.startsWith(q) || words.includes(' ' + q);
  return [...FF_DATA.sectors.filter(s => hit(`${s.n.toLowerCase()} ${SEARCH_SECTORS[s.k] || ''}`)).map(s => [`sector/${s.k}`, s.n, `${s.count} companies`]),
    ...SEARCH_PAGES.filter(p => hit(p[2])).map(p => [p[0], p[1], 'Page'])].slice(0, 3);
}
function runSearch(q) {
  q = q.trim().toLowerCase();
  if (!q) { closeSearch(); return; }
  const hits = searchCompanies(q, 8), places = searchPlaces(q);
  if (places.length) {
    searchResults.innerHTML = places.map(p => `<a class="sr-item" href="#/${p[0]}"><span class="sr-tick">→</span><span class="sr-name">${escapeHtml(p[1])}</span><span class="sr-kind">${p[2]}</span></a>`).join('') + hits.map(srCompany).join('');
  } else if (!hits.length) {
    searchResults.innerHTML = `<div class="sr-item" style="color:var(--text-dim);cursor:default;">No matches for "${escapeHtml(q)}"</div>`;
  } else {
    searchResults.innerHTML = hits.map(srCompany).join('');
  }
  searchResults.classList.add('open');
}
function srCompany(c) {
  return `
      <div class="sr-item" data-route="company" data-ticker="${c.t}">
        <span class="sr-tick">${c.t}</span><span class="sr-name">${c.n}</span>
        <span class="sr-rating rating-pill ${ratingClass(c.rating)}">${c.rating}</span>
      </div>`;
}
function closeSearch() { searchResults?.classList.remove('open'); }

searchInput?.addEventListener('input', e => runSearch(e.target.value));
searchInput?.addEventListener('focus', e => { if (e.target.value) runSearch(e.target.value); });

/* ---------------------------------- global delegated clicks ---------------- */
document.addEventListener('click', (e) => {
  // Switch the valuation model: every fair value, upside and rating on the
  // site changes, so redraw in place (same page, same tab, same scroll).
  const modelBtn = e.target.closest('button[data-model]');
  if (modelBtn) {
    if (modelBtn.dataset.model === MODEL.cur) return;
    const want = modelBtn.dataset.model;
    const go = () => {
      const y = window.scrollY;
      const snap = twCapture(APP);
      const open = [...document.querySelectorAll('.sb-group.open')].map(g => g.dataset.group);
      applyModel(want);
      buildSidebar();
      open.forEach(k => { const g = document.querySelector(`.sb-group[data-group="${k}"]`); if (g) { g.classList.add('open'); const b = g.querySelector('[data-toggle-group]'); if (b) b.setAttribute('aria-expanded', 'true'); } });
      renderRoute({ keepScroll: true, swap: true });
      window.scrollTo({ top: y, left: 0, behavior: 'instant' });
      twPlay(APP, snap);
      modelToast();
    };
    if (!FF_REDUCED()) {
      // every slider on the page moves together, then the numbers follow
      document.querySelectorAll('[data-mtog]').forEach(t => t.classList.add('flip'));
      setTimeout(go, 230);
    } else go();
    return;
  }
  // A rating on the homepage opens the screener filtered to it.
  const rateEl = e.target.closest('[data-screen-rating]');
  if (rateEl) {
    SCREEN.sectors.clear(); SCREEN.ratings.clear();
    SCREEN.ratings.add(rateEl.dataset.screenRating);
    go('#/screener');
    return;
  }
  const navEl = e.target.closest('[data-route]');
  if (navEl) {
    const r = navEl.dataset.route;
    // Parameterised routes need their argument; everything else is just the
    // route name. Written generically on purpose: an earlier hardcoded
    // if-chain silently did nothing for routes nobody remembered to add.
    if (r === 'home') go('#/');
    else if (r === 'sector') go('#/sector/' + navEl.dataset.key);
    else if (r === 'company') go('#/company/' + encodeURIComponent(navEl.dataset.ticker));
    else if (r) go('#/' + r);
    return;
  }
  const tabEl = e.target.closest('[data-tab]');
  if (tabEl) {
    const ticker = tabEl.dataset.ticker, tab = tabEl.dataset.tab;
    STATE.activeTab[ticker] = tab;
    document.querySelectorAll('.co-tab').forEach(t => {
      const on = t.dataset.tab === tab;
      t.classList.toggle('active', on);
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    document.querySelectorAll('.co-panel').forEach(p => p.classList.toggle('active', p.dataset.panel === tab));
    moveTabInk(tabEl.closest('.co-tabs'));
    return;
  }
  const sortEl = e.target.closest('[data-sort-col]');
  if (sortEl) {
    const key = currentSectorKey();
    const col = sortEl.dataset.sortCol;
    const cur = STATE.sectorSort[key];
    cur.dir = (cur.col === col) ? -cur.dir : -1;
    cur.col = col;
    document.getElementById('sector-table-wrap').innerHTML = sectorTableHTML(key);
    return;
  }
  const filterEl = e.target.closest('[data-filter]');
  if (filterEl) {
    const key = currentSectorKey();
    STATE.sectorFilter[key] = filterEl.dataset.filter;
    document.querySelectorAll('.filter-pill').forEach(p => p.classList.toggle('active', p.dataset.filter === filterEl.dataset.filter));
    document.getElementById('sector-table-wrap').innerHTML = sectorTableHTML(key);
    return;
  }
  const moreEl = e.target.closest('[data-trk-more]');
  if (moreEl) {
    const t = document.getElementById('trk-table');
    if (t) t.classList.add('trk-open');
    moreEl.remove();
    return;
  }
  const faqEl = e.target.closest('[data-faq]');
  if (faqEl) { faqEl.classList.toggle('open'); return; }

  // ---- screener -------------------------------------------------------
  const scrSec = e.target.closest('[data-screen-sector]');
  if (scrSec) {
    const k = scrSec.dataset.screenSector;
    SCREEN.sectors.has(k) ? SCREEN.sectors.delete(k) : SCREEN.sectors.add(k);
    scrSec.classList.toggle('active');
    refreshScreener();
    return;
  }
  const scrRat = e.target.closest('[data-screen-rating]');
  if (scrRat) {
    const r = scrRat.dataset.screenRating;
    SCREEN.ratings.has(r) ? SCREEN.ratings.delete(r) : SCREEN.ratings.add(r);
    scrRat.classList.toggle('active');
    refreshScreener();
    return;
  }
  const scrTog = e.target.closest('[data-screen-toggle]');
  if (scrTog) {
    SCREEN[scrTog.dataset.screenToggle] = !SCREEN[scrTog.dataset.screenToggle];
    scrTog.classList.toggle('active');
    refreshScreener();
    return;
  }
  if (e.target.closest('[data-screen-more]')) {
    SCREEN.limit += 100;
    refreshScreener(true);
    return;
  }
  const scrSort = e.target.closest('[data-screen-sort]');
  if (scrSort) {
    const col = scrSort.dataset.screenSort;
    SCREEN.sort.dir = (SCREEN.sort.col === col) ? -SCREEN.sort.dir : -1;
    SCREEN.sort.col = col;
    refreshScreener();
    return;
  }
  if (e.target.closest('[data-screen-reset]')) {
    SCREEN.sectors.clear(); SCREEN.ratings.clear();
    SCREEN.upsideMin = SCREEN.mcapMin = SCREEN.evsMax = SCREEN.fcfyMin = null;
    SCREEN.netCashOnly = SCREEN.hideLow = SCREEN.belowLbo = SCREEN.spOnly = false;
    renderRoute();
    return;
  }

  // expand/collapse a sector group in the sidebar
  const grpEl = e.target.closest('[data-toggle-group]');
  if (grpEl) {
    const g = grpEl.closest('.sb-group');
    const nowOpen = !g.classList.contains('open');
    if (nowOpen) document.querySelectorAll('.sb-group.open').forEach(o => {
      if (o !== g) { o.classList.remove('open'); o.querySelector('.sb-group-head')?.setAttribute('aria-expanded', 'false'); }
    });
    g.classList.toggle('open', nowOpen);
    grpEl.setAttribute('aria-expanded', String(nowOpen));
    return;
  }

  if (e.target.closest('#sector-menu-btn')) { toggleSectorMenu(e); return; }
  if (e.target.closest('#more-menu-btn')) { toggleMoreMenu(e); return; }
  if (e.target.closest('#mobile-toggle-btn')) { toggleSidebar(); return; }
  if (e.target.closest('#sb-backdrop')) { closeSidebar(); return; }
  if (e.target.closest('.search-box')) { return; }
  if (e.target.closest('#sidebar')) { closeSectorMenu(); closeSearch(); return; }

  closeSectorMenu(); closeSearch(); closeMobileNav();
});

// Escape closes the mobile drawer
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeSidebar(); closeSearch(); closeSectorMenu(); }
  // tiles that act as links open on Enter, like a real link
  if (e.key === 'Enter' && e.target.matches && e.target.matches('[role="link"][data-route]')) e.target.click();
});

/* ---------------------------------- back-to-top ----------------------------- */
const backTop = document.getElementById('back-top');
window.addEventListener('scroll', () => {
  const on = window.scrollY > 900;
  backTop?.classList.toggle('show', on);
  if (backTop) backTop.tabIndex = on ? 0 : -1;   // reachable by keyboard only while visible
});
backTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

/* ---------------------------------- boot -------------------------------------- */
// Any visible count comes from the data, never a hardcoded number.
(function labelCounts() {
  const n = FF_DATA.companies.length;
  const search = document.getElementById('search-input');
  // On a phone the full prompt gets cut off mid-word; keep it short there.
  const setPh = () => { if (search) search.placeholder = 'Search…'; };
  setPh();
  matchMedia('(max-width: 480px)').addEventListener?.('change', setPh);
  const foot = document.getElementById('footer-count');
  if (foot) foot.textContent =
    `An independent, educational equity research library covering ${n} global ` +
    `companies — two consistent models, DCF and peer multiples, built and maintained by a high school student.`;
})();

applyModel(savedModel());
{ const h = document.getElementById('hdr-model'); if (h) h.innerHTML = modelSliderHTML('hdr'); }
buildSectorMenu();
buildSidebar();
markDecorativeSvgs();   // header, sidebar and footer icons on first paint
window.addEventListener('hashchange', renderRoute);
renderRoute();

/* Point search engines at the static version of whatever is on screen.
   Without this the app route and the indexable page look like duplicate
   content, and Google picks one arbitrarily. */
function updateCanonical(navKey, arg) {
  let link = document.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'canonical';
    document.head.appendChild(link);
  }
  const base = location.origin + location.pathname.replace(/index\.html$/, '');
  if (navKey === 'company' && arg) {
    link.href = base + 'company/' + decodeURIComponent(arg) + '/';
  } else if (navKey === 'sector' && arg) {
    link.href = base + 'sector/' + arg + '/';
  } else if (navKey === 'sp500') {
    link.href = base + 'sector/sp-500/';
  } else if (navKey === 'news') {
    link.href = base + 'sector/news/';
  } else {
    link.href = base;
  }
}

/* ---------------------------------- screener helpers -------------------- */
function refreshScreener(keepLimit) {
  if (!keepLimit) SCREEN.limit = 100;   // a new filter or sort starts from the top
  const wrap = document.getElementById('screen-results');
  if (wrap) wrap.innerHTML = screenerTableHTML();
  const count = document.getElementById('screen-count');
  if (count) {
    const n = screenerResults().length;
    count.textContent = `${n} of ${FF_DATA.companies.length} companies match`;
  }
}

// Numeric filter inputs: debounced so typing "150" doesn't re-render at "1".
let screenTimer = null;
document.addEventListener('input', e => {
  const el = e.target.closest('[data-screen-num]');
  if (!el) return;
  const key = el.dataset.screenNum;
  const raw = el.value.trim();
  SCREEN[key] = raw === '' ? null : (isNaN(parseFloat(raw)) ? null : parseFloat(raw));
  clearTimeout(screenTimer);
  screenTimer = setTimeout(refreshScreener, 220);
});

/* Portfolio behaviour lives with the view, in views.js (mountPortfolio). */



/* Download a company's model as an Excel workbook. The builder and the
   spreadsheet library are only fetched on the first click. */
document.addEventListener('click', async e => {
  const btn = e.target.closest('[data-xlsx]');
  if (!btn || typeof FF_XLSX === 'undefined') return;
  const c = byT(btn.dataset.xlsx);
  if (!c || btn.disabled) return;
  const label = btn.querySelector('span');
  const was = label.textContent;
  const say = (txt, ms) => { label.textContent = txt; clearTimeout(btn._t); if (ms) btn._t = setTimeout(() => { label.textContent = was; }, ms); };
  btn.disabled = true; btn.setAttribute('aria-busy', 'true');
  say('Building…');
  try {
    await FFD.load([c.t, ...(c.peers || [])]);
    const peers = (c.peers || []).map(byT).filter(Boolean);
    const s = sectorMeta(c.sec);
    await FF_XLSX.download(c, peers, { sectorName: s ? s.n : c.sec, source: 'FreeFlow Finance data file', date: new Date() });
    say('Downloaded', 2500);
  } catch (err) {
    say('Could not build it — try again', 4000);
    console.error(err);
  } finally {
    btn.disabled = false; btn.removeAttribute('aria-busy');
  }
});

/* Share a company. The link is the company's own page (/company/NVDA/), not
   the #/ address: apps can't see anything after a #, so only the real page
   gives the link its preview card. People who tap it land on that page, which
   links straight into the full model. */
document.addEventListener('click', async e => {
  const btn = e.target.closest('[data-share]');
  if (!btn) return;
  const c = byT(btn.dataset.share);
  if (!c) return;
  const url = `${CASE_SITE}company/${encodeURIComponent(c.t)}/`;
  const label = btn.querySelector('span');
  const say = (txt) => {
    label.textContent = txt;
    clearTimeout(btn._t);
    btn._t = setTimeout(() => { label.textContent = 'Share'; }, 2200);
  };
  // Phones: the system share sheet (Messages, WhatsApp, Instagram DMs...).
  if (navigator.share && matchMedia('(pointer: coarse)').matches) {
    try {
      await navigator.share({ title: `${c.n} (${c.t}) | FreeFlow Finance`, url });
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;   // they closed the sheet
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    say('Link copied');
  } catch (err) {
    window.prompt('Copy this link:', url);
  }
});


/* The gold marker under the company tabs slides to the chosen tab. */
function moveTabInk(tabs) {
  if (!tabs) return;
  let ink = tabs.querySelector('.co-ink');
  if (!ink) { ink = document.createElement('span'); ink.className = 'co-ink'; tabs.appendChild(ink); }
  const on = tabs.querySelector('.co-tab.active');
  if (!on) { ink.style.width = '0'; return; }
  ink.style.width = on.offsetWidth + 'px';
  ink.style.transform = `translateX(${on.offsetLeft}px)`;
}
function mountTabInk(root) {
  (root || document).querySelectorAll('.co-tabs').forEach(tabs => {
    const ink = document.createElement('span');
    ink.className = 'co-ink';
    ink.style.transition = 'none';             // land in place on first paint
    tabs.appendChild(ink);
    moveTabInk(tabs);
    requestAnimationFrame(() => { ink.style.transition = ''; });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => moveTabInk(tabs));
  });
}
window.addEventListener('resize', () => document.querySelectorAll('.co-tabs').forEach(moveTabInk));

/* Company tabs follow the standard tab pattern: arrow keys move between
   them, Home and End jump to the ends. */
document.addEventListener('keydown', e => {
  const t = e.target.closest && e.target.closest('.co-tab');
  if (!t || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
  const all = [...t.parentElement.querySelectorAll('.co-tab')];
  let i = all.indexOf(t);
  i = e.key === 'Home' ? 0 : e.key === 'End' ? all.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + all.length) % all.length;
  e.preventDefault();
  all[i].focus();
  all[i].click();
});
