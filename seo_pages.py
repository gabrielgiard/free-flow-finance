"""Generate real, indexable HTML pages so search engines can find this library.

THE PROBLEM THIS SOLVES

The site is a single-page app routed on the URL fragment: /#/company/NVDA.
Everything after the # is, by specification, a pointer to a location *within*
one document. Search engines therefore see one page, not 234. Every company
write-up in this library is invisible to anyone searching "NVIDIA fair value"
or "is Palantir overvalued" — which is precisely the audience it is for.

THE FIX

At build time, write a genuine HTML file per company at

    docs/company/NVDA/index.html

Static hosts (GitHub Pages, Cloudflare Pages) serve that automatically for the
path /company/NVDA/. The file contains the research as real markup — no
JavaScript execution required to read it — plus the metadata search engines and
social platforms expect: title, description, canonical URL, Open Graph tags and
JSON-LD structured data.

The interactive app is untouched. Old #/ links keep working, and every static
page links into the app for the charts, screener and portfolio tools.
"""

import html
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
DOCS = os.path.join(HERE, "docs")

# Set this to the domain you actually publish on. It drives canonical URLs and
# the sitemap, and getting it wrong is worse than leaving it out, because a
# canonical pointing at the wrong host tells Google to index somewhere else.
SITE_URL = "https://free-flow-finance.pages.dev"


def esc(s):
    return html.escape(str(s), quote=True)


def money(v):
    if not isinstance(v, (int, float)):
        return "N/M"
    if v <= 0:
        return "N/M"
    return f"${v:,.2f}"


def pct(v):
    return f"{v * 100:+.1f}%"


def meta_description(c):
    """The snippet shown in search results. Lead with the finding, not the brand.

    Google truncates around 155 characters, so the fair value and the verdict
    have to come first or they are cut off.
    """
    fv = money(c["fv"])
    if fv == "N/M":
        return (f"{c['n']} ({c['t']}) discounted cash flow analysis: financial "
                f"model, comparables and investment thesis. Free equity research.")
    return (f"Our DCF model values {c['n']} ({c['t']}) at {fv} against a "
            f"{money(c['price'])} share price — {pct(c['upside'])}. "
            f"Rated {c['rating']}. Full model, comparables and thesis.")


def page_title(c):
    fv = money(c["fv"])
    if fv == "N/M":
        return f"{c['n']} ({c['t']}) DCF Valuation & Analysis | FreeFlow Finance"
    return (f"{c['t']} Fair Value {fv} — {c['n']} DCF Valuation "
            f"| FreeFlow Finance")


def structured_data(c, sector_name, sector_key=None):
    """JSON-LD. Describes the page as a research article about a company.

    Search engines use this to understand what the page is; it does not
    directly raise rankings but it does make rich results possible.
    """
    fv = c["fv"]
    body = (f"Discounted cash flow valuation of {c['n']} ({c['t']}), "
            f"{sector_name}. ")
    if isinstance(fv, (int, float)) and fv > 0:
        body += (f"Estimated fair value {money(fv)} per share versus a market "
                 f"price of {money(c['price'])}, implying {pct(c['upside'])}. "
                 f"Rating: {c['rating']}.")
    data = {
        "@context": "https://schema.org",
        "@type": "AnalysisNewsArticle",
        "headline": f"{c['n']} ({c['t']}) — Discounted Cash Flow Valuation",
        "description": meta_description(c),
        "articleBody": body,
        "about": {
            "@type": "Corporation",
            "name": c["n"],
            "tickerSymbol": c["t"],
        },
        "isAccessibleForFree": True,
        "author": {"@type": "Person", "name": "Gabriel Giard"},
        "publisher": {"@type": "Organization", "name": "FreeFlow Finance"},
        "mainEntityOfPage": f"{SITE_URL}/company/{c['t']}/",
    }
    # When the figures were last refreshed: a freshness signal for search.
    if c.get("pd"):
        data["dateModified"] = c["pd"]
    # Home > Sector > Company, which search results can show instead of the URL.
    crumbs = [("Home", f"{SITE_URL}/")]
    if sector_key:
        crumbs.append((sector_name, f"{SITE_URL}/sector/{sector_key}/"))
    crumbs.append((f"{c['n']} ({c['t']})", f"{SITE_URL}/company/{c['t']}/"))
    graph = {"@context": "https://schema.org", "@graph": [
        {k: v for k, v in data.items() if k != "@context"},
        breadcrumb_ld(crumbs)]}
    return json.dumps(graph, separators=(",", ":"))


def breadcrumb_ld(crumbs):
    return {"@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "name": n, "item": u}
        for i, (n, u) in enumerate(crumbs)]}


def card_meta(card):
    """Tags that give a shared link its picture. card is (url, alt) or None."""
    if not card:
        return ""
    url, alt = card
    return f"""
<meta property="og:image" content="{esc(url)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{esc(alt)}">
<meta name="twitter:image" content="{esc(url)}">"""


def load_cards():
    """What og_cards.py drew, if it ran. Read as plain JSON so this file never
    needs Pillow."""
    try:
        with open(os.path.join(DOCS, "company", "_cards", "cards.json")) as f:
            return json.load(f)
    except (OSError, ValueError):
        return {}


def card_for(t, cards):
    entry = cards.get("cards", {}).get(t)
    if not entry or not os.path.exists(os.path.join(DOCS, "company", "_cards", f"{t}.jpg")):
        return None
    return f"{SITE_URL}/company/_cards/{t}.jpg?v={entry['v']}"


def site_card(cards):
    entry = cards.get("site")
    if not entry or not os.path.exists(os.path.join(DOCS, "company", "_cards", "site.jpg")):
        return None
    return (f"{SITE_URL}/company/_cards/site.jpg?v={entry['v']}",
            "FreeFlow Finance: free DCF valuations, one consistent model")


def head(title, description, canonical, jsonld=None, depth=2, card=None, app_route=None):
    """Shared <head>. depth is how many directories deep the file sits, so the
    relative links to CSS and JS resolve.

    app_route: a "Share my case" link points at this page (so it gets the
    preview card) with ?case=... on the end. Those visitors are sent straight
    on to the case in the app. Plain visits, and search engines, stay here."""
    up = "../" * depth
    forward = ""
    if app_route:
        forward = ("\n<script>if(/[?&]case=/.test(location.search))"
                   f"location.replace('{up}#{app_route}'+location.search);</script>")
    ld = f'\n<script type="application/ld+json">{jsonld}</script>' if jsonld else ""
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(title)}</title>
<meta name="description" content="{esc(description)}">
<link rel="canonical" href="{esc(canonical)}">
<meta property="og:type" content="article">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(description)}">
<meta property="og:url" content="{esc(canonical)}">
<meta property="og:site_name" content="FreeFlow Finance">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{esc(title)}">
<meta name="twitter:description" content="{esc(description)}">{card_meta(card)}
<link rel="stylesheet" href="{up}styles.css">{ld}{forward}
</head>"""


def chrome_header(depth=2):
    up = "../" * depth
    return f"""
<header class="site-header"><div class="header-row">
  <a class="brand" href="{up}">
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" style="width:34px;height:34px">
      <rect width="32" height="32" rx="9" fill="#241546"/>
      <path d="M5 20c4-6 8 6 12 0s7-6 10 0" stroke="#b9a3f5" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M5 24c4-5 8 5 12 0s7-5 10 0" stroke="#c9a227" stroke-width="1.6" stroke-linecap="round" opacity=".75"/>
    </svg>
    <span><span class="brand-name">FreeFlow Finance</span>
    <span class="brand-sub">Equity Research Library</span></span>
  </a>
  <nav class="main-nav">
    <a href="{up}">Home</a>
    <a href="{up}#/screener">Screener</a>
    <a href="{up}#/methodology">Methodology</a>
    <a href="{up}#/about">About</a>
  </nav>
</div></header>"""


def chrome_footer(depth=2):
    up = "../" * depth
    return f"""
<footer>
  <div class="wrap">
    <p style="font-size:13px;color:var(--text-dim);max-width:760px">
      <strong>Not investment advice.</strong> FreeFlow Finance is an independent
      educational research project. Company overviews, financial models,
      discounted cash flow valuations, comparable-company analyses, investment
      theses, risk assessments and target prices on this site are for
      educational purposes only, are generated using publicly available
      information and a single self-built model, and do not constitute
      investment, financial, tax or legal advice from a licensed professional.
      Always do your own research and consult a licensed financial adviser
      before making investment decisions.
    </p>
    <p style="font-size:13px;color:var(--text-dim);margin-top:14px">
      <a href="{up}" style="color:var(--lilac)">Explore all companies</a> ·
      <a href="{up}#/methodology" style="color:var(--lilac)">How the model works</a>
    </p>
  </div>
</footer>"""


def news_section(c):
    items = c.get("news") or []
    if not items:
        return ""
    rows = "".join(
        f'<li style="margin-bottom:10px"><span style="font-family:var(--font-mono);'
        f'font-size:12px;color:var(--text-dim)">{esc(n["d"])}</span> · {esc(n["h"])} '
        f'<a href="{esc(n["u"])}" rel="noopener nofollow" style="color:var(--lilac)">source</a></li>'
        for n in items)
    return f"""
  <h2 style="font-size:19px;margin-bottom:12px">Recent developments</h2>
  <ul style="line-height:1.6;color:var(--text-muted);padding-left:20px;margin-bottom:30px">{rows}</ul>
"""


def company_page(c, sectors, by_ticker, cards=None):
    sector = next((s for s in sectors if s["k"] == c["sec"]), None)
    sector_name = sector["n"] if sector else c["sec"]
    canonical = f"{SITE_URL}/company/{c['t']}/"
    title = page_title(c)
    desc = meta_description(c)

    fv_txt = money(c["fv"])
    verdict = (f"<strong>{esc(fv_txt)}</strong> fair value versus "
               f"<strong>{money(c['price'])}</strong> in the market, "
               f"a difference of <strong>{pct(c['upside'])}</strong>"
               if fv_txt != "N/M" else
               "Fair value is not meaningful for this company — the model "
               "produces a negative equity value")

    bulls = "".join(f"<li>{esc(b)}</li>" for b in c.get("bull", []))
    risks = "".join(f"<li>{esc(r)}</li>" for r in c.get("risks", []))
    segs = "".join(
        f"<tr><td>{esc(s[0])}</td><td class='num'>{s[1]}%</td></tr>"
        for s in c.get("segs", []))
    peers = " · ".join(
        f'<a href="../{esc(p)}/">{esc(p)}</a>'
        for p in c.get("peers", []) if p in by_ticker)

    model_rows = "".join(
        f"<tr><td>Year {i+1}</td><td class='num'>${y['rev']:,.1f}B</td>"
        f"<td class='num'>${y['fcf']:,.1f}B</td></tr>"
        for i, y in enumerate(c.get("model", [])[:5]))

    img = card_for(c["t"], cards or {})
    card = (img, f"{c['n']} ({c['t']}): rated {c['rating']}, fair value "
                 f"{money(c['fv'])} against a {money(c['price'])} share price") if img else None
    return f"""{head(title, desc, canonical, structured_data(c, sector_name, sector["k"] if sector else None), card=card,
                 app_route=f"/company/{c['t']}")}
<body>
{chrome_header()}
<main class="wrap" style="padding:40px 0 60px">

  <nav aria-label="Breadcrumb" style="font-size:13px;color:var(--text-dim);margin-bottom:22px">
    <a href="../../" style="color:var(--lilac)">Home</a> /
    <a href="../../sector/{esc(c['sec'])}/" style="color:var(--lilac)">{esc(sector_name)}</a> /
    <span>{esc(c['t'])}</span>
  </nav>

  <h1 style="font-family:var(--font-display);font-size:38px;line-height:1.1;margin-bottom:10px">
    {esc(c['n'])} <span style="color:var(--lilac)">({esc(c['t'])})</span>
  </h1>
  <p style="color:var(--text-dim);font-size:14px;margin-bottom:26px">
    {esc(c.get('exch',''))} · {esc(c.get('hq',''))} · Founded {esc(c.get('founded',''))}
    · CEO {esc(c.get('ceo',''))}
  </p>

  <div class="card" style="margin-bottom:32px">
    <h2 style="font-size:19px;margin-bottom:12px">Valuation summary</h2>
    <p style="font-size:16px;line-height:1.6">{verdict}. Rated
      <strong>{esc(c['rating'])}</strong>.</p>
    <table class="ff-table" style="margin-top:18px">
      <tbody>
        <tr><td>Fair value per share</td><td class="num">{esc(fv_txt)}</td></tr>
        <tr><td>Current share price</td><td class="num">{money(c['price'])}</td></tr>
        <tr><td>Upside / downside</td><td class="num">{pct(c['upside'])}</td></tr>
        <tr><td>Bear case</td><td class="num">{money(c.get('fv_bear'))}</td></tr>
        <tr><td>Bull case</td><td class="num">{money(c.get('fv_bull'))}</td></tr>
        <tr><td>Discount rate (WACC)</td><td class="num">{c['wacc']*100:.1f}%</td></tr>
        <tr><td>Terminal growth</td><td class="num">{c['tg']*100:.2f}%</td></tr>
        <tr><td>Market capitalisation</td><td class="num">${c['mcap']:,.0f}B</td></tr>
        <tr><td>EV / Sales</td><td class="num">{c['ev_sales']:.1f}x</td></tr>
      </tbody>
    </table>
  </div>

  <h2 style="font-size:22px;margin:0 0 12px">About {esc(c['n'])}</h2>
  <p style="line-height:1.7;color:var(--text-muted);margin-bottom:30px">{esc(c.get('desc',''))}</p>

  <div class="two-col" style="gap:34px;margin-bottom:34px">
    <div>
      <h2 style="font-size:19px;margin-bottom:12px">Investment case</h2>
      <ul style="line-height:1.7;color:var(--text-muted);padding-left:20px">{bulls}</ul>
    </div>
    <div>
      <h2 style="font-size:19px;margin-bottom:12px">Key risks</h2>
      <ul style="line-height:1.7;color:var(--text-muted);padding-left:20px">{risks}</ul>
    </div>
  </div>

{news_section(c)}
  <h2 style="font-size:19px;margin-bottom:12px">Revenue by segment</h2>
  <table class="ff-table" style="margin-bottom:30px"><tbody>{segs}</tbody></table>

  <h2 style="font-size:19px;margin-bottom:12px">Five-year forecast</h2>
  <table class="ff-table" style="margin-bottom:30px">
    <thead><tr><th></th><th class="num">Revenue</th><th class="num">Free cash flow</th></tr></thead>
    <tbody>{model_rows}</tbody>
  </table>

  <h2 style="font-size:19px;margin-bottom:12px">What the street says</h2>
  <p style="line-height:1.7;color:var(--text-muted);margin-bottom:30px">{esc(c.get('street',''))}</p>

  <p style="color:var(--text-dim);font-size:14px;margin-bottom:30px">
    <strong style="color:var(--text)">Comparable companies:</strong> {peers}
  </p>

  <p style="margin-bottom:10px">
    <a class="btn btn-violet" href="../../#/company/{esc(c['t'])}">
      Open the interactive model, price chart and sensitivity grid →</a>
  </p>
</main>
{chrome_footer()}
</body></html>"""


def sector_page(s, companies, cards=None):
    canonical = f"{SITE_URL}/sector/{s['k']}/"
    title = f"{s['n']} — DCF Valuations for {s['count']} Companies | FreeFlow Finance"
    desc = (f"Discounted cash flow valuations and fair value estimates for "
            f"{s['count']} {s['n'].lower()} companies, all built with one "
            f"consistent model. Free equity research.")
    rows = "".join(
        f"<tr><td><a href='../../company/{esc(c['t'])}/'>{esc(c['t'])}</a></td>"
        f"<td><a href='../../company/{esc(c['t'])}/'>{esc(c['n'])}</a></td>"
        f"<td class='num'>{money(c['price'])}</td>"
        f"<td class='num'>{money(c['fv'])}</td>"
        f"<td class='num'>{pct(c['upside']) if money(c['fv']) != 'N/M' else 'N/M'}</td>"
        f"<td>{esc(c['rating'])}</td></tr>"
        for c in sorted(companies, key=lambda x: -x["mcap"]))
    ranked = sorted(companies, key=lambda x: -x["mcap"])
    ld = json.dumps({"@context": "https://schema.org", "@graph": [
        breadcrumb_ld([("Home", f"{SITE_URL}/"), (s["n"], canonical)]),
        {"@type": "ItemList", "name": f"{s['n']} companies valued by FreeFlow Finance",
         "numberOfItems": len(ranked),
         "itemListElement": [{"@type": "ListItem", "position": i + 1,
                              "url": f"{SITE_URL}/company/{c['t']}/", "name": c["n"]}
                             for i, c in enumerate(ranked)]}]}, separators=(",", ":"))
    return f"""{head(title, desc, canonical, ld, card=site_card(cards or {}))}
<body>
{chrome_header()}
<main class="wrap" style="padding:40px 0 60px">
  <nav aria-label="Breadcrumb" style="font-size:13px;color:var(--text-dim);margin-bottom:20px">
    <a href="../../" style="color:var(--lilac)">Home</a> / <span>{esc(s['n'])}</span>
  </nav>
  <h1 style="font-family:var(--font-display);font-size:36px;margin-bottom:12px">{esc(s['n'])}</h1>
  <p style="color:var(--text-muted);max-width:760px;line-height:1.7;margin-bottom:28px">{esc(s.get('d',''))}</p>
  <table class="ff-table">
    <thead><tr><th>Ticker</th><th>Company</th><th class="num">Price</th>
      <th class="num">Fair value</th><th class="num">Upside</th><th>Rating</th></tr></thead>
    <tbody>{rows}</tbody>
  </table>
  <p style="margin-top:26px">
    <a class="btn btn-violet" href="../../#/sector/{esc(s['k'])}">Open the interactive sector view →</a>
  </p>
</main>
{chrome_footer()}
</body></html>"""


def index_level():
    """The S&P 500's latest close from the market data file, or None."""
    import re
    try:
        with open(os.path.join(DOCS, "company", "_data", "markets.js"), encoding="utf-8") as f:
            m = re.search(r'"\^GSPC":\{[^{}]*?"c":\[([^\]]*)\]', f.read())
        v = float(m.group(1).split(",")[-1])
        return v if v > 500 else None
    except (OSError, AttributeError, ValueError):
        return None


def sp500_page(companies, level, cards=None):
    """/sector/sp-500/: the index valued company by company. The live version,
    with dials, is the app's #/sp500 page (docs/sp500.js); same arithmetic."""
    mem = sorted((c for c in companies if c.get("sp")), key=lambda x: -x["mcap"])
    total = sum(c["mcap"] for c in mem)
    ours = sum(max(c["fv"], 0) * c["shares"] for c in mem)
    gap = ours / total - 1
    canonical = f"{SITE_URL}/sector/sp-500/"
    head_no = f"{level * (1 + gap):,.0f}" if level else pct(gap)
    title = f"S&P 500 Fair Value: {head_no} | FreeFlow Finance"
    desc = (f"What is the S&P 500 worth? We value all {len(mem)} companies one by one and add them up: "
            + (f"{level * (1 + gap):,.0f} against an index at {level:,.0f}, " if level else "")
            + f"{pct(gap)}. Updated every market day.")
    rows = "".join(
        f"<tr><td><a href='../../company/{esc(c['t'])}/'>{esc(c['n'])}</a></td>"
        f"<td class='num'>{c['mcap'] / total * 100:.2f}%</td><td class='num'>{money(c['price'])}</td>"
        f"<td class='num'>{money(c['fv'])}</td>"
        f"<td class='num'>{pct(c['upside']) if money(c['fv']) != 'N/M' else 'N/M'}</td></tr>" for c in mem)
    ld = json.dumps({"@context": "https://schema.org", "@graph": [
        breadcrumb_ld([("Home", f"{SITE_URL}/"), ("S&P 500", canonical)])]}, separators=(",", ":"))
    lead = (f"On our models the {len(mem)} companies of the S&P 500 are together worth "
            f"{abs(gap) * 100:.0f}% {'less' if gap < 0 else 'more'} than they cost today."
            + (f" On the index's own scale that is about {level * (1 + gap):,.0f}, against {level:,.0f} at the latest close." if level else ""))
    return f"""{head(title, desc, canonical, ld, card=site_card(cards or {}))}
<body>
{chrome_header()}
<main class="wrap" style="padding:40px 0 60px">
  <nav aria-label="Breadcrumb" style="font-size:13px;color:var(--text-dim);margin-bottom:20px">
    <a href="../../" style="color:var(--lilac)">Home</a> / <span>S&amp;P 500</span>
  </nav>
  <h1 style="font-family:var(--font-display);font-size:36px;margin-bottom:12px">What is the S&amp;P 500 worth?</h1>
  <p style="color:var(--text-muted);max-width:760px;line-height:1.7;margin-bottom:14px">{esc(lead)}</p>
  <p style="color:var(--text-muted);max-width:760px;line-height:1.7;margin-bottom:28px">Each company is valued on its own page with the same model. The result depends most on the return we ask for, and it is not a forecast of where the index will go.</p>
  <p style="margin-bottom:26px"><a class="btn btn-violet" href="../../#/sp500">Open the interactive version →</a></p>
  <table class="ff-table">
    <thead><tr><th>Company</th><th class="num">Weight</th><th class="num">Price</th>
      <th class="num">Fair value</th><th class="num">Upside</th></tr></thead>
    <tbody>{rows}</tbody>
  </table>
</main>
{chrome_footer()}
</body></html>"""


def not_found_page(companies, sectors):
    """docs/404.html. Served at any depth, so every link is absolute."""
    top = sorted(companies, key=lambda x: -x["mcap"])[:12]
    chips = "".join(f"<a class='nf-chip' href='/company/{esc(c['t'])}/'><b>{esc(c['t'])}</b> {esc(c['n'])}</a>" for c in top)
    secs = "".join(f"<a class='nf-chip' href='/sector/{esc(s['k'])}/'>{esc(s['n'])}</a>" for s in sectors)
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Page not found | FreeFlow Finance</title>
<meta name="robots" content="noindex">
<link rel="stylesheet" href="/styles.css">
<style>
  .nf{{max-width:760px;margin:0 auto;padding:72px 20px 80px}}
  .nf h1{{font-family:var(--font-display);font-size:40px;margin-bottom:10px}}
  .nf p{{color:var(--text-muted);line-height:1.7}}
  .nf h2{{font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:var(--text-dim);margin:34px 0 12px}}
  .nf-chips{{display:flex;flex-wrap:wrap;gap:8px}}
  .nf-chip{{padding:8px 12px;border:1px solid var(--line);border-radius:10px;font-size:13px;color:var(--text);text-decoration:none;background:var(--surface)}}
  .nf-chip:hover{{border-color:var(--violet-400)}}
  .nf-chip b{{font-family:var(--font-mono);color:var(--lilac);margin-right:4px}}
</style>
</head>
<body>
{chrome_header(0).replace('href=""', 'href="/"').replace('href="#/', 'href="/#/')}
<main class="nf">
  <h1>Page not found</h1>
  <p id="nf-why">This address doesn't match any page on FreeFlow Finance.</p>
  <p><a class="btn btn-violet" href="/">Go to the homepage</a> &nbsp; <a class="btn" href="/#/screener">Search all {len(companies):,} companies</a></p>
  <h2>Largest companies</h2>
  <div class="nf-chips">{chips}</div>
  <h2>Sectors</h2>
  <div class="nf-chips">{secs}</div>
</main>
<script>
  // A company that isn't (or is no longer) in the library: say so by name.
  var m = location.pathname.match(/^\\/company\\/([^/]+)/);
  if (m) document.getElementById('nf-why').textContent =
    decodeURIComponent(m[1]).toUpperCase() + " isn't in the FreeFlow library. It may have been removed, or the ticker may be spelled differently.";
</script>
</body></html>"""


MAX_PRUNE = 10


def prune_company_pages(live):
    """Remove pages of companies that left coverage (acquired, delisted,
    ticker changed), so no page keeps showing an old valuation.

    Only folders this script made (a lone index.html) are touched, and if more
    than MAX_PRUNE would go at once something upstream is wrong (a company
    list failed to load), so nothing is deleted."""
    base = os.path.join(DOCS, "company")
    if not os.path.isdir(base):
        return []
    gone = [n for n in os.listdir(base)
            if n not in live and os.path.isdir(os.path.join(base, n))
            and os.listdir(os.path.join(base, n)) == ["index.html"]]
    if len(gone) > MAX_PRUNE:
        print(f"SEO: {len(gone)} company pages look orphaned — too many to be "
              f"real, so none were removed. Check the company lists.")
        return []
    for n in gone:
        os.remove(os.path.join(base, n, "index.html"))
        os.rmdir(os.path.join(base, n))
        print(f"SEO: removed page for {n} (no longer covered)")
    return gone


def generate(data):
    """Write every static page, the sitemap and robots.txt."""
    companies = data["companies"]
    sectors = data["sectors"]
    by_ticker = {c["t"]: c for c in companies}
    cards = load_cards()
    written = 0

    for c in companies:
        # A ticker like BRK.B is fine in a path; 005930 is fine too. Anything
        # with a slash would not be, so guard against it.
        if "/" in c["t"] or "\\" in c["t"]:
            continue
        d = os.path.join(DOCS, "company", c["t"])
        os.makedirs(d, exist_ok=True)
        with open(os.path.join(d, "index.html"), "w") as f:
            f.write(company_page(c, sectors, by_ticker, cards))
        written += 1

    prune_company_pages({c["t"] for c in companies})

    for s in sectors:
        d = os.path.join(DOCS, "sector", s["k"])
        os.makedirs(d, exist_ok=True)
        members = [c for c in companies if c["sec"] == s["k"]]
        with open(os.path.join(d, "index.html"), "w") as f:
            f.write(sector_page(s, members, cards))
        written += 1

    extra = []
    if sum(1 for c in companies if c.get("sp")) >= 100:
        # inside docs/sector because the daily workflow already commits that folder
        d = os.path.join(DOCS, "sector", "sp-500")
        os.makedirs(d, exist_ok=True)
        with open(os.path.join(d, "index.html"), "w") as f:
            f.write(sp500_page(companies, index_level(), cards))
        extra.append(f"{SITE_URL}/sector/sp-500/")
        written += 1

    if data.get("_brief"):
        try:
            import brief
            extra += brief.write_pages(data["_brief"], companies, cards)
            written += 2
        except Exception as e:
            print(f"SEO: news pages skipped ({type(e).__name__}: {e})")

    # ---- 404 ----------------------------------------------------------
    # Without a 404.html, Cloudflare Pages treats the site as a single-page
    # app and answers every unknown address with the homepage and a 200, so a
    # mistyped or removed company page looks like a real page to Google.
    with open(os.path.join(DOCS, "404.html"), "w") as f:
        f.write(not_found_page(companies, sectors))
    written += 1

    # ---- sitemap ------------------------------------------------------
    import time
    today = time.strftime("%Y-%m-%d")
    urls = [f"{SITE_URL}/"] + extra
    urls += [f"{SITE_URL}/sector/{s['k']}/" for s in sectors]
    urls += [f"{SITE_URL}/company/{c['t']}/" for c in companies
             if "/" not in c["t"]]
    body = "".join(
        f"<url><loc>{esc(u)}</loc><lastmod>{today}</lastmod>"
        f"<changefreq>daily</changefreq>"
        f"<priority>{'1.0' if u.endswith('/') and u.count('/') == 3 else '0.8'}</priority>"
        f"</url>" for u in urls)
    with open(os.path.join(DOCS, "sitemap.xml"), "w") as f:
        f.write('<?xml version="1.0" encoding="UTF-8"?>'
                '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
                + body + "</urlset>")

    with open(os.path.join(DOCS, "robots.txt"), "w") as f:
        f.write("User-agent: *\nAllow: /\n\n"
                f"Sitemap: {SITE_URL}/sitemap.xml\n")

    print(f"SEO: wrote {written} static pages, sitemap.xml ({len(urls)} URLs), robots.txt")
    return written
