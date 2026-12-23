"""The whole library as two files anyone can use: a spreadsheet and JSON.

Written into docs/company/_data/ because the daily workflow already commits
that folder. docs/_redirects gives them short addresses, /data.csv and
/data.json, and docs/_headers lets other websites read them.
"""

import csv
import json
import os

FIELDS = [   # (column, what it is, how to read it from a company)
    ("ticker", "Ticker used on FreeFlow", lambda c: c["t"]),
    ("name", "Company name", lambda c: c["n"]),
    ("sector", "FreeFlow sector", None),
    ("headquarters", "City and country", lambda c: c["hq"]),
    ("price_usd", "Last close, US dollars", lambda c: c["price"]),
    ("price_date", "Date of that close", lambda c: c.get("pd") or ""),
    ("fair_value_usd", "DCF or excess-return value per share; empty if not meaningful", lambda c: c["fv"] if c["fv"] > 0 else None),
    ("fair_value_bear_usd", "Cautious case", lambda c: c["fv_bear"] if c["fv_bear"] > 0 else None),
    ("fair_value_bull_usd", "Optimistic case", lambda c: c["fv_bull"] if c["fv_bull"] > 0 else None),
    ("upside", "Fair value / price - 1", lambda c: c["upside"] if c["fv"] > 0 else None),
    ("rating", "Strong Buy, Buy, Hold, Reduce or Sell", lambda c: c["rating"]),
    ("peer_value_usd", "Value per share at peer multiples", lambda c: (c.get("mx") or {}).get("fv")),
    ("sp500", "1 if the company is in the S&P 500", lambda c: 1 if c.get("sp") else 0),
    ("model", "dcf, or excess_return for banks, insurers and regulated utilities", lambda c: "excess_return" if c.get("ri") else "dcf"),
    ("market_cap_bn", "US$ billion", lambda c: c["mcap"]),
    ("net_debt_bn", "US$ billion; negative is net cash", lambda c: c["netdebt"]),
    ("revenue_bn", "Trailing twelve months, US$ billion", lambda c: c["rev"]),
    ("fcf_reported_bn", "Free cash flow as reported, trailing twelve months (AFFO for property trusts)", lambda c: None if c.get("ri") else c.get("fcf_rep")),
    ("fcf_margin", "Cash flow the model values / revenue: before interest, after pay in shares", lambda c: c["m0"]),
    ("fcf_margin_year5", "Forecast", lambda c: c["m1"]),
    ("growth_5y", "Forecast revenue growth a year", lambda c: c["cagr5"]),
    ("discount_rate", "WACC, or cost of equity for banks, insurers and regulated utilities", lambda c: c["wacc"]),
    ("terminal_growth", "After year ten", lambda c: c["tg"]),
]


def write(docs, data):
    names = {s["k"]: s["n"] for s in data["sectors"]}
    rows = []
    for c in data["companies"]:
        rows.append({k: (names.get(c["sec"], c["sec"]) if fn is None else fn(c)) for k, _, fn in FIELDS})
    out = os.path.join(docs, "company", "_data")
    os.makedirs(out, exist_ok=True)
    # utf-8-sig so Excel shows accented names correctly
    with open(os.path.join(out, "freeflow.csv"), "w", newline="", encoding="utf-8-sig") as f:
        w = csv.DictWriter(f, fieldnames=[k for k, _, _ in FIELDS])
        w.writeheader()
        w.writerows(rows)
    with open(os.path.join(out, "freeflow.json"), "w", encoding="utf-8") as f:
        json.dump({"source": "FreeFlow Finance, https://free-flow-finance.pages.dev",
                   "note": "Educational research, not investment advice. Free to use with a link back.",
                   "price_date": data["meta"].get("price_date"),
                   "fields": {k: d for k, d, _ in FIELDS}, "companies": rows},
                  f, ensure_ascii=False, separators=(",", ":"))
    print(f"Open data: {len(rows)} companies, {len(FIELDS)} columns (data.csv, data.json)")
