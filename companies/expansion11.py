"""Expansion coverage, part eleven: the rest of the S&P 500 (December 2026), 3 of 3.

Industrials, energy and materials. See part nine for the sources.

Devon is shown with Coterra (merged in May 2026). Honeywell Aerospace, FedEx
Freight and Vylor became independent in 2026 and have short histories of their
own.
"""
from companies.schema import C

EXPANSION11 = [

    # ============================== INDUSTRIALS ==============================

    C("NSC", "Norfolk Southern Corporation", "industrials", "Atlanta, Georgia", 1982,
       "Mark George", "NYSE", 317.45, 0.2246, 15.55, 12.96,
       [0.03, 0.0325, 0.035, 0.0375, 0.04], 0.1273, 0.18, 0.081, 0.024,
       "Norfolk Southern runs about 19,000 miles of railway in the eastern United States. In "
       "July 2025 it agreed to be bought by Union Pacific for shares and $88.82 in cash, "
       "which would create the first railway to cross the whole country. The regulator is "
       "still reviewing the deal.",
       [('Merchandise', 62), ('Intermodal (containers)', 25), ('Coal', 13)],
       ["Shareholders receive a premium if the deal is approved.",
        "Moving goods by rail costs much less than by lorry.",
        "Trains are running better and more safely than before the 2023 East Palestine crash."],
       ["The regulator could refuse or impose hard conditions.",
        "Rival railways and many customers object.",
        "Without the deal the shares would probably fall."],
       "The price follows the chances of the Union Pacific merger.",
       "Surface Transportation Board decision, freight volumes, efficiency.",
       (4, 3, 3, 4)),

    C("HONA", "Honeywell Aerospace Inc.", "industrials", "Phoenix, Arizona", 1914,
       "James Currier", "Nasdaq", 171.37, 0.31703, 14.62, 18.03,
       [0.085, 0.0788, 0.0725, 0.0663, 0.06], 0.1276, 0.1276, 0.086, 0.027,
       "Honeywell Aerospace became independent in June 2026. It makes engines for business "
       "jets, the small engines that power airliners on the ground, cockpit electronics and "
       "navigation systems. Its parts are on almost every Western aircraft.",
       [('Electronic solutions', 37), ('Engines and power systems', 37), ('Control systems', 26)],
       ["About half of sales are spare parts and repairs, which are very profitable.",
        "Airlines are flying old planes for longer.",
        "Defence budgets are rising worldwide."],
       ["It began life with about $16 billion of debt.",
        "Suppliers cannot always keep up.",
        "Its small engines face strong rivals."],
       "A top-tier aerospace supplier that investors can now own directly.",
       "Spare parts growth, supply chain, debt reduction, first full-year guidance.",
       (5, 4, 3, 4)),

    C("WAB", "Westinghouse Air Brake Technologies Corporation", "industrials", "Pittsburgh, Pennsylvania", 1869,
       "Rafael Santana", "NYSE", 282.62, 0.16779, 6.29, 12.21,
       [0.07, 0.0663, 0.0625, 0.0588, 0.055], 0.1458, 0.1458, 0.086, 0.025,
       "Wabtec makes locomotives, brakes and digital systems for railways. It bought General "
       "Electric's locomotive business in 2019, so most of North America's freight trains are "
       "pulled by its machines. After selling a machine it earns from spare parts, upgrades "
       "and software for the thirty years or more that the machine runs.",
       [('Freight', 72), ('Transit', 28)],
       ["Old locomotives are being rebuilt instead of replaced, which is good business for "
        "it.",
        "Kazakhstan signed the largest locomotive order in history.",
        "The backlog is over $25 billion."],
       ["US railways buy few new locomotives.",
        "A Union Pacific and Norfolk Southern merger might reduce orders.",
        "Tariffs on steel and parts."],
       "A leader in a steady industry.",
       "Orders, modernisation work, acquisitions.",
       (5, 3, 4, 5)),

    C("FERG", "Ferguson Enterprises Inc.", "industrials", "Newport News, Virginia", 1887,
       "Kevin Murphy", "NYSE", 239.33, 0.19367, 6.05, 32.23,
       [0.05, 0.05, 0.05, 0.05, 0.05], 0.0344, 0.052, 0.09, 0.024,
       "Ferguson is the largest supplier of pipes, valves, boilers and air conditioners to "
       "builders and plumbers in North America, with about 1,700 branches. It began in "
       "Britain and moved its headquarters to Virginia.",
       [('US non-residential', 50), ('US residential', 45), ('Canada', 5)],
       ["Data centres and factories need enormous amounts of pipe.",
        "It is taking share from thousands of small rivals.",
        "Air-conditioning is a new growth area."],
       ["Home building and repairs are weak.",
        "Prices for pipe and equipment move around.",
        "Large projects can be delayed."],
       "A high-quality distributor.",
       "Large project orders, residential demand, prices.",
       (5, 3, 4, 5)),

    C("ODFL", "Old Dominion Freight Line, Inc.", "industrials", "Thomasville, North Carolina", 1934,
       "Kevin Freeman", "Nasdaq", 168.94, 0.20605, -0.45, 5.79,
       [0.04, 0.0475, 0.055, 0.0625, 0.07], 0.2021, 0.22, 0.09, 0.027,
       "Old Dominion moves pallets too large for a parcel and too small to fill a lorry, for "
       "many customers at once. It delivers on time 99% of the time and almost never damages "
       "goods, so it can charge more. Its network of about 250 service centres is owned "
       "rather than rented, which keeps competitors from copying it quickly.",
       [('Less-than-truckload freight', 99), ('Other', 1)],
       ["The best margins in American trucking.",
        "It has built spare capacity for when demand returns.",
        "Almost no debt."],
       ["Freight has been weak for over three years.",
        "Rivals bought depots from bankrupt Yellow.",
        "Amazon has entered the business."],
       "The best in its industry, waiting for freight to recover.",
       "Tonnage, pricing, operating ratio.",
       (5, 3, 5, 5)),

    C("IR", "Ingersoll Rand Inc.", "industrials", "Davidson, North Carolina", 1859,
       "Vicente Reynal", "NYSE", 83.48, 0.38404, 3.73, 7.94,
       [0.04, 0.0425, 0.045, 0.0475, 0.05], 0.1537, 0.1537, 0.09, 0.024,
       "Ingersoll Rand makes air compressors, pumps and vacuums used in almost every kind of "
       "factory, and equipment for making medicines. It buys around 20 small companies a "
       "year. Machines sold today bring decades of filters, oil and repairs, and that service "
       "work now makes up more than a third of sales.",
       [('Industrial technologies and services', 79), ('Precision and science', 21)],
       ["Compressed air uses a tenth of industrial electricity, so efficient machines pay for "
        "themselves.",
        "Spare parts and service bring steady income.",
        "All employees own shares."],
       ["Factories are ordering slowly.",
        "Growth without acquisitions has been close to zero.",
        "Tariffs add cost."],
       "A strong operator that needs better demand.",
       "Organic orders, acquisitions, tariffs.",
       (4, 3, 4, 4)),

    C("TDY", "Teledyne Technologies Incorporated", "industrials", "Thousand Oaks, California", 1960,
       "George Bobb", "NYSE", 665.99, 0.04604, 1.47, 6.52,
       [0.06, 0.0587, 0.0575, 0.0563, 0.055], 0.1764, 0.1764, 0.084, 0.025,
       "Teledyne makes sensors and cameras for hard places: space telescopes, submarines, "
       "X-ray machines and military drones. It bought the thermal-camera maker FLIR in 2021. "
       "It is run as many small businesses, each a leader in its own niche, with strict "
       "control of costs.",
       [('Digital imaging', 51), ('Instrumentation', 24), ('Aerospace and defence electronics', 17), ('Engineered systems', 8)],
       ["Drones and counter-drone systems need its cameras.",
        "Many products have no real substitute.",
        "It buys companies carefully and pays down debt fast."],
       ["Some industrial markets are slow.",
        "Government shutdowns delay orders.",
        "Growth depends on acquisitions."],
       "A collection of excellent niche businesses.",
       "Defence orders, acquisitions, camera demand.",
       (5, 3, 5, 5)),

    C("EME", "EMCOR Group, Inc.", "industrials", "Norwalk, Connecticut", 1987,
       "Anthony Guzzi", "NYSE", 687.22, 0.04379, -0.21, 19.84,
       [0.12, 0.105, 0.09, 0.075, 0.06], 0.0746, 0.0746, 0.096, 0.024,
       "EMCOR installs the electrical and cooling systems inside large buildings. Data "
       "centres are now its biggest market. It employs about 50,000 people through 100 local "
       "companies. Most of its contracts have a fixed price, so choosing and running projects "
       "well decides how much it earns.",
       [('US electrical construction', 32), ('US mechanical construction', 44), ('US building services', 17), ('US industrial services', 7)],
       ["Orders are at a record and come from customers in a hurry.",
        "Skilled electricians are scarce, which raises prices.",
        "Almost no debt."],
       ["A slowdown in data-centre building would hit hard.",
        "Margins may be at a peak.",
        "Large projects carry risk of overruns."],
       "One of the simplest ways to own the construction side of AI.",
       "Remaining orders, data-centre awards, margins.",
       (4, 4, 5, 5)),

    C("VLTO", "Veralto Corporation", "industrials", "Waltham, Massachusetts", 2023,
       "Jennifer Honeycutt", "NYSE", 115.45, 0.24314, 1.34, 5.8,
       [0.05, 0.05, 0.05, 0.05, 0.05], 0.1879, 0.1879, 0.082, 0.026,
       "Veralto was split from Danaher in 2023. It tests and treats water for cities and "
       "factories and prints the dates and codes on food packaging. More than 85% of sales "
       "are consumables or services that repeat.",
       [('Water quality', 60), ('Product quality and innovation', 40)],
       ["Water must be tested every day by law.",
        "It still uses Danaher's methods for improving businesses.",
        "Very little debt, so it can buy companies."],
       ["Growth is steady rather than fast.",
        "City budgets can be cut.",
        "Packaging customers are cautious."],
       "A safe, high-margin business with a modest price.",
       "Organic growth, acquisitions, water spending.",
       (5, 3, 5, 5)),

    C("DOV", "Dover Corporation", "industrials", "Downers Grove, Illinois", 1947,
       "Richard Tobin", "NYSE", 198.11, 0.13301, 1.52, 7.92,
       [0.05, 0.0488, 0.0475, 0.0462, 0.045], 0.135, 0.14, 0.088, 0.023,
       "Dover owns more than 15 engineering businesses, including petrol pumps, refrigerated "
       "display cases, connectors for cooling AI servers and pumps for making medicines. Head "
       "office decides where to invest and buys small companies that fit alongside the ones "
       "it has.",
       [('Engineered products', 14), ('Clean energy and fuelling', 26), ('Imaging and identification', 14), ('Pumps and process', 26), ('Climate and sustainability', 20)],
       ["Its liquid-cooling connectors and heat exchangers are used in data centres.",
        "70 years of dividend increases.",
        "Plenty of cash for acquisitions."],
       ["Several of its markets are mature.",
        "Investors prefer simpler companies.",
        "Tariffs."],
       "A steady conglomerate with some exciting parts.",
       "Orders, data-centre products, acquisitions.",
       (4, 3, 4, 4)),

    C("OTIS", "Otis Worldwide Corporation", "industrials", "Farmington, Connecticut", 1853,
       "Judith Marks", "NYSE", 68.69, 0.3807, 7.82, 15.14,
       [0.04, 0.04, 0.04, 0.04, 0.04], 0.1103, 0.1103, 0.083, 0.022,
       "Otis invented the safety lift in 1853 and looks after about 2.5 million lifts today. "
       "Servicing them brings in most of its profit; selling new ones is how it finds the "
       "next customer. Each new lift is likely to need its maintenance for decades, so the "
       "installed base matters more than any single sale.",
       [('Service', 66), ('New equipment', 34)],
       ["Buildings must have their lifts serviced, in good times and bad.",
        "Old lifts need modernising, and orders are at a record.",
        "It needs little capital."],
       ["China's property crash has halved demand for new lifts there.",
        "Some customers have moved to cheaper service firms.",
        "Service costs have risen."],
       "A steady business that has let investors down recently.",
       "Service growth, customer retention, China.",
       (4, 2, 3, 4)),

    C("EXPD", "Expeditors International of Washington, Inc.", "industrials", "Bellevue, Washington", 1979,
       "Daniel Wall", "NYSE", 199.45, 0.12911, -0.46, 12.04,
       [0.03, 0.0325, 0.035, 0.0375, 0.04], 0.0767, 0.0767, 0.092, 0.022,
       "Expeditors arranges air and sea transport and customs clearance for companies in over "
       "100 countries. It owns no ships or planes; it buys space and organises it better than "
       "others. It promotes from within and pays branch managers a share of the profit they "
       "make.",
       [('Airfreight and tracking', 37), ('Ocean freight', 23), ('Customs brokerage and other', 40)],
       ["Complicated tariffs make its customs experts more valuable.",
        "Shipping AI servers by air is a growing business.",
        "More cash than debt."],
       ["AI could automate much of freight forwarding.",
        "Freight rates are volatile.",
        "World trade could shrink."],
       "The best-run forwarder, with questions about AI.",
       "Airfreight volumes, customs revenue, productivity.",
       (5, 2, 5, 5)),

    C("HUBB", "Hubbell Incorporated", "industrials", "Shelton, Connecticut", 1888,
       "Gerben Bakker", "NYSE", 435.4, 0.05282, 4.96, 6.59,
       [0.075, 0.07, 0.065, 0.06, 0.055], 0.1408, 0.1408, 0.087, 0.025,
       "Hubbell makes the unglamorous parts of the power grid: insulators, connectors, meters "
       "and enclosures that utilities replace every day, as well as electrical fittings for "
       "data centres. It has bought several makers of grid equipment to offer utilities "
       "almost everything between the power plant and the meter.",
       [('Utility solutions', 61), ('Electrical solutions', 39)],
       ["US utilities plan record spending.",
        "Its parts are cheap but essential, so customers rarely switch.",
        "Data-centre sales are growing above 30%."],
       ["Copper and steel costs.",
        "Smart-meter orders have been slow.",
        "Its latest acquisition added debt."],
       "A quiet winner from growing electricity use.",
       "Utility orders, data-centre demand, prices.",
       (5, 3, 3, 5)),

    C("XYL", "Xylem Inc.", "industrials", "Washington, D.C.", 2011,
       "Matthew Pine", "NYSE", 94.58, 0.22933, 2.32, 9.06,
       [0.05, 0.0513, 0.0525, 0.0537, 0.055], 0.1014, 0.1014, 0.085, 0.026,
       "Xylem is the largest company devoted to water. It makes pumps, treatment systems and "
       "smart meters that cities use to move, clean and measure water in more than 150 "
       "countries. It bought Evoqua, a water-treatment specialist, in 2023, which gave it a "
       "large service business in the United States.",
       [('Water infrastructure', 29), ('Applied water', 21), ('Measurement and control', 22), ('Water solutions and services', 28)],
       ["Old pipes and new pollutants need decades of investment.",
        "Chip factories and data centres need very clean water.",
        "It has been simplifying to raise margins."],
       ["City budgets are slow.",
        "China is weak and it is leaving some markets there.",
        "Meter orders are uneven."],
       "A long-term growth theme at a reset price.",
       "Orders, margins, data-centre water projects.",
       (4, 3, 5, 4)),

    C("LUV", "Southwest Airlines Co.", "industrials", "Dallas, Texas", 1967,
       "Robert Jordan", "NYSE", 42.18, 0.48957, 2.52, 31.55,
       [0.05, 0.045, 0.04, 0.035, 0.03], 0.01, 0.05, 0.105, 0.018,
       "Southwest carries more passengers within the United States than almost any airline. "
       "For 50 years it let bags fly free and did not assign seats. Under pressure from "
       "Elliott it has ended both and now sells extra legroom.",
       [('Passenger', 91), ('Loyalty and other', 9)],
       ["Charging for bags and seats adds billions of dollars a year.",
        "It has more cash than most airlines.",
        "New overnight flights use its aircraft better."],
       ["Loyal customers may leave now that it is like the others.",
        "It depends on late deliveries of the Boeing 737 Max 7.",
        "Fuel and wages."],
       "A big change that is starting to show in profits.",
       "Revenue from seats and bags, Boeing deliveries, fuel.",
       (3, 3, 4, 3)),

    C("JBHT", "J.B. Hunt Transport Services, Inc.", "industrials", "Lowell, Arkansas", 1961,
       "Shelley Simpson", "Nasdaq", 220.74, 0.09323, 1.45, 13.33,
       [0.065, 0.0625, 0.06, 0.0575, 0.055], 0.0825, 0.0825, 0.092, 0.023,
       "J.B. Hunt puts containers on trains for the long part of the journey and on lorries "
       "for the ends. It is the largest company in North America doing this, with over "
       "120,000 containers, mostly with the railway BNSF.",
       [('Intermodal', 50), ('Dedicated contract services', 28), ('Freight brokerage', 9), ('Final mile', 7), ('Truckload', 6)],
       ["Moving goods by train saves customers 10% to 25%.",
        "It has room for more freight without buying equipment.",
        "Costs have been cut by over $100 million."],
       ["Freight prices have been low for years.",
        "A Union Pacific and Norfolk Southern merger would create a rival route.",
        "Its brokerage arm has struggled."],
       "Ready for a recovery in freight.",
       "Intermodal prices, volumes, rail mergers.",
       (4, 3, 4, 4)),

    C("FTV", "Fortive Corporation", "industrials", "Everett, Washington", 2015,
       "Olumide Soroye", "NYSE", 64.46, 0.2977, 3.22, 4.4,
       [0.04, 0.0425, 0.045, 0.0475, 0.05], 0.2477, 0.2477, 0.086, 0.024,
       "Fortive makes the Fluke meters used by electricians everywhere, software for managing "
       "buildings and hospitals, and machines that sterilise surgical tools. It separated its "
       "electronics tester business as Ralliant in 2025.",
       [('Intelligent operating solutions', 69), ('Advanced healthcare solutions', 31)],
       ["About half of revenue repeats every year.",
        "It turns nearly all profit into cash.",
        "It is buying back a large part of its shares."],
       ["Healthcare customers are cautious.",
        "Growth has been slow.",
        "A smaller company with fewer options."],
       "A simpler company at a fair price.",
       "Organic growth, buybacks, Fluke demand.",
       (4, 3, 4, 5)),

    C("FDXF", "FedEx Freight Holding Company, Inc.", "industrials", "Memphis, Tennessee", 1982,
       "John Smith", "NYSE", 121.02, 0.14956, 4.29, 8.8,
       [0.025, 0.0325, 0.04, 0.0475, 0.055], 0.045, 0.1, 0.095, 0.023,
       "FedEx Freight is the largest carrier of part-loads in North America, with about 350 "
       "depots and 30,000 vehicles. FedEx made it an independent company on 1 June 2026. It "
       "charges by weight, distance and type of goods, and fills its lorries with freight "
       "from many customers at once.",
       [('Less-than-truckload freight', 95), ('Other', 5)],
       ["Its profit margin trails Old Dominion's by a wide gap, so there is a lot to gain.",
        "It now has its own sales team.",
        "The largest network in the industry."],
       ["It must build its own computer systems, which is costly.",
        "FedEx loaded it with debt before the split.",
        "Freight demand is weak."],
       "A classic spin-off: a big, average company with room to become a good one.",
       "Volumes, separation costs, margin target.",
       (3, 3, 3, 4)),

    C("NDSN", "Nordson Corporation", "industrials", "Westlake, Ohio", 1935,
       "Sundaram Nagarajan", "Nasdaq", 324.57, 0.05543, 1.71, 3.08,
       [0.055, 0.0537, 0.0525, 0.0513, 0.05], 0.243, 0.243, 0.085, 0.025,
       "Nordson makes machines that apply glue, sealant and coatings very precisely: on "
       "cereal boxes, phones, nappies and computer chips. It also makes parts for medical "
       "devices. Its machines are a small part of a factory's cost, but a poor seal or a "
       "wrong drop of glue can stop the whole line.",
       [('Industrial precision solutions', 47), ('Medical and fluid solutions', 30), ('Advanced technology solutions', 23)],
       ["More than half of revenue is spare parts and consumables.",
        "AI chips need its dispensing and inspection machines.",
        "62 years of dividend increases."],
       ["Electronics demand is cyclical.",
        "Car and packaging customers are slow.",
        "It depends on acquisitions for part of its growth."],
       "A small company with excellent margins.",
       "Semiconductor orders, medical recovery, acquisitions.",
       (5, 3, 4, 5)),

    C("ROL", "Rollins, Inc.", "industrials", "Atlanta, Georgia", 1948,
       "Jerry Gahlhoff", "NYSE", 37.21, 0.4781, 1.0, 3.99,
       [0.09, 0.085, 0.08, 0.075, 0.07], 0.1684, 0.1684, 0.083, 0.027,
       "Rollins kills termites, mosquitoes and mice for more than 2.8 million customers, "
       "mainly as Orkin. Most pay by subscription. The Rollins family still owns about 40%. "
       "Its technicians visit on a fixed schedule, so each extra customer on a street costs "
       "very little to serve.",
       [('Residential', 45), ('Commercial', 33), ('Termite', 21), ('Other', 1)],
       ["People do not stop paying for pest control in a recession.",
        "It buys dozens of local firms each year.",
        "It needs almost no capital."],
       ["The shares are always expensive.",
        "Bad weather delays the season.",
        "Rentokil, its main rival, is trying to recover customers."],
       "A wonderful business, priced as one.",
       "Organic growth, acquisitions, weather.",
       (5, 4, 4, 5)),

    C("SNA", "Snap-on Incorporated", "industrials", "Kenosha, Wisconsin", 1920,
       "Nicholas Pinchuk", "NYSE", 340.58, 0.05159, -0.36, 5.27,
       [0.03, 0.0312, 0.0325, 0.0338, 0.035], 0.203, 0.203, 0.087, 0.023,
       "Snap-on sells premium tools to car mechanics from about 4,700 vans that visit garages "
       "each week, and lends them the money to buy them. It also makes diagnostic computers. "
       "The people who drive the vans own their own small businesses and see the same "
       "mechanics every week.",
       [('Snap-on Tools', 36), ('Commercial and industrial', 26), ('Repair systems and information', 31), ('Financial services', 7)],
       ["Cars are older and more complicated to repair.",
        "Mechanics are loyal to its brand.",
        "More cash than debt."],
       ["Mechanics are avoiding large purchases.",
        "Young people are not joining the trade fast enough.",
        "Some customers struggle to repay loans."],
       "Dependable, profitable and unexciting.",
       "Tool sales, mechanics' confidence, credit losses.",
       (5, 2, 5, 5)),

    C("IEX", "IDEX Corporation", "industrials", "Northbrook, Illinois", 1987,
       "Eric Ashleman", "NYSE", 231.04, 0.07345, 1.18, 3.66,
       [0.05, 0.05, 0.05, 0.05, 0.05], 0.1823, 0.1823, 0.086, 0.025,
       "IDEX owns about 50 small companies that make precise parts, such as tiny pumps for "
       "medical machines and the Jaws of Life rescue tools used by firefighters. Its products "
       "are often designed into a customer's machine and then bought for as long as that "
       "machine is made.",
       [('Health and science technologies', 45), ('Fluid and metering technologies', 34), ('Fire, safety and diversified', 21)],
       ["Each product is a small but critical part of something larger.",
        "AI data centres and chips need its filters and valves.",
        "High margins."],
       ["Industrial demand has been flat for two years.",
        "City budgets affect fire equipment.",
        "Some acquisitions were expensive."],
       "A quality group waiting for faster growth.",
       "Organic orders, data-centre products, margins.",
       (5, 3, 4, 4)),

    C("LDOS", "Leidos Holdings, Inc.", "industrials", "Reston, Virginia", 1969,
       "Thomas Bell", "NYSE", 139.03, 0.12199, 5.93, 17.8,
       [0.05, 0.0475, 0.045, 0.0425, 0.04], 0.1101, 0.085, 0.087, 0.022,
       "Leidos is the largest technology contractor to the US government. It runs airport "
       "scanners, air-traffic systems, military networks and medical examinations for "
       "veterans. Most contracts last several years and many pay its costs plus a fee, so "
       "profits move slowly.",
       [('National security and digital', 43), ('Health and civil', 29), ('Defence systems', 12), ('Commercial and international', 16)],
       ["It fits the new government's priorities: border, air defence and air traffic.",
        "Medical examinations are very profitable.",
        "About twelve times earnings."],
       ["Government budgets and shutdowns.",
        "Contracts are being renegotiated.",
        "A large contract for veterans could be shared with others."],
       "Doing well despite fears about government cuts.",
       "Contract awards, veterans' examinations, defence budget.",
       (4, 3, 3, 4)),

    C("J", "Jacobs Solutions Inc.", "industrials", "Dallas, Texas", 1947,
       "Robert Pragada", "NYSE", 145.85, 0.11601, 2.87, 15.78,
       [0.07, 0.0663, 0.0625, 0.0588, 0.055], 0.0453, 0.06, 0.088, 0.023,
       "Jacobs designs water plants, airports, laboratories, chip factories and data centres. "
       "It has about 45,000 staff and took full ownership of the consultancy PA Consulting in "
       "2026. It works mainly as an adviser and designer and leaves the risk of construction "
       "to others.",
       [('Infrastructure and advanced facilities', 87), ('PA Consulting', 13)],
       ["Orders are at a record thanks to water, medicines and data centres.",
        "It is paid for its hours, so risk is low.",
        "Cleaner since it spun off its government business."],
       ["Public budgets in Britain and the US.",
        "AI could reduce hours of design work.",
        "It competes for scarce engineers."],
       "A solid engineering group with good demand.",
       "Order backlog, data-centre work, margins.",
       (4, 3, 4, 4)),

    C("CHRW", "C.H. Robinson Worldwide, Inc.", "industrials", "Eden Prairie, Minnesota", 1905,
       "Dave Bozeman", "Nasdaq", 143.14, 0.11597, 1.96, 18.22,
       [0.03, 0.0338, 0.0375, 0.0412, 0.045], 0.0285, 0.04, 0.092, 0.021,
       "C.H. Robinson is the largest freight broker in North America: it matches companies "
       "that need goods moved with lorry drivers who want work. Under Dave Bozeman it uses AI "
       "to quote and book loads, and has cut its staff by a third.",
       [('North American surface transportation', 71), ('Global forwarding', 18), ('Produce and other', 11)],
       ["Productivity has risen more than 40% since 2022.",
        "It is gaining share in a shrinking market.",
        "When freight recovers, profit should rise quickly."],
       ["New AI companies are trying to do the same.",
        "Rising lorry prices squeeze its margins at first.",
        "Freight demand is weak."],
       "An example of AI helping an old company.",
       "Productivity, market share, freight prices.",
       (4, 3, 4, 4)),

    C("ALLE", "Allegion plc", "industrials", "Dublin, Ireland", 2013,
       "John Stone", "NYSE", 181.35, 0.08431, 1.83, 4.39,
       [0.06, 0.0575, 0.055, 0.0525, 0.05], 0.1685, 0.1685, 0.086, 0.024,
       "Allegion makes locks and door equipment under names such as Schlage and Von Duprin. "
       "Schools, hospitals and offices rely on it for doors that open in an emergency and "
       "keep strangers out. Most of its sales replace or upgrade doors in buildings that "
       "already exist.",
       [('Americas', 78), ('International', 22)],
       ["Building codes and safety rules make its products necessary.",
        "Electronic locks sell for more than mechanical ones.",
        "High margins and steady cash."],
       ["Home sales are slow.",
        "Office construction is weak.",
        "Tariffs on metal."],
       "A reliable mid-sized company.",
       "Institutional demand, electronic locks, acquisitions.",
       (5, 3, 4, 5)),

    C("MAS", "Masco Corporation", "industrials", "Livonia, Michigan", 1929,
       "Jonathon Nudi", "NYSE", 77.47, 0.19272, 2.88, 7.67,
       [0.02, 0.0238, 0.0275, 0.0312, 0.035], 0.1356, 0.1356, 0.088, 0.02,
       "Masco sells Behr paint, only at Home Depot, and Delta and Hansgrohe taps and showers. "
       "Nine tenths of its sales go to repairing and improving existing homes. Paint and taps "
       "are among the cheapest ways to refresh a home, so demand holds up better than for "
       "larger projects.",
       [('Plumbing products', 67), ('Decorative architectural (paint)', 33)],
       ["Repair work is steadier than new building.",
        "Homes in America are old, and owners have a lot of equity.",
        "It returns nearly all its cash to shareholders."],
       ["People are not doing up their homes while rates are high.",
        "A third of paint sales depends on one customer.",
        "Tariffs on taps made in China."],
       "Cheap until home improvement picks up.",
       "Paint demand, tariffs, housing turnover.",
       (4, 2, 3, 4)),

    C("SWK", "Stanley Black & Decker, Inc.", "industrials", "New Britain, Connecticut", 1843,
       "Christopher Nelson", "NYSE", 99.47, 0.14869, 4.41, 15.22,
       [0.01, 0.0163, 0.0225, 0.0288, 0.035], 0.113, 0.113, 0.093, 0.018,
       "Stanley Black & Decker is the world's largest toolmaker, with DeWalt, Stanley and "
       "Craftsman. It is finishing a programme that has taken $2 billion out of its costs, "
       "and sold its aerospace fasteners business in 2026.",
       [('Tools and outdoor', 89), ('Engineered fastening', 11)],
       ["Profit margins have been rising for three years.",
        "DeWalt is still the favourite of professionals.",
        "Selling a business has cut debt."],
       ["Tariffs cost it hundreds of millions.",
        "Amateur builders are not buying tools.",
        "Milwaukee is a strong rival."],
       "A repair job that is nearly complete.",
       "Gross margin, tariffs, tool demand.",
       (3, 2, 3, 3)),

    C("GNRC", "Generac Holdings Inc.", "industrials", "Waukesha, Wisconsin", 1959,
       "Aaron Jagdfeld", "NYSE", 232.65, 0.05897, 1.02, 4.62,
       [0.13, 0.115, 0.1, 0.085, 0.07], 0.0897, 0.11, 0.105, 0.023,
       "Generac makes most of the standby generators found at American homes. It has now "
       "begun selling very large ones to data centres, a market that is short of supply. "
       "About 9,000 independent dealers sell and install its machines, a network that rivals "
       "have struggled to match.",
       [('Residential', 52), ('Commercial and industrial', 48)],
       ["Its new data-centre generators have a backlog worth hundreds of millions.",
        "Power cuts are more common.",
        "Only about 7% of US homes have a generator."],
       ["Sales depend on storms.",
        "Its solar and battery products lose money.",
        "Caterpillar and Cummins are much bigger in data centres."],
       "The data-centre business has changed the story.",
       "Data-centre orders, storm season, clean energy losses.",
       (4, 4, 4, 3)),

    C("TXT", "Textron Inc.", "industrials", "Providence, Rhode Island", 1923,
       "Lisa Atherton", "NYSE", 78.66, 0.16946, 2.6, 15.45,
       [0.045, 0.0425, 0.04, 0.0375, 0.035], 0.0524, 0.06, 0.089, 0.021,
       "Textron makes Cessna planes and Bell helicopters. The US Army chose Bell's tiltrotor "
       "to replace the Black Hawk, a contract that could run for decades. Lisa Atherton "
       "became chief executive in January 2026.",
       [('Textron Aviation', 42), ('Bell', 29), ('Textron Systems', 8), ('Industrial', 20), ('Finance and eAviation', 1)],
       ["The Army is speeding up its new aircraft.",
        "Business jets have long waiting lists.",
        "It buys back shares every year."],
       ["The first years of the Army contract earn little.",
        "Its golf cart and car-parts business is weak.",
        "Factories have struggled to deliver on time."],
       "Undervalued if the Army programme goes well.",
       "Army tiltrotor, jet deliveries, sale of the industrial arm.",
       (3, 3, 4, 3)),

    C("HII", "Huntington Ingalls Industries, Inc.", "industrials", "Newport News, Virginia", 1886,
       "Christopher Kastner", "NYSE", 308.5, 0.03942, 2.54, 13.53,
       [0.07, 0.0638, 0.0575, 0.0513, 0.045], 0.04, 0.065, 0.088, 0.022,
       "HII is the only company that builds American aircraft carriers and one of two that "
       "build nuclear submarines. Its Newport News shipyard has worked for the Navy since "
       "1886. Ships take up to ten years to build, so work signed today keeps the yards busy "
       "into the 2030s.",
       [('Newport News', 52), ('Ingalls', 24), ('Mission technologies', 24)],
       ["The Navy wants more ships and is paying for higher wages.",
        "A backlog of more than $55 billion.",
        "Nobody else can do its work."],
       ["There are not enough skilled welders.",
        "Old contracts signed before inflation earn little.",
        "One customer."],
       "Improving slowly after difficult years.",
       "Submarine contracts, hiring, shipbuilding budget.",
       (3, 3, 4, 3)),

    C("LII", "Lennox International Inc.", "industrials", "Richardson, Texas", 1895,
       "Alok Maskara", "NYSE", 345.82, 0.03421, 1.97, 5.3,
       [0.03, 0.035, 0.04, 0.045, 0.05], 0.1394, 0.1394, 0.09, 0.024,
       "Lennox makes air conditioners and heaters for homes and shops in North America. It "
       "sells directly to over 11,000 installers, which gives it better margins than rivals "
       "that use wholesalers. More than two thirds of its sales to homes replace an old unit "
       "that has broken down.",
       [('Home comfort solutions', 64), ('Building climate solutions', 36)],
       ["Old air conditioners must eventually be replaced.",
        "Very high returns on capital.",
        "Its commercial business is growing."],
       ["Families are repairing instead of replacing.",
        "Installers bought too much stock in 2025.",
        "New home building is weak."],
       "A first-class company at the bottom of its cycle.",
       "Replacement demand, stock levels, prices.",
       (5, 2, 3, 4)),

    C("PNR", "Pentair plc", "industrials", "London, United Kingdom", 1966,
       "John Stauch", "NYSE", 64.69, 0.15968, 1.41, 3.97,
       [0.03, 0.0312, 0.0325, 0.0338, 0.035], 0.1629, 0.1629, 0.088, 0.022,
       "Pentair makes swimming-pool pumps, filters and heaters, as well as water filters for "
       "homes and restaurants. It is run from Minnesota and registered in Ireland. A pool "
       "pump lasts about eight years, and a hot summer or a storm brings the replacement "
       "forward.",
       [('Pool', 37), ('Flow', 36), ('Water solutions', 27)],
       ["There are over five million pools in the US, and their equipment wears out.",
        "Margins have risen every year since 2022.",
        "Low debt."],
       ["Few new pools are being built.",
        "Higher prices have started to hurt demand.",
        "Weather affects sales."],
       "Efficient, with growth on pause.",
       "Pool demand, prices, margins.",
       (4, 2, 4, 4)),

    C("AOS", "A. O. Smith Corporation", "industrials", "Milwaukee, Wisconsin", 1874,
       "Stephen Shafer", "NYSE", 60.86, 0.13441, 0.48, 3.8,
       [0.025, 0.0263, 0.0275, 0.0287, 0.03], 0.1478, 0.1478, 0.087, 0.021,
       "A. O. Smith is the largest maker of water heaters and boilers in the United States. "
       "It also sells water heaters and purifiers in China and India. A water heater lasts "
       "about ten to thirteen years, and people replace a broken one the same day.",
       [('North America', 79), ('Rest of world', 21)],
       ["Nine in ten water heaters it sells replace a broken one.",
        "More than 30 years of dividend increases.",
        "Very low debt."],
       ["China has been shrinking for years.",
        "Steel prices and tariffs.",
        "Rules on efficiency keep changing."],
       "A simple, steady business.",
       "China review, steel costs, US replacement demand.",
       (4, 2, 5, 4)),


    # ============================== ENERGY ==============================

    C("TRGP", "Targa Resources Corp.", "energy", "Houston, Texas", 2005,
       "Matthew Meloy", "NYSE", 305.66, 0.21445, 19.45, 16.74,
       [0.05, 0.0475, 0.045, 0.0425, 0.04], 0.12, 0.19, 0.087, 0.02,
       "Targa collects natural gas from wells in the Permian Basin of Texas, separates the "
       "valuable liquids and ships them to its export terminal near Houston. It has grown "
       "faster than any other large pipeline company.",
       [('Gathering and processing', 42), ('Logistics and transportation', 58)],
       ["Permian wells produce more gas each year, whatever the oil price.",
        "Each barrel passes through several of its assets.",
        "Large projects are finishing, so cash flow will jump."],
       ["It depends on one region.",
        "Low oil prices would slow drilling.",
        "It is spending heavily until 2027."],
       "The growth company of the pipeline sector.",
       "Permian volumes, project completions, buybacks.",
       (4, 4, 3, 4)),

    C("OKE", "ONEOK, Inc.", "energy", "Tulsa, Oklahoma", 1906,
       "Pierce Norton", "NYSE", 89.74, 0.63049, 32.86, 39.37,
       [0.03, 0.03, 0.03, 0.03, 0.03], 0.0739, 0.095, 0.086, 0.018,
       "ONEOK moves natural gas liquids, crude oil and petrol through about 60,000 miles of "
       "pipeline from North Dakota to the Gulf Coast. It has bought Magellan, EnLink and "
       "Medallion since 2023. It is paid mostly by volume, so its income depends on how much "
       "is produced rather than on the oil price.",
       [('Natural gas liquids', 39), ('Refined products and crude', 34), ('Gas gathering and processing', 22), ('Gas pipelines', 5)],
       ["Its purchases can still save money by working together.",
        "A dividend yield near 5%.",
        "Data centres need gas, and it is building pipelines for them."],
       ["Drilling is slower in the Bakken and Oklahoma.",
        "High debt.",
        "The market is unsure it paid the right price for its deals."],
       "High income, average growth.",
       "Volumes, savings from mergers, debt.",
       (4, 3, 3, 4)),

    C("FANG", "Diamondback Energy, Inc.", "energy", "Midland, Texas", 2007,
       "Matthew Van't Hof", "Nasdaq", 169.85, 0.27919, 14.42, 14.3,
       [0.01, 0.0112, 0.0125, 0.0138, 0.015], 0.29, 0.25, 0.096, 0.012,
       "Diamondback pumps oil only in the Permian Basin and is one of the cheapest producers "
       "in the United States. It bought Endeavor, a large private neighbour, in 2024. Working "
       "in one area lets it share roads, pipes and crews between wells, which is why each one "
       "costs so little.",
       [('Oil', 80), ('Natural gas liquids', 14), ('Natural gas', 6)],
       ["It breaks even with oil below $40 a barrel.",
        "It has more than ten years of good places to drill.",
        "It returns at least half its free cash to shareholders."],
       ["Its income follows the oil price.",
        "All its wells are in one basin.",
        "The best sites will eventually run out."],
       "The benchmark for efficient US shale.",
       "Oil price, drilling plans, asset sales.",
       (4, 2, 4, 5)),

    C("BKR", "Baker Hughes Company", "energy", "Houston, Texas", 2016,
       "Lorenzo Simonelli", "Nasdaq", 47.2, 0.99301, 12.88, 28.74,
       [0.05, 0.0488, 0.0475, 0.0462, 0.045], 0.1124, 0.1124, 0.092, 0.022,
       "Baker Hughes makes turbines and compressors for liquefied gas plants and data "
       "centres, and provides services for oil wells. In 2026 it bought Chart Industries, a "
       "specialist in extreme cold, for $13.6 billion.",
       [('Oilfield services and equipment', 50), ('Industrial and energy technology', 50)],
       ["Orders for gas equipment and power turbines are at a record.",
        "Servicing its machines brings income for decades.",
        "Chart adds products for gas, hydrogen and data centres."],
       ["Oil companies are cutting spending.",
        "Chart is a large purchase to absorb.",
        "Gas export projects can be postponed."],
       "Now more of an industrial company than an oil one.",
       "Turbine orders, Chart integration, oil spending.",
       (4, 3, 4, 5)),

    C("DVN", "Devon Energy Corporation", "energy", "Houston, Texas", 1971,
       "Clay Gaspar", "NYSE", 40.93, 1.13975, 10.9, 26.5,
       [0.01, 0.0112, 0.0125, 0.0138, 0.015], 0.28, 0.2, 0.094, 0.012,
       "Devon merged with Coterra in 2026 to form one of the largest US oil and gas "
       "producers, with wells in the Permian, the Marcellus gas field in Pennsylvania, "
       "Oklahoma and North Dakota. It is now based in Houston.",
       [('Oil', 62), ('Natural gas', 20), ('Natural gas liquids', 18)],
       ["The merger should add $1 billion a year before tax.",
        "A better balance between oil and gas.",
        "About nine times earnings and strong cash flow."],
       ["Oil and gas prices are out of its control.",
        "Merging two companies takes time.",
        "It is selling its Eagle Ford fields to focus."],
       "Cheap, larger and more balanced.",
       "Merger savings, oil price, asset sales.",
       (4, 2, 4, 4)),

    C("EXE", "Expand Energy Corporation", "energy", "Houston, Texas", 1989,
       "Daniel Brown", "Nasdaq", 83.0, 0.23096, 3.07, 12.66,
       [0.03, 0.0287, 0.0275, 0.0263, 0.025], 0.2, 0.17, 0.094, 0.015,
       "Expand Energy is the largest producer of natural gas in the United States, formed "
       "when Chesapeake and Southwestern merged in 2024. Its fields in Louisiana are close to "
       "the export terminals on the Gulf Coast.",
       [('Haynesville', 42), ('North-east Appalachia', 35), ('South-west Appalachia', 23)],
       ["Gas exports and data centres are lifting demand.",
        "It can raise or cut production quickly as prices change.",
        "Low debt."],
       ["A warm winter can halve the gas price.",
        "Oil drilling produces cheap gas as a by-product.",
        "Its chief executive left suddenly in February 2026."],
       "The biggest bet on American natural gas.",
       "Gas price, new chief executive, export contracts.",
       (3, 3, 5, 4)),

    C("EQT.US", "EQT Corporation", "energy", "Canonsburg, Pennsylvania", 1888,
       "Toby Rice", "NYSE", 46.93, 0.62561, 5.47, 9.15,
       [0.03, 0.0287, 0.0275, 0.0263, 0.025], 0.33, 0.27, 0.093, 0.016,
       "EQT produces about 6% of all US natural gas from the Marcellus field in Pennsylvania "
       "and West Virginia, and owns the pipelines that carry it. Toby Rice took it over after "
       "a shareholder revolt in 2019. It is not related to Sweden's EQT, which also uses the "
       "ticker EQT.",
       [('Production', 82), ('Gathering', 12), ('Transmission', 6)],
       ["It has the lowest costs of any large gas producer.",
        "It is signing contracts to supply data centres directly.",
        "Owning pipelines protects it when prices fall."],
       ["Its income depends on the gas price.",
        "Pipelines out of the region are hard to build.",
        "Mild winters."],
       "The low-cost leader in gas.",
       "Gas price, data-centre deals, export plans.",
       (4, 3, 4, 5)),

    C("HAL", "Halliburton Company", "energy", "Houston, Texas", 1919,
       "Jeffrey Miller (Shannon Slocum from February 2027)", "NYSE", 29.4, 0.82721, 5.53, 22.48,
       [0.02, 0.0225, 0.025, 0.0275, 0.03], 0.0712, 0.09, 0.096, 0.017,
       "Halliburton helps oil companies drill and complete wells, and is the leader in "
       "hydraulic fracturing in North America. It has a new business providing electricity "
       "for data centres with VoltaGrid. When oil companies drill more, it hires crews and "
       "equipment quickly; when they stop, it feels the drop first.",
       [('Completion and production', 57), ('Drilling and evaluation', 43)],
       ["More than half of its work is now outside North America.",
        "Its electric fracturing fleets are in demand.",
        "Data-centre power could be a new source of growth."],
       ["US drilling has fallen.",
        "Oil companies push for lower prices.",
        "Saudi Arabia and Mexico have cut spending."],
       "Cheap while oil companies stay cautious.",
       "US drilling activity, international work, VoltaGrid contracts.",
       (3, 2, 4, 4)),

    C("APA", "APA Corporation", "energy", "Houston, Texas", 1954,
       "John Christmann", "Nasdaq", 40.28, 0.33565, 3.44, 8.57,
       [-0.02, -0.015, -0.01, -0.005, 0.0], 0.19, 0.17, 0.107, 0.008,
       "APA, formerly Apache, produces oil and gas in Texas, Egypt and the North Sea. It is "
       "developing a large offshore oil field in Suriname with TotalEnergies, due to start in "
       "2028. Cash from its older fields pays for the new one, along with dividends and "
       "buybacks.",
       [('United States', 45), ('Egypt', 43), ('North Sea', 12)],
       ["Suriname should bring a new source of oil.",
        "Egypt pays better prices for its gas.",
        "Debt and costs have come down quickly."],
       ["Egypt has been slow to pay in the past.",
        "The North Sea is expensive to close down.",
        "It has fewer good US sites than its peers."],
       "Low price, higher risk.",
       "Suriname progress, Egypt gas, oil price.",
       (3, 2, 3, 3)),

    C("TPL", "Texas Pacific Land Corporation", "energy", "Dallas, Texas", 1888,
       "Tyler Glover", "NYSE", 272.98, 0.06898, -0.35, 0.97,
       [0.12, 0.1075, 0.095, 0.0825, 0.07], 0.5, 0.52, 0.092, 0.026,
       "Texas Pacific Land owns about 880,000 acres in the Permian Basin, left over from a "
       "railway that went bankrupt in the 1880s. Oil companies pay it royalties and buy its "
       "water, and it is now talking to builders of data centres.",
       [('Oil and gas royalties', 52), ('Water sales and services', 36), ('Land and easements', 12)],
       ["It spends almost nothing: the oil companies do the drilling.",
        "Margins above 60%.",
        "Plenty of land, water and gas for data centres."],
       ["The shares are very expensive.",
        "Royalties move with oil and gas prices.",
        "Data-centre income is still a hope."],
       "A unique asset at a price that assumes a lot.",
       "Data-centre deals, Permian drilling, water business.",
       (5, 4, 5, 5)),

    C("FSLR", "First Solar, Inc.", "energy", "Phoenix, Arizona", 1999,
       "Mark Widmar", "Nasdaq", 149.51, 0.10748, -1.3, 5.01,
       [0.05, 0.05, 0.05, 0.05, 0.05], 0.12, 0.22, 0.108, 0.02,
       "First Solar is the largest American maker of solar panels. Its technology uses no "
       "Chinese silicon, and it has factories in Ohio, Alabama, Louisiana, Vietnam, Malaysia "
       "and India. Large solar farms are its main customers, and they order several years "
       "ahead.",
       [('Solar modules', 100)],
       ["US factories earn tax credits worth more than a billion dollars a year.",
        "Tariffs keep out cheaper Asian panels.",
        "More cash than debt."],
       ["The tax credits end after 2032 and could be cut sooner.",
        "It cut its sales forecast in October 2026 because customers are ordering slowly.",
        "Chinese technology is improving fast."],
       "Very profitable today; the argument is about how long it lasts.",
       "New orders, tax policy, tariffs.",
       (3, 3, 5, 4)),

    C("MLM", "Martin Marietta Materials, Inc.", "energy", "Raleigh, North Carolina", 1939,
       "Ward Nye", "NYSE", 545.24, 0.07112, 13.11, 7.21,
       [0.075, 0.07, 0.065, 0.06, 0.055], 0.135, 0.2, 0.086, 0.026,
       "Martin Marietta digs crushed stone, sand and gravel out of about 400 quarries, the "
       "basic ingredients of roads and foundations. In 2026 it swapped its cement plant in "
       "Texas for more quarries. Nearly all of what it digs is sold within about 50 miles of "
       "the quarry.",
       [('Aggregates', 84), ('Asphalt and paving', 11), ('Speciality products', 5)],
       ["New quarries are nearly impossible to get permission for.",
        "Stone is too heavy to ship far, so each quarry is a local monopoly.",
        "It has raised prices every year for decades."],
       ["Home building is weak.",
        "Federal road money must be renewed.",
        "The shares are expensive."],
       "A slow business with rare pricing power.",
       "Prices per ton, highway bill, data-centre construction.",
       (5, 3, 3, 5)),

    C("VMC", "Vulcan Materials Company", "energy", "Birmingham, Alabama", 1909,
       "Ronnie Pruitt", "NYSE", 276.44, 0.12835, 5.21, 8.01,
       [0.06, 0.0587, 0.0575, 0.0563, 0.055], 0.0975, 0.145, 0.085, 0.026,
       "Vulcan is the largest US producer of crushed stone, sand and gravel. It has enough "
       "rock in the ground for more than 60 years. Ronnie Pruitt became chief executive in "
       "January 2026. Stone is needed for every road, hospital and data centre, and there is "
       "no substitute for it.",
       [('Aggregates', 77), ('Asphalt', 16), ('Concrete', 7)],
       ["It earns more on each ton every year.",
        "States are spending record amounts on roads.",
        "Its quarries are near fast-growing southern cities."],
       ["Private building is slow.",
        "Rain and storms delay work.",
        "It is priced like a much faster-growing company."],
       "The leader in the most boring and dependable of industries.",
       "Prices, public construction, housing.",
       (5, 3, 3, 5)),

    C("STLD", "Steel Dynamics, Inc.", "energy", "Fort Wayne, Indiana", 1993,
       "Mark Millett", "Nasdaq", 214.01, 0.14224, 3.48, 22.22,
       [0.05, 0.0438, 0.0375, 0.0312, 0.025], 0.0491, 0.08, 0.099, 0.018,
       "Steel Dynamics melts scrap in electric furnaces to make steel, mostly for "
       "construction and cars. It has built a new aluminium plant in Mississippi to supply "
       "can makers and carmakers. It also owns the scrapyards that feed its furnaces and the "
       "workshops that turn its steel into joists and decks for buildings.",
       [('Steel', 70), ('Metals recycling', 10), ('Steel fabrication', 9), ('Aluminium', 7), ('Other', 4)],
       ["Tariffs of 50% protect US steel prices.",
        "The aluminium plant fills a national shortage.",
        "Its costs are among the lowest in the world."],
       ["Steel prices can fall quickly.",
        "Tariffs could be removed.",
        "The new plant is still learning."],
       "The best-run US steelmaker.",
       "Steel prices, aluminium start-up, tariffs.",
       (4, 3, 4, 5)),

    C("PPG", "PPG Industries, Inc.", "energy", "Pittsburgh, Pennsylvania", 1883,
       "Timothy Knavish", "NYSE", 115.92, 0.22093, 5.86, 16.42,
       [0.025, 0.0263, 0.0275, 0.0287, 0.03], 0.0859, 0.1, 0.085, 0.021,
       "PPG makes paint and coatings for aircraft, cars, ships, phones and buildings, in more "
       "than 70 countries. It sold its US house-paint shops in 2024. Paint is a small part of "
       "the cost of a plane or a car but has to work perfectly, so customers rarely switch to "
       "save a little.",
       [('Global architectural coatings', 24), ('Performance coatings', 34), ('Industrial coatings', 42)],
       ["Its aircraft coatings have a long order book.",
        "It is winning customers in car paint.",
        "Over 50 years of dividend increases."],
       ["Car production is flat.",
        "Europe is weak.",
        "Raw material costs rise with oil."],
       "Good business at a low price for its quality.",
       "Aerospace demand, car production, prices.",
       (4, 2, 4, 4)),

    C("DD", "DuPont de Nemours, Inc.", "energy", "Wilmington, Delaware", 1802,
       "Lori Koch", "NYSE", 154.17, 0.13252, 1.53, 7.06,
       [0.035, 0.0363, 0.0375, 0.0387, 0.04], 0.0803, 0.13, 0.086, 0.022,
       "DuPont is over 220 years old and much smaller than it used to be. After spinning off "
       "its electronics arm, Qnity, in November 2025 and selling Kevlar in 2026, it focuses "
       "on water filters, medical packaging and building materials.",
       [('Healthcare and water technologies', 46), ('Diversified industrials', 54)],
       ["Its water filters are leaders in desalination.",
        "Healthcare packaging grows steadily.",
        "Debt is low after the split."],
       ["Old liabilities for PFAS chemicals remain.",
        "Construction is slow.",
        "It has been reorganised many times."],
       "A simpler company that must show it can grow.",
       "Organic growth, buybacks, PFAS cases.",
       (3, 3, 4, 4)),

    C("IFF", "International Flavors & Fragrances Inc.", "energy", "New York, New York", 1833,
       "Jon Erik Fyrwald", "NYSE", 79.3, 0.25044, 5.71, 10.78,
       [0.01, 0.0175, 0.025, 0.0325, 0.04], 0.0503, 0.1, 0.086, 0.021,
       "IFF creates the taste of drinks and snacks and the smell of perfumes and detergents. "
       "In May 2026 it agreed to sell its food ingredients business to the private equity "
       "firm CVC for $4.3 billion, to repair the damage from an expensive merger with a "
       "DuPont division in 2021.",
       [('Taste', 24), ('Food ingredients', 30), ('Health and biosciences', 21), ('Scent', 25)],
       ["Fragrance and flavour recipes rarely change once chosen.",
        "Debt has fallen by more than half.",
        "Margins are rising under Jon Fyrwald."],
       ["Big food companies are selling less.",
        "Selling a third of the company is complicated.",
        "Tariffs on natural ingredients."],
       "Recovering well from past mistakes.",
       "Food ingredients sale, volumes, margins.",
       (4, 2, 3, 3)),

    C("LYB", "LyondellBasell Industries N.V.", "energy", "Rotterdam, Netherlands", 1955,
       "Peter Vanacker", "NYSE", 46.99, 0.32326, 10.24, 31.19,
       [-0.01, -0.0037, 0.0025, 0.0088, 0.015], 0.045, 0.065, 0.099, 0.01,
       "LyondellBasell makes plastics such as polyethylene and polypropylene, used in "
       "packaging, pipes and cars. It is selling European plants and halved its dividend in "
       "2026 to save cash. Its profit depends on the gap between the price of plastic and the "
       "price of the oil or gas it is made from.",
       [('Olefins and polyolefins Americas', 35), ('Olefins and polyolefins Europe and Asia', 27), ('Intermediates and derivatives', 29), ('Other', 9)],
       ["It uses cheap American gas as raw material.",
        "It has cut costs by more than $1 billion.",
        "When the cycle turns, profits can multiply."],
       ["China has built far too many plastics plants.",
        "The downturn is the longest in decades.",
        "It may have to cut the dividend again."],
       "A bet on a recovery that keeps being delayed.",
       "Plastic prices, plant closures, cash flow.",
       (3, 1, 3, 3)),

    C("DOW", "Dow Inc.", "energy", "Midland, Michigan", 1897,
       "Karen Carter", "NYSE", 25.62, 0.72678, 13.28, 42.61,
       [0.0, 0.005, 0.01, 0.015, 0.02], 0.03, 0.055, 0.096, 0.012,
       "Dow makes plastics, silicones and other basic chemicals for packaging, building and "
       "consumer goods. Karen Carter became chief executive in 2026. It is closing plants in "
       "Europe and has delayed its largest project in Canada.",
       [('Packaging and speciality plastics', 51), ('Industrial intermediates', 28), ('Performance materials and coatings', 21)],
       ["Rival plants in Europe and Asia are closing.",
        "Costs are being cut by about $2 billion.",
        "Low-cost gas in America and Canada."],
       ["The industry has too much capacity.",
        "It halved its dividend in 2025.",
        "Weak demand from builders and carmakers."],
       "At the bottom of the cycle, with no clear date for a recovery.",
       "Plastic margins, plant closures, Canadian project.",
       (3, 1, 3, 3)),

    C("CF", "CF Industries Holdings, Inc.", "energy", "Northbrook, Illinois", 1946,
       "Christopher Bohn", "NYSE", 108.95, 0.14631, 1.13, 7.74,
       [-0.04, -0.0275, -0.015, -0.0025, 0.01], 0.22, 0.18, 0.095, 0.01,
       "CF is the world's largest producer of ammonia, the basis of nitrogen fertiliser. It "
       "makes it in the United States from cheap natural gas, while rivals in Europe and Asia "
       "pay far more. It can sell to farmers in spring and to industry all year, and stores "
       "its product in its own terminals along the rivers.",
       [('Ammonia', 32), ('Granular urea', 26), ('UAN', 29), ('Other', 13)],
       ["Its costs are among the lowest in the world.",
        "Capturing carbon at its plants earns tax credits.",
        "It has bought back a large part of its shares."],
       ["Profits depend on the gap between US and foreign gas prices.",
        "New ammonia plants are being built.",
        "Farmers have less money to spend."],
       "A cash generator at the mercy of fertiliser prices.",
       "Nitrogen prices, gas costs, Blue Point plant.",
       (3, 1, 4, 5)),

    C("MOS", "The Mosaic Company", "energy", "Tampa, Florida", 1987,
       "Bruce Bodine", "NYSE", 21.41, 0.31808, 5.79, 12.25,
       [-0.01, -0.0025, 0.005, 0.0125, 0.02], 0.015, 0.055, 0.103, 0.01,
       "Mosaic mines phosphate in Florida and potash in Canada, two minerals that crops "
       "cannot do without. It also has a large fertiliser business in Brazil. It is one of "
       "only a handful of companies able to supply both minerals on a large scale.",
       [('Phosphate', 38), ('Potash', 21), ('Mosaic Fertilizantes (Brazil)', 41)],
       ["The shares trade at about half of book value.",
        "Phosphate supply is limited worldwide.",
        "It is selling mines and land it does not need."],
       ["Its Florida plants keep breaking down.",
        "Farmers find phosphate too expensive.",
        "Sulphur, a key ingredient, has soared in price."],
       "Very cheap, because operations have been poor.",
       "Phosphate output, sulphur cost, Brazil.",
       (2, 2, 2, 2)),

    C("ALB", "Albemarle Corporation", "energy", "Charlotte, North Carolina", 1887,
       "Kent Masters (Ragnar Udd from February 2027)", "NYSE", 81.28, 0.11799, 0.15, 6.15,
       [0.06, 0.0575, 0.055, 0.0525, 0.05], 0.13, 0.16, 0.11, 0.018,
       "Albemarle is the largest lithium producer in the world, with mines in Chile and "
       "Australia. Lithium is essential for electric cars and for the large batteries that "
       "store solar power. It cut its costs sharply when prices fell and has kept the largest "
       "and cheapest deposits.",
       [('Energy storage (lithium)', 66), ('Specialities', 26), ('Ketjen (catalysts)', 8)],
       ["Demand for grid batteries is growing much faster than expected.",
        "It cut spending by more than half during the slump.",
        "Its Chilean brine is some of the cheapest lithium anywhere."],
       ["Lithium prices have swung by 90% before.",
        "China can add supply quickly.",
        "New batteries made of sodium."],
       "The way to bet on lithium, with all the volatility that brings.",
       "Lithium price, battery demand, Chinese supply.",
       (3, 3, 4, 4)),

    C("BALL", "Ball Corporation", "energy", "Westminster, Colorado", 1880,
       "Ron Lewis", "NYSE", 62.34, 0.26035, 7.08, 14.33,
       [0.045, 0.0425, 0.04, 0.0375, 0.035], 0.0577, 0.085, 0.082, 0.02,
       "Ball is the largest maker of aluminium drink cans in the world, over 100 billion a "
       "year. It sold its space business in 2024 to concentrate on cans. Ron Lewis became "
       "chief executive in late 2025. It has plants close to the drinks factories it "
       "supplies, because shipping empty cans is like shipping air.",
       [('North and Central America', 47), ('EMEA', 30), ('South America', 16), ('Other', 7)],
       ["Drinks companies prefer cans to plastic because they are recycled.",
        "Contracts pass on the price of aluminium.",
        "It is buying back a lot of shares."],
       ["Tariffs have doubled the cost of aluminium in the US.",
        "Americans are drinking less beer.",
        "A few drinks companies are most of its sales."],
       "Steady growth at a fair price.",
       "Can volumes, aluminium price, buybacks.",
       (4, 3, 3, 4)),

    C("AMCR", "Amcor plc", "energy", "Zurich, Switzerland", 1926,
       "Peter Konieczny", "NYSE", 40.55, 0.4619, 13.96, 23.89,
       [0.02, 0.0213, 0.0225, 0.0238, 0.025], 0.055, 0.085, 0.08, 0.017,
       "Amcor makes flexible packaging, bottles and caps for food, medicines and drinks. In "
       "April 2025 it merged with Berry Global, making it one of the largest packaging "
       "companies in the world. Many of its contracts pass the cost of plastic and aluminium "
       "on to customers.",
       [('Global flexible packaging', 57), ('Global rigid packaging', 43)],
       ["The merger should save $650 million by 2028.",
        "People need packaged food in any economy.",
        "A dividend yield near 6%."],
       ["Food companies are selling fewer packs.",
        "Debt rose with the merger.",
        "Rules against plastic are getting stricter."],
       "High income while it proves the merger works.",
       "Merger savings, volumes, asset sales.",
       (3, 2, 2, 4)),

    C("PKG", "Packaging Corporation of America", "energy", "Lake Forest, Illinois", 1867,
       "Mark Kowlzan", "NYSE", 228.61, 0.08858, 3.81, 9.82,
       [0.05, 0.045, 0.04, 0.035, 0.03], 0.0756, 0.1, 0.087, 0.02,
       "Packaging Corporation makes cardboard boxes for American farms and factories. It is "
       "known for running its mills better than anyone else and for looking after many small "
       "customers. It makes nearly all the paper it needs in its own mills, so it can fill "
       "urgent orders that others cannot.",
       [('Packaging', 92), ('Paper', 8)],
       ["Highest margins in the industry.",
        "Rivals are closing old mills, which tightens supply.",
        "The purchase of Greif's box business adds volume."],
       ["Fewer boxes are being shipped than in 2021.",
        "Prices follow the economy.",
        "Shares cost more than its rivals'."],
       "The best operator in a mature industry.",
       "Box volumes, price rises, Greif integration.",
       (4, 2, 4, 5)),

    C("IP", "International Paper Company", "energy", "Memphis, Tennessee", 1898,
       "Andrew Silvernail", "NYSE", 29.15, 0.52967, 9.54, 24.18,
       [0.0, 0.0063, 0.0125, 0.0188, 0.025], 0.01, 0.075, 0.093, 0.017,
       "International Paper is one of the largest makers of cardboard boxes in the world. It "
       "bought Britain's DS Smith in 2025 and now plans to separate its European business "
       "again. Andy Silvernail is closing mills and simplifying the group.",
       [('Packaging Solutions North America', 62), ('Packaging Solutions EMEA', 38)],
       ["Closing old mills should lift profits a great deal.",
        "It plans to become two focused companies.",
        "A dividend yield above 6%."],
       ["The turnaround has cost more than planned.",
        "European demand is poor.",
        "Free cash flow barely covers the dividend."],
       "A long repair job; patience required.",
       "Separation, cost savings, box demand.",
       (3, 2, 3, 3)),

    C("SW", "Smurfit Westrock Plc", "energy", "Dublin, Ireland", 1934,
       "Tony Smurfit", "NYSE", 38.15, 0.52372, 13.48, 31.33,
       [0.015, 0.0187, 0.0225, 0.0262, 0.03], 0.04, 0.08, 0.09, 0.018,
       "Smurfit Westrock was formed in 2024 when Ireland's Smurfit Kappa bought America's "
       "WestRock. It makes cardboard and packaging in 40 countries. Tony Smurfit's family "
       "founded the Irish company in 1934. It makes its own paper and turns it into boxes "
       "near its customers, because boxes are too bulky to ship far.",
       [('North America', 58), ('Europe, Middle East and Africa', 35), ('Latin America', 7)],
       ["Smurfit's careful methods are being applied to WestRock's weaker factories.",
        "Growing business in Latin America.",
        "A target of $7 billion of yearly profit by 2030."],
       ["Demand for boxes is soft on both continents.",
        "It must keep investing in old mills.",
        "It has been closing plants."],
       "Good managers with a large task.",
       "Profit targets, box prices, mill closures.",
       (4, 3, 3, 4)),

    C("AVY", "Avery Dennison Corporation", "energy", "Mentor, Ohio", 1935,
       "Deon Stander", "NYSE", 173.48, 0.07551, 3.3, 9.36,
       [0.045, 0.0437, 0.0425, 0.0413, 0.04], 0.1111, 0.1111, 0.086, 0.021,
       "Avery Dennison makes the materials for sticky labels and the tiny radio tags that let "
       "shops track clothes and food. Walmart and Kroger are starting to put its tags on "
       "fresh food. Its tags let a shop know exactly what is on its shelves without counting.",
       [('Materials', 69), ('Solutions (tags and labels)', 31)],
       ["Radio tags on food could be a far larger market than clothes.",
        "Labels are needed on everything people buy.",
        "Steady cash flow."],
       ["Clothing sales have been hurt by tariffs.",
        "Growth in labels is slow.",
        "Tag adoption has taken longer than hoped."],
       "A dependable company with an interesting option.",
       "Food tagging, clothing demand, volumes.",
       (4, 3, 4, 4)),

    C("VYLR", "Vylor Inc.", "energy", "Johnston, Iowa", 2026,
       "Chuck Magro", "NYSE", 66.88, 0.66731, 2.5, 10.6,
       [0.04, 0.0413, 0.0425, 0.0437, 0.045], 0.13, 0.18, 0.084, 0.024,
       "Vylor is one of the world's two leading seed companies, best known for Pioneer corn "
       "and soybeans. It was separated from Corteva on 1 October 2026. It develops seeds that "
       "resist drought, insects and weedkillers.",
       [('Corn seed', 67), ('Soybean seed', 20), ('Other seeds and licences', 13)],
       ["Farmers pay more for seeds that yield more, even in bad years.",
        "It has moved from paying royalties to receiving them.",
        "New hybrid wheat and gene-edited crops."],
       ["US farmers' incomes are low.",
        "Governments may restrict new breeding methods.",
        "As a new company it has a short history."],
       "A top seed business that now stands alone.",
       "First results as an independent company, seed prices, royalties.",
       (5, 3, 4, 4)),

]
