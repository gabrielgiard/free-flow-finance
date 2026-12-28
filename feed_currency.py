"""Put the fundamentals feed in US dollars, on the same share basis as the price.

The feed quotes a foreign company's market value in its HOME currency, and its
revenue in the currency the company reports in. build.py used to read both as
dollars. Because a Canadian dollar or a pound is "only" 30% away from a US
dollar, the result still looked plausible and passed every sanity check:
Royal Bank of Canada was given 1.97bn shares instead of 1.39bn, TELUS showed
+98% upside instead of a Sell, and Haleon -94%.

fix(ticker, got, stored) returns a corrected copy of one company's feed entry.
It is pure arithmetic with no network, so feed_currency_test.py can check it.
"""

import json
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))

# Used when the market data file has no rate. US dollars per unit.
FALLBACK = {"USD": 1.0, "EUR": 1.07, "GBP": 1.28, "CAD": 0.694, "CHF": 1.149, "AUD": 0.65,
            "DKK": 0.1434, "SEK": 0.098, "JPY": 0.0062, "CNY": 0.1493, "INR": 0.0108}
# currency -> (symbol in the site's market data, True if quoted per dollar)
QUOTES = {"EUR": ("EURUSD=X", False), "GBP": ("GBPUSD=X", False), "AUD": ("AUDUSD=X", False),
          "CAD": ("CAD=X", True), "CHF": ("CHF=X", True), "JPY": ("JPY=X", True),
          "CNY": ("CNY=X", True), "INR": ("INR=X", True)}


def _of(cur, tickers):
    return {t: cur for t in tickers.split()}


# Currency the feed quotes the market value in.
MCAP_CUR = {
    **_of("CAD", "RY TD BMO BNS MFC SLF ENB CNQ SU CP CNI BCE TU TRI AEM B NTR FNV CLS "
                 "CM TRP IMO CVE RCI GIB FTS WPM MGA BAM"),
    **_of("GBP", "HSBC SHEL RIO GSK VOD UL BP RELX BTI DEO BCS LYG NWG PUK HLN NGG AZN"),
    **_of("EUR", "ASML SAP RACE STM PHG NOK DB RYAAY"),
    **_of("CHF", "NVS UBS ALC LOGI"), **_of("AUD", "BHP WDS"),
}
# Currency the feed quotes revenue in, where that is not dollars.
REV_CUR = {
    **_of("CAD", "RY TD BMO BNS MFC SLF ENB CNQ SU CP CNI BCE TU CCJ "
                 "CM TRP IMO CVE RCI GIB FTS"),
    **_of("GBP", "GSK RELX BTI HLN NGG LYG BCS NWG"),
    **_of("EUR", "ASML RACE SPOT VOD PHG RYAAY NOK UL ING DB SAN BBVA "
                 "BIRK MICC FMS"),
    "ONON": "CHF",
}
# Home-market shares in one US-listed share. Dividing the feed's own count by
# this is exact; market value / price drifts with every currency move.
PER_ADR = {"TSM": 5, "HSBC": 5, "SHEL": 2, "BP": 6, "GSK": 2, "DEO": 4, "NGG": 5, "BCS": 4,
           "LYG": 4, "NWG": 2, "PUK": 2, "HLN": 2, "VOD": 10, "SNY": 0.5, "E": 2, "BHP": 2,
           "BIDU": 8, "NTES": 5, "PDD": 4, "BABA": 8, "XPEV": 2, "RYAAY": 2}

# Feed revenue that does not match the company's own reports in any currency.
# The stored figure is used, or the checked one given here ($bn).
REVENUE_PIN = {
    "SNY": 51.2,    # EUR 36.55bn in nine months of 2026 + EUR 11.3bn in Q4 2025
    "E": None, "STLA": None, "DEO": None,
}
# The feed's "cash flow" for these is operating cash flow or a one-off, not
# free cash flow. (starting margin, year-five margin), from company guidance.
MARGIN_PIN = {
    "T": (0.1419, 0.1419), "VZ": (0.1612, 0.1612), "CMCSA": (0.1394, 0.1394),
    "BCE": (0.088, 0.136),     # 2026 guidance: C$2.1-2.3bn, held down by a data-centre build
    "TU": (0.089, 0.103),      # 2026 target: about C$1.8bn
    "HLN": (0.1734, 0.18), "PHG": (0.078, 0.09), "ERJ": (0.0824, 0.085),
}
# Share counts the feed gets wrong outright (bn).
SHARES_PIN = {"BN": 2.2377}    # Q3 2026 release, weighted average, Class A

# Growth that came from buying another company, which does not repeat. These
# keep the forecast written in companies/*.py.
MERGER = {
    "OMC",      # Interpublic, closed Nov 2025; organic growth was 7% in Q3 2026
    "KMB",      # Kenvue, Nov 2026
    "SKYD",     # Warner Bros. Discovery, Oct 2026
    "WAT",      # Becton Dickinson's biosciences and diagnostics, Feb 2026
    "DVN",      # Coterra, May 2026
    "VMRK",     # AvalonBay and Equity Residential, 2026
    "GPN",      # Worldpay, Jan 2026
    "FITB", "HBAN",                     # Comerica; Cadence and Veritex
    "BKR",      # Chart, Jul 2026
    "CLX",      # Gojo, Apr 2026
    "AMCR",     # Berry Global, Apr 2025
    "NRG",      # LS Power's plants, early 2026
    "HONA", "FDXF", "VYLR", "HON",      # split up in 2026
    "SWKS", "KDP", "CHTR", "FDX", "APTV",
    # added 26 December 2026: last year's growth was mostly a purchase, or the
    # year before still contained a business that has since been sold
    "AJG",      # AssuredPartners, Aug 2025
    "BRO",      # Accession, Aug 2025
    "APH",      # CommScope's cable business, Jan 2026
    "SNPS",     # Ansys, Jul 2025
    "PAYX",     # Paycor, Apr 2025
    "PANW",     # CyberArk, Feb 2026
    "CRM",      # Informatica, Nov 2025
    "ABT",      # Exact Sciences, 2026
    "BG",       # Viterra, Jul 2025
    "FIS",      # Global Payments' issuer business, Jan 2026
    "COF",      # Discover, May 2025
    "DLTR",     # sold Family Dollar
    "FTV",      # spun off Ralliant
    "FERG",     # changed its financial year
    "CNC",      # 2026 premiums are flat; last year's jump was a price rise
    "Q",        # spun off from DuPont in Nov 2025
    "IONQ",     # bought several companies in 2025-26
    "DASH",     # Deliveroo, Oct 2025
    "HPE",      # Juniper, Jul 2025
    "KEYS",     # Spirent and Synopsys' optical business, Oct 2025
    "BLK",      # HPS, Jul 2025
    "VST",      # Lotus and Cogentrix power plants
    "ZBRA",     # Elo Touch, Oct 2025
    "CPAY",     # Alpha Group, Oct 2025
    "J",        # sales jumped 31% in a year when its order book grew far less
    "DEO",      # the feed says +49%; Diageo's sales are flat
    "BDX",      # gave up the businesses that went to Waters
    "UL",       # spun off its ice cream
    "SOLV",     # sold its filtration business
    "VOD",      # Three UK, 2025
    "LOW",      # Foundation Building Materials and ADG, 2025
    "GEN",      # MoneyLion, Apr 2025
    "AME",      # FARO, Jul 2025, and others since
    "TDG",      # Simmonds, Oct 2025, and others since
    "WAB",      # Evident, Frauscher and Dellner, 2025-26
    "WIT",      # Harman's digital services business; and a weaker rupee
    "BUD", "TAK", "YUMC",               # mostly the exchange rate
    # added 28 December 2026: purchases, sales or a change of accounts
    "ANT", "SANM", "TIGO", "FWONK", "CG", "LPLA", "BAM", "CELH", "ELF", "JBS",
    "DKS", "NBIX", "BMRN", "OSCR", "FTAI", "SUNB", "ITT", "TLN", "ALSN",
}

REV_TOLERANCE = 0.20       # a converted revenue further than this from the stored one is not used
NET_DEBT_NOISE = 0.02      # of market value


def rates():
    """Dollars per unit, from the market data the site already downloads."""
    out = dict(FALLBACK)
    try:
        with open(os.path.join(HERE, "docs", "company", "_data", "markets.js"), encoding="utf-8") as f:
            text = f.read()
    except OSError:
        return out
    for cur, (sym, per_dollar) in QUOTES.items():
        m = re.search(r'"' + re.escape(sym) + r'":\{[^{}]*?"c":\[([^\]]*)\]', text)
        try:
            q = float(m.group(1).split(",")[-1])
            v = 1 / q if per_dollar else q
        except (AttributeError, ValueError, ZeroDivisionError):
            continue
        if 0.7 <= v / FALLBACK[cur] <= 1.3:
            out[cur] = v
    return out


def _num(v):
    return isinstance(v, (int, float)) and not isinstance(v, bool) and v == v and abs(v) != float("inf")


def fix(ticker, got, stored, fx):
    """One feed entry, converted. `stored` is the company as written in companies/*.py."""
    g = dict(got)
    # The table first. The feed also names a currency, but it says "USD" for
    # companies whose market value it then gives in Swiss francs or pounds:
    # trusting it on 20 December 2026 gave Novartis 16% too few shares and
    # AstraZeneca 22% too few.
    cur = MCAP_CUR.get(ticker) or got.get("cur") or "USD"
    if cur in fx and cur != "USD" and _num(g.get("mcap")):
        g["mcap"] = g["mcap"] * fx[cur]
    # Net debt is the feed's enterprise value minus its market value: two large
    # numbers taken at different moments. NVIDIA swung from +$97bn to -$94bn
    # overnight. A gap that is small next to the company's size is that noise.
    nd, old = g.get("netdebt"), stored.get("netdebt")
    # A market value many times off the stored one is in yen, yuan, rupees...
    # JD.com's net cash of 45bn yuan was shown as $45bn.
    other = False
    if cur == "USD" and all(_num(x) and x > 0 for x in (g.get("mcap"), stored.get("shares"), stored.get("price"))):
        other = not 0.2 <= g["mcap"] / (stored["shares"] * stored["price"]) <= 5
    if g.pop("fcf_from", None) == "ratio" and (cur != "USD" or other or ticker in REV_CUR or ticker in PER_ADR):
        g.pop("fcf", None)      # price-to-cash-flow ratios mix currencies for foreign shares
    if cur != "USD" or other or ticker in REV_CUR:
        g.pop("netdebt", None)
    elif _num(nd) and _num(old) and _num(g.get("mcap")) and abs(nd - old) < NET_DEBT_NOISE * g["mcap"]:
        g.pop("netdebt")

    if ticker in PER_ADR and _num(g.get("shares")):
        per = g["shares"] / PER_ADR[ticker]
        if _num(stored.get("shares")) and 0.8 <= per / stored["shares"] <= 1.25:
            g["shares"] = round(per, 4)
            g.pop("mcap", None)                 # settled: nothing left to infer from market value
    if ticker in SHARES_PIN:
        g["shares"] = SHARES_PIN[ticker]
        g.pop("mcap", None)

    if ticker in REVENUE_PIN:
        g.pop("rev", None)
        if REVENUE_PIN[ticker]:
            g["rev"] = REVENUE_PIN[ticker]
    elif ticker in REV_CUR and _num(g.get("rev")):
        v = g["rev"] * fx.get(REV_CUR[ticker], 1)
        if _num(stored.get("rev")) and stored["rev"] > 0 and abs(v / stored["rev"] - 1) > REV_TOLERANCE:
            g.pop("rev")
        else:
            g["rev"] = round(v, 4)
    return g
