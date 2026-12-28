"""python growth_test.py — the December 2026 changes: the cash flow the model
values, the figures checked by hand, the S&P 500 list, and a daily run that
is fast enough for 830 companies. No network: every data source is faked.
Works in a temporary copy, so nothing real is touched."""

import json
import os
import shutil
import sys
import tempfile

SRC = os.path.dirname(os.path.abspath(__file__))
work = tempfile.mkdtemp(prefix="ff_growth_")
shutil.copytree(SRC, work, dirs_exist_ok=True, ignore=shutil.ignore_patterns("__pycache__", ".git", "files*"))
os.chdir(work)
sys.path.insert(0, work)
os.environ.pop("GITHUB_EVENT_NAME", None)

bad = 0


def ok(name, cond, extra=""):
    global bad
    bad += not cond
    print(("PASS " if cond else "FAIL ") + name + (f"   {extra}" if extra != "" and not cond else ""))


import build                                    # noqa: E402
import engine                                   # noqa: E402
import multiples                                # noqa: E402
from companies.checked import CHECKED, CHECKED_ON, NORMAL, KEEP, KEEP_MARGIN, GROWTH   # noqa: E402, CHECKED_ON
from companies.sp500 import SP500               # noqa: E402

print("The cash flow the model values")
base = dict(t="ZZZ", sec="consumer", rev=100.0, netdebt=50.0, m0=.10, m1=.10, growth=[0.0] * 5, wacc=.08, tg=.02, shares=1, price=1)
o = build.owner_cash(base)
ok("interest is added back after tax", abs(o["m0"] - (.10 + 50 * .045 * .79 / 100)) < 1e-4, o["m0"])
ok("a company with net cash loses the interest on it", build.owner_cash(dict(base, netdebt=-50.0))["m0"] < .10)
ok("no debt and no pay in shares: nothing changes", build.owner_cash(dict(base, netdebt=0.0))["m0"] == .10)
g = build.owner_cash(dict(base, growth=[.2] * 5))
ok("interest weighs less once revenue has grown", g["m1"] < g["m0"])
ok("a bank is left alone", build.owner_cash(dict(base, ri={"kind": "bank"}))["m0"] == .10)
# The point of it: the same business financed with debt or without is worth the same as a whole.
a = engine.dcf(100, [.03] * 5, .10, .10, .08, .02, 0, 1)["ev"]
levered = dict(base, growth=[.03] * 5, netdebt=50.0, m0=.10 - 50 * .045 * .79 / 100, m1=.10 - 50 * .045 * .79 / 100 / 1.03 ** 5)
lv = build.owner_cash(levered)
b = engine.dcf(100, [.03] * 5, lv["m0"], lv["m1"], .08, .02, 0, 1)["ev"]
ok("borrowing alone does not change what the business is worth", abs(a / b - 1) < .002, (a, b))

site = build.load_site_data()
C = {c["t"]: c for c in site["companies"]}
off = [t for t, c in C.items() if c.get("br") and not c.get("ri")
       and abs(c["br"]["rep"] + c["br"]["int"] - c["br"]["sbc"] - c["m0"]) > 2e-4]
ok("on every page the steps add up to the margin the model uses", not off, off[:5])
ok("every company that is not valued on book has the steps", all(c.get("br") or c.get("ri") for c in C.values()))

big = {t: C[t]["mx"] for t in ("META", "GOOGL", "AMZN", "MSFT", "WMT") if C[t].get("mx")}
ok("peer multiples: a company building data centres is read at a normal year's cash flow", all(C[t].get("nf") for t in big) and all(-.7 < m["upside"] < 1 for m in big.values()), {t: m["upside"] for t, m in big.items()})
print("Figures checked by hand")
names = {c["t"] for c in build.load_companies()}
ok("every checked ticker exists", not ((set(CHECKED) | set(NORMAL) | set(KEEP) | set(KEEP_MARGIN) | set(GROWTH)) - names),
   (set(CHECKED) | set(NORMAL) | set(KEEP) | set(GROWTH)) - names)
co = {c["t"]: c for c in build.load_companies()}
build._days_old = lambda d: 10 if isinstance(d, str) and len(d) >= 10 else 9999
json.dump({"_fetched_at": "2026-12-23", "KO": {"cur": "USD", "mcap": 401.0, "rev": 90.0, "shares": 8.6, "netdebt": 300.0},
           "PEP": {"cur": "USD", "mcap": 190.0, "rev": co["PEP"]["rev"] * 1.03, "shares": 1.35, "netdebt": 41.0,
                   "base": {"rev": co["PEP"]["rev"], "shares": 1.35, "on": CHECKED_ON}}}, open("fundamentals.json", "w"))
rows = [dict(co["KO"]), dict(co["PEP"])]
build.apply_fundamentals(rows)
ok("a wild feed cannot move a checked company", rows[0]["rev"] == co["KO"]["rev"] and abs(rows[0]["shares"] / co["KO"]["shares"] - 1) < .02 and rows[0]["netdebt"] == co["KO"]["netdebt"], rows[0]["rev"])
ok("a normal quarter still gets through", abs(rows[1]["rev"] / co["PEP"]["rev"] - 1.03) < 1e-6)

print("The S&P 500")
ok("500 companies, all covered", len(SP500) == 500 and SP500 <= names, SP500 - names)
ok("the site marks them", sum(1 for c in C.values() if c.get("sp")) == 500)
T = sum(c["mcap"] for c in C.values() if c.get("sp"))
ok("their market value is in the right range ($bn)", 55000 < T < 85000, T)
lines = [c for c in C.values() if c["sec"] == "utilities"]
ok("regulated utilities are read on equity, power producers on enterprise value",
   multiples.by_equity(C["DUK"]) and not multiples.by_equity(C["VST"]))
mixed = [c["t"] for c in C.values() for p in c.get("peers", []) if multiples.by_equity(C[p]) != multiples.by_equity(c)]
ok("nobody is compared with a peer read the other way", not mixed, mixed[:5])
ok("no regulated utility is worthless for spending on its network", all(c["fv"] > 0 for c in lines if c.get("ri")))

print("Ticker spelling")
from foreign_listings import FOREIGN_LISTINGS, us_symbol, yahoo_symbol      # noqa: E402
ok("DTE.US asks for DTE Energy, DTE for Deutsche Telekom", us_symbol("DTE.US") == "DTE" and FOREIGN_LISTINGS["DTE"][0] != "DTE")
ok("Yahoo writes share classes with a dash", yahoo_symbol("BRK.B") == "BRK-B" and yahoo_symbol("BF.B") == "BF-B" and yahoo_symbol("AAPL") == "AAPL")
syms = [FOREIGN_LISTINGS[t][0] if t in FOREIGN_LISTINGS else yahoo_symbol(t) for t in names]
ok("no two companies ask for the same share price", len(set(syms)) == len(syms), [s for s in syms if syms.count(s) > 1][:6])

print("The daily run")
import fetch_fundamentals as ff                 # noqa: E402
import fetch_history as fh                      # noqa: E402
import fetch_prices as fp                       # noqa: E402
clock = {"s": 0.0, "yahoo": 0, "finnhub": 0, "twelve": 0, "fund": 0}
LAT = {"yahoo": .35, "finnhub": .25, "twelve": .6}
real_time = fh.time.time


def nap(s):
    clock["s"] += s


for m in (ff, fh, fp):
    m.time = type("T", (), {"sleep": staticmethod(nap), "time": staticmethod(lambda: real_time() + clock["s"]),
                            "strftime": staticmethod(fh.time.strftime if hasattr(fh.time, "strftime") else __import__("time").strftime),
                            "gmtime": staticmethod(__import__("time").gmtime)})
import datetime as dt                            # noqa: E402
last = fh.cal.last_close_date()
days = [(last - dt.timedelta(days=i)).isoformat() for i in range(80, -1, -1)]
down = {"yahoo": False}


def y_hist(symbol):
    clock["yahoo"] += 1
    nap(LAT["yahoo"])
    if down["yahoo"] or symbol == "KO":
        return None, "HTTP 429"
    return (list(days), [100.0 + i for i in range(81)]), None


def y_px(symbol):
    clock["yahoo"] += 1
    nap(LAT["yahoo"])
    return (None, "HTTP 429") if down["yahoo"] else (100.0, None)


def f_px(sym, key):
    clock["finnhub"] += 1
    nap(LAT["finnhub"])
    return 55.0, None


def t_hist(sym, key):
    clock["twelve"] += 1
    nap(LAT["twelve"])
    return None, "limit"


def fund(sym, key):
    clock["fund"] += 1
    nap(2 * (ff.PAUSE + LAT["finnhub"]))
    return {"rev": 10.0, "shares": 1.0, "mcap": 100.0, "cur": "USD"}, None


fh.from_yahoo, fp.from_yahoo, fp.from_finnhub, fh.from_twelve, ff.fundamentals_for = y_hist, y_px, f_px, t_hist, fund
fp.from_twelve = lambda s, k: (None, "limit")
import fetch_earnings                            # noqa: E402
fetch_earnings.main = lambda: nap(20)
import fetch_filings                             # noqa: E402
fetch_filings.main = lambda: nap(690 * (fetch_filings.PAUSE + .2))     # about 690 US-listed companies
import foreign_listings                          # noqa: E402
foreign_listings.ecb_rates = lambda: {}
os.environ["FINNHUB_API_KEY"] = os.environ["TWELVEDATA_API_KEY"] = "x"
sys.argv = ["fetch_prices.py"]
for f in (".charts-done.json", "earnings.json"):
    if os.path.exists(f):
        os.remove(f)


def quiet(fn, *a):
    out, sys.stdout = sys.stdout, open(os.devnull, "w")
    try:
        return fn(*a)
    finally:
        sys.stdout = out


stale = lambda ts: {t: fh.encode(days[:-3], [90.0] * (len(days) - 3)) for t in ts}      # charts three days old
fh.save_history(stale(list(names) + ["^GSPC"]))
os.remove("prices.json")

# the longest run: started by hand, charts + prices + 300 companies of fundamentals
os.environ["GITHUB_EVENT_NAME"] = "workflow_dispatch"
json.dump({t: {"rev": 1.0, "at": "2026-12-20"} for t in sorted(names)[:400]}, open("fundamentals.json", "w"))
quiet(fp.main)
P = json.load(open("prices.json"))
H = fh.load_history()
ok("every company has a price", sum(1 for t in names if t in P) == len(names), len(names) - sum(1 for t in names if t in P))
ok("prices come from the charts just downloaded, not from a second call each", clock["finnhub"] <= 5, clock["finnhub"])
before = clock["yahoo"]
quiet(fh.main)
ok("the workflow's own chart step does not download them again", clock["yahoo"] - before < 30, clock["yahoo"] - before)
H = fh.load_history()
ok("a chart Yahoo missed still gets today's price", H["KO"]["to"] >= last.isoformat() and H["KO"]["c"][-1] == 55.0, H["KO"]["to"])
quiet(ff.main)
F = json.load(open("fundamentals.json"))
new = [t for t in names if t in F and F[t].get("at") != "2026-12-20"]
ok("fundamentals: 300 companies a run, nothing already saved is lost", clock["fund"] == 300 and all(t in F for t in sorted(names)[:400] if t not in ff.SKIP), clock["fund"])
ok("companies never fetched come first", all(t in F for t in names if t not in ff.SKIP and t not in sorted(names)[:400][0:0]) or
   not [t for t in new if t in sorted(names)[:400] and any(x not in F for x in names if x not in ff.SKIP)])
mins = clock["s"] / 60
ok("the whole run fits well inside GitHub's 45 minutes", mins < 38, f"{mins:.0f} min")
print(f"     (about {mins:.0f} minutes of downloading, plus about 2 to build)")

# an ordinary weekday
clock.update(s=0.0, fund=0)
os.environ["GITHUB_EVENT_NAME"] = "schedule"
os.remove(".charts-done.json")
monday = fp.time.gmtime().tm_wday == 0
quiet(fp.main)
ok("on other weekdays a slice of fundamentals is refreshed too", clock["fund"] == (0 if monday else ff.DAILY), clock["fund"])
ok("an ordinary day is shorter", clock["s"] / 60 < 34, clock["s"] / 60)

# Yahoo down altogether
clock.update(s=0.0, yahoo=0, finnhub=0, twelve=0, fund=0)
down["yahoo"] = True
fh.save_history(stale(list(names) + ["^GSPC"]))
os.remove("prices.json")
os.remove(".charts-done.json")
os.environ["GITHUB_EVENT_NAME"] = "workflow_dispatch"
quiet(fp.main)
quiet(fh.main)
P = json.load(open("prices.json"))
us = [t for t in names if t not in fp.FOREIGN]
ok("Yahoo down: every US listing still gets a price from Finnhub", all(P.get(t) == 55.0 for t in us), sum(1 for t in us if P.get(t) != 55.0))
ok("Yahoo down: the slow backup is not allowed to use up the run", clock["twelve"] <= 2 * fh.TWELVE_MAX and clock["s"] / 60 < 45, (clock["twelve"], clock["s"] / 60))

shutil.rmtree(work, ignore_errors=True)
print(f"\n{'ALL PASSED' if not bad else str(bad) + ' FAILED'}")
sys.exit(1 if bad else 0)
