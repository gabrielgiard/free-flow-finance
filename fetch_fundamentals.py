"""Fetch real company fundamentals from Finnhub into fundamentals.json.

This exists because the revenue, share count and net debt figures in
companies/*.py were originally written by hand. Prices already update
themselves; these did not, which meant the most important inputs to every
valuation were slowly going stale.

Uses two free-tier endpoints per company:
  /stock/profile2  -> shares outstanding, market capitalisation
  /stock/metric    -> revenue per share, cash flow, enterprise value

Two calls per company, and the free tier allows 60 a minute, so all 650
US-listed companies would take half an hour. These numbers change four times a
year, so each run takes only a part of the list: first the companies it has
never fetched, then the ones it has not looked at for longest. Everything
already in fundamentals.json is kept. On Mondays and manual runs it does 300
(about 13 minutes); on other weekdays fetch_prices.py asks for 120 more. Every
company comes round about once a week.

    python fetch_fundamentals.py            # the next 300 companies
    python fetch_fundamentals.py --all      # every company (half an hour)
    python fetch_fundamentals.py --dry-run  # show what would change, write nothing
    python fetch_fundamentals.py --limit 10 # try ten companies first

IMPORTANT: run --dry-run first. It prints every figure the API disagrees with,
so you can see whether the feed is sane before it touches your valuations.
"""

import json
import os
import sys
import time
import urllib.error
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

from build import load_companies                    # noqa: E402
from fetch_prices import FOREIGN, QUOTE_ALIASES     # noqa: E402
from foreign_listings import US_SYMBOL              # noqa: E402

# Local foreign listings (LVMH in Paris, Nestle in Zurich, Samsung in Seoul...)
# are not on Finnhub's free tier, so asking for them only burns calls. US-
# listed ADRs like TCEHY and BYDDY are covered and stay in. This used to import
# SKIP and SYMBOL_MAP from fetch_prices.py, which no longer has them -- the
# import crashed on every run, and the old workflow's "|| echo" hid it, so
# fundamentals had silently stopped updating.
from foreign_listings import FOREIGN_LISTINGS     # noqa: E402
SKIP = {t for t, (ysym, _fx) in FOREIGN.items() if ysym != t} | set(FOREIGN_LISTINGS)
SYMBOL_MAP = dict(US_SYMBOL)

PROFILE = "https://finnhub.io/api/v1/stock/profile2?symbol={}&token={}"
METRIC = "https://finnhub.io/api/v1/stock/metric?symbol={}&metric=all&token={}"

PAUSE = 1.05         # 60 calls/minute allowed; two calls per company
WEEKLY, DAILY = 300, 120        # companies per run: Mondays and by hand; other days
OUT = os.path.join(HERE, "fundamentals.json")

MAX_MINUTES = 16     # a hard stop, so a slow day cannot use up the whole run
STOP_AT = 37         # minutes after GitHub started the run (it is cut off at 45)


def minutes_allowed(started, now=None):
    """How long this step may take. With 1,000 companies a slow day for prices
    leaves less time here, and building and saving the site must always fit."""
    if os.environ.get("GITHUB_ACTIONS") != "true":
        return MAX_MINUTES
    try:                                    # written when the run checked out the code
        begun = os.path.getmtime(os.path.join(HERE, ".git", "config"))
    except OSError:
        return MAX_MINUTES
    used = ((now or time.time()) - begun) / 60 + 1
    return max(0.0, min(MAX_MINUTES, STOP_AT - used)) if 0 <= used < 60 else MAX_MINUTES


# A fetched figure this far from the modelled one is more likely a units
# problem or a bad response than a real correction, so we flag rather than
# apply it. Genuine restatements are rarely 5x.
SANITY_RATIO = 5.0


def get(url):
    try:
        with urllib.request.urlopen(url, timeout=20) as r:
            return json.loads(r.read().decode()), None
    except urllib.error.HTTPError as e:
        return None, f"HTTP {e.code}"
    except Exception as e:
        return None, type(e).__name__


def first_of(d, *keys):
    """Return the first present, usable numeric value among several key names.

    Finnhub's metric names vary by company and have changed over time, so we
    try a few spellings rather than depending on one.
    """
    for k in keys:
        v = d.get(k)
        if isinstance(v, (int, float)) and v != 0:
            return float(v)
    return None


def fundamentals_for(symbol, key):
    """Return a dict of the figures we can extract, plus any notes."""
    out, notes = {}, []

    prof, err = get(PROFILE.format(symbol, key))
    time.sleep(PAUSE)
    if err or not prof:
        return None, err or "empty profile"

    # Finnhub reports shares outstanding in millions; the model uses billions.
    shares_m = first_of(prof, "shareOutstanding")
    if shares_m:
        out["shares"] = round(shares_m / 1000.0, 4)
    # The feed quotes market value in the home currency. Keep which one it is.
    if isinstance(prof.get("currency"), str) and len(prof["currency"]) == 3:
        out["cur"] = prof["currency"]
    mcap_m = first_of(prof, "marketCapitalization")   # also millions
    if mcap_m:
        # Saved so build.py can derive the share count on the same basis as
        # the price (market cap / price). For ADRs the feed's own share count
        # is often in home-market shares, which is a different unit.
        out["mcap"] = round(mcap_m / 1000.0, 2)          # $B

    met, err = get(METRIC.format(symbol, key))
    time.sleep(PAUSE)
    if err or not met:
        return (out or None), err or "empty metrics"

    m = met.get("metric") or {}

    # Revenue: per-share figure multiplied back up by the share count.
    rps = first_of(m, "revenuePerShareTTM", "revenuePerShareAnnual")
    if rps and out.get("shares"):
        out["rev"] = round(rps * out["shares"], 2)            # $/share x Bn shares = $B

    # Actual trailing revenue growth. This is a measurement, not a forecast,
    # and it is what lets the model anchor its year-one growth assumption to
    # what the company is genuinely doing rather than what was guessed when
    # the entry was written.
    for k in ("revenueGrowthTTMYoy", "revenueGrowthQuarterlyYoy",
              "revenueGrowthAnnual"):
        g = m.get(k)
        if isinstance(g, (int, float)) and -60 < g < 300:
            out["growth_ttm"] = round(g / 100.0, 4)     # API reports percent
            break

    # Longer-run growth, used to shape the fade rather than year one.
    for k in ("revenueGrowth5Y", "revenueGrowth3Y"):
        g = m.get(k)
        if isinstance(g, (int, float)) and -40 < g < 150:
            out["growth_long"] = round(g / 100.0, 4)
            break

    # Free cash flow, same approach. Used to rebase the starting margin.
    # Free cash flow only. "cashFlowPerShareTTM" is operating cash flow, before
    # the network or factory is paid for, and it doubled Verizon's margin.
    fcfps = first_of(m, "freeCashFlowPerShareTTM", "freeCashFlowPerShareAnnual")
    if fcfps and out.get("shares"):
        out["fcf"] = round(fcfps * out["shares"], 2)          # same units logic as revenue
    elif mcap_m:
        # Usually there is no per-share figure, but there is the ratio of the
        # price to it. Market value / ratio is the free cash flow, in the same
        # currency as the market value, which build.py converts.
        pfcf = first_of(m, "pfcfShareTTM", "pfcfShareAnnual")
        if pfcf and abs(pfcf) < 1000:
            out["fcf"] = round(mcap_m / 1000.0 / pfcf, 3)
            out["fcf_from"] = "ratio"

    # Net debt: enterprise value less market cap. Finnhub exposes EV under a
    # couple of different names depending on the company.
    ev_m = first_of(m, "enterpriseValue", "enterpriseValueAnnual")
    if ev_m and mcap_m:
        out["netdebt"] = round((ev_m - mcap_m) / 1000.0, 2)   # $B
    else:
        notes.append("no EV")

    return (out or None), (", ".join(notes) or None)


def feed_base(got, old):
    """What the feed said when this company was last checked against filings.

    build.py compares later values with it, so that a feed whose level is wrong
    can still report a change (build.follow_feed). A new CHECKED_ON date in
    companies/checked.py starts a new base."""
    from companies.checked import CHECKED_ON
    if isinstance(old, dict) and old.get("on") == CHECKED_ON:
        return old
    return dict({k: got[k] for k in ("rev", "shares", "fcf") if isinstance(got.get(k), (int, float))}, on=CHECKED_ON)


def load_saved():
    try:
        with open(OUT) as f:
            d = json.load(f)
        return d if isinstance(d, dict) else {}
    except (OSError, ValueError):
        return {}


def queue(companies, saved):
    """Never fetched first, then the longest since the last look."""
    def key(c):
        got = saved.get(c["t"])
        return (got.get("at") or "2000-01-01") if isinstance(got, dict) else ""
    return sorted(companies, key=key)          # stable: file order breaks ties


def refresh(key, count=None, dry=False):
    """Fetch `count` companies (None for all) and merge them into the file."""
    saved = load_saved()
    everyone = [c for c in load_companies() if c["t"] not in SKIP]
    known = {c["t"] for c in everyone}
    companies = queue(everyone, saved)[:count]
    print(f"Fetching fundamentals for {len(companies)} of {len(everyone)} companies "
          f"(~{len(companies) * 2 * (PAUSE + 0.25) / 60:.0f} minutes)")
    if dry:
        print("DRY RUN — nothing will be written.\n")

    data = {t: v for t, v in saved.items() if t in known}      # drop companies no longer covered
    today = time.strftime("%Y-%m-%d", time.gmtime())
    fresh, big_moves, failures = 0, [], []
    started, in_a_row = time.time(), 0
    allowed = minutes_allowed(started)
    for i, c in enumerate(companies, 1):
        sym = SYMBOL_MAP.get(c["t"], c["t"])
        got, note = fundamentals_for(sym, key)
        if not got and c["t"] in QUOTE_ALIASES:
            got, note = fundamentals_for(QUOTE_ALIASES[c["t"]], key)
        if not got:
            failures.append(f"{c['t']}: {note}")
            in_a_row += 1
            if in_a_row >= 15 and fresh == 0:
                print("  The first 15 companies all failed; the feed looks down. "
                      "Keeping the figures already saved.")
                break
            continue
        in_a_row = 0

        # Compare against what the model currently assumes.
        for field, label in (("rev", "revenue"), ("shares", "shares")):
            new, old = got.get(field), c.get(field)
            if new is None or not isinstance(old, (int, float)) or abs(old) <= 0.01:
                continue
            ratio = abs(new / old)
            if ratio > SANITY_RATIO or ratio < 1 / SANITY_RATIO:
                big_moves.append(
                    f"{c['t']:6s} {label:9s} model {old:>10,.2f} -> feed {new:>10,.2f}")
                # Share counts are passed through: build.py can tell a stock
                # split (price moved by the same factor) from a data error,
                # and dropping them here hid Booking's split.
                if field != "shares":
                    got.pop(field)      # too far out to trust; keep the model value

        got["at"] = today
        got["base"] = feed_base(got, (saved.get(c["t"]) or {}).get("base"))
        data[c["t"]] = got
        fresh += 1
        if i % 20 == 0 or i == len(companies):
            print(f"  {i:3d}/{len(companies)}  {fresh} ok, {len(failures)} failed")
        if time.time() - started > allowed * 60:
            print(f"  Stopped after {allowed:.0f} minutes; the rest are first in line next time.")
            break

    if big_moves:
        print(f"\n{len(big_moves)} figures differed by more than {SANITY_RATIO:.0f}x "
              f"from the model — check these by hand:")
        for b in big_moves[:25]:
            print("  " + b)
        if len(big_moves) > 25:
            print(f"  ... and {len(big_moves) - 25} more")
    if failures:
        print(f"\n{len(failures)} companies returned nothing "
              f"(these keep their existing figures):")
        for f_ in failures[:15]:
            print("  " + f_)
    if dry:
        print(f"\nDry run complete. {fresh} companies would be updated.")
        return 0
    if not fresh:
        return 0

    data["_fetched_at"] = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    tmp = OUT + ".tmp"
    with open(tmp, "w") as f:
        json.dump(data, f, indent=2, sort_keys=True)
    os.replace(tmp, OUT)
    print(f"\nWrote {OUT}: {fresh} refreshed, {len(data) - 1} in all")
    return 0


def main():
    args = sys.argv[1:]
    limit = None if "--all" in args else WEEKLY
    if "--limit" in args:
        try:
            limit = int(args[args.index("--limit") + 1])
        except (IndexError, ValueError):
            pass
    key = os.environ.get("FINNHUB_API_KEY")
    if not key:
        print("FINNHUB_API_KEY not set. Nothing fetched, nothing changed.")
        return 0
    refresh(key, limit, "--dry-run" in args)
    return 0


if __name__ == "__main__":
    sys.exit(main())
