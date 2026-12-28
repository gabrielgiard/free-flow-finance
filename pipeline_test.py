"""Adversarial tests for the daily update pipeline. No network needed.

    python pipeline_test.py

Runs in a temporary copy of the repository, so nothing real is touched.
Covers the paths that caused stale prices before: dating quotes across
weekends and holidays, topping up charts when a source fails, corrupted or
old-format files, the freshness alarm, and the track record keeping its
history.
"""

import datetime as dt
import json
import os
import shutil
import subprocess
import sys
import tempfile

SRC = os.path.dirname(os.path.abspath(__file__))
PASS, FAIL = [], []



def _merge_detail(data, docs):
    """The site publishes each company's detail separately (docs/company/_data);
    merge it back so the checks see the complete data."""
    p = os.path.join(docs, "company", "_data", "all.js")
    if os.path.exists(p):
        a = open(p).read()
        det = json.loads(a[a.index("(") + 1:a.rindex(")")])
        for c in data["companies"]:
            c.update(det.get(c["t"], {}))
    return data

def check(name, cond, detail=""):
    (PASS if cond else FAIL).append(name)
    print(f"  {'ok  ' if cond else 'FAIL'} {name}" + (f"  — {detail}" if detail and not cond else ""))


def section(t):
    print(f"\n[{t}]")


work = tempfile.mkdtemp(prefix="ff_pipeline_")
shutil.copytree(SRC, work, dirs_exist_ok=True,
                ignore=shutil.ignore_patterns("__pycache__", ".git"))
os.chdir(work)
sys.path.insert(0, work)

# ------------------------------------------------------------------------
section("0. Every script the workflow runs can start")
# fetch_fundamentals.py once imported names that fetch_prices.py no longer
# had. It crashed on every run for weeks and nobody saw, because the workflow
# swallowed the error. Importing each script here catches that class of bug.
import importlib  # noqa: E402
for mod in ("market_calendar", "fetch_prices", "fetch_history", "fetch_fundamentals",
            "build", "check_freshness", "seo_pages", "engine", "og_cards", "multiples", "brief", "fetch_filings", "fetch_earnings"):
    try:
        importlib.import_module(mod)
        check(f"{mod}.py imports", True)
    except Exception as e:
        check(f"{mod}.py imports", False, f"{type(e).__name__}: {e}")
r = subprocess.run([sys.executable, "fetch_fundamentals.py"], capture_output=True, text=True,
                   env={k: v for k, v in os.environ.items() if k != "FINNHUB_API_KEY"})
check("fetch_fundamentals.py runs with no key", r.returncode == 0, r.stderr[-200:])

import market_calendar as cal  # noqa: E402
import fetch_history as fh     # noqa: E402

NY = cal.NY
def ny(y, m, d, hh, mm=0):
    return dt.datetime(y, m, d, hh, mm, tzinfo=NY)


# ------------------------------------------------------------------------
section("1. Market calendar")
check("Wed 5:30pm -> that Wednesday", cal.last_close_date(ny(2026, 9, 30, 17, 30)) == dt.date(2026, 9, 30))
check("Wed 3pm (market open) -> Tuesday", cal.last_close_date(ny(2026, 9, 30, 15)) == dt.date(2026, 9, 29))
check("Saturday -> Friday", cal.last_close_date(ny(2026, 10, 3, 12)) == dt.date(2026, 10, 2))
check("Monday 8am -> previous Friday", cal.last_close_date(ny(2026, 10, 5, 8)) == dt.date(2026, 10, 2))
check("Thanksgiving evening -> Wednesday", cal.last_close_date(ny(2026, 11, 26, 20)) == dt.date(2026, 11, 25))
check("Day after Labor Day 8am -> Friday before", cal.last_close_date(ny(2026, 9, 8, 8)) == dt.date(2026, 9, 4))
check("quote Saturday -> dated Friday", cal.quote_date(ny(2026, 10, 3, 10)) == dt.date(2026, 10, 2))
check("quote Monday 11am (intraday) -> Monday", cal.quote_date(ny(2026, 10, 5, 11)) == dt.date(2026, 10, 5))
check("quote on Christmas -> Dec 24", cal.quote_date(ny(2026, 12, 25, 18)) == dt.date(2026, 12, 24))
check("sessions Fri->Mon = 1", cal.trading_days_between(dt.date(2026, 10, 2), dt.date(2026, 10, 5)) == 1)
check("sessions across Thanksgiving = 1", cal.trading_days_between(dt.date(2026, 11, 25), dt.date(2026, 11, 27)) == 1)
check("ahead counts as 0", cal.trading_days_between(dt.date(2026, 10, 5), dt.date(2026, 10, 2)) == 0)
check("bad ISO -> None", cal.parse_iso("yesterday") is None and cal.parse_iso(None) is None)


# ------------------------------------------------------------------------
section("2. Series encode / decode")
dates = ["2026-09-24", "2026-09-25", "2026-09-28", "2026-09-29", "2026-09-30"]
vals = [10.0, 10.5, 10.25, 10.75, 11.0]
enc = fh.encode(dates, vals)
check("encode stores real day offsets", enc["d"] == [0, 1, 4, 5, 6] and enc["to"] == "2026-09-30")
check("decode round-trips", fh.decode(enc) == (dates, vals))
old_fmt = {"from": "2026-09-24", "to": "2026-09-30", "c": vals}
d2, v2 = fh.decode(old_fmt)
check("old format without 'd' rebuilds trading dates", d2 == dates and v2 == vals, d2)
bad_d = dict(enc, d=[0, 1, 2])
check("wrong-length 'd' falls back instead of crashing", fh.decode(bad_d)[1] == vals)
check("garbage entry decodes to empty", fh.decode({"c": "nope"}) == ([], []) and fh.decode(None) == ([], []))
d3, v3 = fh._clean(["2026-09-30", "2026-09-29", "2026-09-30", "bad", "2026-09-28", "2026-09-27"],
                   [5, 4, 6, 9, True, float("nan")])
check("clean: sorts, de-dupes (last wins), drops junk/bool/NaN", d3 == ["2026-09-29", "2026-09-30"] and v3 == [4.0, 6.0], (d3, v3))


# ------------------------------------------------------------------------
section("3. Quote top-up")
def run_topup(hist, quotes):
    json.dump(quotes, open("prices.json", "w"))
    n = fh.top_up_from_quotes(hist)
    return n, hist

last = cal.last_close_date()
lastiso = last.isoformat()
prev = cal.prev_trading_day(last)
fetched = dt.datetime.combine(last, dt.time(17, 30), tzinfo=NY).astimezone(dt.timezone.utc)
stamp = fetched.strftime("%Y-%m-%dT%H:%M:%SZ")

h = {"AAA": fh.encode([prev.isoformat()], [100.0]),
     "BBB": fh.encode([prev.isoformat(), lastiso], [50.0, 51.0])}
n, h = run_topup(h, {"AAA": 101.5, "BBB": 99.0, "CCC": 7.0, "_fetched_at": stamp})
check("appends today's quote to a chart missing today", h["AAA"]["c"][-1] == 101.5 and h["AAA"]["to"] == lastiso)
check("leaves a chart that already has today alone", h["BBB"]["c"][-1] == 51.0)
check("starts a chart for a ticker with none", h["CCC"]["c"] == [7.0])
check("reports how many it added", n == 2, n)

n, h2 = run_topup({"AAA": fh.encode([prev.isoformat()], [100.0])},
                  {"AAA": True, "_fetched_at": stamp})
check("boolean quote ignored", n == 0)
n, _ = run_topup({}, {"AAA": "12.5", "BBB": -3, "CCC": 0, "_fetched_at": stamp})
check("string / negative / zero quotes ignored", n == 0)
n, _ = run_topup({}, {"AAA": 10.0, "_fetched_at": "2026-01-02T21:00:00Z"})
check("quote from an old day is not stamped as today", n == 0)
n, _ = run_topup({}, {"AAA": 10.0})
check("no _fetched_at -> no top-up", n == 0)
open("prices.json", "w").write("{corrupt")
check("corrupt prices.json -> no crash", fh.top_up_from_quotes({}) == 0)
open("prices.json", "w").write("[1,2,3]")
check("prices.json not a dict -> no crash", fh.top_up_from_quotes({}) == 0)


# ------------------------------------------------------------------------
section("4. History file robustness")
open(fh.HISTORY_PATH, "w").write("var FF_HISTORY = {\"AAPL\": {\"from\"")   # truncated
check("truncated history.js loads as empty", fh.load_history() == {})
open(fh.HISTORY_PATH, "w").write("[]")
check("wrong prefix loads as empty", fh.load_history() == {})
open(fh.HISTORY_PATH, "w").write("var FF_HISTORY = [1,2];\n")
check("history that is not an object loads as empty", fh.load_history() == {})
h = {"AAA": fh.encode(dates, vals)}
check("save writes a fresh file", fh.save_history(h, {}) is True)
check("save skips identical data", fh.save_history(h, fh.load_history()) is False)
check("no leftover temp file", not os.path.exists(fh.HISTORY_PATH + ".tmp"))


# ------------------------------------------------------------------------
section("5. build.py: prices, dates, ^TNX, track record")
import build  # noqa: E402

def write_hist(series):
    out = dict(series)
    with open(os.path.join("docs", "history.js"), "w") as f:
        f.write("var FF_HISTORY = " + json.dumps(out) + ";\n")

companies = [{"t": "AAA", "price": 1.0}, {"t": "BBB", "price": 2.0}, {"t": "CCC", "price": 3.0}]
write_hist({"AAA": fh.encode([prev.isoformat(), lastiso], [10.0, 11.0]),
            "BBB": fh.encode(["2025-01-02", "2025-01-03"], [5.0, 6.0])})        # BBB stale
json.dump({"BBB": 7.5, "_fetched_at": stamp}, open("prices.json", "w"))
build.apply_live_prices(companies)
a, b_, c_ = companies
check("price = chart's last close", a["price"] == 11.0 and a["pd"] == lastiso)
check("stale chart skipped, fresh quote used", b_["price"] == 7.5 and b_["pd"] == stamp[:10])
check("nothing available -> estimate kept, no date", c_["price"] == 3.0 and c_["pd"] is None)
check("price/chart agreement check passes", build.check_price_chart_agreement(companies) == [])

meta = {}
build.stamp_date(meta, [{"pd": lastiso}, {"pd": lastiso}, {"pd": prev.isoformat()}, {"pd": None}])
check("site date = most common price date", meta["price_date"] == lastiso and meta["price_lag"] == 0)
meta = {}
build.stamp_date(meta, [{"pd": None}])
check("no market prices -> flagged stale", meta["price_lag"] >= 1 and meta["price_date"] is None)

for raw, want in ((41.2, 0.0412), (4.12, 0.0412), (0.3, None), (500, None), (True, None)):
    write_hist({"^TNX": {"from": lastiso, "to": lastiso, "c": [raw]}})
    got = build.current_risk_free()
    ok = (got is None and want is None) or (got is not None and want is not None and abs(got - want) < 1e-9)
    check(f"^TNX {raw!r} -> {want}", ok, got)

# Track record must accumulate, not overwrite.
tr = build.TRACK_RECORD_PATH
with open(tr, "w") as f:
    f.write('var FF_TRACK_RECORD = [{"date":"2026-09-01","ticker":"OLD","from":"Buy","to":"Hold"}];\n')
old_data = os.path.join(work, "old_data.js")
with open(old_data, "w") as f:
    f.write("const FF_DATA = " + json.dumps({"companies": [
        {"t": "AAA", "rating": "Buy", "price": 10.0}]}) + ";\n")
build.log_rating_changes(old_data, [{"t": "AAA", "n": "Aaa", "rating": "Sell", "price": 20.0, "fv": 5.0}])
text = open(tr).read()
log = json.loads(text[len("var FF_TRACK_RECORD = "):].rstrip().rstrip(";\n"))
check("track record keeps old entries and adds new", [e["ticker"] for e in log] == ["OLD", "AAA"], log)


# ------------------------------------------------------------------------
section("5b. Fundamentals guards (ADR share counts, net debt)")
# TSMC: the feed returned 25.9bn Taiwan shares while the price is per ADR
# (1 ADR = 5 shares). That made the fair value 5x too low on the live site.
def run_fund(companies, fund, hist):
    json.dump(fund, open("fundamentals.json", "w"))
    write_hist(hist)
    build.apply_fundamentals(companies)
    return companies

h_px = lambda px: fh.encode([lastiso], [px])
from build import load_companies as _lc  # noqa: E402
lib_pre = {c["t"]: c for c in _lc()}
cos = [
    {"t": "TSM",  "sec": "semis",      "price": 380.0, "shares": 5.19, "netdebt": -55.0, "rev": 145.0},
    {"t": "BABA", "sec": "global",     "price": 140.0, "shares": 2.35, "netdebt": -25.0, "rev": 140.0},
    {"t": "AAPL", "sec": "software",   "price": 250.0, "shares": 15.0, "netdebt": 0.0,   "rev": 400.0},
    {"t": "JPM",  "sec": "financials", "price": 300.0, "shares": 2.80, "netdebt": 0.0,   "rev": 170.0},
    {"t": "XOM",  "sec": "energy",     "price": 110.0, "shares": 4.30, "netdebt": 30.0,  "rev": 340.0},
    {"t": "NVDA", "sec": "semis",      "price": 195.0, "shares": 24.4, "netdebt": -50.0, "rev": 213.0},
    {"t": "BKNG", "sec": "software",   "price": 5400.0, "shares": 0.032, "netdebt": 10.0, "rev": 24.5},
]
fund = {
    "TSM":  {"shares": 25.93, "mcap": 2365.0, "rev": 148.8, "netdebt": -60.0},  # ADR mismatch, mcap known
    "BABA": {"shares": 18.80, "rev": 135.0},                                    # 8x, no mcap
    "AAPL": {"shares": 14.6, "mcap": 3650.0, "rev": 410.0, "netdebt": 5.0},     # normal buyback
    "JPM":  {"shares": 2.75, "netdebt": 380.0},                                 # bank: keep zero
    "XOM":  {"netdebt": 400.0},                                                 # impossible swing
    "NVDA": {"netdebt": 222.0, "shares": 24.2},                                 # EV-minus-mcap noise
    "BKNG": {"shares": 0.81},                                                   # 25-for-1 split
    "_fetched_at": stamp,
}
hist5 = {"TSM": h_px(456.0), "BABA": h_px(107.0), "AAPL": h_px(250.0),
         "JPM": h_px(300.0), "XOM": h_px(110.0), "NVDA": h_px(228.0), "BKNG": h_px(161.0)}
res = {c["t"]: c for c in run_fund([dict(c) for c in cos], fund, hist5)}
check("ADR share count re-based to market cap / price (TSM ~5.19bn)", abs(res["TSM"]["shares"] - 2365 / 456) < 0.01,
      res["TSM"]["shares"])
check("ADR's revenue still applied (it's a correct total)", res["TSM"]["rev"] == 148.8)
check("8x share jump with no market cap rejected (BABA keeps 2.35bn)", res["BABA"]["shares"] == 2.35, res["BABA"]["shares"])
check("normal buyback still applied (AAPL 15.0 -> 14.6bn)", res["AAPL"]["shares"] == 14.6, res["AAPL"]["shares"])
check("bank net debt stays at zero by design", res["JPM"]["netdebt"] == 0.0, res["JPM"]["netdebt"])
check("bank share count still updates", res["JPM"]["shares"] == 2.75)
check("impossible net-debt swing rejected (XOM keeps 30)", res["XOM"]["netdebt"] == 30.0, res["XOM"]["netdebt"])
check("NVIDIA's +$222bn 'net debt' rejected (keeps net cash)", res["NVDA"]["netdebt"] == -50.0, res["NVDA"]["netdebt"])
check("NVIDIA's small share-count change still applied", res["NVDA"]["shares"] == 24.2)
check("stock split accepted (BKNG 0.032 -> 0.81bn at 1/25th the price)", res["BKNG"]["shares"] == 0.81, res["BKNG"]["shares"])
check("BKNG stored data updated for its April 2026 split", 0.70 < lib_pre["BKNG"]["shares"] < 0.83
      and lib_pre["BKNG"]["price"] < 1000)

# Stored share counts must match reality: price x shares should be a sane
# market cap for its revenue. ADI (4.96bn) and ORLY (8.6bn) were 10x typos.
from build import load_companies  # noqa: E402
lib = {c["t"]: c for c in load_companies()}
check("ADI stored share count fixed (0.485bn, not 4.96)", abs(lib["ADI"]["shares"] - 0.485) < 0.01)
check("ORLY stored share count fixed (0.81bn, not 8.6)", abs(lib["ORLY"]["shares"] - 0.81) < 0.01)
odd = [t for t, c in lib.items() if c["rev"] > 1 and c["price"] * c["shares"] / c["rev"] > 100]
check("no stored company implies over 100x price/sales (catches 10x typos)", not odd, odd)


# ------------------------------------------------------------------------
section("6. Freshness alarm")
import check_freshness as cf  # noqa: E402

def write_data(meta):
    with open(cf.DATA_PATH, "w") as f:
        f.write("const FF_DATA = " + json.dumps({"companies": [], "meta": meta}) + ";\n")

def alarm(*args):
    r = subprocess.run([sys.executable, "check_freshness.py", *args], capture_output=True, text=True)
    return r.returncode, r.stdout

write_data({"price_date": lastiso})
check("current site passes strict check", alarm("--fail-behind", "1")[0] == 0)
write_data({"price_date": prev.isoformat()})
check("one session behind fails strict check", alarm("--fail-behind", "1")[0] == 1)
check("one session behind passes lenient check", alarm("--fail-behind", "2")[0] == 0)
write_data({"price_date": "2026-08-24"})
check("weeks behind fails lenient check", alarm("--fail-behind", "2")[0] == 1)
check("report-only mode never fails", alarm()[0] == 0)
os.remove(cf.DATA_PATH)
for p in ("docs/history.js",):
    if os.path.exists(p):
        os.remove(p)
check("no data at all fails the check", alarm("--fail-behind", "1")[0] == 1)
open(cf.DATA_PATH, "w").write("const FF_DATA = {broken")
check("corrupt data.js fails the check, no crash", alarm("--fail-behind", "1")[0] == 1)

gh_out = os.path.join(work, "gh_out.txt")
write_data({"price_date": lastiso})
env = dict(os.environ, GITHUB_OUTPUT=gh_out)
subprocess.run([sys.executable, "check_freshness.py", "--github-output"], env=env, capture_output=True)
check("writes fresh=true for the workflow", "fresh=true" in open(gh_out).read())


# ------------------------------------------------------------------------
section("Preview cards for shared links")
import copy  # noqa: E402
import og_cards  # noqa: E402
import seo_pages as sp  # noqa: E402
from PIL import Image  # noqa: E402

raw = open(os.path.join(SRC, "docs", "data.js")).read()
full = json.loads(raw[raw.index("{"):].rstrip().rstrip(";"))
_merge_detail(full, os.path.join(SRC, "docs"))
pick = {c["t"]: c for c in full["companies"] if c["t"] in ("NVDA", "IBM", "MSTR")}
mini = {"meta": {"price_date": "2026-10-01", "n_companies": 3},
        "companies": [copy.deepcopy(pick[t]) for t in ("NVDA", "IBM", "MSTR")],
        "sectors": full["sectors"]}
shutil.rmtree(og_cards.OUT_DIR, ignore_errors=True)
jpg = lambda t: os.path.join(og_cards.OUT_DIR, f"{t}.jpg")
man = og_cards.generate(mini)
check("a card per company plus the homepage card",
      all(os.path.exists(jpg(t)) for t in ("NVDA", "IBM", "MSTR", "site")))
im = Image.open(jpg("NVDA"))
check("cards are 1200x630, the size sharing apps expect", im.size == (1200, 630), im.size)
check("cards are small (<120 KB)", os.path.getsize(jpg("NVDA")) < 120_000, os.path.getsize(jpg("NVDA")))
check("negative-value company still gets a card", os.path.exists(jpg("MSTR")))

stamp = lambda t: os.path.getmtime(jpg(t))
before = {t: stamp(t) for t in ("NVDA", "IBM", "MSTR")}
mini["meta"]["price_date"] = "2026-10-02"
nv = mini["companies"][0]
nv["price"] *= 1.008; nv["upside"] -= 0.01
og_cards.generate(mini)
check("small daily moves do not redraw (keeps the repo small)",
      all(stamp(t) == before[t] for t in before))
check("...and keep the old version stamp",
      og_cards.load_manifest()["cards"]["NVDA"]["v"] == "2026-10-01")
nv["upside"] -= 0.03
og_cards.generate(mini)
m2 = og_cards.load_manifest()["cards"]
check("a 3-point upside move redraws the card", stamp("NVDA") != before["NVDA"] and m2["NVDA"]["v"] == "2026-10-02")
check("other cards untouched", stamp("IBM") == before["IBM"])
mini["companies"][1]["rating"] = "Strong Buy" if pick["IBM"]["rating"] != "Strong Buy" else "Sell"
og_cards.generate(mini)
check("a rating change redraws the card", og_cards.load_manifest()["cards"]["IBM"]["rating"] == mini["companies"][1]["rating"])
mini["companies"][1]["fv"] *= 1.03
mini["companies"][1]["upside"] += 0.005
v_before = os.path.getmtime(jpg("IBM"))
og_cards.generate(mini)
check("a 3% fair-value move redraws the card", os.path.getmtime(jpg("IBM")) != v_before)
mini["companies"] = mini["companies"][:2]
og_cards.generate(mini)
check("a dropped company's card is deleted", not os.path.exists(jpg("MSTR"))
      and "MSTR" not in og_cards.load_manifest()["cards"])

cards = sp.load_cards()
page = sp.company_page(mini["companies"][0], mini["sectors"], {c["t"]: c for c in mini["companies"]}, cards)
check("company page names its card, with a version so apps refetch",
      'og:image" content="https://free-flow-finance.pages.dev/company/_cards/NVDA.jpg?v=2026-10-02"' in page)
check("company page has the twitter image too", 'twitter:image' in page)
check("shared case links are forwarded into the app", "location.replace('../../#/company/NVDA'" in page)
page_none = sp.company_page(pick["MSTR"], mini["sectors"], {}, cards)
check("no card -> no broken image tag", "og:image" not in page_none)
check("seo_pages never needs Pillow", "PIL" not in open("seo_pages.py").read())
check("homepage names the site card", "company/_cards/site.jpg" in open("docs/index.html").read())


# ------------------------------------------------------------------------
section("October 2026 news review")
import re as _re  # noqa: E402
from build import load_companies as _lc  # noqa: E402
cos = _lc()
tk = {c["t"] for c in cos}
check("acquired / delisted companies removed (EA, WBD, ANSS)", not ({"EA", "WBD", "ANSS"} & tk))
check("Fiserv is listed under its current ticker", "FISV" in tk and "FI" not in tk)
check("every company has 3 thesis points and 3 risks",
      all(len(c["bull"]) == 3 and len(c["risks"]) == 3 for c in cos),
      [c["t"] for c in cos if len(c["bull"]) != 3 or len(c["risks"]) != 3])
items = [(c["t"], n) for c in cos for n in c.get("news", [])]
check("most companies carry recent developments", sum(1 for c in cos if c.get("news")) > 180)
check("every news item is dated inside the review window",
      all(_re.match(r"2026-(0[89]|1[0-2])-\d\d$", n["d"]) for _, n in items))
check("every news item links to an https source",
      all(n["u"].startswith("https://") for _, n in items))
check("at most four news items a company", all(len(c.get("news", [])) <= 4 for c in cos))
import fetch_prices as _fp  # noqa: E402
check("Marsh keeps quoting if its ticker changed", _fp.QUOTE_ALIASES.get("MMC") == "MRSH")

stale = os.path.join("docs", "company", "ZZZZ")
os.makedirs(stale, exist_ok=True)
open(os.path.join(stale, "index.html"), "w").write("old")
keep = os.path.join("docs", "company", "KEEPME")
os.makedirs(keep, exist_ok=True)
open(os.path.join(keep, "index.html"), "w").write("x")
open(os.path.join(keep, "notes.txt"), "w").write("someone's file")
pages = set(os.listdir(os.path.join("docs", "company")))
check("a broken company list never wipes the pages", sp.prune_company_pages(set()) == []
      and os.path.exists(stale))
gone = sp.prune_company_pages(pages - {"ZZZZ", "KEEPME"})
check("page of a company no longer covered is removed", gone == ["ZZZZ"] and not os.path.exists(stale))
check("a folder holding anything else is left alone", os.path.exists(os.path.join(keep, "notes.txt")))


# ------------------------------------------------------------------------
section("Fair value history on the charts")
import fv_history as fh2  # noqa: E402
def fake(day, fvs):
    return {"meta": {"price_date": day},
            "companies": [{"t": t, "fv": v} for t, v in fvs.items()]}
def run(cos, day):
    """One build: record, then publish data.js carrying the history, as build.py does."""
    hist, msg = fh2.record(cos, {"price_date": day})
    open("docs/data.js", "w").write("const FF_DATA = " + json.dumps(
        {"meta": {"price_date": day}, "companies": cos, "fvh": hist}) + ";")
    return msg
def pts(t):
    return fh2.load()["s"][t]["p"]

# Rebuild the past from git, the way the first run on GitHub will.
for f in (fh2.LEGACY_PATH, fh2.DATA_PATH):
    if os.path.exists(f):
        os.remove(f)
g = lambda *a: subprocess.run(["git", *a], cwd=work, capture_output=True, text=True)
g("init", "-q"); g("config", "user.email", "t@t"); g("config", "user.name", "t")
for day, fvs in (("2026-09-01", {"AAA": 100.0, "BBB": 50.0}),
                 ("2026-09-02", {"AAA": 100.4, "BBB": 50.0}),      # <1%: no new point
                 ("2026-09-03", {"AAA": 110.0, "BBB": -5.0}),      # BBB goes N/M
                 ("2026-09-04", {"AAA": 110.3, "BBB": -5.0})):     # model revised this day
    open("docs/data.js", "w").write("const FF_DATA = " + json.dumps(fake(day, fvs)) + ";")
    g("add", "docs/data.js"); g("commit", "-qm", day)
saved_updates = fh2.MODEL_UPDATES
fh2.MODEL_UPDATES = [("2026-09-04", "first revision")]
msg = run([{"t": "AAA", "fv": 111.0}, {"t": "BBB", "fv": 52.0}], "2026-09-07")
check("first run rebuilds the past from git history", "rebuilt 4 past days" in msg, msg)
check("small moves don't add points; real moves do; the update day starts a segment",
      [p[0] for p in pts("AAA")] == ["2026-09-01", "2026-09-03", "2026-09-04"], pts("AAA"))
check("a fair value that stops being meaningful is recorded as 0", [p[1] for p in pts("BBB")][:2] == [50.0, 0.0], pts("BBB"))
u = fh2.load()["updates"]
check("an update keeps the date it went live, even when first recorded later",
      u == [{"n": 1, "d": "2026-09-04", "label": "first revision"}], u)

run([{"t": "AAA", "fv": 111.5}], "2026-09-08")
check("the history survives from one build to the next inside data.js",
      fh2.load() is not None and pts("AAA")[0][0] == "2026-09-01")
check("companies that left coverage are dropped", "BBB" not in fh2.load()["s"])
fh2.MODEL_UPDATES = [("2026-09-04", "first revision"), (None, "second revision")]
run([{"t": "AAA", "fv": 111.5}], "2026-09-09")
u = fh2.load()["updates"]
check("a new line with no date is stamped with the day it first builds",
      [x["n"] for x in u] == [1, 2] and u[1]["d"] == "2026-09-09")
check("every company starts a segment on that day", pts("AAA")[-1] == ["2026-09-09", 111.5])
check("update 1 keeps its original date", u[0]["d"] == "2026-09-04")
run([{"t": "AAA", "fv": 112.0}], "2026-09-09")
check("a second build the same day doesn't duplicate points",
      [p[0] for p in pts("AAA")].count("2026-09-09") == 1)

# a site that only has the old standalone file carries it over
legacy = fh2.load()
os.remove(fh2.DATA_PATH)
open(fh2.LEGACY_PATH, "w").write("var FF_FV_HISTORY = " + json.dumps(legacy) + ";")
check("the old standalone history file is picked up", fh2.load() == legacy)
os.remove(fh2.LEGACY_PATH)
fh2.MODEL_UPDATES = saved_updates
check("the charts read the history from FF_DATA", "FF_DATA.fvh" in open("docs/charts.js").read())
check("the workflow commits data.js, so the history is published",
      "docs/data.js" in open(".github/workflows/update-prices.yml").read())
check("the real update list is well formed",
      all(isinstance(x, tuple) and len(x) == 2 for x in fh2.MODEL_UPDATES))


# ------------------------------------------------------------------------
section("Second model: peer multiples")
import multiples as mxm  # noqa: E402
import statistics  # noqa: E402
def co(t, sec="semis", mcap=100.0, fcf=5.0, rev=20.0, nd=0.0, sh=1.0, px=100.0, g=0.10, m=0.25):
    return {"t": t, "sec": sec, "mcap": mcap, "ev_now": mcap + nd, "ttm_fcf": fcf, "rev": rev,
            "netdebt": nd, "shares": sh, "price": px, "cagr5": g, "m0": m, "nd_ev": nd / (mcap + nd) if mcap + nd else 0}
peers = [co(f"P{i}", mcap=100 + i, fcf=5.0, rev=20.0) for i in range(6)]      # each EV/FCF = (100+i)/5
target = co("T", fcf=4.0, nd=10.0, sh=2.0, px=50.0)
mx = mxm.value(target, peers, peers + [target])
med = sorted((100 + i) / 5 for i in range(6))
want = (statistics.median(med) * 4.0 - 10.0) / 2.0
check("value = median peer EV/FCF x own FCF, less net debt, per share",
      mx and abs(mx["fv"] - round(want, 2)) < 0.01, (mx and mx["fv"], want))
check("trailing and forward readings, weights summing to 1",
      [m["id"] for m in mx["methods"]] == ["ttm", "fwd"] and abs(sum(m["w"] for m in mx["methods"]) - 1) < 1e-3,
      mx["methods"])
check("no growth spread in the sector -> no growth-adjusted reading", mx["reg"] is None)
check("range comes from the peers' quartile multiples", mx["fv_bear"] <= mx["fv"] <= mx["fv_bull"])
check("rating uses the same thresholds as the DCF", mx["rating"] == __import__("engine").rate(mx["upside"]))
check("the middle of the sensitivity grid is the fair value", abs(mx["grid"]["values"][2][2] - mx["fv"]) < 0.02, mx["grid"])
check("bridge adds up: blended value less net debt is equity",
      abs(mx["whole"] - mx["netdebt"] - mx["equity"]) < 0.02)
fwdp = [dict(p, model=[{"fcf": 10.0, "rev": 22.0}]) for p in peers]          # forward EV/FCF = (100+i)/10
fwdt = dict(target, model=[{"fcf": 8.0, "rev": 22.0}])
mxf = mxm.value(fwdt, fwdp, fwdp + [fwdt])
fm = [m for m in mxf["methods"] if m["id"] == "fwd"][0]
check("forward reading uses each company's year-one forecast",
      abs(fm["med"] - round(statistics.median([(100 + i) / 10 for i in range(6)]), 2)) < 0.01 and fm["own"] == 8.0, fm)
grow = [co(f"G{i}", mcap=100.0, fcf=100.0 / (10 + 100 * g), g=g) for i, g in enumerate([.02, .05, .08, .11, .14, .17, .20, .23])]
gt = co("GT", fcf=4.0, g=0.20)
mxg = mxm.value(gt, grow[:4], grow + [gt])
rm = [m for m in mxg["methods"] if m["id"] == "reg"]
check("when growth explains multiples, a growth-adjusted reading is blended in",
      mxg["reg"]["usable"] and rm and mxg["reg"]["r2"] > 0.9, mxg["reg"])
check("the growth-adjusted multiple reads the line at the company's own growth",
      rm and abs(rm[0]["med"] - (10 + 100 * 0.20)) < 1.5, rm)
check("weights renormalise to 1 with three readings", abs(sum(m["w"] for m in mxg["methods"]) - 1) < 1e-3)
falling = [co(f"F{i}", mcap=100.0, fcf=100.0 / (40 - 100 * g), g=g) for i, g in enumerate([.02, .05, .08, .11, .14, .17, .20, .23])]
mxfl = mxm.value(gt, falling[:4], falling + [gt])
check("a line that falls with growth is not used", mxfl["reg"] and not mxfl["reg"]["usable"]
      and all(m["id"] != "reg" for m in mxfl["methods"]), mxfl["reg"])
loss = co("L", fcf=-1.0, rev=8.0)
mxl = mxm.value(loss, peers, peers)
check("no positive cash flow -> valued on sales, and flagged",
      mxl["sales_only"] and mxl["methods"][0]["k"].startswith("EV/Sales") and mxl["reg"] is None, mxl["methods"])
bank = co("B", sec="financials", nd=500.0)
bpeers = [co(f"Q{i}", sec="financials", mcap=100.0, fcf=10.0, nd=900.0) for i in range(5)]
mxb = mxm.value(bank, bpeers, bpeers)
check("financials use equity multiples and ignore net debt",
      mxb["basis"] == "equity" and mxb["methods"][0]["k"].startswith("P/FCF") and abs(mxb["fv"] - 10.0 * 5.0 / 1.0) < 0.01, mxb)
wild = peers[:2] + [co("W", mcap=100.0, fcf=0.2)]                 # EV/FCF 500x is out of band
mxw = mxm.value(target, wild, peers + wild)
check("absurd multiples are left out; thin peer sets fall back to the sector",
      mxw["methods"][0]["from"] == "sector")
big = co("BIG", mcap=4000.0)
pk = mxm.pick_peers(big, [co(f"S{i}", mcap=10.0 * 3 ** i) for i in range(9)] + [big])
check("peers are the closest in size (and growth, margin, leverage)",
      [p["t"] for p in pk][:2] == ["S5", "S6"], [p["t"] for p in pk])
check("a company is never its own peer", "BIG" not in [p["t"] for p in pk])
check("closeness is 100 for a twin and falls with distance",
      mxm.closeness(big, dict(big, t="X")) == 100 > mxm.closeness(big, co("Y", mcap=400.0)) > mxm.closeness(big, co("Z", mcap=4.0)))
deep = co("D", fcf=1.0, nd=1000.0)
check("worth less than its debt -> no per-share value", mxm.value(deep, peers, peers)["fv"] == 0.0)

# the browser repeats the arithmetic for "Your case": it must agree for every company
_repo = os.path.dirname(os.path.abspath(__file__))
raw = open(os.path.join(_repo, "docs/data.js")).read()
live = json.loads(raw[raw.index("{"):].rstrip().rstrip(";"))
_merge_detail(live, os.path.join(_repo, "docs"))
js = open(os.path.join(_repo, "docs/multiples.js")).read()
js = js[:js.index("/* ---------------------------------------------------------- shared bits")]
parity = subprocess.run(["node", "-e", """
const fs = require('fs'), vm = require('vm');
const raw = fs.readFileSync(process.argv[2], 'utf8');
const ctx = { FF_DATA: JSON.parse(raw.slice(raw.indexOf('{')).trim().replace(/;$/, '')) };
{ const ap = require('path').join(require('path').dirname(process.argv[2]), 'company', '_data', 'all.js');
  if (fs.existsSync(ap)) { const a = fs.readFileSync(ap, 'utf8'); const det = JSON.parse(a.slice(a.indexOf('(') + 1, a.lastIndexOf(')')));
    for (const c of ctx.FF_DATA.companies) Object.assign(c, det[c.t] || {}); } }
ctx.byT = t => ctx.FF_DATA.companies.find(c => c.t === t);
vm.createContext(ctx);
vm.runInContext(process.argv[1] + ';this.FF_MX = FF_MX;', ctx);
let worst = 0, bad = [];
for (const c of ctx.FF_DATA.companies) {
  if (!c.mx) continue;
  const v = ctx.FF_MX.value(c);
  const d = Math.abs(v.fv - c.mx.fv) / Math.max(1, c.mx.fv);
  if (d > worst) worst = d;
  // The published figure is rounded to the cent, so on a fair value of a
  // dollar or two half a cent is already more than 0.1%. Judge those by the
  // cent they are published to; everything larger by the relative gap.
  if (d > 0.001 && Math.abs(v.fv - c.mx.fv) > 0.0051) bad.push(c.t + ' ' + v.fv.toFixed(2) + ' vs ' + c.mx.fv);
}
console.log(JSON.stringify({ worst, bad }));
""", js, os.path.join(_repo, "docs/data.js")], capture_output=True, text=True)
try:
    pr = json.loads(parity.stdout)
except Exception:
    pr = {"bad": ["node failed: " + parity.stderr[-300:]]}
check("the browser's multiples arithmetic matches the pipeline for every company",
      not pr["bad"] and sum(1 for c in live["companies"] if c.get("mx")) > 200, pr)
import re as _re  # noqa: E402
import fetch_history as _fh  # noqa: E402
_js_mk = _re.findall(r"\{ k: '([^']+)'", open(os.path.join(_repo, "docs/views.js")).read())
check("homepage market strip and the history fetch list the same series", _js_mk == _fh.MARKET, (_js_mk, _fh.MARKET))
check("indices and futures skip Twelve Data (no free coverage)", all(x in _fh.YAHOO_ONLY for x in _fh.MARKET + _fh.WORLD))
_tsrc = open(os.path.join(_repo, "docs/terminal.js")).read()
_tm = _re.findall(r"\{ k: '([^']+)', n:", _tsrc[_tsrc.index("const TMKT"):_tsrc.index("/* TMKT end */")])
check("every terminal market series is fetched, and nothing fetched is unused", set(_tm) == set(_fh.MARKET + _fh.WORLD) - {"^VIX"} or set(_tm) == set(_fh.MARKET + _fh.WORLD), sorted(set(_tm) ^ set(_fh.MARKET + _fh.WORLD)))
check("no series is fetched twice", len(set(_fh.MARKET + _fh.WORLD)) == len(_fh.MARKET + _fh.WORLD))
check("the page reads the model from data.js", "c.mx" in open("docs/views.js").read())


# ------------------------------------------------------------------------
section("Monte Carlo portfolio simulation")
_idx = open(os.path.join(_repo, "docs/index.html")).read()
check("montecarlo.js is loaded, and before the page code that uses it",
      'src="montecarlo.js"' in _idx and _idx.index("montecarlo.js") < _idx.index("views.js"))
import make_single_file as _msf  # noqa: E402
check("the single-file build includes montecarlo.js ahead of views.js",
      "montecarlo.js" in _msf.SCRIPTS and _msf.SCRIPTS.index("montecarlo.js") < _msf.SCRIPTS.index("views.js"))
_mc = subprocess.run(["node", os.path.join(_repo, "montecarlo_test.js")], capture_output=True, text=True, timeout=300)
_mc_tail = (_mc.stdout.strip().splitlines() or [_mc.stderr[-300:]])[-1]
check("the simulation engine passes its own maths checks (known answers, seeds, shrinkage)", _mc.returncode == 0, _mc_tail)
check("the Portfolio page only offers the panel when the engine loaded",
      "typeof FF_MC !== 'undefined'" in open(os.path.join(_repo, "docs/views.js")).read())


# ------------------------------------------------------------------------
section("Market map, Daily Ten, compare, glossary")
_app = open(os.path.join(_repo, "docs/app.js")).read()
for _js, _fn, _test, _what in (
        ("map.js", "viewMap", "map_test.js", "treemap layout: areas, overlaps, colour scale"),
        ("play.js", "viewPlay", "play_test.js", "same ten for everyone, 3-7 undervalued, streaks"),
        ("compare.js", "viewCompare", "compare_test.js", "rebasing, choosing an opponent"),
        ("glossary.js", "viewLearn", "glossary_test.js", "term matching, no overlaps")):
    check(f"{_js} is loaded after views.js and before app.js",
          f'src="{_js}"' in _idx and _idx.index("views.js") < _idx.index(_js) < _idx.index('src="app.js"'))
    check(f"the single-file build includes {_js} in the same place",
          _js in _msf.SCRIPTS and _msf.SCRIPTS.index("views.js") < _msf.SCRIPTS.index(_js) < _msf.SCRIPTS.index("app.js"))
    check(f"the router only uses {_js} when it loaded (a missed upload cannot blank the site)",
          f"typeof {_fn} === 'function'" in _app)
    _r = subprocess.run(["node", os.path.join(_repo, _test)], capture_output=True, text=True, timeout=300, cwd=_repo)
    check(f"{_test} passes ({_what})", _r.returncode == 0, (_r.stdout.strip().splitlines() or [_r.stderr[-300:]])[-1])
check("every page in the header menu has a route", all(f"route === '{r}'" in _app for r in ("map", "play", "compare", "learn")))


# ------------------------------------------------------------------------
section("Excel model download and model checks")
_xl = open(os.path.join(_repo, "docs/xlsx.js")).read()
_views = open(os.path.join(_repo, "docs/views.js")).read()
check("xlsx.js is loaded after views.js and before app.js",
      'src="xlsx.js"' in _idx and _idx.index("views.js") < _idx.index("xlsx.js") < _idx.index('src="app.js"'))
check("the single-file build includes xlsx.js in the same place",
      "xlsx.js" in _msf.SCRIPTS and _msf.SCRIPTS.index("views.js") < _msf.SCRIPTS.index("xlsx.js") < _msf.SCRIPTS.index("app.js"))
check("the spreadsheet library is pinned to an exact version on cdnjs",
      "cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js" in _xl)
check("the library is fetched only when someone asks for a workbook (not on page load)",
      "exceljs" not in open(os.path.join(_repo, "docs/index.html")).read().lower())
check("every Excel button is guarded, so a missed upload of xlsx.js cannot break the company page",
      _views.count("typeof FF_XLSX !== 'undefined'") + _views.count("typeof FF_XLSX === 'undefined'") >= 3
      and "typeof FF_XLSX === 'undefined'" in _app)
check("the workbook recalculates when opened (no stale cached values)", "fullCalcOnLoad = true" in _xl)
check("the DCF tab shows the model checks and the growth x margin grid",
      "${dcfChecksHTML(c)}" in _views and "${growthMarginGridHTML(c)}" in _views)
_xr = subprocess.run([sys.executable, os.path.join(_repo, "xlsx_test.py")], capture_output=True, text=True, timeout=1200, cwd=_repo)
_xt = (_xr.stdout.strip().splitlines() or [_xr.stderr[-300:]])[-1]
check("xlsx_test.py: workbooks recompute the site's values in LibreOffice (or skip without the tools)", _xr.returncode == 0, _xt)


# ------------------------------------------------------------------------
section("LBO check (docs/lbo.js)")
check("lbo.js loads before views.js and xlsx.js (the LBO tab and the LBO sheet both use it)",
      'src="lbo.js"' in _idx and _idx.index('src="lbo.js"') < _idx.index('src="views.js"') < _idx.index('src="xlsx.js"'))
check("the single-file build includes lbo.js in the same place",
      "lbo.js" in _msf.SCRIPTS and _msf.SCRIPTS.index("lbo.js") < _msf.SCRIPTS.index("views.js") < _msf.SCRIPTS.index("xlsx.js"))
check("the LBO tab, screener column and workbook sheet are all guarded, so a missed upload of lbo.js cannot break a page",
      "typeof FF_LBO !== 'undefined' ? FF_LBO.panelHTML(c)" in _views and "if (typeof FF_LBO === 'undefined') return null;" in _views
      and "typeof FF_LBO_REF === 'undefined'" in _xl and "if (typeof FF_LBO !== 'undefined') FF_LBO.mount(APP);" in _app)
_lr = subprocess.run([sys.executable, os.path.join(_repo, "lbo_test.py")], capture_output=True, text=True, timeout=900, cwd=_repo)
check("lbo_test.py: the buyout model and its Excel sheet agree (Excel part skips without the tools)", _lr.returncode == 0,
      (_lr.stdout.strip().splitlines() or [_lr.stderr[-300:]])[-1])


# ------------------------------------------------------------------------
section("Optional accounts, watchlist and saved cases")
import re  # noqa: E402
_acct = open(os.path.join(_repo, "docs/account.js")).read()
_cfg = open(os.path.join(_repo, "docs/auth-config.js")).read()
_cfg_code = re.sub(r"//[^\n]*", "", re.sub(r"/\*.*?\*/", "", _cfg, flags=re.S))   # the instructions mention the same words
_case = open(os.path.join(_repo, "docs/case.js")).read()
_rules = open(os.path.join(_repo, "firestore.rules")).read()
check("auth-config.js then account.js load after xlsx.js and before app.js",
      _idx.index('src="xlsx.js"') < _idx.index('src="auth-config.js"') < _idx.index('src="account.js"') < _idx.index('src="app.js"'))
check("the single-file build includes both in the same order",
      _msf.SCRIPTS.index("xlsx.js") < _msf.SCRIPTS.index("auth-config.js") < _msf.SCRIPTS.index("account.js") < _msf.SCRIPTS.index("app.js"))
check("auth-config.js defines firebaseConfig exactly once (a second paste would be a syntax error)",
      len(re.findall(r"^\s*(const|let|var)\s+firebaseConfig\b", _cfg_code, re.M)) == 1, "paste the Firebase block over the null line, not under it")
_cfg_ok = subprocess.run(["node", "--check", os.path.join(_repo, "docs/auth-config.js")], capture_output=True, text=True)
check("auth-config.js is valid JavaScript", _cfg_ok.returncode == 0, _cfg_ok.stderr[-200:])
_m = re.search(r"firebaseConfig\s*=\s*\{(.*?)\}", _cfg_code, re.S)
if _m:
    check("pasted settings include apiKey, authDomain and projectId", all(k in _m.group(1) for k in ("apiKey", "authDomain", "projectId")))
check("the Firebase scripts are pinned to one exact version and only fetched on demand",
      "firebasejs/${SDK_V}/firebase-${n}-compat.js" in _acct and re.search(r"SDK_V = '\d+\.\d+\.\d+'", _acct)
      and "firebasejs" not in _idx)
check("every account hook is guarded, so a missed upload of account.js cannot break a page",
      _views.count("typeof FF_ACCT !== 'undefined'") >= 4 and _app.count("typeof FF_ACCT !== 'undefined'") >= 1
      and _case.count("typeof FF_ACCT") >= 4 and "typeof viewPrivacy === 'function'" in _app)
check("the privacy page is routed and linked from the footer", "route === 'privacy'" in _app and 'href="#/privacy"' in _idx)
check("database rules: owner only, fixed fields, everything else refused",
      "request.auth.uid == uid" in _rules and "hasOnly(['v', 'data', 't', 'updated'])" in _rules
      and "match /{everything=**}" in _rules and "allow read, write: if false" in _rules)
_fields = re.search(r"const FIELDS = \[([^\]]+)\]", _acct).group(1)
check("the rules allow exactly the fields the site syncs",
      all(f in _rules for f in re.findall(r"'(\w+)'", _fields)))
_ar = subprocess.run(["node", os.path.join(_repo, "account_test.js")], capture_output=True, text=True, timeout=120, cwd=_repo)
check("account_test.js passes (sync merge rules)", _ar.returncode == 0, (_ar.stdout.strip().splitlines() or [_ar.stderr[-300:]])[-1])


# ------------------------------------------------------------------------
section("Bank model, global listings and the earnings calendar")
import datetime as _dt  # noqa: E402
import engine as _eng  # noqa: E402
_v = _eng.excess_return(100.0, 0.10, 0.10, 0.10, 0.02, 0.6, 1.0)["per_share"]
check("a bank earning exactly its cost of equity is worth its book value", abs(_v - 100.0) < 1e-9, _v)
_hi = _eng.excess_return(100.0, 0.15, 0.15, 0.10, 0.02, 0.6, 1.0)["per_share"]
_lo = _eng.excess_return(100.0, 0.07, 0.07, 0.10, 0.02, 0.6, 1.0)["per_share"]
check("above the cost of equity it is worth more than book, below it less", _hi > 100 > _lo, (_hi, _lo))
import build as _b  # noqa: E402
_cos = _b.load_companies()
_ri = [c for c in _cos if c.get("ri")]
check("banks and insurers carry excess-return inputs", len(_ri) >= 55, len(_ri))
check("every bank input passes validation", not [e for e in _b.validate(_cos) if "bank input" in e or "book value" in e])
check("the library has 1,000 companies with unique tickers", len(_cos) == 1000 and len({c["t"] for c in _cos}) == 1000, len(_cos))

# Two-layer data: data.js stays light, each company's detail is its own file.
import build as _b
_core_raw = open(os.path.join(SRC, "docs", "data.js")).read()
_core = json.loads(_core_raw[_core_raw.index("{"):].rstrip().rstrip(";"))
check("data.js leaves the long write-ups and model tables to the detail files",
      all(not any(k in c for k in ("desc", "news", "grid", "bull", "erm")) for c in _core["companies"]))
import gzip as _gz
check("data.js stays under 350 KB as sent to a phone (compressed)", len(_gz.compress(_core_raw.encode())) < 350e3, len(_gz.compress(_core_raw.encode())))
check("data.js keeps every peer's year-one forecast for the multiples",
      all(len(c.get("model", [])) <= 1 for c in _core["companies"]) and all(c.get("model") for c in _core["companies"] if c.get("rev")))
check("every company has its own detail file",
      all(os.path.exists(os.path.join(SRC, "docs", "company", "_data", _b.detail_file_name(c["t"]))) for c in _core["companies"]))
_full = _b.load_site_data(os.path.join(SRC, "docs"))
check("merging the detail back gives every company its full model and write-up",
      all(c.get("desc") and len(c.get("model", [])) >= 5 for c in _full["companies"]))
_ix = open(os.path.join(SRC, "docs", "index.html")).read()
check("the page loads detail.js after data.js and before the views",
      _ix.index('src="data.js"') < _ix.index('src="detail.js"') < _ix.index('src="views.js"'))
check("the single-file version inlines every company's detail",
      "company/_data/all.js" in open(os.path.join(SRC, "make_single_file.py")).read())
_nf = os.path.join(SRC, "docs", "404.html")
check("a real 404 page exists, so unknown addresses aren't served as the homepage",
      os.path.exists(_nf) and "noindex" in open(_nf).read())
_ap = open(os.path.join(SRC, "docs", "company", "AAPL", "index.html")).read()
check("company pages carry breadcrumb structured data", '"BreadcrumbList"' in _ap)
check("the detail folder sits inside docs/company, which the daily update commits",
      "docs/company" in open(os.path.join(SRC, ".github", "workflows", "update-prices.yml")).read())
from foreign_listings import FOREIGN_LISTINGS as _FL, to_usd as _usd, FALLBACK_USD as _FB  # noqa: E402
check("every home-exchange listing is a company in the library", set(_FL) <= {c["t"] for c in _cos}, set(_FL) - {c["t"] for c in _cos})
check("London prices in pence are divided by 100", abs(_usd("RR") - _FB["GBP"] / 100) < 1e-12)
check("every listing's currency has a fallback rate", all(cur.replace("GBp", "GBP") in _FB for _, cur in _FL.values()))
import fetch_prices as _fp, fetch_history as _fh, fetch_fundamentals as _ff  # noqa: E402
check("prices and charts use the same home-exchange table", {t: y for t, (y, _) in _fp.FOREIGN.items()} == {t: y for t, (y, _) in _fh.FOREIGN.items()})
check("the fundamentals feed skips every home-exchange listing", set(_FL) <= _ff.SKIP)
import fetch_earnings as _fe  # noqa: E402
_row = _fe.clean({"date": "2026-12-01", "hour": "amc", "quarter": 4, "year": 2026, "epsEstimate": 1.234567, "revenueEstimate": 5.5e10, "epsActual": None})
check("earnings rows keep date, timing, estimates; revenue in $ billions", _row == {"d": "2026-12-01", "h": "amc", "q": 4, "y": 2026, "eps_e": 1.2346, "rev_e": 55.0}, _row)
check("a row without a valid date is dropped", _fe.clean({"date": "soon"}) is None)
_tmp = os.path.join(os.path.dirname(os.path.abspath(_b.__file__)), "earnings.json")
_had = os.path.exists(_tmp)
if not _had:
    _today = _dt.date(2026, 11, 20)
    json.dump({"AAA": {"next": {"d": "2026-11-25"}}, "BBB": {"next": {"d": "2026-11-18"}},
               "CCC": {"last": {"d": "2026-10-01", "eps_a": 1}}, "_fetched_at": "2026-11-20T00:00:00Z"}, open(_tmp, "w"))
    _cs = [{"t": "AAA"}, {"t": "BBB"}, {"t": "CCC"}]
    _m = {}
    try:
        _b.apply_earnings(_cs, _m, today=_today)
    finally:
        os.remove(_tmp)
    check("earnings: upcoming kept, a passed date becomes 'reported', old reports dropped",
          _cs[0].get("earn") == {"next": {"d": "2026-11-25"}} and _cs[1].get("earn") == {"last": {"d": "2026-11-18"}} and "earn" not in _cs[2], _cs)
check("earnings.js loads after account.js and before app.js",
      _idx.index('src="account.js"') < _idx.index('src="earnings.js"') < _idx.index('src="app.js"')
      and _msf.SCRIPTS.index("earnings.js") < _msf.SCRIPTS.index("app.js"))
_wf = open(os.path.join(_repo, ".github/workflows/update-prices.yml")).read()
check("terminal.js loads after earnings.js and before app.js, in the page and the single file",
      _idx.index('src="earnings.js"') < _idx.index('src="terminal.js"') < _idx.index('src="app.js"')
      and _msf.SCRIPTS.index("earnings.js") < _msf.SCRIPTS.index("terminal.js") < _msf.SCRIPTS.index("app.js"))
check("the terminal has a route and is mounted", "route === 'terminal'" in open(os.path.join(_repo, "docs", "app.js")).read() and "mountTerminal(APP)" in open(os.path.join(_repo, "docs", "app.js")).read())
check("the daily run fetches the earnings calendar (its own step, or from fetch_prices.py)",
      "python fetch_prices.py" in _wf and ("python fetch_earnings.py" in _wf
      or "fetch_earnings.main()" in open(os.path.join(_repo, "fetch_prices.py")).read()))
check("the setup guide's copy of the workflow matches", "python fetch_earnings.py" in open(os.path.join(_repo, "SETUP-auto-price-updates.txt")).read())


# ------------------------------------------------------------------------
shutil.rmtree(work, ignore_errors=True)
print("\n" + "=" * 68)
print(f"PASSED {len(PASS)}   FAILED {len(FAIL)}")
if FAIL:
    print("Failed: " + "; ".join(FAIL))
print("=" * 68)
sys.exit(1 if FAIL else 0)
