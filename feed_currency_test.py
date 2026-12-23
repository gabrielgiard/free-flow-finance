"""python feed_currency_test.py — the feed is read in the right currency and share basis."""
import json, sys
import feed_currency as fc

bad = 0
def ok(name, cond):
    global bad
    bad += not cond
    print(("PASS " if cond else "FAIL ") + name)

fx = dict(fc.FALLBACK)
ry = fc.fix("RY", {"mcap": 352.36, "rev": 55.57, "shares": 1.3866, "netdebt": 437}, {"shares": 1.39, "rev": 46, "netdebt": 0}, fx)
ok("Royal Bank: market value and revenue leave Canadian dollars", abs(ry["mcap"] - 244.5) < 1 and abs(ry["rev"] - 38.57) < .1)
ok("Royal Bank: implied share count agrees with the real one", abs(ry["mcap"] / 178.78 / ry["shares"] - 1) < .05)
gsk = fc.fix("GSK", {"mcap": 76.8, "shares": 4.0454, "rev": 33.32}, {"shares": 2.05, "rev": 42}, fx)
ok("GSK: two home shares make one US share", gsk["shares"] == 2.0227 and "mcap" not in gsk)
us = {"mcap": 100.0, "shares": 1.0, "rev": 10.0, "fcf": 2.0}
ok("a US company is left alone", fc.fix("AAPL", us, {"shares": 1, "rev": 10, "netdebt": 0}, fx) == us)
nv = {"mcap": 2958.0, "netdebt": -94.2, "shares": 24.1}
ok("NVIDIA: timing noise in net debt is ignored", "netdebt" not in fc.fix("NVDA", nv, {"shares": 24.4, "rev": 360, "netdebt": -50}, fx))
ok("a real change in net debt still gets through", fc.fix("X", {"mcap": 50.0, "netdebt": 20.0}, {"netdebt": 5}, fx)["netdebt"] == 20.0)
nv = fc.fix("NVS", {"mcap": 225.0, "cur": "USD", "shares": 1.89}, {"shares": 1.89, "rev": 57, "netdebt": 39, "price": 149}, fx)
ok("Novartis: a market value in francs is not read as dollars, whatever the feed's label says", abs(nv["mcap"] - 225 * fx["CHF"]) < 1e-6)
ok("the feed's label is used for a company the table does not know", abs(fc.fix("NEW", {"mcap": 100.0, "cur": "EUR"}, {}, fx)["mcap"] - 107) < 1e-9)
ok("JD.com: net cash in yuan is not read as dollars",
   "netdebt" not in fc.fix("JD", {"mcap": 249.0, "netdebt": -45.48}, {"shares": 1.43, "price": 28.0, "netdebt": -15}, fx))
ok("missing figures do not crash", fc.fix("TU", {}, {}, fx) == {})
r = fc.rates()
ok("exchange rates are sane", all(.7 <= r[c] / fc.FALLBACK[c] <= 1.3 for c in r))
raw = open("docs/data.js", encoding="utf-8").read()
C = {c["t"]: c for c in json.loads(raw[raw.index("{"):].rstrip().rstrip(";"))["companies"]}
want = {"RY": 1.39, "TD": 1.64, "TU": 1.59, "BCE": .93, "HSBC": 3.43, "GSK": 2.02, "BN": 2.24, "BHP": 2.54, "NVS": 1.89, "UBS": 3.2, "AZN": 1.55, "TRI": .433, "B": 1.63, "AEM": .506, "NTR": .474}
for t, s in want.items():
    ok(f"published share count, {t}: {C[t]['shares']}bn", abs(C[t]["shares"] / s - 1) < .06)
ok("no energy company grows more than 12% a year on a price spike",
   not [c["t"] for c in C.values() if c["sec"] == "energy" and c["cagr5"] > .12 and c["t"] not in ("BE", "GEV", "CEG", "OKLO", "FSLR", "CCJ", "ENPH", "RUN", "NXT")] or print([(c["t"], c["cagr5"]) for c in C.values() if c["sec"] == "energy" and c["cagr5"] > .12]))
sys.exit(1 if bad else 0)
