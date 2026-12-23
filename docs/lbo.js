/* FreeFlow Finance — the LBO check: what would a private-equity buyer pay?

   A leveraged buyout is the third way the site looks at a company, next to
   the DCF and the peer multiples. A buyout firm buys the whole company at a
   premium, pays for part of it with borrowed money, uses the company's own
   free cash flow to pay that debt down for five years, then sells. It only
   does the deal if its own money grows by its target return (20% a year is
   the usual hurdle). Working backwards from that hurdle gives a price: the
   most a financial buyer could pay. That is the "LBO value".

   The model runs on the same base-case free cash flow forecast as the DCF
   (engine.project), so it needs no extra data, and it is rebuilt with live
   formulas on the LBO sheet of the Excel download (docs/xlsx.js).

     Purchase      offer price = today's price x (1 + takeover premium)
                   enterprise value paid = offer x shares + net debt
                   (the buyer refinances whatever debt the company has)
                   fees = 2% of enterprise value paid
     Financing     debt = the lower of a share of the total cost and a cap of
                   8x next year's free cash flow; equity covers the rest
     Years 1-5     interest = rate x debt at the start of the year
                   cash for debt = free cash flow - interest after tax
                   all of it goes to paying down debt (a cash sweep);
                   once the debt is gone the cash builds up instead
     Exit, year 5  enterprise value = exit multiple x year-6 free cash flow.
                   The exit multiple is the lower of what the market pays
                   today (enterprise value / next year's free cash flow) and
                   what the DCF says the business is worth at year 5, so a
                   buyer gets no free lift from a rich valuation; the exit
                   slider moves it. Equity = exit value - debt left
     Returns       money multiple = equity out / equity in
                   IRR = multiple ^ (1/5) - 1 (no dividends in between)
     LBO value     the offer price at which the IRR equals the target, found
                   by bisection (IRR falls steadily as the price rises)

   Banks and insurers are left out: their debt is their raw material, so a
   leveraged buyout of one is not a meaningful test. So are companies with no
   free cash flow next year, which could not carry any debt. */

const FF_LBO = (() => {
  const HOLD = 5;
  const DEF = { prem: 0.30, debt: 0.60, rate: 0.09, exit: 0, target: 0.20 };
  const FIXED = { fees: 0.02, cap: 8, tax: 0.25 };

  // Same projection as engine.project() and FF_ENGINE.project(): base case.
  function project(rev, growth, m0, m1, tg) {
    const rows = []; let r = rev; const g5 = growth[growth.length - 1];
    for (let i = 0; i < 10; i++) {
      let g, m;
      if (i < 5) { g = growth[i]; m = m0 + (m1 - m0) * ((i + 1) / 5); }
      else { g = g5 + (tg - g5) * ((i - 5 + 1) / 5); m = m1; }
      r = r * (1 + g);
      rows.push({ year: i + 1, rev: r, fcf: r * m });
    }
    return rows;
  }

  // What the DCF says the business is worth at the end of year 5, as a
  // multiple of year-6 free cash flow: present value of years 6-10 plus the
  // terminal value, rolled forward five years (mid-year convention, the
  // same discounting as engine.dcf and the DCF sheet).
  function dcfExitMult(c, f) {
    const w = Math.max(c.wacc, c.tg + 0.010);
    let pv = 0;
    for (let n = 6; n <= 10; n++) pv += f[n - 1].fcf / Math.pow(1 + w, n - 0.5);
    const tv = f[9].fcf * (1 + c.tg) / (w - c.tg);
    pv += tv / Math.pow(1 + w, 9.5);
    return pv * Math.pow(1 + w, 5) / f[5].fcf;
  }

  function applicable(c) {
    if (!c || c.ri || c.erm) return { ok: false, why: 'bank' };
    if (!(c.shares > 0) || !(c.price > 0) || !Array.isArray(c.growth) || c.growth.length < 5) return { ok: false, why: 'data' };
    const f = project(c.rev, c.growth, c.m0, c.m1, c.tg);
    if (!(f[0].fcf > 0) || !(f[5].fcf > 0)) return { ok: false, why: 'fcf' };
    return { ok: true, f };
  }

  // The deal at a given offer price per share. o: { debt, rate, exit } as fractions.
  function deal(c, f, offer, o) {
    const eqPaid = offer * c.shares;
    const evPaid = eqPaid + c.netdebt;
    const fees = FIXED.fees * evPaid;
    const uses = evPaid + fees;
    const debt0 = Math.max(0, Math.min(o.debt * uses, FIXED.cap * f[0].fcf));
    const eqIn = uses - debt0;
    const mktMult = (c.price * c.shares + c.netdebt) / f[0].fcf;
    const dcfMult = dcfExitMult(c, f);
    const baseExit = Math.min(mktMult, dcfMult);
    const exitMult = baseExit * (1 + o.exit);
    const years = [];
    let d = debt0;
    for (let y = 1; y <= HOLD; y++) {
      const fcf = f[y - 1].fcf;
      const interest = o.rate * Math.max(d, 0);
      const afterTax = interest * (1 - FIXED.tax);
      const cash = fcf - afterTax;
      const open = d;
      d = d - cash;
      years.push({ y, fcf, interest, afterTax, cash, open, close: d });
    }
    const exitEV = exitMult * f[HOLD].fcf;
    const eqOut = exitEV - d;
    const moic = eqIn > 0 ? eqOut / eqIn : NaN;
    const irr = eqIn > 0 ? (eqOut > 0 ? Math.pow(moic, 1 / HOLD) - 1 : -1) : NaN;
    return { offer, eqPaid, evPaid, fees, uses, debt0, eqIn, mktMult, dcfMult, baseExit, exitMult, years,
             debt5: d, exitEV, eqOut, moic, irr, entryMult: evPaid / f[0].fcf,
             lev: debt0 / f[0].fcf, debtShare: uses > 0 ? debt0 / uses : 0 };
  }

  // Offer price per share at which the IRR equals the target (null if none in range).
  function lboValue(c, f, o) {
    const irrAt = p => deal(c, f, p, o).irr;
    // below the price where the buyer's cost turns positive (net cash > equity), IRR is undefined
    let lo = Math.max(c.price * 0.01, -c.netdebt / c.shares + c.price * 0.01), hi = c.price * 20;
    if (lo >= hi) return null;
    if (!(irrAt(lo) >= o.target)) return null;     // not even near-zero price works
    if (irrAt(hi) >= o.target) return hi;          // practically unbounded
    for (let i = 0; i < 80; i++) {
      const mid = (lo + hi) / 2;
      if (irrAt(mid) >= o.target) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  }

  function run(c, opts) {
    const a = applicable(c);
    if (!a.ok) return { ok: false, why: a.why };
    const o = Object.assign({}, DEF, opts || {});
    const base = deal(c, a.f, c.price * (1 + o.prem), o);
    const value = lboValue(c, a.f, o);
    return { ok: true, o, f: a.f, base, value, vsPrice: value != null ? value / c.price - 1 : null };
  }

  // IRR grid: takeover premium (rows) x exit multiple change (columns).
  function grid(c, opts) {
    const a = applicable(c); if (!a.ok) return null;
    const o = Object.assign({}, DEF, opts || {});
    const prems = [-0.20, -0.10, 0, 0.10, 0.20].map(d => Math.max(0, o.prem + d));
    const exits = [-0.20, -0.10, 0, 0.10, 0.20].map(d => o.exit + d);
    return { prems, exits, irr: prems.map(p => exits.map(x => deal(c, a.f, c.price * (1 + p), Object.assign({}, o, { exit: x })).irr)) };
  }

  // ------------------------------------------------------------ page ---
  const SL = [
    { k: 'prem', label: 'Takeover premium', note: 'paid above today\'s price', min: 0, max: 0.6, step: 0.01 },
    { k: 'debt', label: 'Debt', note: 'share of the price borrowed, capped at 8x free cash flow', min: 0, max: 0.8, step: 0.01 },
    { k: 'rate', label: 'Interest rate on the debt', note: 'leveraged loans', min: 0.05, max: 0.14, step: 0.0025 },
    { k: 'exit', label: 'Exit multiple', note: 'change to what a buyer pays in year 5', min: -0.4, max: 0.4, step: 0.01 },
    { k: 'target', label: 'Target return (IRR)', note: 'the buyout firm\'s hurdle', min: 0.10, max: 0.30, step: 0.005 },
  ];
  const pct = (v, d = 0) => (v * 100).toFixed(d) + '%';
  const sgn = v => (v > 0 ? '+' : '') + (v * 100).toFixed(0) + '%';
  const slFmt = { prem: v => pct(v), debt: v => pct(v), rate: v => pct(v, 2), exit: v => sgn(v), target: v => pct(v, 1) };
  const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const usd = v => (typeof FMT !== 'undefined' ? FMT.usd(v) : '$' + v.toFixed(2));
  const B = v => (typeof FMT !== 'undefined' ? FMT.usdB(v) : '$' + v.toFixed(1) + 'B');
  const irrStr = v => !isFinite(v) ? '—' : v <= -1 ? 'wiped out' : (v * 100).toFixed(1) + '%';

  function panelHTML(c) {
    const a = applicable(c);
    if (!a.ok) {
      const msg = a.why === 'bank' && riKind(c) === 'utility'
        ? `Regulated utilities are not tested with a leveraged buyout: the regulator decides how much they may borrow, so a buyer could not load one with extra debt. Their value comes from the utility model on the valuation tab.`
        : a.why === 'bank'
        ? `Banks and insurers are not tested with a leveraged buyout: borrowed money is their raw material, so loading one with extra debt to buy it says nothing about its value. Their value comes from the bank model on the valuation tab.`
        : a.why === 'fcf'
          ? `${esc(c.n)} is not expected to produce positive free cash flow next year in the base case, so a buyer could not borrow against it. A leveraged buyout is not a meaningful test here.`
          : `Not enough data to run the buyout test for this company.`;
      return `<div class="prose lbo-na"><h4>LBO check</h4><p>${msg}</p></div>`;
    }
    const id = 'lbo-' + c.t.replace(/[^a-z0-9]/gi, '');
    const rows = SL.map(s => `
      <div class="cs-row">
        <div class="cs-top"><label for="${id}-${s.k}">${s.label} <small>${s.note}</small></label>
          <output class="cs-val" data-lbo-val="${s.k}">${slFmt[s.k](DEF[s.k])}</output></div>
        <div class="cs-track"><input type="range" id="${id}-${s.k}" data-lbo-k="${s.k}" min="${s.min}" max="${s.max}" step="${s.step}" value="${DEF[s.k]}"></div>
      </div>`).join('');
    const big = c.mcap > 120;
    return `
    <section class="lbo" data-lbo="${esc(c.t)}">
      <div class="two-col">
        <div class="prose">
          <h4>What would a private-equity buyer pay?</h4>
          <p>A <b>leveraged buyout</b> (LBO) is how private-equity firms buy companies: they pay a premium for the whole business, borrow a large part of the price, use the company's own free cash flow to pay that debt down, and sell it about five years later. They only go ahead if their own money grows by their target return, usually around 20% a year.</p>
          <p>Working backwards from that target gives the <b>LBO value</b>: the highest price a financial buyer could pay. It uses the same cash flow forecast as the DCF, so it is a third, independent check on the price, next to the DCF and the peer multiples.</p>
          ${big ? `<p class="lbo-scale">At ${B(c.mcap)}, ${esc(c.n)} is far larger than any buyout ever done (the biggest have been around $50–60 billion). Read this as a lens on the price, not a deal anyone could do.</p>` : ''}
        </div>
        <div class="lbo-controls">${rows}
          <button type="button" class="btn btn-ghost lbo-reset" hidden>Reset to standard deal</button>
        </div>
      </div>
      <div class="lbo-out" aria-live="polite">${outHTML(c, run(c))}</div>
    </section>`;
  }

  function outHTML(c, r) {
    const b = r.base, o = r.o, M = v => B(v);
    const val = r.value;
    const verdict = val == null
      ? `Even at a price close to zero, a buyer would not reach a ${pct(o.target, 1)} return with these settings.`
      : val >= c.price * 19.9
        ? `A buyer would beat a ${pct(o.target, 1)} return at almost any price with these settings, which usually means the exit assumption is too generous.`
        : val >= c.price
          ? `A buyout firm could pay up to <b>${usd(val)}</b> a share, <b>${sgn(r.vsPrice)}</b> above today's ${usd(c.price)}, and still earn ${pct(o.target, 1)} a year. That suggests the market price has a floor under it.`
          : `To earn ${pct(o.target, 1)} a year, a buyout firm could pay at most <b>${usd(val)}</b> a share, <b>${sgn(r.vsPrice)}</b> below today's ${usd(c.price)}. A financial buyer would not pay what the market pays today.`;
    const cards = `
      <div class="stat-grid lbo-cards">
        <div class="stat-cell"><div class="label">LBO value per share</div><div class="value gold">${val == null ? 'N/M' : val >= c.price * 19.9 ? 'No limit' : usd(val)}</div><div class="sub">highest price for a ${pct(o.target, 1)} IRR</div></div>
        <div class="stat-cell"><div class="label">IRR at a ${pct(o.prem)} premium</div><div class="value">${irrStr(b.irr)}</div><div class="sub">offer ${usd(b.offer)} a share</div></div>
        <div class="stat-cell"><div class="label">Money multiple</div><div class="value">${isFinite(b.moic) ? b.moic.toFixed(2) + 'x' : '—'}</div><div class="sub">equity out ÷ equity in, 5 years</div></div>
        <div class="stat-cell"><div class="label">Debt at the start</div><div class="value">${b.lev.toFixed(1)}x</div><div class="sub">next year's free cash flow · ${pct(b.debtShare)} of the price</div></div>
      </div>`;
    const su = `
      <h4>Sources &amp; uses</h4>
      <div class="table-wrap"><table class="ff-table lbo-su"><tbody>
        <tr><td>Equity bought (${usd(b.offer)} × ${c.shares.toFixed(3)}B shares)</td><td class="num">${M(b.eqPaid)}</td></tr>
        <tr><td>${c.netdebt >= 0 ? 'Existing net debt refinanced' : 'Less: net cash taken over'}</td><td class="num">${M(c.netdebt)}</td></tr>
        <tr><td>Fees (2%)</td><td class="num">${M(b.fees)}</td></tr>
        <tr class="lbo-tot"><td>Total cost</td><td class="num">${M(b.uses)}</td></tr>
        <tr><td>Paid with debt</td><td class="num">${M(b.debt0)}</td></tr>
        <tr class="lbo-tot"><td>Paid with the buyer's equity</td><td class="num">${M(b.eqIn)}</td></tr>
      </tbody></table></div>`;
    const ys = b.years;
    const sched = `
      <h4>Paying the debt down (US$ billions)</h4>
      <div class="table-wrap"><table class="ff-table lbo-sched"><thead><tr><th></th>${ys.map(y => `<th class="num">Year ${y.y}</th>`).join('')}</tr></thead><tbody>
        <tr><td>Free cash flow</td>${ys.map(y => `<td class="num">${y.fcf.toFixed(1)}</td>`).join('')}</tr>
        <tr><td>Interest after tax</td>${ys.map(y => `<td class="num">(${y.afterTax.toFixed(1)})</td>`).join('')}</tr>
        <tr><td>Cash to repay debt</td>${ys.map(y => `<td class="num">${y.cash.toFixed(1)}</td>`).join('')}</tr>
        <tr class="lbo-tot"><td>Debt at year end${ys.some(y => y.close < 0) ? ' (negative = cash)' : ''}</td>${ys.map(y => `<td class="num">${y.close.toFixed(1)}</td>`).join('')}</tr>
      </tbody></table></div>`;
    const ret = `
      <h4>The exit after five years</h4>
      <div class="table-wrap"><table class="ff-table lbo-su"><tbody>
        <tr><td>Exit multiple: the lower of today's ${b.mktMult.toFixed(1)}x and the DCF's ${b.dcfMult.toFixed(1)}x${o.exit ? `, then ${sgn(o.exit)}` : ''}</td><td class="num">${b.exitMult.toFixed(1)}x</td></tr>
        <tr><td>× year-6 free cash flow</td><td class="num">${M(r.f[5].fcf)}</td></tr>
        <tr><td>Value of the company at exit</td><td class="num">${M(b.exitEV)}</td></tr>
        <tr><td>Less: debt still owed${b.debt5 < 0 ? ' (plus cash built up)' : ''}</td><td class="num">${M(b.debt5)}</td></tr>
        <tr class="lbo-tot"><td>Buyer's equity at exit</td><td class="num">${M(b.eqOut)}</td></tr>
        <tr><td>Buyer's equity put in</td><td class="num">${M(b.eqIn)}</td></tr>
        <tr class="lbo-tot"><td>IRR · money multiple</td><td class="num">${irrStr(b.irr)} · ${isFinite(b.moic) ? b.moic.toFixed(2) + 'x' : '—'}</td></tr>
      </tbody></table></div>`;
    const g = grid(c, o);
    const gt = g ? `
      <h4>IRR by premium paid and exit multiple</h4>
      <div class="table-wrap"><table class="ff-table lbo-grid"><thead><tr><th>Premium ↓ · Exit multiple →</th>${g.exits.map(x => `<th class="num">${sgn(x)}</th>`).join('')}</tr></thead><tbody>
        ${g.prems.map((p, i) => `<tr><td>${pct(p)}</td>${g.irr[i].map((v, j) => `<td class="num${i === 2 && j === 2 ? ' lbo-mid' : ''}${v >= o.target ? ' up' : ''}">${irrStr(v)}</td>`).join('')}</tr>`).join('')}
      </tbody></table></div>
      <p class="lbo-key">Highlighted: returns at or above the ${pct(o.target, 1)} target. Centre: the deal set above.</p>` : '';
    return `<p class="lbo-verdict">${verdict}</p>${cards}
      <div class="two-col lbo-tables"><div>${su}${ret}</div><div>${sched}${gt}</div></div>
      <p class="lbo-fine">Fixed assumptions: exit at the lower of today's multiple and the DCF's year-5 value, 2% fees, debt capped at 8x next year's free cash flow, 25% tax on interest, every spare dollar repays debt, no dividends before the sale, a five-year hold. The free cash flow forecast is the DCF's base case. Download the Excel model for the same buyout in live formulas.</p>`;
  }

  const STATE = new WeakMap();
  function mount(root) {
    (root || document).querySelectorAll('.lbo[data-lbo]').forEach(sec => {
      if (STATE.has(sec)) return;
      const c = (typeof FF_DATA !== 'undefined' ? FF_DATA.companies : []).find(x => x.t === sec.dataset.lbo);
      if (!c) return;
      const st = Object.assign({}, DEF);
      STATE.set(sec, st);
      const out = sec.querySelector('.lbo-out'), reset = sec.querySelector('.lbo-reset');
      let raf = 0;
      const draw = () => {
        sec.querySelectorAll('[data-lbo-val]').forEach(el => { el.textContent = slFmt[el.dataset.lboVal](st[el.dataset.lboVal]); });
        out.innerHTML = outHTML(c, run(c, st));
        reset.hidden = SL.every(s => Math.abs(st[s.k] - DEF[s.k]) < 1e-9);
      };
      sec.addEventListener('input', e => {
        const k = e.target.dataset && e.target.dataset.lboK; if (!k) return;
        st[k] = parseFloat(e.target.value);
        cancelAnimationFrame(raf); raf = requestAnimationFrame(draw);
      });
      reset.addEventListener('click', () => {
        Object.assign(st, DEF);
        sec.querySelectorAll('[data-lbo-k]').forEach(el => { el.value = DEF[el.dataset.lboK]; });
        draw();
      });
    });
  }

  return { run, deal, grid, lboValue, applicable, project, dcfExitMult, panelHTML, outHTML, mount, DEF, FIXED, HOLD };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = FF_LBO;
