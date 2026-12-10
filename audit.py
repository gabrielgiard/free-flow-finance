"""Audit the library for likely factual errors, ranked by how much they matter.

This finds problems that can be detected from the data alone — no network
needed. It cannot tell you a CEO changed; it can tell you that a company's
implied market cap is nowhere near its peers, that its revenue does not match
its own segment breakdown, or that two companies share suspiciously identical
prose.

The output is ordered by market cap, because a wrong number on Apple is worth
more than a wrong number on a company nobody looks up.

    python audit.py            # full report
    python audit.py --top 20   # highest-priority findings only
"""

import json
import os
import sys
from collections import Counter, defaultdict

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)


def load():
    txt = open(os.path.join(HERE, "docs", "data.js")).read()
    data = json.loads(txt[len("const FF_DATA = "):].rstrip().rstrip(";"))
    p = os.path.join(os.path.join(HERE, "docs"), "company", "_data", "all.js")
    if os.path.exists(p):   # each company's detail is published separately
        a = open(p).read()
        det = json.loads(a[a.index("(") + 1:a.rindex(")")])
        for c in data["companies"]:
            c.update(det.get(c["t"], {}))
    return data


def median(vals):
    v = sorted(vals)
    if not v:
        return 0
    n = len(v)
    return v[n // 2] if n % 2 else (v[n // 2 - 1] + v[n // 2]) / 2


def audit(d):
    cs = d["companies"]
    findings = []          # (priority, ticker, category, detail)

    by_sector = defaultdict(list)
    for c in cs:
        by_sector[c["sec"]].append(c)

    # ---- 1. market cap far outside its sector's range -------------------
    for sec, members in by_sector.items():
        if len(members) < 4:
            continue
        caps = [c["mcap"] for c in members]
        med = median(caps)
        for c in members:
            if med > 0 and c["mcap"] > med * 25:
                findings.append((c["mcap"], c["t"], "market cap",
                                 f"${c['mcap']:,.0f}B is {c['mcap']/med:.0f}x the "
                                 f"{sec} median (${med:,.0f}B) — plausible for a "
                                 f"mega-cap, worth confirming"))

    # ---- 2. price / share-count combinations that suggest a split -------
    for c in cs:
        if c["price"] > 700:
            findings.append((c["mcap"], c["t"], "possible split",
                             f"${c['price']:,.2f} per share across "
                             f"{c['shares']:.3f}B shares. Post-split, very few "
                             f"large caps trade this high"))

    # ---- 3. revenue that disagrees with the segment breakdown -----------
    for c in cs:
        total = sum(s[1] for s in c.get("segs", []))
        if abs(total - 100) > 3:
            findings.append((c["mcap"], c["t"], "segments",
                             f"segment weights sum to {total}%, not 100%"))

    # ---- 4. margins implausible for the sector --------------------------
    for sec, members in by_sector.items():
        if len(members) < 5:
            continue
        med_m = median([c["m0"] for c in members])
        for c in members:
            if med_m > 0.02 and c["m0"] > med_m * 3.5:
                findings.append((c["mcap"], c["t"], "margin",
                                 f"{c['m0']:.1%} free cash flow margin against a "
                                 f"{sec} median of {med_m:.1%}"))

    # ---- 5. duplicated prose, which means a copy-paste slip -------------
    seen = {}
    for c in cs:
        for field in ("desc", "street"):
            txt = (c.get(field) or "").strip()
            if len(txt) < 60:
                continue
            key = txt[:120]
            if key in seen and seen[key] != c["t"]:
                findings.append((c["mcap"], c["t"], "duplicate text",
                                 f"{field} opens identically to {seen[key]}"))
            seen[key] = c["t"]

    # ---- 6. thin or missing content -------------------------------------
    for c in cs:
        if len(c.get("desc", "")) < 200:
            findings.append((c["mcap"], c["t"], "thin content",
                             f"description is only {len(c.get('desc',''))} chars"))
        if len(c.get("bull", [])) < 3 or len(c.get("risks", [])) < 3:
            findings.append((c["mcap"], c["t"], "thin content",
                             f"{len(c.get('bull',[]))} bull points, "
                             f"{len(c.get('risks',[]))} risks"))

    # ---- 7. CEO fields that look like placeholders ----------------------
    ceo_counts = Counter(c.get("ceo", "") for c in cs)
    for c in cs:
        ceo = c.get("ceo", "")
        if not ceo or len(ceo.split()) < 2:
            findings.append((c["mcap"], c["t"], "CEO",
                             f"CEO field looks incomplete: {ceo!r}"))
        elif ceo_counts[ceo] > 1:
            findings.append((c["mcap"], c["t"], "CEO",
                             f"same CEO name as {ceo_counts[ceo]-1} other "
                             f"company: {ceo}"))

    # ---- 8. founded dates worth a second look ---------------------------
    for c in cs:
        f = c.get("founded", 0)
        if f and (f < 1800 or f > 2024):
            findings.append((c["mcap"], c["t"], "founded",
                             f"founded {f}"))

    findings.sort(key=lambda x: -x[0])
    return findings


def main():
    d = load()
    findings = audit(d)
    top = None
    if "--top" in sys.argv:
        try:
            top = int(sys.argv[sys.argv.index("--top") + 1])
        except (IndexError, ValueError):
            pass

    cats = Counter(f[2] for f in findings)
    print(f"Audited {len(d['companies'])} companies")
    print(f"{len(findings)} findings, ordered by market cap\n")
    print("By category:")
    for cat, n in cats.most_common():
        print(f"  {n:4d}  {cat}")
    print()

    shown = findings[:top] if top else findings
    for mcap, tick, cat, detail in shown:
        print(f"  ${mcap:>7,.0f}B  {tick:8s} [{cat}]")
        print(f"              {detail}")
    if top and len(findings) > top:
        print(f"\n  ... and {len(findings)-top} more. Run without --top for all.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
