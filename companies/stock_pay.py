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
    # Added 28 December 2026. Last twelve months from company filings where we had
    # them, otherwise the latest year we could find, rounded.
    "AA": 48, "AAL": 80, "ABEV": 70, "ALK": 65, "ALSN": 26, "ANF": 45, "ANT": 3700, "APG": 46,
    "AR": 55, "ARMK": 68, "AS": 37, "ATI": 40, "AVTR": 43, "BAH": 105, "BAM": 230, "BIRK": 10,
    "BJ": 51, "BMRN": 215, "BROS": 20, "BURL": 121, "BWXT": 33, "CACI": 80, "CAVA": 20, "CCK": 45,
    "CELH": 30, "CG": 414, "CHWY": 306, "CLH": 35, "CNH": 60, "CROX": 35, "CVE": 16, "CW": 20,
    "CX": 55, "DBX": 336, "DKS": 140, "DOCN": 95, "DOCU": 606, "DT": 285, "DUOL": 145, "EAT": 32,
    "EHC": 58, "ELAN": 74, "ELF": 70, "ENSG": 56, "ESLT": 30, "ETSY": 274, "EVR": 700,
    "EXEL": 113, "FIVE": 31, "FLUT": 241, "FN": 35, "FROG": 161, "FTAI": 25, "FTI": 76,
    "FUTU": 43, "FWONK": 25, "GAP": 126, "GGG": 33, "GH": 190, "GIB": 56, "GME": 31, "GMED": 49,
    "GTLB": 200, "GWRE": 182, "H": 73, "HALO": 63, "HEI": 20, "HOG": 40, "HTHT": 45, "ICLR": 123,
    "IHG": 60, "IOT": 320, "ITT": 27, "JAZZ": 307, "JLL": 108, "LECO": 23, "LEVI": 63, "LPLA": 88,
    "LYFT": 330, "M": 58, "MANH": 114, "MAT": 81, "MEDP": 21, "MGA": 50, "MICC": 20, "MKSI": 55,
    "MOH": 76, "MTCH": 241, "MTSI": 85, "MTZ": 37, "NBIX": 234, "NTNX": 358, "NVT": 40, "NYT": 78,
    "ONON": 75, "OSCR": 75, "OWL": 500, "PATH": 320, "PAYC": 90, "PCOR": 220, "PCTY": 150,
    "PFGC": 46, "PR": 68, "RBA": 58, "RBRK": 350, "RMBS": 54, "RPM": 37, "RYAN": 72, "S": 300,
    "SANM": 89, "SIRI": 209, "SNX": 74, "SSNC": 211, "SUNB": 60, "THC": 71, "TIGO": 43, "TLN": 40,
    "TME": 90, "TOL": 31, "TOST": 245, "TRU": 153, "TSEM": 40, "TW": 95, "TXRH": 51, "U": 342,
    "UI": 7, "ULS": 63, "USFD": 70, "UTHR": 150, "VG": 50, "VIK": 40, "W": 307, "WCN": 79,
    "WMG": 61, "WPM": 34, "WSE": 95, "WWD": 35, "XPO": 85, "ZM": 729,
}
