"""Fetch what US-listed companies told the SEC this week into filings.json.

When something important happens (results, a takeover, a new boss, a cyber
attack) a US-listed company must file an "8-K" with the SEC, usually within
four working days. Those filings are public, free and official, so they make
an honest news wire: no headlines written by anyone else, and a link to the
document itself.

One request per company to data.sec.gov, which allows 10 a second; this stays
well under that and takes about three minutes. fetch_prices.py runs it once a
day. Nothing here is required: if the SEC refuses, the old list stays.

    python fetch_filings.py             # fetch and write filings.json
    python fetch_filings.py --test AAPL # show what one company filed
"""

import datetime as dt
import gzip
import json
import os
import sys
import time
import urllib.error
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

OUT = os.path.join(HERE, "filings.json")
TICKERS = "https://www.sec.gov/files/company_tickers.json"
SUBMISSIONS = "https://data.sec.gov/submissions/CIK{:010d}.json"
DOCUMENT = "https://www.sec.gov/Archives/edgar/data/{}/{}/{}"
# The SEC asks every program to say who runs it and how to reach them.
AGENT = os.environ.get("SEC_USER_AGENT") or "FreeFlow Finance gabrielgiard@users.noreply.github.com"
PAUSE = 0.13
DAYS = 10
MAX_MINUTES = 7
GIVE_UP_AFTER = 12        # refusals in a row: the SEC is not answering today

FORMS = {"8-K", "10-Q", "10-K", "6-K", "20-F", "40-F", "DEFM14A", "S-4"}


def get(url):
    try:
        req = urllib.request.Request(url, headers={"User-Agent": AGENT, "Accept-Encoding": "gzip"})
        with urllib.request.urlopen(req, timeout=25) as r:
            raw = r.read()
            if r.headers.get("Content-Encoding") == "gzip" or raw[:2] == b"\x1f\x8b":
                raw = gzip.decompress(raw)
            return json.loads(raw.decode("utf-8")), None
    except urllib.error.HTTPError as e:
        return None, f"HTTP {e.code}"
    except Exception as e:  # network, JSON
        return None, type(e).__name__


def cik_map(table):
    """{ticker: number} from the SEC's own list."""
    out = {}
    for row in (table or {}).values():
        if isinstance(row, dict) and row.get("ticker") and isinstance(row.get("cik_str"), int):
            out[str(row["ticker"]).upper()] = row["cik_str"]
    return out


def clean(sub, cik, since):
    """One company's recent filings -> the few the site shows."""
    rec = ((sub or {}).get("filings") or {}).get("recent") or {}
    cols = [rec.get(k) or [] for k in ("form", "filingDate", "accessionNumber", "primaryDocument", "items")]
    n = min((len(c) for c in cols[:4]), default=0)
    out, seen = [], set()
    for i in range(n):
        form, day, acc, doc = (cols[k][i] for k in range(4))
        if form not in FORMS or not isinstance(day, str) or day < since or not acc:
            continue
        items = [x.strip() for x in str(cols[4][i] if i < len(cols[4]) else "").split(",") if x.strip()]
        # A foreign company may file five 6-Ks in a day; one line is enough.
        key = (form, day) if form == "6-K" else acc
        if key in seen:
            continue
        seen.add(key)
        folder = str(acc).replace("-", "")
        out.append({"d": day, "f": form, "i": items,
                    "u": DOCUMENT.format(cik, folder, doc) if doc else DOCUMENT.format(cik, folder, "")})
    return out


def main():
    args = sys.argv[1:]
    from build import load_companies
    from foreign_listings import FOREIGN_LISTINGS, yahoo_symbol
    table, err = get(TICKERS)
    ciks = cik_map(table)
    if err or len(ciks) < 1000:
        print(f"SEC company list not available ({err or 'too short'}) — announcements not updated.")
        return 0
    if args[:1] == ["--test"]:
        t = (args[1:] or ["AAPL"])[0]
        sub, err = get(SUBMISSIONS.format(ciks[yahoo_symbol(t)]))
        print(err or json.dumps(clean(sub, ciks[yahoo_symbol(t)], "2000-01-01")[:6], indent=1))
        return 0

    todo = [c["t"] for c in load_companies() if c["t"] not in FOREIGN_LISTINGS and yahoo_symbol(c["t"]) in ciks]
    since = (dt.date.today() - dt.timedelta(days=DAYS)).isoformat()
    started, found, asked, in_a_row = time.time(), {}, 0, 0
    try:
        old = json.load(open(OUT))
    except (OSError, ValueError):
        old = {}
    for t in todo:
        if time.time() - started > MAX_MINUTES * 60:
            print(f"  stopped after {MAX_MINUTES} minutes; the rest keep yesterday's list")
            break
        cik = ciks[yahoo_symbol(t)]
        sub, err = get(SUBMISSIONS.format(cik))
        asked += 1
        time.sleep(PAUSE)
        if err:
            in_a_row += 1
            if in_a_row >= GIVE_UP_AFTER:
                print(f"  the SEC refused {in_a_row} requests in a row ({err}); stopping")
                break
            continue
        in_a_row = 0
        found[t] = clean(sub, cik, since)
    out = {t: v for t, v in old.items() if not t.startswith("_") and isinstance(v, list)}
    out.update(found)
    out = {t: v for t, v in out.items() if v}
    if not found:
        print("No announcements fetched — filings.json left as it was.")
        return 0
    out["_fetched_at"] = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    with open(OUT, "w") as f:
        json.dump(out, f, separators=(",", ":"))
    print(f"SEC announcements: {sum(len(v) for k, v in out.items() if not k.startswith('_'))} "
          f"from {len(found)} companies ({asked} requests)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
