"""Expansion coverage, part fourteen: industry, energy, property, utilities and cars (December 2026).

Prices, shares, debt, sales and cash flow are the latest reported figures in a
market data table of 28 December 2026 (last twelve months, in US dollars). For
about a hundred of the companies they were compared with their SEC filings.
Net debt leaves out ordinary shop and office leases, because the rent is already
paid out of the cash flow. The year-five margins and growth are our estimates.
"""
from companies.schema import C

EXPANSION14 = [

    # ============================== INDUSTRIALS ==============================

    C("WCN", "Waste Connections, Inc.", "industrials", "Woodbridge, Canada", 1997,
       "Ronald Mittelstaedt", "NYSE / TSX", 174.82, 0.2502, 9.35, 9.94,
       [0.063, 0.0604, 0.0577, 0.0551, 0.0525], 0.1161, 0.15, 0.081, 0.027,
       "Waste Connections is the third-largest rubbish company in North America. It "
       "prefers smaller towns, where it is often the only collector and owns the "
       "landfill. It also treats waste from oil drilling. Its founder came back as chief "
       "executive in 2023.",
       [("Collection", 71),
        ("Landfills and transfer", 19),
        ("Oilfield waste", 7),
        ("Recycling and other", 3)],
       ["Little competition in its towns.",
        "Raises prices every year.",
        "Buys dozens of small companies."],
       ["An underground reaction at its Chiquita Canyon landfill in California is costly.",
        "Prices for recycled goods change a lot.",
        "Rarely cheap."],
       "A high-quality defensive company.",
       "Prices, acquisitions, Chiquita Canyon costs.",
       (5, 3, 3, 5)),

    C("ESLT", "Elbit Systems Ltd.", "industrials", "Haifa, Israel", 1966,
       "Bezhalel Machlis", "Nasdaq", 833.98, 0.0469, -0.6, 8.88,
       [0.14, 0.1225, 0.105, 0.0875, 0.07], 0.0988, 0.075, 0.093, 0.025,
       "Elbit is Israel's largest listed defence company. It makes drones, artillery, "
       "pilots' helmets, radios and electronic protection for aircraft. Its order book "
       "reached a record $32 billion in 2026, most of it from outside Israel.",
       [("Land systems", 28),
        ("Aerospace", 23),
        ("Elbit America", 21),
        ("Sensors and electronic warfare", 17),
        ("Communications and cyber", 11)],
       ["Orders equal more than three years of sales.",
        "European countries are rebuilding their armies.",
        "Its products have been used in real conflicts."],
       ["Some countries refuse to buy from Israel.",
        "Peace could slow orders.",
        "The shares have risen a great deal."],
       "A leading winner from higher defence budgets.",
       "New orders, European contracts, margins.",
       (4, 4, 4, 4)),

    C("FTAI", "FTAI Aviation Ltd.", "industrials", "New York, New York", 2011,
       "Joseph Adams", "Nasdaq", 200.11, 0.10224, 3.07, 3.42,
       [0.3, 0.25, 0.2, 0.15, 0.1], 0.1, 0.2, 0.092, 0.025,
       "FTAI repairs and swaps the engines of older Boeing 737 and Airbus A320 planes. "
       "Airlines receive a ready engine at once instead of waiting months for a repair. "
       "Other investors now pay for the planes it leases. It also plans to turn old "
       "engines into power generators for data centres.",
       [("Engines and parts", 77), ("Leasing", 23)],
       ["Engine workshops are full for years.",
        "Thousands of these planes will fly for another 20 years.",
        "Fund investors now provide the capital."],
       ["Cash flow has been weak while it grows.",
        "A short seller attacked its accounts in 2025.",
        "New engines will replace the old ones in time."],
       "A fast-growing specialist with a complicated story.",
       "Engine output, new funds, power generators.",
       (4, 5, 3, 4)),

    C("APG", "APi Group Corporation", "industrials", "New Brighton, Minnesota", 1926,
       "Russell Becker", "NYSE", 46.89, 0.4293, 3.2, 8.91,
       [0.1, 0.09, 0.08, 0.07, 0.06], 0.0755, 0.085, 0.093, 0.025,
       "APi Group installs and inspects fire alarms, sprinklers and security systems. The "
       "law obliges building owners to have them checked, so more than half of its work "
       "repeats every year. It bought Chubb's fire business in 2022.",
       [("Fire safety and security", 69), ("Pipes, cables and other works", 31)],
       ["Inspections are required by law.",
        "Thousands of small rivals it can buy.",
        "Data centres and factories need fire protection."],
       ["Depends partly on construction.",
        "Profit adjustments are large.",
        "Skilled workers are hard to find."],
       "A steady buyer of small companies.",
       "Inspection growth, margins, acquisitions.",
       (4, 3, 3, 3)),

    C("NVT", "nVent Electric plc", "industrials", "London, United Kingdom", 2018,
       "Beth Wozniak", "NYSE", 121.56, 0.16157, 1.09, 5.29,
       [0.28, 0.23, 0.18, 0.13, 0.08], 0.1214, 0.145, 0.091, 0.025,
       "nVent makes electrical boxes, cable fixings and liquid cooling systems. Liquid "
       "cooling keeps AI servers from overheating and has made its sales jump. It was "
       "separated from Pentair in 2018 and has sold its heating cable business.",
       [("Electrical boxes and cooling", 67), ("Fixings and connections", 33)],
       ["Orders for liquid cooling are booming.",
        "Its products go into every new power project.",
        "Little debt."],
       ["Data centre orders come from a few giants.",
        "Vertiv, Schneider and Eaton also want this market.",
        "Much good news is in the price."],
       "Turned from a dull supplier into an AI favourite.",
       "Data centre orders, new factories, margins.",
       (4, 5, 4, 4)),

    C("RBA", "RB Global, Inc.", "industrials", "Westchester, Illinois", 1958,
       "James Kessler", "NYSE / TSX", 91.19, 0.18127, 3.03, 5.03,
       [0.1105, 0.096, 0.0815, 0.067, 0.0525], 0.1217, 0.15, 0.081, 0.027,
       "RB Global sells used equipment at auction. Ritchie Bros. sells diggers and "
       "lorries; IAA sells cars that insurers have written off after an accident. Buyers "
       "bid online from all over the world.",
       [("Fees from buyers", 49),
        ("Fees from sellers", 20),
        ("Goods it owns and sells", 24),
        ("Other services", 7)],
       ["Two large auction companies share the market for damaged cars.",
        "Cars are written off more often because repairs cost more.",
        "More bidders attract more sellers."],
       ["Copart is stronger in damaged cars.",
        "Fewer machines are sold when owners keep them longer.",
        "Low growth in volumes."],
       "Good business; volumes need to recover.",
       "Volumes, insurer contracts, margins.",
       (4, 3, 3, 5)),

    C("ULS", "UL Solutions Inc.", "industrials", "Northbrook, Illinois", 1894,
       "Jennifer Scanlon", "NYSE", 81.12, 0.20192, -0.23, 3.19,
       [0.0609, 0.0588, 0.0567, 0.0546, 0.0525], 0.1508, 0.165, 0.082, 0.027,
       "UL tests products for safety and puts the famous UL mark on plugs, batteries, "
       "toys and machines. Many shops will not sell a product without it. A non-profit "
       "organisation owns most of the company, which listed in 2024.",
       [("Industrial products", 44), ("Consumer products", 43), ("Software and advice", 13)],
       ["Its mark has been trusted for 130 years.",
        "Repeat inspections bring steady income.",
        "Batteries, data centres and AI need new tests."],
       ["A quarter of sales come from China.",
        "The non-profit owner may sell more shares.",
        "Highly valued."],
       "A rare safety brand with very steady income.",
       "New standards, margins, share sales by its owner.",
       (5, 3, 5, 5)),

    C("CACI", "CACI International Inc", "industrials", "Reston, Virginia", 1962,
       "John Mengucci", "NYSE", 705.56, 0.02221, 4.5, 9.75,
       [0.08, 0.0725, 0.065, 0.0575, 0.05], 0.0796, 0.075, 0.082, 0.025,
       "CACI provides technology and specialists to the American military and "
       "intelligence agencies. It is strong in electronic warfare, signal gathering and "
       "software. About 90% of its work is for national security.",
       [("Technology", 58), ("Specialist staff", 42)],
       ["Orders equal more than three years of sales.",
        "Works on priorities that rarely get cut.",
        "Moving towards products with higher margins."],
       ["One main customer: the American government.",
        "More debt after recent purchases.",
        "Budget rows can delay payments."],
       "Among the best of the government contractors.",
       "Defence budget, contract wins, debt.",
       (4, 3, 2, 4)),

    C("CLH", "Clean Harbors, Inc.", "industrials", "Norwell, Massachusetts", 1980,
       "Eric Gerstenberg and Mike Battles (Gerstenberg alone from 2027)", "NYSE", 290.76, 0.05272, 2.36, 6.56,
       [0.08, 0.0725, 0.065, 0.0575, 0.05], 0.0763, 0.09, 0.086, 0.027,
       "Clean Harbors is the largest handler of dangerous waste in North America. It owns "
       "most of the special ovens that are allowed to burn it. It also cleans up spills "
       "and recycles used engine oil through Safety-Kleen.",
       [("Environmental services", 86), ("Oil recycling", 14)],
       ["New ovens are nearly impossible to get approved.",
        "Factories moving back to America produce more waste.",
        "Work on PFAS chemicals is growing."],
       ["Oil recycling follows the oil price.",
        "Factories produce less waste in a downturn.",
        "An accident could be expensive."],
       "Hard to replace, with strong pricing power.",
       "Oven prices, PFAS rules, acquisitions.",
       (4, 3, 4, 5)),

    C("MTZ", "MasTec, Inc.", "industrials", "Coral Gables, Florida", 1929,
       "José Mas", "NYSE", 190.04, 0.0803, 3.9, 17.29,
       [0.2, 0.1675, 0.135, 0.1025, 0.07], 0.0234, 0.042, 0.098, 0.025,
       "MasTec builds power lines, solar farms, pipelines and fibre networks across the "
       "United States. The Mas family, who came from Cuba, still runs it. Its order book "
       "passed $21 billion in 2026, a record.",
       [("Clean energy and infrastructure", 33),
        ("Power lines", 29),
        ("Communications", 23),
        ("Pipelines", 15)],
       ["Data centres and power grids need all its services.",
        "Pipelines are being built again.",
        "Record orders."],
       ["Thin margins.",
        "One badly priced project can wipe out a year's profit.",
        "Clean energy depends on politics."],
       "A broad play on rebuilding American infrastructure.",
       "Orders, margins, pipeline projects.",
       (3, 5, 3, 3)),

    C("CNH", "CNH Industrial N.V.", "industrials", "Basildon, United Kingdom", 2013,
       "Gerrit Marx", "NYSE", 12.12, 1.2351, 2.5, 18.14,
       [0.03, 0.0338, 0.0375, 0.0412, 0.045], 0.0347, 0.055, 0.089, 0.025,
       "CNH makes Case IH and New Holland tractors and combine harvesters, second only to "
       "John Deere. It also makes diggers and lends money to farmers so they can buy its "
       "machines. The Agnelli family's Exor is the main shareholder.",
       [("Farm machines", 68), ("Construction machines", 16), ("Loans", 16)],
       ["Sales are close to the bottom of the farming cycle.",
        "Cutting costs and making better machines.",
        "Dealers have less unsold stock."],
       ["Low crop prices keep farmers from buying.",
        "Tariffs on steel and imported machines.",
        "Deere has better technology."],
       "A bet on the next farming upturn.",
       "Crop prices, orders, margins.",
       (3, 2, 3, 3)),

    C("LTM", "LATAM Airlines Group S.A.", "industrials", "Santiago, Chile", 1929,
       "Roberto Alvo", "NYSE (ADR)", 51.83, 0.28516, 6.3, 16.52,
       [0.09, 0.0788, 0.0675, 0.0562, 0.045], 0.1011, 0.075, 0.118, 0.022,
       "LATAM is the largest airline in South America, with leading positions in Chile, "
       "Peru, Brazil, Colombia and Ecuador. It went bankrupt in 2020 and came out in 2022 "
       "with half the debt. It works with Delta on flights to the United States.",
       [("Passengers", 88), ("Cargo", 12)],
       ["Lowest costs of the large airlines in the region.",
        "Rivals Gol and Azul have been through bankruptcy.",
        "Pays dividends and buys back shares."],
       ["Fuel prices.",
        "Currencies and politics in South America.",
        "Airlines suffer in every crisis."],
       "One of the most profitable airlines in the world.",
       "Fuel, Brazilian demand, dividends.",
       (4, 3, 3, 4)),

    C("LECO", "Lincoln Electric Holdings, Inc.", "industrials", "Cleveland, Ohio", 1895,
       "Steven Hedlund", "Nasdaq", 264.42, 0.05416, 0.87, 4.64,
       [0.07, 0.065, 0.06, 0.055, 0.05], 0.1103, 0.125, 0.089, 0.025,
       "Lincoln Electric is the world leader in arc welding. It sells welding machines, "
       "the wire they use up and robots that weld on their own. It is known for paying "
       "its workers by results since the 1930s.",
       [("Americas", 64), ("International", 22), ("Harris (soldering)", 14)],
       ["More than half of sales are supplies that must be bought again.",
        "Too few welders means more demand for robots.",
        "Raised its dividend for 30 years in a row."],
       ["Follows the industrial cycle.",
        "Steel costs.",
        "Car makers delay orders for robots."],
       "A model industrial company.",
       "Factory activity, automation orders, prices.",
       (5, 3, 4, 4)),

    C("BWXT", "BWX Technologies, Inc.", "industrials", "Lynchburg, Virginia", 1867,
       "Rex Geveden", "NYSE", 141.05, 0.0916, 1.4, 3.6,
       [0.12, 0.1075, 0.095, 0.0825, 0.07], 0.1034, 0.115, 0.084, 0.027,
       "BWXT is the only company that makes the nuclear reactors of American submarines "
       "and aircraft carriers. It also makes large parts for nuclear power stations in "
       "Canada and special nuclear materials for medicine. It could build many of the "
       "coming small reactors.",
       [("Government", 73), ("Commercial", 27)],
       ["The navy has no other supplier.",
        "More submarines are planned for decades.",
        "New nuclear power stations need its parts."],
       ["Depends on the American defence budget.",
        "Small reactors may take longer than hoped.",
        "High valuation."],
       "The safest way to own the nuclear revival.",
       "Submarine contracts, small reactors, medical isotopes.",
       (5, 4, 3, 5)),

    C("GGG", "Graco Inc.", "industrials", "Minneapolis, Minnesota", 1926,
       "Mark Sheahan", "NYSE", 71.12, 0.16043, 0.0, 2.31,
       [0.0539, 0.0536, 0.0532, 0.0528, 0.0525], 0.2598, 0.2598, 0.089, 0.027,
       "Graco makes pumps and sprayers for difficult liquids: paint, glue, grease and "
       "food. Painters all over the world use its machines. It makes nearly everything in "
       "the United States and earns margins close to 30%.",
       [("Contractors", 48), ("Industrial", 44), ("New markets", 8)],
       ["Leader in many small niches.",
        "Very high margins.",
        "No net debt."],
       ["House building is weak, so painters buy less.",
        "Growth has been slow for three years.",
        "Seldom cheap."],
       "First-class company waiting for construction to recover.",
       "Housing, new products, acquisitions.",
       (5, 2, 5, 5)),

    C("HEI", "HEICO Corporation", "industrials", "Hollywood, Florida", 1957,
       "Eric Mendelson and Victor Mendelson", "NYSE", 348.14, 0.11791, 3.05, 5.43,
       [0.15, 0.1325, 0.115, 0.0975, 0.08], 0.1857, 0.195, 0.088, 0.027,
       "HEICO makes spare parts for planes that are approved by the regulator and cost "
       "much less than the original ones. It also owns dozens of small electronics firms "
       "for defence and space. The Mendelson family has run it since 1990.",
       [("Aircraft parts and repair", 69), ("Electronics", 31)],
       ["Airlines save money by using its parts.",
        "Buys good small companies and keeps their managers.",
        "One of the best share records in America."],
       ["Trades at a very high multiple.",
        "Fewer flights would mean fewer repairs.",
        "Must keep finding companies to buy."],
       "Admired, and priced for it.",
       "Flying hours, acquisitions, defence orders.",
       (5, 4, 4, 5)),

    C("SUNB", "Sunbelt Rentals Holdings, Inc.", "industrials", "Fort Mill, South Carolina", 1947,
       "Brendan Horgan", "NYSE / LSE", 82.47, 0.40948, 11.0, 11.85,
       [0.055, 0.0537, 0.0525, 0.0513, 0.05], 0.12, 0.13, 0.087, 0.025,
       "Sunbelt rents out tools, diggers, generators and lifts from more than 1,500 "
       "branches. It is second only to United Rentals in North America. It used to be "
       "called Ashtead and moved its main listing from London to New York in 2026.",
       [("General tools and machines", 59), ("Speciality", 33), ("United Kingdom", 8)],
       ["More builders rent instead of buying.",
        "Large projects such as data centres need the big firms.",
        "Takes customers from small rivals."],
       ["Building activity is cyclical.",
        "Must keep buying new machines.",
        "Local construction has been weak."],
       "Good long-term growth at a lower price than United Rentals.",
       "Large projects, used machine prices, new American investors.",
       (4, 3, 3, 4)),

    C("WWD", "Woodward, Inc.", "industrials", "Fort Collins, Colorado", 1870,
       "Charles Blankenship", "Nasdaq", 377.28, 0.05834, 0.9, 4.36,
       [0.15, 0.13, 0.11, 0.09, 0.07], 0.0749, 0.13, 0.085, 0.025,
       "Woodward makes the parts that control fuel, air and movement in jet engines and "
       "power turbines. Its parts are on the newest engines of Boeing and Airbus planes. "
       "It also supplies engines that generate electricity for data centres.",
       [("Aerospace", 66), ("Industrial", 34)],
       ["Its parts on newer planes are just starting to need repairs.",
        "Power for data centres is a new market.",
        "Prices are rising."],
       ["Highly valued after a strong run.",
        "Building a new factory costs cash.",
        "Depends on Boeing and Airbus output."],
       "A favourite among smaller aircraft suppliers.",
       "Repair demand, Boeing and Airbus output, power orders.",
       (4, 4, 4, 4)),

    C("XPO", "XPO, Inc.", "industrials", "Greenwich, Connecticut", 2000,
       "Mario Harik", "NYSE", 192.55, 0.11649, 2.9, 8.83,
       [0.08, 0.0737, 0.0675, 0.0612, 0.055], 0.0747, 0.11, 0.097, 0.025,
       "XPO carries part loads: goods from many customers share one lorry. It bought "
       "depots from its bankrupt rival Yellow and has improved its service with software. "
       "It also has a transport business in Europe that it would like to sell.",
       [("Part loads in North America", 60), ("Europe", 40)],
       ["Better service lets it raise prices.",
        "Fewer depots exist since Yellow closed.",
        "Margins keep rising even in a weak market."],
       ["Demand follows factory activity.",
        "Old Dominion and Amazon compete.",
        "The shares already expect a recovery."],
       "The improvement story of American haulage.",
       "Prices, margins, sale of the European business.",
       (4, 3, 3, 4)),

    C("ITT", "ITT Inc.", "industrials", "Stamford, Connecticut", 1920,
       "Luca Savi", "NYSE", 231.73, 0.0892, 2.95, 5.18,
       [0.11, 0.095, 0.08, 0.065, 0.05], 0.1249, 0.135, 0.089, 0.025,
       "ITT makes pumps for industry, brake pads for cars and trains, and strong "
       "electrical connectors. It was once a giant that owned hotels and telephone "
       "networks. It has been buying companies that handle liquids, including SPX Flow in "
       "2026.",
       [("Industrial pumps and valves", 48),
        ("Brake pads and motion", 30),
        ("Connectors and controls", 22)],
       ["Gains market share in pumps and brakes.",
        "Good record of improving what it buys.",
        "Orders are at record levels."],
       ["SPX Flow is its largest purchase so far.",
        "Car production is flat.",
        "Industrial demand can weaken."],
       "Well-run and now much larger.",
       "SPX Flow, orders, margins.",
       (4, 3, 3, 4)),

    C("CW", "Curtiss-Wright Corporation", "industrials", "Davidson, North Carolina", 1929,
       "Lynn Bamford", "NYSE", 510.21, 0.03628, 0.75, 3.74,
       [0.085, 0.0788, 0.0725, 0.0663, 0.06], 0.1577, 0.16, 0.086, 0.027,
       "Curtiss-Wright makes pumps for nuclear submarines, electronics for tanks and "
       "planes, and parts for nuclear power stations. It goes back to the Wright "
       "brothers. More than half of its sales are for defence.",
       [("Naval and power", 43),
        ("Defence electronics", 29),
        ("Aerospace and industrial", 28)],
       ["Sole supplier for many submarine parts.",
        "Nuclear power is growing again.",
        "Steady margins and buybacks."],
       ["Depends on defence budgets.",
        "Nuclear projects take a long time.",
        "Highly valued compared with its past."],
       "A quiet compounder with nuclear exposure.",
       "Submarine orders, nuclear contracts, buybacks.",
       (5, 3, 4, 5)),

    C("BAH", "Booz Allen Hamilton Holding Corporation", "industrials", "McLean, Virginia", 1914,
       "Horacio Rozanski", "NYSE", 107.17, 0.1186, 4.2, 10.98,
       [-0.02, -0.0075, 0.005, 0.0175, 0.03], 0.0896, 0.075, 0.08, 0.025,
       "Booz Allen provides technology experts and consultants to the American "
       "government, especially the military and spy agencies. It is one of the largest "
       "suppliers of AI and cyber security to Washington. Cuts to civilian agencies made "
       "its sales fall in 2025 and 2026.",
       [("Defence", 50), ("Intelligence", 17), ("Civilian agencies", 33)],
       ["Most of its staff hold security clearance.",
        "Demand for AI and cyber security in defence.",
        "Strong cash flow."],
       ["The government is cutting spending on consultants.",
        "Almost all of its sales come from one client.",
        "Contracts now shift more risk to suppliers."],
       "Cheap while the government cuts costs.",
       "New contracts, civilian budgets, defence AI.",
       (4, 2, 3, 4)),

    C("AAL", "American Airlines Group Inc.", "industrials", "Fort Worth, Texas", 1930,
       "Robert Isom", "Nasdaq", 12.32, 0.66234, 21.0, 60.98,
       [0.06, 0.0537, 0.0475, 0.0413, 0.035], 0.005, 0.03, 0.112, 0.018,
       "American is one of the largest airlines in the world by number of passengers. It "
       "has the weakest profits and the most debt of the big American airlines. It is "
       "adding better seats and a new credit card deal with Citi to catch up with Delta "
       "and United.",
       [("Passengers", 91), ("Loyalty and other", 7), ("Cargo", 2)],
       ["Its loyalty programme is very valuable.",
        "The new Citi card deal raises income.",
        "One of the youngest large fleets in America."],
       ["More than $20 billion of net debt.",
        "Earns far less than Delta and United.",
        "Any rise in fuel wipes out its profit."],
       "A risky bet on catching up.",
       "Fuel, business travel, debt.",
       (2, 2, 1, 3)),

    C("ALK", "Alaska Air Group, Inc.", "industrials", "Seattle, Washington", 1932,
       "Ben Minicucci", "NYSE", 37.2, 0.1129, 3.6, 15.3,
       [0.065, 0.06, 0.055, 0.05, 0.045], 0.0, 0.045, 0.11, 0.02,
       "Alaska Air is the fifth-largest airline in the United States, strong on the West "
       "Coast. It bought Hawaiian Airlines in 2024 and now flies from Seattle to Tokyo, "
       "Seoul and Europe. High fuel prices pushed it into a loss in 2026.",
       [("Passengers", 89), ("Loyalty and other", 7), ("Cargo", 4)],
       ["Hawaiian gives it long-distance planes.",
        "Dominates Seattle.",
        "A new premium credit card is popular."],
       ["Joining two airlines is difficult.",
        "Fuel is dearer on the West Coast.",
        "Several computer failures have hurt its name."],
       "Good airline in a hard phase.",
       "Hawaiian savings, fuel, new routes.",
       (3, 3, 2, 3)),

    C("ATI", "ATI Inc.", "industrials", "Dallas, Texas", 1996,
       "Kimberly Fields", "NYSE", 224.32, 0.13583, 1.5, 5.01,
       [0.11, 0.0975, 0.085, 0.0725, 0.06], 0.0841, 0.13, 0.087, 0.025,
       "ATI makes titanium and special metals that resist extreme heat. They go into jet "
       "engines, military planes and nuclear reactors. It used to be a steel company but "
       "stopped making ordinary steel.",
       [("Heat-resistant alloys and parts", 53), ("Speciality alloys", 47)],
       ["Few companies can make these metals.",
        "Engine makers have signed long contracts.",
        "Western buyers avoid Russian titanium."],
       ["Highly valued compared with metal companies of the past.",
        "Depends on plane production.",
        "Factories need steady investment."],
       "Now treated as an aircraft supplier, not a steel maker.",
       "Jet engine demand, prices, Boeing output.",
       (4, 4, 4, 4)),

    # ============================== ENERGY AND MATERIALS ==============================

    C("AA", "Alcoa Corporation", "energy", "Pittsburgh, Pennsylvania", 1888,
       "William Oplinger", "NYSE / ASX", 35.89, 0.26386, 0.6, 14.45,
       [0.0, 0.005, 0.01, 0.015, 0.02], 0.0616, 0.05, 0.105, 0.018,
       "Alcoa mines bauxite, turns it into alumina and then into aluminium. One of its "
       "founders invented the modern process in 1886. Its results move with the price of "
       "aluminium and with the cost of electricity.",
       [("Aluminium", 66), ("Alumina", 28), ("Bauxite and other", 6)],
       ["Aluminium is in short supply since China capped its output.",
        "Much of its power comes from dams.",
        "American tariffs protect its smelters at home."],
       ["Tariffs hurt what it ships from Canada.",
        "Mining permits in Australia are delayed.",
        "Metal prices can fall quickly."],
       "A direct bet on the aluminium price.",
       "Aluminium price, Australian permits, energy costs.",
       (3, 2, 4, 3)),

    C("RPM", "RPM International Inc.", "energy", "Medina, Ohio", 1947,
       "Frank Sullivan", "NYSE", 102.34, 0.12752, 2.1, 7.97,
       [0.04, 0.04, 0.04, 0.04, 0.04], 0.0885, 0.1, 0.086, 0.022,
       "RPM owns more than a hundred brands of coatings and sealants, including Rust- "
       "Oleum paint, DAP fillers and Tremco roofing. The Sullivan family has run it for "
       "three generations. It has raised its dividend every year for more than 50 years.",
       [("Construction products", 39), ("Consumer", 34), ("Industrial coatings", 27)],
       ["Most of its products are for repairs, which people cannot put off.",
        "Costs are coming down.",
        "Extraordinary dividend record."],
       ["Home improvement is weak.",
        "Oil-based raw materials.",
        "Growth is slow."],
       "Dependable, waiting for Americans to renovate again.",
       "Home improvement, raw material costs, savings.",
       (4, 2, 3, 4)),

    C("CCK", "Crown Holdings, Inc.", "energy", "Tampa, Florida", 1892,
       "Timothy Donahue", "NYSE", 122.12, 0.10809, 5.6, 13.8,
       [0.035, 0.0338, 0.0325, 0.0312, 0.03], 0.0732, 0.08, 0.083, 0.02,
       "Crown makes about a fifth of the world's drinks cans. Its founder invented the "
       "bottle cap. It also makes strapping and film that hold goods on pallets.",
       [("Cans in the Americas", 45),
        ("Cans in Europe", 19),
        ("Cans in Asia", 9),
        ("Transport packaging", 16),
        ("Other", 11)],
       ["Cans are replacing plastic bottles.",
        "Metal costs are passed on to customers.",
        "Buys back a lot of shares."],
       ["A few drinks companies are its main clients.",
        "People drink less beer.",
        "Past asbestos claims."],
       "Steady cash flow at a fair price.",
       "Can volumes, buybacks, debt.",
       (4, 2, 3, 4)),

    C("CX", "CEMEX, S.A.B. de C.V.", "energy", "San Pedro Garza García, Mexico", 1906,
       "Jaime Muguiro", "NYSE (ADR) / BMV", 9.15, 1.5115, 5.7, 17.34,
       [0.03, 0.03, 0.03, 0.03, 0.03], 0.1135, 0.08, 0.105, 0.022,
       "Cemex is one of the largest makers of cement and concrete in the world, strong in "
       "Mexico, the United States and Europe. A new chief executive has been cutting "
       "costs and selling smaller businesses since 2025.",
       [("Mexico", 28), ("United States", 32), ("Europe", 24), ("Other", 16)],
       ["Prices hold up even when volumes fall.",
        "Cost cuts are ahead of plan.",
        "Roads, factories and data centres need cement."],
       ["Building in Mexico depends on public works.",
        "Making cement releases a lot of carbon.",
        "The peso."],
       "A recovery that investors have started to believe in.",
       "Mexican volumes, cost cuts, buybacks.",
       (3, 2, 3, 4)),

    C("VG", "Venture Global, Inc.", "energy", "Arlington, Virginia", 2013,
       "Michael Sabel", "NYSE", 11.56, 2.5173, 45.7, 18.38,
       [0.06, 0.055, 0.05, 0.045, 0.04], -0.35, 0.28, 0.095, 0.012,
       "Venture Global freezes American natural gas and ships it abroad. It builds its "
       "plants quickly from factory-made modules. Two are running in Louisiana and a "
       "third is being built. Shell, BP and others took it to court for selling early "
       "cargoes at high prices instead of delivering them.",
       [("Plaquemines plant", 58),
        ("Calcasieu Pass plant", 26),
        ("Shipping and trading", 16)],
       ["Went from nothing to the second-largest American exporter in a few years.",
        "Long contracts cover most of its output.",
        "Europe and Asia need gas that is not Russian."],
       ["More than $40 billion of debt.",
        "Court cases with customers.",
        "Many new plants could push gas prices down."],
       "Huge growth, huge debt.",
       "Third plant, court rulings, gas prices.",
       (3, 5, 1, 3)),

    C("FTI", "TechnipFMC plc", "energy", "Houston, Texas", 2017,
       "Douglas Pferdehirt", "NYSE", 62.42, 0.38882, -0.5, 10.58,
       [0.06, 0.055, 0.05, 0.045, 0.04], 0.1506, 0.125, 0.095, 0.018,
       "TechnipFMC makes and installs the equipment that sits on the sea bed to produce "
       "oil and gas. It sells complete systems that save its customers time. Its order "
       "book is about $16 billion.",
       [("Undersea", 87), ("On land", 13)],
       ["Leader in undersea systems.",
        "Oil companies are going back to deep water.",
        "Returns most of its cash to shareholders."],
       ["Depends on large oil projects.",
        "A long fall in oil would hit orders.",
        "Highly valued for an oil service company."],
       "The best-regarded name in offshore equipment.",
       "New orders, oil price, buybacks.",
       (4, 3, 5, 4)),

    C("AR", "Antero Resources Corporation", "energy", "Denver, Colorado", 2002,
       "Michael Kennedy", "NYSE", 34.22, 0.30713, 2.65, 6.12,
       [0.02, 0.0213, 0.0225, 0.0238, 0.025], 0.2886, 0.21, 0.095, 0.012,
       "Antero produces natural gas and gas liquids such as propane in West Virginia. It "
       "sends much of its gas to plants on the coast that export it, where prices are "
       "higher. In 2026 it bought more fields next to its own and sold those in Ohio.",
       [("Natural gas", 56), ("Gas liquids", 38), ("Oil and other", 6)],
       ["Sells more gas to exporters than its neighbours.",
        "Low costs and wells for decades.",
        "Debt is modest."],
       ["Gas prices swing wildly.",
        "Does little hedging, so falls hurt.",
        "Pipelines are costly long-term commitments."],
       "A direct bet on American gas exports.",
       "Gas price, new export plants, buybacks.",
       (4, 3, 4, 4)),

    C("PR", "Permian Resources Corporation", "energy", "Midland, Texas", 2015,
       "Will Hickey and James Walter", "NYSE", 20.69, 0.83857, 3.1, 6.37,
       [0.03, 0.0275, 0.025, 0.0225, 0.02], 0.1577, 0.2, 0.1, 0.01,
       "Permian Resources drills for oil in the Delaware Basin, the best part of the "
       "Permian field in Texas and New Mexico. Its two young founders are known for low "
       "costs and well-timed purchases.",
       [("Oil", 84), ("Gas liquids", 13), ("Natural gas", 3)],
       ["Among the lowest costs in the Permian.",
        "Managers own a lot of shares.",
        "Little debt for an oil company."],
       ["Lives and dies with the oil price.",
        "Wells run dry quickly and must be replaced.",
        "Only one region."],
       "One of the best-run medium-sized oil producers.",
       "Oil price, acquisitions, dividends.",
       (4, 3, 4, 3)),

    C("TRP", "TC Energy Corporation", "energy", "Calgary, Canada", 1951,
       "François Poirier", "NYSE / TSX", 68.9, 1.0419, 52.0, 11.72,
       [0.055, 0.05, 0.045, 0.04, 0.035], 0.2637, 0.27, 0.072, 0.022,
       "TC Energy carries about 30% of the natural gas used every day in North America "
       "through 93,000 km of pipelines. It also owns nearly half of the Bruce nuclear "
       "power station in Ontario. It separated its oil pipelines in 2024.",
       [("United States gas pipelines", 47),
        ("Canadian gas pipelines", 36),
        ("Mexican gas pipelines", 9),
        ("Power", 8)],
       ["Income is regulated or under long contracts.",
        "Data centres and exports need more gas.",
        "Raised its dividend 26 years in a row."],
       ["Carries more than $50 billion of debt.",
        "Large projects can run over budget.",
        "Rising interest rates hurt."],
       "Owned for its dividend and steady growth.",
       "New pipelines, interest rates, Bruce power station.",
       (4, 3, 2, 5)),

    C("IMO", "Imperial Oil Limited", "energy", "Calgary, Canada", 1880,
       "John Whelan", "NYSE American / TSX", 117.09, 0.47203, 0.9, 39.54,
       [-0.01, -0.0037, 0.0025, 0.0088, 0.015], 0.1133, 0.095, 0.09, 0.01,
       "Imperial Oil digs up oil sands in Alberta, refines oil and sells fuel under the "
       "Esso name. ExxonMobil owns almost 70% of it. It has hardly any debt and gives its "
       "spare cash back to shareholders.",
       [("Refining and fuel sales", 71), ("Oil production", 25), ("Chemicals", 4)],
       ["Oil sands produce for decades without new drilling.",
        "Own refineries protect it when oil is cheap.",
        "Returns lots of cash."],
       ["Oil price.",
        "High carbon emissions.",
        "ExxonMobil decides everything."],
       "Safe and generous, but rarely cheap.",
       "Oil price, Kearl mine, buybacks.",
       (4, 1, 5, 4)),

    C("CVE", "Cenovus Energy Inc.", "energy", "Calgary, Canada", 2009,
       "Jon McKenzie", "NYSE / TSX", 26.35, 1.8391, 4.2, 40.82,
       [-0.01, -0.0025, 0.005, 0.0125, 0.02], 0.187, 0.115, 0.093, 0.01,
       "Cenovus is a large producer of oil from Canada's oil sands. It melts thick oil "
       "underground with steam. It bought its neighbour MEG Energy in 2025 after a "
       "bidding war and has sold part of its American refineries.",
       [("Refining and fuel sales", 52), ("Oil sands", 41), ("Other oil and gas", 7)],
       ["Low-cost oil for decades.",
        "Savings from the MEG purchase.",
        "New pipelines give Canadian oil a better price."],
       ["Oil price.",
        "Climate rules in Canada.",
        "Refineries have had trouble."],
       "Good assets, larger after MEG.",
       "Oil price, MEG savings, debt.",
       (4, 2, 4, 4)),

    C("WPM", "Wheaton Precious Metals Corp.", "energy", "Vancouver, Canada", 2004,
       "Haytham Hodaly", "NYSE / TSX", 136.91, 0.45417, 1.3, 3.47,
       [0.05, 0.045, 0.04, 0.035, 0.03], 0.45, 0.5, 0.08, 0.022,
       "Wheaton does not mine. It pays mining companies in advance and then receives part "
       "of their gold and silver at a low fixed price for the life of the mine. It has "
       "only about 50 employees.",
       [("Gold", 58), ("Silver", 40), ("Palladium and cobalt", 2)],
       ["Gains fully when gold and silver rise.",
        "Its costs hardly change.",
        "Spread over many mines."],
       ["Gold and silver can fall.",
        "Depends on mines run by others.",
        "Expensive compared with miners."],
       "The low-risk way to own gold and silver.",
       "Metal prices, new contracts, mine openings.",
       (5, 3, 4, 5)),

    C("MPLX", "MPLX LP", "energy", "Findlay, Ohio", 2012,
       "Maryann Mannen", "NYSE", 59.34, 1.013, 26.0, 12.44,
       [0.055, 0.0488, 0.0425, 0.0362, 0.03], 0.2502, 0.27, 0.085, 0.017,
       "MPLX owns pipelines, storage tanks and gas processing plants. Marathon Petroleum "
       "created it, uses much of its network and owns nearly two-thirds of it. It is a "
       "partnership, which pays out most of its cash but makes tax returns more "
       "complicated.",
       [("Oil and fuel pipelines", 52), ("Natural gas and liquids", 48)],
       ["Marathon guarantees minimum volumes.",
        "Raises its payout by more than 10% a year.",
        "Demand for gas is growing."],
       ["Depends on Marathon.",
        "Large debt.",
        "Partnership tax rules put off many investors."],
       "Bought for its high and growing payout.",
       "Gas projects in Texas, payout, Marathon's plans.",
       (4, 3, 2, 5)),

    C("TS", "Tenaris S.A.", "energy", "Luxembourg", 2001,
       "Gabriel Podskubka", "NYSE (ADR) / Borsa Italiana", 62.47, 0.50488, -2.3, 12.17,
       [0.03, 0.0287, 0.0275, 0.0263, 0.025], 0.1571, 0.14, 0.095, 0.015,
       "Tenaris makes the steel pipes that line oil and gas wells. It has factories in "
       "Argentina, Mexico, the United States, Italy and Romania. The Rocca family "
       "controls it. Gabriel Podskubka replaced Paolo Rocca as chief executive in May "
       "2026.",
       [("Pipes", 95), ("Other", 5)],
       ["Leader in high-quality pipes.",
        "Delivers straight to the well, which customers value.",
        "More than $2 billion of net cash."],
       ["Drilling falls with the oil price.",
        "American tariffs on steel cut both ways.",
        "The family controls it."],
       "Solid, cash rich and tied to drilling.",
       "Number of drilling rigs, tariffs, buybacks.",
       (4, 2, 5, 4)),

    C("AU", "AngloGold Ashanti plc", "energy", "Greenwood Village, Colorado", 2004,
       "Alberto Calderon", "NYSE", 76.19, 0.50505, 0.5, 12.03,
       [-0.02, -0.0112, -0.0025, 0.0063, 0.015], 0.3342, 0.2, 0.095, 0.015,
       "AngloGold Ashanti is one of the world's largest gold miners. It has left South "
       "Africa, where it began, and now digs in Ghana, Tanzania, Egypt, Australia and "
       "Brazil. It is planning a large new mine in Nevada.",
       [("Africa", 63), ("Australia", 18), ("Americas", 19)],
       ["Earns a lot at today's gold price.",
        "Better managed than in the past.",
        "Nevada would lower its risk."],
       ["Gold price.",
        "Some mines are in unstable countries.",
        "Costs rise with the gold price."],
       "Closing the gap with North American miners.",
       "Gold price, Nevada project, dividends.",
       (4, 2, 4, 3)),

    C("MT", "ArcelorMittal S.A.", "energy", "Luxembourg", 2006,
       "Aditya Mittal", "NYSE (ADR) / Euronext", 61.62, 0.75398, 11.5, 62.8,
       [0.045, 0.0412, 0.0375, 0.0338, 0.03], 0.0, 0.035, 0.105, 0.015,
       "ArcelorMittal is the largest steel maker outside China. It has plants in Europe, "
       "Brazil, the United States, Canada and India, and its own iron mines. The Mittal "
       "family owns about 45%.",
       [("Europe", 46),
        ("Brazil", 19),
        ("North America", 20),
        ("Mining, India and other", 15)],
       ["Europe now protects its steel makers from cheap imports.",
        "Growing in India and Brazil.",
        "Own iron ore."],
       ["Steel prices swing with the economy.",
        "Making steel without coal costs billions.",
        "China produces too much."],
       "A play on European protection for steel.",
       "European import limits, steel prices, India.",
       (3, 2, 3, 4)),

    # ============================== REAL ESTATE ==============================

    C("LAMR", "Lamar Advertising Company", "realestate", "Baton Rouge, Louisiana", 1902,
       "Sean Reilly", "Nasdaq", 153.75, 0.10159, 3.5, 2.37,
       [0.045, 0.0425, 0.04, 0.0375, 0.035], 0.365, 0.365, 0.079, 0.021,
       "Lamar owns more than 350,000 advertising signs along American roads. New ones are "
       "almost impossible to get approved, so old ones are valuable. It turns some of "
       "them into digital screens that show several adverts. The Reilly family has run it "
       "for four generations.",
       [("Billboards", 88), ("Road signs with logos", 4), ("Buses and airports", 8)],
       ["Nobody can build next to its signs.",
        "Drivers cannot skip its adverts.",
        "Local customers make it steady."],
       ["Companies cut adverts in a recession.",
        "Driverless cars might mean fewer eyes on the road.",
        "Interest costs."],
       "The best-run owner of billboards.",
       "Digital screens, advertising demand, interest rates.",
       (5, 2, 3, 5)),

    C("WPC", "W. P. Carey Inc.", "realestate", "New York, New York", 1973,
       "Jason Fox", "NYSE", 66.32, 0.2301, 8.7, 1.83,
       [0.04, 0.0375, 0.035, 0.0325, 0.03], 0.66, 0.66, 0.076, 0.019,
       "W. P. Carey owns about 1,750 warehouses, factories and shops in the United States "
       "and Europe. It lets them for more than ten years, and tenants pay for taxes, "
       "insurance and repairs. It got rid of its offices in 2023.",
       [("Industrial buildings and warehouses", 64), ("Shops", 23), ("Other", 13)],
       ["Half of its rents rise with inflation.",
        "98.5% of its buildings are let.",
        "More interesting mix since it left offices."],
       ["High interest rates hurt property companies.",
        "A large tenant could fail.",
        "Exposed to Europe's weak economy."],
       "A steady dividend with some protection from inflation.",
       "Purchases, interest rates, tenants.",
       (4, 2, 3, 4)),

    C("OHI", "Omega Healthcare Investors, Inc.", "realestate", "Hunt Valley, Maryland", 1992,
       "Matthew Gourmand", "NYSE", 49.27, 0.30424, 4.1, 1.32,
       [0.055, 0.0488, 0.0425, 0.0362, 0.03], 0.745, 0.745, 0.08, 0.018,
       "Omega owns about 900 nursing homes and homes for older people in the United "
       "States and Britain. It lets them to more than 80 operators on long contracts. "
       "Matthew Gourmand took over in 2026 from Taylor Pickett, who had led it for 25 "
       "years.",
       [("Nursing homes", 70), ("Homes for older people", 30)],
       ["The number of people over 80 is growing fast.",
        "Hardly any new nursing homes are built.",
        "High dividend."],
       ["Tenants depend on Medicaid, which is being cut.",
        "Some operators have failed before.",
        "Staff are hard to find."],
       "Bought for its dividend; the health of its tenants matters most.",
       "Medicaid rules, purchases, tenants.",
       (4, 2, 3, 3)),

    C("SUI", "Sun Communities, Inc.", "realestate", "Southfield, Michigan", 1975,
       "Charles Young", "NYSE", 124.97, 0.11939, 3.3, 2.07,
       [0.03, 0.0312, 0.0325, 0.0338, 0.035], 0.385, 0.385, 0.077, 0.021,
       "Sun owns land where people place their own prefabricated homes or holiday "
       "caravans and pay rent for the plot. Moving a home is expensive, so tenants stay "
       "for many years. It has sold its marinas and, in September 2026, its British "
       "holiday parks.",
       [("Home sites", 63), ("Caravan and holiday sites", 37)],
       ["Tenants almost never leave.",
        "Rents rise every year.",
        "Low debt after the sales."],
       ["Fewer short holiday stays.",
        "Towns may limit rent rises.",
        "Has grown little in recent years."],
       "A simpler company that now has to show growth.",
       "Rent rises, use of its cash, holiday demand.",
       (4, 2, 4, 4)),

    C("AMH", "American Homes 4 Rent", "realestate", "Las Vegas, Nevada", 2012,
       "Bryan Smith", "NYSE", 34.26, 0.35756, 5.5, 1.91,
       [0.035, 0.035, 0.035, 0.035, 0.035], 0.33, 0.33, 0.074, 0.024,
       "American Homes 4 Rent owns about 60,000 family houses and lets them. It builds "
       "whole streets of new houses itself instead of buying old ones. Its tenants are "
       "mostly families who cannot or do not want to buy.",
       [("Rent", 84), ("Costs repaid by tenants", 16)],
       ["Buying a house is still too expensive for many.",
        "Builds at a lower cost than it could buy.",
        "Low debt."],
       ["Politicians want to limit large owners of houses.",
        "Many new flats to let in the south.",
        "Property taxes and insurance keep rising."],
       "A well-run landlord under political pressure.",
       "Rents, rules for large landlords, new houses.",
       (4, 3, 4, 4)),

    C("GLPI", "Gaming and Leisure Properties, Inc.", "realestate", "Wyomissing, Pennsylvania", 2013,
       "Peter Carlino", "Nasdaq", 37.71, 0.2909, 8.3, 1.69,
       [0.045, 0.0393, 0.0335, 0.0277, 0.022], 0.69, 0.69, 0.082, 0.016,
       "Gaming and Leisure Properties owns the buildings of 71 casinos in 21 states. The "
       "operators, mainly PENN and Bally's, rent them on very long contracts and pay all "
       "costs. It was the first company of this kind.",
       [("Casinos run by PENN", 58), ("Casinos run by Bally's", 20), ("Other operators", 22)],
       ["Has collected all its rent, even during the pandemic.",
        "Casinos cannot move, as licences belong to a place.",
        "High dividend."],
       ["Depends heavily on two tenants.",
        "Bally's has a lot of debt.",
        "Online gambling may take customers."],
       "High dividend, with doubts about its tenants.",
       "Bally's finances, new projects, interest rates.",
       (4, 2, 3, 4)),

    C("JLL", "Jones Lang LaSalle Incorporated", "realestate", "Chicago, Illinois", 1783,
       "Christian Ulbrich", "NYSE", 355.52, 0.04568, 1.83, 28.2,
       [0.09, 0.0813, 0.0725, 0.0638, 0.055], 0.0385, 0.043, 0.094, 0.024,
       "JLL helps companies let, buy, sell and run buildings in about 80 countries. Only "
       "CBRE is larger. It also looks after offices and data centres for large companies, "
       "which gives it steadier income than sales do.",
       [("Running buildings", 77),
        ("Letting", 12),
        ("Sales and loans", 9),
        ("Investment funds", 2)],
       ["Sales of buildings are recovering.",
        "Companies hand over the running of their offices.",
        "Low debt."],
       ["Income falls quickly in a property slump.",
        "AI could replace part of its work.",
        "Low margins."],
       "Priced below CBRE despite good growth.",
       "Property sales, office lettings, outsourcing contracts.",
       (4, 3, 4, 4)),

    # ============================== UTILITIES ==============================

    C("OGE", "OGE Energy Corp.", "utilities", "Oklahoma City, Oklahoma", 1902,
       "Sean Trauschke", "NYSE", 50.73, 0.20678, 0.0, 3.37,
       [0.04, 0.04, 0.04, 0.04, 0.04], 0.09, 0.09, 0.072, 0.024,
       "OGE supplies electricity to about 900,000 customers in Oklahoma and western "
       "Arkansas. Its prices are among the lowest in the United States, which attracts "
       "factories and data centres. The state decides how much it may earn.",
       [("Homes", 40),
        ("Shops and offices", 28),
        ("Industry and oil fields", 18),
        ("Public and other", 14)],
       ["Only electricity company in its area.",
        "Low prices attract new industry.",
        "Plans to invest $7.3 billion by 2030."],
       ["Regulators can refuse price rises.",
        "Storms and tornadoes.",
        "New power stations need more shares and debt."],
       "A simple utility with growing demand.",
       "New data centres, price decisions, investment plan.",
       (4, 3, 3, 5)),

    C("FTS", "Fortis Inc.", "utilities", "St. John's, Canada", 1885,
       "David Hutchens", "NYSE / TSX", 59.47, 0.51572, 0.0, 9.01,
       [0.04, 0.04, 0.04, 0.04, 0.04], 0.09, 0.09, 0.066, 0.024,
       "Fortis owns ten electricity and gas networks in Canada, the United States and the "
       "Caribbean. Its largest is ITC, which runs power lines in the American Midwest. It "
       "has raised its dividend for more than 50 years in a row.",
       [("United States", 60), ("Canada", 37), ("Caribbean", 3)],
       ["Almost all of its income is regulated.",
        "Raises its dividend by 4% to 6% a year.",
        "More power lines are needed everywhere."],
       ["High interest rates raise its costs.",
        "Regulators decide what it can earn.",
        "Slow growth."],
       "The classic Canadian dividend stock.",
       "Investment plan, interest rates, regulator decisions.",
       (4, 2, 3, 5)),

    C("TLN", "Talen Energy Corporation", "utilities", "Houston, Texas", 2015,
       "Mac McFarland (Terry Nutt from January 2027)", "Nasdaq", 439.32, 0.0435, 9.1, 4.88,
       [0.18, 0.1475, 0.115, 0.0825, 0.05], 0.0453, 0.2, 0.095, 0.02,
       "Talen sells electricity from the Susquehanna nuclear power station in "
       "Pennsylvania and from gas plants. Amazon has agreed to buy up to 1.9 gigawatts of "
       "its nuclear power until 2042 for data centres. It went through bankruptcy in 2022 "
       "and 2023. It has since bought several gas plants.",
       [("Power sales", 70), ("Payments for being available", 30)],
       ["Amazon's contract gives steady income for years.",
        "Power is getting scarce where its plants are.",
        "Buys back a lot of shares."],
       ["More than $9 billion of debt.",
        "Politicians want to hold down electricity prices.",
        "One nuclear station brings in much of the profit."],
       "A direct bet on hungry data centres.",
       "Power prices, new contracts, politics in the Mid-Atlantic.",
       (3, 5, 2, 4)),

    # ============================== CARS AND TRUCKS ==============================

    C("MGA", "Magna International Inc.", "autos", "Aurora, Canada", 1957,
       "Swamy Kotagiri", "NYSE / TSX", 60.88, 0.25838, 3.4, 42.27,
       [0.01, 0.0125, 0.015, 0.0175, 0.02], 0.0766, 0.045, 0.106, 0.019,
       "Magna makes almost every part of a car: bodies, seats, mirrors, cameras and "
       "gearboxes. It even builds whole cars for other brands in Austria. It is the "
       "largest car parts maker in North America.",
       [("Bodies and structures", 40),
        ("Power and vision", 36),
        ("Seats", 13),
        ("Whole cars", 11)],
       ["Works for nearly every car maker.",
        "Spending less, so more cash is left.",
        "Dividend raised for 16 years in a row."],
       ["Tariffs between Canada, Mexico and the United States.",
        "Western car makers are losing ground to Chinese ones.",
        "Thin margins."],
       "Cheap, like most car suppliers.",
       "Car production, tariffs, buybacks.",
       (3, 2, 3, 4)),

    C("HOG", "Harley-Davidson, Inc.", "autos", "Milwaukee, Wisconsin", 1903,
       "Artie Starrs", "NYSE", 29.24, 0.10089, 0.3, 3.98,
       [-0.04, -0.025, -0.01, 0.005, 0.02], 0.0783, 0.075, 0.108, 0.01,
       "Harley-Davidson makes the most famous American motorcycles. Sales have been "
       "falling for years as its riders get older. Artie Starrs, who came from Topgolf, "
       "took over in October 2025 and plans cheaper models. It sold part of its loan "
       "business to KKR and PIMCO.",
       [("Motorcycles, parts and clothing", 82), ("Loans and insurance", 18)],
       ["A brand people tattoo on their skin.",
        "Less stock at dealers.",
        "Cash from the sale of loans."],
       ["Young people buy fewer large motorcycles.",
        "Expensive when interest rates are high.",
        "Tariffs in both directions."],
       "Cheap, but needs new riders.",
       "New cheaper models, dealer sales, new strategy.",
       (3, 1, 4, 4)),

    C("ALSN", "Allison Transmission Holdings, Inc.", "autos", "Indianapolis, Indiana", 1915,
       "David Graziosi", "NYSE", 125.59, 0.08217, 3.55, 5.24,
       [0.08, 0.0675, 0.055, 0.0425, 0.03], 0.1537, 0.14, 0.105, 0.021,
       "Allison makes automatic gearboxes for buses, fire engines, dustcarts and army "
       "vehicles. It has about 80% of its main market in North America. In January 2026 "
       "it bought Dana's business in parts for tractors and building machines, which "
       "nearly doubled its sales.",
       [("Gearboxes", 58), ("Off-road parts (from Dana)", 42)],
       ["Almost no rival for gearboxes in city lorries.",
        "High margins.",
        "Savings from the Dana purchase."],
       ["Electric lorries do not need its gearboxes.",
        "Demand for lorries is weak.",
        "More debt and lower margins after the purchase."],
       "A cash machine that is changing shape.",
       "Dana savings, lorry orders, defence.",
       (5, 2, 3, 5)),
]
