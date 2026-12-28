"""Inputs for the excess-return model (banks, insurers and regulated utilities).

For these companies the headline fair value comes from book value and
return on equity instead of a cash-flow DCF (see engine.excess_return). Each
entry:

  bv    common shareholders' equity, $ billions (US dollars; preferred
        shares and other equity instruments left out)
  roe0  return on that equity over the last twelve months
  roe1  the return we expect the business to sustain from year 5 on
  pay   share of profit handed back each year, dividends plus buybacks

The cost of equity is the company's discount rate in companies/*.py, and
moves with the 10-year Treasury yield like every other discount rate.

These are analyst estimates rounded to sensible precision, from the latest
annual and quarterly reports, converted to dollars at recent exchange rates.
For the large US banks and insurers, book value and today's return were read
again from the latest filings on 22 December 2026; an unusually kind year for
storms flatters insurers, so theirs is the average of last year and the
year-five view.
Update bv and roe0 when results come out; roe1 and pay are judgement calls.
"""

BANK = {
    # ----------------------------------------------------- US banks ---
    "JPM":  dict(kind="bank", bv=351.3, roe0=0.184, roe1=0.170, pay=0.65),
    "BAC":  dict(kind="bank", bv=271.4, roe0=0.113, roe1=0.125, pay=0.75),
    "WFC":  dict(kind="bank", bv=161.1, roe0=0.136, roe1=0.150, pay=0.85),
    "C":    dict(kind="bank", bv=192.6, roe0=0.093, roe1=0.100, pay=0.80),
    "GS":   dict(kind="bank", bv=110.3, roe0=0.193, roe1=0.150, pay=0.70),
    "MS":   dict(kind="bank", bv=107.4, roe0=0.185, roe1=0.170, pay=0.75),
    "PNC":  dict(kind="bank", bv=62.4,  roe0=0.121, roe1=0.120, pay=0.60),
    "USB":  dict(kind="bank", bv=59.6,  roe0=0.134, roe1=0.130, pay=0.55),
    "TFC":  dict(kind="bank", bv=55.8,  roe0=0.087, roe1=0.095, pay=0.90),
    "COF":  dict(kind="bank", bv=105.0, roe0=0.100, roe1=0.120, pay=0.60),
    "BK":   dict(kind="bank", bv=39.0,  roe0=0.130, roe1=0.135, pay=0.85),
    "SCHW": dict(kind="bank", bv=51.3,  roe0=0.200, roe1=0.210, pay=0.75),
    "AXP":  dict(kind="bank", bv=35.8,  roe0=0.338, roe1=0.310, pay=0.70),
    "SOFI": dict(kind="bank", bv=10.0,  roe0=0.050, roe1=0.140, pay=0.00),
    # ------------------------------------------- banks outside the US ---
    "HSBC": dict(kind="bank", bv=168.0, roe0=0.120, roe1=0.130, pay=0.85),
    "RY":   dict(kind="bank", bv=92.0,  roe0=0.160, roe1=0.160, pay=0.60),
    "TD":   dict(kind="bank", bv=76.0,  roe0=0.130, roe1=0.135, pay=0.60),
    "SAN":  dict(kind="bank", bv=110.0, roe0=0.130, roe1=0.140, pay=0.50),
    "BBVA": dict(kind="bank", bv=70.0,  roe0=0.185, roe1=0.170, pay=0.60),
    "UBS":  dict(kind="bank", bv=89.0,  roe0=0.085, roe1=0.120, pay=0.80),
    "MUFG": dict(kind="bank", bv=135.0, roe0=0.100, roe1=0.110, pay=0.55),
    "SMFG": dict(kind="bank", bv=100.0, roe0=0.095, roe1=0.105, pay=0.55),
    "ITUB": dict(kind="bank", bv=39.0,  roe0=0.225, roe1=0.200, pay=0.60),
    "HDB":  dict(kind="bank", bv=63.0,  roe0=0.150, roe1=0.160, pay=0.25),
    "IBN":  dict(kind="bank", bv=38.0,  roe0=0.180, roe1=0.170, pay=0.15),
    "NU":   dict(kind="bank", bv=10.5,  roe0=0.280, roe1=0.270, pay=0.00),
    # ------------------------------- added with 100 global companies ---
    "ING":  dict(kind="bank", bv=58.0,  roe0=0.125, roe1=0.130, pay=0.85),
    "BCS":  dict(kind="bank", bv=80.0,  roe0=0.105, roe1=0.120, pay=0.60),
    "LYG":  dict(kind="bank", bv=57.0,  roe0=0.110, roe1=0.125, pay=0.75),
    "NWG":  dict(kind="bank", bv=49.0,  roe0=0.140, roe1=0.140, pay=0.70),
    "DB":   dict(kind="bank", bv=77.0,  roe0=0.090, roe1=0.100, pay=0.60),
    "MFG":  dict(kind="bank", bv=73.0,  roe0=0.100, roe1=0.100, pay=0.55),
    "KB":   dict(kind="bank", bv=42.0,  roe0=0.100, roe1=0.100, pay=0.50),
    "SHG":  dict(kind="bank", bv=40.0,  roe0=0.090, roe1=0.095, pay=0.50),
    "BMO":  dict(kind="bank", bv=58.0,  roe0=0.110, roe1=0.120, pay=0.70),
    "BNS":  dict(kind="bank", bv=52.0,  roe0=0.110, roe1=0.120, pay=0.70),
    "BNP":  dict(kind="bank", bv=116.0, roe0=0.100, roe1=0.105, pay=0.60),
    "UCG":  dict(kind="bank", bv=72.0,  roe0=0.170, roe1=0.155, pay=0.90),
    "D05":  dict(kind="bank", bv=48.0,  roe0=0.170, roe1=0.155, pay=0.65),
    "CBA":  dict(kind="bank", bv=47.5,  roe0=0.135, roe1=0.135, pay=0.80),
    "1398": dict(kind="bank", bv=504.0, roe0=0.095, roe1=0.085, pay=0.30),
    "CS":   dict(kind="insurer", bv=57.0,  roe0=0.150, roe1=0.155, pay=0.75),
    "ALV":  dict(kind="insurer", bv=72.0,  roe0=0.170, roe1=0.165, pay=0.75),
    "MUV2": dict(kind="insurer", bv=35.0,  roe0=0.190, roe1=0.170, pay=0.70),
    "ZURN": dict(kind="insurer", bv=28.0,  roe0=0.230, roe1=0.210, pay=0.85),
    "PUK":  dict(kind="insurer", bv=17.5,  roe0=0.140, roe1=0.150, pay=0.55),
    "SLF":  dict(kind="insurer", bv=17.3,  roe0=0.170, roe1=0.170, pay=0.65),
    "1299": dict(kind="insurer", bv=42.0,  roe0=0.150, roe1=0.150, pay=0.70),
    "2318": dict(kind="insurer", bv=130.0, roe0=0.130, roe1=0.120, pay=0.45),
    "8766": dict(kind="insurer", bv=47.0,  roe0=0.150, roe1=0.130, pay=0.65),
    # ------------------------------------------------------- insurers ---
    "BRK.B": dict(kind="insurer", bv=757.8, roe0=0.095, roe1=0.090, pay=0.00),
    "PGR":  dict(kind="insurer", bv=34.5,  roe0=0.289, roe1=0.240, pay=0.45),
    "CB":   dict(kind="insurer", bv=73.2,  roe0=0.137, roe1=0.120, pay=0.35),
    "TRV":  dict(kind="insurer", bv=29.0,  roe0=0.217, roe1=0.150, pay=0.60),
    "ALL":  dict(kind="insurer", bv=30.1,  roe0=0.277, roe1=0.170, pay=0.40),
    "AIG":  dict(kind="insurer", bv=38.8,  roe0=0.092, roe1=0.100, pay=0.90),
    "MET":  dict(kind="insurer", bv=22.1,  roe0=0.187, roe1=0.150, pay=0.70),
    "AFL":  dict(kind="insurer", bv=29.3,  roe0=0.125, roe1=0.130, pay=0.75),
    "MFC":  dict(kind="insurer", bv=34.0,  roe0=0.160, roe1=0.160, pay=0.60),
    # ------------------------- European banks and insurers (Dec 2026) ---
    "ISP":  dict(kind="bank", bv=75.0,  roe0=0.145, roe1=0.140, pay=0.85),
    "NDA":  dict(kind="bank", bv=37.0,  roe0=0.165, roe1=0.150, pay=0.85),
    "GLE":  dict(kind="bank", bv=75.0,  roe0=0.090, roe1=0.100, pay=0.55),
    "ACA":  dict(kind="bank", bv=75.0,  roe0=0.110, roe1=0.110, pay=0.55),
    "CBK":  dict(kind="bank", bv=35.0,  roe0=0.095, roe1=0.115, pay=0.90),
    "CABK": dict(kind="bank", bv=43.0,  roe0=0.155, roe1=0.150, pay=0.85),
    "KBC":  dict(kind="bank", bv=28.0,  roe0=0.145, roe1=0.140, pay=0.70),
    "DNB":  dict(kind="bank", bv=24.0,  roe0=0.160, roe1=0.140, pay=0.75),
    "STAN": dict(kind="bank", bv=46.0,  roe0=0.110, roe1=0.125, pay=0.90),
    "SEB-A": dict(kind="bank", bv=23.6, roe0=0.150, roe1=0.140, pay=0.80),
    "EBS":  dict(kind="bank", bv=32.0,  roe0=0.140, roe1=0.140, pay=0.50),
    "G.MI": dict(kind="insurer", bv=36.0, roe0=0.130, roe1=0.130, pay=0.70),
    "SREN": dict(kind="insurer", bv=27.0, roe0=0.165, roe1=0.140, pay=0.55),
    "HNR1": dict(kind="insurer", bv=15.0, roe0=0.200, roe1=0.170, pay=0.55),
    "SAMPO": dict(kind="insurer", bv=8.6, roe0=0.200, roe1=0.200, pay=0.90),
    "LGEN": dict(kind="insurer", bv=6.0,  roe0=0.260, roe1=0.220, pay=0.95),
    "AV.L": dict(kind="insurer", bv=13.0, roe0=0.150, roe1=0.150, pay=0.80),
    # ------------------------------ S&P 500 additions (Dec 2026) ---
    # Regulated utilities: bv is common equity, roe the return the regulator
    # allows plus or minus what the company earns outside it, and pay is
    # dividends less the new shares sold to help fund construction.
    "NEE": dict(kind="utility", bv=61.5, roe0=0.128, roe1=0.128, pay=0.45),
    "SO": dict(kind="utility", bv=39.6, roe0=0.122, roe1=0.124, pay=0.55),
    "DUK": dict(kind="utility", bv=54.0, roe0=0.097, roe1=0.103, pay=0.52),
    "AEP": dict(kind="utility", bv=32.7, roe0=0.103, roe1=0.108, pay=0.42),
    "D": dict(kind="utility", bv=28.6, roe0=0.100, roe1=0.110, pay=0.50),
    "SRE": dict(kind="utility", bv=32.9, roe0=0.085, roe1=0.100, pay=0.50),
    "XEL": dict(kind="utility", bv=25.8, roe0=0.105, roe1=0.108, pay=0.45),
    "ETR": dict(kind="utility", bv=18.7, roe0=0.105, roe1=0.115, pay=0.42),
    "EXC": dict(kind="utility", bv=29.9, roe0=0.092, roe1=0.096, pay=0.55),
    "ED": dict(kind="utility", bv=26.2, roe0=0.092, roe1=0.095, pay=0.55),
    "PEG": dict(kind="utility", bv=17.4, roe0=0.118, roe1=0.112, pay=0.50),
    "WEC": dict(kind="utility", bv=14.1, roe0=0.120, roe1=0.120, pay=0.42),
    "PCG": dict(kind="utility", bv=32.4, roe0=0.092, roe1=0.100, pay=0.12),
    "AEE": dict(kind="utility", bv=13.7, roe0=0.115, roe1=0.112, pay=0.45),
    "EIX": dict(kind="utility", bv=17.6, roe0=0.105, roe1=0.103, pay=0.45),
    "DTE.US": dict(kind="utility", bv=12.1, roe0=0.108, roe1=0.112, pay=0.45),
    "FE": dict(kind="utility", bv=13.0, roe0=0.092, roe1=0.098, pay=0.52),
    "PPL": dict(kind="utility", bv=15.0, roe0=0.090, roe1=0.098, pay=0.48),
    "CNP": dict(kind="utility", bv=11.7, roe0=0.105, roe1=0.110, pay=0.40),
    "ES": dict(kind="utility", bv=16.4, roe0=0.095, roe1=0.098, pay=0.55),
    "CMS": dict(kind="utility", bv=9.5, roe0=0.108, roe1=0.120, pay=0.42),
    "ATO": dict(kind="utility", bv=15.5, roe0=0.098, roe1=0.100, pay=0.35),
    "NI": dict(kind="utility", bv=9.6, roe0=0.095, roe1=0.105, pay=0.40),
    "EVRG": dict(kind="utility", bv=10.2, roe0=0.092, roe1=0.102, pay=0.45),
    "LNT": dict(kind="utility", bv=7.5, roe0=0.115, roe1=0.118, pay=0.42),
    "PNW": dict(kind="utility", bv=7.0, roe0=0.093, roe1=0.098, pay=0.50),
    "AWK": dict(kind="utility", bv=11.9, roe0=0.105, roe1=0.108, pay=0.42),
    "STT": dict(kind="bank", bv=24.6, roe0=0.140, roe1=0.128, pay=0.80),
    "FITB": dict(kind="bank", bv=31.0, roe0=0.078, roe1=0.135, pay=0.60),
    "HBAN": dict(kind="bank", bv=29.4, roe0=0.079, roe1=0.125, pay=0.55),
    "MTB": dict(kind="bank", bv=25.1, roe0=0.114, roe1=0.115, pay=0.75),
    "NTRS": dict(kind="bank", bv=12.5, roe0=0.190, roe1=0.155, pay=0.85),
    "CFG": dict(kind="bank", bv=22.9, roe0=0.093, roe1=0.125, pay=0.65),
    "RF": dict(kind="bank", bv=16.5, roe0=0.134, roe1=0.135, pay=0.70),
    "KEY": dict(kind="bank", bv=15.8, roe0=0.125, roe1=0.125, pay=0.60),
    "SYF": dict(kind="bank", bv=14.8, roe0=0.218, roe1=0.200, pay=0.85),
    "RJF": dict(kind="bank", bv=12.7, roe0=0.186, roe1=0.180, pay=0.60),
    "HIG": dict(kind="insurer", bv=18.5, roe0=0.214, roe1=0.180, pay=0.60),
    "PRU": dict(kind="insurer", bv=29.4, roe0=0.130, roe1=0.130, pay=0.65),
    "ACGL": dict(kind="insurer", bv=22.0, roe0=0.173, roe1=0.150, pay=0.55),
    "CINF": dict(kind="insurer", bv=16.8, roe0=0.154, roe1=0.110, pay=0.45),
    "WRB": dict(kind="insurer", bv=9.6, roe0=0.184, roe1=0.175, pay=0.55),
    "PFG": dict(kind="insurer", bv=11.8, roe0=0.162, roe1=0.155, pay=0.75),
    "AIZ": dict(kind="insurer", bv=6.1, roe0=0.171, roe1=0.170, pay=0.60),
    "EG": dict(kind="insurer", bv=14.1, roe0=0.129, roe1=0.125, pay=0.60),
    "GL": dict(kind="insurer", bv=6.6, roe0=0.189, roe1=0.195, pay=0.85),
    "L": dict(kind="insurer", bv=19.1, roe0=0.097, roe1=0.105, pay=0.55),
    # Added 28 December 2026: book value per share and return on equity from the
    # latest quarter; for RenaissanceRe and Unum today's return is an average.
    "CM": dict(kind="bank", bv=42.01, roe0=0.157, roe1=0.138, pay=0.55),
    "EWBC": dict(kind="bank", bv=9.04, roe0=0.166, roe1=0.150, pay=0.40),
    "FCNCA": dict(kind="bank", bv=19.26, roe0=0.110, roe1=0.115, pay=0.75),
    "ALLY": dict(kind="bank", bv=12.98, roe0=0.099, roe1=0.115, pay=0.55),
    "MKL": dict(kind="insurer", bv=18.47, roe0=0.096, roe1=0.100, pay=0.30),
    "RNR": dict(kind="insurer", bv=10.49, roe0=0.130, roe1=0.125, pay=0.65),
    "UNM": dict(kind="insurer", bv=10.68, roe0=0.090, roe1=0.115, pay=0.75),
    "KNSL": dict(kind="insurer", bv=1.84, roe0=0.278, roe1=0.210, pay=0.25),
    "OGE": dict(kind="utility", bv=5.22, roe0=0.110, roe1=0.112, pay=0.55),
    "FTS": dict(kind="utility", bv=17.08, roe0=0.076, roe1=0.088, pay=0.55),
}
