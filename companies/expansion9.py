"""Expansion coverage, part nine: the rest of the S&P 500 (December 2026), 1 of 3.

Real estate, US utilities and financials. With parts ten and eleven this adds
the 231 S&P 500 companies the library did not have, so every company in the
index is now covered.

Real estate. A property trust writes off its buildings every year although
they mostly keep their value, so reported profit says little. The margin used
here is adjusted funds from operations (AFFO): the cash left after interest
and the upkeep of the buildings. The figures are estimates for 2026 from
company guidance and analyst coverage. Growth is only what the existing buildings
and retained cash can deliver: trusts also grow by selling new shares to buy more,
which a value per share must not count for free.

Utilities. A regulated utility spends more than it earns for decades because
the regulator lets it earn a set return on what it builds. Free cash flow is
negative and means nothing, so the regulated ones are valued on book value and
return on equity (bank_inputs.py, kind "utility").

Prices are the close of 22 December 2026. Revenue, cash flow, debt and share
counts come from each company's latest filings through stockanalysis.com.

Three tickers were already taken by foreign companies: DTE.US is DTE Energy
(DTE is Deutsche Telekom), RKT.US is Rocket (RKT is Reckitt) and EQT.US is the
gas producer EQT (EQT is the Swedish investment firm).
"""
from companies.schema import C

EXPANSION9 = [

    # ============================== REALESTATE ==============================

    C("WELL", "Welltower Inc.", "realestate", "Toledo, Ohio", 1970,
       "Shankh Mitra", "NYSE", 253.47, 0.73362, 18.92, 13.79,
       [0.11, 0.0963, 0.0825, 0.0688, 0.055], 0.2979, 0.3479, 0.072, 0.03,
       "Welltower is the largest US landlord by market value. It owns more than 2,000 senior "
       "housing communities, plus outpatient clinics and care homes, in the United States, "
       "Canada and the United Kingdom. In most of its senior housing it shares directly in "
       "the profits rather than collecting a fixed rent, so rising occupancy flows straight "
       "to its cash flow.",
       [('Senior housing (operating)', 78), ('Outpatient medical', 9), ('Senior housing (leased)', 7), ('Long-term care', 6)],
       ["The number of Americans over 80 is growing fast while very little senior housing is "
        "being built.",
        "Occupancy and room rates have been rising together, which lifts profit much faster "
        "than revenue.",
        "A proven record of buying buildings below replacement cost."],
       ["The shares price in many more years of double-digit growth.",
        "Operating the buildings means carrying wage and insurance inflation.",
        "Growth depends on issuing new shares at a high price to buy more property."],
       "Widely seen as the best growth story in real estate; the debate is entirely about the "
       "price.",
       "Senior housing occupancy, same-store income growth, acquisitions, guidance for 2027.",
       (5, 5, 4, 4)),

    C("PLD", "Prologis, Inc.", "realestate", "San Francisco, California", 1983,
       "Daniel Letter", "NYSE", 128.86, 0.96997, 34.56, 9.89,
       [0.055, 0.0525, 0.05, 0.0475, 0.045], 0.4904, 0.5004, 0.073, 0.028,
       "Prologis is the world's biggest owner of warehouses, with about 1.3 billion square "
       "feet near ports, airports and large cities in 20 countries. Amazon, FedEx, DHL and "
       "Home Depot are among its tenants. It also manages property funds for outside "
       "investors and is converting some sites into data centres.",
       [('Rental income', 88), ('Fund management and development fees', 12)],
       ["Leases signed years ago are well below today's market rents, so renewals bring "
        "built-in increases.",
        "Land it already owns, close to power, can become data centres worth far more than "
        "sheds.",
        "The scale and location of its buildings cannot be copied."],
       ["Warehouse vacancy rose after the 2021-22 building boom.",
        "Demand follows trade and consumer spending, so tariffs matter.",
        "Development profits come and go with the cycle."],
       "Regarded as the blue chip of industrial property, with data centres as the new source "
       "of upside.",
       "Leasing volumes, market rents, vacancy, data-centre conversions.",
       (5, 4, 5, 4)),

    C("EQIX", "Equinix, Inc.", "realestate", "Redwood City, California", 1998,
       "Adaire Fox-Martin", "Nasdaq", 1054.31, 0.09898, 22.72, 10.15,
       [0.07, 0.0663, 0.0625, 0.0588, 0.055], 0.4096, 0.4196, 0.078, 0.032,
       "Equinix runs more than 270 data centres in over 70 cities. What sets it apart is "
       "interconnection: thousands of networks, cloud providers and companies meet inside its "
       "buildings and plug directly into one another. That makes a cabinet at Equinix more "
       "valuable, and harder to leave, than ordinary data-centre space.",
       [('Recurring colocation', 70), ('Interconnection', 19), ('Managed and other recurring', 5), ('Non-recurring', 6)],
       ["Customers pay for being next to each other, which keeps prices firm and turnover "
        "low.",
        "AI systems that answer users need to sit close to them, in exactly these cities.",
        "Pricing and revenue per cabinet have risen steadily for years."],
       ["Building new capacity for AI is expensive and holds back cash flow for now.",
        "Power supply is short in several key markets.",
        "The largest cloud companies build most of their own space."],
       "Seen as the highest-quality data-centre landlord, though investors debate how much AI "
       "growth reaches it.",
       "Bookings, cabinet growth, xScale openings, cash flow per share.",
       (5, 4, 4, 5)),

    C("AMT", "American Tower Corporation", "realestate", "Boston, Massachusetts", 1995,
       "Steven Vondran", "NYSE", 198.26, 0.46378, 35.56, 11.01,
       [0.04, 0.0387, 0.0375, 0.0363, 0.035], 0.4591, 0.4691, 0.072, 0.025,
       "American Tower owns or operates close to 150,000 phone towers and sites across the "
       "Americas, Europe and Africa, and the CoreSite data-centre business in the United "
       "States. Phone companies rent space on the towers under long contracts, usually with "
       "annual price rises. A second or third tenant on the same tower costs it almost "
       "nothing to serve.",
       [('US and Canada towers', 47), ('International towers', 42), ('Data centres', 10), ('Services', 1)],
       ["Long contracts with built-in price increases make revenue unusually predictable.",
        "Growing mobile data use keeps carriers adding equipment.",
        "CoreSite is growing at double-digit rates on AI and cloud demand."],
       ["EchoStar's retreat from building its own network removes a tenant.",
        "About a third of rent comes in foreign currencies.",
        "High debt makes it sensitive to interest rates."],
       "Viewed as a dependable compounder whose growth has slowed; valuation is back near its "
       "lows of the past decade.",
       "US leasing activity, EchoStar contract dispute, CoreSite growth, currency moves.",
       (5, 3, 3, 5)),

    C("SPG", "Simon Property Group, Inc.", "realestate", "Indianapolis, Indiana", 1960,
       "Eli Simon", "NYSE", 221.65, 0.37821, 28.42, 6.94,
       [0.03, 0.0287, 0.0275, 0.0263, 0.025], 0.6158, 0.6258, 0.078, 0.022,
       "Simon is the largest owner of shopping malls and outlet centres in the United States, "
       "with about 250 properties including The Forum Shops and Woodbury Common. It took full "
       "ownership of its rival Taubman in late 2025. Eli Simon runs the company his family "
       "founded, after the death of longtime chief executive David Simon in 2026.",
       [('Minimum rent', 58), ('Expense recovery and other lease income', 32), ('Percentage rent and other', 10)],
       ["The best malls are full, and weaker ones have closed, so tenants have few "
        "alternatives.",
        "Rents are rising on both new and renewed leases.",
        "One of the strongest balance sheets in real estate funds its own redevelopment."],
       ["Online shopping and department-store closures remain a slow drag.",
        "A consumer recession would hit tenants quickly.",
        "Leadership has passed to a new generation."],
       "Respected as the dominant mall owner; opinion is split on how fast rents can keep "
       "rising.",
       "Occupancy, rent spreads, tenant sales per square foot, redevelopment openings.",
       (4, 3, 4, 4)),

    C("DLR", "Digital Realty Trust, Inc.", "realestate", "Austin, Texas", 2004,
       "Andrew Power", "NYSE", 172.85, 0.38496, 19.89, 7.06,
       [0.065, 0.0612, 0.0575, 0.0538, 0.05], 0.3817, 0.3917, 0.077, 0.03,
       "Digital Realty owns about 300 data centres on six continents. It serves two markets: "
       "very large blocks of space leased to cloud companies, and smaller cabinets for "
       "businesses that want to connect to many networks. It also runs private funds that let "
       "outside investors pay for much of its new construction.",
       [('Colocation and interconnection', 40), ('Hyperscale leases', 52), ('Fees and other', 8)],
       ["A record backlog of signed leases has yet to start paying rent.",
        "Old leases are being renewed at sharply higher prices.",
        "It holds land and power in markets where both are scarce."],
       ["A handful of cloud giants make up a large share of rent.",
        "Building at this scale needs constant outside capital.",
        "If AI spending slows, new supply could outrun demand."],
       "Considered a direct way to own AI infrastructure through real estate, with growth "
       "finally picking up.",
       "New leasing, backlog commencements, renewal spreads, fund launches.",
       (4, 4, 3, 4)),

    C("PSA", "Public Storage", "realestate", "Frisco, Texas", 1972,
       "Tom Boyle", "NYSE", 324.05, 0.1942, 11.63, 5.04,
       [0.03, 0.03, 0.03, 0.03, 0.03], 0.5972, 0.6072, 0.071, 0.026,
       "Public Storage created the modern self-storage business and is its largest operator, "
       "with more than 3,500 facilities in 40 states. In 2026 it absorbed National Storage "
       "Affiliates, a rival with about 1,000 sites. Tenants rent month to month, stay longer "
       "than they expect and rarely leave over a price increase.",
       [('Self-storage rent', 93), ('Tenant insurance and other', 7)],
       ["Buildings need few staff and little upkeep, so margins are among the best in "
        "property.",
        "The National Storage deal adds sites where its brand and pricing tools can lift "
        "rents.",
        "Very little debt for a property company."],
       ["Demand depends on people moving home, and housing turnover is still low.",
        "New customers are being signed at lower rates than those leaving.",
        "Some cities limit how fast rents can rise after emergencies."],
       "Respected operator waiting for the housing market to thaw.",
       "Move-in rates, occupancy, integration of National Storage, housing turnover.",
       (5, 3, 5, 4)),

    C("O", "Realty Income Corporation", "realestate", "San Diego, California", 1969,
       "Sumit Roy", "NYSE", 58.14, 0.95373, 31.71, 6.22,
       [0.02, 0.02, 0.02, 0.02, 0.02], 0.6747, 0.6847, 0.068, 0.02,
       "Realty Income owns more than 15,500 single-tenant buildings, mostly shops such as "
       "convenience stores, grocers and dollar stores, across the United States and Europe. "
       "Tenants sign leases of ten years or more and pay taxes, insurance and repairs "
       "themselves. The company pays its dividend every month and has raised it for over 30 "
       "years.",
       [('Retail', 79), ('Industrial', 15), ('Gaming and other', 6)],
       ["Rent is spread across more than 1,600 tenants, many selling everyday necessities.",
        "Long leases with annual increases make cash flow easy to forecast.",
        "A low cost of capital lets it buy buildings that smaller rivals cannot."],
       ["It must keep buying billions of dollars of property to grow, because rent rises only "
        "about 1.5% a year.",
        "Rising interest rates hurt both its costs and its share price.",
        "Weak pharmacies and dollar stores are among its tenants."],
       "Owned for its income; few expect fast growth.",
       "Investment volume and yields, tenant health, private fund, interest rates.",
       (4, 2, 4, 5)),

    C("VMRK", "Vivmark Residential", "realestate", "Chicago, Illinois", 2026,
       "Benjamin Schall", "NYSE", 65.72, 0.7875, 16.6, 6.2,
       [0.025, 0.0263, 0.0275, 0.0287, 0.03], 0.4509, 0.4609, 0.069, 0.027,
       "Vivmark is the largest publicly traded apartment owner in the United States. It was "
       "formed on 17 August 2026 by the merger of Equity Residential and AvalonBay, and owns "
       "or has stakes in more than 184,000 apartments in Boston, New York, Washington, "
       "Seattle, California and a growing number of Sun Belt cities, with about 11,000 more "
       "under construction.",
       [('Coastal apartments', 87), ('Expansion markets', 13)],
       ["Buying a home in its cities costs far more than renting one of its flats.",
        "Few new apartments are being started, so supply will tighten in 2027 and 2028.",
        "The merger should save about $135 million a year."],
       ["Rent control and tenant laws keep returning to the ballot in its main states.",
        "Tech and government job cuts hit Seattle, San Francisco and Washington.",
        "Merging two large companies is distracting."],
       "A new company with familiar buildings; investors want to see the merger savings "
       "arrive.",
       "Same-store rent growth, merger savings, 2027 guidance, new supply.",
       (4, 3, 4, 4)),

    C("VTR", "Ventas, Inc.", "realestate", "Chicago, Illinois", 1983,
       "Debra Cafaro", "NYSE", 89.71, 0.53227, 12.72, 6.42,
       [0.08, 0.0713, 0.0625, 0.0537, 0.045], 0.2819, 0.2919, 0.074, 0.028,
       "Ventas owns about 1,400 healthcare properties. More than half its income now comes "
       "from senior housing that it runs through partners and shares the profit from; the "
       "rest is outpatient clinics, research buildings and leased care homes. Debra Cafaro "
       "has led it since 1999.",
       [('Senior housing (operating)', 76), ('Outpatient medical and research', 15), ('Leased properties', 9)],
       ["Senior housing occupancy still has room to climb, and each new resident is highly "
        "profitable.",
        "Large leases are being converted into profit-sharing arrangements at the right "
        "moment.",
        "It is buying more senior housing every quarter."],
       ["It carries more debt than Welltower, its larger rival.",
        "Research buildings are oversupplied.",
        "Labour shortages could squeeze margins."],
       "Seen as the second-best way to own the ageing-population theme, at a lower price than "
       "Welltower.",
       "Occupancy, same-store senior housing income, acquisition pace.",
       (4, 4, 3, 4)),

    C("CCI", "Crown Castle Inc.", "realestate", "Houston, Texas", 1994,
       "Christian Hillabrant", "NYSE", 90.03, 0.42552, 17.39, 4.08,
       [0.02, 0.0225, 0.025, 0.0275, 0.03], 0.4641, 0.4741, 0.071, 0.022,
       "Crown Castle owns about 40,000 phone towers, all in the United States. In 2026 it "
       "completed the sale of its fibre and small-cell networks for $8.5 billion, used the "
       "money to cut debt and buy back shares, and is now a pure tower company with one "
       "simple job: renting space to AT&T, T-Mobile and Verizon.",
       [('Site rental', 95), ('Services', 5)],
       ["Focused on one country and one product after selling fibre.",
        "Costs are being cut and debt has fallen sharply.",
        "Contracts with the three big carriers run for years."],
       ["EchoStar has stopped paying for sites it no longer needs, and the two are in "
        "dispute.",
        "Leftover Sprint contracts are still being cancelled.",
        "The dividend was cut in 2025."],
       "A turnaround that has become simpler to own but still has to show growth.",
       "EchoStar dispute, organic tower growth, buybacks, cost savings.",
       (4, 2, 3, 4)),

    C("EXR", "Extra Space Storage Inc.", "realestate", "Salt Lake City, Utah", 1977,
       "Joseph Margolis", "NYSE", 155.89, 0.2181, 13.71, 3.51,
       [0.025, 0.0263, 0.0275, 0.0287, 0.03], 0.4909, 0.5009, 0.072, 0.026,
       "Extra Space operates more self-storage sites than anyone else in the United States, "
       "over 4,000. It owns about half and manages the rest for other owners, who pay it a "
       "fee and often sell to it later. It bought rival Life Storage in 2023.",
       [('Self-storage rent', 86), ('Tenant reinsurance', 10), ('Management fees', 4)],
       ["Managing other people's sites brings in fees, data and first refusal on purchases.",
        "Its pricing software is considered the best in the business.",
        "Few new facilities are being built."],
       ["Rents for new customers fell for three years and are only starting to recover.",
        "Weak home sales mean fewer people need storage.",
        "Heavy exposure to Sun Belt cities with a lot of supply."],
       "Well-run and patient; investors are waiting for rents to turn up.",
       "New customer rates, occupancy, housing activity, managed-store additions.",
       (4, 3, 4, 4)),

    C("IRM", "Iron Mountain Incorporated", "realestate", "Portsmouth, New Hampshire", 1951,
       "William Meaney", "NYSE", 112.06, 0.29788, 17.25, 7.56,
       [0.08, 0.0737, 0.0675, 0.0612, 0.055], 0.2266, 0.2366, 0.082, 0.028,
       "Iron Mountain stores paper records for almost every large company in America, in old "
       "mines and warehouses that customers rarely empty. It is using that steady cash to "
       "build data centres, recycle old IT equipment and scan documents. About 240,000 "
       "customers use it.",
       [('Records storage and services', 60), ('Data centres', 12), ('Asset recycling', 11), ('Digital and other', 17)],
       ["Boxes stay for an average of around 15 years and prices rise every year.",
        "Data-centre revenue is growing above 25% a year.",
        "Retiring old servers for big customers has become a real business."],
       ["Debt is high at about five times earnings.",
        "Paper storage volumes are flat and will one day shrink.",
        "Three new businesses at once need a lot of capital."],
       "Liked for its unusual mix of old and new; sceptics point to the debt.",
       "Data-centre leasing, asset recycling growth, leverage.",
       (4, 4, 2, 4)),

    C("VICI", "VICI Properties Inc.", "realestate", "New York, New York", 2016,
       "Edward Pitoniak", "NYSE", 23.48, 1.10094, 17.54, 4.1,
       [0.02, 0.02, 0.02, 0.02, 0.02], 0.6579, 0.6679, 0.075, 0.02,
       "VICI owns the land and buildings of 54 casinos, including Caesars Palace, the "
       "Venetian and MGM Grand in Las Vegas, and 39 other leisure properties. The casino "
       "companies run the business and pay rent under leases averaging about 40 years with "
       "extensions. It has about 30 employees.",
       [('Casino leases', 80), ('Loans and financing', 18), ('Golf and other', 2)],
       ["Tenants cannot simply move a casino, and none has ever missed rent.",
        "Most rents are linked to inflation.",
        "Almost all revenue turns into cash."],
       ["Caesars and MGM together pay most of the rent.",
        "Some Caesars regional leases look too expensive for the tenant.",
        "Las Vegas visitor numbers have been soft."],
       "A high yield with very secure income; growth is the missing piece.",
       "Caesars regional lease talks, new investments, Las Vegas demand.",
       (4, 2, 4, 5)),

    C("SBAC", "SBA Communications Corporation", "realestate", "Boca Raton, Florida", 1989,
       "Brendan Cavanagh", "Nasdaq", 188.2, 0.10441, 12.96, 2.87,
       [0.025, 0.0263, 0.0275, 0.0287, 0.03], 0.4475, 0.4575, 0.076, 0.023,
       "SBA owns or operates about 46,000 phone towers, just under 17,500 of them in the "
       "United States and the rest mainly in Brazil and Central America. Like its larger "
       "rivals, it rents space on each tower to several phone companies at once.",
       [('US towers', 68), ('International towers', 26), ('Site development', 6)],
       ["The most efficient operator among the big three tower companies.",
        "Buys back a lot of stock when the price is low.",
        "Brazil and Central America still need more towers."],
       ["Leftover Sprint cancellations and EchoStar's exit reduce rent.",
        "More debt than its peers relative to earnings.",
        "A quarter of revenue is exposed to foreign currency."],
       "A lean operator in an industry with slower growth than it used to have.",
       "US leasing, EchoStar exposure, Brazil, refinancing costs.",
       (4, 2, 2, 5)),

    C("ESS", "Essex Property Trust, Inc.", "realestate", "San Mateo, California", 1971,
       "Angela Kleiman", "NYSE", 270.35, 0.06651, 6.68, 1.98,
       [0.03, 0.03, 0.03, 0.03, 0.03], 0.4804, 0.4904, 0.07, 0.027,
       "Essex owns about 62,000 apartments, all of them on the West Coast, in Southern "
       "California, the San Francisco Bay Area and Seattle. Those are among the most "
       "expensive US cities to buy a home in and among the hardest to build in.",
       [('Southern California', 42), ('Northern California', 42), ('Seattle', 16)],
       ["Northern California rents are rising again as AI companies hire.",
        "Very little is being built in its cities.",
        "It has raised its dividend every year for over 30 years."],
       ["It depends on three regions and one industry.",
        "California voters are asked about rent control again and again.",
        "Los Angeles has been slow to recover unpaid rent."],
       "The purest bet on a West Coast technology recovery.",
       "Bay Area rents, tech hiring, ballot measures, Los Angeles delinquency.",
       (4, 3, 4, 4)),

    C("HST", "Host Hotels & Resorts, Inc.", "realestate", "Bethesda, Maryland", 1927,
       "James Risoleo", "Nasdaq", 24.03, 0.69455, 4.16, 6.25,
       [0.025, 0.025, 0.025, 0.025, 0.025], 0.1834, 0.1934, 0.087, 0.022,
       "Host is the largest owner of luxury and upper-upscale hotels in the United States, "
       "with about 75 properties. It owns the buildings while Marriott, Hyatt and others run "
       "them. The list includes the 1 Hotel South Beach, the Grand Hyatt Maui and several "
       "Ritz-Carltons.",
       [('Rooms', 60), ('Food and beverage', 29), ('Other', 11)],
       ["Wealthy travellers have kept spending when others cut back.",
        "Low debt gives it freedom to buy, sell or rebuild.",
        "Maui is recovering and few luxury hotels are being built."],
       ["Hotels reprice every night, so a recession hits at once.",
        "Wages are rising faster than room rates.",
        "It must spend heavily to keep hotels fresh."],
       "Best-in-class in a cyclical business.",
       "Revenue per available room, group bookings, Maui, wage costs.",
       (4, 2, 5, 3)),

    C("KIM", "Kimco Realty Corporation", "realestate", "Jericho, New York", 1958,
       "Conor Flynn", "NYSE", 24.69, 0.66626, 8.16, 2.19,
       [0.028, 0.0272, 0.0265, 0.0258, 0.025], 0.429, 0.439, 0.073, 0.024,
       "Kimco owns about 560 open-air shopping centres, most anchored by a supermarket, in "
       "the suburbs of large US cities. About 86% of its rent comes from centres with a "
       "grocer, which people visit every week whatever the economy does.",
       [('Rent from grocery-anchored centres', 86), ('Other centres and mixed use', 14)],
       ["Shop space is over 96% leased and almost none is being built.",
        "A backlog of signed leases has yet to start paying.",
        "It has permission to add thousands of apartments on its car parks."],
       ["Tenant bankruptcies such as Joann and Party City leave gaps to refill.",
        "Rent rises are steady but modest.",
        "Small shops suffer first in a downturn."],
       "A steady, well-run landlord with little excitement.",
       "Occupancy, rent spreads, signed-not-open pipeline, store closures.",
       (4, 2, 4, 4)),

    C("INVH", "Invitation Homes Inc.", "realestate", "Dallas, Texas", 2012,
       "Dallas Tanner", "NYSE", 27.08, 0.57829, 8.48, 2.85,
       [0.025, 0.0263, 0.0275, 0.0287, 0.03], 0.3307, 0.3407, 0.071, 0.026,
       "Invitation Homes is the largest US landlord of single-family houses, with about "
       "86,000 homes it owns and more it manages for others. Most are three- or four-bedroom "
       "houses in the suburbs of Atlanta, Phoenix, Dallas and Florida, rented to families who "
       "stay about three years.",
       [('Rental income', 91), ('Other property income', 6), ('Management fees', 3)],
       ["Renting one of its houses costs far less per month than buying one like it.",
        "Tenants stay longer than in apartments.",
        "It can sell older homes for more than the stock market says they are worth."],
       ["Washington is debating limits on large investors buying houses.",
        "New rental communities have added supply in the Sun Belt.",
        "Property taxes and insurance keep rising."],
       "Trades below the value of its homes because of politics and supply.",
       "Legislation on institutional buyers, new lease rents, property taxes.",
       (4, 2, 4, 4)),

    C("DOC", "Healthpeak Properties, Inc.", "realestate", "Denver, Colorado", 1985,
       "Scott Brinker", "NYSE", 20.27, 0.70252, 8.68, 2.95,
       [0.015, 0.0175, 0.02, 0.0225, 0.025], 0.4048, 0.4148, 0.076, 0.022,
       "Healthpeak owns about 700 healthcare buildings: outpatient clinics next to hospitals, "
       "laboratories for biotech companies in Boston, San Francisco and San Diego, and "
       "retirement communities, part of which it has listed separately. It merged with "
       "Physicians Realty Trust in 2024.",
       [('Outpatient medical', 46), ('Laboratories', 29), ('Retirement communities', 25)],
       ["Hospitals are moving more care into outpatient buildings and renew their leases "
        "reliably.",
        "Retirement communities are filling up.",
        "The shares trade well below what the buildings would sell for."],
       ["Laboratory space is badly oversupplied and biotech tenants are short of money.",
        "Lab income is still falling as leases expire.",
        "Growth has been slow for years."],
       "Cheap for a reason; the lab market has to stop getting worse first.",
       "Lab leasing, biotech funding, outpatient renewals, asset sales.",
       (3, 2, 3, 4)),

    C("MAA", "Mid-America Apartment Communities, Inc.", "realestate", "Germantown, Tennessee", 1977,
       "Brad Hill", "NYSE", 117.0, 0.11889, 5.67, 2.22,
       [0.02, 0.0225, 0.025, 0.0275, 0.03], 0.4177, 0.4277, 0.07, 0.027,
       "MAA owns about 100,000 apartments across the southern United States, with its biggest "
       "holdings in Atlanta, Dallas, Austin, Charlotte and Tampa. It focuses on mid-priced "
       "homes that ordinary workers can afford.",
       [('Same-store apartments', 94), ('New and other', 6)],
       ["The wave of new apartments in the South has peaked and starts have collapsed.",
        "People and jobs keep moving to its cities.",
        "One of the lowest debt levels in the sector."],
       ["Rents for new tenants have been falling because of all that new supply.",
        "Austin is still working through a glut.",
        "Lower interest rates would tempt more tenants to buy."],
       "A well-liked operator at the bottom of its cycle.",
       "New lease rents, supply deliveries, occupancy, 2027 guidance.",
       (4, 2, 5, 4)),

    C("REG", "Regency Centers Corporation", "realestate", "Jacksonville, Florida", 1963,
       "Lisa Palmer", "Nasdaq", 72.72, 0.18661, 4.95, 1.69,
       [0.032, 0.031, 0.03, 0.029, 0.028], 0.4638, 0.4738, 0.071, 0.025,
       "Regency owns nearly 500 shopping centres in well-off suburbs, and more than 80% have "
       "a supermarket such as Publix, Whole Foods or Kroger. It is one of the few companies "
       "still building new grocery-anchored centres.",
       [('Grocery-anchored centres', 85), ('Other centres', 15)],
       ["Its neighbourhoods have high incomes and little competing space.",
        "Development projects earn better returns than buying finished centres.",
        "Top-tier credit rating."],
       ["The market already pays up for its quality.",
        "Rent growth is limited by long leases.",
        "A weaker consumer would show up in small shops."],
       "Seen as the safest shopping-centre owner.",
       "Same-property income growth, development starts, small-shop occupancy.",
       (5, 2, 5, 5)),

    C("UDR", "UDR, Inc.", "realestate", "Highlands Ranch, Colorado", 1972,
       "Thomas Toomey", "NYSE", 37.07, 0.33882, 5.99, 1.77,
       [0.022, 0.0235, 0.025, 0.0265, 0.028], 0.4364, 0.4464, 0.071, 0.025,
       "UDR owns or has stakes in about 60,000 apartments, split between coastal cities such "
       "as Boston, Washington and San Francisco and Sun Belt cities such as Dallas and Tampa. "
       "It has long used technology, including self-guided tours and smart locks, to run "
       "buildings with fewer staff.",
       [('Coastal markets', 75), ('Sun Belt markets', 25)],
       ["Its mix of regions and price points smooths out local downturns.",
        "Tenants stay longer thanks to better service.",
        "New supply is falling everywhere."],
       ["Washington faces government job cuts.",
        "Loans it made to developers have caused losses.",
        "Growth is slower than at coastal rivals."],
       "A solid, middle-of-the-pack apartment owner that is often mentioned as a merger "
       "candidate.",
       "Rent growth by region, turnover, merger speculation after Vivmark.",
       (3, 2, 4, 4)),

    C("BXP", "BXP, Inc.", "realestate", "Boston, Massachusetts", 1970,
       "Owen Thomas", "NYSE", 62.75, 0.17753, 15.86, 3.19,
       [0.02, 0.0225, 0.025, 0.0275, 0.03], 0.2393, 0.2493, 0.079, 0.02,
       "BXP, once called Boston Properties, is the largest US owner of premium office "
       "buildings, with about 180 properties in Boston, New York, San Francisco, Washington "
       "and Seattle. They include the General Motors Building in Manhattan and Salesforce "
       "Tower in San Francisco.",
       [('Boston', 36), ('New York', 27), ('San Francisco', 17), ('Washington DC and other', 20)],
       ["Companies calling staff back want the best buildings, and those are filling.",
        "A new tower at 343 Madison Avenue is being built with tenants already signed.",
        "It is selling land and weaker offices to cut debt."],
       ["Debt is high and cheap loans are being replaced by dearer ones.",
        "San Francisco and Washington still have many empty floors.",
        "It cut its dividend in 2025 to pay for construction."],
       "Improving, but office remains the hardest part of real estate.",
       "Leasing volume, occupancy, asset sales, refinancing.",
       (3, 2, 2, 4)),

    C("CPT", "Camden Property Trust", "realestate", "Houston, Texas", 1993,
       "Alex Jessett", "NYSE", 96.89, 0.10166, 4.83, 1.58,
       [0.02, 0.0225, 0.025, 0.0275, 0.03], 0.3828, 0.3928, 0.071, 0.027,
       "Camden owns about 59,000 apartments, mostly in the Sun Belt: Houston, Dallas, "
       "Phoenix, Atlanta and Florida. In 2026 it sold its California buildings to focus on "
       "faster-growing southern cities and buy back its own shares. It is known for how well "
       "it treats staff.",
       [('Sun Belt markets', 92), ('Other markets', 8)],
       ["New construction in its cities has fallen by more than half.",
        "Selling California at a good price and buying back cheap stock adds value per share.",
        "Little debt."],
       ["New tenants are still paying less than those they replace.",
        "Houston depends on energy jobs.",
        "Insurance in Texas and Florida is costly."],
       "A patient way to own the recovery in southern rents.",
       "New lease rents, supply in Austin and Phoenix, buybacks.",
       (4, 2, 5, 4)),

    C("FRT", "Federal Realty Investment Trust", "realestate", "North Bethesda, Maryland", 1962,
       "Donald Wood", "NYSE", 108.85, 0.08654, 4.73, 1.34,
       [0.03, 0.0295, 0.029, 0.0285, 0.028], 0.381, 0.391, 0.073, 0.024,
       "Federal Realty owns about 100 shopping centres and mixed-use districts in wealthy "
       "coastal suburbs, such as Santana Row in San Jose and Assembly Row near Boston. It has "
       "raised its dividend for 58 years in a row, longer than any other US property company.",
       [('Shopping centres', 68), ('Mixed-use districts (shops, flats, offices)', 32)],
       ["Household incomes around its centres are the highest in the sector.",
        "Adding flats and offices to good locations keeps creating value.",
        "It is starting to buy in new cities."],
       ["Its offices are exposed to the technology cycle.",
        "It carries slightly more debt than its closest rivals.",
        "A small portfolio means single projects matter."],
       "Admired for quality and its dividend record.",
       "Leasing spreads, Santana West offices, acquisitions.",
       (5, 2, 3, 5)),

    C("ARE", "Alexandria Real Estate Equities, Inc.", "realestate", "Pasadena, California", 1994,
       "Peter Moglia", "NYSE", 38.42, 0.17413, 12.74, 2.76,
       [-0.08, -0.0537, -0.0275, -0.0012, 0.025], 0.3155, 0.3255, 0.088, 0.02,
       "Alexandria invented the modern laboratory campus and owns the leading clusters in "
       "Cambridge, San Francisco and San Diego, rented to drug makers from Eli Lilly to small "
       "biotechs. A glut of labs and a shortage of biotech funding forced it to cut its "
       "dividend and sell assets, and the shares have lost most of their value.",
       [('Laboratory campuses', 96), ('Other', 4)],
       ["The shares trade at less than half of book value.",
        "Its campuses sit next to the best universities and are hard to copy.",
        "Large drug makers still account for much of the rent."],
       ["Occupancy is falling as leases expire into an oversupplied market.",
        "It is selling property at a loss to protect its balance sheet.",
        "Government research funding has been cut."],
       "Deeply out of favour; a bet that biotech funding recovers before the balance sheet is "
       "strained.",
       "Occupancy, asset sales, biotech fundraising, dividend.",
       (3, 1, 2, 4)),

    C("WY", "Weyerhaeuser Company", "realestate", "Seattle, Washington", 1900,
       "Devin Stockfish", "NYSE", 18.98, 0.72023, 5.03, 7.0,
       [0.02, 0.0238, 0.0275, 0.0312, 0.035], 0.08, 0.1, 0.078, 0.022,
       "Weyerhaeuser is the largest private owner of timberland in North America, with about "
       "10.5 million acres, and also makes lumber and wood panels. Trees keep growing whether "
       "or not lumber prices are good, so it can wait to cut them.",
       [('Wood products', 72), ('Timberlands', 22), ('Real estate and energy', 6)],
       ["Forest land holds its value through inflation.",
        "Carbon storage, solar leases and mining rights bring new income from the same land.",
        "Tariffs on Canadian lumber support US prices."],
       ["Lumber follows home building, which is weak.",
        "Exports of logs to China have been blocked.",
        "Current profits barely cover the dividend."],
       "Owned for the land; earnings are near the bottom of the cycle.",
       "Lumber prices, housing starts, timberland sales, Canadian duties.",
       (4, 2, 4, 3)),

    C("CBRE", "CBRE Group, Inc.", "realestate", "Dallas, Texas", 1906,
       "Robert Sulentic", "NYSE", 134.67, 0.28819, 6.62, 45.01,
       [0.11, 0.1, 0.09, 0.08, 0.07], 0.03, 0.038, 0.092, 0.026,
       "CBRE is the world's largest commercial property services firm. It manages buildings "
       "for companies and landlords, brokers sales and leases, lends, and runs investment "
       "funds. More than half its profit now comes from outsourcing contracts that continue "
       "in good times and bad, including running data centres for the cloud giants.",
       [('Building operations and experience', 56), ('Project management', 17), ('Advisory services', 24), ('Investments and development', 3)],
       ["Data-centre services are growing very quickly.",
        "Office leasing in big cities has recovered strongly.",
        "Long outsourcing contracts have made profits steadier."],
       ["Property sales freeze when interest rates jump.",
        "Outsourcing carries thin margins.",
        "AI could replace part of the brokers' work."],
       "The clear leader, increasingly valued as a services company rather than a broker.",
       "Capital markets activity, data-centre contracts, buybacks.",
       (5, 4, 4, 5)),

    C("CSGP", "CoStar Group, Inc.", "realestate", "Arlington, Virginia", 1987,
       "Andrew Florance", "Nasdaq", 30.46, 0.4025, 0.67, 3.67,
       [0.14, 0.1275, 0.115, 0.1025, 0.09], 0.097, 0.25, 0.093, 0.03,
       "CoStar owns the database that almost every commercial property professional in the "
       "United States relies on, plus the rental sites Apartments.com and LoopNet. It has "
       "spent billions building Homes.com to challenge Zillow, and bought the 3D-tour company "
       "Matterport and the Australian portal Domain in 2025.",
       [('CoStar data', 34), ('Apartments.com', 32), ('LoopNet and other marketplaces', 17), ('Homes.com and Domain', 17)],
       ["The property database has no real rival and raises prices each year.",
        "Activist investors have pushed it to cut Homes.com losses.",
        "Apartments.com is still growing at a double-digit rate."],
       ["Homes.com has consumed more than $3 billion with little to show.",
        "Zillow has moved into rentals.",
        "Legal fights over photos and data continue."],
       "A great core business hidden behind an expensive experiment.",
       "Homes.com losses, Apartments.com growth, activist pressure, margins.",
       (4, 4, 4, 3)),


    # ============================== UTILITIES ==============================

    C("D", "Dominion Energy, Inc.", "utilities", "Richmond, Virginia", 1983,
       "Robert Blue", "NYSE", 65.38, 0.87963, 0, 19.21,
       [0.055, 0.0537, 0.0525, 0.0513, 0.05], 0.0744, 0.0819, 0.071, 0.023,
       "Dominion supplies electricity to about 3.6 million homes and businesses in Virginia "
       "and the Carolinas, and gas in South Carolina. Northern Virginia, in its territory, "
       "has the largest cluster of data centres in the world. In May 2026 it agreed to be "
       "bought by NextEra Energy for 0.8138 NextEra shares per Dominion share.",
       [('Dominion Energy Virginia', 71), ('Dominion Energy South Carolina', 22), ('Contracted energy', 7)],
       ["Data centres have contracted for tens of gigawatts of future power.",
        "Joining NextEra would create the largest regulated utility in the world.",
        "Coastal Virginia Offshore Wind is now producing electricity."],
       ["The merger needs approval from several states and may be blocked or delayed.",
        "Its offshore wind farm ran over budget.",
        "The shares now follow NextEra's price."],
       "Trades mainly on the terms and odds of the NextEra deal.",
       "State merger reviews, NextEra share price, data-centre contracts, offshore wind.",
       (3, 4, 2, 5)),

    C("SRE", "Sempra", "utilities", "San Diego, California", 1998,
       "Jeffrey Martin", "NYSE", 78.0, 0.6541, 0, 13.55,
       [0.05, 0.0488, 0.0475, 0.0463, 0.045], 0.1032, 0.1214, 0.071, 0.023,
       "Sempra owns gas and electric utilities in Southern California and most of Oncor, the "
       "company that runs the power lines in Dallas and much of Texas. It is selling most of "
       "its liquefied gas export business to concentrate on regulated networks.",
       [('Sempra California', 62), ('Sempra Texas (Oncor)', 31), ('Infrastructure', 7)],
       ["Texas needs enormous investment in power lines for data centres and new residents.",
        "Selling the gas export stake raises cash without issuing shares.",
        "About 95% of earnings will be regulated."],
       ["California regulators and wildfire law remain a risk.",
        "Texas growth needs a lot of borrowed money.",
        "Oncor's allowed return has been low."],
       "Shifting from a complicated company to a simple one, with Texas as the engine.",
       "Oncor rate case, Texas transmission plans, California wildfire fund.",
       (3, 4, 3, 4)),

    C("XEL", "Xcel Energy Inc.", "utilities", "Minneapolis, Minnesota", 1909,
       "Robert Frenzel", "Nasdaq", 77.96, 0.64187, 0, 14.87,
       [0.0594, 0.0582, 0.0569, 0.0557, 0.0544], 0.082, 0.0843, 0.071, 0.023,
       "Xcel provides electricity to about 3.9 million customers and gas to 2.2 million in "
       "eight states, from Minnesota to Texas. It was an early builder of wind farms and has "
       "one of the largest investment plans in the industry, at around $60 billion over five "
       "years.",
       [('Northern States (Minnesota, Wisconsin)', 49), ('Public Service Colorado', 36), ('Southwestern (Texas, New Mexico)', 15)],
       ["Data centres and oil-field electrification are lifting demand.",
        "Wind and solar are cheap in its windy territory.",
        "Earnings growth guidance is above most rivals."],
       ["It faces claims from the Smokehouse Creek and Marshall fires.",
        "The plan requires regular share sales.",
        "Customers' bills are rising."],
       "High growth for a utility, with wildfire liability as the discount.",
       "Marshall fire settlement, rate cases, data-centre contracts.",
       (4, 4, 3, 4)),

    C("ETR", "Entergy Corporation", "utilities", "New Orleans, Louisiana", 1949,
       "Andrew Marsh", "NYSE", 103.16, 0.4778, 0, 13.48,
       [0.0667, 0.0655, 0.0642, 0.063, 0.0617], 0.0612, 0.067, 0.072, 0.023,
       "Entergy supplies electricity to about 3 million customers in Louisiana, Arkansas, "
       "Mississippi and Texas. Meta is building one of the world's largest data centres in "
       "its Louisiana territory, and petrochemical plants along the Gulf Coast use huge "
       "amounts of power.",
       [('Louisiana', 46), ('Texas', 19), ('Arkansas', 19), ('Mississippi', 16)],
       ["Industrial and data-centre demand is growing at double-digit rates.",
        "Large customers pay for the new power plants built for them.",
        "It has cut storm costs from its accounts and simplified the group."],
       ["Hurricanes hit its territory almost every year.",
        "A lot depends on a few very large customers.",
        "Gas plants must be built on time in a tight market."],
       "One of the fastest-growing US utilities.",
       "Meta campus progress, new contracts, storm season, share issuance.",
       (4, 5, 3, 4)),

    C("EXC", "Exelon Corporation", "utilities", "Chicago, Illinois", 1999,
       "Calvin Butler", "Nasdaq", 43.43, 1.035, 0, 25.94,
       [0.0432, 0.0419, 0.0407, 0.0394, 0.0382], 0.0583, 0.0609, 0.07, 0.022,
       "Exelon is the largest US utility by number of customers, over 10 million, through "
       "ComEd in Chicago, PECO in Philadelphia and utilities in Baltimore, Washington, "
       "Delaware and New Jersey. It owns only the wires and pipes; its power plants were spun "
       "off as Constellation in 2022.",
       [('ComEd', 34), ('PECO', 18), ('BGE', 20), ('Pepco Holdings', 28)],
       ["No power plants means fewer surprises.",
        "Data centres near Chicago want to connect to its grid.",
        "One of the cheapest large utilities."],
       ["Illinois and Maryland regulators have been tough on profits.",
        "Rising electricity bills have made politicians hostile.",
        "Growth is slower than in the South."],
       "Low risk and low growth, priced accordingly.",
       "Illinois and Maryland decisions, PJM power prices, transmission projects.",
       (4, 2, 3, 4)),

    C("ED", "Consolidated Edison, Inc.", "utilities", "New York, New York", 1823,
       "Timothy Cawley", "NYSE", 114.96, 0.37117, 0, 18.07,
       [0.0427, 0.0415, 0.0402, 0.039, 0.0377], 0.0734, 0.0758, 0.068, 0.022,
       "Con Edison has kept the lights on in New York City since Thomas Edison opened its "
       "first station in 1882. It serves about 3.7 million electricity customers and also "
       "runs the largest steam system in the world, heating Manhattan's skyscrapers.",
       [('CECONY electricity', 72), ('CECONY gas', 17), ('CECONY steam', 4), ('Orange and Rockland', 7)],
       ["New York needs a much larger grid for heat pumps and electric cars.",
        "A three-year rate agreement gives certainty.",
        "It has raised its dividend for over 50 years."],
       ["Customers already pay some of the highest bills in the country.",
        "City politics can turn against it quickly.",
        "Digging in New York is slow and expensive."],
       "A defensive holding, bought for safety and income.",
       "Rate plan, bill affordability politics, capital spending.",
       (4, 2, 4, 5)),

    C("PEG", "Public Service Enterprise Group Incorporated", "utilities", "Newark, New Jersey", 1903,
       "Ralph LaRossa", "NYSE", 73.47, 0.49857, 0, 12.54,
       [0.056, 0.0548, 0.0535, 0.0523, 0.051], 0.0819, 0.0777, 0.073, 0.022,
       "PSEG supplies electricity and gas to about 2.4 million customers in New Jersey and "
       "owns stakes in three nuclear plants. The nuclear output earns more as power prices "
       "rise and comes with a government price floor.",
       [('PSE&G (regulated utility)', 78), ('PSEG Power (nuclear)', 22)],
       ["Nuclear power is scarce and data centres want long contracts for it.",
        "It funds its plan without issuing shares.",
        "The utility has a constructive regulator."],
       ["New Jersey's governor has promised to freeze electricity bills.",
        "The hoped-for nuclear deal with a data centre has taken years.",
        "Part of its profit depends on power prices."],
       "A good utility with a free option on nuclear.",
       "New Jersey rate politics, nuclear contract, PJM capacity auctions.",
       (4, 3, 4, 5)),

    C("WEC", "WEC Energy Group, Inc.", "utilities", "Milwaukee, Wisconsin", 1896,
       "Scott Lauber", "NYSE", 114.63, 0.32897, 0, 10.14,
       [0.0696, 0.0684, 0.0671, 0.0659, 0.0646], 0.0701, 0.0701, 0.071, 0.023,
       "WEC serves 4.7 million electricity and gas customers in Wisconsin, Illinois, Michigan "
       "and Minnesota. Microsoft and other companies are building vast data centres south of "
       "Milwaukee, which has more than doubled its growth plans.",
       [('Wisconsin', 69), ('Illinois', 16), ('Infrastructure and other states', 15)],
       ["Microsoft and Vantage campuses add gigawatts of guaranteed demand.",
        "It has met or beaten its earnings guidance for more than 20 years.",
        "Special tariffs make the data centres pay their own way."],
       ["The valuation is already high for a utility.",
        "Illinois gas-pipe replacement has been controversial.",
        "It relies heavily on a few huge customers."],
       "One of the best-run utilities, now with a growth story.",
       "Data-centre tariff, capital plan updates, Illinois gas decisions.",
       (5, 4, 4, 5)),

    C("PCG", "PG&E Corporation", "utilities", "Oakland, California", 1995,
       "Patricia Poppe", "NYSE", 14.72, 2.20245, 0, 25.78,
       [0.08, 0.0788, 0.0775, 0.0762, 0.075], 0.0139, 0.0151, 0.083, 0.022,
       "PG&E provides electricity and gas to about 16 million people in northern and central "
       "California. It went bankrupt in 2019 after its power lines started deadly fires. "
       "Since then it has buried lines, trimmed trees and cut costs under Patricia Poppe.",
       [('Electricity', 73), ('Natural gas', 27)],
       ["The shares trade below book value, far cheaper than any peer.",
        "Cost savings pay for investment without raising bills as much.",
        "Data centres in San Jose will share the cost of the grid."],
       ["One large fire could wipe out years of profit.",
        "The state wildfire fund was strained by the 2025 Los Angeles fires.",
        "It pays almost no dividend."],
       "Cheap because of fire risk; a law that caps liability would change everything.",
       "Wildfire legislation, fire season, data-centre connections.",
       (3, 4, 2, 4)),

    C("AEE", "Ameren Corporation", "utilities", "Saint Louis, Missouri", 1901,
       "Martin Lyons", "NYSE", 106.72, 0.27689, 0, 8.41,
       [0.0616, 0.0604, 0.0591, 0.0579, 0.0566], 0.0843, 0.0821, 0.071, 0.023,
       "Ameren supplies electricity to 2.5 million customers and gas to 900,000 in Missouri "
       "and Illinois. Missouri passed a law in 2025 that makes it easier to earn a return on "
       "new power plants, just as data centres began signing up.",
       [('Ameren Missouri', 52), ('Ameren Illinois', 38), ('Transmission', 10)],
       ["Missouri's new law supports a large building programme.",
        "Data centres have signed agreements for more than two gigawatts.",
        "Transmission lines across the Midwest earn good returns."],
       ["Illinois cut its allowed profit in the last review.",
        "A coal-plant pollution case cost it money.",
        "It must issue shares every year."],
       "Solid growth with improving regulation.",
       "Missouri rate review, data-centre construction, Illinois ruling.",
       (4, 4, 3, 4)),

    C("EIX", "Edison International", "utilities", "Rosemead, California", 1886,
       "Pedro Pizarro (Steven Powell from February 2027)", "NYSE", 63.7, 0.38477, 0, 19.42,
       [0.0566, 0.0554, 0.0542, 0.0529, 0.0517], 0.0428, 0.042, 0.083, 0.022,
       "Edison International owns Southern California Edison, which delivers electricity to "
       "15 million people. Its equipment is under investigation over the Eaton fire, which "
       "destroyed much of Altadena in January 2025, and it has begun paying victims.",
       [('Southern California Edison', 99), ('Trio and other', 1)],
       ["A state fund is designed to cover most of the fire claims.",
        "California needs its grid to grow for electric cars and heat pumps.",
        "A dividend yield above 5% is well covered by earnings."],
       ["If found careless in the Eaton fire, its own shareholders could pay part of the "
        "cost.",
        "The next fire could exhaust the state fund.",
        "Politicians are focused on high bills."],
       "A high yield in exchange for risk that is hard to measure.",
       "Eaton fire findings, claims paid, wildfire fund reform.",
       (3, 3, 2, 4)),

    C("DTE.US", "DTE Energy Company", "utilities", "Detroit, Michigan", 1903,
       "Joi Harris", "NYSE", 134.67, 0.20814, 0, 16.47,
       [0.0616, 0.0604, 0.0591, 0.0579, 0.0566], 0.0357, 0.037, 0.072, 0.023,
       "DTE supplies electricity to 2.3 million customers in and around Detroit and gas to "
       "1.3 million across Michigan. In 2025 it signed its first giant data-centre contract, "
       "for the Stargate campus built for OpenAI and Oracle near Ann Arbor.",
       [('DTE Electric', 62), ('DTE Gas', 13), ('Energy Trading and DTE Vantage', 25)],
       ["Data centres would lift electricity demand by a quarter.",
        "Large batteries and gas plants for them earn a regulated return.",
        "A long record of meeting its targets."],
       ["Local opposition to data centres is strong.",
        "Its power reliability has been criticised.",
        "The car industry is a big customer."],
       "Growth has improved with data centres; delivery is the next test.",
       "Saline campus, further contracts, electric rate case.",
       (4, 4, 3, 4)),

    C("FE", "FirstEnergy Corp.", "utilities", "Akron, Ohio", 1996,
       "Brian Tierney", "NYSE", 44.68, 0.57901, 0, 15.64,
       [0.047, 0.0458, 0.0445, 0.0433, 0.042], 0.0398, 0.0424, 0.071, 0.022,
       "FirstEnergy delivers electricity to 6 million customers in Ohio, Pennsylvania, West "
       "Virginia, Maryland and New Jersey. It has recovered from a bribery scandal in Ohio "
       "that brought down its previous management, and is investing heavily in transmission "
       "lines.",
       [('Distribution', 44), ('Integrated', 34), ('Transmission', 22)],
       ["Transmission lines for data centres are its fastest-growing business.",
        "It may build a gas plant in West Virginia.",
        "The Ohio scandal is nearly behind it."],
       ["Ohio regulators imposed large refunds.",
        "Pennsylvania's governor is attacking utility profits.",
        "More debt than most peers."],
       "A repaired company with average growth.",
       "Ohio rate case, West Virginia plant, transmission awards.",
       (3, 3, 3, 4)),

    C("PPL", "PPL Corporation", "utilities", "Allentown, Pennsylvania", 1920,
       "Vincent Sorgi", "NYSE", 32.83, 0.75267, 0, 9.4,
       [0.051, 0.0497, 0.0485, 0.0472, 0.046], 0.0689, 0.0751, 0.07, 0.023,
       "PPL serves about 3.6 million customers in Pennsylvania, Kentucky and Rhode Island. "
       "More than 20 gigawatts of data-centre projects are in advanced stages in its "
       "Pennsylvania territory, and it has a venture with Blackstone to build power plants "
       "for them.",
       [('Kentucky', 43), ('Pennsylvania', 35), ('Rhode Island', 22)],
       ["Pennsylvania has land, gas and transmission lines, which is what data centres want.",
        "The Blackstone venture adds growth outside the regulated business.",
        "Low debt."],
       ["The state may limit how it charges for new connections.",
        "Rhode Island costs have been higher than planned.",
        "The projects are announced, not yet built."],
       "Steady, with an interesting option on data-centre power.",
       "Pennsylvania rate case, Blackstone venture contracts, data-centre signings.",
       (4, 4, 4, 4)),

    C("CNP", "CenterPoint Energy, Inc.", "utilities", "Houston, Texas", 1866,
       "Jason Wells", "NYSE", 39.77, 0.66281, 0, 9.82,
       [0.066, 0.0648, 0.0635, 0.0623, 0.061], 0.05, 0.0524, 0.072, 0.023,
       "CenterPoint runs the power lines and gas pipes of Houston and serves about 7 million "
       "customers in Texas, Indiana, Minnesota and Ohio. After Hurricane Beryl left millions "
       "without power in 2024 it launched a large programme to strengthen the grid.",
       [('Houston Electric', 42), ('Natural gas', 44), ('Indiana and other', 14)],
       ["Houston's electricity demand could grow by half within a few years.",
        "It is selling its Ohio gas business to fund growth.",
        "Growth guidance is among the highest in the sector."],
       ["Hurricanes hit Houston directly.",
        "Customers have not forgotten Beryl.",
        "It has little spare borrowing capacity."],
       "Fast growth in a storm-prone city.",
       "Houston load growth, hurricane season, Ohio sale.",
       (4, 5, 3, 4)),

    C("ES", "Eversource Energy", "utilities", "Springfield, Massachusetts", 1927,
       "Joseph Nolan", "NYSE", 69.81, 0.37688, 0, 13.76,
       [0.0441, 0.0428, 0.0416, 0.0404, 0.0391], 0.0623, 0.0642, 0.072, 0.021,
       "Eversource supplies electricity, gas and water to about 4.6 million customers in "
       "Connecticut, Massachusetts and New Hampshire. It lost billions on offshore wind "
       "before selling out, and has been trying to sell its water company.",
       [('Electricity distribution', 44), ('Transmission', 21), ('Natural gas', 26), ('Water', 9)],
       ["New leadership at Connecticut's regulator has eased a hostile relationship.",
        "Massachusetts is investing heavily in its grid.",
        "Offshore wind is behind it."],
       ["Connecticut remains one of the hardest places to be a utility.",
        "The blocked water sale leaves debt higher than planned.",
        "It still guarantees part of the wind projects' costs."],
       "Recovering, though trust in Connecticut takes time to rebuild.",
       "Connecticut rate cases, debt reduction, water business.",
       (3, 2, 2, 4)),

    C("CMS", "CMS Energy Corporation", "utilities", "Jackson, Michigan", 1987,
       "Garrick Rochow", "NYSE", 68.92, 0.3137, 0, 8.98,
       [0.0696, 0.0684, 0.0671, 0.0659, 0.0646], 0.048, 0.0533, 0.071, 0.023,
       "CMS owns Consumers Energy, which supplies gas or electricity to 6.8 million of "
       "Michigan's 10 million residents. It has grown earnings per share by 6% to 8% a year "
       "for two decades by cutting costs and reinvesting the savings.",
       [('Electricity', 62), ('Natural gas', 29), ('NorthStar Clean Energy', 9)],
       ["Michigan's regulator is among the most supportive in the country.",
        "Large data-centre and factory projects are close to signing.",
        "Exceptional record of keeping its promises."],
       ["The shares are rarely cheap.",
        "Its last coal plant has been ordered to stay open.",
        "Local resistance to data centres is growing."],
       "A dependable compounder.",
       "Data-centre agreements, electric rate case, renewable plan.",
       (5, 3, 3, 5)),

    C("ATO", "Atmos Energy Corporation", "utilities", "Dallas, Texas", 1906,
       "John Akers", "NYSE", 162.99, 0.17019, 0, 4.98,
       [0.065, 0.0638, 0.0625, 0.0613, 0.06], 0.1068, 0.1089, 0.071, 0.023,
       "Atmos is the largest US company that only distributes natural gas, with 3.4 million "
       "customers in eight states, most of them in Texas. It is replacing old pipes across "
       "its network, and state law lets it earn a return on the work quickly.",
       [('Gas distribution', 63), ('Pipelines and storage', 37)],
       ["About 95% of its spending starts earning within a year.",
        "North Texas keeps adding new homes.",
        "Its Texas pipelines are paid more when gas is in demand."],
       ["Gas utilities face long-term questions about electrification.",
        "It issues shares every year.",
        "A gas explosion is the main safety risk."],
       "The highest-quality gas utility, priced as such.",
       "Texas rate filings, pipeline margins, customer growth.",
       (5, 3, 5, 5)),

    C("NI", "NiSource Inc.", "utilities", "Merrillville, Indiana", 1912,
       "Lloyd Yates", "NYSE", 42.67, 0.47973, 0, 6.88,
       [0.063, 0.0617, 0.0605, 0.0593, 0.058], 0.053, 0.0586, 0.071, 0.023,
       "NiSource supplies gas to 3.3 million homes in six states and electricity in northern "
       "Indiana. Amazon has chosen its Indiana territory for a huge data-centre campus, and a "
       "new subsidiary will build the power plants to serve it.",
       [('Columbia gas operations', 61), ('NIPSCO (Indiana gas and electricity)', 39)],
       ["The Amazon contract returns money to ordinary customers, which regulators like.",
        "Gas-pipe replacement provides steady growth.",
        "More data centres are in talks."],
       ["The power plants must be delivered on time.",
        "Indiana politicians are watching bills closely.",
        "High debt."],
       "Moved from slow to fast growth thanks to one very large customer.",
       "GenCo construction, further data-centre deals, Indiana policy.",
       (4, 4, 3, 4)),

    C("EVRG", "Evergy, Inc.", "utilities", "Kansas City, Missouri", 2017,
       "David Campbell", "Nasdaq", 81.52, 0.23454, 0, 6.09,
       [0.0561, 0.0549, 0.0536, 0.0524, 0.0511], 0.0693, 0.0769, 0.071, 0.022,
       "Evergy supplies electricity to 1.7 million customers in Kansas and Missouri. "
       "Panasonic's battery factory and data centres for Google and Meta are arriving in and "
       "around Kansas City. Each state's regulator sets its prices and decides what return it "
       "may earn.",
       [('Kansas', 57), ('Missouri', 43)],
       ["A pipeline of more than 10 gigawatts of possible new demand.",
        "New laws in both states support new power plants.",
        "Cheaper than most utilities with similar growth."],
       ["Historic growth has been weaker than promised.",
        "It needs to issue shares for new gas plants.",
        "Hot or mild summers move profits."],
       "Late to the data-centre boom, now catching up.",
       "Large-customer contracts, gas plant approvals, Missouri rates.",
       (3, 4, 3, 4)),

    C("LNT", "Alliant Energy Corporation", "utilities", "Madison, Wisconsin", 1917,
       "Lisa Barton", "Nasdaq", 69.33, 0.25934, 0, 4.43,
       [0.0684, 0.0672, 0.0659, 0.0647, 0.0634], 0.0818, 0.0839, 0.071, 0.023,
       "Alliant serves about 1 million electricity and 430,000 gas customers in Iowa and "
       "Wisconsin. It owns one of the largest wind fleets of any US utility and has signed "
       "data centres from QTS and Google in Iowa.",
       [('Wisconsin Power and Light', 49), ('Interstate Power and Light (Iowa)', 48), ('Other', 3)],
       ["Signed contracts would raise peak demand by more than half by 2030.",
        "Iowa agreed to hold ordinary customers' rates steady while it builds.",
        "Cheap wind power attracts large users."],
       ["Relies on federal tax credits for wind and solar.",
        "A few customers account for the growth.",
        "Valuation is above average."],
       "A small utility with outsized growth.",
       "Data-centre construction, tax credits, Wisconsin rate case.",
       (4, 4, 3, 4)),

    C("PNW", "Pinnacle West Capital Corporation", "utilities", "Phoenix, Arizona", 1985,
       "Theodore Geisler", "NYSE", 98.59, 0.12121, 0, 5.55,
       [0.049, 0.0478, 0.0465, 0.0453, 0.044], 0.0586, 0.0618, 0.071, 0.023,
       "Pinnacle West owns Arizona Public Service, which supplies 1.4 million customers in "
       "and around Phoenix, and operates Palo Verde, one of the largest nuclear plants in the "
       "United States. TSMC is building its American chip factories in its territory.",
       [('Arizona Public Service', 100)],
       ["Phoenix keeps adding people, factories and data centres.",
        "A new formula would let rates follow costs each year.",
        "Palo Verde provides cheap, clean power."],
       ["Arizona's elected regulators change their minds often.",
        "Extreme heat strains the grid and the budget.",
        "Growth has to be paid for before rates catch up."],
       "Strong demand held back by slow regulation.",
       "Rate case decision, formula rates, TSMC expansion.",
       (3, 4, 3, 4)),

    C("AWK", "American Water Works Company, Inc.", "utilities", "Camden, New Jersey", 1886,
       "John Griffith", "NYSE", 153.86, 0.19908, 0, 5.34,
       [0.0626, 0.0614, 0.0601, 0.0589, 0.0576], 0.0983, 0.1011, 0.069, 0.024,
       "American Water supplies drinking water and wastewater services to about 14 million "
       "people in 14 states and on 18 military bases, making it the largest US water utility. "
       "In October 2025 it agreed to merge with Essential Utilities, the second largest, in "
       "an all-share deal.",
       [('Regulated water and wastewater', 92), ('Military Services Group', 8)],
       ["The US has 50,000 small water systems, and many are being sold to it.",
        "Water has no substitute and little technology risk.",
        "The Essential merger would widen its lead."],
       ["Pennsylvania and New Jersey are worried about water bills.",
        "Replacing pipes needs constant borrowing.",
        "New limits on chemicals in water add cost."],
       "The leader in water, at its lowest valuation in years.",
       "Essential Utilities merger approvals, rate cases, acquisitions.",
       (5, 3, 3, 5)),

    C("NRG", "NRG Energy, Inc.", "utilities", "Houston, Texas", 1989,
       "Robert Gaudette", "NYSE", 107.15, 0.20999, 22.98, 34.96,
       [0.12, 0.1025, 0.085, 0.0675, 0.05], 0.055, 0.085, 0.098, 0.02,
       "NRG sells electricity and gas to about 8 million homes and businesses, mostly in "
       "Texas and the Northeast, and owns the smart-home security company Vivint. In early "
       "2026 it doubled the size of its power-plant fleet by buying gas plants from LS Power.",
       [('Texas', 33), ('East', 46), ('West and services', 9), ('Vivint Smart Home', 12)],
       ["It bought gas plants for about half of what new ones would cost.",
        "Data centres are signing long contracts at premium prices.",
        "Buys back a large amount of stock."],
       ["Power prices swing and so do its profits.",
        "The LS Power deal added a lot of debt.",
        "Texas politicians can change market rules."],
       "A cash machine if power prices stay high.",
       "Data-centre contracts, Texas power prices, debt reduction.",
       (3, 4, 2, 4)),


    # ============================== FINANCIALS ==============================

    C("STT", "State Street Corporation", "financials", "Boston, Massachusetts", 1792,
       "Ronald O'Hanley", "NYSE", 154.68, 0.27211, 0, 15.5,
       [0.0256, 0.0243, 0.0231, 0.0218, 0.0206], 0.2, 0.1828, 0.1, 0.022,
       "State Street holds and keeps records for about $55 trillion of other people's "
       "investments, one of the largest custody banks in the world. It also runs State Street "
       "Investment Management, which created the first US exchange-traded fund, SPY, in 1993.",
       [('Servicing fees', 38), ('Management fees', 18), ('Trading and securities finance', 23), ('Net interest income', 21)],
       ["Custody is hard to switch, so clients stay for decades.",
        "Rising markets lift fees without extra work.",
        "New technology is cutting costs."],
       ["Fees per dollar of assets shrink every year.",
        "Falling markets hit revenue at once.",
        "Interest income depends on where clients park cash."],
       "Improving profitability in a business few outsiders notice.",
       "Assets under custody, fee growth, costs, buybacks.",
       (4, 2, 4, 4)),

    C("FITB", "Fifth Third Bancorp", "financials", "Cincinnati, Ohio", 1858,
       "Timothy Spence", "NYSE", 46.53, 0.90372, 0, 11.16,
       [0.054, 0.0528, 0.0515, 0.0503, 0.049], 0.195, 0.3375, 0.1, 0.024,
       "Fifth Third is a regional bank that became one of the ten largest in the United "
       "States when it bought Comerica in early 2026. It has branches across the Midwest and "
       "a fast-growing network in Florida, Texas and the Carolinas.",
       [('Commercial banking', 42), ('Consumer and small business', 40), ('Wealth and asset management', 18)],
       ["Comerica adds business customers in Texas, California and Michigan at a stroke.",
        "Cost savings from the merger will lift returns through 2027.",
        "A record of careful lending."],
       ["Large bank mergers can lose customers and staff.",
        "It has some exposure to private lenders.",
        "A recession would raise loan losses."],
       "A well-run regional bank in the middle of its biggest deal.",
       "Comerica integration, net interest income, credit quality.",
       (4, 3, 4, 4)),

    C("HBAN", "Huntington Bancshares Incorporated", "financials", "Columbus, Ohio", 1866,
       "Stephen Steinour", "Nasdaq", 13.23, 2.01512, 0, 9.83,
       [0.0562, 0.055, 0.0537, 0.0525, 0.0512], 0.2126, 0.3365, 0.1, 0.024,
       "Huntington has been the bank of Ohio since 1866 and is one of the largest US lenders "
       "to small businesses, boats and cars. In 2025 and 2026 it bought Veritex in Texas and "
       "Cadence Bank across the South, giving it a second home region.",
       [('Consumer and regional banking', 63), ('Commercial banking', 37)],
       ["It now lends in both the Midwest and the fast-growing South.",
        "Loans are growing faster than at most rivals.",
        "Low loan losses for a bank this size."],
       ["Three acquisitions in a short time is a lot to absorb.",
        "Many new shares were issued.",
        "Competition for deposits is strong in Texas."],
       "A growth bank by regional standards; delivery on the mergers matters.",
       "Cadence integration, loan growth, deposit costs.",
       (4, 4, 3, 4)),

    C("MTB", "M&T Bank Corporation", "financials", "Buffalo, New York", 1856,
       "Rene Jones", "NYSE", 188.84, 0.14345, 0, 9.46,
       [0.0288, 0.0275, 0.0263, 0.025, 0.0238], 0.2722, 0.2746, 0.1, 0.022,
       "M&T is a cautious bank from Buffalo, New York, with branches from Maine to Virginia. "
       "Warren Buffett owned its shares for decades. It has stayed profitable every quarter "
       "since 1976, including the 2008 crisis.",
       [('Commercial bank', 35), ('Retail bank', 47), ('Institutional services and wealth', 18)],
       ["Losses in bad times are lower than almost anyone else's.",
        "It has cut its exposure to office buildings sharply.",
        "Large buybacks at a reasonable price."],
       ["Its north-eastern home market grows slowly.",
        "Commercial property is still a big share of loans.",
        "Lower interest rates squeeze its margin."],
       "A conservative choice among regional banks.",
       "Commercial property loans, net interest margin, buybacks.",
       (4, 2, 5, 5)),

    C("NTRS", "Northern Trust Corporation", "financials", "Chicago, Illinois", 1889,
       "Michael O'Grady", "Nasdaq", 155.26, 0.18112, 0, 9.33,
       [0.0233, 0.0224, 0.0216, 0.0208, 0.02], 0.2291, 0.1869, 0.098, 0.022,
       "Northern Trust looks after the money of very wealthy families, including about a "
       "third of the richest 400 Americans, and acts as custodian for pension funds and "
       "universities. It has been doing so from Chicago since 1889.",
       [('Asset servicing', 56), ('Wealth management', 44)],
       ["Rich families rarely change bank and pay good fees.",
        "One of the safest balance sheets in banking.",
        "Costs are finally growing more slowly than revenue."],
       ["Its costs have been high for years.",
        "Bigger custodians win on price.",
        "Markets and interest rates drive much of the result."],
       "Prestigious and safe; the market wants better efficiency.",
       "Expense growth, wealth client wins, capital returns.",
       (4, 2, 5, 4)),

    C("CFG", "Citizens Financial Group, Inc.", "financials", "Providence, Rhode Island", 1828,
       "Bruce Van Saun", "NYSE", 54.71, 0.41912, 0, 8.39,
       [0.0437, 0.0425, 0.0412, 0.04, 0.0387], 0.2285, 0.3071, 0.103, 0.024,
       "Citizens is a large bank in New England and the Mid-Atlantic that once belonged to "
       "Royal Bank of Scotland. After First Republic failed in 2023 it hired many of its "
       "bankers to build a private bank for wealthy clients, which is now profitable.",
       [('Consumer banking', 66), ('Commercial banking', 34)],
       ["The private bank is bringing in deposits and wealthy customers quickly.",
        "Old hedges that cost it money are expiring, which lifts income automatically.",
        "It is shrinking less profitable loans."],
       ["Returns are still below those of the best banks.",
        "It has office loans in weak cities.",
        "Lending to private equity firms adds risk."],
       "One of the clearest profit recovery stories in banking.",
       "Net interest margin, private bank growth, cost programme.",
       (3, 4, 3, 4)),

    C("RF", "Regions Financial Corporation", "financials", "Birmingham, Alabama", 1971,
       "John Turner", "NYSE", 24.13, 0.84874, 0, 7.33,
       [0.0405, 0.0393, 0.038, 0.0368, 0.0355], 0.2715, 0.2735, 0.1, 0.023,
       "Regions has about 1,250 branches across the American South, from Texas to Florida. It "
       "is the leading bank in Alabama and has millions of ordinary customers whose deposits "
       "cost it very little. Its customers keep large balances in ordinary accounts that pay "
       "little interest, which gives it one of the cheapest sources of money in the industry.",
       [('Consumer bank', 57), ('Corporate bank', 35), ('Wealth management', 8)],
       ["Its loyal small depositors give it some of the cheapest funding in the industry.",
        "People and companies are moving to its region.",
        "It has grown without risky acquisitions."],
       ["Every rival now wants to open branches in the South.",
        "Loan growth has been slow.",
        "Lower rates would reduce income."],
       "Dependable, with good returns and modest growth.",
       "Deposit costs, loan demand, competition in the Southeast.",
       (4, 2, 4, 4)),

    C("KEY", "KeyCorp", "financials", "Cleveland, Ohio", 1825,
       "Christopher Gorman", "NYSE", 17.91, 1.05583, 0, 7.58,
       [0.05, 0.0488, 0.0475, 0.0463, 0.045], 0.2345, 0.2345, 0.105, 0.023,
       "KeyCorp is a bank from Cleveland with branches in 15 states and an investment bank "
       "that specialises in mid-sized companies in healthcare, energy and technology. "
       "Canada's Scotiabank bought about 15% of it in 2024, which gave it money to repair its "
       "balance sheet.",
       [('Consumer bank', 48), ('Commercial bank', 52)],
       ["Low-yielding bonds and loans are being replaced at much better rates.",
        "Its investment bank earns fees that other regional banks do not.",
        "Capital is now plentiful and being returned."],
       ["It has a history of disappointing investors.",
        "Activist shareholders are unhappy with management.",
        "Consumer lending is shrinking."],
       "A recovery that is well advanced; the board is under pressure to do more.",
       "Net interest margin, buybacks, activist demands.",
       (3, 3, 4, 3)),

    C("SYF", "Synchrony Financial", "financials", "Stamford, Connecticut", 1932,
       "Brian Doubles", "NYSE", 62.54, 0.31148, 0, 9.78,
       [0.03, 0.0288, 0.0275, 0.0263, 0.025], 0.2969, 0.2724, 0.118, 0.02,
       "Synchrony issues store credit cards for Amazon, Lowe's, PayPal, Sam's Club and "
       "hundreds of others, and CareCredit cards for dentists and vets. When a customer does "
       "not pay in full, the interest rate is often above 30%.",
       [('Home and auto', 27), ('Digital', 29), ('Diversified and value', 22), ('Health and wellness', 16), ('Lifestyle', 6)],
       ["Returns on equity are among the highest in lending.",
        "It won back Walmart's card programme.",
        "It buys back a large share of its own stock each year."],
       ["Losses jump when unemployment rises.",
        "Politicians regularly propose capping card interest rates.",
        "Losing one big retailer would hurt."],
       "Very profitable and very cheap because investors expect trouble.",
       "Loan losses, rate-cap proposals, partner renewals.",
       (3, 3, 3, 4)),

    C("RJF", "Raymond James Financial, Inc.", "financials", "Saint Petersburg, Florida", 1962,
       "Paul Shoukry", "NYSE", 151.6, 0.19116, 0, 15.82,
       [0.072, 0.0707, 0.0695, 0.0682, 0.067], 0.1344, 0.1301, 0.103, 0.027,
       "Raymond James has about 8,900 financial advisers who look after more than $1.7 "
       "trillion for families in the United States, Canada and Britain. It lets advisers run "
       "their practice their own way, which helps it recruit from the big banks. It also owns "
       "a bank and an investment bank.",
       [('Private client group', 67), ('Capital markets', 12), ('Asset management', 8), ('Bank', 13)],
       ["Recruiting has been strong every year.",
        "It has made a profit in every quarter for more than 35 years.",
        "More cash than it needs."],
       ["Software that uses AI for financial advice has worried investors.",
        "Lower interest rates cut income on client cash.",
        "Fees move with the stock market."],
       "A careful, well-liked wealth manager.",
       "Net new assets, adviser recruiting, interest income.",
       (4, 4, 5, 5)),

    C("HIG", "The Hartford Insurance Group, Inc.", "financials", "Hartford, Connecticut", 1810,
       "Christopher Swift (Mo Tooker from March 2027)", "NYSE", 124.31, 0.2674, 0, 29.59,
       [0.072, 0.0707, 0.0695, 0.0682, 0.067], 0.1204, 0.1013, 0.088, 0.022,
       "The Hartford insures small businesses, workers and homes and has done so since 1810; "
       "Abraham Lincoln was a customer. It is one of the leading insurers of small American "
       "companies, which it serves mostly through automated quotes.",
       [('Business insurance', 51), ('Personal insurance', 14), ('Employee benefits', 26), ('Investments and funds', 9)],
       ["Small business insurance is its strength, with high and steady profits.",
        "Its technology quotes most policies without a human.",
        "Returns on equity are close to 20%."],
       ["Insurance prices have stopped rising quickly.",
        "Hurricanes and lawsuits can surprise.",
        "Workers' compensation prices keep falling."],
       "One of the best-run insurers, at a fair price.",
       "Renewal pricing, catastrophe losses, employee benefits margins.",
       (5, 3, 4, 5)),

    C("PRU", "Prudential Financial, Inc.", "financials", "Newark, New Jersey", 1875,
       "Andrew Sullivan", "NYSE", 107.65, 0.34296, 0, 61.79,
       [0.0455, 0.0442, 0.043, 0.0418, 0.0405], 0.0557, 0.0557, 0.103, 0.02,
       "Prudential sells life insurance and retirement products in the United States, Japan "
       "and Brazil, and manages about $1.5 trillion through its PGIM arm. Its rock logo dates "
       "from the 1890s. It is not related to Britain's Prudential.",
       [('US businesses', 55), ('International (mainly Japan)', 33), ('PGIM (asset management)', 12)],
       ["Rising interest rates in Japan improve returns there.",
        "It is selling old, risky annuity policies.",
        "A dividend yield close to 5%."],
       ["Sales in Japan were suspended after misconduct by agents.",
        "Profits have been uneven for years.",
        "Life insurers own a lot of private credit."],
       "High income, low expectations.",
       "Japan sales practices, retirement flows, new strategy under Andrew Sullivan.",
       (3, 2, 4, 3)),

    C("ACGL", "Arch Capital Group Ltd.", "financials", "Pembroke, Bermuda", 2001,
       "Nicolas Papadopoulo", "Nasdaq", 100.19, 0.32408, 0, 18.78,
       [0.0675, 0.0662, 0.065, 0.0637, 0.0625], 0.1824, 0.1581, 0.092, 0.024,
       "Arch, based in Bermuda, does three things: insurance for companies, reinsurance "
       "(insurance for insurers) and mortgage insurance. It moves money between them, writing "
       "more when prices are high and stepping back when they are not.",
       [('Reinsurance', 49), ('Insurance', 44), ('Mortgage', 7)],
       ["Book value per share has grown about 15% a year for two decades.",
        "Mortgage insurance is very profitable with few losses.",
        "Management returns money rather than write bad business."],
       ["Reinsurance prices are falling.",
        "A year with several large hurricanes would dent profit.",
        "Growth has paused while it waits for better prices."],
       "Admired for discipline; the question is how long the soft market lasts.",
       "January 2027 reinsurance renewals, buybacks, hurricane losses.",
       (5, 3, 5, 5)),

    C("CINF", "Cincinnati Financial Corporation", "financials", "Fairfield, Ohio", 1950,
       "Stephen Spray", "Nasdaq", 176.57, 0.15354, 0, 13.95,
       [0.0605, 0.0593, 0.058, 0.0568, 0.0555], 0.1669, 0.1192, 0.09, 0.024,
       "Cincinnati Financial sells business and home insurance through independent local "
       "agents, whom it treats as partners. Unlike most insurers it keeps a big share of its "
       "money in stocks, and it has raised its dividend for 65 years.",
       [('Commercial lines', 46), ('Personal lines', 29), ('Excess and surplus', 7), ('Life', 5), ('Investments', 13)],
       ["Agents are loyal because it pays claims fairly and quickly.",
        "Investment gains have built a very strong balance sheet.",
        "One of the longest dividend records in America."],
       ["Its stock portfolio makes results swing.",
        "Los Angeles fires and Midwest storms have been costly.",
        "Prices are softening."],
       "A steady, old-fashioned insurer that deserves its reputation.",
       "Combined ratio, storm losses, stock market.",
       (4, 3, 5, 5)),

    C("WRB", "W. R. Berkley Corporation", "financials", "Greenwich, Connecticut", 1967,
       "W. Robert Berkley Jr.", "NYSE", 72.42, 0.38884, 0, 14.87,
       [0.0787, 0.0775, 0.0762, 0.075, 0.0737], 0.1069, 0.1017, 0.088, 0.026,
       "W. R. Berkley is a group of about 60 small insurance companies, each focused on an "
       "unusual risk, from fine art to energy sites. William Berkley founded it as a student "
       "in 1967, and his son Rob now runs it. Japan's Mitsui Sumitomo has bought about 15%.",
       [('Insurance', 88), ('Reinsurance and other', 12)],
       ["Specialist units know their niches better than big insurers do.",
        "Returns on equity are close to 20% in good years.",
        "The family owns a large stake."],
       ["Prices are weakening in several niches.",
        "Jury awards in the US keep rising.",
        "The valuation assumes high returns continue."],
       "High quality, rarely cheap.",
       "Rate changes by line, casualty reserves, Mitsui Sumitomo stake.",
       (5, 3, 4, 5)),

    C("PFG", "Principal Financial Group, Inc.", "financials", "Des Moines, Iowa", 1879,
       "Deanna Strable", "Nasdaq", 95.77, 0.21238, 0, 16.63,
       [0.0387, 0.0375, 0.0363, 0.035, 0.0338], 0.1035, 0.099, 0.098, 0.022,
       "Principal runs retirement plans for small and medium-sized American companies and "
       "manages about $800 billion. It also sells employee benefits and has pension "
       "businesses in Brazil, Chile and Mexico. It earns fees on the savings it manages and a "
       "margin on the insurance it sells to employers.",
       [('Retirement and income', 45), ('Asset management', 29), ('Benefits and protection', 26)],
       ["Small companies are being pushed to offer pensions, and it serves them well.",
        "It needs little capital, so most profit is returned.",
        "Life insurance risk has been sold off."],
       ["Its investment funds have been losing clients' money.",
        "Fees are under pressure.",
        "Pension reform in Latin America is unpredictable."],
       "A solid cash generator with little growth.",
       "Fund flows, retirement deposits, buybacks.",
       (3, 3, 4, 4)),

    C("AIZ", "Assurant, Inc.", "financials", "Atlanta, Georgia", 1892,
       "Keith Demmings", "NYSE", 299.92, 0.04908, 0, 13.46,
       [0.068, 0.0668, 0.0655, 0.0643, 0.063], 0.0697, 0.0693, 0.09, 0.023,
       "Assurant protects things people buy: it runs phone insurance for T-Mobile and other "
       "carriers, sells extended warranties on cars, and provides home insurance when a "
       "mortgage holder lets a policy lapse.",
       [('Global Lifestyle (phones and cars)', 76), ('Global Housing', 24)],
       ["Long contracts with phone companies and carmakers.",
        "Housing insurance has been unusually profitable.",
        "It repairs and resells used phones, a growing business."],
       ["A few big partners provide much of the revenue.",
        "Hurricanes affect the housing arm.",
        "Car warranty claims have been costly."],
       "A quiet niche leader with rising earnings.",
       "Mobile contracts, storm losses, auto claims.",
       (4, 3, 4, 4)),

    C("EG", "Everest Group, Ltd.", "financials", "Hamilton, Bermuda", 1973,
       "James Williamson", "NYSE", 389.61, 0.03704, 0, 16.2,
       [0.05, 0.0488, 0.0475, 0.0463, 0.045], 0.1011, 0.0979, 0.095, 0.022,
       "Everest is one of the world's largest reinsurers, meaning it insures insurance "
       "companies. After losses in US liability cover, it sold most of its retail insurance "
       "business to AIG and is returning to what it does best.",
       [('Reinsurance', 77), ('Insurance', 23)],
       ["The shares trade near book value even though returns are above 12%.",
        "Leaving retail insurance frees capital.",
        "Property reinsurance remains profitable."],
       ["It has had to add to reserves for old US lawsuits several times.",
        "Reinsurance prices are falling.",
        "One very bad hurricane season would hurt."],
       "Cheap because trust in its past reserves is low.",
       "Reserve reviews, January renewals, buybacks.",
       (3, 2, 4, 3)),

    C("GL", "Globe Life Inc.", "financials", "McKinney, Texas", 1900,
       "Matt Darden and Frank Svoboda", "NYSE", 138.4, 0.07543, 0, 6.27,
       [0.0293, 0.028, 0.0268, 0.0255, 0.0243], 0.1791, 0.1847, 0.09, 0.02,
       "Globe Life sells small life and health insurance policies to working families, often "
       "at their kitchen table, through agencies such as American Income Life. Typical "
       "policies cost less than $50 a month.",
       [('Life insurance', 70), ('Health insurance', 30)],
       ["Its customers are ignored by larger insurers.",
        "Costs are low and margins are high and stable.",
        "It buys back about 5% of its shares each year."],
       ["A short seller accused some agents of misconduct in 2024.",
        "Agent recruiting is hard work with high turnover.",
        "Families cancel policies when money is tight."],
       "Very steady earnings at a modest price.",
       "Agent count, premium growth, buybacks.",
       (4, 2, 3, 5)),

    C("L", "Loews Corporation", "financials", "New York, New York", 1969,
       "Benjamin Tisch", "NYSE", 103.13, 0.20227, 0, 18.69,
       [0.0472, 0.046, 0.0447, 0.0435, 0.0422], 0.0892, 0.0966, 0.088, 0.022,
       "Loews is a holding company built by the Tisch family. It owns 92% of the insurer CNA "
       "Financial, all of Boardwalk Pipelines, and the Loews hotels, several of them at "
       "Universal's parks in Orlando. The Tisch family runs it, and the company regularly "
       "buys back its own shares when they trade below the value of what it owns.",
       [('CNA Financial (insurance)', 80), ('Boardwalk Pipelines', 12), ('Loews Hotels', 6), ('Corporate and other', 2)],
       ["The parts are worth more than the whole trades for.",
        "It has bought back a large share of its stock over the years.",
        "Gas pipelines are in demand again."],
       ["Holding companies often trade at a discount for good.",
        "CNA has old long-term care policies that could cost more.",
        "Few analysts follow it."],
       "A patient family vehicle, bought for value.",
       "CNA results, Boardwalk expansion, buybacks.",
       (4, 2, 5, 5)),

    C("AMP", "Ameriprise Financial, Inc.", "financials", "Minneapolis, Minnesota", 1894,
       "James Cracchiolo", "NYSE", 470.05, 0.08682, 0, 20.14,
       [0.06, 0.0575, 0.055, 0.0525, 0.05], 0.205, 0.205, 0.105, 0.023,
       "Ameriprise began in 1894 and was part of American Express until 2005. About 10,000 "
       "advisers manage more than $1 trillion for American families, and it owns the fund "
       "manager Columbia Threadneedle. Its advisers are paid mainly as a share of the savings "
       "they look after, so income rises and falls with markets.",
       [('Advice and wealth management', 62), ('Asset management', 20), ('Retirement and protection', 18)],
       ["Advice brings in most of the profit and needs little capital.",
        "It has cut its share count by about two thirds since 2005.",
        "Costs are tightly controlled."],
       ["Its funds lose money to index funds each year.",
        "Investors worry that AI could replace advisers.",
        "Earnings follow the stock market."],
       "One of the best returns of capital in finance.",
       "Client flows, adviser recruiting, buybacks.",
       (5, 3, 4, 5)),

    C("CBOE", "Cboe Global Markets, Inc.", "financials", "Chicago, Illinois", 1973,
       "Craig Donohue", "Cboe BZX", 370.69, 0.10432, -1.08, 5.28,
       [0.08, 0.0725, 0.065, 0.0575, 0.05], 0.29, 0.3, 0.081, 0.026,
       "Cboe owns the exchange where options on the S&P 500 and the VIX volatility index "
       "trade, and nobody else is allowed to offer them. It invented listed options in 1973. "
       "A new chief executive, Craig Donohue, is selling side businesses to focus on this "
       "core.",
       [('Options', 64), ('North American equities', 15), ('Europe and Asia Pacific', 12), ('Futures and FX', 9)],
       ["Exclusive S&P 500 and VIX options have pricing power.",
        "Trading in options that expire the same day keeps growing.",
        "More volatile markets mean more business."],
       ["Its contract with S&P is central to everything.",
        "Calm markets reduce trading.",
        "Prediction markets are a new competitor for traders."],
       "A near-monopoly that does best when others are nervous.",
       "Index options volume, asset sales, new products.",
       (5, 3, 5, 5)),

    C("BRO", "Brown & Brown, Inc.", "financials", "Daytona Beach, Florida", 1939,
       "J. Powell Brown", "NYSE", 72.68, 0.33173, 7.0, 6.81,
       [0.07, 0.0663, 0.0625, 0.0588, 0.055], 0.2188, 0.2188, 0.083, 0.026,
       "Brown & Brown is one of the largest insurance brokers in the United States. It has "
       "grown for decades by buying hundreds of small agencies and leaving them to run "
       "locally. Its biggest purchase, Accession, closed in 2025 for almost $10 billion.",
       [('Retail', 58), ('Specialty distribution', 42)],
       ["Brokers earn a commission without taking insurance risk.",
        "Margins are the highest in the industry.",
        "There are thousands more small agencies to buy."],
       ["Falling insurance prices reduce commissions.",
        "A group of staff left for a rival in late 2025.",
        "Investors fear AI could sell simple policies directly."],
       "A long-time winner going through its slowest patch in years.",
       "Organic growth, Accession integration, insurance prices.",
       (5, 3, 3, 5)),

    C("WTW", "Willis Towers Watson Public Limited Company", "financials", "London, United Kingdom", 1828,
       "Carl Hess", "Nasdaq", 345.12, 0.09223, 5.44, 10.1,
       [0.055, 0.0525, 0.05, 0.0475, 0.045], 0.1673, 0.1673, 0.084, 0.024,
       "WTW advises companies on pensions, health benefits and pay, and arranges insurance "
       "for large risks such as ships, factories and construction projects. It is the "
       "third-largest insurance broker after Marsh and Aon.",
       [('Health, wealth and career', 57), ('Risk and broking', 43)],
       ["Pension and benefits advice is renewed year after year.",
        "Margins still trail Marsh and Aon, which leaves room to improve.",
        "It buys back plenty of stock."],
       ["Softer insurance prices slow growth.",
        "Companies may use AI for some consulting work.",
        "It has lost teams to rivals before."],
       "Good progress, still valued below its bigger peers.",
       "Organic growth, margin targets, Newfront integration.",
       (4, 3, 4, 4)),

    C("ERIE", "Erie Indemnity Company", "financials", "Erie, Pennsylvania", 1925,
       "Brian Bolash (interim)", "Nasdaq", 255.04, 0.05231, -0.24, 4.12,
       [0.06, 0.0575, 0.055, 0.0525, 0.05], 0.135, 0.145, 0.083, 0.025,
       "Erie Indemnity manages the Erie Insurance Exchange, which insures cars and homes in "
       "12 states and is owned by its policyholders. Erie Indemnity simply takes a fee of 25% "
       "of every premium, whether or not claims are high.",
       [('Management fee, policy issuance and renewal', 75), ('Administrative services and other', 25)],
       ["The fee grows with premiums and carries no insurance risk.",
        "Its customers are among the most satisfied in the industry.",
        "No debt to speak of."],
       ["Growth has stalled after large price increases.",
        "The Exchange has suffered heavy storm losses.",
        "A cyberattack in 2025 disrupted it for weeks."],
       "An unusual, high-quality business that has lost momentum.",
       "Policies in force, Exchange surplus, new auto product.",
       (4, 2, 5, 4)),

    C("TROW", "T. Rowe Price Group, Inc.", "financials", "Baltimore, Maryland", 1937,
       "Robert Sharps", "Nasdaq", 94.13, 0.21332, -2.93, 7.7,
       [0.015, 0.0163, 0.0175, 0.0187, 0.02], 0.245, 0.235, 0.108, 0.018,
       "T. Rowe Price manages about $1.8 trillion, two thirds of it in American retirement "
       "accounts, using research-driven stock picking. Goldman Sachs bought a stake in 2025 "
       "to sell private investments together.",
       [('Investment advisory fees', 90), ('Capital allocation and administrative fees', 10)],
       ["Its target-date retirement funds are still winning clients.",
        "No net debt and a dividend yield close to 5%.",
        "It is catching up in active exchange-traded funds."],
       ["Money leaves its stock funds every year for cheaper index funds.",
        "Fees keep falling.",
        "Profit depends on the level of the stock market."],
       "Cheap and well financed, but shrinking slowly.",
       "Fund flows, fee rates, Goldman partnership.",
       (4, 1, 5, 4)),

    C("IVZ", "Invesco Ltd.", "financials", "Atlanta, Georgia", 1935,
       "Andrew Schlossberg", "NYSE", 27.82, 0.43961, 0.7, 6.9,
       [0.05, 0.045, 0.04, 0.035, 0.03], 0.155, 0.18, 0.112, 0.018,
       "Invesco manages more than $2 trillion and is best known for the QQQ fund, which "
       "tracks the Nasdaq-100. It changed QQQ's legal structure in late 2025 so that it could "
       "finally earn a proper fee on it. It earns a small yearly fee on every dollar it "
       "manages, so falling markets hurt twice: assets shrink and customers leave.",
       [('Exchange-traded and index funds', 38), ('Fundamental equity', 18), ('Fixed income and private markets', 28), ('China venture and other', 16)],
       ["QQQ now makes a real profit.",
        "Its Chinese venture is growing quickly.",
        "Money is flowing in, unlike at many rivals."],
       ["Investors choose its cheapest products, so revenue grows slower than assets.",
        "Older active funds are shrinking.",
        "A tech sell-off would hit QQQ."],
       "A turnaround helped by one famous fund.",
       "QQQ fee income, flows, preferred stock repayment.",
       (3, 3, 3, 3)),

    C("BEN", "Franklin Resources, Inc.", "financials", "San Mateo, California", 1947,
       "Jennifer Johnson", "NYSE", 31.12, 0.51125, 0, 9.32,
       [0.03, 0.0287, 0.0275, 0.0263, 0.025], 0.105, 0.13, 0.11, 0.018,
       "Franklin Templeton manages about $1.7 trillion. The Johnson family has run it since "
       "1947. It has bought a string of firms, including Legg Mason and several "
       "private-market managers, to replace money leaving its traditional funds.",
       [('Fixed income', 27), ('Equity', 41), ('Alternatives', 16), ('Multi-asset and cash', 16)],
       ["Private-market funds are raising record amounts.",
        "A long history as a dividend payer.",
        "It is a leader in putting funds on blockchains."],
       ["Its Western Asset bond unit lost clients after an investigation.",
        "Integrating many brands is costly.",
        "Fees decline every year."],
       "High yield, uncertain growth.",
       "Western Asset outflows, alternatives fundraising, costs.",
       (3, 2, 4, 3)),

    C("RKT.US", "Rocket Companies, Inc.", "financials", "Detroit, Michigan", 1985,
       "Varun Krishna", "NYSE", 15.59, 2.83772, 6.0, 10.24,
       [0.22, 0.1825, 0.145, 0.1075, 0.07], 0.13, 0.24, 0.12, 0.025,
       "Rocket is the largest mortgage lender in the United States. In 2025 it bought the "
       "home-search site Redfin and the biggest mortgage servicer, Mr. Cooper, so it can now "
       "help people find a home, lend them the money and collect the payments. It is not "
       "related to Britain's Reckitt, which also uses the ticker RKT.",
       [('Loan origination and sales', 50), ('Servicing', 36), ('Redfin and other', 14)],
       ["It services about one in six US mortgages and can offer each owner their next loan.",
        "Lower interest rates would set off a wave of refinancing.",
        "AI tools let each loan officer handle more clients."],
       ["Mortgage volumes depend on interest rates it cannot control.",
        "Combining three companies is complicated.",
        "The founder's family controls the votes."],
       "A bet on lower rates and on owning the whole home-buying journey.",
       "Mortgage rates, refinancing volumes, Mr. Cooper savings.",
       (4, 5, 3, 3)),

    C("GPN", "Global Payments Inc.", "financials", "Atlanta, Georgia", 1967,
       "Cameron Bready", "NYSE", 87.83, 0.2646, 18.13, 11.49,
       [0.045, 0.045, 0.045, 0.045, 0.045], 0.24, 0.27, 0.103, 0.02,
       "Global Payments helps shops and restaurants take card payments. In January 2026 it "
       "bought Worldpay and sold its card-issuing arm to FIS, making it one of the largest "
       "payment processors in the world, handling around $4 trillion a year.",
       [('Merchant solutions', 100)],
       ["Worldpay brings scale, online payments and large savings.",
        "Management plans to return $7.5 billion to shareholders by 2027.",
        "Priced at about six times earnings."],
       ["Investors disliked the deal and the debt that came with it.",
        "Stripe, Adyen, Toast and Square are taking share.",
        "Years of acquisitions have made it hard to judge."],
       "Extremely cheap; it has to prove that the merger works.",
       "Worldpay integration, Genius point-of-sale rollout, debt reduction.",
       (3, 3, 2, 2)),

    C("FIS", "Fidelity National Information Services, Inc.", "financials", "Jacksonville, Florida", 1968,
       "Stephanie Ferris", "NYSE", 24.19, 0.5155, 20.11, 12.94,
       [0.045, 0.0437, 0.0425, 0.0413, 0.04], 0.175, 0.19, 0.096, 0.02,
       "FIS provides the software that thousands of banks use to run accounts, cards and "
       "payments. In January 2026 it bought Global Payments' issuer business, which processes "
       "cards for many of the world's largest banks, and gave up its last stake in Worldpay.",
       [('Banking solutions', 73), ('Capital market solutions', 27)],
       ["Banks almost never replace the system at their core.",
        "Card processing for big banks adds steady income.",
        "Free cash flow should rise sharply as one-off costs end."],
       ["Debt rose to pay for the purchase.",
        "Mergers among banks remove customers.",
        "The company has disappointed investors before."],
       "Low expectations and a low price for a sticky business.",
       "Cash conversion, debt reduction, bank technology spending.",
       (3, 3, 2, 2)),

    C("CPAY", "Corpay, Inc.", "financials", "Atlanta, Georgia", 2000,
       "Ronald Clarke", "NYSE", 471.49, 0.06397, 6.3, 5.23,
       [0.1, 0.0938, 0.0875, 0.0813, 0.075], 0.2543, 0.2543, 0.1, 0.025,
       "Corpay, once called Fleetcor, helps companies pay for fuel, tolls, hotels and "
       "suppliers, and converts currency for businesses that trade abroad. Ron Clarke has led "
       "it since 2000. It earns a small share of each payment, and more when companies pay "
       "suppliers in other currencies.",
       [('Corporate payments and foreign exchange', 43), ('Vehicle payments', 42), ('Lodging and other', 15)],
       ["Cross-border payments are growing at a double-digit rate.",
        "Mastercard bought a stake in that business.",
        "It turns most of its profit into cash."],
       ["Electric cars will slowly reduce fuel card use.",
        "It relies on acquisitions.",
        "Regulators once fined it over hidden fees."],
       "A fast grower at a moderate price.",
       "Cross-border growth, Alpha integration, fuel prices.",
       (4, 4, 3, 4)),

    C("FDS", "FactSet Research Systems Inc.", "financials", "Norwalk, Connecticut", 1978,
       "Sanoke Viswanathan", "NYSE", 303.49, 0.03526, 1.27, 2.48,
       [0.055, 0.0537, 0.0525, 0.0513, 0.05], 0.2853, 0.2853, 0.089, 0.024,
       "FactSet sells financial data and software to investment managers, banks and wealth "
       "advisers. About 9,000 clients pay for it by subscription, and more than 90% renew "
       "each year. Sanoke Viswanathan took over as chief executive in September 2025.",
       [('Buy-side clients', 82), ('Sell-side clients', 18)],
       ["Revenue has grown every year for more than 40 years.",
        "Its data sits inside clients' daily work.",
        "It has opened its data to AI assistants early."],
       ["Investors fear AI will make data terminals less valuable.",
        "Asset managers are cutting costs.",
        "Margins are falling as it invests."],
       "A quality company the market suddenly doubts.",
       "Subscription growth, AI products, margins.",
       (4, 3, 5, 4)),

    C("EFX", "Equifax Inc.", "financials", "Atlanta, Georgia", 1899,
       "Mark Begor", "NYSE", 167.61, 0.117, 5.02, 6.59,
       [0.09, 0.0862, 0.0825, 0.0788, 0.075], 0.1669, 0.1669, 0.09, 0.027,
       "Equifax keeps the credit records of hundreds of millions of people. Its most valuable "
       "asset is The Work Number, a database of income and employment for over 190 million "
       "American jobs that lenders and governments pay to check.",
       [('Workforce Solutions', 43), ('US Information Solutions', 34), ('International', 23)],
       ["No rival has income data on this scale.",
        "A costly move to the cloud is finished, so cash flow is rising.",
        "Government agencies need to verify benefit claims."],
       ["Mortgage activity is far below normal.",
        "FICO is trying to sell scores directly to lenders.",
        "A data breach like 2017's would be devastating."],
       "Strong assets waiting for housing to recover.",
       "Mortgage enquiries, government contracts, FICO dispute.",
       (4, 4, 3, 4)),

    C("VRSK", "Verisk Analytics, Inc.", "financials", "Jersey City, New Jersey", 1971,
       "Lee Shavel", "Nasdaq", 206.91, 0.12827, 4.07, 3.18,
       [0.065, 0.0638, 0.0625, 0.0612, 0.06], 0.3459, 0.3459, 0.082, 0.027,
       "Verisk collects claims and risk data from almost every US insurer and sells it back "
       "to them as prices, policy wording and fraud checks. Most American home and business "
       "policies are based on its forms.",
       [('Underwriting', 70), ('Claims', 30)],
       ["Insurers all contribute data, which no newcomer could gather.",
        "Over 80% of revenue comes from subscriptions.",
        "Margins are above 55%."],
       ["Fewer storms mean less claims work.",
        "A large acquisition was called off in 2025.",
        "Investors worry about AI competition."],
       "A hidden monopoly whose growth has slowed a little.",
       "Organic growth, AI products, storm activity.",
       (5, 3, 4, 5)),

]
