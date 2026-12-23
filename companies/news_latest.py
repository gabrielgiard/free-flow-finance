"""News added after the 15 December review, newest first, 16 to 22 December
2026. Same rules as news.py: one line in our own words, a date, and the page
the facts were read on. news.py puts these in front of each company's list."""

_BILL = "https://www.stocktitan.net/articles/stock-market-today-live-december-22-2026"
_21 = "https://www.stocktitan.net/articles/stock-market-today-live-december-21-2026"
_SF = "https://swingfolio.com/daily/us/2026-12-21/afternoon"

LATEST = {
    "NVDA": [{"d": "2026-12-22", "h": "Shares fell 4.6% after Congress passed a bill banning exports of the most powerful AI chips to China; the president has not said he will sign it. S&P also cut Nvidia's credit rating one step to AA-. China was 9.5% of last quarter's revenue", "u": _BILL}],
    "AMD": [{"d": "2026-12-22", "h": "Shares fell 5.8% after Congress passed a bill banning exports of the most powerful AI chips to China", "u": _BILL}],
    "LRCX": [{"d": "2026-12-22", "h": "Shares fell 5.8%: the bill Congress passed also restricts sales of key chipmaking tools to China, which was 35% of September-quarter revenue", "u": _BILL}],
    "AMAT": [{"d": "2026-12-22", "h": "Shares fell 5.6% after Congress passed limits on selling key chipmaking tools to China", "u": _BILL}],
    "ASML": [{"d": "2026-12-22", "h": "Shares fell 4.2% on the US chip export bill, which could extend to allied countries' tools; ASML said the vote changes nothing immediately", "u": _BILL}],
    "COHR": [{"d": "2026-12-22", "h": "Shares fell 12.6% in the sell-off that followed the US chip export bill", "u": _BILL}],
    "LITE": [{"d": "2026-12-22", "h": "Shares fell 8.1% in the sell-off that followed the US chip export bill", "u": _BILL}],
    "MRVL": [{"d": "2026-12-22", "h": "Shares fell 7.6% in the sell-off that followed the US chip export bill", "u": _BILL}],
    "CDNS": [{"d": "2026-12-22", "h": "Shares fell 13.9%, the worst day since 2008, on the chip export bill and on new AI models that can do some chip-design work; China was 16% of Q3 revenue, and the order backlog is a record $8.2bn", "u": "https://chipdispatch.com/articles/cadence-loses-12-3-billion-as-ai-and-export-fears-hit-eda-software"}],
    "SNPS": [{"d": "2026-12-22", "h": "Shares fell 10.7% with Cadence, on the chip export bill and on new AI models that can do some chip-design work", "u": "https://chipdispatch.com/articles/cadence-loses-12-3-billion-as-ai-and-export-fears-hit-eda-software"}],
    "GILD": [{"d": "2026-12-22", "h": "Shares rose 3.8% after US regulators gave accelerated approval to Zenddmya, a cell therapy for multiple myeloma", "u": "https://www.fool.com/coverage/stock-market-today/2026/12/22/stock-market-today-dec-22-ai-stocks-tumble-as-congress-passes-sweeping-china-chip-restrictions/"}],
    "GOOGL": [{"d": "2026-12-21", "h": "Shares rose 2.7% as investors took to Gemini Helium, a new AI model that an outside test scored level with a leading rival at about a third of the cost per task", "u": "https://unusualwhales.com/news/alphabet-stock-gemini-helium-lower-cost-2026-12-21"}],
    "VST": [{"d": "2026-12-21", "h": "Amazon agreed to buy the full 1,872 MW of the Beaver Valley nuclear plant for 20 years, building up from January 2027 to January 2029; shares rose 6.5%", "u": _21}],
    "AMZN": [{"d": "2026-12-21", "h": "Signed a 20-year deal for the power of Vistra's Beaver Valley nuclear plant in Pennsylvania, 1,872 MW once complete in 2029", "u": _21}],
    "COF": [{"d": "2026-12-21", "h": "Agreed to buy Cars.com for $17 a share in cash, about $993m, to grow in car loans and dealer software; closing expected in the first quarter of 2027", "u": "https://stockanalysis.com/news/capital-one-cars-com-acquisition/"}],
    "GM": [{"d": "2026-12-21", "h": "Shares rose 7.4% on the first day in the Nasdaq-100 and a Goldman Sachs forecast of 20% higher car-industry profits in 2027", "u": _SF}],
    "RIVN": [{"d": "2026-12-21", "h": "Shares rose 10.3% after Piper Sandler upgraded the stock", "u": _SF}],
    "ASTS": [{"d": "2026-12-21", "h": "Shares rose 16.8% on a partnership with the joint venture of AT&T, Verizon and T-Mobile", "u": _SF}],
    "CCL": [{"d": "2026-12-18", "h": "Record year: revenue $27.7bn and adjusted profit $3.1bn; guides to adjusted earnings of about $2.50 a share in 2027, up 18%", "u": "https://www.sec.gov/Archives/edgar/data/0000815097/000081509726000121/a20264qearningsrelease8-k.htm"}],
    "DRI": [{"d": "2026-12-18", "h": "Q2 FY27 sales up 6% to $3.29bn, with same-restaurant sales up 3.0%; full-year earnings now seen at $11.20 to $11.35 a share", "u": "https://www.sec.gov/Archives/edgar/data/0000940944/000094094426000079/exhibit991-q2fy27.htm"}],
    "MU": [{"d": "2026-12-17", "h": "Q1 FY27 revenue $63.6bn, against $13.6bn a year earlier, at an 87% gross margin; free cash flow $36.5bn; guides to $68bn next quarter", "u": "https://www.sec.gov/Archives/edgar/data/0000723125/000072312526000042/a2027q1ex991-pressrelease.htm"}],
    "NKE": [{"d": "2026-12-17", "h": "Q2 FY27 revenue down 11% to $11.0bn and Greater China down 29%; the full-year outlook, a high-single-digit fall in revenue, is unchanged", "u": "https://stockanalysis.com/news/nke-q2-fy2027-earnings-miss/"}],
    "ACN": [{"d": "2026-12-17", "h": "Q1 FY27 revenue $19.4bn, up 4%, with $21.5bn of new bookings; still expects growth of 3% to 6% for the year; shares rose before the open", "u": "https://unusualwhales.com/news/premarket-brief-stocks-accenture-lennar-2026-12-17"}],
    "CTAS": [{"d": "2026-12-17", "h": "Q2 FY27 revenue up 9.5% to $3.07bn; raised its forecast for the year to $12.24bn to $12.30bn", "u": "https://www.sec.gov/Archives/edgar/data/0000723254/000072325426000052/ex992026-11x30.htm"}],
    "GIS": [{"d": "2026-12-17", "h": "Q2 FY27 net sales down 4% to $4.7bn (down 2% without the sale of its Brazilian business); expects full-year earnings near the low end of $3.00 to $3.20 a share", "u": "https://www.sec.gov/Archives/edgar/data/0000040704/000162828026079908/a20261217ex99.htm"}],
    "LEN": [{"d": "2026-12-16", "h": "Q4 orders down 20% and deliveries down 16%; gross margin fell to 12.2% after write-downs and is seen at about 11% next quarter", "u": "https://newsroom.lennar.com/2026-12-16-Lennar-Reports-Fourth-Quarter-and-Fiscal-2026-Results"}],
}
