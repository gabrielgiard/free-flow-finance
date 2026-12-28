"""Companies that report in another currency: keep their figures in it.

Prices of foreign companies are converted to dollars at today's exchange rate
every day. Their revenue, debt and book value were typed in once, in dollars,
at the rates of the day they were written (EUR 1.16, GBP 1.33, CHF 1.25...).
When the euro fell to 1.07, the price in dollars fell with it but the business
did not, so every European company looked about 8% cheaper than it was. Now
both sides use the same rate, and a currency move cancels out.

  ENTRY       the rates the dollar figures in companies/*.py were typed at
  REPORTS_IN  the currency each company keeps its books in. Companies that
              report in dollars (HSBC, AstraZeneca, Zurich, ABB...) are not
              listed: a dollar is a dollar.
  LOCAL       figures re-read from company reports on 26 December 2026, in
              billions of the reporting currency, last twelve months. They
              replace the typed ones. "m" is (cash margin today, in year five)
              and "g" the five-year growth path, given only where the old
              forecast no longer fits.

Companies checked against filings in checked.py were converted at December
rates and are left alone.
"""

ENTRY = {"EUR": 1.16, "GBP": 1.33, "CHF": 1.25, "JPY": 0.0066, "CNY": 0.140, "KRW": 0.00070,
         "TWD": 0.031, "INR": 0.0113, "SGD": 0.77, "AUD": 0.65, "CAD": 0.72, "SEK": 0.105,
         "DKK": 0.155, "NOK": 0.093}


def _in(cur, tickers):
    return {t: cur for t in tickers.split()}


REPORTS_IN = {
    **_in("EUR", "MC OR SIE BNP UCG CS ALV MUV2 ADYEN EL.PA AIR SAF SU.PA DG.PA RHM ENR IFX DSY "
                 "RMS CFR ITX ADS HEIA VOW3 BMW MBG IBE ENEL DTE ISP NDA GLE ACA CBK CABK KBC EBS "
                 "G.MI HNR1 SAMPO DB1 ENX EQT MRK.DE BAYN SHL FRE UCB HO.PA LDO SGO LR DTG KNEBV "
                 "DHL VWS FER MTX PRY AENA AI.PA BAS HEI.DE ENGI EOAN RWE REP KER RI.PA BN.PA "
                 "AD.AS MONC HEN3 BEI CAP WKL AMS NEM.DE ASM BESI ORA TEF CLNX UMG RNO P911 ML "
                 # US-listed
                 "ASML SAP RACE SPOT NOK PHG RYAAY SNY SAN BBVA ING DB E VOD UL"),
    **_in("GBP", "LSEG RR BA.L LGEN AV.L RKT TSCO.L IMB NXT.L SGE BT-A SSE "
                 "GSK RELX BTI HLN NGG LYG BCS NWG"),
    **_in("CHF", "NESN ROG LONN PGHN STMN SCHP GEBN HOLN SIKA GIVN LISP SCMN"),
    **_in("JPY", "8766 4568 6501 8058 6861 8035 6857 4063 6098 7974 9983 "
                 "TM HMC SONY TAK MUFG SMFG MFG"),
    **_in("CNY", "1398 2318 1810 3690 600519 9992 300750 0941 "
                 "BYDDY TCEHY BABA PDD BIDU NTES TCOM LI NIO XPEV"),
    **_in("KRW", "005930 000660 005380 KB SHG"),
    **_in("TWD", "2454 2317 UMC ASX CHT"),
    **_in("INR", "RELIANCE TCS BHARTIARTL HDB IBN WIT"),
    **_in("SEK", "ATCO-A SEB-A VOLV-B ASSA-B SAND SAAB-B EPI-A HM-B ERIC"),
    **_in("DKK", "DSV COLO-B NSIS-B ORSTED CARL-B NVO"),
    **_in("NOK", "DNB KOG"), **_in("SGD", "D05"), **_in("AUD", "CBA"),
    **_in("CAD", "RY TD BMO BNS MFC SLF ENB CNQ SU CP CNI BCE TU CCJ"),
}

_MEMORY = "memory prices are at a peak"

LOCAL = {
    # ---- memory: sales have tripled since these were written ----------------
    # SK hynix: 236.5tn won in nine months of 2026 (Q3 alone 104.6tn) + Q4 2025;
    # net cash 98.66tn. Same margins and price cycle as Micron.
    "000660": dict(rev=269300, netdebt=-98660, m=(0.34, 0.24), g=[0.22, 0.05, -0.08, 0.06, 0.08],
                   shares=(0.728, 0.7176), keep=_MEMORY),
    # Samsung: Q3 2026 195.3tn won, up 14% on Q2; net cash 197.6tn. Ordinary
    # and preferred shares together: both own the profits.
    "005930": dict(rev=594300, netdebt=-197600, m=(0.24, 0.18), shares=(5.70, 6.39), keep=_MEMORY),
    # ---- chips and AI hardware ----------------------------------------------
    "TSM":  dict(cur="USD", rev=156.7),       # Q4 2025 33.7 + nine months of 2026, $bn
    "2317": dict(rev=10260, m=(0.015, 0.02)),  # NT$7.66tn in nine months + Q4 2025
    "8035": dict(rev=2931, g=[0.28, 0.14, 0.08, 0.06, 0.05]),   # company guides to 3.7tn yen, year to Mar 2027
    "6857": dict(rev=1447, m=(0.30, 0.32), g=[0.29, 0.16, 0.10, 0.07, 0.05]),   # guides to 1,863bn yen
    "ASX":  dict(rev=775), "UMC": dict(rev=265),
    # ---- China ---------------------------------------------------------------
    "BYDDY":  dict(rev=804.0),                 # 566.3bn yuan in nine months, flat on 2025
    "300750": dict(rev=582.8, m=(0.15, 0.15)),   # CATL: 442.1bn yuan in nine months, up 56%, thinner margin
    "NIO":    dict(rev=126.2, netdebt=-17.0, m=(0.0, 0.035), g=[0.06, 0.07, 0.06, 0.05, 0.05]),
    #         close to break-even in Q3 2026; guides to lower sales in Q4
    "TCEHY": dict(rev=803), "BABA": dict(rev=1069), "PDD": dict(rev=451), "BIDU": dict(rev=127),
    "NTES":  dict(rev=116), "TCOM": dict(rev=66.5), "LI": dict(rev=106), "XPEV": dict(rev=79.3),
    # ---- Europe --------------------------------------------------------------
    "OR":  dict(rev=46.6),                     # 35.3bn euros in nine months, up 7.7%
    "MC":  dict(rev=80.0), "NESN": dict(rev=89.0), "SIE": dict(rev=82.0), "AIR": dict(rev=76.7),
    "RHM": dict(rev=12.26, m=(0.03, None), g=[0.20, 0.18, 0.14, 0.11, 0.09]),
    #      8.4bn euros in nine months; 2026 guidance cut to about 13.2bn, cash flow near zero
    "ERIC": dict(rev=230.5), "VOD": dict(rev=42.9),      # with Three UK
}


def current_rates():
    """Dollars per unit: the rates the last price run used (fetch_history.py
    keeps them with the charts), or the ones in foreign_listings.py."""
    from foreign_listings import FALLBACK_USD
    out = dict(FALLBACK_USD)
    import json, os, re
    path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "docs", "history.js")
    try:
        with open(path, encoding="utf-8") as f:
            text = f.read()
        m = re.search(r'"_meta":\s*(\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\})', text)
        saved = (json.loads(m.group(1)).get("fx") or {}) if m else {}
    except (OSError, ValueError, AttributeError):
        saved = {}
    for cur, v in saved.items():
        if cur in out and isinstance(v, (int, float)) and not isinstance(v, bool) and 0.7 <= v / out[cur] <= 1.3:
            out[cur] = float(v)
    return out


def apply_home_figures(companies, rates=None):
    """Restate figures at today's exchange rate, in place. Returns how many."""
    rates = rates or current_rates()
    done = 0
    for c in companies:
        t = c["t"]
        new = LOCAL.get(t)
        cur = (new or {}).get("cur") or REPORTS_IN.get(t)
        if not cur or c.get("ck") or cur not in rates:
            continue
        now = rates[cur]
        k = now / ENTRY[cur] if cur != "USD" else 1.0
        for f in ("rev", "netdebt"):
            if new and f in new:
                c[f] = round(new[f] * now, 4)
            elif c.get(f):
                c[f] = round(c[f] * k, 4)
        if c.get("ri") and c["ri"].get("bv"):
            c["ri"]["bv"] = round(c["ri"]["bv"] * k, 3)
        if new:
            if "m" in new:
                a, b = new["m"]
                c["m0"], c["m1"] = a, c["m1"] if b is None else b
            if "g" in new:
                c["growth"] = list(new["g"])
                c["_fixed_growth"] = True
            if "shares" in new and abs(c["shares"] - new["shares"][0]) < 1e-9:
                c["shares"] = new["shares"][1]
            if "keep" in new:
                c["_way"], c["_why"] = "keep", new["keep"]
        done += 1
    return done
