"""Run the valuation model over every company and generate the website data.

    python build.py

Reads:  companies/*.py   your assumptions (the actual work)
        prices.json      live prices from fetch_prices.py, if present
Writes: docs/data.js     what every page loads (see write_site_data for the
        docs/company/_data/ detail files fetched per company)

Everything on the site -- fair values, ratings, sector medians, comps -- is
derived here. The website itself does no math; it only displays what this
script produces.
"""

import datetime
import json
import os
import time
import statistics
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

from engine import build  # noqa: E402

SECTORS = [
    {"k": "semis", "n": "Semiconductors & AI Hardware",
     "d": "The physical layer of the AI build-out: chip designers, the foundries that print them, and the equipment makers that make the printing possible.",
     "note": ""},
    {"k": "software", "n": "Software & Internet",
     "d": "Platforms, cloud, advertising and enterprise software — asset-light businesses where the moat is switching cost or network effect rather than capital.",
     "note": ""},
    {"k": "health", "n": "Healthcare & Pharmaceuticals",
     "d": "Drug developers, medical devices and health insurers. Value here hinges on patent life, pipeline odds and the politics of who pays.",
     "note": "Pharmaceutical cash flows are shaped by patent cliffs, so several models below deliberately include a declining year."},
    {"k": "financials", "n": "Financials",
     "d": "Banks, payment networks, insurers and asset managers — the plumbing that moves and prices capital.",
     "note": "Important: a standard free cash flow DCF does not work for banks, because debt is their raw material rather than their financing. For the banks here we treat net revenue (net interest income plus fees) as the top line, use distributable net income as the margin, and set net debt to zero. Since November 2026 the banks and insurers are valued with the technically correct tool, an excess-return (residual income) model: book value today plus the present value of every future year's return on equity above the cost of equity. The cash-flow DCF stays on each page as a cross-check. Payment networks, exchanges, brokers and asset managers are normal DCF candidates and are modelled conventionally."},
    {"k": "consumer", "n": "Consumer, Retail & Luxury",
     "d": "The companies that sell to households: staples, retailers, restaurants and luxury houses. Slow growing, but with pricing power that compounds quietly.",
     "note": ""},
    {"k": "realestate", "n": "Real Estate",
     "d": "The landlords: warehouses, data centres, phone masts, shops, flats, offices, hotels and senior homes. They pay out most of their income, so growth depends on rents, interest rates and what new buildings cost.",
     "note": "Property trusts write off their buildings every year although the buildings mostly keep their value, so ordinary profit says little. The cash margin used here is adjusted funds from operations (AFFO): what is left after interest and the upkeep of the buildings. AFFO is not an official accounting figure and companies define it slightly differently; ours are estimates for 2026 taken from company guidance and analyst coverage."},
    {"k": "utilities", "n": "Utilities & Power",
     "d": "Electricity, gas and water networks, and the companies that generate the power. Dull for thirty years, and suddenly growing because of data centres.",
     "note": "A regulated utility spends more than it earns for decades, because the regulator lets it earn a set return on everything it builds. Its free cash flow is negative and means nothing, so the regulated American utilities are valued the way banks are: book value today, plus the value of the return on equity above what shareholders require. Power producers and the European groups are valued on cash flow."},
    {"k": "energy", "n": "Energy & Materials",
     "d": "Oil and gas majors, pipelines, miners, chemicals, packaging and building materials. Earnings are a function of commodity prices as much as management.",
     "note": "Commodity producers are price takers. Our five-year forecasts assume Brent normalises from the elevated 2026 conflict levels, which is why several models show a declining second year."},
    {"k": "industrials", "n": "Industrials & Defence",
     "d": "Aerospace, machinery, defence primes and electrical equipment — the businesses building the physical economy, including the power for the data centres.",
     "note": ""},
    {"k": "autos", "n": "Autos & Mobility",
     "d": "Carmakers navigating the transition from combustion to electric, plus the one company the market values as something other than a carmaker.",
     "note": ""},
    {"k": "global", "n": "Global & Emerging Markets",
     "d": "The large caps of China, Korea and India. Business quality is often high; the discount is almost always about governance and geopolitics.",
     "note": "Non-US companies here are modelled in US dollar terms using ADR-equivalent share prices so that multiples stay comparable across the library. Currency movements are a real source of return we are not modelling."},
    {"k": "telecom", "n": "Telecom & Media",
     "d": "The companies that carry the signal and make the content \u2014 wireless carriers, broadband, studios and streaming. Capital-heavy, slow-growing, and priced mostly on cash returned to shareholders.",
     "note": "Carriers and cable operators run very high debt loads by design: the networks are long-lived assets funded with long-dated debt. Read the leverage figures here against that norm rather than against an asset-light software company."},
    {"k": "frontier", "n": "Frontier & High-Momentum",
     "d": "Space, crypto, quantum and AI infrastructure. High narrative, thin financial history, and the section where a DCF is least reliable — which is exactly why it is worth doing one.",
     "note": "Read the fair values in this section with real scepticism. A DCF needs stable, predictable cash flows to be meaningful. Several companies here have negative free cash flow today, so almost all of the calculated value sits in the terminal value — the most assumption-heavy part of the model. We publish the numbers anyway, and flag where they are close to meaningless."},
]

# Homepage strip. Everything shown there is computed from our own model by
# coverage_stats() below, so there is no external data feed to break. The only
# stored value is the date, and that gets restamped from prices.json each run.
META = {
    "asof": "22 July 2026",   # overwritten from prices.json when prices update
}


def coverage_stats(companies, sectors):
    """Headline figures for the homepage strip, all from our own model.

    Deliberately self-contained: no external market feed, nothing to break,
    and it says something about this library rather than repeating the index
    levels every finance site already shows.
    """
    ups = sorted(c["upside"] for c in companies)
    mid = len(ups) // 2
    median_up = ups[mid] if len(ups) % 2 else (ups[mid - 1] + ups[mid]) / 2
    buys = sum(1 for c in companies if c["rating"] in ("Strong Buy", "Buy"))
    sells = sum(1 for c in companies if c["rating"] in ("Sell", "Reduce"))
    return {
        "n_companies": len(companies),
        "n_sectors": len(sectors),
        "total_mcap": round(sum(c["mcap"] for c in companies) / 1000, 1),
        "median_upside": round(median_up, 4),
        "n_buy": buys,
        "n_sell": sells,
    }


def _iso_to_words(iso):
    months = ["January", "February", "March", "April", "May", "June", "July",
              "August", "September", "October", "November", "December"]
    y, mo, d = iso[:10].split("-")
    return f"{int(d)} {months[int(mo) - 1]} {y}"


def stamp_date(meta, companies):
    """Date the site by the prices it actually shows.

    The date is the most common closing date across all companies -- not the
    newest file timestamp anywhere, which could say "today" while most prices
    were days old. Also records how many trading sessions behind that is, so
    the homepage can warn visitors and check_freshness.py can raise an alarm.
    """
    import market_calendar as cal
    dates = [c.get("pd") for c in companies if c.get("pd")]
    meta["updated_utc"] = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    if not dates:
        meta["price_date"] = None
        meta["price_age_days"] = 9999
        meta["price_lag"] = 99
        print("Homepage date: no market prices at all  <-- STALE, check the pipeline")
        return
    newest_common = max(set(dates), key=lambda d: (dates.count(d), d))
    meta["price_date"] = newest_common
    meta["asof"] = _iso_to_words(newest_common)
    meta["price_age_days"] = _days_old(newest_common)
    lag = cal.trading_days_between(cal.parse_iso(newest_common), cal.last_close_date())
    meta["price_lag"] = lag
    flag = "  <-- STALE, check the pipeline" if lag >= 1 else ""
    print(f"Homepage dated {meta['asof']} "
          f"({lag} trading day{'s' if lag != 1 else ''} behind the latest close){flag}")


def load_companies():
    """Import every company list. Add new sector modules to this function."""
    from companies.semis import SEMIS
    from companies.software import SOFTWARE
    from companies.health import HEALTH
    from companies.financials import FINANCIALS
    from companies.consumer import CONSUMER
    from companies.energy_industrials import ENERGY, INDUSTRIALS
    from companies.autos_global_frontier import AUTOS, GLOBAL, FRONTIER
    from companies.expansion import EXPANSION
    from companies.expansion2 import EXPANSION2
    from companies.expansion3 import EXPANSION3
    from companies.expansion4 import EXPANSION4
    from companies.expansion5 import EXPANSION5
    from companies.expansion6 import EXPANSION6
    from companies.expansion7 import EXPANSION7
    from companies.expansion8 import EXPANSION8
    from companies.expansion9 import EXPANSION9
    from companies.expansion10 import EXPANSION10
    from companies.expansion11 import EXPANSION11
    from companies.expansion12 import EXPANSION12
    from companies.expansion13 import EXPANSION13
    from companies.expansion14 import EXPANSION14
    companies = (SEMIS + SOFTWARE + HEALTH + FINANCIALS + CONSUMER
                 + ENERGY + INDUSTRIALS + AUTOS + GLOBAL + FRONTIER + EXPANSION + EXPANSION2 + EXPANSION3
                 + EXPANSION4 + EXPANSION5 + EXPANSION6 + EXPANSION7 + EXPANSION8
                 + EXPANSION9 + EXPANSION10 + EXPANSION11
                 + EXPANSION12 + EXPANSION13 + EXPANSION14)
    # Recent developments (dated, sourced headlines) for the Thesis tab.
    try:
        from companies.news import NEWS
    except ImportError:
        NEWS = {}
    for c in companies:
        c["news"] = NEWS.get(c["t"], [])
    # Banks, insurers and regulated utilities: inputs for the excess-return
    # model (engine.py).
    from companies.bank_inputs import BANK
    for c in companies:
        if c["t"] in BANK:
            c["ri"] = dict(BANK[c["t"]])
    # Share counts left behind by splits (share_corrections.py).
    from share_corrections import apply_share_corrections
    apply_share_corrections(companies)
    # Figures read from company filings (companies/checked.py).
    latest = {c["t"] for c in EXPANSION12 + EXPANSION13 + EXPANSION14}
    apply_checked(companies, {c["t"] for c in EXPANSION9 + EXPANSION10 + EXPANSION11} | latest, latest)
    # Foreign companies' figures at today's exchange rate, like their prices.
    from companies.home_figures import apply_home_figures
    apply_home_figures(companies)
    from companies.sp500 import SP500
    for c in companies:
        if c["t"] in SP500:
            c["sp"] = 1
    return companies


def apply_checked(companies, new=(), latest=()):
    """Put the figures checked against company filings into the model.

    `new` are the companies whose entry in companies/*.py was itself written
    from those filings; they get the same protection from odd feed values.
    `latest` are those written on LATEST_ON, a few days after the rest.
    c["ck"] is the day the figures were checked, c["_way"] how the cash margin
    is treated: "keep" (reported cash flow is not a guide), "norm" (starts at
    the reported margin and returns to a normal one) or None.
    """
    from companies.checked import CHECKED, CHECKED_ON, NORMAL, KEEP, KEEP_MARGIN, GROWTH, LATEST_ON, KEEP_NEW
    for c in companies:
        t = c["t"]
        row = CHECKED.get(t)
        if row or t in new:
            c["ck"] = LATEST_ON if t in latest else CHECKED_ON
        if row:
            price, shares, rev, nd, m = row
            c["price"], c["shares"] = price, shares
            if rev:
                c["rev"] = rev
            if nd is not None and not c.get("ri"):
                c["netdebt"] = nd
            if m is not None and not c.get("ri"):
                c["_reported"] = m
                if t not in KEEP:
                    lift = max(-0.08, min(0.08, c["m1"] - c["m0"]))
                    c["m0"] = round(max(m, HEAVY_FLOOR), 4)
                    if c["sec"] not in WRITTEN_SECTORS:
                        c["m1"] = round(max(c["m0"] + lift, 0.0), 4)
        if t in KEEP:
            c["_way"], c["_why"] = "keep", KEEP[t]
            if t in KEEP_MARGIN:
                c["m0"], c["m1"] = KEEP_MARGIN[t]
        if t in KEEP_NEW:
            c["_way"], c["_why"] = "keep", KEEP_NEW[t][1]
            if KEEP_NEW[t][0] is not None:
                c["_reported"] = KEEP_NEW[t][0]
        if t in NORMAL:
            c["_way"] = "norm"
            c["m1"] = NORMAL[t]
        elif t in new and t not in KEEP_NEW and not c.get("ri") and abs(c["m1"] - c["m0"]) > 0.0105:
            c["_way"] = "norm"              # a recovery written into the entry
        if t in GROWTH:
            a, b = GROWTH[t]
            c["growth"] = [round(a + (b - a) * i / 4, 4) for i in range(5)]
            c["_fixed_growth"] = True


# Companies in these sectors keep the forecast written in companies/*.py:
# commodity prices make last year's growth a poor guide, and a property trust's
# growth is per share while the feed's includes buildings bought with new shares.
WRITTEN_SECTORS = {"energy", "realestate"}
# A company in a building boom starts from its reported cash flow, however
# negative, but no worse than this share of revenue.
HEAVY_FLOOR = -0.30


# A close older than this is not used as a price. Covers a long weekend plus
# a public holiday; anything beyond that means the pipeline has stopped and we
# would rather show a stored estimate than a number pretending to be current.
MAX_PRICE_AGE_DAYS = 5


def _load_history_file():
    path = os.path.join(HERE, "docs", "history.js")
    try:
        text = open(path).read()
    except FileNotFoundError:
        return {}
    prefix = "var FF_HISTORY = "
    if not text.startswith(prefix):
        return {}
    try:
        hist = json.loads(text[len(prefix):].rstrip().rstrip(";"))
    except json.JSONDecodeError:
        return {}
    return hist if isinstance(hist, dict) else {}


def _days_old(ds):
    """Calendar days since an ISO date; 9999 if missing or malformed."""
    if not isinstance(ds, str) or len(ds) < 10:
        return 9999
    try:
        y, m, d = (int(x) for x in ds[:10].split("-"))
        return int((time.time() - time.mktime((y, m, d, 12, 0, 0, 0, 0, -1))) / 86400)
    except (ValueError, OverflowError):
        return 9999


def prices_from_history():
    """{ticker: (last close, its date)} for every chart that is recent.

    The chart's last point IS the latest close, and fetch_history.py tops it
    up with the day's quote when Yahoo misses a symbol -- so this is the one
    number that is both fresh and guaranteed to match the chart beside it.
    """
    out, stale = {}, 0
    for tick, entry in _load_history_file().items():
        if tick.startswith("_") or not isinstance(entry, dict):
            continue
        closes = entry.get("c")
        if not (isinstance(closes, list) and closes):
            continue
        last = closes[-1]
        if isinstance(last, bool) or not isinstance(last, (int, float)) or not last > 0:
            continue
        if _days_old(entry.get("to")) > MAX_PRICE_AGE_DAYS:
            stale += 1
            continue
        out[tick] = (float(last), entry.get("to", "")[:10])
    if stale:
        print(f"  ignored {stale} chart closes older than "
              f"{MAX_PRICE_AGE_DAYS} days — too stale to use as a price")
    return out


def check_price_chart_agreement(companies):
    """The displayed price and the chart's final point must be the same number.

    Both come from the same array now, so any disagreement means something
    wrote to one and not the other. Loud, so it can never happen silently.
    """
    hist_px = prices_from_history()
    bad = [c["t"] for c in companies
           if c["t"] in hist_px and abs(c["price"] - hist_px[c["t"]][0]) > 0.01]
    if bad:
        print(f"  WARNING: price disagrees with chart end-point for "
              f"{len(bad)} companies: {', '.join(bad[:8])}"
              + (" ..." if len(bad) > 8 else ""))
    return bad


def apply_live_prices(companies):
    """Set every company's price, and record which day it is from.

    One rule, in order:

      1. The chart's last close (docs/history.js). fetch_history.py refreshes
         every chart on every run and adds the day's quote to any chart Yahoo
         missed, so this is the freshest number available AND it matches the
         chart on the same page by construction.
      2. The quote in prices.json, only for a company that has no usable
         chart at all.
      3. The stored estimate in companies/*.py, as a last resort -- with no
         date, so the site can say it is an estimate.

    There used to be two versions of this function in this file, and the
    second (the one Python actually ran) put the chart first while the chart
    was only refreshed every four days. The price froze with it. Both the
    duplicate and the four-day rule are gone.
    """
    try:
        with open(os.path.join(HERE, "prices.json")) as f:
            quotes = json.load(f)
        if not isinstance(quotes, dict):
            quotes = {}
    except (FileNotFoundError, json.JSONDecodeError):
        quotes = {}
    q_date = quotes.get("_fetched_at", "")[:10] if isinstance(quotes.get("_fetched_at"), str) else ""
    q_fresh = _days_old(q_date) <= MAX_PRICE_AGE_DAYS

    hist_px = prices_from_history()
    from_hist = from_quote = 0
    estimates = []
    for c in companies:
        hp = hist_px.get(c["t"])
        px = quotes.get(c["t"]) if q_fresh else None
        if hp:
            c["price"], c["pd"] = hp
            from_hist += 1
        elif isinstance(px, (int, float)) and not isinstance(px, bool) and px > 0:
            c["price"], c["pd"] = float(px), q_date
            from_quote += 1
        else:
            c["pd"] = None                 # stored estimate, not a market price
            estimates.append(c["t"])

    print(f"Prices: {from_hist} from chart closes, {from_quote} from quotes only, "
          f"{len(estimates)} on stored estimates")
    if estimates:
        for i in range(0, len(estimates), 12):
            print("    " + " ".join(estimates[i:i + 12]))
    return q_date


# Absolute limits on fetched fundamentals, in billions of dollars except
# shares which is billions of shares. A value outside these is a feed error.
FUNDAMENTAL_BOUNDS = {
    "rev":     (0.01, 1000.0),      # $10m to $1tn of annual revenue
    "shares":  (0.001, 30.0),       # 1m to 30bn shares outstanding
    "netdebt": (-2000.0, 2000.0),   # +/- $2tn net debt or net cash
}


def finite(v):
    """True only for a real, usable number.

    bool is a subclass of int in Python, so True would otherwise pass as 1.
    NaN and infinity are floats and pass isinstance checks happily, then
    propagate silently through every subsequent calculation until a fair
    value comes out as nan. Everything that reads fetched data goes through
    here.
    """
    if isinstance(v, bool) or not isinstance(v, (int, float)):
        return False
    return v == v and v not in (float("inf"), float("-inf"))


CHECKED_SHARES, CHECKED_REVENUE = 0.06, 0.35   # how far the feed may move a checked figure
CHECKED_MARGIN = 0.06                           # and the cash margin, in points of revenue


def follow_feed(got, field):
    """How much the feed's figure has changed since the company was checked.

    For a company whose figures were read from its filings, the feed is only
    asked what CHANGED. Its level is often off: revenue is a per-share figure
    times a share count, so it had Visa at $41.9bn when the annual report says
    45.9, Tesla 12% too high and Accenture 11%. fetch_fundamentals.py keeps the
    feed's own value from the time of the check ("base"); when the next quarter
    comes out both sides of this ratio are wrong in the same way, and the error
    cancels. Returns 1.0 when there is nothing to compare with.
    """
    from companies.checked import CHECKED_ON
    base = got.get("base")
    if not isinstance(base, dict) or base.get("on") != CHECKED_ON:
        return 1.0
    now, then = got.get(field), base.get(field)
    if not (finite(now) and finite(then)) or then <= 0 or now <= 0:
        return 1.0
    return now / then


def _checked_recently(c):
    from companies.checked import VALID_DAYS
    return bool(c.get("ck")) and _days_old(c["ck"]) <= VALID_DAYS


def apply_fundamentals(companies):
    """Overlay real revenue, share count and net debt from fundamentals.json.

    These were originally hand-written estimates. Anything the feed provides
    replaces them; anything it does not provide keeps the existing value, so a
    partial fetch degrades gracefully rather than leaving holes.
    """
    path = os.path.join(HERE, "fundamentals.json")
    try:
        with open(path) as f:
            fund = json.load(f)
    except (FileNotFoundError, json.JSONDecodeError, ValueError):
        print("No usable fundamentals.json — using the figures in companies/*.py")
        return
    # A list, string or number is valid JSON but not what this expects, and
    # calling .get() on it crashes the build.
    if not isinstance(fund, dict):
        print(f"fundamentals.json is a {type(fund).__name__}, not an object "
              f"— ignoring it")
        return

    import feed_currency
    fx = feed_currency.rates()
    applied = {"rev": 0, "shares": 0, "netdebt": 0}
    out_of_range, share_fixes = [], []
    hist_px = prices_from_history()
    for c in companies:
        got = fund.get(c["t"])
        if not isinstance(got, dict):
            continue
        raw = got
        # Home currency to dollars, home shares to US-listed shares.
        got = feed_currency.fix(c["t"], got, c, fx)
        ref = hist_px.get(c["t"])
        ref_px = ref[0] if ref else c.get("price")
        guard = _checked_recently(c)

        # ---- share count: must be on the same basis as the price ----------
        # For a foreign company the feed often reports HOME-market shares,
        # while the price is per US share (ADR), and one ADR can be 2, 5 or 8
        # home shares. TSMC's 25.9bn Taiwan shares against a per-ADR price made
        # its market cap $11.8tn and its fair value 5x too low. Two checks:
        #   1. If the feed gives a market cap, market cap / our price IS the
        #      share count on our price's basis. Prefer it when they disagree.
        #   2. Whatever survives must be within 0.625x-1.6x of the stored count.
        #      Buybacks and dilution do not move a count 2x in a year; an ADR
        #      ratio or an unrecorded split does.
        v = got.get("shares")
        mcap = got.get("mcap")
        if finite(v) and finite(mcap) and mcap > 0 and finite(ref_px) and ref_px > 0:
            implied = mcap / ref_px
            # The feed's own count is right if it is close to the stored one.
            # Its market value is the weaker number: on 20 December 2026 it
            # came in Swiss francs and pounds, labelled as dollars.
            near = finite(c.get("shares")) and c["shares"] > 0 and 0.8 <= v / c["shares"] <= 1.25
            if abs(v / implied - 1) > 0.25 and not near:
                share_fixes.append(f"{c['t']} {v:.3f} -> {implied:.3f}")
                got = dict(got, shares=round(implied, 4))
        v = got.get("shares")
        stored = c.get("shares")
        if finite(v) and finite(stored) and stored > 0 and not (0.625 <= v / stored <= 1.6):
            # A stock split moves the share count and the price by the same
            # factor in opposite directions (Booking: 25x the shares at 1/25th
            # the price). That is a real change and must be accepted. An ADR
            # mix-up moves the share count while the price stays put.
            r = v / stored
            p = ref_px / c["price"] if finite(ref_px) and finite(c.get("price")) and c["price"] > 0 else None
            if p and 0.6 <= r * p <= 1.6:
                share_fixes.append(f"{c['t']} {stored:.3f} -> {v:.3f} (stock split, ~{r:.0f}:1)")
            else:
                out_of_range.append(f"{c['t']} shares {v:,.3f} vs stored {stored:,.3f} "
                                    f"({r:.1f}x, price {'steady' if p and 0.6 < p < 1.6 else 'unknown'})")
                got = {k: x for k, x in got.items() if k != "shares"}

        # ---- net debt ------------------------------------------------------
        # Banks are modelled with net debt at zero on purpose (debt is their
        # raw material, see the Financials sector note), so the feed's figure
        # must never replace it. For everyone else the feed's net debt is
        # enterprise value minus market cap, two numbers it stamps at
        # different moments -- on a $5tn company a few days of price movement
        # alone is hundreds of billions. NVIDIA came through at +$222bn net
        # debt when it holds net cash. So a change is accepted only if it is
        # within 35% of a year's revenue; bigger moves (a debt-funded
        # takeover) are logged for a human to enter by hand.
        nd = got.get("netdebt")
        if finite(nd):
            if guard or c.get("ri") or (c.get("sec") == "financials" and c.get("netdebt") == 0):
                got = {k: x for k, x in got.items() if k != "netdebt"}
            else:
                limit = max(10.0, 0.35 * (c.get("rev") or 0))
                # The feed counts cash in the bank but not cash parked in bonds
                # and deposits: it has Alphabet $41bn in debt when its report
                # shows $131bn of net cash. So it can only make a company look
                # deeper in debt than it is. More cash than we have written
                # down is news; much more debt is that gap.
                more = nd - c.get("netdebt", 0)
                size = (c.get("shares") or 0) * (ref_px or 0)
                if more > 0 and (c.get("netdebt", 0) < 0 or more > 0.05 * size):
                    got = {k: x for k, x in got.items() if k != "netdebt"}
                elif abs(more) > limit:
                    out_of_range.append(f"{c['t']} net debt {nd:,.1f} vs stored "
                                        f"{c.get('netdebt', 0):,.1f}")
                    got = {k: x for k, x in got.items() if k != "netdebt"}

        if guard:
            # Checked against filings: keep the level, follow the change.
            r = follow_feed(raw, "rev")
            if "rev" in got and finite(c.get("rev")):
                got = dict(got, rev=c["rev"] * r)
            r = follow_feed(raw, "shares")
            split = finite(got.get("shares")) and not 0.625 <= got["shares"] / c["shares"] <= 1.6
            if "shares" in got and not split:
                if abs(r - 1) > CHECKED_SHARES:
                    out_of_range.append(f"{c['t']} share count changed {r - 1:+.1%} in the feed since it was checked")
                    r = 1.0
                got = dict(got, shares=c["shares"] * r)

        for field in ("rev", "shares", "netdebt"):
            v = got.get(field)
            if not finite(v):
                continue
            # Bounds on both sides. Checking only for positive numbers let a
            # hostile 1e12 revenue through, which produced a fair value of
            # $2.4m per share. No company in this library has revenue above
            # $1tn, more than 30bn shares, or net debt beyond $2tn — anything
            # outside those is a data fault, not a business.
            lo, hi = FUNDAMENTAL_BOUNDS[field]
            if not (lo <= v <= hi):
                out_of_range.append(f"{c['t']} {field}={v:,.4g}")
                continue
            # Revenue is derived from a per-share figure times a share count,
            # so an error in either multiplies out. If the fetched number is
            # nowhere near the stored one, trust the stored one.
            if field == "shares" and guard and abs(v / c["shares"] - 1) > CHECKED_SHARES:
                p = ref_px / c["price"] if finite(ref_px) and c.get("price") else 1
                if not 0.6 <= v / c["shares"] * p <= 1.6 or 0.8 < p < 1.25:      # not a split
                    out_of_range.append(f"{c['t']} shares {v:,.3f} vs checked {c['shares']:,.3f}")
                    continue
            if field == "rev" and finite(c.get("rev")) and c["rev"] > 0:
                ratio = v / c["rev"]
                most = 1 + CHECKED_REVENUE if guard else MAX_REVENUE_RATIO
                if ratio > most or ratio < 1 / most:
                    out_of_range.append(
                        f"{c['t']} rev {v:,.1f} vs stored {c['rev']:,.1f}")
                    continue
            c[field] = float(v)
            applied[field] += 1

    if share_fixes:
        print(f"  {len(share_fixes)} share counts corrected "
              f"(ADR share basis or stock split): "
              + ", ".join(share_fixes[:8]))
    if out_of_range:
        # Every one is named: these are the figures someone should check by hand.
        print(f"  rejected {len(out_of_range)} fundamentals as implausible "
              f"(kept the stored value):")
        for x in out_of_range:
            print("    " + x)

    stamp = fund.get("_fetched_at", "unknown")[:10]
    print(f"Applied fundamentals from {stamp}: "
          f"{applied['rev']} revenue, {applied['shares']} share counts, "
          f"{applied['netdebt']} net debt figures")
    n = sum(1 for c in companies if _checked_recently(c))
    print(f"  {n} companies use figures checked against their filings "
          f"(companies/checked.py); the feed only tells those what changed since")


def apply_earnings(companies, meta, today=None):
    """Attach the next and the latest earnings report from earnings.json
    (fetch_earnings.py). A 'next' date already in the past is dropped (the
    feed has not caught up yet), and a 'last' report older than three weeks
    is no longer news. A missing or broken file just means no dates."""
    path = os.path.join(HERE, "earnings.json")
    try:
        with open(path) as f:
            earn = json.load(f)
    except (FileNotFoundError, json.JSONDecodeError, ValueError):
        print("No earnings.json — the earnings calendar will be empty until fetch_earnings.py runs")
        return
    if not isinstance(earn, dict):
        return
    today = today or datetime.date.today()
    iso = today.isoformat()
    cutoff = (today - datetime.timedelta(days=21)).isoformat()
    n = 0
    for c in companies:
        e = earn.get(c["t"])
        if not isinstance(e, dict):
            continue
        keep = {}
        nx, ls = e.get("next"), e.get("last")
        if isinstance(nx, dict) and isinstance(nx.get("d"), str) and nx["d"] >= iso:
            keep["next"] = nx
        if isinstance(ls, dict) and isinstance(ls.get("d"), str) and cutoff <= ls["d"] <= iso:
            keep["last"] = ls
        if isinstance(nx, dict) and isinstance(nx.get("d"), str) and cutoff <= nx["d"] < iso and "last" not in keep:
            keep["last"] = nx          # reported since the last fetch
        if keep:
            c["earn"] = keep
            n += 1
    meta["earn_at"] = str(earn.get("_fetched_at", ""))[:10]
    print(f"Earnings calendar: dates for {n} companies (fetched {meta['earn_at'] or 'unknown'})")


# The risk-free rate every WACC in this library was originally set against.
# Do not change it: it is the historical anchor. The current rate is fetched
# separately, and each company's WACC moves by the difference.
BASE_RISK_FREE = 0.0463

# If the freshest price data is older than this, the site says so
# out loud instead of quietly showing week-old numbers as current.
STALE_WARN_DAYS = 3

# Filled in at build time: the hand-written assumptions, kept so a company
# with a broken recalibration can be reverted rather than published wrong.
ORIGINAL_ASSUMPTIONS = {}

# Guard rails on automatic recalibration. A fetched figure outside these
# bounds is more likely a data problem than a real change, so it is reported
# and ignored rather than applied.
MAX_MARGIN_SHIFT = 0.15      # how far a margin may move in one run

# Absolute plausibility. The relative check above was not enough: a fetched
# margin of 274% moved a long way AND was impossible, but only the movement
# was being tested. Almost no real company sustains a free cash flow margin
# above 55%, and one below -50% is a data fault rather than a business.
MARGIN_FLOOR, MARGIN_CEILING = -0.50, 0.55

# Fetched revenue must be in the same universe as what the model already has.
# Revenue is derived as revenue-per-share x share count, so an error in either
# multiplies. A figure more than this far from the stored value is rejected.
MAX_REVENUE_RATIO = 2.5
MIN_WACC = 0.055
MAX_WACC = 0.180


def current_risk_free():
    """Latest 10-year Treasury yield from the chart history, as a decimal.

    Yahoo quotes ^TNX as the yield times ten, so 43.1 means 4.31%.
    Returns None if unavailable, in which case WACC is left untouched.
    """
    path = os.path.join(HERE, "docs", "history.js")
    try:
        text = open(path).read()
    except FileNotFoundError:
        return None
    prefix = "var FF_HISTORY = "
    if not text.startswith(prefix):
        return None
    try:
        hist = json.loads(text[len(prefix):].rstrip().rstrip(";"))
    except json.JSONDecodeError:
        return None

    entry = hist.get("^TNX")
    if not isinstance(entry, dict) or not entry.get("c"):
        return None
    raw = entry["c"][-1]
    if isinstance(raw, bool) or not isinstance(raw, (int, float)):
        return None
    # The CBOE index is the yield x10 (43.1 = 4.31%), but Yahoo's chart feed
    # has returned it both ways (43.1 and 4.31). Dividing 4.31 by 1000 gave
    # 0.43%, which the bounds check rejected -- silently switching off the
    # WACC recalibration. Read the scale from the number itself.
    rf = raw / 1000.0 if raw > 20 else raw / 100.0
    if 0.005 < rf < 0.12:
        return rf
    print(f"  ^TNX value {raw} does not look like a yield — WACC left unchanged")
    return None


RF_USED = None   # the 10-year yield this build used, shown in the terminal


def recalibrate_model(companies):
    """Update the inputs that drive fair value, from real data.

    Two things happen here, and both are arithmetic rather than judgement:

    1. WACC moves with the risk-free rate. Every discount rate was set against
       a 4.63% ten-year Treasury. When that rate changes, the cost of capital
       changes for everyone. Each company keeps its own risk premium exactly
       as written -- only the common base moves -- so the relative ranking
       between companies is untouched.

    2. The starting free cash flow margin is rebased to what the company is
       actually earning, using the revenue and free cash flow that
       fetch_fundamentals.py pulls. A model whose starting point drifted away
       from reality is stale no matter how good the original thinking was.

    What is deliberately NOT touched: the five-year growth path, the year-five
    margin target, and the terminal growth rate. Those are forecasts, not
    measurements. No feed can produce them and they should change when the
    analyst revisits a company, not when a number moves.
    """
    global RF_USED
    rf_now = current_risk_free()
    RF_USED = rf_now
    wacc_moved = margin_moved = 0
    rejected = []

    # --- 1. WACC follows the risk-free rate -----------------------------
    if rf_now is not None:
        delta = rf_now - BASE_RISK_FREE
        if abs(delta) >= 0.0005:          # ignore noise below 5 basis points
            for c in companies:
                new = c["wacc"] + delta
                if not (MIN_WACC <= new <= MAX_WACC):
                    rejected.append(f"{c['t']} wacc {new:.3f} out of bounds")
                    continue
                if new <= c["tg"] + 0.005:   # discount rate must exceed growth
                    rejected.append(f"{c['t']} wacc would fall below terminal growth")
                    continue
                c["wacc"] = round(new, 5)
                wacc_moved += 1
            print(f"Risk-free rate {BASE_RISK_FREE*100:.2f}% -> {rf_now*100:.2f}% "
                  f"({delta*10000:+.0f} bp): repriced {wacc_moved} WACCs")
        else:
            print(f"Risk-free rate unchanged at {rf_now*100:.2f}% — WACC untouched")
    else:
        print("No Treasury yield available — WACC left at stored values")

    # --- 2. Rebase the starting margin to actuals ------------------------
    try:
        fund = json.load(open(os.path.join(HERE, "fundamentals.json")))
    except (FileNotFoundError, json.JSONDecodeError, ValueError):
        fund = {}
    if not isinstance(fund, dict):
        fund = {}

    import feed_currency
    fx = feed_currency.rates()
    big_moves, implausible = [], []
    for c in companies:
        got = fund.get(c["t"])
        if not isinstance(got, dict) or c.get("ri") or c.get("_way") == "keep" or c["sec"] == "realestate":
            continue
        base = got.get("base") if follow_feed(got, "rev") != 1.0 else None
        raw_rev, raw_fcf = got.get("rev"), got.get("fcf")
        got = feed_currency.fix(c["t"], got, c, fx)
        rev, fcf = got.get("rev"), got.get("fcf")
        if not (finite(rev) and finite(fcf)) or rev <= 0:
            continue
        actual = fcf / rev
        if _checked_recently(c):
            # The margin came from the filings. Move it only by as much as the
            # feed's own margin has moved since (see follow_feed).
            if not base or not finite(base.get("fcf")) or not finite(raw_rev) or raw_rev <= 0:
                continue
            step = raw_fcf / raw_rev - base["fcf"] / base["rev"]
            if abs(step) > CHECKED_MARGIN:
                big_moves.append(f"{c['t']:6s} margin moved {step:+.1%} in the feed since it was checked")
                continue
            actual = c["m0"] + step
        # Impossible on its face, regardless of how far it moved.
        if not (MARGIN_FLOOR <= actual <= MARGIN_CEILING):
            implausible.append(f"{c['t']:6s} implied margin {actual:>8.1%}")
            continue
        # A company modelled as profitable that reports a negative margin is
        # usually a one-off or a data artefact. Report it, do not act on it.
        if actual <= 0 < c["m0"]:
            rejected.append(f"{c['t']} actual margin {actual:.1%} is negative")
            continue
        shift = actual - c["m0"]
        # For thin-margin businesses a 15pp move is not a refinement, it is a
        # different company. Scale the tolerance to the margin itself.
        tolerance = MAX_MARGIN_SHIFT
        if 0 < c["m0"] < 0.10:
            tolerance = max(0.01, c["m0"] * 0.75)
        if _checked_recently(c):
            tolerance = min(tolerance, max(0.03, abs(c["m0"]) * 0.3))
        if abs(shift) > tolerance:
            big_moves.append(f"{c['t']:6s} modelled {c['m0']:>6.1%} -> actual {actual:>6.1%}")
            continue
        if abs(shift) < 0.002:
            continue
        c["m0"] = round(actual, 4)
        # Keep the year-five target above the new starting point if the
        # original model assumed expansion; do not silently invert the thesis.
        if c["m1"] < c["m0"] and c.get("_way") != "norm":
            c["m1"] = round(c["m0"], 4)
        margin_moved += 1

    if margin_moved:
        print(f"Rebased {margin_moved} starting margins to reported free cash flow")
    if implausible:
        print(f"  {len(implausible)} implied margins were outside "
              f"{MARGIN_FLOOR:.0%} to {MARGIN_CEILING:.0%} and were rejected as "
              f"impossible (the revenue feed is unreliable for these):")
        for x in implausible[:10]:
            print("    " + x)
        if len(implausible) > 10:
            print(f"    ... and {len(implausible)-10} more")
    if big_moves:
        print(f"  {len(big_moves)} margins moved more than "
              f"{MAX_MARGIN_SHIFT:.0%} and were NOT applied — review by hand:")
        for b in big_moves[:12]:
            print("    " + b)
        if len(big_moves) > 12:
            print(f"    ... and {len(big_moves)-12} more")
    if rejected:
        print(f"  {len(rejected)} recalibrations rejected by guard rails")

    return {"wacc": wacc_moved, "margin": margin_moved}


# --- forecast recalibration bounds -----------------------------------------
# Every one of these exists because an unbounded automatic model will happily
# extrapolate a single odd quarter into a decade of nonsense.
# Year-one growth band. The original 60% ceiling was far too permissive:
# the feed reported JPMorgan growing 109% and Royal Bank 135%, which is not
# something large banks do. Clamping those to 60% still published a fiction.
# Anything above this is now REJECTED rather than clamped, because a number
# that wrong is not a signal worth partially trusting.
G1_MIN, G1_MAX = -0.25, 0.45
G1_REJECT_ABOVE = 0.60            # beyond this the datum is discarded entirely
G1_MAX_STEP = 0.20                # how far year-one growth may move in one run
FADE_FLOOR = 0.02                 # growth never fades below this by year five
M1_MAX_EXPANSION = 0.08           # margin may be forecast to expand by 8pp, no more
MIN_FORECAST_YEARS = 5
ECONOMY_GROWTH = 0.045            # long-run growth of the economy, inflation included
NEW_MAX_STEP = 0.06               # tighter step for forecasts written in December 2026


def _new_companies(_c={}):
    if not _c:
        from companies.expansion9 import EXPANSION9
        from companies.expansion10 import EXPANSION10
        from companies.expansion11 import EXPANSION11
        from companies.expansion12 import EXPANSION12
        from companies.expansion13 import EXPANSION13
        from companies.expansion14 import EXPANSION14
        _c["t"] = {c["t"] for c in EXPANSION9 + EXPANSION10 + EXPANSION11
                   + EXPANSION12 + EXPANSION13 + EXPANSION14}
    return _c["t"]


def _pinned():
    from feed_currency import MARGIN_PIN
    return MARGIN_PIN


INTEREST_RATE = 0.045        # average rate companies pay on what they owe
TAX_RATE = 0.21              # interest is tax-deductible; property trusts pay no tax
STOCK_PAY_HIGH = 0.10        # the part above this share of sales halves by year five


def owner_cash(c):
    """Turn reported free cash flow into the cash flow the DCF should value.

    Two corrections, both arithmetic:

    1. Interest is added back. Reported free cash flow is what is left AFTER
       paying interest. The model then subtracts the whole debt from the value,
       so without this the debt would be charged twice. A company with net cash
       loses the interest it earns, because the cash itself is added at the end.
       net debt x 4.5% x (1 - 21% tax) / revenue.

    2. Pay in shares is taken off. Free cash flow leaves it out because no
       cash moves, but the owners pay for it, through dilution or through the
       buybacks that hide it. We hold the share count flat, so the cost has to
       show up here.

    Banks, insurers and regulated utilities are valued on book value and are
    not touched. Returns a changed copy; c["br"] keeps the steps so the site
    can show them.
    """
    if c.get("ri") or not c.get("rev"):
        return c
    from companies.stock_pay import STOCK_PAY
    out = dict(c)
    rev = c["rev"]
    tax = 0.0 if c["sec"] == "realestate" else TAX_RATE
    grow = 1.0
    for g in c["growth"]:
        grow *= 1 + g
    from companies.checked import INTEREST_ON
    i0 = INTEREST_ON.get(c["t"], c["netdebt"]) * INTEREST_RATE * (1 - tax) / rev
    i0 = max(-0.15, min(0.30, i0))
    i5 = i0 / grow if grow > 0 else i0
    s0 = min(STOCK_PAY.get(c["t"], 0) / 1000.0 / rev, 0.45)
    s5 = s0 if s0 <= STOCK_PAY_HIGH else STOCK_PAY_HIGH + (s0 - STOCK_PAY_HIGH) / 2
    br = {"rep": round(c["m0"], 4), "int": round(i0, 4), "sbc": round(s0, 4)}
    act = c.get("_reported")
    if act is not None and abs(act - c["m0"]) > 0.0005:
        br["act"] = round(act, 4)
    if c.get("_way"):
        br["way"] = c["_way"]
        if c.get("_why"):
            br["why"] = c["_why"]
        if c["_way"] == "norm":
            br["norm"] = c["m1"]
    out["br"] = br
    out["m0"] = round(c["m0"] + i0 - s0, 4)
    out["m1"] = round(c["m1"] + i5 - s5, 4)
    out["_glide"] = (i5 - i0) - (s5 - s0)
    return out


def sector_long_growth(companies):
    """Median observed long-run growth per sector, used to shape the fade.

    Anchoring the tail of the forecast to what a sector actually does is more
    defensible than picking a number, and it updates itself as the data does.
    """
    buckets = {}
    for c in companies:
        g = c.get("_growth_long")
        if finite(g) and -0.2 < g < 0.6:
            buckets.setdefault(c["sec"], []).append(g)
    out = {}
    for sec, vals in buckets.items():
        vals.sort()
        med = vals[len(vals) // 2] if len(vals) % 2 else \
              (vals[len(vals) // 2 - 1] + vals[len(vals) // 2]) / 2
        out[sec] = max(FADE_FLOOR, min(0.18, med))
    return out


def recalibrate_forecasts(companies):
    """Rebuild the five-year growth path and margin target from observed data.

    THE RULE, stated once so it can be checked:

      Year one growth  = the company's actual trailing revenue growth, clamped
                         to a sane band and limited in how far it may move from
                         the previous assumption in a single run.

      Years two to five = a smooth geometric fade from year one toward the
                         median long-run growth of that company's sector.

      Year five margin = current margin plus a bounded convergence toward the
                         sector median margin, so a company earning far below
                         its peers is assumed to close part of the gap, and one
                         earning far above is assumed to give some back.

    This makes the library systematic rather than hand-tuned. That is a real
    trade: it is consistent and reproducible across every company, and it
    cannot capture a company-specific insight that the numbers do not yet
    show. The thesis and risk sections carry that judgement instead.
    """
    try:
        fund = json.load(open(os.path.join(HERE, "fundamentals.json")))
    except (FileNotFoundError, json.JSONDecodeError, ValueError):
        fund = None
    if not isinstance(fund, dict):
        print("No usable fundamentals.json — forecasts left at stored values")
        return {"growth": 0, "margin": 0}

    # stash fetched long-run growth so sector medians can be computed
    for c in companies:
        got = fund.get(c["t"])
        if isinstance(got, dict):
            c["_growth_long"] = got.get("growth_long")

    # Energy and materials companies sell at a world price. Their growth in a
    # boom year says where the price went, not how fast the business grows, and
    # fading it over five years had Exxon growing 19% falling to 11%. They keep
    # the forecast written in companies/*.py, which assumes prices normalise,
    # as the sector note on the site says.
    written = {c["t"] for c in companies if c["sec"] in WRITTEN_SECTORS}

    sector_g = sector_long_growth(companies)

    # sector median current margin, for the year-five target
    m_buckets = {}
    for c in companies:
        if not c.get("ri") or c["sec"] == "financials":
            m_buckets.setdefault(c["sec"], []).append(c["m0"])
    sector_m = {}
    for sec, vals in m_buckets.items():
        vals.sort()
        sector_m[sec] = vals[len(vals) // 2] if len(vals) % 2 else \
                        (vals[len(vals) // 2 - 1] + vals[len(vals) // 2]) / 2

    grown = margined = 0
    clamped, discarded = [], []

    for c in companies:
        got = fund.get(c["t"])
        if not isinstance(got, dict) or c["t"] in written:
            continue

        # ---- growth path -------------------------------------------------
        g_actual = got.get("growth_ttm")
        # Banks, insurers and regulated utilities are valued on their equity,
        # and the feed counts a bank's income one way one year and another the
        # next (Truist +58%, HDFC Bank +47%). They keep the written growth.
        if c.get("_fixed_growth") or c.get("ri"):
            g_actual = None
        if finite(g_actual) and abs(g_actual) > G1_REJECT_ABOVE:
            # Not a real growth rate. Keep the stored assumption.
            discarded.append(f"{c['t']:6s} reported growth {g_actual:>8.1%}")
            g_actual = None
        if finite(g_actual):
            old_g1 = c["growth"][0]
            g1 = max(G1_MIN, min(G1_MAX, g_actual))
            if abs(g1 - g_actual) > 0.001:
                clamped.append(f"{c['t']:6s} growth {g_actual:>7.1%} clamped to {g1:>6.1%}")
            # do not let one print swing the whole forecast
            step = NEW_MAX_STEP if c["t"] in _new_companies() else G1_MAX_STEP
            if g1 - old_g1 > step:
                g1 = old_g1 + step
            elif old_g1 - g1 > step:
                g1 = old_g1 - step

            # Fast growth fades: halfway to the economy's own growth by year
            # five, and never far above what this company has managed itself.
            target = (sector_g.get(c["sec"], 0.05) + ECONOMY_GROWTH) / 2
            own = got.get("growth_long")
            if finite(own) and own > 0:                 # negative: it sold a division
                target = min(target, max(own + 0.02, 0.03))
            if g1 > 0.08:
                target = min(target, 0.75 * g1)
            target = max(FADE_FLOOR, min(g1, target))   # never fade upward
            path = []
            for yr in range(MIN_FORECAST_YEARS):
                # geometric glide from g1 to target across the five years
                w = yr / (MIN_FORECAST_YEARS - 1)
                path.append(round(g1 * (1 - w) + target * w, 4))
            if path != c["growth"]:
                c["growth"] = path
                grown += 1

        # ---- year-five margin target -------------------------------------
        if c.get("ri") or c.get("_way") or c["t"] in _pinned():
            continue
        peer_m = sector_m.get(c["sec"], c["m0"])
        gap = peer_m - c["m0"]
        # Close a third of the gap to the sector, bounded either way.
        move = max(-M1_MAX_EXPANSION, min(M1_MAX_EXPANSION, gap / 3.0))
        # A drug distributor or a grocer earning 2% does not turn into a drug
        # maker because they share a sector page, and the frontier group has no
        # typical margin at all.
        rep = (c.get("br") or {}).get("rep", c["m0"])
        if 0 < rep < 0.10 and peer_m > 2.5 * c["m0"]:
            move = 0.0
        if c["sec"] == "frontier":
            move = c["m1"] - c["m0"] - c.get("_glide", 0.0)

        # Thin-margin businesses need a much tighter bound. A health insurer
        # or drug distributor earns ~2% on enormous revenue, so moving its
        # margin by even two points multiplies free cash flow several times
        # over and produces a fair value implying +500% upside. The absolute
        # bound has to scale with the starting margin, not sit at a flat 8pp.
        if 0 < c["m0"] < 0.10:
            cap = max(0.004, c["m0"] * 0.35)   # at most a third of the margin
            move = max(-cap, min(cap, move))

        # Interest is a fixed bill, so its share of a growing revenue shrinks;
        # a very high stock-pay bill is assumed to come down (see owner_cash).
        new_m1 = round(c["m0"] + move + c.get("_glide", 0.0), 4)
        # a company already earning well should not be forecast into losses
        if new_m1 > 0 and abs(new_m1 - c["m1"]) > 0.002:
            c["m1"] = new_m1
            margined += 1

    for c in companies:
        c.pop("_growth_long", None)

    print(f"Forecasts: {grown} growth paths rebuilt from actual revenue growth, "
          f"{margined} margin targets reset to sector convergence")
    if discarded:
        print(f"  {len(discarded)} reported growth rates exceeded "
              f"{G1_REJECT_ABOVE:.0%} and were discarded as implausible "
              f"(stored assumption kept):")
        for x in discarded[:10]:
            print("    " + x)
        if len(discarded) > 10:
            print(f"    ... and {len(discarded)-10} more")
    if clamped:
        print(f"  {len(clamped)} growth rates fell outside the "
              f"{G1_MIN:.0%} to {G1_MAX:.0%} band and were clamped:")
        for x in clamped[:10]:
            print("    " + x)
        if len(clamped) > 10:
            print(f"    ... and {len(clamped)-10} more")
    return {"growth": grown, "margin": margined}


def validate(companies):
    """Catch the mistakes that are easy to make when adding a new company."""
    errors = []
    seen = {}
    valid_sectors = {s["k"] for s in SECTORS}
    required = ["t", "n", "sec", "price", "shares", "rev", "growth",
                "m0", "m1", "wacc", "tg", "desc", "segs", "bull", "risks"]
    for c in companies:
        t = c.get("t", "<missing ticker>")
        if t in seen:
            errors.append(f"{t}: duplicate ticker")
        seen[t] = True
        for field in required:
            if field not in c or c[field] in (None, "", []):
                errors.append(f"{t}: missing required field '{field}'")
        if c.get("sec") not in valid_sectors:
            errors.append(f"{t}: sector '{c.get('sec')}' is not one of {sorted(valid_sectors)}")
        if len(c.get("growth", [])) != 5:
            errors.append(f"{t}: 'growth' must have exactly 5 values, got {len(c.get('growth', []))}")
        if c.get("price", 0) <= 0:
            errors.append(f"{t}: price must be positive")
        if c.get("shares", 0) <= 0:
            errors.append(f"{t}: shares must be positive")
        if c.get("wacc", 0) <= c.get("tg", 0):
            errors.append(f"{t}: wacc ({c.get('wacc')}) must exceed terminal growth ({c.get('tg')})")
        segs = c.get("segs", [])
        total = sum(s[1] for s in segs)
        if segs and not (90 <= total <= 110):
            errors.append(f"{t}: revenue segments sum to {total}%, expected ~100%")
        if len(c.get("bull", [])) < 2 or len(c.get("risks", [])) < 2:
            errors.append(f"{t}: needs at least 2 thesis points and 2 risks")
        r = c.get("ri")
        if r is not None:
            if not (isinstance(r, dict) and r.get("kind") in ("bank", "insurer", "utility")):
                errors.append(f"{t}: bank inputs need kind 'bank', 'insurer' or 'utility'")
            else:
                if not (0 < r.get("bv", 0) < 2000):
                    errors.append(f"{t}: book value {r.get('bv')} ($B) is out of range")
                for k, lo, hi in (("roe0", -0.30, 0.60), ("roe1", -0.10, 0.45), ("pay", 0.0, 1.0)):
                    v = r.get(k)
                    if not isinstance(v, (int, float)) or not (lo <= v <= hi):
                        errors.append(f"{t}: bank input {k}={v} should be between {lo} and {hi}")
    return errors


# Shares that genuinely trade above $900 (no split pending): the warning
# below would only be noise for these.
HIGH_PRICED = {"BKNG", "ASML", "MELI", "AZO", "FICO", "RMS", "CSU", "ADYEN", "RHM",
               "LONN", "MUV2", "GS", "BLK", "NVR", "MTD", "EQIX", "GWW", "TDG", "LLY", "KLAC", "MPWR",
               "FCNCA", "MKL", "MCK", "REGN", "SNDK"}


def warn_implausible(companies):
    """Flag figures that are probably wrong rather than merely surprising.

    Prices self-correct from the daily feed, but share counts do not — so a
    stock split silently doubles the market cap and every multiple built on
    it. These warnings do not stop the build; they make bad inputs visible
    instead of letting them sit on the live site.
    """
    warnings = []
    for c in companies:
        mcap = c["price"] * c["shares"]          # $B
        if mcap > 6000:
            warnings.append(f"{c['t']}: market cap ${mcap/1000:.2f}T looks too high "
                            f"(${c['price']:,.2f} x {c['shares']:.3f}B shares) "
                            f"— check for a stock split")
        if mcap < 8:
            warnings.append(f"{c['t']}: market cap ${mcap:.1f}B looks too low "
                            f"for a large-cap library — check price and share count")
        # Post-split, very few large caps trade above $900. A high price here
        # is the single best signal that a split happened and the stored share
        # count was never updated to match.
        if c["price"] > 900 and c["t"] not in HIGH_PRICED:
            warnings.append(f"{c['t']:6s} ${c['price']:>9,.2f}  "
                            f"mcap ${mcap:>7,.0f}B  — high price, verify not pre-split")
    return warnings


TRACK_RECORD_PATH = os.path.join(HERE, "docs", "track-record.js")


# The website loads in two layers. docs/data.js carries what every list,
# table, map and chart needs for all companies at once (names, prices, fair
# values, ratings, the core assumptions) and is small enough to open fast on a
# phone. The long write-ups and full model tables live in docs/company/_data/
# (inside docs/company so the daily update already commits them): one small
# file per company, fetched when that company's page opens, plus d/all.js with
# everything for the pages that need every company in full (the terminal, the
# Daily Ten, Compare). Splitting cut the first download by about 80%.
DETAIL_FIELDS = ("mx", "model", "desc", "news", "grid", "bull", "risks",
                 "erm", "street", "cat", "segs", "dcf")
# What the lists need from the multiples model; the rest of it is detail.
MX_SUMMARY = ("fv", "fv_bear", "fv_bull", "upside", "up_bear", "up_bull",
              "rating", "kind", "basis", "sales_only")


def detail_file_name(ticker):
    """Ticker -> file name under docs/company/_data/. Tickers are letters, digits, '.' and
    '-'; anything else is replaced so the name is always URL-safe."""
    return "".join(ch if ch.isalnum() or ch in ".-" else "_" for ch in ticker) + ".js"


def split_company(c):
    """(core, detail) for one company. Core keeps the first model year: the
    multiples on other companies' pages use every peer's year-one forecast."""
    core = {k: v for k, v in c.items() if k not in DETAIL_FIELDS and k != "ipo"}
    if core.get("ck"):
        from companies.checked import LATEST_ON
        core["ck"] = 2 if core["ck"] == LATEST_ON else 1      # the days are in meta.ck and meta.ck2
    detail = {k: c[k] for k in DETAIL_FIELDS if k in c}
    if c.get("mx"):
        core["mx"] = {k: c["mx"][k] for k in MX_SUMMARY if k in c["mx"]}
    if c.get("model"):
        # multiples.js reads only these two from other companies
        core["model"] = [{k: r[k] for k in ("rev", "fcf")} for r in c["model"][:1]]
    return core, detail


def price_moves(series):
    """1-day, 1-month and 1-year price change from a history series, with the
    same rules the market map used when it read the full history in the
    browser (valid closes only; a month needs 22 sessions, a year 121)."""
    closes = [v for v in (series or {}).get("c", [])
              if isinstance(v, (int, float)) and v > 0 and v == v and v != float("inf")]
    n = len(closes)
    if n < 2:
        return None
    last = closes[-1]
    mv = {"d1": round(last / closes[-2] - 1, 5)}
    if n > 21:
        mv["m1"] = round(last / closes[-22] - 1, 5)
    if n > 120:
        mv["y1"] = round(last / closes[0] - 1, 5)
    return mv


def change_over_one(series, price):
    """The terminal's 1-day change (FF_TERM_CORE.changeOver with one session),
    so the homepage teaser can show it without every company's history."""
    a = (series or {}).get("c") or []
    if not a or not price:
        return None
    last = a[-1]
    try:
        fresh = abs(last / price - 1) < 0.0005
    except (TypeError, ZeroDivisionError):
        return None
    i = len(a) - 1 - (1 if fresh else 0)
    if i < 0 or not (isinstance(a[i], (int, float)) and a[i] > 0):
        return None
    return round(price / a[i] - 1, 5)


def composite_index(companies, hist, keep=120):
    """The FreeFlow index (FF_TERM_CORE.composite): every company with a dated
    history, weighted by today's market value, each rebased to its last close;
    the whole series starts at 100. The last `keep` values, for the homepage."""
    import datetime as _dt
    series, start = [], None
    for c in companies:
        h = hist.get(c["t"])
        if not h or not isinstance(h.get("c"), list) or not h["c"] or not isinstance(h.get("d"), list) or len(h["d"]) != len(h["c"]):
            continue
        try:
            frm = _dt.date.fromisoformat(h["from"]).toordinal()
        except Exception:
            continue
        series.append((c, h, frm))
    if not series:
        return None
    axis = sorted({frm + d for _, h, frm in series for d in h["d"]})
    total = sum(c.get("mcap") or 0 for c, _, _ in series)
    if not total:
        return None
    val = [0.0] * len(axis)
    for c, h, frm in series:
        w = (c.get("mcap") or 0) / total
        a = h["c"]
        last = a[-1]
        if not (isinstance(last, (int, float)) and last > 0) or not w:
            continue
        j, cur = 0, a[0]
        for i, day in enumerate(axis):
            while j < len(h["d"]) and frm + h["d"][j] <= day:
                cur = a[j]
                j += 1
            val[i] += w * (cur / last)
    base = val[0] or 1
    return [round(x / base * 100, 4) for x in val][-keep:]


def write_site_data(docs, data):
    core = dict(data)
    core["companies"] = []
    details = {}
    # Price history: each company's series travels with its detail file; the
    # market series (indices, rates, currencies, commodities) every page shows
    # go in one small file. docs/history.js itself stays the stored record
    # that fetch_history.py extends each day; the site no longer loads it.
    hist = _load_history_file()
    tickers = {c["t"] for c in data["companies"]}
    for c in data["companies"]:
        k, d = split_company(c)
        if c["t"] in hist:
            d["h"] = hist[c["t"]]
            mv = price_moves(hist[c["t"]]) or {}
            c1 = change_over_one(hist[c["t"]], c.get("price"))
            if c1 is not None:
                mv["c1"] = c1
            if mv:
                k["mv"] = mv
        core["companies"].append(k)
        details[c["t"]] = d
    core.setdefault("meta", {})["split"] = 1
    ffi = composite_index(data["companies"], hist)
    if ffi:
        core["ffi"] = ffi
    with open(os.path.join(docs, "data.js"), "w") as f:
        f.write("const FF_DATA = ")
        json.dump(core, f, separators=(",", ":"))
        f.write(";\n")
    ddir = os.path.join(docs, "company", "_data")
    os.makedirs(ddir, exist_ok=True)
    keep = {"all.js", "brief.js"}
    for t, d in details.items():
        name = detail_file_name(t)
        keep.add(name)
        with open(os.path.join(ddir, name), "w") as f:
            f.write("FFD_IN(")
            json.dump({t: d}, f, separators=(",", ":"))
            f.write(");\n")
    with open(os.path.join(ddir, "all.js"), "w") as f:
        f.write("FFD_IN(")
        json.dump(details, f, separators=(",", ":"))
        f.write(");\n")
    markets = {k: v for k, v in hist.items() if k not in tickers}
    keep.add("markets.js")
    with open(os.path.join(ddir, "markets.js"), "w") as f:
        f.write("var FF_HISTORY = Object.assign(window.FF_HISTORY || {}, ")
        json.dump(markets, f, separators=(",", ":"))
        f.write(");\n")
    # A company dropped from the library leaves no stale file behind.
    for name in os.listdir(ddir):
        if name.endswith(".js") and name not in keep:
            os.remove(os.path.join(ddir, name))


def load_site_data(docs=None):
    """The published data with every company's detail merged back in: what
    the browser has once a page has loaded everything. For tests and audits."""
    docs = docs or os.path.join(HERE, "docs")
    txt = open(os.path.join(docs, "data.js")).read()
    data = json.loads(txt[len("const FF_DATA = "):].rstrip().rstrip(";"))
    allp = os.path.join(docs, "company", "_data", "all.js")
    if os.path.exists(allp):
        a = open(allp).read()
        det = json.loads(a[a.index("(") + 1:a.rindex(")")])
        for c in data["companies"]:
            c.update(det.get(c["t"], {}))
            c.pop("h", None)
    return data


def log_rating_changes(old_data_path, new_companies, revision=False):
    """Compare new ratings against the currently-live data.js and log any
    that changed to track-record.json, with today's date and both prices.

    This is the entire track record: no backfilled history, because none
    was ever recorded. It starts at zero entries and only ever grows real
    ones, which is the only version of "track record" that means anything
    on a site whose whole argument is not fabricating data.
    """
    try:
        old_text = open(old_data_path).read()
        old_data = json.loads(old_text[len("const FF_DATA = "):].rstrip().rstrip(";"))
        old_ratings = {c["t"]: (c["rating"], c["price"]) for c in old_data["companies"]}
    except (FileNotFoundError, json.JSONDecodeError, KeyError):
        old_ratings = {}   # first run ever — nothing to diff against yet

    # The file is JavaScript ("var FF_TRACK_RECORD = [...];"), not bare JSON.
    # Reading it with json.load always failed, so every new rating change
    # silently replaced the whole log instead of adding to it.
    try:
        text = open(TRACK_RECORD_PATH).read().strip()
        prefix = "var FF_TRACK_RECORD = "
        if text.startswith(prefix):
            text = text[len(prefix):]
        log = json.loads(text.rstrip(";"))
        if not isinstance(log, list):
            log = []
    except (FileNotFoundError, json.JSONDecodeError):
        log = []

    today = time.strftime("%Y-%m-%d")
    added = 0
    fresh = []
    for c in new_companies:
        prev = old_ratings.get(c["t"])
        if prev is None or prev[0] == c["rating"]:
            continue   # new company, or no change — nothing to log
        log.append({
            "date": today, "ticker": c["t"], "name": c["n"],
            "from": prev[0], "to": c["rating"],
            "price_then": prev[1], "price_now": c["price"],
            "fv": c["fv"],
            # The day the model itself is revised, a new rating is a correction
            # and not a call on the market. The site labels it as one.
            **({"rev": 1} if revision else {}),
        })
        fresh.append(log[-1])
        added += 1

    if added:
        log = log[-3000:]   # cap growth; oldest entries are the least useful
        # Written as `var X = [...]`, not bare JSON. A <script src> tag runs
        # its contents as JavaScript -- a bare JSON array is technically
        # legal JS (an unused expression) and loads with no error, but never
        # assigns to anything. Confirmed this in the browser: the page
        # showed zero rows with real data sitting in the file. Same fix
        # data.js and history.js already use.
        with open(TRACK_RECORD_PATH, "w") as f:
            f.write("var FF_TRACK_RECORD = ")
            json.dump(log, f, separators=(",", ":"))
            f.write(";\n")
        print(f"Track record: {added} rating change(s) logged for {today}")
    return fresh


def main():
    companies = load_companies()
    print(f"Loaded {len(companies)} companies")

    errors = validate(companies)
    if errors:
        print(f"\n{len(errors)} validation error(s) — fix these before the site will build:\n")
        for e in errors:
            print(f"  - {e}")
        return 1

    for w in warn_implausible(companies):
        print(f"  warning: {w}")

    # Snapshot the hand-written assumptions before anything touches them, so
    # a company whose recalibration produces nonsense can fall back to them.
    global ORIGINAL_ASSUMPTIONS
    ORIGINAL_ASSUMPTIONS = {
        c["t"]: {"growth": list(c["growth"]), "m0": c["m0"], "m1": c["m1"],
                 "wacc": c["wacc"], "tg": c["tg"], "rev": c["rev"],
                 "shares": c["shares"], "netdebt": c["netdebt"]}
        for c in companies
    }

    apply_fundamentals(companies)
    recalibrate_model(companies)
    from feed_currency import MARGIN_PIN, MERGER
    for c in companies:
        if c["t"] in MARGIN_PIN and "_way" not in c or c["t"] in ("T", "VZ", "CMCSA"):
            c["m0"], c["m1"] = MARGIN_PIN[c["t"]]
    # From here on the margins are the cash flow the model values: before
    # interest, after pay in shares.
    companies = [owner_cash(c) for c in companies]
    recalibrate_forecasts(companies)
    for c in companies:
        if c["t"] in MERGER:
            c["growth"] = list(ORIGINAL_ASSUMPTIONS[c["t"]]["growth"])
    apply_live_prices(companies)
    check_price_chart_agreement(companies)
    meta = dict(META)
    stamp_date(meta, companies)

    # Last line of defence. If anything above let a bad number through, stop
    # here rather than publishing a nan fair value.
    # Last line of defence. Rather than failing the whole run, drop any company
    # whose inputs are unusable and carry on — one bad feed entry should not
    # take the site down, but it must never be published either.
    clean, dropped = [], []
    for c in companies:
        bad = None
        for k in ("price", "shares", "rev", "netdebt", "m0", "m1", "wacc", "tg"):
            if not finite(c.get(k)):
                bad = f"{k}={c.get(k)!r}"
                break
        if bad is None and not all(finite(g) for g in c.get("growth", [])):
            bad = "growth path"
        if bad:
            dropped.append(f"{c['t']} ({bad})")
        else:
            clean.append(c)
    if dropped:
        print(f"  DROPPED {len(dropped)} companies with unusable inputs: "
              + ", ".join(dropped[:8]) + (" ..." if len(dropped) > 8 else ""))
        print("  These are excluded from the site rather than published wrong.")
    companies = clean
    for c in companies:                      # working notes, not for the site
        for k in ("_way", "_why", "_reported", "_fixed_growth", "_glide", "_growth_long"):
            c.pop(k, None)
    if not companies:
        print("No companies survived validation — refusing to overwrite data.js")
        return 1

    # ---- final output sanity gate ------------------------------------
    # Whatever survived the input checks, a fair value implying several
    # thousand percent upside is not a research finding, it is a broken
    # input. Rebuild those companies from their stored assumptions rather
    # than publishing the number.
    from engine import build as _build
    out, reverted, unresolved = [], [], []
    for c in companies:
        row = _build(c)
        # A negative fair value is a legitimate result when a company's debt
        # exceeds the present value of its cash flows. The site already renders
        # those as "N/M" rather than a negative price, so they must not be
        # caught by a gate meant for broken inputs.
        legitimately_negative = row.get("fv", 0) <= 0
        implausible = (not finite(row.get("upside"))
                       or (not legitimately_negative
                           and not (-0.98 <= row["upside"] <= 3.0)))
        if implausible:
            original = ORIGINAL_ASSUMPTIONS.get(c["t"])
            if original:
                fixed = dict(c)
                fixed.update(original)
                fixed = owner_cash(fixed)
                fixed.pop("_glide", None)
                candidate = _build(fixed)
                if finite(candidate.get("upside")) and -0.98 <= candidate["upside"] <= 3.0:
                    reverted.append(f"{c['t']} ({row['upside']*100:+,.0f}%)")
                    out.append(candidate)
                    continue
            # Stored assumptions are also extreme. That is a data quality
            # problem with this company's inputs, not a reason to make it
            # vanish. Dropping it silently changed the site's company count
            # without explanation, which is worse than publishing a figure
            # with a known caveat. Publish the analyst's own numbers and shout
            # about it in the log instead.
            fixed = owner_cash(dict(c, **(original or {})))
            fixed.pop("_glide", None)
            fallback = _build(fixed)
            unresolved.append(f"{c['t']} ({fallback['upside']*100:+,.0f}%)")
            out.append(fallback)
            continue
        out.append(row)

    if reverted:
        print(f"  REVERTED {len(reverted)} companies whose recalibrated upside was "
              f"implausible (> 300% or < -98%):")
        for r in reverted[:12]:
            print("    " + r)
        if len(reverted) > 12:
            print(f"    ... and {len(reverted)-12} more")
        print("    These use their stored assumptions instead of the fetched data.")

    if unresolved:
        print(f"\n  {len(unresolved)} companies produce implausible upside even from "
              f"their STORED assumptions — an input is probably wrong:")
        for u in unresolved:
            print("    " + u)
        print("    They are still published (the count must never change silently),")
        print("    but their share count, revenue or margin needs checking by hand.")

    # sector aggregates + peer sets, used by the sector pages and comps tables
    sectors = [dict(s) for s in SECTORS]
    for s in sectors:
        peers = [c for c in out if c["sec"] == s["k"]]
        if not peers:
            print(f"  warning: sector '{s['k']}' has no companies")
            s.update(count=0, mcap=0, med_ev_sales=0, med_ev_fcf=0)
            continue
        evs = sorted(p["ev_sales"] for p in peers)
        evf = sorted(p["ev_fcf"] for p in peers if 0 < p["ev_fcf"] < 400)
        s["med_ev_sales"] = round(statistics.median(evs), 2)
        s["med_ev_fcf"] = round(statistics.median(evf), 1) if evf else 0
        s["count"] = len(peers)
        s["mcap"] = round(sum(p["mcap"] for p in peers) / 1000, 2)
        for p in peers:
            p["peers"] = [q["t"] for q in peers if q["t"] != p["t"]][:8]
            p["prem_sales"] = (round(p["ev_sales"] / s["med_ev_sales"] - 1, 3)
                               if s["med_ev_sales"] else 0)
            # Rule of 40: revenue growth + FCF margin. A rough health check
            # borrowed from software investing -- above 40 usually means growth
            # and profitability are in a sensible balance. Less meaningful for
            # banks and commodity producers, which is flagged in the UI.
            p["rule40"] = round((p["cagr5"] + p["m0"]) * 100, 1)
            # Leverage: years of current free cash flow needed to clear net
            # debt. Negative means the company holds net cash.
            p["nd_fcf"] = (round(p["netdebt"] / p["ttm_fcf"], 1)
                           if p["ttm_fcf"] > 0 else None)
            p["nd_ev"] = round(p["netdebt"] / p["ev_now"], 3) if p["ev_now"] else 0
            # How much of the DCF value sits beyond the explicit forecast.
            p["tv_pct"] = round(p["dcf"]["tv_share"] * 100, 1)

        # Percentile rank within the sector, 0 = lowest, 100 = highest.
        for metric in ("ev_sales", "ev_fcf", "fcf_yield", "cagr5", "m0",
                       "upside", "rule40"):
            vals = [p[metric] for p in peers
                    if isinstance(p.get(metric), (int, float))]
            for p in peers:
                v = p.get(metric)
                p.setdefault("pctl", {})
                if isinstance(v, (int, float)) and len(vals) > 1:
                    below = sum(1 for x in vals if x < v)
                    p["pctl"][metric] = round(below / (len(vals) - 1) * 100)
                else:
                    p["pctl"][metric] = 50

    # Second model: what each company is worth at its closest peers'
    # multiples. Also replaces the comparables list with those peers.
    for c in out:
        # Woodside building its Louisiana plant is the same case, with a target
        # margin written by hand in its company file.
        building = c["sec"] == "energy" and c["m1"] > 2 * c["m0"]
        if ((c.get("br") or {}).get("way") == "norm" or building) and not c.get("ri") and c["m1"] > 0:
            c["nf"] = round(c["rev"] * c["m1"], 4)
    try:
        import multiples
        multiples.apply(out)
    except Exception as e:
        print(f"Multiples model skipped ({type(e).__name__}: {e}) — DCF only")

    # Invariant: the number of companies published must equal the number
    # loaded. The count on the homepage silently fell from 234 to 231 once,
    # because the sanity gate was dropping companies with no announcement.
    # If this ever fires again, it should be loud and unmissable.
    if len(out) != len(companies):
        print(f"\n{'!' * 64}")
        print(f"  COMPANY COUNT CHANGED: loaded {len(companies)}, publishing {len(out)}.")
        print(f"  {len(companies) - len(out)} companies disappeared during the build.")
        print(f"  The site will show the wrong number. This must be fixed.")
        print(f"{'!' * 64}\n")

    meta.update(coverage_stats(out, sectors))
    apply_earnings(out, meta)
    from companies.checked import CHECKED_ON, LATEST_ON
    meta["ck"], meta["ck2"] = CHECKED_ON, LATEST_ON
    meta["n_checked"] = sum(1 for c in out if c.get("ck"))
    meta["rf"] = round(RF_USED if RF_USED is not None else BASE_RISK_FREE, 4)
    data = {"sectors": sectors, "companies": out, "meta": meta}

    docs = os.path.join(HERE, "docs")
    os.makedirs(docs, exist_ok=True)
    target = os.path.join(docs, "data.js")

    # Track record: compare this run's ratings against whatever data.js
    # already exists, BEFORE it gets overwritten below. This is the only
    # honest way to build a track record — there is no stored history of
    # past ratings to backfill, so the log starts empty today and grows one
    # real entry at a time from here on. Never invent a past entry.
    try:
        import fv_history as _fvh
        seen = len((_fvh.load() or {}).get("updates", []))
        revision = 0 < seen < len(_fvh.MODEL_UPDATES)
    except Exception:
        revision = False
    changed = log_rating_changes(target, out, revision)

    # Fair value over time, for the step line on the price charts. Read from
    # the data.js about to be replaced, then carried inside the new one.
    try:
        import fv_history
        hist, note = fv_history.record(out, meta)
        data["fvh"] = hist
        print(note)
    except Exception as e:
        print(f"Fair value history skipped ({type(e).__name__}: {e}) — "
              f"charts show today's fair value only")

    # The daily brief: what moved and what it did to our numbers (News page).
    brief_ = None
    try:
        import brief as daily
        brief_ = daily.make(data, _load_history_file(), changed or [])
        if brief_:
            data["brief"] = {k: brief_[k] for k in ("d", "head", "lines", "top")}
    except Exception as e:
        print(f"Daily brief skipped ({type(e).__name__}: {e})")

    write_site_data(docs, data)
    if brief_:
        daily.write(brief_)
        data["_brief"] = brief_
        print(f"Daily brief for {brief_['d']}: {brief_['head']} "
              f"({len(brief_['fl'])} announcements, {len(brief_['st'])} stories)")
    try:
        import open_data
        open_data.write(docs, data)
    except Exception as e:
        print(f"Open data files skipped ({type(e).__name__}: {e})")

    ratings = {}
    for c in out:
        ratings[c["rating"]] = ratings.get(c["rating"], 0) + 1

    print()
    for s in sectors:
        print(f"  {s['k']:12s} {s['count']:3d} names  ${s['mcap']:7.2f}T  "
              f"med EV/S {s['med_ev_sales']:6.2f}x")
    print(f"\nRatings: {ratings}")
    print(f"Total coverage: ${sum(c['mcap'] for c in out)/1000:.2f}T market cap")
    print(f"\nWrote {target} ({os.path.getsize(target)/1024:.0f} KB)")

    # Static, indexable pages. The app routes on the URL fragment, which search
    # engines treat as a single page — so without these, all 234 write-ups are
    # invisible to anyone searching for a company by name.

    # Preview cards first: the static pages point at them. Pillow missing or a
    # drawing error only costs the pictures on shared links, never the build.
    try:
        try:
            import PIL  # noqa: F401
        except ImportError:
            # On GitHub, install the image library ourselves rather than rely
            # on the workflow file having the install step.
            if os.environ.get("GITHUB_ACTIONS") == "true":
                import subprocess
                subprocess.run([sys.executable, "-m", "pip", "install", "--quiet", "pillow"],
                               check=False, timeout=180)
        import og_cards
        og_cards.generate(data)
    except Exception as e:
        print(f"Preview cards skipped ({type(e).__name__}: {e}) — "
              f"shared links will show text only")
    try:
        import seo_pages
        seo_pages.generate(data)
    except Exception as e:
        # Never let page generation break the data build. The site still works
        # without static pages; it is simply not findable.
        print(f"SEO page generation failed ({type(e).__name__}: {e}) — "
              f"site data is fine, static pages skipped")
    print("Open docs/index.html in a browser to view the site.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
