"""python news_test.py — the News page: company announcements from the SEC, the
daily brief, the RSS feed and exchange rates. No network; works in a copy."""

import datetime as dt
import json
import os
import shutil
import sys
import tempfile
import xml.dom.minidom

SRC = os.path.dirname(os.path.abspath(__file__))
work = tempfile.mkdtemp(prefix="ff_news_")
shutil.copytree(SRC, work, dirs_exist_ok=True, ignore=shutil.ignore_patterns("__pycache__", ".git", "files*"))
os.chdir(work)
sys.path.insert(0, work)
bad = 0


def ok(name, cond, extra=""):
    global bad
    bad += not cond
    print(("PASS " if cond else "FAIL ") + name + (f"   {extra}" if extra != "" and not cond else ""))


print("Announcements")
import fetch_filings as ff                       # noqa: E402
today = dt.date.today()
D = lambda n: (today - dt.timedelta(days=n)).isoformat()   # noqa: E731
sub = {"cik": "320193", "filings": {"recent": {
    "accessionNumber": ["0000320193-26-000101", "0000320193-26-000100", "0000320193-26-000099", "0000320193-26-000098", "0000320193-26-000001"],
    "filingDate": [D(1), D(2), D(2), D(3), D(300)],
    "form": ["8-K", "4", "6-K", "10-Q", "8-K"],
    "items": ["2.02,9.01", "", "", "", "5.02"],
    "primaryDocument": ["aapl-8k.htm", "x.xml", "a.htm", "", "old.htm"]}}}
rows = ff.clean(sub, 320193, D(10))
ok("only the forms people care about, only recent ones", [r["f"] for r in rows] == ["8-K", "6-K", "10-Q"], rows)
ok("the link goes to the document", rows[0]["u"] == "https://www.sec.gov/Archives/edgar/data/320193/000032019326000101/aapl-8k.htm", rows[0]["u"])
ok("item numbers are read", rows[0]["i"] == ["2.02", "9.01"])
ok("an empty or odd answer gives nothing", ff.clean({}, 1, D(10)) == [] and ff.clean(None, 1, D(10)) == [] and ff.clean({"filings": {"recent": {"form": ["8-K"]}}}, 1, D(10)) == [])
ok("the SEC is told who is asking", "@" in ff.AGENT and "FreeFlow" in ff.AGENT)

import brief                                     # noqa: E402
ok("results are described in plain words", brief.describe({"f": "8-K", "i": ["2.02", "9.01"]}) == ("Published results", True))
ok("the most important item wins", brief.describe({"f": "8-K", "i": ["9.01", "5.02", "1.03"]})[0] == "Filed for bankruptcy")
ok("exhibits alone are minor", brief.describe({"f": "8-K", "i": ["9.01"]})[1] is False)

calls = []
table = {str(i): {"cik_str": 1000 + i, "ticker": f"T{i}", "title": "x"} for i in range(1200)}
table["a"] = {"cik_str": 320193, "ticker": "AAPL", "title": "Apple Inc."}
table["b"] = {"cik_str": 1067983, "ticker": "BRK-B", "title": "BERKSHIRE HATHAWAY INC"}
table["c"] = {"cik_str": 789019, "ticker": "MSFT", "title": "MICROSOFT CORP"}


def fake(url):
    calls.append(url)
    if url == ff.TICKERS:
        return table, None
    return (None, "HTTP 503") if "0000789019" in url else (sub, None)


ff.get, ff.time = fake, type("T", (), {"sleep": staticmethod(lambda s: None), "time": staticmethod(ff.time.time), "strftime": staticmethod(ff.time.strftime), "gmtime": staticmethod(ff.time.gmtime)})
sys.argv = ["fetch_filings.py"]
json.dump({"MSFT": [{"d": D(1), "f": "8-K", "i": ["2.02"], "u": "https://www.sec.gov/x"}]}, open("filings.json", "w"))
out, sys.stdout = sys.stdout, open(os.devnull, "w")
ff.main()
sys.stdout = out
F = json.load(open("filings.json"))
ok("one request a company, Berkshire's B shares included", len(calls) == 4 and "BRK.B" in F and "AAPL" in F, calls)
ok("a company the SEC would not answer for keeps its old list", len(F["MSFT"]) == 1)
ff.get = lambda u: (None, "HTTP 403")
out, sys.stdout = sys.stdout, open(os.devnull, "w")
r = ff.main()
sys.stdout = out
ok("refused altogether: the old file stays, nothing breaks", r == 0 and json.load(open("filings.json")) == F)

print("The brief")
import build                                     # noqa: E402
site = build.load_site_data()
site["companies"][0].setdefault("news", [])
hist = build._load_history_file()
day = site["meta"]["price_date"]
F = {"AAPL": [{"d": day, "f": "8-K", "i": ["5.02"], "u": "https://www.sec.gov/Archives/a.htm"}, {"d": day, "f": "8-K", "i": ["2.02"], "u": "javascript:alert(1)"}],
     "NOPE": [{"d": day, "f": "8-K", "i": ["2.02"], "u": "https://www.sec.gov/b.htm"}]}
json.dump(F, open("filings.json", "w"))
if os.path.exists(brief.FILE):
    os.remove(brief.FILE)
B = brief.make(site, hist, [{"ticker": "AAPL", "from": "Hold", "to": "Sell"}, {"ticker": "KO", "from": "Hold", "to": "Buy", "rev": 1}])
ok("a brief is made", bool(B) and B["d"] == day and len(B["lines"]) >= 3)
by = {c["t"]: c for c in site["companies"]}
c = hist["^GSPC"]["c"]
ok("the index move is the real one", abs(B["idx"]["c"] - (c[-1] / c[-2] - 1)) < 1e-4)
ok("falls are falls and rises are rises, biggest first", all(r["c"] < 0 for r in B["dn"]) and all(r["c"] > 0 for r in B["up"]) and B["dn"] == sorted(B["dn"], key=lambda r: r["c"]))
ok("small companies cannot lead the lists", all(by[r["t"]]["mcap"] >= brief.BIG for r in B["dn"] + B["up"]))
ok("only a link to the SEC counts as an announcement, only for our companies", [f["t"] for f in B["fl"]] == ["AAPL"], B["fl"])
ok("a rating changed by the market is listed, one changed by our own correction is not", [r["t"] for r in B["rc"]] == ["AAPL"], B["rc"])
ok("no reason is older than four days", all((dt.date.fromisoformat(day) - dt.date.fromisoformat(r["why"]["d"])).days <= 4 for r in B["up"] + B["dn"] if r.get("why")))
ok("every story has a source", all(n["u"].startswith("https://") for n in B["st"]), [n for n in B["st"] if not n["u"].startswith("https://")][:2])
brief.write(B)
B2 = brief.make(site, hist, [])
ok("a second run on the same day keeps the day's rating changes and lists the day once", B2["rc"] == B["rc"] and len(B2["days"]) == 1)
B["days"].insert(1, dict(B["days"][0], d="2026-12-21", head="<b>Yesterday & co</b>"))
brief.write(B)
ok("earlier days are kept", [e["d"] for e in brief.make(site, hist, [])["days"]] == [day, "2026-12-21"])

infl = json.loads(json.dumps(hist))
from foreign_listings import FOREIGN_LISTINGS, FALLBACK_USD, currencies, fetch_rates, parse_ecb   # noqa: E402
sek = [t for t, (_s, cur) in FOREIGN_LISTINGS.items() if cur == "CHF" and t in infl and infl[t]["to"] == day]
for t in sek:
    infl[t]["c"][-1] = infl[t]["c"][-2] * 1.08
out, sys.stdout = sys.stdout, open(os.devnull, "w")
B3 = brief.make(site, infl, [])
sys.stdout = out
ok(f"a whole currency jumping 8% in a day is treated as a slip, not as news ({len(sek)} companies)", len(sek) > 5 and not {r["t"] for r in B3["up"]} & set(sek))

urls = brief.write_pages(B, site["companies"], {})
P = open(os.path.join(brief.FOLDER, day, "index.html")).read()
ok("the day has its own page, and is in the list for search engines", f"{brief.SITE}/sector/news/{day}/" in urls and B["head"].replace("&", "&amp;") in P)
ok("text from outside cannot inject markup", "<b>Yesterday" not in P)
X = xml.dom.minidom.parse(os.path.join(brief.FOLDER, "feed.xml"))
ok("the feed is valid and has one entry a day", len(X.getElementsByTagName("item")) == 2 and "<b>" in X.getElementsByTagName("item")[1].getElementsByTagName("title")[0].firstChild.data)
ok("numbers use plain words", brief.verb(-0.0042) == "slipped" and brief.verb(0.013) == "jumped" and brief.verb(0) == "ended flat" and brief.pct(-0.05, True) == "−5.0%")

print("Exchange rates")
xmltext = "<Cube time='2026-12-21'><Cube currency='USD' rate='1.0707'/><Cube currency='INR' rate='98.9060'/><Cube currency='SEK' rate='11.2465'/></Cube>"
ecb = parse_ecb(xmltext)
ok("the central bank's list is read", abs(ecb["INR"] - 0.0108254) < 1e-6 and ecb["EUR"] == 1.0707 and parse_ecb("") == {} and parse_ecb("<html>") == {})
quiet = lambda *_: None                          # noqa: E731
r = fetch_rates(lambda s: (0.01, None) if s == "INRUSD=X" else (None, "x"), pause=0, log=quiet, ecb=ecb)
ok("a rupee rounded to one cent is not believed", abs(r["INR"] - 0.0108254) < 1e-6, r["INR"])
r = fetch_rates(lambda s: ({"USDINR=X": 92.4, "USDSEK=X": 12.5}.get(s), None), pause=0, log=quiet, ecb=ecb)
ok("a good quote is used, a bad one replaced", abs(r["INR"] - 1 / 92.4) < 1e-9 and abs(r["SEK"] - 1.0707 / 11.2465) < 1e-9)
r = fetch_rates(lambda s: (None, "down"), pause=0, log=quiet, ecb={})
ok("everything down: every currency still has a sensible rate", set(currencies()) <= set(r) and all(r[c] == FALLBACK_USD[c] for c in currencies()))
import fetch_history as fh                       # noqa: E402
ok("charts keep enough digits for exchange rates", fh.tidy(0.0108254) == 0.010825 and fh.tidy(1.07074) == 1.0707 and fh.tidy(341.5449) == 341.54)

shutil.rmtree(work, ignore_errors=True)
print(f"\n{'ALL PASSED' if not bad else str(bad) + ' FAILED'}")
sys.exit(1 if bad else 0)
