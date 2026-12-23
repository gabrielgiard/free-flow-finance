"""Stock-based pay, $ millions a year.

Companies that pay staff partly in shares report a higher free cash flow than
they would if they paid in cash. The cost is real: it either dilutes the
owners or is hidden by buybacks. The model therefore takes it off the cash
flow it values (see build.owner_cash).

Latest fiscal year or last twelve months, from the cash-flow statements the
companies file with the SEC (XBRL frames, calendar 2025, and
stockanalysis.com for the largest). Companies not listed either pay very
little this way (usually under 1% of sales) or do not report in the US.
Figma's 2025 figure included a one-off charge for its listing and is
normalised here.
"""

STOCK_PAY = {
    "A": 128, "AAPL": 13789, "ABBV": 955, "ABNB": 1707, "ABT": 664, "ACN": 2100, "ADBE": 1942,
    "ADI": 350, "ADSK": 706, "AFRM": 305, "AKAM": 459, "ALAB": 195, "ALGN": 186, "ALNY": 337,
    "AMAT": 719, "AMD": 1638, "AMGN": 494, "AMZN": 19467, "ANET": 439, "AON": 432, "APH": 135,
    "APP": 282, "APTV": 139, "ARM": 1052, "AVGO": 8482, "AXON": 633, "BA": 426, "BAX": 117,
    "BDX": 258, "BIDU": 517, "BIIB": 291, "BKNG": 617, "BKR": 203, "BMY": 553, "BSX": 299,
    "CAH": 244, "CBRE": 120, "CDNS": 514, "CDW": 90, "CHTR": 673, "CIEN": 185, "CL": 155,
    "CMCSA": 1288, "CMG": 120, "CNC": 204, "COHR": 160, "COIN": 939, "COR": 148, "COST": 860,
    "CPNG": 475, "CRDO": 183, "CRH": 143, "CRM": 3509, "CRWD": 1244, "CRWV": 630, "CSCO": 3830,
    "CSGP": 192, "CTAS": 128, "CTSH": 181, "CVS": 535, "DASH": 1114, "DDOG": 823, "DE": 151,
    "DELL": 727, "DHI": 131, "DHR": 298, "DIS": 1363, "DVA": 140, "DXCM": 162, "EBAY": 644,
    "ECL": 137, "EL": 304, "ELV": 276, "EMR": 263, "EOG": 216, "EW": 158, "EXPE": 442,
    "F": 510, "FCX": 121, "FDX": 177, "FFIV": 251, "FICO": 185, "FIG": 300, "FIS": 181,
    "FISV": 357, "FLEX": 142, "FOXA": 135, "FTNT": 296, "FTV": 117, "GD": 196, "GDDY": 302,
    "GEHC": 130, "GEN": 237, "GILD": 894, "GLW": 286, "GOOGL": 24953, "GPN": 154, "GRMN": 166,
    "HCA": 401, "HD": 522, "HLT": 170, "HON": 196, "HOOD": 351, "HPE": 643, "HPQ": 522,
    "HUM": 241, "IBM": 1969, "ICE": 238, "ILMN": 275, "INCY": 249, "INSM": 153, "INTC": 2393,
    "INTU": 2056, "IONQ": 312, "IQV": 247, "IRM": 140, "ISRG": 835, "IT": 156, "JCI": 140,
    "JD": 676, "JNJ": 1354, "KEYS": 162, "KLAC": 265, "KMB": 276, "KO": 279, "KR": 157,
    "LCID": 271, "LEN": 164, "LH": 126, "LHX": 113, "LI": 180, "LITE": 170, "LLY": 626,
    "LMT": 304, "LOGI": 112, "LOW": 247, "LRCX": 386, "LYV": 155, "MA": 597, "MAR": 236,
    "MCD": 165, "MCHP": 255, "MCO": 232, "MDB": 564, "MDLZ": 114, "MDT": 457, "MELI": 280,
    "META": 26943, "MMC": 394, "MNDY": 177, "MNST": 126, "MPC": 160, "MPWR": 209, "MRK": 820,
    "MRNA": 483, "MRVL": 591, "MSCI": 111, "MSFT": 12405, "MSI": 293, "MU": 972, "NDAQ": 165,
    "NET": 508, "NFLX": 368, "NICE": 153, "NIO": 256, "NKE": 715, "NOC": 119, "NOW": 2323,
    "NRG": 134, "NTAP": 382, "NTES": 522, "NTRA": 381, "NVDA": 6386, "NXPI": 428, "OKTA": 503,
    "OMC": 101, "ON": 144, "ORCL": 4811, "P": 550, "PANW": 1774, "PDD": 1135, "PEP": 288,
    "PFE": 799, "PG": 476, "PH": 159, "PINS": 1022, "PLTR": 982, "PTC": 241, "PWR": 182,
    "PYPL": 1001, "QCOM": 3452, "QSR": 151, "RBLX": 1129, "RCL": 175, "RDDT": 343, "REGN": 994,
    "RIVN": 741, "RL": 111, "ROKU": 354, "ROP": 166, "ROST": 175, "RTX": 519, "SBUX": 318,
    "SE": 625, "SHOP": 482, "SHW": 124, "SLB": 332, "SMCI": 314, "SNAP": 1017, "SNOW": 1600,
    "SNPS": 950, "SOLV": 161, "SPGI": 236, "SPOT": 313, "SW": 139, "SWKS": 232, "SYK": 243,
    "SYY": 118, "TCOM": 325, "TDG": 152, "TEAM": 1607, "TEL": 149, "TEM": 186, "TGT": 281,
    "TKO": 118, "TMO": 310, "TMUS": 829, "TPR": 105, "TRMB": 155, "TSLA": 4300, "TSN": 100,
    "TTD": 491, "TTWO": 378, "TWLO": 590, "TXN": 419, "TYL": 156, "UBER": 1939, "UNH": 971,
    "UPS": 155, "V": 928, "VEEV": 495, "VLO": 117, "VRTX": 689, "VST": 113, "VTRS": 178,
    "WDAY": 1646, "WM": 169, "WSM": 107, "XYZ": 1201, "ZBRA": 163, "ZS": 822,
}
