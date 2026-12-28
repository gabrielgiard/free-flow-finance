"""The daily brief: what moved, and what it did to our numbers.

Written by build.py from the site's own data, so every sentence can be checked
against a figure on the site. It makes three things:

    docs/company/_data/brief.js      what the News page (#/news) shows
    docs/sector/news/                the same brief as plain pages for search
                                     engines and for people without JavaScript,
                                     one folder per day
    docs/sector/news/feed.xml        the RSS feed (also at /feed.xml)

All of it sits in folders the daily workflow already saves.
"""

import datetime as dt
import html
import json
import os
import re
import statistics

HERE = os.path.dirname(os.path.abspath(__file__))
DOCS = os.path.join(HERE, "docs")
FILE = os.path.join(DOCS, "company", "_data", "brief.js")
FOLDER = os.path.join(DOCS, "sector", "news")
SITE = "https://free-flow-finance.pages.dev"
KEEP_DAYS = 60            # days listed on the page
KEEP_PAGES = 400          # day pages kept for search engines
BIG, HUGE = 10, 50        # $ billions: who can lead a list, who can make the headline

# What an 8-K item number means, in the order people care about.
ITEMS = [
    ("1.03", "Filed for bankruptcy"), ("4.02", "Says past accounts can't be relied on"),
    ("1.05", "Reported a cyber attack"), ("5.01", "Changed owner"),
    ("2.01", "Completed a purchase or sale"), ("2.05", "Announced restructuring costs"),
    ("2.06", "Wrote down the value of an asset"), ("3.01", "Received a listing warning, or is moving exchange"),
    ("1.01", "Signed a major agreement"), ("1.02", "Ended a major agreement"),
    ("2.02", "Published results"), ("5.02", "Changed a director or top manager"),
    ("2.04", "Must repay a debt early"), ("2.03", "Took on new debt"), ("4.01", "Changed auditor"),
    ("3.02", "Sold new shares privately"), ("3.03", "Changed shareholders' rights"),
    ("5.07", "Published shareholder votes"), ("5.03", "Changed its by-laws"),
    ("8.01", "Made an announcement"), ("7.01", "Published an investor update"),
]
FORMS = {"10-Q": "Published its quarterly report", "10-K": "Published its annual report",
         "20-F": "Published its annual report", "40-F": "Published its annual report",
         "6-K": "Published an announcement", "DEFM14A": "Asked shareholders to vote on a merger",
         "S-4": "Filed the papers for a merger"}
MINOR = {"8.01", "7.01", "5.07", "5.03", "3.03", "2.03"}


def describe(f):
    """(what happened, does it matter) for one filing."""
    if f.get("f") != "8-K":
        return FORMS.get(f.get("f"), "Filed a document"), f.get("f") not in ("6-K",)
    codes = f.get("i") or []
    for code, words in ITEMS:
        if code in codes:
            return words, code not in MINOR
    return "Made an announcement", False


def pct(v, sign=False):
    s = f"{abs(v) * 100:.1f}%"
    return (("+" if v >= 0 else "−") + s) if sign else s


def verb(v):
    a = abs(v)
    up = v > 0
    if a < 0.0005:
        return "ended flat"
    if a < 0.005:
        return "edged up" if up else "slipped"
    if a < 0.012:
        return "rose" if up else "fell"
    if a < 0.025:
        return "jumped" if up else "dropped"
    return "soared" if up else "plunged"


def long_day(iso):
    d = dt.date.fromisoformat(iso)
    return f"{d:%A} {d.day} {d:%B %Y}"


def short(c):
    n = re.sub(r"\s*\([^)]*\)", "", c["n"])
    n = re.sub(r",?\s+(Inc|Incorporated|Corp|Corporation|plc|PLC|N\.V|S\.A|SE|AG|Ltd|Limited|Company|Co|Holdings?|Group|A/S|AB|ASA|S\.p\.A)\.?(?=\s|$|,)", "", n)
    n = re.sub(r",?\s+(Inc|Corp|Corporation|Company|Co|Ltd|plc)\.?$", "", n).strip(" ,.&")
    return n or c["n"]


def closes(series):
    return [v for v in (series or {}).get("c", []) if isinstance(v, (int, float)) and v > 0]


def previous():
    try:
        s = open(FILE).read()
        return json.loads(s[s.index("{"):s.rindex("}") + 1])
    except (OSError, ValueError):
        return {}


def load_filings(tickers, old):
    """This week's announcements, newest first. filings.json only exists while
    the daily update runs, so the last published list is the fallback."""
    try:
        raw = json.load(open(os.path.join(HERE, "filings.json")))
    except (OSError, ValueError):
        return [f for f in old.get("fl", []) if f.get("t") in tickers]
    out = []
    for t, rows in raw.items():
        if t.startswith("_") or t not in tickers or not isinstance(rows, list):
            continue
        for f in rows:
            u = str(f.get("u") or "")
            if not re.match(r"\d{4}-\d\d-\d\d$", str(f.get("d"))) or not u.startswith("https://www.sec.gov/"):
                continue
            words, big = describe(f)
            out.append({"t": t, "d": f["d"], "f": f.get("f"), "h": words, "u": u, **({"b": 1} if big else {})})
    return out


def make(data, hist, rating_changes=()):
    """The brief for the session the site's prices come from, or None when
    there is not enough price history to say anything."""
    companies, meta = data["companies"], data["meta"]
    by = {c["t"]: c for c in companies}
    day = meta.get("price_date")
    idx = closes(hist.get("^GSPC"))
    if not day or len(idx) < 2:
        return None
    old = previous()

    moves = {}
    for c in companies:
        s = hist.get(c["t"])
        cl = closes(s)
        if len(cl) < 2 or c.get("pd") != day or s.get("to") != day:
            continue
        moves[c["t"]] = cl[-1] / cl[-2] - 1
    # Every company of one currency jumping together is an exchange-rate slip,
    # not news. Leave that whole group out of the day's list.
    try:
        from foreign_listings import FOREIGN_LISTINGS
        groups = {}
        for t in moves:
            if t in FOREIGN_LISTINGS:
                groups.setdefault(FOREIGN_LISTINGS[t][1], []).append(t)
        for cur, ts in groups.items():
            if len(ts) >= 2 and abs(statistics.median(moves[t] for t in ts)) > 0.025:
                print(f"  brief: {len(ts)} {cur} companies left out, their median move looks like an exchange-rate slip")
                for t in ts:
                    del moves[t]
    except ImportError:
        pass
    if len(moves) < 50:
        return None

    filings = load_filings(set(by), old)
    filings.sort(key=lambda f: (f["d"], f.get("b", 0), by[f["t"]]["mcap"]), reverse=True)
    stories = [{"t": c["t"], "d": n["d"], "h": n["h"], "u": n.get("u", "")}
               for c in companies for n in (c.get("news") or []) if n.get("d") and n.get("h")]
    stories.sort(key=lambda n: (n["d"], by[n["t"]]["mcap"]), reverse=True)

    def why(t):
        """Something dated in the four days up to the move that may explain it."""
        lo = (dt.date.fromisoformat(day) - dt.timedelta(days=4)).isoformat()
        for n in stories:
            # yesterday's "shares rose 17%" does not explain today's fall
            if n["t"] == t and lo <= n["d"] <= day and (n["d"] == day or not re.search(r"\bshares (rose|fell|jumped)", n["h"], re.I)):
                return {"h": n["h"], "u": n["u"], "d": n["d"]}
        for f in filings:
            if f["t"] == t and lo <= f["d"] <= day and f.get("b"):
                return {"h": f["h"], "u": f["u"], "d": f["d"]}
        return None

    def row(t):
        w = why(t)
        return {"t": t, "c": round(moves[t], 4), **({"why": w} if w else {})}

    big = sorted((t for t in moves if by[t]["mcap"] >= BIG), key=lambda t: moves[t])
    dn = [row(t) for t in big[:8] if moves[t] < 0]
    up = [row(t) for t in big[::-1][:8] if moves[t] > 0]

    sectors = []
    for s in data["sectors"]:
        m = [c for c in companies if c["sec"] == s["k"] and c["t"] in moves]
        cap = sum(c["mcap"] for c in m)
        if len(m) >= 5 and cap:
            sectors.append({"k": s["k"], "n": s["n"], "c": round(sum(c["mcap"] * moves[c["t"]] for c in m) / cap, 4)})
    sectors.sort(key=lambda s: -s["c"])

    crossed = {"above": [], "below": []}
    for t in moves:
        c = by[t]
        if c["fv"] <= 0:
            continue
        before = c["fv"] / (c["price"] / (1 + moves[t])) - 1
        if before > 0 >= c["upside"]:
            crossed["above"].append(t)
        elif before < 0 <= c["upside"]:
            crossed["below"].append(t)
    for k in crossed:
        crossed[k] = sorted(crossed[k], key=lambda t: -by[t]["mcap"])[:12]

    high, low = [], []
    for t in moves:
        cl = closes(hist.get(t))[-252:]
        if len(cl) >= 200:
            if cl[-1] >= max(cl):
                high.append(t)
            elif cl[-1] <= min(cl):
                low.append(t)
    high.sort(key=lambda t: -by[t]["mcap"])
    low.sort(key=lambda t: -by[t]["mcap"])

    mem = [c for c in companies if c.get("sp")]
    mm = [moves[c["t"]] for c in mem if c["t"] in moves]
    adv, dec = sum(1 for m in mm if m > 0), sum(1 for m in mm if m < 0)
    total = sum(c["mcap"] for c in mem)
    gap = sum(max(c["fv"], 0) * c["shares"] for c in mem) / total - 1 if len(mem) >= 100 and total else None
    level, chg = idx[-1], idx[-1] / idx[-2] - 1

    rc = {r["t"]: r for r in (old.get("rc") or []) if old.get("d") == day and r.get("t") in by}
    for r in rating_changes:
        if r.get("ticker") in by and not r.get("rev"):
            rc[r["ticker"]] = {"t": r["ticker"], "from": r["from"], "to": r["to"]}
    rc = sorted(rc.values(), key=lambda r: -by[r["t"]]["mcap"])

    horizon = (dt.date.fromisoformat(day) + dt.timedelta(days=8)).isoformat()
    soon = sorted(({"t": c["t"], "d": c["earn"]["next"]["d"], "h": c["earn"]["next"].get("h", "")}
                   for c in companies if (c.get("earn") or {}).get("next") and day < c["earn"]["next"]["d"] <= horizon),
                  key=lambda e: (e["d"], -by[e["t"]]["mcap"]))[:24]

    # ---- words
    huge = sorted((t for t in moves if by[t]["mcap"] >= HUGE), key=lambda t: moves[t])
    lead = max(huge, key=lambda t: abs(moves[t]), default=None)
    head = f"S&P 500 {verb(chg)}" + ("" if abs(chg) < 0.0005 else f" {pct(chg)}")
    if lead and abs(moves[lead]) >= 0.03:
        head += f"; {short(by[lead])} {'up' if moves[lead] > 0 else 'down'} {pct(moves[lead])}"
    lines = [f"The S&P 500 {verb(chg)}{'' if abs(chg) < 0.0005 else ' ' + pct(chg)}, to {level:,.0f}."
             + (f" {adv} of its companies rose and {dec} fell." if adv + dec > 300 else "")]
    if len(sectors) >= 4:
        a, z = sectors[0], sectors[-1]
        lines.append(f"{a['n']} did best ({pct(a['c'], True)}) and {z['n']} did worst ({pct(z['c'], True)}).")
    if lead and abs(moves[lead]) >= 0.03:
        c = by[lead]
        s = f"{short(c)} had the biggest move among companies worth more than ${HUGE} billion: {'up' if moves[lead] > 0 else 'down'} {pct(moves[lead])}."
        if c["fv"] > 0:
            k = c["price"] / c["fv"]
            s += (" It costs about what we think it is worth." if abs(k - 1) < 0.01
                  else f" It costs {k:.1f} times what we think it is worth." if k >= 1.95
                  else f" It costs {abs(k - 1) * 100:.0f}% {'more' if k > 1 else 'less'} than we think it is worth.")
        lines.append(s)
    if gap is not None:
        lines.append(f"Add up our own values and the index is worth {level * (1 + gap):,.0f}, {abs(gap) * 100:.0f}% {'less' if gap < 0 else 'more'} than it costs.")
    if rc:
        lines.append(f"{len(rc)} {'company' if len(rc) == 1 else 'companies'} changed rating.")

    out = {"d": day, "head": head, "lines": lines,
           "idx": {"v": round(level, 2), "c": round(chg, 5)},
           **({"ours": round(level * (1 + gap), 1)} if gap is not None else {}),
           "top": [[t, round(moves[t], 4)] for t in huge[:3] + huge[-3:][::-1]],
           "adv": adv, "dec": dec, "up": up, "dn": dn, "sec": sectors, "rc": rc[:60], "x": crossed,
           "hi": high[:24], "nhi": len(high), "lo": low[:24], "nlo": len(low), "soon": soon,
           "st": stories[:160], "fl": filings[:300]}
    entry = {"d": day, "head": head, "lines": lines, "c": out["idx"]["c"], "v": out["idx"]["v"],
             **({"ours": out["ours"]} if "ours" in out else {}),
             "up": [[r["t"], r["c"]] for r in up[:4]], "dn": [[r["t"], r["c"]] for r in dn[:4]]}
    days = [e for e in (old.get("days") or []) if isinstance(e, dict) and e.get("d") and e["d"] != day]
    out["days"] = sorted([entry] + days, key=lambda e: e["d"], reverse=True)[:KEEP_DAYS]
    return out


def write(brief):
    os.makedirs(os.path.dirname(FILE), exist_ok=True)
    with open(FILE, "w") as f:
        f.write("var FF_BRIEF = ")
        json.dump(brief, f, separators=(",", ":"))
        f.write(";\n")


# --------------------------------------------------------------------------
# Plain pages and the feed

def esc(s):
    return html.escape(str(s), quote=True)


def _moves_table(rows, by, title):
    body = ""
    for r in rows:
        c = by.get(r["t"])
        if not c:
            continue
        w = r.get("why")
        note = f"<br><small><a href='{esc(w['u'])}' rel='noopener' style='color:var(--lilac)'>{esc(w['h'])}</a></small>" if w and w.get("u") else ""
        gap = "No positive value" if c["fv"] <= 0 else f"{pct(c['upside'], True)}"
        body += (f"<tr><td><a href='/company/{esc(c['t'])}/'>{esc(c['n'])}</a>{note}</td>"
                 f"<td class='num'>{pct(r['c'], True)}</td><td class='num'>{gap}</td></tr>")
    if not body:
        return ""
    return (f"<h2 style='font-family:var(--font-display);font-size:24px;margin:34px 0 12px'>{title}</h2>"
            f"<div class='table-wrap'><table class='ff-table' style='min-width:0'><thead><tr><th>Company</th><th class='num'>Day</th>"
            f"<th class='num'>Our value against the price</th></tr></thead><tbody>{body}</tbody></table></div>")


def page(brief, companies, cards, dated):
    import seo_pages as S
    by = {c["t"]: c for c in companies}
    day = brief["d"]
    canonical = f"{SITE}/sector/news/{day}/"
    depth = 3 if dated else 2
    title = f"{brief['head']} | {long_day(day)} | FreeFlow Finance"
    text = " ".join(brief["lines"])
    ld = json.dumps({"@context": "https://schema.org", "@type": "NewsArticle", "headline": brief["head"][:110],
                     "datePublished": day, "description": text[:300], "mainEntityOfPage": canonical,
                     "author": {"@type": "Organization", "name": "FreeFlow Finance"}}, separators=(",", ":")).replace("</", "<\\/")
    rated = "".join(f"<li><a href='/company/{esc(r['t'])}/' style='color:var(--lilac)'>{esc(by[r['t']]['n'])}</a>: {esc(r['from'])} to {esc(r['to'])}</li>"
                    for r in brief["rc"][:20] if r["t"] in by)
    earlier = "".join(f"<li><a href='/sector/news/{esc(e['d'])}/' style='color:var(--lilac)'>{esc(long_day(e['d']))}</a>: {esc(e['head'])}</li>"
                      for e in brief["days"] if e["d"] != day and os.path.exists(os.path.join(FOLDER, e["d"], "index.html")))
    H = "font-family:var(--font-display);font-size:24px;margin:34px 0 12px"
    return f"""{S.head(title, text[:300], canonical, ld, depth=depth, card=S.site_card(cards or {}))}
<body>
{S.chrome_header(depth)}
<main class="wrap" style="padding:40px 0 60px;max-width:860px">
  <nav aria-label="Breadcrumb" style="font-size:13px;color:var(--text-dim);margin-bottom:20px">
    <a href="/" style="color:var(--lilac)">Home</a> / <a href="/#/news" style="color:var(--lilac)">News</a> / <span>{esc(long_day(day))}</span>
  </nav>
  <h1 style="font-family:var(--font-display);font-size:36px;line-height:1.15;margin-bottom:14px">{esc(brief['head'])}</h1>
  <p style="color:var(--text-dim);margin-bottom:18px">{esc(long_day(day))}</p>
  {''.join(f'<p style="color:var(--text-muted);line-height:1.7;margin-bottom:12px">{esc(x)}</p>' for x in brief['lines'])}
  <p style="margin:22px 0"><a class="btn btn-violet" href="/#/news">Open the live page</a></p>
  {_moves_table(brief['dn'], by, 'Biggest falls')}
  {_moves_table(brief['up'], by, 'Biggest rises')}
  {f'<h2 style="{H}">New ratings</h2><ul style="color:var(--text-muted);line-height:1.9;padding-left:20px">{rated}</ul>' if rated else ''}
  {f'<h2 style="{H}">Earlier</h2><ul style="color:var(--text-muted);line-height:1.9;padding-left:20px">{earlier}</ul>' if earlier else ''}
</main>
{S.chrome_footer(depth)}
</body></html>"""


def feed(brief):
    items = ""
    for e in brief["days"][:30]:
        d = dt.datetime.combine(dt.date.fromisoformat(e["d"]), dt.time(22, 0), dt.timezone.utc)
        link = f"{SITE}/sector/news/{e['d']}/"
        body = "".join(f"<p>{esc(x)}</p>" for x in e["lines"])
        items += (f"<item><title>{esc(e['head'])}</title><link>{link}</link><guid isPermaLink=\"true\">{link}</guid>"
                  f"<pubDate>{d:%a, %d %b %Y %H:%M:%S} +0000</pubDate><description>{esc(body)}</description></item>")
    return ('<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>'
            f"<title>FreeFlow Finance: the daily brief</title><link>{SITE}/#/news</link>"
            f'<atom:link href="{SITE}/sector/news/feed.xml" rel="self" type="application/rss+xml"/>'
            "<description>What moved in the stock market today, and what it did to our valuations. Every market day.</description>"
            f"<language>en</language>{items}</channel></rss>\n")


def write_pages(brief, companies, cards):
    """Returns the addresses for the sitemap."""
    os.makedirs(os.path.join(FOLDER, brief["d"]), exist_ok=True)
    for path, dated in ((os.path.join(FOLDER, brief["d"]), True), (FOLDER, False)):
        with open(os.path.join(path, "index.html"), "w") as f:
            f.write(page(brief, companies, cards, dated))
    with open(os.path.join(FOLDER, "feed.xml"), "w") as f:
        f.write(feed(brief))
    days = sorted(n for n in os.listdir(FOLDER) if re.fullmatch(r"\d{4}-\d\d-\d\d", n))
    for n in days[:-KEEP_PAGES]:
        os.remove(os.path.join(FOLDER, n, "index.html"))
        os.rmdir(os.path.join(FOLDER, n))
    return [f"{SITE}/sector/news/{n}/" for n in days[-KEEP_PAGES:]]
