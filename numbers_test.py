"""python numbers_test.py -- the figures behind the valuations are the right ones.

Written after the review of 26 December 2026, so the mistakes found then
cannot come back unnoticed. No network needed.
"""
import contextlib
import copy
import io
import json
import os
import sys
import tempfile

import build
import feed_currency
import foreign_listings
from companies import home_figures as hf
from companies.checked import CHECKED, CHECKED_ON

bad = 0


def ok(name, cond, shown=""):
    global bad
    bad += not cond
    print(("PASS " if cond else "FAIL ") + name + (f"  -> {shown}" if not cond and shown != "" else ""))


def quiet(fn, *a):
    with contextlib.redirect_stdout(io.StringIO()):
        return fn(*a)


base = quiet(build.load_companies)
C = {c["t"]: c for c in base}
fx = hf.current_rates()

# ---- foreign companies move with the exchange rate -------------------------
unknown = [t for t in list(hf.REPORTS_IN) + list(hf.LOCAL) if t not in C]
ok("every company in home_figures.py is on the site", not unknown, unknown)
ok("every currency has a rate", all(c in fx and c in hf.ENTRY for c in set(hf.REPORTS_IN.values())))

raw = [dict(t="AIR", rev=85.0, netdebt=-12.8, m0=.05, m1=.05, growth=[.05] * 5, shares=.79),
       dict(t="BNP", rev=57.0, netdebt=0.0, m0=.2, m1=.2, growth=[.03] * 5, shares=1.13, ri={"bv": 116.0}),
       dict(t="KO", rev=50.0, netdebt=30.0, m0=.2, m1=.2, growth=[.05] * 5, shares=4.3)]
one, two = copy.deepcopy(raw), copy.deepcopy(raw)
up = dict(fx, EUR=fx["EUR"] * 1.1)
hf.apply_home_figures(one, fx), hf.apply_home_figures(two, up)
ok("a 10% stronger euro lifts a French bank's book value 10%", abs(two[1]["ri"]["bv"] / one[1]["ri"]["bv"] - 1.1) < 1e-3)
ok("...and Airbus's sales and cash", all(abs(two[0][f] / one[0][f] - 1.1) < 1e-3 for f in ("rev", "netdebt")))
ok("...but not Coca-Cola's", one[2] == two[2] == raw[2])
ok("figures already converted are not converted twice", not [t for t in hf.LOCAL if C[t].get("ck")])

# ---- latest results, in the company's own currency --------------------------
for t, cur, lo, hi in [("000660", "KRW", 260e3, 280e3), ("005930", "KRW", 580e3, 610e3), ("BYDDY", "CNY", 790, 820),
                       ("300750", "CNY", 570, 600), ("2317", "TWD", 10e3, 10.6e3), ("8035", "JPY", 2850, 3000),
                       ("OR", "EUR", 46, 47.5), ("NIO", "CNY", 120, 132)]:
    v = C[t]["rev"] / fx[cur]
    ok(f"{C[t]['n']}: last twelve months of sales, bn {cur}", lo <= v <= hi, round(v, 1))
ok("Roche is priced under its new ticker, ROP", foreign_listings.FOREIGN_LISTINGS["ROG"][0] == "ROP.SW")

# ---- the feed reports a change; it does not set the level -------------------
here, tmp = build.HERE, tempfile.mkdtemp()


def with_feed(entry, t="V"):
    """Company t after apply_fundamentals, given one feed entry."""
    c = copy.deepcopy(C[t])
    os.makedirs(os.path.join(tmp, "docs"), exist_ok=True)
    json.dump({t: entry, "_fetched_at": "2026-12-28T00:00:00Z"}, open(os.path.join(tmp, "fundamentals.json"), "w"))
    build.HERE = tmp
    try:
        quiet(build.apply_fundamentals, [c])
    finally:
        build.HERE = here
    return c


visa = CHECKED["V"][2]
then = {"rev": 41.93, "shares": C["V"]["shares"], "on": CHECKED_ON}
feed = {"rev": 41.93, "shares": C["V"]["shares"], "cur": "USD"}
if build._checked_recently(C["V"]):      # until the next check is due
    ok("Visa keeps the $45.9bn in its annual report", abs(with_feed(feed)["rev"] - visa) < 1e-6)
    ok("...also once the feed's first value is stored", abs(with_feed(dict(feed, base=then))["rev"] - visa) < 1e-6)
    ok("a new quarter 3% higher in the feed lifts it 3%",
       abs(with_feed(dict(feed, rev=41.93 * 1.03, base=then))["rev"] / visa - 1.03) < 1e-6)
    ok("a jump of 50% in the feed is not believed", abs(with_feed(dict(feed, rev=41.93 * 1.5, base=then))["rev"] - visa) < 1e-6)
    ok("a base from an earlier check is ignored",
       abs(with_feed(dict(feed, rev=43.0, base=dict(then, on="2026-01-01")))["rev"] - visa) < 1e-6)
    ok("a buyback of 2% in the feed takes 2% off the shares",
       abs(with_feed(dict(feed, shares=C["V"]["shares"] * .98, base=then))["shares"] / C["V"]["shares"] - .98) < 1e-6)

a = with_feed({"netdebt": 0.92, "mcap": C["ARGX"]["shares"] * C["ARGX"]["price"], "cur": "USD"}, "ARGX")
ok("argenx keeps its net cash when the feed misses its bonds", a["netdebt"] == C["ARGX"]["netdebt"], a["netdebt"])
r = with_feed({"netdebt": -5.21, "mcap": 38.0, "cur": "USD"}, "RKLB")
ok("more cash than we had written down is accepted", abs(r["netdebt"] + 5.21) < 1e-9, r["netdebt"])

import fetch_fundamentals as ff                                     # noqa: E402
first = ff.feed_base({"rev": 10.0, "shares": 1.0, "mcap": 5}, None)
ok("the first fetch after a check is remembered", first == {"rev": 10.0, "shares": 1.0, "on": CHECKED_ON}, first)
ok("later fetches keep it", ff.feed_base({"rev": 11.0, "shares": 1.0}, first) is first)

os.environ["GITHUB_ACTIONS"] = "true"
_mt, os.path.getmtime = os.path.getmtime, lambda p: 1_000_000 - 30 * 60
ok("a slow run leaves time to build and save the site", 5 <= ff.minutes_allowed(0, 1_000_000) <= 7, ff.minutes_allowed(0, 1_000_000))
os.path.getmtime = _mt
del os.environ["GITHUB_ACTIONS"]

# ---- growth that was bought is not repeated ---------------------------------
ok("every takeover in the list is on the site", not [t for t in feed_currency.MERGER if t not in C],
   [t for t in feed_currency.MERGER if t not in C])

# ---- the 169 companies added on 28 December 2026 -----------------------------
from companies.checked import KEEP_NEW, LATEST_ON                   # noqa: E402
from companies.expansion12 import EXPANSION12                       # noqa: E402
from companies.expansion13 import EXPANSION13                       # noqa: E402
from companies.expansion14 import EXPANSION14                       # noqa: E402
NEW = EXPANSION12 + EXPANSION13 + EXPANSION14
ok("169 companies were added, which makes 1,000", len(NEW) == 169 and len(C) == 1000, (len(NEW), len(C)))
ok("their figures carry the day they were read", all(C[c["t"]]["ck"] == LATEST_ON for c in NEW))
ok("every business split adds up to 100%", all(sum(p for _, p in c["segs"]) == 100 for c in NEW),
   [(c["t"], sum(p for _, p in c["segs"])) for c in NEW if sum(p for _, p in c["segs"]) != 100])
ok("each has three strengths and three risks", all(len(c["bull"]) == 3 and len(c["risks"]) == 3 for c in NEW))
ok("market values are between $1bn and $4tn", all(1 < c["price"] * c["shares"] < 4000 for c in NEW),
   [c["t"] for c in NEW if not 1 < c["price"] * c["shares"] < 4000])
ok("cash flow that is no guide is explained", all(t in C and why and C[t]["_way"] == "keep" for t, (_, why) in KEEP_NEW.items()))

docs = open(os.path.join(here, "docs", "data.js"), encoding="utf-8").read()
site = {c["t"]: c for c in json.loads(docs[len("const FF_DATA = "):].rstrip().rstrip(";"))["companies"]}
if site["DEO"]["growth"][0] < .15:       # the site has been rebuilt since this review
    ok("Diageo, HPE and Lowe's grow at the written pace, not the pace of a purchase",
       all(site[t]["growth"] == C[t]["growth"] for t in ("DEO", "HPE", "LOW")))
    ok("a bank's growth is not taken from the feed", all(site[t]["growth"] == C[t]["growth"] for t in ("TFC", "HDB", "KB")))

print("\nALL PASSED" if not bad else f"\n{bad} FAILED")
sys.exit(1 if bad else 0)
