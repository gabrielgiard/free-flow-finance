"""Expansion coverage, part ten: the rest of the S&P 500 (December 2026), 2 of 3.

Healthcare, consumer, technology and media. See part nine for the sources.

Kimberly-Clark is shown with Kenvue and Paramount Skydance with Warner Bros.
Discovery: both deals closed in the autumn of 2026, so the companies' last
twelve months do not describe them any more. The combined figures are
estimates.
"""
from companies.schema import C

EXPANSION10 = [

    # ============================== HEALTH ==============================

    C("WAT", "Waters Corporation", "health", "Milford, Massachusetts", 1958,
       "Udit Batra", "NYSE", 483.29, 0.09828, 4.93, 6.5,
       [0.12, 0.1037, 0.0875, 0.0712, 0.055], 0.13, 0.22, 0.083, 0.027,
       "Waters makes instruments that separate and measure molecules, used to check the "
       "purity of almost every medicine sold. In February 2026 it merged with the biosciences "
       "and diagnostics business of Becton Dickinson, doubling its size.",
       [('Analytical sciences', 58), ('Biosciences', 20), ('Advanced diagnostics', 22)],
       ["Drug makers must test every batch, so demand is steady.",
        "The Becton business can be run far more profitably.",
        "New weight-loss medicines need a lot of testing."],
       ["The merger was very large for a company of its size.",
        "Chinese demand has been weak.",
        "It issued many new shares to pay for the deal."],
       "A respected company that has taken on a big job.",
       "Integration, instrument orders, savings.",
       (5, 4, 3, 4)),

    C("ILMN", "Illumina, Inc.", "health", "San Diego, California", 1998,
       "Jacob Thaysen", "Nasdaq", 233.47, 0.1512, 0.97, 4.54,
       [0.06, 0.0625, 0.065, 0.0675, 0.07], 0.2335, 0.2335, 0.099, 0.028,
       "Illumina makes about 80% of the machines that read DNA. Hospitals use them to choose "
       "cancer treatments, screen newborns and study rare diseases. Customers buy a machine "
       "once and then its chemicals for years.",
       [('Consumables', 73), ('Instruments', 12), ('Services and other', 15)],
       ["Hospitals now make up more than half of demand and are growing at a double-digit "
        "rate.",
        "The move to its newest machines is almost complete.",
        "It has shed the costly mistake of buying Grail."],
       ["Research budgets in the United States have been cut.",
        "China has restricted its sales.",
        "Roche and Ultima offer cheaper machines."],
       "Growth is back after three difficult years.",
       "Clinical demand, research funding, China, new rivals.",
       (4, 3, 4, 4)),

    C("MTD", "Mettler-Toledo International Inc.", "health", "Greifensee, Switzerland", 1991,
       "Patrick Kaltenbach", "NYSE", 1666.55, 0.01989, 2.09, 4.13,
       [0.05, 0.0513, 0.0525, 0.0537, 0.055], 0.2092, 0.2092, 0.083, 0.026,
       "Mettler-Toledo makes the most precise scales and measuring instruments in the world, "
       "for laboratories, factories and supermarkets. Its sales and pricing methods are "
       "studied in business schools. Its customers replace instruments on a regular cycle "
       "because regulators require accurate measurements.",
       [('Laboratory', 56), ('Industrial', 39), ('Food retail', 5)],
       ["Leader in almost everything it sells.",
        "A third of sales come from servicing its own machines.",
        "It has bought back over half its shares since 2004."],
       ["China is about a sixth of sales and has been weak.",
        "Tariffs and the strong Swiss franc raise costs.",
        "The shares are always expensive."],
       "Outstanding company, full price.",
       "Laboratory demand, China, tariffs, buybacks.",
       (5, 2, 3, 5)),

    C("RVTY", "Revvity, Inc.", "health", "Waltham, Massachusetts", 1937,
       "Prahlad Singh", "NYSE", 158.05, 0.11161, 2.32, 2.91,
       [0.035, 0.04, 0.045, 0.05, 0.055], 0.1918, 0.1918, 0.089, 0.026,
       "Revvity, once PerkinElmer, sells kits that screen newborn babies for diseases in more "
       "than 100 countries, along with antibodies, imaging machines and software for drug "
       "research. Many governments require every newborn to be screened, which makes that "
       "part of the business very steady.",
       [('Life sciences', 50), ('Diagnostics', 50)],
       ["Tests about four in ten babies born worldwide.",
        "Its Signals software grows quickly and is very profitable.",
        "A large buyback at a low price."],
       ["China cut prices for diagnostic tests.",
        "Drug companies and universities are spending carefully.",
        "Birth rates are falling."],
       "A good business in a weak market.",
       "China diagnostics, pharma spending, software growth.",
       (4, 3, 4, 4)),

    C("WST", "West Pharmaceutical Services, Inc.", "health", "Exton, Pennsylvania", 1923,
       "Eric Green", "NYSE", 376.83, 0.06966, -0.15, 3.4,
       [0.08, 0.0788, 0.0775, 0.0762, 0.075], 0.1334, 0.18, 0.093, 0.028,
       "West makes the rubber stoppers, plungers and seals used in most injectable medicines, "
       "including the new weight-loss drugs. Once a drug is approved with its parts, changing "
       "supplier means asking the regulator again.",
       [('Proprietary products', 81), ('Contract manufacturing', 19)],
       ["Injectable drugs are the fastest-growing kind of medicine.",
        "Stricter rules on contamination push customers to its premium parts.",
        "Very little debt."],
       ["Weight-loss pills could replace some injections.",
        "Customers can run down stock suddenly, as in 2023.",
        "A high valuation."],
       "Back to growth and valued accordingly.",
       "High-value components, weight-loss drugs, contract manufacturing.",
       (5, 4, 5, 4)),

    C("STE", "STERIS plc", "health", "Mentor, Ohio", 1985,
       "Daniel Carestio", "NYSE", 248.74, 0.09709, 1.56, 6.04,
       [0.06, 0.0587, 0.0575, 0.0563, 0.055], 0.1532, 0.1532, 0.083, 0.025,
       "STERIS keeps hospitals and medical devices sterile. It sells and services the "
       "machines that clean surgical instruments, and treats billions of devices each year in "
       "its own sterilisation plants. Hospitals cannot operate without what it does, and "
       "rules on cleanliness only get stricter.",
       [('Healthcare', 71), ('Sterilisation services (AST)', 19), ('Life sciences', 10)],
       ["More operations mean more to sterilise.",
        "Most revenue is recurring.",
        "It has raised its dividend every year for over 20 years."],
       ["The gas it uses, ethylene oxide, is under regulatory and legal attack.",
        "Hospitals sometimes delay buying equipment.",
        "Tariffs add cost."],
       "A steady, defensive growth company.",
       "Surgical volumes, sterilisation demand, gas regulation.",
       (5, 3, 4, 5)),

    C("ZBH", "Zimmer Biomet Holdings, Inc.", "health", "Warsaw, Indiana", 1927,
       "Ivan Tornos", "NYSE", 103.7, 0.19007, 7.23, 8.57,
       [0.035, 0.035, 0.035, 0.035, 0.035], 0.1505, 0.1505, 0.087, 0.021,
       "Zimmer Biomet is the world's largest maker of artificial knees and the second-largest "
       "maker of hips. It is adding robots that help surgeons and, through a 2025 purchase, "
       "foot and ankle products. Surgeons train for years on one maker's instruments and "
       "seldom change, which keeps customers loyal.",
       [('Knees', 39), ('Hips', 25), ('Sports, extremities and trauma', 27), ('Technology and bone cement', 9)],
       ["Ageing populations need more joints.",
        "Its implants are sold in over 100 countries.",
        "About 12 times earnings is low for the sector."],
       ["Stryker's robot has been taking its customers.",
        "A new sales structure in the US has caused disruption.",
        "Hospitals push prices down each year."],
       "Cheap because growth has been unreliable.",
       "US knee growth, sales-force changes, robot launches.",
       (4, 2, 3, 3)),

    C("BAX", "Baxter International Inc.", "health", "Deerfield, Illinois", 1931,
       "Andrew Hider", "NYSE", 25.75, 0.51728, 6.83, 11.61,
       [0.02, 0.0225, 0.025, 0.0275, 0.03], 0.065, 0.11, 0.093, 0.018,
       "Baxter makes the hospital basics: bags of intravenous fluid, infusion pumps, "
       "anaesthetics and hospital beds. It sold its kidney business in 2025. Andrew Hider "
       "took over in September 2025 to repair it.",
       [('Medical products and therapies', 47), ('Healthcare systems', 28), ('Pharmaceuticals', 25)],
       ["Hospitals cannot work without its products.",
        "A new leader with a record of fixing industrial companies.",
        "Debt has fallen sharply."],
       ["Its newest infusion pump was stopped because of safety problems.",
        "Hospitals learned to use less fluid after a 2024 shortage.",
        "The dividend has been cut to almost nothing."],
       "A turnaround at an early stage.",
       "Infusion pump approval, margins, debt.",
       (3, 2, 2, 3)),

    C("SOLV", "Solventum Corporation", "health", "Eagan, Minnesota", 2023,
       "Bryan Hanson", "NYSE", 88.56, 0.16972, 4.9, 8.31,
       [0.03, 0.0312, 0.0325, 0.0338, 0.035], 0.075, 0.15, 0.092, 0.02,
       "Solventum was the healthcare arm of 3M until April 2024. It makes wound dressings, "
       "dental materials, surgical tapes and software that hospitals use to code bills. "
       "Hospitals use its dressings and dentists its fillings every day, whatever the economy "
       "does.",
       [('MedSurg', 60), ('Dental solutions', 16), ('Health information systems', 17), ('Other', 7)],
       ["Growth is improving under its own management.",
        "Selling its water-filter unit cut debt sharply.",
        "Its billing software is used by most US hospitals."],
       ["Separating from 3M still costs a lot of cash.",
        "Growth has been slow for years.",
        "Tariffs weigh on margins."],
       "Freed from 3M and slowly gaining speed.",
       "Organic growth, separation costs, margins.",
       (3, 3, 4, 3)),

    C("COO", "The Cooper Companies, Inc.", "health", "San Ramon, California", 1958,
       "Successor being sought", "Nasdaq", 58.03, 0.18714, 2.95, 4.25,
       [0.05, 0.05, 0.05, 0.05, 0.05], 0.1595, 0.1595, 0.085, 0.024,
       "Cooper makes one in four contact lenses worn in the world and sells products for "
       "fertility clinics and women's health. It is reviewing whether to separate the two. It "
       "makes many of the unbranded lenses that opticians sell under their own names.",
       [('CooperVision (contact lenses)', 67), ('CooperSurgical', 33)],
       ["Children are becoming short-sighted earlier, and its MiSight lens slows that down.",
        "People rarely change lens brand.",
        "Its big investment phase is over, so cash flow is rising."],
       ["Alcon and Johnson & Johnson compete hard in daily lenses.",
        "Fertility demand has softened.",
        "Growth disappointed in 2025."],
       "Solid business, looking for a way to be valued properly.",
       "Strategic review, daily lens growth, cash flow.",
       (4, 3, 4, 4)),

    C("ALGN", "Align Technology, Inc.", "health", "Tempe, Arizona", 1997,
       "Joseph Hogan (Jennifer Davis from January 2027)", "Nasdaq", 144.48, 0.07046, -0.98, 4.14,
       [0.045, 0.0488, 0.0525, 0.0562, 0.06], 0.153, 0.153, 0.105, 0.025,
       "Align makes Invisalign clear teeth aligners, used by more than 20 million people, and "
       "the iTero scanner that dentists use instead of moulds. It is the largest user of 3D "
       "printing in the world. Dentists take a scan, its software plans the treatment, and a "
       "new set of aligners arrives for every week or two.",
       [('Clear aligners', 81), ('Imaging systems and services', 19)],
       ["Most patients with crooked teeth still get metal braces.",
        "The new method of printing aligners directly will cut costs.",
        "No net debt."],
       ["Aligners are expensive and families delay them.",
        "Cheaper rivals are growing.",
        "Growth has slowed sharply since 2021."],
       "A former favourite that has to earn back its growth label.",
       "Case volumes, teen growth, direct printing.",
       (4, 3, 5, 4)),

    C("PODD", "Insulet Corporation", "health", "Acton, Massachusetts", 2000,
       "Ashley McEvoy", "Nasdaq", 137.76, 0.0694, 0.46, 3.19,
       [0.19, 0.17, 0.15, 0.13, 0.11], 0.0815, 0.0815, 0.101, 0.03,
       "Insulet makes the Omnipod, a small tubeless pump that sticks to the skin and delivers "
       "insulin automatically for three days. More than 600,000 people use it. Ashley McEvoy, "
       "from Johnson & Johnson, became chief executive in 2025.",
       [('Omnipod US', 71), ('Omnipod international', 28), ('Drug delivery', 1)],
       ["Most people with type 1 diabetes still inject by hand.",
        "It is now approved for type 2 diabetes, a much larger group.",
        "Customers reorder every month."],
       ["Beta Bionics, Tandem and Medtronic are launching patch pumps.",
        "Weight-loss drugs may reduce the need for insulin.",
        "Investors have lowered their expectations sharply."],
       "Fast growth at a price that has halved.",
       "New patients, type 2 adoption, competing patch pumps.",
       (4, 5, 4, 4)),

    C("HSIC", "Henry Schein, Inc.", "health", "Melville, New York", 1932,
       "Frederick Lowery", "Nasdaq", 85.19, 0.11058, 3.71, 13.73,
       [0.035, 0.035, 0.035, 0.035, 0.035], 0.0407, 0.0407, 0.088, 0.019,
       "Henry Schein delivers supplies to dentists and doctors: gloves, fillings, vaccines "
       "and equipment. It serves over a million customers. Frederick Lowery became chief "
       "executive in 2026, and the private equity firm KKR owns a large stake.",
       [('Distribution and value-added services', 84), ('Speciality products', 10), ('Technology', 6)],
       ["It is the leader in dental supplies in the US and Europe.",
        "KKR is pushing for higher profits.",
        "Its software runs thousands of dental practices."],
       ["Dentists are seeing few extra patients.",
        "Amazon and online sellers offer lower prices.",
        "Margins are thin."],
       "Steady and cheap, with activist help.",
       "Dental demand, new CEO's plan, cost savings.",
       (3, 2, 3, 4)),

    C("LH", "Labcorp Holdings Inc.", "health", "Burlington, North Carolina", 1995,
       "Adam Schechter", "NYSE", 380.37, 0.08121, 6.68, 14.35,
       [0.055, 0.0525, 0.05, 0.0475, 0.045], 0.0808, 0.09, 0.083, 0.022,
       "Labcorp runs one of the two largest laboratory networks in the United States and "
       "performs over 700 million tests a year. It also tests samples for drug companies "
       "running clinical trials. It is paid a small amount per test by insurers and Medicare, "
       "so volume and efficiency matter more than price.",
       [('Diagnostics', 78), ('Biopharma laboratory services', 22)],
       ["Hospitals keep selling their laboratories to it.",
        "New blood tests for Alzheimer's and cancer sell for more.",
        "Scale gives it the lowest costs."],
       ["Government cuts to test prices are delayed but not cancelled.",
        "Fewer people with insurance would mean fewer tests.",
        "Wages are rising."],
       "Reliable growth at a fair price.",
       "Medicare price cuts, hospital deals, speciality tests.",
       (4, 3, 4, 5)),

    C("DGX", "Quest Diagnostics Incorporated", "health", "Secaucus, New Jersey", 1967,
       "James Davis", "NYSE", 271.81, 0.11, 5.6, 11.84,
       [0.05, 0.0488, 0.0475, 0.0462, 0.045], 0.1166, 0.1166, 0.081, 0.022,
       "Quest is the largest medical laboratory company in the United States and serves about "
       "a third of American adults every year. It also lets people order tests themselves and "
       "works with fitness trackers such as Whoop and Oura.",
       [('Diagnostic information services', 97), ('Risk assessment and IT', 3)],
       ["People are paying for their own health tests.",
        "It keeps buying hospital and local laboratories.",
        "Its Alzheimer's blood tests are growing fast."],
       ["Medicare could cut test prices.",
        "Losing insurance coverage reduces volumes.",
        "A new computer system will cost hundreds of millions."],
       "A defensive company with better growth than usual.",
       "Consumer testing, Medicare prices, acquisitions.",
       (4, 3, 4, 5)),

    C("DVA", "DaVita Inc.", "health", "Denver, Colorado", 1994,
       "Javier Rodriguez", "NYSE", 161.34, 0.06291, 10.32, 14.01,
       [0.03, 0.0287, 0.0275, 0.0263, 0.025], 0.1149, 0.1149, 0.089, 0.018,
       "DaVita treats about 280,000 people whose kidneys have failed in more than 3,000 "
       "dialysis centres. Patients need treatment three times a week for life or until a "
       "transplant. Warren Buffett's Berkshire Hathaway owns over 40% of it.",
       [('US dialysis', 86), ('International dialysis', 9), ('Integrated kidney care', 5)],
       ["Demand does not depend on the economy.",
        "It has cut its share count by more than half in ten years.",
        "With Fresenius it controls most of the US market."],
       ["Patient numbers have stopped growing since the pandemic.",
        "A small group of privately insured patients provides most of the profit.",
        "High debt."],
       "A machine for buying back its own shares.",
       "Treatment volumes, insurance mix, buybacks.",
       (3, 1, 1, 4)),

    C("UHS", "Universal Health Services, Inc.", "health", "King of Prussia, Pennsylvania", 1978,
       "Marc Miller", "NYSE", 187.34, 0.05765, 6.01, 18.35,
       [0.055, 0.0513, 0.0475, 0.0437, 0.04], 0.061, 0.061, 0.095, 0.019,
       "UHS runs 29 general hospitals and more than 330 mental health centres in the United "
       "States and Britain. The Miller family has controlled it since it was founded in 1978. "
       "It is paid by insurers, Medicare and Medicaid, so government rules matter a great "
       "deal.",
       [('General hospitals', 58), ('Behavioural health', 42)],
       ["Demand for mental health care is greater than the number of beds.",
        "Extra Medicaid payments have boosted profits.",
        "About eight to nine times earnings."],
       ["New US law will cut those extra payments from 2028.",
        "Lawsuits over care at some centres have been expensive.",
        "Nurses are hard to hire."],
       "Very cheap because of worries about government payments.",
       "Medicaid payment rules, behavioural volumes, legal cases.",
       (3, 3, 3, 3)),

    C("CRL", "Charles River Laboratories International, Inc.", "health", "Wilmington, Massachusetts", 1947,
       "Birgit Girshick", "NYSE", 345.66, 0.04791, 2.65, 3.98,
       [0.02, 0.0275, 0.035, 0.0425, 0.05], 0.1004, 0.125, 0.095, 0.024,
       "Charles River carries out the safety tests that every new medicine must pass before "
       "people can try it, and breeds the research animals used for them. It worked on over "
       "80% of the drugs approved in recent years.",
       [('Discovery and safety assessment', 60), ('Research models and services', 21), ('Manufacturing support', 19)],
       ["Demand from biotech companies is recovering.",
        "It is hard to develop a drug without its help.",
        "It is selling weaker units after pressure from Elliott."],
       ["US regulators want to replace animal tests with computer models.",
        "Biotech funding is unpredictable.",
        "Its supply of primates has been a problem."],
       "The leader of an industry that may have to change.",
       "Bookings, biotech funding, animal testing policy.",
       (4, 3, 3, 3)),

    C("INCY", "Incyte Corporation", "health", "Wilmington, Delaware", 1991,
       "Bill Meury", "Nasdaq", 117.35, 0.20383, -3.81, 6.01,
       [0.13, 0.1025, 0.075, 0.0475, 0.02], 0.17, 0.22, 0.095, 0.01,
       "Incyte sells Jakafi, a leading drug for rare blood cancers, and Opzelura, a cream for "
       "eczema and vitiligo. Jakafi loses its patent protection at the end of 2028, so the "
       "company is working to replace it. Bill Meury joined as chief executive in 2025.",
       [('Jakafi', 60), ('Opzelura', 13), ('Other medicines and royalties', 27)],
       ["A new drug for a family of blood cancers has shown striking results.",
        "Opzelura is growing quickly.",
        "Almost $4 billion of cash and no debt."],
       ["More than half of sales face generic copies from 2029.",
        "Drug trials can fail.",
        "Government price talks may include its drugs."],
       "A race between a patent expiry and a promising pipeline.",
       "Blood cancer trial results, Opzelura growth, deals.",
       (4, 3, 5, 4)),

    C("VTRS", "Viatris Inc.", "health", "Canonsburg, Pennsylvania", 1961,
       "Scott Smith", "Nasdaq", 19.74, 1.1464, 11.57, 14.73,
       [0.01, 0.0112, 0.0125, 0.0138, 0.015], 0.1432, 0.1432, 0.095, 0.01,
       "Viatris was formed in 2020 from Mylan and Pfizer's old brands. It sells about 1,400 "
       "medicines, including Lipitor, Viagra, EpiPen and many generics, in more than 165 "
       "countries. A medicine whose patent has expired can still sell well for decades in "
       "countries where the brand is trusted.",
       [('Developed markets', 61), ('Emerging markets', 15), ('China, Asia and Japan', 24)],
       ["It earns about $2 billion of cash a year from old brands.",
        "China is growing.",
        "New medicines, including eye drops and a heart drug, are close to approval."],
       ["Prices of generic drugs fall every year.",
        "US regulators blocked imports from its Indian factory in 2025.",
        "Several launches have been delayed."],
       "Cheap, high yield, and waiting for growth.",
       "New drug approvals, Indore factory, debt.",
       (2, 2, 3, 3)),


    # ============================== CONSUMER ==============================

    C("KMB", "Kimberly-Clark Corporation", "consumer", "Dallas, Texas", 1872,
       "Michael Hsu", "Nasdaq", 102.83, 0.6137, 17.5, 31.6,
       [0.0, 0.0063, 0.0125, 0.0188, 0.025], 0.115, 0.155, 0.078, 0.02,
       "Kimberly-Clark makes Huggies nappies, Kleenex tissues, Kotex and Scott. On 2 November "
       "2026 it completed the $49 billion purchase of Kenvue, the owner of Tylenol, "
       "Listerine, Neutrogena and Band-Aid, which doubled its size.",
       [('North America', 57), ('Asia Pacific focus markets', 14), ('EMEA', 16), ('Enterprise markets', 13)],
       ["Ten brands that each sell more than a billion dollars a year.",
        "It expects about $2 billion of savings.",
        "People buy these products in any economy."],
       ["Lawsuits over Tylenol and baby powder came with Kenvue.",
        "Kenvue's sales were falling before the deal.",
        "Profit per share will dip in 2027."],
       "A dividend favourite that has taken a big risk.",
       "Kenvue integration, Tylenol litigation, savings, debt.",
       (4, 2, 3, 3)),

    C("SYY", "Sysco Corporation", "consumer", "Houston, Texas", 1969,
       "Kevin Hourican", "NYSE", 78.66, 0.49225, 11.85, 84.55,
       [0.035, 0.035, 0.035, 0.035, 0.035], 0.0229, 0.026, 0.081, 0.02,
       "Sysco delivers food and kitchen supplies to about 730,000 restaurants, hospitals and "
       "schools, more than any other company. It has agreed to buy Restaurant Depot, a chain "
       "of cash-and-carry warehouses, for $29 billion.",
       [('US foodservice', 70), ('International', 18), ('SYGMA (restaurant chains)', 10), ('Other', 2)],
       ["Its buying power is unmatched in a fragmented market.",
        "Restaurant Depot adds small restaurants that Sysco cannot serve profitably.",
        "Over 50 years of dividend increases."],
       ["The deal roughly doubles its debt and has worried shareholders.",
        "Americans are eating out less.",
        "US Foods and Performance Food are growing faster."],
       "The leader, waiting for approval of its largest deal.",
       "Restaurant Depot approval, case volumes, debt.",
       (4, 2, 3, 3)),

    C("DHI", "D.R. Horton, Inc.", "consumer", "Arlington, Texas", 1978,
       "Paul Romanowski", "NYSE", 130.6, 0.2673, 4.12, 33.04,
       [0.02, 0.0262, 0.0325, 0.0387, 0.045], 0.1014, 0.1014, 0.098, 0.022,
       "D.R. Horton has been America's largest home builder since 2002 and completes about "
       "85,000 homes a year. Most of its buyers are purchasing their first home, at an "
       "average price near $365,000. It also arranges mortgages for its buyers and builds "
       "some homes to rent.",
       [('Homebuilding', 92), ('Financial services', 3), ('Rental and Forestar land', 5)],
       ["The country has too few homes.",
        "It buys options on land rather than owning it, which frees cash.",
        "It returns almost all its profit through buybacks."],
       ["High mortgage rates mean it must offer costly discounts.",
        "Unsold new homes have built up in Texas and Florida.",
        "First-time buyers are the most fragile."],
       "The best-placed builder in a slow market.",
       "Orders, incentives, mortgage rates, spring selling season.",
       (4, 3, 4, 4)),

    C("SN", "SharkNinja, Inc.", "consumer", "Needham, Massachusetts", 1993,
       "Mark Barrocas", "NYSE", 253.02, 0.1409, 0.13, 6.91,
       [0.13, 0.1175, 0.105, 0.0925, 0.08], 0.1164, 0.1164, 0.098, 0.026,
       "SharkNinja makes vacuum cleaners, air fryers, blenders, ice-cream makers and beauty "
       "tools. It launches about 25 new products a year, many of which become hits on TikTok. "
       "It was spun off from China's JS Global in 2023.",
       [('Cleaning', 33), ('Cooking and beverage', 27), ('Food preparation', 27), ('Beauty and home environment', 13)],
       ["It enters new categories and quickly takes share.",
        "Sales outside the US are growing even faster.",
        "Almost all US products are now made outside China."],
       ["Fashions in kitchen gadgets fade.",
        "Tariffs affect everything it imports.",
        "The founder's family controls the shares."],
       "One of the fastest-growing consumer brands.",
       "New product launches, international growth, tariffs.",
       (4, 5, 4, 4)),

    C("DLTR", "Dollar Tree, Inc.", "consumer", "Chesapeake, Virginia", 1986,
       "Michael Creedon", "Nasdaq", 151.14, 0.18592, 1.8, 20.07,
       [0.055, 0.0525, 0.05, 0.0475, 0.045], 0.0987, 0.0987, 0.092, 0.021,
       "Dollar Tree has about 9,200 shops in the United States and Canada where most things "
       "cost $1.25 to $5. In 2025 it sold its struggling sister chain Family Dollar. Parties, "
       "crafts and holiday goods bring in the profit, while food and household basics bring "
       "people through the door.",
       [('Consumables', 49), ('Discretionary and seasonal', 51)],
       ["Higher earners have started shopping there.",
        "Selling items at several prices lifts what each customer spends.",
        "Large buybacks."],
       ["Most goods are imported and exposed to tariffs.",
        "Its poorest customers are under pressure.",
        "Theft and wages raise costs."],
       "Simpler and better run since the sale.",
       "Multi-price rollout, traffic, tariffs.",
       (4, 3, 4, 4)),

    C("KHC", "The Kraft Heinz Company", "consumer", "Pittsburgh, Pennsylvania", 1869,
       "Steve Cahillane", "NYSE", 23.49, 1.18391, 16.1, 24.78,
       [-0.01, -0.005, 0.0, 0.005, 0.01], 0.1425, 0.1425, 0.08, 0.01,
       "Kraft Heinz makes Heinz ketchup, Philadelphia cream cheese, Kraft macaroni and Oscar "
       "Mayer meats. Steve Cahillane took over in January 2026 and stopped a planned split so "
       "that the company could first repair its brands.",
       [('North America', 74), ('International developed', 15), ('Emerging markets', 11)],
       ["It earns over $3 billion of cash a year.",
        "Heinz and Philadelphia are still loved.",
        "A dividend yield above 6%."],
       ["American shoppers are buying cheaper brands.",
        "Weight-loss drugs reduce snacking.",
        "Its brands went years without enough investment."],
       "Very cheap; sales have to stop falling.",
       "Volume trends, brand investment, a possible split.",
       (3, 1, 3, 3)),

    C("DRI", "Darden Restaurants, Inc.", "consumer", "Orlando, Florida", 1968,
       "Ricardo Cardenas", "NYSE", 245.37, 0.11314, 4.28, 13.37,
       [0.055, 0.0525, 0.05, 0.0475, 0.045], 0.0785, 0.0785, 0.083, 0.022,
       "Darden owns Olive Garden, LongHorn Steakhouse, Yard House, Ruth's Chris and other "
       "chains, more than 2,100 restaurants in all. Nearly all are company-owned. Buying for "
       "so many restaurants at once, it can keep prices lower than independent places can.",
       [('Olive Garden', 42), ('LongHorn Steakhouse', 25), ('Fine dining', 11), ('Other brands', 22)],
       ["LongHorn keeps gaining customers.",
        "Prices have risen less than inflation, so it looks good value.",
        "Its size gives it the lowest food costs."],
       ["Beef is at record prices.",
        "A weaker job market would hurt eating out.",
        "Fine dining is slow."],
       "The best operator in casual dining.",
       "Same-restaurant sales, beef prices, delivery growth.",
       (4, 3, 3, 4)),

    C("ULTA", "Ulta Beauty, Inc.", "consumer", "Bolingbrook, Illinois", 1990,
       "Kecia Steelman", "Nasdaq", 635.37, 0.04199, 0.25, 12.96,
       [0.07, 0.065, 0.06, 0.055, 0.05], 0.0887, 0.0887, 0.097, 0.023,
       "Ulta runs about 1,500 beauty shops across the United States that sell both cheap and "
       "luxury make-up, and bought Britain's Space NK in 2025. Over 46 million people belong "
       "to its loyalty scheme. Every shop also has a hair salon, which brings regular visits "
       "that a website cannot.",
       [('Cosmetics', 38), ('Skincare and wellness', 24), ('Haircare', 19), ('Fragrance', 11), ('Services and other', 8)],
       ["Loyalty members make 95% of purchases.",
        "Nobody else sells drugstore and luxury brands together.",
        "No long-term debt to speak of."],
       ["Amazon and Sephora are growing in beauty.",
        "Its concession inside Target ended in 2026.",
        "Beauty trends change quickly."],
       "Back on form under Kecia Steelman.",
       "Comparable sales, new brands, competition.",
       (4, 3, 5, 4)),

    C("CHD", "Church & Dwight Co., Inc.", "consumer", "Ewing, New Jersey", 1846,
       "Richard Dierker", "NYSE", 110.41, 0.23603, 2.18, 6.23,
       [0.035, 0.035, 0.035, 0.035, 0.035], 0.1798, 0.1798, 0.076, 0.024,
       "Church & Dwight has sold Arm & Hammer baking soda since 1846 and built a family of "
       "brands around it: OxiClean, Trojan, Batiste dry shampoo, Therabreath mouthwash and "
       "Touchland hand sanitiser. Seven brands bring in most of its sales and profit.",
       [('Household products', 41), ('Personal care', 37), ('International', 17), ('Speciality products', 5)],
       ["It buys promising small brands and makes them big.",
        "Its cheaper detergent gains when money is tight.",
        "Little debt."],
       ["Growth in its categories is slow.",
        "It has closed or sold several weaker brands.",
        "Shares are expensive for the growth on offer."],
       "A steady defensive holding.",
       "Organic growth, Touchland, new acquisitions.",
       (5, 2, 5, 5)),

    C("TPR", "Tapestry, Inc.", "consumer", "New York, New York", 1941,
       "Joanne Crevoiserat", "NYSE", 121.13, 0.19648, 2.08, 8.19,
       [0.09, 0.08, 0.07, 0.06, 0.05], 0.2295, 0.2295, 0.097, 0.022,
       "Tapestry owns Coach and Kate Spade. Coach's Tabby bag has become a favourite of "
       "buyers in their twenties, which has made it one of the fastest-growing luxury names. "
       "Tapestry sold Stuart Weitzman in 2025.",
       [('Coach', 87), ('Kate Spade', 13)],
       ["Coach is winning millions of young customers at full price.",
        "Gross margins are above 75%.",
        "It is growing in China and Europe at once."],
       ["Fashion success can end suddenly.",
        "Kate Spade is still shrinking.",
        "Tariffs raise the cost of its bags."],
       "A star performer whose challenge is to stay in fashion.",
       "Coach growth, Kate Spade reset, tariffs.",
       (4, 4, 3, 4)),

    C("RL", "Ralph Lauren Corporation", "consumer", "New York, New York", 1967,
       "Patrice Louvet", "NYSE", 391.35, 0.0591, -0.26, 8.54,
       [0.075, 0.0688, 0.0625, 0.0563, 0.05], 0.1522, 0.1522, 0.097, 0.022,
       "Ralph Lauren has sold an American dream of polo shirts and country houses since 1967. "
       "The founder, now in his eighties, is still creative chief, while Patrice Louvet runs "
       "the business. It now sells more through its own shops and website than through "
       "department stores, which gives it control over prices.",
       [('North America', 42), ('Europe', 33), ('Asia', 25)],
       ["It has raised prices for years without losing customers.",
        "China is growing above 20% a year.",
        "More cash than debt, leaving out shop leases."],
       ["Department stores that sell its clothes are struggling.",
        "What happens after Ralph Lauren himself is unknown.",
        "Tariffs on imports."],
       "A brand in the best shape of its life.",
       "China growth, average prices, tariffs.",
       (4, 3, 5, 4)),

    C("STZ", "Constellation Brands, Inc.", "consumer", "Rochester, New York", 1945,
       "Nicholas Fink", "NYSE", 136.55, 0.16917, 10.22, 9.21,
       [0.0, 0.0075, 0.015, 0.0225, 0.03], 0.1998, 0.1998, 0.083, 0.018,
       "Constellation sells Modelo, Corona and Pacifico beer in the United States. Modelo "
       "Especial is the country's best-selling beer. It also owns a small group of premium "
       "wines. Nicholas Fink became chief executive in 2026.",
       [('Beer', 92), ('Wine and spirits', 8)],
       ["It keeps gaining share of the beer market.",
        "Building of its Mexican breweries is nearly done, so cash flow is rising.",
        "Hispanic Americans are a growing group."],
       ["Hispanic customers are going out less amid immigration raids.",
        "Younger people drink less alcohol.",
        "Tariffs on aluminium cans."],
       "Out of favour because of doubts about alcohol.",
       "Beer volumes, Hispanic spending, new CEO's plan.",
       (4, 2, 3, 3)),

    C("LVS", "Las Vegas Sands Corp.", "consumer", "Las Vegas, Nevada", 1988,
       "Patrick Dumont", "NYSE", 35.28, 0.62698, 12.6, 13.6,
       [0.045, 0.0437, 0.0425, 0.0413, 0.04], 0.1772, 0.1772, 0.098, 0.021,
       "Despite its name, Las Vegas Sands no longer has a casino in Las Vegas. It owns Marina "
       "Bay Sands in Singapore, one of the most profitable buildings in the world, and five "
       "resorts in Macau. Most of its profit comes from ordinary holidaymakers and hotel "
       "guests rather than from a few large gamblers.",
       [('Macau', 56), ('Singapore (Marina Bay Sands)', 44)],
       ["Marina Bay Sands is breaking profit records.",
        "Only two companies may run casinos in Singapore.",
        "It is buying back its shares."],
       ["Macau has six rival operators and rising discounts.",
        "Everything depends on Chinese travellers and permission from governments.",
        "An $8 billion expansion in Singapore will absorb cash."],
       "Singapore is superb and Macau is improving.",
       "Marina Bay profits, Macau market share, expansion costs.",
       (4, 3, 3, 4)),

    C("TSN", "Tyson Foods, Inc.", "consumer", "Springdale, Arkansas", 1935,
       "Jeffrey Schomburger", "NYSE", 62.48, 0.34523, 7.18, 56.42,
       [0.015, 0.0175, 0.02, 0.0225, 0.025], 0.0208, 0.028, 0.082, 0.017,
       "Tyson produces about one fifth of the beef, pork and chicken eaten in the United "
       "States, plus Jimmy Dean sausages and Hillshire Farm ham. The Tyson family controls "
       "the votes. It buys animals from thousands of independent farmers, so its profit "
       "depends on the gap between farm and supermarket prices.",
       [('Beef', 39), ('Pork', 11), ('Chicken', 31), ('Prepared foods', 19)],
       ["Chicken is very profitable while feed is cheap.",
        "Americans are eating more protein.",
        "Closing beef plants will cut losses."],
       ["The US cattle herd is the smallest in over 70 years, so beef loses money.",
        "It has settled price-fixing lawsuits.",
        "Profits swing with animal and feed prices."],
       "Chicken is carrying beef until cattle numbers recover.",
       "Cattle supply, chicken margins, beef losses.",
       (3, 2, 3, 3)),

    C("WSM", "Williams-Sonoma, Inc.", "consumer", "San Francisco, California", 1956,
       "Laura Alber", "NYSE", 182.16, 0.11704, -0.64, 8.11,
       [0.03, 0.0325, 0.035, 0.0375, 0.04], 0.1615, 0.1615, 0.099, 0.022,
       "Williams-Sonoma sells furniture and kitchenware through Pottery Barn, West Elm and "
       "its own name. Two thirds of sales are online, and it designs most of what it sells. "
       "Designing its own products means customers cannot simply compare prices elsewhere.",
       [('Pottery Barn', 38), ('West Elm', 24), ('Williams Sonoma', 16), ('Pottery Barn Kids and Teen', 14), ('Business and other', 8)],
       ["Its profit margins are among the best in retail.",
        "Selling to hotels and offices is a growing business.",
        "No debt and large buybacks."],
       ["Furniture depends on people moving house.",
        "Tariffs on furniture are high.",
        "A weaker economy hits big purchases."],
       "Excellent operator in a slow category.",
       "Comparable sales, furniture tariffs, housing turnover.",
       (4, 2, 5, 5)),

    C("PHM", "PulteGroup, Inc.", "consumer", "Atlanta, Georgia", 1950,
       "Ryan Marshall", "NYSE", 113.96, 0.1841, 1.04, 15.98,
       [0.005, 0.0138, 0.0225, 0.0312, 0.04], 0.0814, 0.105, 0.098, 0.022,
       "PulteGroup is the third-largest US home builder. It builds for first-time buyers "
       "under Centex, for families moving up under Pulte, and for people over 55 under Del "
       "Webb. Selling to several kinds of buyer makes it less exposed when first-time buyers "
       "disappear.",
       [('Homebuilding', 97), ('Financial services', 3)],
       ["Older and richer buyers depend less on mortgage rates.",
        "Higher margins than most builders.",
        "Very little debt."],
       ["Buyers want discounts.",
        "Florida and Texas have too many homes for sale.",
        "Land bought at high prices weighs on profit."],
       "A balanced, well-run builder.",
       "Orders, gross margin, Florida demand.",
       (4, 3, 5, 4)),

    C("BBY", "Best Buy Co., Inc.", "consumer", "Richfield, Minnesota", 1966,
       "Jason Bonfig", "NYSE", 95.92, 0.20872, -0.86, 42.2,
       [0.015, 0.0175, 0.02, 0.0225, 0.025], 0.0419, 0.0419, 0.096, 0.015,
       "Best Buy is the last big electronics chain in the United States, with about 950 "
       "shops. It earns extra from its Geek Squad repair service, memberships, advertising "
       "and a new online marketplace. Jason Bonfig became chief executive in 2026.",
       [('US computing and phones', 45), ('Consumer electronics', 28), ('Appliances', 11), ('Entertainment and services', 8), ('Canada', 8)],
       ["New computers and game consoles bring people in.",
        "Advertising and the marketplace are much more profitable than selling televisions.",
        "Dividend yield near 4%."],
       ["Sales have barely grown for years.",
        "Memory shortages are raising the price of electronics.",
        "Amazon and Walmart are always cheaper to run."],
       "Low growth, low price.",
       "Comparable sales, product prices, marketplace growth.",
       (3, 1, 4, 4)),

    C("GIS", "General Mills, Inc.", "consumer", "Minneapolis, Minnesota", 1866,
       "Jeffrey Harmening (Dana McNabb from January 2027)", "NYSE", 29.93, 0.53491, 13.19, 18.3,
       [-0.025, -0.0163, -0.0075, 0.0013, 0.01], 0.0847, 0.0847, 0.077, 0.01,
       "General Mills makes Cheerios, Häagen-Dazs (outside the US), Old El Paso, Pillsbury "
       "and Blue Buffalo pet food. It has sold its yogurt business and is cutting prices to "
       "win shoppers back. It pays out most of its profit, which is why many people own it "
       "for the dividend.",
       [('North America retail', 60), ('Pet', 14), ('Foodservice', 12), ('International', 14)],
       ["Lower prices are starting to bring volume back.",
        "Blue Buffalo is moving into fresh pet food.",
        "A dividend yield close to 7%, paid without a cut for more than 120 years."],
       ["Cereal is in long decline.",
        "Weight-loss drugs reduce eating.",
        "The dividend now takes most of its cash."],
       "The market expects decline; stability would be enough.",
       "Volumes after price cuts, pet food, dividend cover.",
       (3, 1, 2, 3)),

    C("GPC", "Genuine Parts Company", "consumer", "Atlanta, Georgia", 1928,
       "William Stengel", "NYSE", 115.2, 0.13785, 4.22, 25.33,
       [0.03, 0.0312, 0.0325, 0.0338, 0.035], 0.0301, 0.045, 0.09, 0.018,
       "Genuine Parts owns NAPA, which supplies car parts to garages in North America, Europe "
       "and Australia, and Motion, which sells bearings and motors to factories. It plans to "
       "split the two into separate companies in early 2027.",
       [('Automotive', 62), ('Industrial (Motion)', 38)],
       ["The split should let each part be valued properly.",
        "Cars on the road are older than ever.",
        "70 years of dividend increases."],
       ["AutoZone and O'Reilly are more profitable.",
        "Europe is weak.",
        "Costs of old asbestos claims and the split."],
       "The split is the reason to own it.",
       "Separation timing, NAPA sales, Motion margins.",
       (4, 2, 3, 3)),

    C("HAS", "Hasbro, Inc.", "consumer", "Pawtucket, Rhode Island", 1923,
       "Chris Cocks", "Nasdaq", 112.37, 0.13989, 2.42, 5.18,
       [0.06, 0.0562, 0.0525, 0.0488, 0.045], 0.2375, 0.2375, 0.09, 0.021,
       "Hasbro makes Monopoly, Transformers and Play-Doh, but most of its profit comes from "
       "Magic: The Gathering, a card game played by over 50 million people, and Dungeons & "
       "Dragons. Players keep buying new Magic cards every few months, which makes it far "
       "steadier than toys that depend on Christmas.",
       [('Wizards of the Coast and digital', 55), ('Consumer products (toys)', 45)],
       ["Magic sets based on Final Fantasy, Spider-Man and others have broken records.",
        "Its licence for the Monopoly Go! app brings in easy income.",
        "Costs have been cut by hundreds of millions."],
       ["Too many Magic releases could tire fans.",
        "Toys are mostly imported and subject to tariffs.",
        "Making video games is risky."],
       "A games company that also sells toys.",
       "Magic release calendar, tariffs, new video games.",
       (4, 3, 3, 4)),

    C("LEN", "Lennar Corporation", "consumer", "Miami, Florida", 1954,
       "Stuart Miller", "NYSE", 64.02, 0.23789, 4.92, 31.97,
       [-0.02, -0.0037, 0.0125, 0.0288, 0.045], 0.0254, 0.06, 0.1, 0.021,
       "Lennar is the second-largest US home builder. It has chosen to keep building at full "
       "speed and lower its prices rather than slow down, which keeps its share high but has "
       "pushed profits to their lowest in a decade.",
       [('Homebuilding', 94), ('Financial services and other', 6)],
       ["When rates fall it will have the scale to benefit most.",
        "It has moved almost all its land off its books.",
        "Shares trade below book value."],
       ["It gives discounts worth about 14% of the price.",
        "Margins have halved since 2022.",
        "There may be more price cuts to come."],
       "A bet on a housing recovery at a low price.",
       "Incentives, gross margin, mortgage rates.",
       (3, 3, 4, 3)),

    C("SJM", "The J. M. Smucker Company", "consumer", "Orrville, Ohio", 1897,
       "Mark Smucker", "NYSE", 125.51, 0.10692, 6.9, 9.16,
       [0.02, 0.02, 0.02, 0.02, 0.02], 0.1736, 0.1736, 0.08, 0.015,
       "Smucker sells Folgers and Café Bustelo coffee, Jif peanut butter, Uncrustables "
       "sandwiches, Milk-Bone dog treats and Hostess cakes, which it bought for $5.6 billion "
       "in 2023. The Smucker family has run it for five generations.",
       [('Coffee', 36), ('Pet foods', 18), ('Frozen, handheld and spreads', 22), ('Sweet baked snacks', 12), ('International and away from home', 12)],
       ["Uncrustables is approaching $1 billion of sales.",
        "Coffee prices are coming down, which lifts margins.",
        "Strong cash flow is paying off debt."],
       ["It overpaid for Hostess and has written off billions.",
        "Coffee drinkers resist high prices.",
        "Debt remains high."],
       "Recovering from a costly purchase.",
       "Coffee costs, Hostess sales, Uncrustables growth.",
       (3, 2, 2, 4)),

    C("CLX", "The Clorox Company", "consumer", "Oakland, California", 1913,
       "Linda Rendle (Fabian Garcia from January 2027)", "NYSE", 109.17, 0.12119, 5.46, 6.72,
       [0.02, 0.0213, 0.0225, 0.0238, 0.025], 0.0603, 0.115, 0.079, 0.019,
       "Clorox makes bleach and wipes, and also Glad bags, Hidden Valley dressing, Brita "
       "filters and Burt's Bees. In 2026 it bought Gojo, the inventor of Purell hand "
       "sanitiser, for $2.25 billion. Most of its brands are first or second in their aisle.",
       [('Health and wellness', 43), ('Household', 26), ('Lifestyle', 18), ('International', 13)],
       ["Its new computer system is finally in place.",
        "Purell gives it a strong position in hospitals and schools.",
        "Nearly 50 years of dividend increases."],
       ["Shoppers are switching to cheaper brands.",
        "Orders were disrupted by the system change.",
        "Growth in its categories is close to zero."],
       "A recovery that has been slow to arrive.",
       "Market share, Purell integration, margins.",
       (4, 2, 2, 4)),

    C("NVR", "NVR, Inc.", "consumer", "Reston, Virginia", 1980,
       "Eugene Bredow", "NYSE", 4857.2, 0.00265, 0.02, 9.41,
       [-0.02, -0.0037, 0.0125, 0.0288, 0.045], 0.087, 0.12, 0.093, 0.022,
       "NVR builds Ryan Homes in the eastern United States. It never buys land in advance; it "
       "pays a small deposit for the right to buy plots as customers order. That makes it "
       "safer and more profitable than its rivals. One share costs over $4,800 because it has "
       "never split its stock.",
       [('Homebuilding', 98), ('Mortgage banking', 2)],
       ["Its method made money even in the 2008 crash.",
        "It has bought back over 80% of its shares since the 1990s.",
        "Almost as much cash as debt."],
       ["Orders are weak around Washington because of government job cuts.",
        "Plots are more expensive.",
        "It grows slowly."],
       "The gold standard of home building.",
       "Orders, cancellations, buybacks.",
       (5, 2, 5, 5)),

    C("MKC", "McCormick & Company, Incorporated", "consumer", "Hunt Valley, Maryland", 1889,
       "Brendan Foley", "NYSE", 47.18, 0.26897, 4.69, 7.69,
       [0.055, 0.05, 0.045, 0.04, 0.035], 0.1204, 0.1204, 0.08, 0.023,
       "McCormick is the world's largest spice company and also owns French's mustard, "
       "Frank's RedHot and Cholula. In March 2026 it agreed to merge with Unilever's food "
       "business, which includes Hellmann's and Knorr. Unilever and its shareholders would "
       "own 65% of the result.",
       [('Consumer', 58), ('Flavour solutions (for food makers)', 42)],
       ["Home cooking and hot sauce are both growing.",
        "The merger would create a $20 billion food group.",
        "Even private-label spices often come from it."],
       ["The merger is complex, and British regulators have questions.",
        "Tariffs hit pepper and vanilla, which cannot be grown in the US.",
        "Current shareholders keep only 35%."],
       "A quality company in the middle of a transformation the market dislikes.",
       "Unilever deal approvals, volumes, tariffs.",
       (4, 3, 3, 3)),

    C("BF.B", "Brown-Forman Corporation", "consumer", "Louisville, Kentucky", 1870,
       "Lawson Whiting", "NYSE", 27.36, 0.4587, 2.14, 3.92,
       [-0.005, 0.0037, 0.0125, 0.0212, 0.03], 0.236, 0.236, 0.082, 0.022,
       "Brown-Forman has made Jack Daniel's whiskey for over 60 years and also sells Woodford "
       "Reserve, Old Forester and two tequilas. The Brown family has controlled it since "
       "1870. Whiskey must age for years in barrels, so it has to guess today what people "
       "will drink at the end of the decade.",
       [('Whiskey', 70), ('Ready-to-drink', 14), ('Tequila', 7), ('Other', 9)],
       ["Jack Daniel's is known in 170 countries.",
        "It has cut spending and is producing more cash.",
        "Its brands have outlasted many downturns."],
       ["People, especially the young, are drinking less.",
        "Canadian provinces took US spirits off their shelves.",
        "There is too much whiskey ageing in warehouses."],
       "A fine brand in an industry with a hangover.",
       "US spirits demand, Canada, tariffs in Europe.",
       (4, 1, 4, 4)),

    C("DPZ", "Domino's Pizza, Inc.", "consumer", "Ann Arbor, Michigan", 1960,
       "Joseph Jordan", "Nasdaq", 368.28, 0.03288, 4.89, 5.07,
       [0.045, 0.045, 0.045, 0.045, 0.045], 0.1254, 0.1254, 0.083, 0.024,
       "Domino's has more than 21,700 pizza shops in over 90 countries. Franchisees own "
       "almost all of them and pay it a royalty, and it earns money selling them dough and "
       "cheese. Franchisees do well when the brand does, and most of them started out "
       "delivering pizza.",
       [('Supply chain', 60), ('US franchise royalties and advertising', 25), ('International royalties', 7), ('US company stores', 8)],
       ["It is taking customers from Pizza Hut and small shops.",
        "Its own supply chain keeps costs down.",
        "Now on DoorDash and Uber Eats."],
       ["Its Australian and Japanese operator is closing shops.",
        "Low-income customers are ordering less.",
        "High debt by design."],
       "A dependable share winner.",
       "US same-store sales, new shops, international closures.",
       (5, 3, 2, 5)),

    C("DECK", "Deckers Outdoor Corporation", "consumer", "Goleta, California", 1973,
       "Stefano Caroti", "NYSE", 75.7, 0.13342, -0.67, 5.58,
       [0.075, 0.07, 0.065, 0.06, 0.055], 0.1882, 0.1882, 0.101, 0.024,
       "Deckers owns two shoe brands: Hoka, thick-soled running shoes, and Ugg, sheepskin "
       "boots. Hoka went from $350 million of sales to well over $2 billion in five years. It "
       "limits supply so that its shoes rarely need a discount.",
       [('Hoka', 47), ('Ugg', 52), ('Other', 1)],
       ["Both brands sell mostly at full price.",
        "International sales are growing above 20%.",
        "Over $1 billion of cash and no debt."],
       ["Hoka's US growth has slowed sharply.",
        "On, Nike and others are fighting back.",
        "Ugg may be near a peak."],
       "From expensive to cheap in two years; the question is Hoka.",
       "Hoka US sales, new models, tariffs.",
       (4, 3, 5, 5)),

    C("HRL", "Hormel Foods Corporation", "consumer", "Austin, Minnesota", 1891,
       "John Ghingo", "NYSE", 18.31, 0.55052, 1.96, 12.06,
       [0.02, 0.0213, 0.0225, 0.0238, 0.025], 0.0673, 0.0673, 0.078, 0.019,
       "Hormel makes Spam, Skippy peanut butter, Applegate meats, Jennie-O turkey and "
       "Planters nuts. A charitable foundation owns nearly half of it. John Ghingo became "
       "chief executive in October 2026. It has moved over the years from raw meat towards "
       "branded and prepared food, which is steadier and more profitable.",
       [('Retail', 61), ('Foodservice', 33), ('International', 6)],
       ["Restaurants and canteens buy its prepared meats and grow steadily.",
        "Sixty years of dividend increases.",
        "Little debt."],
       ["Planters has disappointed since it was bought.",
        "Pork, beef and nut costs are high.",
        "Profits have fallen for several years."],
       "A defensive company trying to grow again under a new leader.",
       "Pork costs, new CEO's plan, turkey prices.",
       (3, 2, 4, 4)),

    C("NCLH", "Norwegian Cruise Line Holdings Ltd.", "consumer", "Miami, Florida", 1966,
       "John Chidsey", "NYSE", 19.51, 0.45925, 14.77, 10.16,
       [0.055, 0.0525, 0.05, 0.0475, 0.045], 0.05, 0.12, 0.108, 0.02,
       "Norwegian owns three cruise lines: Norwegian, Oceania and the luxury line Regent "
       "Seven Seas, with 34 ships. After pressure from the investor Elliott, John Chidsey "
       "replaced its chief executive in 2026.",
       [('Passenger tickets', 67), ('Onboard spending', 33)],
       ["Investors see room to match the margins of Royal Caribbean.",
        "Its private island in the Bahamas is being expanded.",
        "Older, richer customers on its luxury ships."],
       ["The highest debt of the big three cruise companies.",
        "It mis-timed its move into short Caribbean trips.",
        "Fuel and new ships cost a lot."],
       "A turnaround with high debt and high potential.",
       "New CEO's plan, Caribbean prices, debt.",
       (3, 3, 1, 3)),

    C("MGM", "MGM Resorts International", "consumer", "Las Vegas, Nevada", 1986,
       "William Hornbuckle", "NYSE", 33.56, 0.25298, 5.6, 17.72,
       [0.02, 0.0238, 0.0275, 0.0312, 0.035], 0.07, 0.085, 0.102, 0.019,
       "MGM runs the Bellagio, Aria, MGM Grand and other hotels in Las Vegas, casinos in "
       "seven US states and two in Macau. It owns half of BetMGM, a leading online betting "
       "app, and is building Japan's first casino in Osaka.",
       [('Las Vegas Strip', 48), ('Regional casinos', 22), ('MGM China', 26), ('Digital', 4)],
       ["Its Macau casinos are winning customers.",
        "BetMGM has started paying cash to its owners.",
        "It has bought back close to half its shares since 2021."],
       ["Fewer tourists are visiting Las Vegas.",
        "It rents its buildings, so fixed costs are high.",
        "Osaka will not open until 2030."],
       "The sum of the parts is worth more than the price, if Las Vegas holds up.",
       "Las Vegas visitors, Macau, BetMGM, Osaka spending.",
       (3, 3, 2, 4)),

    C("WYNN", "Wynn Resorts, Limited", "consumer", "Las Vegas, Nevada", 2002,
       "Craig Billings", "Nasdaq", 81.77, 0.10102, 8.46, 7.41,
       [0.05, 0.0488, 0.0475, 0.0462, 0.045], 0.1069, 0.1069, 0.103, 0.021,
       "Wynn runs some of the most luxurious casinos in the world, in Las Vegas, Boston and "
       "Macau. It owns 40% of the first legal casino resort in the United Arab Emirates, due "
       "to open in 2027. It aims at the top of the market, where guests spend several times "
       "as much as in an ordinary casino.",
       [('Macau (Wynn Palace and Wynn Macau)', 52), ('Las Vegas', 36), ('Boston', 12)],
       ["It will be the only casino in the Emirates for years.",
        "Rich customers are less sensitive to the economy.",
        "Las Vegas rooms earn the highest prices in town."],
       ["Building in the Gulf carries political risk.",
        "Macau is very competitive.",
        "High debt."],
       "The Emirates opening is the main event.",
       "UAE opening, Macau share, luxury demand.",
       (4, 4, 2, 4)),

    C("CASY", "Casey's General Stores, Inc.", "consumer", "Ankeny, Iowa", 1959,
       "Darren Rebelez", "Nasdaq", 775.7, 0.03688, 2.37, 18.67,
       [0.075, 0.07, 0.065, 0.06, 0.055], 0.0348, 0.042, 0.084, 0.023,
       "Casey's runs about 2,900 petrol stations and convenience shops, mostly in small towns "
       "in the Midwest and Texas. It is also the fifth-largest pizza chain in the United "
       "States. It delivers to its own stores from three warehouses, which lets it serve "
       "towns that larger chains ignore.",
       [('Fuel', 60), ('Grocery and general merchandise', 28), ('Prepared food', 12)],
       ["Pizza and sandwiches earn margins near 60%.",
        "In many towns it is the only shop.",
        "Thousands of family-run rivals can be bought."],
       ["The shares have risen a long way.",
        "Petrol use will decline over time.",
        "Food and labour costs."],
       "A small-town success story at a big-city valuation.",
       "Prepared food sales, fuel margins, new stores.",
       (5, 4, 4, 4)),

    C("TSCO", "Tractor Supply Company", "consumer", "Brentwood, Tennessee", 1938,
       "Harry Lawton", "Nasdaq", 35.46, 0.51861, 2.26, 15.94,
       [0.05, 0.0488, 0.0475, 0.0462, 0.045], 0.045, 0.065, 0.088, 0.023,
       "Tractor Supply sells animal feed, fencing, tools and boots to people who live in the "
       "countryside, through about 2,400 shops. Over 80% of sales come from members of its "
       "loyalty club. Most of its customers own land, animals or both, and many live a long "
       "way from a large supermarket.",
       [('Livestock, equine and agriculture', 27), ('Companion animal', 25), ('Seasonal and recreation', 23), ('Truck, tool and hardware', 16), ('Clothing and decor', 9)],
       ["Feed and pet food bring people back every week.",
        "There is no national rival for its customers.",
        "It is adding about 100 shops a year."],
       ["Customers are spending less on pets and big items.",
        "Weather makes results uneven.",
        "New deliveries and warehouses cost money first."],
       "A good retailer in a slow patch.",
       "Comparable sales, pet category, weather.",
       (4, 3, 3, 4)),

    C("ADM", "Archer-Daniels-Midland Company", "consumer", "Chicago, Illinois", 1902,
       "Juan Luciano", "NYSE", 61.51, 0.47586, 8.18, 84.06,
       [0.03, 0.0275, 0.025, 0.0225, 0.02], 0.024, 0.032, 0.085, 0.014,
       "ADM buys corn, soybeans and wheat from farmers and turns them into animal feed, "
       "cooking oil, sweeteners and fuel. It is one of the four companies that dominate the "
       "world's grain trade. It earns its living on the gap between what it pays for crops "
       "and what the products sell for, usually only a few cents on the dollar.",
       [('Ag services and oilseeds', 79), ('Carbohydrate solutions', 12), ('Nutrition', 9)],
       ["New US rules favour fuel made from American soybeans.",
        "Its ports, silos and barges cannot be replaced.",
        "Over 50 years of dividend increases."],
       ["Harvests and trade wars move profits up and down.",
        "Its accounting was investigated.",
        "Trade with China is political."],
       "Benefiting from biofuel policy after a poor few years.",
       "Biofuel rules, soybean crushing margins, China purchases.",
       (3, 2, 4, 3)),

    C("BG", "Bunge Global SA", "consumer", "Chesterfield, Missouri", 1818,
       "Gregory Heckman", "NYSE", 87.03, 0.19212, 15.07, 91.82,
       [0.06, 0.05, 0.04, 0.03, 0.02], 0.01, 0.022, 0.088, 0.014,
       "Bunge is the world's largest processor of soybeans. In July 2025 it merged with "
       "Viterra, a grain trader owned by Glencore, which gave it far more reach in Canada and "
       "Australia. Buying crops in one region and selling in another also lets it profit when "
       "harvests differ around the world.",
       [('Soybean processing and refining', 44), ('Softseed processing and refining', 14), ('Grain merchandising and milling', 40), ('Other', 2)],
       ["Viterra adds savings and spreads its risk across more crops.",
        "Biofuel needs more vegetable oil.",
        "Less than ten times earnings."],
       ["Margins for crushing soybeans swing widely.",
        "Argentina, Russia and Ukraine are difficult markets.",
        "It uses a lot of short-term debt to buy grain."],
       "Cheap and cyclical, larger than ever.",
       "Crush margins, Viterra savings, biofuel policy.",
       (3, 3, 3, 4)),


    # ============================== SOFTWARE ==============================

    C("VRSN", "VeriSign, Inc.", "software", "Reston, Virginia", 1995,
       "Jim Bidzos", "Nasdaq", 330.67, 0.0897, 1.31, 1.73,
       [0.055, 0.0537, 0.0525, 0.0513, 0.05], 0.5896, 0.5896, 0.083, 0.026,
       "VeriSign runs the master list of every internet address ending in .com and .net, "
       "about 175 million of them. Each one pays it a small yearly fee, currently a little "
       "over $10. The US government and ICANN decide how much it may charge.",
       [('Registry services (.com and .net)', 100)],
       ["It is the only company allowed to run .com, with a presumption of renewal.",
        "Profit margins are close to 70%.",
        "It can raise .com prices by 7% in most years."],
       ["Politicians question why the monopoly is allowed.",
        "People may need fewer websites in an AI world.",
        "It has one product."],
       "One of the most profitable companies in existence.",
       "Domain growth, price increases, contract oversight.",
       (5, 2, 4, 5)),

    C("GEN", "Gen Digital Inc.", "software", "Tempe, Arizona", 1982,
       "Vincent Pilette", "Nasdaq", 32.0, 0.59313, 7.65, 5.08,
       [0.05, 0.045, 0.04, 0.035, 0.03], 0.3051, 0.31, 0.095, 0.018,
       "Gen owns the consumer security brands Norton, Avast, LifeLock and Avira, which "
       "protect around 500 million people, and in 2025 bought the budgeting app MoneyLion. "
       "Most customers renew every year without being asked, so the business needs little "
       "spending to keep going.",
       [('Cyber safety', 66), ('Trust-based solutions (identity and money)', 34)],
       ["Scams made with AI push people to buy protection.",
        "Free Avast users can be turned into paying customers.",
        "It produces far more cash than it needs."],
       ["Windows and phones include good free protection.",
        "MoneyLion is a very different, riskier business.",
        "Heavy debt."],
       "Cheap and cash-rich, with doubts about growth.",
       "MoneyLion growth, subscriber numbers, debt.",
       (3, 3, 2, 3)),

    C("AKAM", "Akamai Technologies, Inc.", "software", "Cambridge, Massachusetts", 1998,
       "Tom Leighton", "Nasdaq", 119.17, 0.14425, 3.66, 4.39,
       [0.07, 0.07, 0.07, 0.07, 0.07], 0.17, 0.22, 0.093, 0.026,
       "Akamai speeds up and protects websites using more than 4,000 locations around the "
       "world. Security now brings in over half its revenue. It is turning the same network "
       "into a cloud where AI models can run close to users, and has signed a very large "
       "contract with an AI company.",
       [('Security', 54), ('Content delivery', 28), ('Cloud computing', 18)],
       ["Demand to run AI close to users suits its global network.",
        "Security grows steadily with big companies.",
        "It began the content-delivery industry and still leads it."],
       ["Traditional content delivery shrinks each year.",
        "Buying AI chips is expensive and holds back cash flow.",
        "Amazon and Cloudflare are strong rivals."],
       "Transforming from an old internet company into an AI infrastructure provider.",
       "Cloud contracts, capital spending, delivery decline.",
       (4, 3, 4, 4)),

    C("FFIV", "F5, Inc.", "software", "Seattle, Washington", 1996,
       "Francois Locoh-Donou", "Nasdaq", 453.9, 0.05693, -1.34, 3.42,
       [0.055, 0.0537, 0.0525, 0.0513, 0.05], 0.2541, 0.2541, 0.093, 0.024,
       "F5 makes the equipment and software that directs internet traffic to the right server "
       "and blocks attacks. Most of the world's largest banks and telecoms use it. Hackers "
       "linked to a state broke into its systems in 2025, which cost it some sales.",
       [('Services', 49), ('Systems (hardware)', 25), ('Software', 26)],
       ["Companies are upgrading hardware for AI workloads.",
        "Its products sit in the path of every request, so they are hard to remove.",
        "No debt and strong cash flow."],
       ["The 2025 breach damaged trust.",
        "Cloud providers offer their own versions.",
        "Hardware sales come in waves."],
       "A profitable niche leader enjoying an upgrade cycle.",
       "Systems demand, software renewals, effect of the breach.",
       (4, 3, 5, 4)),

    C("GDDY", "GoDaddy Inc.", "software", "Tempe, Arizona", 1997,
       "Amanpal Bhutani", "NYSE", 101.95, 0.11378, 2.68, 5.18,
       [0.055, 0.0537, 0.0525, 0.0513, 0.05], 0.3359, 0.3359, 0.096, 0.022,
       "GoDaddy is the largest seller of web addresses, with about 20 million small "
       "customers. It earns more by adding websites, email, payments and its Airo assistant, "
       "which builds a business's online presence in minutes using AI.",
       [('Core platform (domains, hosting)', 60), ('Applications and commerce', 40)],
       ["Everyone who starts a business passes through it.",
        "Selling more products to the same customers is lifting margins.",
        "It has bought back over a third of its shares."],
       ["AI tools can build websites without it.",
        "New customer numbers are flat.",
        "Low prices bring customers who leave."],
       "A cash machine that investors fear AI will disrupt.",
       "Customer growth, Airo adoption, buybacks.",
       (4, 3, 3, 3)),

    C("IT", "Gartner, Inc.", "software", "Stamford, Connecticut", 1979,
       "Eugene Hall", "NYSE", 174.4, 0.06307, 1.68, 6.44,
       [0.02, 0.025, 0.03, 0.035, 0.04], 0.2003, 0.2003, 0.096, 0.022,
       "Gartner sells research and advice to technology and business executives, who pay by "
       "subscription, and runs conferences they attend. A mention in its reports can decide "
       "which software a company buys. Subscriptions are paid a year in advance, which means "
       "it collects cash before it does the work.",
       [('Insights (research)', 80), ('Conferences', 11), ('Consulting', 9)],
       ["Its rankings are an industry standard.",
        "Clients pay a year in advance.",
        "It has cut its share count quickly while the price is low."],
       ["Growth has almost stopped as companies and the US government cut budgets.",
        "Managers can ask AI for advice.",
        "Its sales force is large and costly."],
       "Fallen a long way; the market doubts it will grow again.",
       "Contract value growth, AI competition, buybacks.",
       (4, 2, 3, 3)),

    C("TYL", "Tyler Technologies, Inc.", "software", "Plano, Texas", 1966,
       "Lynn Moore", "NYSE", 407.79, 0.03975, 0.58, 2.48,
       [0.085, 0.085, 0.085, 0.085, 0.085], 0.2988, 0.2988, 0.091, 0.028,
       "Tyler sells software to American cities, counties, courts and schools: tax bills, "
       "court records, police reports and payments. Governments change systems perhaps once "
       "every 15 or 20 years, so customers almost never leave.",
       [('Subscriptions (cloud and payments)', 70), ('Maintenance', 18), ('Services and other', 12)],
       ["About 45,000 government offices use it, and most still have to move to the cloud.",
        "Customers renew at a rate of about 98%.",
        "No net debt."],
       ["Government budgets are tighter without federal grants.",
        "Projects take years to win.",
        "The shares have always been expensive."],
       "A slow, durable grower at its lowest valuation in a decade.",
       "Cloud conversions, payments growth, public budgets.",
       (5, 3, 5, 5)),

    C("PTC", "PTC Inc.", "software", "Boston, Massachusetts", 1985,
       "Neil Barua", "Nasdaq", 195.9, 0.10904, 1.57, 2.73,
       [0.075, 0.0737, 0.0725, 0.0713, 0.07], 0.3197, 0.3197, 0.093, 0.027,
       "PTC makes software that engineers use to design products and keep track of every "
       "version and part. Its programs help build aeroplanes, cars and medical devices. It "
       "has sold its industrial internet business to focus on this.",
       [('Product lifecycle management', 63), ('Computer-aided design', 37)],
       ["Once a factory's product data is in its system it stays there.",
        "New AI features work on data only it holds.",
        "All revenue is by subscription."],
       ["Customers in cars and machinery are cautious.",
        "Larger rivals include Siemens, Dassault and Autodesk.",
        "Growth depends on a few big deals each year."],
       "A focused, high-margin software company.",
       "Annual run-rate growth, buybacks, AI releases.",
       (4, 3, 4, 4)),

    C("TRMB", "Trimble Inc.", "software", "Westminster, Colorado", 1978,
       "Robert Painter", "Nasdaq", 56.39, 0.2293, 1.32, 3.85,
       [0.07, 0.0713, 0.0725, 0.0737, 0.075], 0.2074, 0.2074, 0.095, 0.026,
       "Trimble makes satellite positioning equipment and software used to build roads, "
       "survey land and manage lorries. It has moved from selling hardware to selling "
       "subscriptions, and put its farming business into a venture with AGCO.",
       [('Architects, engineers, construction and owners', 43), ('Field systems', 43), ('Transportation and logistics', 14)],
       ["Construction is one of the least digitised industries.",
        "More than 60% of revenue is recurring.",
        "Accuracy to a centimetre is hard to copy."],
       ["Construction activity is uneven.",
        "Several business changes make the figures hard to follow.",
        "Autodesk and Procore want the same customers."],
       "A good transformation story with the valuation reset.",
       "Recurring revenue, construction demand, margins.",
       (4, 3, 4, 4)),

    C("CTSH", "Cognizant Technology Solutions Corporation", "software", "Teaneck, New Jersey", 1994,
       "Ravi Kumar S", "Nasdaq", 59.71, 0.44699, 0.58, 21.89,
       [0.055, 0.0525, 0.05, 0.0475, 0.045], 0.1078, 0.1078, 0.095, 0.022,
       "Cognizant builds and runs computer systems for large companies, especially US health "
       "insurers and banks. It has about 350,000 employees, most of them in India. Ravi Kumar "
       "S, a former Infosys president, has led it since 2023.",
       [('Health sciences', 30), ('Financial services', 29), ('Products and resources', 25), ('Communications, media and technology', 16)],
       ["It has won a string of very large contracts.",
        "Growth is now better than at Indian rivals.",
        "No net debt and about ten times earnings."],
       ["AI could reduce the need for outsourced programmers.",
        "Clients want lower prices for the same work.",
        "US visa rules may tighten."],
       "Cheap, because investors think AI will take its work.",
       "Large deals, AI productivity, bookings.",
       (4, 3, 5, 4)),

    C("CDW", "CDW Corporation", "software", "Vernon Hills, Illinois", 1984,
       "Christine Leahy", "Nasdaq", 186.1, 0.12483, 6.33, 24.52,
       [0.04, 0.04, 0.04, 0.04, 0.04], 0.0381, 0.0381, 0.092, 0.022,
       "CDW sells computers, software and networks from more than 1,000 brands to businesses, "
       "schools and governments in the United States, Canada and Britain, and helps install "
       "them. Small organisations use it as their IT department.",
       [('Corporate', 39), ('Small business', 7), ('Public (government, education, healthcare)', 38), ('UK and Canada', 16)],
       ["It is the biggest in a very fragmented market.",
        "Old PCs have to be replaced for Windows 11.",
        "It works with every supplier, so it wins whichever does."],
       ["Margins are thin.",
        "Federal and school budgets have been cut.",
        "Memory-chip shortages are pushing up computer prices."],
       "A steady distributor with modest growth.",
       "PC refresh, public-sector budgets, hardware prices.",
       (4, 2, 3, 4)),

    C("OKTA", "Okta, Inc.", "software", "San Francisco, California", 2009,
       "Todd McKinnon", "Nasdaq", 223.88, 0.17496, -2.2, 3.17,
       [0.1, 0.0975, 0.095, 0.0925, 0.09], 0.3136, 0.3136, 0.1, 0.028,
       "Okta manages logins. When employees or customers sign in to an app, Okta checks who "
       "they are. More than 20,000 organisations use it, and it is now giving identities to "
       "AI agents as well as people. Customers pay a yearly subscription per employee or per "
       "user of their app.",
       [('Workforce identity', 60), ('Customer identity (Auth0)', 40)],
       ["AI agents need identities and permissions, which could be a second market as big as "
        "the first.",
        "It is neutral between Microsoft, Google and Amazon.",
        "Free cash flow is about 30% of revenue."],
       ["Microsoft bundles a similar product.",
        "Past hacks hurt its image.",
        "Growth is far slower than a few years ago."],
       "Growth has restarted on the idea of securing AI agents, and the price has jumped with "
       "it.",
       "AI agent products, large customers, Microsoft competition.",
       (4, 4, 5, 4)),

    C("BR", "Broadridge Financial Solutions, Inc.", "software", "Lake Success, New York", 1962,
       "Timothy Gokey", "NYSE", 191.51, 0.1131, 3.35, 7.56,
       [0.055, 0.0537, 0.0525, 0.0513, 0.05], 0.1759, 0.1759, 0.088, 0.024,
       "Broadridge sends annual reports and voting forms to shareholders for almost every US "
       "broker and handles over 80% of shareholder votes. It also runs the trading systems of "
       "banks and moves bond trades onto a blockchain.",
       [('Investor communications', 73), ('Global technology and operations', 27)],
       ["Banks must use a service like this by law, and it dominates.",
        "About two thirds of revenue is recurring.",
        "It has raised its dividend every year since listing."],
       ["Paper mail is disappearing.",
        "Regulators could change who pays for shareholder letters.",
        "Big technology projects can overrun."],
       "A dull but essential business.",
       "Recurring revenue, shareholder positions, new contracts.",
       (4, 3, 3, 5)),

    C("JKHY", "Jack Henry & Associates, Inc.", "software", "Monett, Missouri", 1976,
       "Gregory Adelson", "Nasdaq", 152.39, 0.06962, 0.1, 2.6,
       [0.07, 0.0675, 0.065, 0.0625, 0.06], 0.2759, 0.2759, 0.085, 0.026,
       "Jack Henry provides the core software for about 1,650 small banks and 700 credit "
       "unions in the United States. It is known for good service and has almost no debt. "
       "Changing the core system of a bank is so difficult that customers stay for decades.",
       [('Core', 31), ('Payments', 37), ('Complementary software', 28), ('Corporate and other', 4)],
       ["Small banks trust it more than its bigger rivals.",
        "It is winning customers from Fiserv and FIS.",
        "A new cloud platform opens a second growth phase."],
       ["Mergers among small banks remove customers.",
        "Payments competition is strong.",
        "Growth is steady rather than fast."],
       "A quality provider whose price has come down.",
       "Core wins, bank mergers, cloud platform.",
       (5, 3, 5, 5)),


    # ============================== SEMIS ==============================

    C("HPQ", "HP Inc.", "semis", "Palo Alto, California", 1939,
       "Bruce Broussard (Emma Walmsley from January 2027)", "NYSE", 29.85, 0.88576, 5.32, 60.53,
       [0.03, 0.0262, 0.0225, 0.0187, 0.015], 0.0656, 0.055, 0.098, 0.015,
       "HP is the world's second-largest maker of personal computers and the largest maker of "
       "printers. It has been split from Hewlett Packard Enterprise since 2015. Emma "
       "Walmsley, former head of GSK, becomes chief executive on 4 January 2027.",
       [('Personal systems', 70), ('Printing', 30)],
       ["Ink and toner still make excellent profits.",
        "AI-capable laptops sell for more.",
        "It pays out nearly all of its cash."],
       ["Memory-chip prices have jumped, which squeezes PC margins.",
        "People print less every year.",
        "The new chief executive comes from another industry."],
       "High income and low growth.",
       "Memory costs, PC demand, first plans of the new chief executive.",
       (3, 1, 3, 3)),

    C("P", "Everpure, Inc.", "semis", "Santa Clara, California", 2009,
       "Charles Giancarlo", "NYSE", 133.66, 0.33458, -1.33, 4.76,
       [0.24, 0.2125, 0.185, 0.1575, 0.13], 0.14, 0.2, 0.108, 0.03,
       "Everpure was called Pure Storage until 2026. It makes data storage built entirely on "
       "flash memory, sold mostly by subscription. Meta licenses its technology to replace "
       "hard disks in its data centres. It sells much of this as a subscription that includes "
       "regular free upgrades of the hardware.",
       [('Products', 52), ('Subscription services', 48)],
       ["Cloud giants are starting to use its software instead of building their own.",
        "Customers' systems are upgraded without interruption, so few leave.",
        "Growth has sped up strongly."],
       ["Flash memory prices have soared, which raises its costs.",
        "Dell and NetApp are large rivals.",
        "The shares already assume a lot."],
       "A storage specialist breaking into the largest data centres.",
       "Cloud customers, memory prices, subscription growth.",
       (4, 5, 5, 4)),

    C("ZBRA", "Zebra Technologies Corporation", "semis", "Lincolnshire, Illinois", 1969,
       "William Burns", "Nasdaq", 328.8, 0.04708, 2.6, 6.14,
       [0.07, 0.065, 0.06, 0.055, 0.05], 0.1609, 0.1609, 0.098, 0.024,
       "Zebra makes barcode scanners, mobile computers and label printers. Its devices are in "
       "the hands of most warehouse, shop and delivery workers. In 2025 it bought Elo, a "
       "maker of touchscreens. Nurses, shop workers and couriers use its devices all day, and "
       "companies tend to replace them on a regular cycle.",
       [('Connected frontline', 46), ('Asset visibility and automation', 54)],
       ["It leads in most of its markets.",
        "Old devices running outdated software must be replaced.",
        "AI features make scanners more useful."],
       ["Retailers and parcel firms delay orders when nervous.",
        "Tariffs and memory costs hurt margins.",
        "Demand swings from year to year."],
       "A leader coming out of a deep slump.",
       "Retail orders, component costs, Elo integration.",
       (4, 3, 4, 4)),

    C("JBL", "Jabil Inc.", "semis", "Saint Petersburg, Florida", 1966,
       "Mike Dastoor", "NYSE", 312.96, 0.10263, 2.28, 35.95,
       [0.14, 0.12, 0.1, 0.08, 0.06], 0.0381, 0.0381, 0.105, 0.02,
       "Jabil makes products for other companies: servers and racks for AI data centres, "
       "medical devices, car electronics and parts for Apple. It runs over 100 factories in "
       "more than 25 countries. It builds what others design: servers and networking "
       "equipment for cloud companies, medical devices, and parts for cars and phones.",
       [('Intelligent infrastructure (AI, cloud, networks)', 50), ('Regulated industries (health, cars, energy)', 39), ('Connected living', 11)],
       ["AI racks and cooling are growing very fast.",
        "US factories are in demand because of tariffs.",
        "It buys back a lot of stock."],
       ["Margins are only about 5%.",
        "A few cloud companies drive the growth.",
        "If AI spending pauses, factories sit idle."],
       "A former phone-parts maker reborn as an AI supplier.",
       "AI revenue, new factories, margins.",
       (4, 5, 3, 3)),

    C("FLEX", "Flex Ltd.", "semis", "Austin, Texas", 1969,
       "Revathi Advaithi", "Nasdaq", 88.81, 0.36944, 2.12, 30.95,
       [0.16, 0.135, 0.11, 0.085, 0.06], 0.0253, 0.0253, 0.108, 0.02,
       "Flex builds electronics for others and has its own line of power equipment for data "
       "centres, from the grid down to the chip. It is based in Texas, registered in "
       "Singapore, and spun off the solar-tracker maker Nextracker in 2024.",
       [('Cloud, power and communications', 55), ('Industrial, health and automotive', 45)],
       ["It makes the power gear and the racks, which few others combine.",
        "Data-centre sales are growing above 35% a year.",
        "A planned split could show the value of its power business."],
       ["Large capital spending is needed to keep up.",
        "Margins are thin in contract manufacturing.",
        "Cars and consumer goods are weak."],
       "Revalued as an AI infrastructure company.",
       "Data-centre orders, separation plans, capital spending.",
       (4, 5, 3, 3)),

    C("Q", "Qnity Electronics, Inc.", "semis", "Wilmington, Delaware", 2024,
       "Jon Kemp", "NYSE", 115.69, 0.20901, 3.57, 5.21,
       [0.09, 0.0837, 0.0775, 0.0713, 0.065], 0.1583, 0.1583, 0.096, 0.027,
       "Qnity was the electronics arm of DuPont until 1 November 2025. It makes the pads, "
       "liquids and films used to manufacture chips, and materials for the circuit boards "
       "inside AI servers. Its materials are used in almost every advanced chip and account "
       "for a tiny part of the chip's cost.",
       [('Semiconductor technologies', 56), ('Interconnect solutions', 44)],
       ["Every new generation of chip needs more of its polishing materials.",
        "AI servers need better circuit-board materials and cooling.",
        "Customers rarely change a material once a process is approved."],
       ["A quarter or more of sales are in China.",
        "It started life with sizeable debt.",
        "Chip demand is cyclical."],
       "A high-quality supplier still being discovered by investors.",
       "Chip production volumes, AI board demand, debt reduction.",
       (4, 4, 3, 4)),


    # ============================== TELECOM ==============================

    C("SKYD", "Skydance Corporation", "telecom", "New York, New York", 1912,
       "David Ellison", "NYSE", 8.35, 5.04, 83.0, 66.0,
       [0.0, 0.0075, 0.015, 0.0225, 0.03], 0.004, 0.125, 0.11, 0.02,
       "Skydance is what Paramount became after buying Warner Bros. Discovery on 6 October "
       "2026, in one of the largest media deals ever. It owns the Paramount and Warner film "
       "studios, HBO, CBS, CNN, the streaming services Paramount+ and HBO Max, and cable "
       "channels from MTV to Discovery. David Ellison leads it.",
       [('Television networks', 49), ('Streaming', 33), ('Studios', 18)],
       ["Two of Hollywood's great libraries under one roof, from Harry Potter to Top Gun.",
        "Management aims to save at least $6 billion a year.",
        "Combined streaming has the size to compete with Netflix and Disney."],
       ["It owes about $87 billion and pays about $6 billion a year in interest.",
        "Cable television is shrinking quickly.",
        "Joining two huge studios will be disruptive."],
       "A high-stakes bet: if the savings arrive, the shares are cheap; if they do not, the "
       "debt is heavy.",
       "Debt reduction, cost savings, joint streaming service, box office.",
       (3, 3, 1, 2)),

    C("ECHO", "EchoStar Corporation", "telecom", "Englewood, Colorado", 1980,
       "Charles Ergen", "Nasdaq", 102.04, 0.3516, -35.6, 4.5,
       [0.0, 0.005, 0.01, 0.015, 0.02], -0.03, 0.04, 0.115, 0.015,
       "EchoStar, founded by Charlie Ergen, once hoped to build a fourth US mobile network. "
       "Instead it sold airwaves to AT&T for about $20 billion in cash, and has agreed to "
       "sell others to SpaceX for another $20 billion, including about 262 million SpaceX "
       "shares at a price fixed long before SpaceX was listed. It still runs Boost Mobile. "
       "Its satellite television arm, Dish, went through bankruptcy in 2026 and is no longer "
       "part of its accounts. Most of our value is not the business: it is the cash, less "
       "taxes and claims, plus the promised SpaceX shares at their market price in December "
       "2026, cut by a quarter for the wait and the risk.",
       [('Wireless (Boost Mobile)', 92), ('Other', 8)],
       ["The SpaceX shares it is due to receive are worth several times what was agreed.",
        "It has more than $13 billion of cash.",
        "It still owns other valuable airwaves."],
       ["The SpaceX sale should only close in late 2027 and needs approval.",
        "If SpaceX shares fall, so does EchoStar.",
        "Tower owners are suing over broken contracts, and a large tax bill is due."],
       "A way to own SpaceX at a discount, with strings attached.",
       "SpaceX closing, SpaceX share price, tower lawsuits, use of the cash.",
       (2, 2, 4, 1)),

    C("NWSA", "News Corporation", "telecom", "New York, New York", 2012,
       "Robert Thomson", "Nasdaq", 25.81, 0.53545, -0.1, 9.03,
       [0.045, 0.045, 0.045, 0.045, 0.045], 0.0891, 0.0891, 0.09, 0.023,
       "News Corp publishes The Wall Street Journal, The Times of London and the Sun, owns "
       "the book publisher HarperCollins, and holds a majority of REA Group, Australia's "
       "leading property website. The Murdoch family controls it.",
       [('Dow Jones', 29), ('Digital real estate', 21), ('Book publishing', 24), ('News media', 26)],
       ["Dow Jones earns more from data for professionals than from newspapers.",
        "AI companies are paying for its content.",
        "Its stake in REA alone is worth a large part of the share price."],
       ["Printed newspapers keep declining.",
        "Google sends fewer readers.",
        "Voting control rests with one family."],
       "Often described as worth more in pieces.",
       "Dow Jones growth, AI licences, REA performance, buybacks.",
       (4, 3, 4, 4)),

]
