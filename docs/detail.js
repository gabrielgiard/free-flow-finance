/* FreeFlow Finance — loads each company's full write-up and model on demand.

   data.js holds what every list, table and chart needs for all companies at
   once, and is small enough to open quickly on a phone. The long text and the
   full model tables live in company/_data/: one small file per company,
   fetched when its page opens, and all.js for the pages that need every
   company in full. Each file calls FFD_IN(), which merges the detail into the
   matching company object, so the views read c.model, c.desc... as before,
   and puts the company's price history into FF_HISTORY for the charts.

   In the single-file version everything is inlined after this script, so
   every company is already complete and nothing is ever fetched. */
const FFD = (() => {
  const ix = new Map(), have = new Set(), pending = new Map();
  let allDone = false;
  // A data.js from before the split already carries every company in full
  // (the first minutes after an update is uploaded, before the site rebuilds):
  // then there is nothing to fetch.
  const split = !!(typeof FF_DATA !== 'undefined' && FF_DATA.meta && FF_DATA.meta.split);
  const index = () => { if (!ix.size) FF_DATA.companies.forEach(c => ix.set(c.t, c)); return ix; };
  // Where this script was loaded from, so the data folder resolves the same
  // way from any page and from file:// as well as the live site.
  const base = (() => {
    const s = document.currentScript && document.currentScript.getAttribute('src');
    return s ? s.replace(/detail\.js(\?.*)?$/, '') : '';
  })();

  function merge(obj) {
    const m = index();
    for (const t in obj) {
      const c = m.get(t);
      if (!c) continue;
      const { h, ...rest } = obj[t];
      // The company's price history goes where the charts read it.
      if (h) (window.FF_HISTORY = window.FF_HISTORY || {})[t] = h;
      Object.assign(c, rest);
      have.add(t);
    }
  }
  const fileOf = t => base + 'company/_data/' + t.replace(/[^A-Za-z0-9.\-]/g, '_') + '.js';
  const inject = src => new Promise((ok, fail) => {
    const s = document.createElement('script');
    s.src = src; s.async = true;
    s.onload = () => ok();
    s.onerror = () => { s.remove(); fail(new Error('Could not load ' + src)); };
    document.head.appendChild(s);
  });
  // A failed fetch is forgotten, so the next attempt tries again.
  const once = (key, src) => {
    if (!pending.has(key)) pending.set(key, inject(src).catch(e => { pending.delete(key); throw e; }));
    return pending.get(key);
  };

  function ready(need) {
    if (!need || !split) return true;
    if (need === 'all') return allDone || (allDone = FF_DATA.companies.every(c => have.has(c.t)));
    const m = index();
    return need.every(t => have.has(t) || !m.has(t));
  }
  function load(need) {
    if (ready(need)) return Promise.resolve();
    if (need === 'all') return once('*', base + 'company/_data/all.js').then(() => { allDone = true; });
    const m = index();
    return Promise.all(need.filter(t => m.has(t) && !have.has(t)).map(t => once(t, fileOf(t))));
  }
  return { merge, ready, load };
})();
function FFD_IN(obj) { FFD.merge(obj); }
