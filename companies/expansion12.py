"""Expansion coverage, part twelve: technology, media and finance (December 2026).

Prices, shares, debt, sales and cash flow are the latest reported figures in a
market data table of 28 December 2026 (last twelve months, in US dollars). For
about a hundred of the companies they were compared with their SEC filings.
Net debt leaves out ordinary shop and office leases, because the rent is already
paid out of the cash flow. The year-five margins and growth are our estimates.
"""
from companies.schema import C

EXPANSION12 = [

    # ============================== FRONTIER ==============================

    C("ANT", "Anthropic, PBC", "frontier", "San Francisco, California", 2021,
       "Dario Amodei", "Nasdaq", 157.05, 18.8, -210.0, 35.28,
       [2.25, 0.92, 0.46, 0.23, 0.12], 0.14, 0.25, 0.125, 0.032,
       "Anthropic makes the Claude family of AI models. It was founded by former OpenAI "
       "researchers and listed in November 2026 in the largest stock market debut ever, "
       "at $83 a share. Most of its sales come from businesses and developers that pay "
       "for what they use; the rest is subscriptions. For the first two years the model "
       "uses the average analyst sales forecast, then halves the growth rate each year.",
       [("Pay-as-you-use access", 79), ("Subscriptions", 21)],
       ["Sales rose from $1.4 billion to $17.0 billion between the third quarters of 2025 "
        "and 2026.",
        "Existing customers spend far more each year.",
        "It holds a very large cash pile after its listing."],
       ["It has promised to spend hundreds of billions of dollars on computing power.",
        "OpenAI, Google and others compete hard, and prices of AI keep falling.",
        "The share price already assumes years of extreme growth."],
       "Most analysts rate it a buy, on forecasts that nobody can be sure of.",
       "Quarterly sales growth, computing costs, end of the lock-up on employees' shares.",
       (3, 5, 4, 4)),

    # ============================== SOFTWARE AND INTERNET ==============================

    C("SNAP", "Snap Inc.", "software", "Santa Monica, California", 2011,
       "Evan Spiegel", "NYSE", 5.85, 1.7265, 0.67, 6.57,
       [0.1376, 0.122, 0.1063, 0.0906, 0.075], 0.1182, 0.1182, 0.11, 0.028,
       "Snap owns Snapchat, the picture messaging app used by almost 500 million people a "
       "day, most of them young. It earns its money mainly from adverts. A growing part "
       "comes from users who pay for extras such as Snapchat+. It is also developing "
       "glasses that add images to what you see.",
       [("Advertising", 87), ("Subscriptions and other", 13)],
       ["Very strong with people under 25.",
        "Paid subscriptions are growing quickly.",
        "Cash flow is now positive."],
       ["Meta, TikTok and YouTube have far bigger advertising machines.",
        "It pays staff heavily in shares, which dilutes owners.",
        "Smart glasses cost a lot and may never pay off."],
       "Investors doubt it can turn a huge audience into real profit.",
       "Advertising growth, subscriber numbers, launch of its glasses.",
       (2, 3, 3, 3)),

    C("ZM", "Zoom Communications, Inc.", "software", "San Jose, California", 2011,
       "Eric Yuan", "Nasdaq", 88.43, 0.28961, -11.0, 5.05,
       [0.0516, 0.0516, 0.0516, 0.0516, 0.0516], 0.3702, 0.33, 0.097, 0.028,
       "Zoom became a household name during the pandemic with its video meetings. It has "
       "since added phone lines, call-centre software and an AI assistant. It has no debt "
       "and several billion dollars in cash. It also owns stakes in other companies, "
       "including an early one in Anthropic.",
       [("Business customers", 61), ("Individuals and small firms", 39)],
       ["Turns more than a third of sales into cash.",
        "Huge cash pile and no debt.",
        "Phone and call-centre products are growing."],
       ["Microsoft gives Teams away with Office.",
        "Overall growth is slow.",
        "The value of its investments can swing."],
       "A cash machine that needs a new source of growth.",
       "AI products, call-centre sales, share buybacks.",
       (4, 2, 5, 3)),

    C("TOST", "Toast, Inc.", "software", "Boston, Massachusetts", 2011,
       "Aman Narang", "NYSE", 34.37, 0.58103, -1.85, 7.15,
       [0.2209, 0.1844, 0.1479, 0.1115, 0.075], 0.0845, 0.12, 0.105, 0.028,
       "Toast makes the tills, card readers and software that restaurants use to take "
       "orders, pay staff and manage stock. Its main income is a small fee on every card "
       "payment. It serves well over 150,000 locations and is moving into food shops, "
       "hotels and other countries.",
       [("Card payments", 82), ("Software subscriptions", 14), ("Hardware and services", 4)],
       ["Restaurants rarely change systems once installed.",
        "Still has a small share of a big market.",
        "Profit is growing faster than sales."],
       ["Restaurants suffer first in a recession.",
        "Square, Clover and others compete on price.",
        "Card fees could be regulated."],
       "One of the steadiest growth stories in payments.",
       "New locations, sales abroad, profit margin.",
       (4, 5, 5, 4)),

    C("DOCU", "Docusign, Inc.", "software", "San Francisco, California", 2003,
       "Allan Thygesen", "Nasdaq", 80.84, 0.1853, -0.76, 3.44,
       [0.0889, 0.0833, 0.0778, 0.0722, 0.0667], 0.3681, 0.34, 0.096, 0.028,
       "Docusign is the leader in signing documents online. It now wants to manage the "
       "whole life of a contract, from the first draft to the renewal, with a product "
       "called Intelligent Agreement Management. It has no debt and buys back many of its "
       "own shares.",
       [("Subscriptions", 98), ("Services", 2)],
       ["The best-known name in electronic signatures.",
        "Strong cash flow and no debt.",
        "New contract tools give customers a reason to spend more."],
       ["Signatures are becoming a cheap, common feature.",
        "Adobe and AI start-ups compete.",
        "Growth is only in single digits."],
       "Good cash flow, but investors want proof that growth can pick up.",
       "Adoption of its new platform, renewals, buybacks.",
       (4, 2, 5, 3)),

    C("U", "Unity Software Inc.", "software", "San Francisco, California", 2004,
       "Matthew Bromberg", "NYSE", 53.49, 0.44382, -0.13, 2.18,
       [0.2086, 0.1752, 0.1418, 0.1084, 0.075], 0.2784, 0.28, 0.108, 0.028,
       "Unity makes the software used to build a large share of the world's mobile games. "
       "It earns more from the other half of the business: an advertising network that "
       "helps game makers find players. A new AI system for those adverts, called Vector, "
       "brought growth back in 2026.",
       [("Advertising (Grow)", 66), ("Game-making software (Create)", 34)],
       ["Its game engine is a standard for mobile games.",
        "The new advertising system is working.",
        "It is leaving weaker businesses."],
       ["AppLovin is much bigger in game advertising.",
        "It still loses money under standard accounting.",
        "Game makers lost trust in it after a pricing row in 2023."],
       "A turnaround that now shows in the numbers.",
       "Growth of Vector, new pricing, first real profits.",
       (3, 4, 3, 4)),

    C("RBRK", "Rubrik, Inc.", "software", "Palo Alto, California", 2014,
       "Bipul Sinha", "NYSE", 142.82, 0.20921, -0.6, 1.65,
       [0.3818, 0.3051, 0.2284, 0.1517, 0.075], 0.1864, 0.24, 0.098, 0.028,
       "Rubrik protects company data so that it can be restored quickly after a cyber "
       "attack. Its customers include banks, hospitals and governments. It listed in 2024 "
       "and is adding tools that watch and undo the actions of AI agents.",
       [("Subscriptions", 96), ("Other", 4)],
       ["Ransomware makes its product a must-have.",
        "Sales are growing by more than 30% a year.",
        "It has started to produce cash."],
       ["Heavy pay in shares.",
        "Cohesity, Commvault and Veeam are strong rivals.",
        "The valuation leaves little room for error."],
       "Seen as one of the best young security companies.",
       "Subscription growth, cash flow, AI products.",
       (3, 5, 4, 4)),

    C("IOT", "Samsara Inc.", "software", "San Francisco, California", 2015,
       "Sanjit Biswas", "NYSE", 43.14, 0.58739, -0.78, 1.97,
       [0.2973, 0.2417, 0.1862, 0.1306, 0.075], 0.1302, 0.22, 0.101, 0.028,
       "Samsara puts cameras and sensors in lorries, vans and machines and turns the data "
       "into software for fleet managers. It helps avoid accidents, save fuel and find "
       "lost equipment. Its founders sold their previous company, Meraki, to Cisco.",
       [("Subscriptions", 98), ("Other", 2)],
       ["Customers save money quickly, often through lower insurance costs.",
        "Large customers keep adding more vehicles.",
        "Lots of data to train its AI on."],
       ["Growth is slowing as it gets bigger.",
        "Motive and Geotab compete, and there are legal disputes over patents.",
        "Pays staff heavily in shares."],
       "A quality growth company at a demanding price.",
       "Large customer wins, growth abroad, cash margin.",
       (4, 5, 5, 4)),

    C("NTNX", "Nutanix, Inc.", "software", "San Jose, California", 2009,
       "Rajiv Ramaswami (successor being sought)", "Nasdaq", 50.28, 0.27267, -1.08, 2.96,
       [0.1291, 0.1156, 0.1021, 0.0885, 0.075], 0.296, 0.28, 0.095, 0.028,
       "Nutanix makes software that lets companies run their own data centre like a "
       "private cloud. It is winning customers from VMware, whose new owner Broadcom "
       "raised prices sharply. Its chief executive has said he will leave once a "
       "successor is found.",
       [("Software", 52), ("Support", 48)],
       ["Unhappy VMware customers are looking for an alternative.",
        "Good cash flow.",
        "Partnerships with Dell and NVIDIA open new doors."],
       ["Changing systems takes customers years.",
        "The change of chief executive adds doubt.",
        "Large cloud companies compete for the same work."],
       "A main winner from changes at VMware, though slower than hoped.",
       "New chief executive, customer wins, sales growth.",
       (3, 3, 4, 4)),

    C("DT", "Dynatrace, Inc.", "software", "Waltham, Massachusetts", 2005,
       "Rick McConnell", "NYSE", 52.82, 0.28701, -0.65, 2.18,
       [0.1777, 0.152, 0.1263, 0.1007, 0.075], 0.2655, 0.2655, 0.095, 0.028,
       "Dynatrace watches a company's websites, apps and servers and finds the cause of "
       "problems automatically. It mostly serves very large companies such as banks and "
       "airlines. It has no debt.",
       [("Subscriptions", 96), ("Services", 4)],
       ["Customers rarely leave.",
        "Already profitable, unlike many software rivals.",
        "AI systems also need watching."],
       ["Datadog is growing faster.",
        "Big customers are cutting the number of tools they use.",
        "Large deals can slip from one quarter to the next."],
       "Steady and profitable, but overshadowed by Datadog.",
       "Large contracts, growth in log management, AI monitoring.",
       (4, 3, 5, 4)),

    C("S", "SentinelOne, Inc.", "software", "Mountain View, California", 2013,
       "Tomer Weingarten", "NYSE", 34.57, 0.34683, -0.24, 1.15,
       [0.208, 0.1748, 0.1415, 0.1083, 0.075], 0.0374, 0.16, 0.096, 0.028,
       "SentinelOne protects laptops, servers and cloud systems from hackers with "
       "software that reacts by itself. It is the main independent rival to CrowdStrike. "
       "It has just started to produce a little cash.",
       [("Subscriptions", 100)],
       ["Good technology with high test scores.",
        "Growing by about 20% a year.",
        "Often named as a takeover target."],
       ["CrowdStrike, Microsoft and Palo Alto are far bigger.",
        "Still loses money.",
        "Pays staff heavily in shares."],
       "Cheaper than CrowdStrike, for good reasons.",
       "New customers, AI products, cash flow.",
       (2, 4, 4, 3)),

    C("PAYC", "Paycom Software, Inc.", "software", "Oklahoma City, Oklahoma", 1998,
       "Chad Richison", "NYSE", 245.56, 0.04504, 0.55, 2.19,
       [0.0949, 0.089, 0.083, 0.0771, 0.0712], 0.301, 0.301, 0.098, 0.028,
       "Paycom sells payroll and staff management software to American companies. "
       "Employees do much of the work themselves through an app, which saves time for the "
       "employer. The founder still runs the company.",
       [("Software", 93), ("Interest on client money", 6), ("Setup and other", 1)],
       ["About 95% of sales repeat every year.",
        "High profit margin.",
        "Large share buybacks."],
       ["Growth has slowed from 30% to under 10%.",
        "Paylocity, ADP and Workday compete for the same clients.",
        "Lower interest rates reduce income from client money."],
       "A former star that now has to win back growth investors.",
       "New customers, client retention, buybacks.",
       (4, 2, 4, 3)),

    C("PCTY", "Paylocity Holding Corporation", "software", "Schaumburg, Illinois", 1997,
       "Toby Williams", "Nasdaq", 179.18, 0.05196, -0.06, 1.81,
       [0.1063, 0.0985, 0.0907, 0.0828, 0.075], 0.2713, 0.2713, 0.095, 0.028,
       "Paylocity sells payroll and human resources software to companies with roughly 10 "
       "to 5,000 employees. It has been adding tools for finance teams, such as managing "
       "expenses. Almost all of its income is recurring.",
       [("Software", 92), ("Interest on client money", 8)],
       ["Customers rarely leave.",
        "Growing faster than its bigger rivals.",
        "New finance tools give it more to sell."],
       ["Hiring slows in a recession.",
        "Very competitive market.",
        "Lower interest rates hurt income from client money."],
       "Well run, in a market that has cooled.",
       "New clients, sales per client, interest rates.",
       (4, 3, 5, 3)),

    C("MANH", "Manhattan Associates, Inc.", "software", "Atlanta, Georgia", 1990,
       "Eric Clark", "Nasdaq", 231.27, 0.05807, -0.2, 1.16,
       [0.0842, 0.0789, 0.0737, 0.0684, 0.0631], 0.3273, 0.3273, 0.095, 0.03,
       "Manhattan makes the software that runs large warehouses, delivery fleets and shop "
       "stock for retailers and distributors. It is moving customers from old installed "
       "systems to its cloud version. It has no debt.",
       [("Services", 47),
        ("Cloud subscriptions", 38),
        ("Maintenance", 12),
        ("Hardware and licences", 3)],
       ["Leader in warehouse software.",
        "Cloud sales are growing by more than 20% a year.",
        "No debt and high returns."],
       ["Services revenue rises and falls with customers' budgets.",
        "Many customers still have to move to the cloud.",
        "Expensive when growth slows."],
       "A high-quality niche leader.",
       "Cloud bookings, services recovery, new customers.",
       (5, 3, 5, 5)),

    C("SSNC", "SS&C Technologies Holdings, Inc.", "software", "Windsor, Connecticut", 1986,
       "William Stone", "Nasdaq", 82.2, 0.23479, 4.2, 6.69,
       [0.0875, 0.082, 0.0766, 0.0711, 0.0656], 0.2727, 0.25, 0.097, 0.028,
       "SS&C does the bookkeeping and record keeping for hedge funds, private equity "
       "funds and asset managers, with its own software. It is the largest administrator "
       "of alternative funds in the world. The founder built it with more than 60 "
       "acquisitions.",
       [("Services using its software", 83), ("Licences and maintenance", 17)],
       ["Very hard for a fund to change administrator.",
        "Private markets keep growing.",
        "Strong cash flow."],
       ["Carries several billion dollars of debt.",
        "Growth depends partly on acquisitions.",
        "Depends on markets and fund sizes."],
       "Dependable, and priced below other software companies.",
       "Organic growth, new outsourcing contracts, debt reduction.",
       (4, 3, 3, 4)),

    C("GWRE", "Guidewire Software, Inc.", "software", "San Mateo, California", 2001,
       "Michael Rosenbaum", "NYSE", 133.02, 0.08262, -0.99, 1.52,
       [0.198, 0.1673, 0.1365, 0.1057, 0.075], 0.2321, 0.27, 0.101, 0.03,
       "Guidewire makes the core software that insurance companies use to write policies, "
       "handle claims and send bills. Hundreds of insurers depend on it. They are now "
       "moving to its cloud version, which raises what each one pays.",
       [("Subscriptions and support", 66), ("Services", 18), ("Licences", 16)],
       ["Replacing its software is like heart surgery for an insurer.",
        "Cloud sales are growing by about a third a year.",
        "Few serious rivals for large insurers."],
       ["Sales cycles last years.",
        "Valuation is high.",
        "Investors worry that AI will make software easier to copy."],
       "The standard for insurers, moving to the cloud at last.",
       "Cloud contracts, margin, new pricing tools.",
       (4, 4, 4, 5)),

    C("PCOR", "Procore Technologies, Inc.", "software", "Carpinteria, California", 2002,
       "Ajei Gopal", "NYSE", 74.92, 0.14963, 0.33, 1.49,
       [0.165, 0.1425, 0.12, 0.0975, 0.075], 0.1913, 0.24, 0.098, 0.028,
       "Procore makes software that builders use to manage construction projects: "
       "drawings, budgets, safety and payments in one place. Owners, contractors and "
       "subcontractors all work on the same system. Former Ansys chief Ajei Gopal took "
       "over in 2025.",
       [("Subscriptions", 100)],
       ["Leader in software for large building projects.",
        "Building firms still use a lot of paper.",
        "Margins are rising under the new chief executive."],
       ["Depends on how much gets built.",
        "Autodesk and Oracle compete.",
        "Growth has slowed."],
       "Growth has slowed, but cash flow is improving.",
       "New projects, larger customers, margins.",
       (3, 3, 4, 4)),

    C("FROG", "JFrog Ltd.", "software", "Sunnyvale, California", 2008,
       "Shlomi Ben Haim", "Nasdaq", 117.46, 0.12464, -0.83, 0.642,
       [0.2778, 0.2271, 0.1764, 0.1257, 0.075], 0.3229, 0.28, 0.1, 0.028,
       "JFrog stores and checks the finished pieces of software that companies put into "
       "use. Its main product, Artifactory, is a standard among developers. As AI writes "
       "more code, there is more to store and more to check for security holes. It has "
       "large operations in Israel.",
       [("Self-managed subscriptions", 54), ("Cloud", 46)],
       ["Cloud sales are growing by around 50% a year.",
        "AI produces far more software to store and check.",
        "No debt."],
       ["GitHub and cloud companies offer similar tools.",
        "Usage can fall quickly if customers cut back.",
        "Pays staff heavily in shares."],
       "Seen as a quiet winner from AI coding.",
       "Cloud growth, security products, large customers.",
       (3, 5, 5, 4)),

    C("DOCN", "DigitalOcean Holdings, Inc.", "software", "Broomfield, Colorado", 2012,
       "Paddy Srinivasan", "NYSE", 82.82, 0.11797, 0.73, 1.1,
       [0.2763, 0.226, 0.1757, 0.1253, 0.075], 0.2005, 0.2005, 0.11, 0.028,
       "DigitalOcean rents simple, low-cost cloud servers to developers and small "
       "companies. It is growing quickly in running AI models for young AI firms. It is "
       "adding data centres to meet that demand.",
       [("Cloud services", 80), ("AI computing", 20)],
       ["AI sales have more than doubled in a year.",
        "Much simpler to use than Amazon's cloud.",
        "Profitable, unlike most small cloud companies."],
       ["Amazon, Microsoft and Google are vastly bigger.",
        "New data centres need a lot of money.",
        "Small customers can fail or leave."],
       "Growth has returned thanks to AI.",
       "AI sales, new data centres, spending per customer.",
       (3, 5, 3, 3)),

    C("DUOL", "Duolingo, Inc.", "software", "Pittsburgh, Pennsylvania", 2011,
       "Luis von Ahn", "Nasdaq", 169.0, 0.04716, -1.39, 1.18,
       [0.2261, 0.1883, 0.1505, 0.1128, 0.075], 0.3448, 0.32, 0.101, 0.028,
       "Duolingo is the world's most popular app for learning languages, with a green owl "
       "that nags you to practise. Most people use it for free with adverts; paying "
       "members bring in most of the money. In 2026 it chose to put user growth ahead of "
       "short-term sales.",
       [("Subscriptions", 84),
        ("Advertising", 8),
        ("English test", 4),
        ("Purchases in the app", 4)],
       ["Nearly 60 million people use it every day.",
        "Brings in new users almost for free.",
        "No debt and strong cash flow."],
       ["AI could make translation and tutoring free.",
        "Growth in paying members has slowed.",
        "Chess, maths and music are still unproven."],
       "The market fears AI; the company says AI makes it better.",
       "Daily users, paying members, new subjects.",
       (4, 4, 5, 4)),

    C("DBX", "Dropbox, Inc.", "software", "San Francisco, California", 2007,
       "Drew Houston", "Nasdaq", 35.86, 0.21528, 2.6, 2.53,
       [0.0, 0.0025, 0.005, 0.0075, 0.01], 0.3615, 0.34, 0.097, 0.01,
       "Dropbox stores files online for about 18 million paying users. Growth has "
       "stopped, so it cuts costs and uses its cash to buy back shares. It is testing an "
       "AI search tool called Dash.",
       [("Subscriptions", 100)],
       ["More than a third of sales becomes free cash.",
        "Buybacks shrink the share count quickly.",
        "Few users bother to move their files elsewhere."],
       ["Sales are flat.",
        "Google, Apple and Microsoft bundle storage with everything else.",
        "It has borrowed to buy back shares."],
       "Valued as a slowly melting ice cube with great cash flow.",
       "Dash adoption, paying users, buybacks.",
       (3, 1, 2, 3)),

    C("LYFT", "Lyft, Inc.", "software", "San Francisco, California", 2012,
       "David Risher", "Nasdaq", 16.22, 0.37793, -0.7, 6.91,
       [0.1012, 0.0946, 0.0881, 0.0815, 0.075], 0.1634, 0.1, 0.112, 0.028,
       "Lyft is the second-largest ride-hailing app in the United States and Canada, "
       "after Uber. In 2025 it bought Freenow to enter Europe. It is signing partnerships "
       "with robotaxi companies.",
       [("United States and Canada", 92), ("Europe", 8)],
       ["Cash flow has improved sharply.",
        "Robotaxi makers need a partner to fill their cars.",
        "Large tax savings built up in the years of losses."],
       ["Uber is several times bigger.",
        "Waymo and Tesla may go directly to customers.",
        "Insurance costs are high."],
       "Cheap, because nobody knows who wins in robotaxis.",
       "Robotaxi launches, insurance costs, Europe.",
       (3, 3, 4, 3)),

    C("ETSY", "Etsy, Inc.", "software", "Brooklyn, New York", 2005,
       "Kruti Patel Goyal", "NYSE", 74.37, 0.08619, 0.67, 2.87,
       [0.02, 0.0225, 0.025, 0.0275, 0.03], 0.1968, 0.1968, 0.111, 0.028,
       "Etsy is an online market for handmade and vintage goods. It takes a fee from each "
       "sale and sells adverts to its shops. It agreed in 2026 to sell its second-hand "
       "fashion app Depop to eBay, to focus on its main site.",
       [("Seller fees", 71), ("Advertising and services", 29)],
       ["Nobody else has the same range of handmade goods.",
        "Needs very little capital.",
        "Has cut its share count for years."],
       ["Sales on the site have hardly grown since the pandemic.",
        "Temu and Amazon sell cheap look-alikes.",
        "Shoppers cut gifts and extras first."],
       "A loved brand looking for growth.",
       "Active buyers, AI shopping assistants, buybacks.",
       (3, 2, 2, 4)),

    C("MTCH", "Match Group, Inc.", "software", "Dallas, Texas", 2009,
       "Spencer Rascoff", "Nasdaq", 43.28, 0.22759, 2.7, 3.49,
       [0.0, 0.005, 0.01, 0.015, 0.02], 0.3267, 0.3, 0.106, 0.015,
       "Match Group owns Tinder, Hinge, OkCupid and other dating apps. Tinder is losing "
       "paying users while Hinge is growing fast. A new chief executive has cut costs and "
       "is rebuilding Tinder for younger people.",
       [("Tinder", 55), ("Hinge", 20), ("Other apps", 17), ("Asia", 8)],
       ["Hinge is growing by more than 20% a year.",
        "Very high cash flow.",
        "Can pay less to Apple and Google as app store rules change."],
       ["Young people are tired of dating apps.",
        "Tinder may keep shrinking.",
        "Carries a lot of debt."],
       "Priced as a business in decline; Hinge is the counter-argument.",
       "Tinder users, Hinge abroad, app store fees.",
       (3, 2, 2, 4)),

    C("PATH", "UiPath Inc.", "software", "New York, New York", 2005,
       "Daniel Dines", "NYSE", 9.28, 0.52478, -1.2, 1.77,
       [0.1404, 0.124, 0.1077, 0.0914, 0.075], 0.2156, 0.23, 0.102, 0.028,
       "UiPath makes software robots that do repetitive office work, such as copying data "
       "from one system to another. It started in Romania. It now helps companies manage "
       "AI agents alongside those robots.",
       [("Subscriptions", 61), ("Licences", 36), ("Services", 3)],
       ["More than a billion dollars of cash and no debt.",
        "Many large customers already use it.",
        "Now profitable."],
       ["AI agents could replace its robots.",
        "Microsoft offers a cheaper tool.",
        "Growth has slowed a lot since it listed in 2021."],
       "Investors cannot decide if AI helps or kills it.",
       "AI agent sales, customer spending, margins.",
       (3, 3, 5, 3)),

    C("GTLB", "GitLab Inc.", "software", "San Francisco, California", 2014,
       "Bill Staples", "Nasdaq", 53.01, 0.16638, -1.14, 1.1,
       [0.2187, 0.1828, 0.1469, 0.1109, 0.075], 0.2262, 0.23, 0.101, 0.028,
       "GitLab gives software developers one place to write, test, secure and release "
       "code. It works fully remotely, with no head office. Companies that want to keep "
       "control of their code often choose it over GitHub.",
       [("Subscriptions", 89), ("Licences and other", 11)],
       ["One system replaces many separate tools.",
        "No debt and more than a billion dollars in cash.",
        "Popular with banks and governments that need security."],
       ["GitHub belongs to Microsoft and is larger.",
        "AI may mean fewer paid developer seats.",
        "Pays staff heavily in shares."],
       "Good product, uncertain future as AI changes coding.",
       "AI product sales, large customers, pricing.",
       (3, 4, 5, 3)),

    C("TRU", "TransUnion", "software", "Chicago, Illinois", 1968,
       "Christopher Cartwright", "NYSE", 72.61, 0.19075, 4.7, 5.04,
       [0.1345, 0.1196, 0.1047, 0.0899, 0.075], 0.1807, 0.1807, 0.103, 0.03,
       "TransUnion is one of the three American credit bureaus. Banks pay it to check how "
       "reliably people repay their debts. It also sells fraud checks and marketing data, "
       "and is strong in India, Britain, Canada and Latin America.",
       [("United States", 78), ("International", 22)],
       ["Only three companies in the United States have this data.",
        "India is growing quickly.",
        "Each new check costs almost nothing to sell."],
       ["Fewer loans mean fewer checks.",
        "Regulators watch it closely.",
        "Carries about $5 billion of debt."],
       "A strong business that follows the credit cycle.",
       "Mortgage volumes, India, debt reduction.",
       (4, 3, 3, 5)),

    C("GIB", "CGI Inc.", "software", "Montreal, Canada", 1976,
       "François Boulanger", "NYSE / TSX", 85.78, 0.20413, 2.4, 11.95,
       [0.035, 0.035, 0.035, 0.035, 0.035], 0.1412, 0.1412, 0.09, 0.024,
       "CGI advises companies and governments on technology and often runs their systems "
       "for years. It has about 94,000 people in Europe and North America. It grows by "
       "winning long contracts and by buying smaller firms.",
       [("Managed technology services", 55), ("Consulting and systems work", 45)],
       ["Long contracts give steady income.",
        "Very disciplined about costs and acquisitions.",
        "Governments are large and reliable customers."],
       ["AI may reduce the need for outsourced staff.",
        "Slow growth without acquisitions.",
        "European customers are cautious."],
       "Steady, and cheap because of the fear of AI.",
       "New contracts, acquisitions, government spending.",
       (4, 2, 4, 4)),

    # ============================== CHIPS AND HARDWARE ==============================

    C("UI", "Ubiquiti Inc.", "semis", "New York, New York", 2003,
       "Robert Pera", "NYSE", 842.15, 0.06048, -0.85, 3.57,
       [0.2937, 0.2372, 0.1806, 0.124, 0.0675], 0.2879, 0.2879, 0.104, 0.028,
       "Ubiquiti makes Wi-Fi equipment, network switches and security cameras that are "
       "popular with small companies and technology fans. It spends almost nothing on "
       "salespeople. The founder, Robert Pera, owns about 93% of the shares, so few "
       "change hands.",
       [("Business equipment", 91), ("Equipment for internet providers", 9)],
       ["Very high margins with a tiny team.",
        "Loyal users recommend it for free.",
        "Growing by almost 30% a year."],
       ["One man controls everything.",
        "Few shares trade, so the price jumps around.",
        "Depends on suppliers in Asia and on tariffs."],
       "Excellent business, little known because it hardly speaks to investors.",
       "New products, sales to larger companies, tariffs.",
       (4, 4, 5, 4)),

    C("TSEM", "Tower Semiconductor Ltd.", "semis", "Migdal HaEmek, Israel", 1993,
       "Russell Ellwanger", "Nasdaq", 133.07, 0.11355, -1.32, 1.84,
       [0.2161, 0.1779, 0.1398, 0.1016, 0.0635], 0.1392, 0.2, 0.101, 0.028,
       "Tower makes specialised chips to order: radio chips, image sensors and power "
       "chips. It is one of the few factories that can make silicon photonics, which move "
       "data with light inside AI data centres. Intel tried to buy it, but the deal "
       "lapsed in 2023.",
       [("Radio and optical chips", 60),
        ("Power chips", 20),
        ("Image sensors", 13),
        ("Other", 7)],
       ["Demand for optical chips is far above what it can make.",
        "Customers pay in advance to reserve capacity.",
        "No net debt."],
       ["New machines cost hundreds of millions.",
        "Larger rivals such as GlobalFoundries want the same business.",
        "Main factories are in Israel."],
       "Re-rated sharply because of AI optics.",
       "New capacity, photonics orders, margins.",
       (4, 5, 5, 4)),

    C("MTSI", "MACOM Technology Solutions Holdings, Inc.", "semis", "Lowell, Massachusetts", 1950,
       "Stephen Daly", "Nasdaq", 245.41, 0.07677, -0.38, 1.33,
       [0.3726, 0.2963, 0.22, 0.1438, 0.0675], 0.22, 0.27, 0.11, 0.028,
       "MACOM makes fast analogue chips that send data through the air or through optical "
       "fibre. They go into radar, satellites, phone networks and the links between AI "
       "servers. Its roots go back to a microwave company founded in 1950.",
       [("Defence and industrial", 43), ("Data centres", 32), ("Telecoms", 25)],
       ["Three markets are growing at once: AI, defence and satellites.",
        "Makes some chips that few others can.",
        "More cash than debt."],
       ["Valued for perfection.",
        "Orders from data centres can stop suddenly.",
        "Broadcom and Marvell are much larger."],
       "One of the favourite smaller AI and defence chip stocks.",
       "Data centre orders, defence budgets, factory output.",
       (4, 5, 4, 4)),

    C("MKSI", "MKS Inc.", "semis", "Andover, Massachusetts", 1961,
       "John T.C. Lee", "Nasdaq", 189.89, 0.06762, 3.1, 4.77,
       [0.2453, 0.2009, 0.1564, 0.1119, 0.0675], 0.1111, 0.16, 0.113, 0.028,
       "MKS makes the instruments that control gas, pressure and power inside machines "
       "that produce chips. It also sells lasers, and the chemicals used for advanced "
       "circuit boards. It took on a lot of debt to buy Atotech in 2022.",
       [("Chip equipment parts", 44),
        ("Electronics and packaging", 31),
        ("Speciality industrial", 25)],
       ["Its parts are inside most chip-making machines.",
        "AI circuit boards need its chemicals.",
        "Debt is falling."],
       ["Chip spending moves in cycles.",
        "Still has several billion dollars of debt.",
        "Exposed to China."],
       "A geared way to play spending on chip factories.",
       "Chip factory spending, debt reduction, packaging demand.",
       (3, 4, 2, 4)),

    C("FN", "Fabrinet", "semis", "George Town, Cayman Islands (factories in Thailand)", 1999,
       "Seamus Grady", "NYSE", 348.47, 0.03573, -0.68, 5.14,
       [0.4, 0.3169, 0.2338, 0.1506, 0.0675], 0.02, 0.075, 0.105, 0.028,
       "Fabrinet builds optical parts and electronics for other companies, mostly in "
       "Thailand. NVIDIA is its biggest customer: it makes the modules that connect AI "
       "servers with light. It has no debt and is building a very large new factory.",
       [("Data centres", 48), ("Telecoms", 33), ("Cars, industry and other", 19)],
       ["Hard to replace in high-precision optical work.",
        "Sales grew by more than a third last year.",
        "No debt."],
       ["Depends heavily on a few customers.",
        "Thin margins.",
        "Is spending all its cash on growth at the moment."],
       "A direct way to own the optical side of AI.",
       "New factory, NVIDIA orders, telecoms recovery.",
       (4, 5, 5, 3)),

    C("RMBS", "Rambus Inc.", "semis", "San Jose, California", 1990,
       "Luc Seraphin", "Nasdaq", 94.35, 0.10705, -0.78, 0.796,
       [0.1734, 0.1469, 0.1205, 0.094, 0.0675], 0.3929, 0.36, 0.116, 0.028,
       "Rambus designs the small chips that help memory work at high speed in servers. It "
       "also licenses its inventions to other chip makers. It has no factories and no "
       "debt.",
       [("Memory interface chips", 48), ("Royalties", 40), ("Contracts and other", 12)],
       ["Every new server needs its memory chips.",
        "Royalties are almost pure profit.",
        "No debt."],
       ["Depends on the pace of server sales.",
        "Montage and Renesas compete.",
        "Patent deals have to be renewed."],
       "A small, very profitable play on server memory.",
       "New memory standards, server demand, licence renewals.",
       (4, 4, 5, 4)),

    C("SANM", "Sanmina Corporation", "semis", "San Jose, California", 1980,
       "Jure Sola", "Nasdaq", 175.01, 0.0528, 0.57, 14.53,
       [0.18, 0.15, 0.12, 0.09, 0.06], 0.0372, 0.03, 0.113, 0.028,
       "Sanmina builds electronic products for other companies, from medical devices to "
       "network equipment. In October 2025 it bought the factories of ZT Systems from "
       "AMD, which build complete AI server racks. That almost doubled its sales.",
       [("Assembly and systems", 80), ("Components and services", 20)],
       ["AMD's preferred builder of AI server racks.",
        "Many customers outside AI too.",
        "Reasonable debt after the deal."],
       ["Very thin margins.",
        "Growth now depends on AI orders.",
        "Large rivals such as Foxconn and Jabil."],
       "A dull manufacturer that became an AI stock.",
       "Orders for AMD racks, margins, debt.",
       (3, 4, 3, 3)),

    C("SNX", "TD SYNNEX Corporation", "semis", "Fremont, California", 1980,
       "Patrick Zammit", "NYSE", 241.83, 0.07977, 4.4, 75.67,
       [0.12, 0.1012, 0.0825, 0.0638, 0.045], 0.008, 0.012, 0.106, 0.028,
       "TD SYNNEX is one of the world's largest distributors of technology. It buys "
       "computers, software and network gear from thousands of makers and sells them to "
       "resellers. Its Hyve unit builds servers for the biggest cloud companies.",
       [("Americas", 60), ("Europe", 32), ("Asia Pacific", 8)],
       ["Hyve gains from spending on AI data centres.",
        "Makers and resellers both need it.",
        "Steady buybacks."],
       ["Profit is around 2% of sales.",
        "Needs a lot of money tied up in stock.",
        "Large customers can change suppliers."],
       "Cheap, with an AI server business hidden inside.",
       "Hyve orders, computer replacement, cash flow.",
       (3, 3, 3, 3)),

    # ============================== TELECOM AND MEDIA ==============================

    C("WMG", "Warner Music Group Corp.", "telecom", "New York, New York", 1958,
       "Robert Kyncl", "Nasdaq", 34.46, 0.52612, 4.34, 7.44,
       [0.06, 0.0575, 0.055, 0.0525, 0.05], 0.103, 0.13, 0.089, 0.024,
       "Warner Music is the third-largest music company in the world, behind Universal "
       "and Sony. Its artists include Ed Sheeran, Bruno Mars and Dua Lipa. It earns money "
       "each time a song is streamed, played on air or used in a film. The billionaire "
       "Len Blavatnik controls it.",
       [("Recorded music", 81), ("Song rights", 19)],
       ["Streaming prices are rising.",
        "Old songs earn money for decades.",
        "Cost cuts are lifting margins."],
       ["AI can produce endless cheap music.",
        "Smaller than its two rivals.",
        "One shareholder controls the votes."],
       "A steady royalty on the world's listening.",
       "Streaming prices, AI licences, cost savings.",
       (4, 3, 3, 5)),

    C("RCI", "Rogers Communications Inc.", "telecom", "Toronto, Canada", 1960,
       "Tony Staffieri", "NYSE / TSX", 38.67, 0.54021, 33.0, 16.37,
       [0.03, 0.0275, 0.025, 0.0225, 0.02], 0.1435, 0.15, 0.079, 0.018,
       "Rogers is Canada's largest mobile phone and cable company. It also owns the "
       "Toronto Blue Jays and most of the company behind the Maple Leafs and the Raptors. "
       "The Rogers family controls it. It borrowed heavily to buy Shaw in 2023.",
       [("Mobile", 49), ("Cable", 36), ("Sport and media", 15)],
       ["Only three large mobile companies in Canada.",
        "Its sports teams are worth far more than on its books.",
        "Selling part of the sports business would cut debt."],
       ["Carries more than $30 billion of debt.",
        "Price war in Canadian mobile.",
        "Fewer immigrants means fewer new customers."],
       "The value of its teams is not in the share price.",
       "Sports stake sale, mobile prices, debt.",
       (4, 2, 1, 4)),

    C("NYT", "The New York Times Company", "telecom", "New York, New York", 1851,
       "Meredith Kopit Levien", "NYSE", 79.12, 0.15988, -1.2, 3.05,
       [0.1078, 0.0902, 0.0726, 0.0551, 0.0375], 0.1945, 0.1945, 0.084, 0.024,
       "The New York Times has turned a newspaper into a digital subscription company "
       "with more than 13 million subscribers. It bundles news with Wordle and other "
       "games, recipes, product reviews and the sports site The Athletic. Print is "
       "shrinking.",
       [("Subscriptions", 69), ("Advertising", 20), ("Licences and other", 11)],
       ["Few rivals can match its news.",
        "Games bring people back every day.",
        "No debt and plenty of cash."],
       ["AI answers may replace visits to its site.",
        "Print keeps falling.",
        "Interest in news depends on events."],
       "The model every newspaper would like to copy.",
       "Digital subscribers, price rises, its lawsuit against OpenAI.",
       (5, 3, 5, 5)),

    C("VIV", "Telefônica Brasil S.A.", "telecom", "São Paulo, Brazil", 1998,
       "Christian Gebara", "NYSE (ADR) / B3", 12.79, 1.5825, 2.67, 12.07,
       [0.055, 0.0525, 0.05, 0.0475, 0.045], 0.1704, 0.1704, 0.115, 0.032,
       "Telefônica Brasil, known as Vivo, is the largest mobile operator in Brazil, with "
       "about a third of the market. It also sells fibre internet and services to "
       "companies. Spain's Telefónica owns more than three-quarters of it.",
       [("Mobile", 66), ("Fixed line, fibre and business", 34)],
       ["Best network and customers in Brazil.",
        "Generous dividends.",
        "Little debt."],
       ["The real can fall against the dollar.",
        "Regulation and taxes in Brazil.",
        "Telefónica controls it."],
       "A solid dividend payer exposed to the Brazilian currency.",
       "Contract customers, fibre, the real.",
       (4, 2, 4, 4)),

    C("TIGO", "Millicom International Cellular S.A.", "telecom", "Luxembourg", 1990,
       "Marcelo Benitez", "Nasdaq", 88.57, 0.16755, 9.5, 8.09,
       [0.07, 0.0613, 0.0525, 0.0438, 0.035], 0.2173, 0.17, 0.105, 0.022,
       "Millicom sells mobile phone and internet services in Latin America under the name "
       "Tigo, from Guatemala to Bolivia. It has recently bought Telefónica's businesses "
       "in Colombia, Ecuador and Uruguay. The French investor Xavier Niel is the main "
       "shareholder.",
       [("Services", 94), ("Phones and equipment", 6)],
       ["Number one or two in most of its countries.",
        "Bought rivals at low prices.",
        "Cost cuts have lifted its cash flow sharply."],
       ["Political and currency risk in Latin America.",
        "More debt after the purchases.",
        "Colombia has been a hard market."],
       "Transformed by cost cuts and bold purchases.",
       "Colombia, debt, dividends.",
       (3, 3, 2, 4)),

    C("TME", "Tencent Music Entertainment Group", "telecom", "Shenzhen, China", 2016,
       "Ross Liang", "NYSE (ADR) / HKEX", 10.6, 1.4726, -1.5, 5.0,
       [0.1, 0.0888, 0.0775, 0.0663, 0.055], 0.27, 0.27, 0.108, 0.022,
       "Tencent Music owns QQ Music, Kugou and Kuwo, the three largest music apps in "
       "China. More than 120 million people pay for them. In 2026 it bought Ximalaya, "
       "China's leader in podcasts and audiobooks. Tencent controls it.",
       [("Online music", 81), ("Live streaming and other", 19)],
       ["Dominates music in China.",
        "Paying members still have low prices by world standards.",
        "Cash and no net debt."],
       ["ByteDance's Soda Music is growing fast.",
        "Regulators have limited it before.",
        "Live streaming keeps shrinking."],
       "The Spotify of China, but more profitable.",
       "Paying members, Ximalaya, competition from ByteDance.",
       (4, 3, 5, 4)),

    C("FWONK", "Liberty Media Corporation (Formula One Group)", "telecom", "Englewood, Colorado", 1991,
       "Derek Chang", "Nasdaq", 112.65, 0.24989, 3.8, 4.48,
       [0.09, 0.0825, 0.075, 0.0675, 0.06], 0.2163, 0.2163, 0.082, 0.024,
       "Liberty Media's Formula One Group owns the commercial rights to Formula 1 and, "
       "since 2025, most of MotoGP. It earns money from race hosts, television and "
       "sponsors, and shares part of it with the teams. Its Netflix series made the sport "
       "popular in the United States.",
       [("Television rights", 32),
        ("Race hosting fees", 28),
        ("Sponsorship", 21),
        ("MotoGP and other", 19)],
       ["Nobody can copy Formula 1.",
        "Contracts last many years.",
        "MotoGP can be improved in the same way."],
       ["Expensive compared with profits.",
        "Results depend on interesting races.",
        "European regulators watch it."],
       "Owned as a rare, one-of-a-kind sport asset.",
       "New television deals, sponsors, MotoGP.",
       (5, 4, 3, 5)),

    C("SIRI", "Sirius XM Holdings Inc.", "telecom", "New York, New York", 2008,
       "Jennifer Witz (Anjali Sud from January 2027)", "Nasdaq", 33.66, 0.3366, 9.05, 8.6,
       [0.0, 0.0, 0.0, 0.0, 0.0], 0.1843, 0.17, 0.089, 0.005,
       "Sirius XM sells satellite radio in cars to about 33 million subscribers in the "
       "United States. It also owns Pandora and sells podcast adverts. Berkshire Hathaway "
       "owns more than a third of the company. Anjali Sud, who ran the streaming service "
       "Tubi, takes over as chief executive in January 2027.",
       [("Subscriptions", 75), ("Advertising", 21), ("Equipment and other", 4)],
       ["Built into most new American cars.",
        "Only company with satellite radio in the country.",
        "Strong cash flow and a high dividend."],
       ["Subscribers are falling slowly.",
        "Phones and Spotify do the same job.",
        "Carries $9 billion of debt."],
       "Cheap, with Berkshire on board, but shrinking.",
       "New chief executive, subscribers, debt.",
       (3, 1, 2, 3)),

    # ============================== FINANCIALS ==============================

    C("OWL", "Blue Owl Capital Inc.", "financials", "New York, New York", 2016,
       "Doug Ostrover and Marc Lipschultz", "NYSE", 9.6, 1.5667, 3.65, 3.04,
       [0.07, 0.0663, 0.0625, 0.0588, 0.055], 0.4942, 0.42, 0.108, 0.026,
       "Blue Owl lends to companies outside the banking system and owns data centres and "
       "stakes in other fund managers. It manages about $320 billion. The shares lost "
       "most of their value in 2025 and 2026 because investors in some of its credit "
       "funds wanted their money back.",
       [("Management fees", 88), ("Administration and other", 12)],
       ["Most of its money cannot be withdrawn, so fees are steady.",
        "Large builder of data centres.",
        "High dividend."],
       ["Private loans may turn bad.",
        "Investors are pulling money from funds for wealthy people.",
        "Pays staff heavily in shares."],
       "Either a bargain or a warning about private credit.",
       "Withdrawals, bad loans, data centre funds.",
       (3, 3, 3, 4)),

    C("CG", "The Carlyle Group Inc.", "financials", "Washington, D.C.", 1987,
       "Harvey Schwartz", "Nasdaq", 37.11, 0.35381, 1.0, 3.45,
       [0.06, 0.06, 0.06, 0.06, 0.06], 0.3, 0.34, 0.108, 0.026,
       "Carlyle is one of the largest private equity firms, with about $485 billion under "
       "management. It is moving towards lending and buying second-hand fund stakes, "
       "which bring steadier fees. Harvey Schwartz, formerly of Goldman Sachs, runs it.",
       [("Private equity", 45), ("Credit", 34), ("Fund stakes (AlpInvest)", 21)],
       ["Record assets under management.",
        "Steadier fees than before.",
        "Cheaper than KKR or Apollo."],
       ["Its buyout funds have been average.",
        "Fewer sales of companies means less profit share.",
        "Falls sharply when markets fall."],
       "The cheapest of the large American private equity firms.",
       "Company sales, fund-raising, credit growth.",
       (4, 3, 4, 4)),

    C("FUTU", "Futu Holdings Limited", "financials", "Hong Kong", 2007,
       "Leaf Hua Li", "Nasdaq (ADR)", 91.78, 0.14023, 0.0, 3.35,
       [0.15, 0.1275, 0.105, 0.0825, 0.06], 0.41, 0.36, 0.128, 0.026,
       "Futu runs the trading apps Futubull and Moomoo, popular in Hong Kong, Singapore, "
       "the United States and Japan. It has almost four million customers with money in "
       "their accounts. An early engineer of Tencent founded it.",
       [("Trading fees", 46), ("Interest", 46), ("Other", 8)],
       ["Customers and their savings are growing quickly.",
        "More than 40% of sales is profit.",
        "Expanding to new countries."],
       ["China does not let it look for customers on the mainland.",
        "Earnings depend on lively markets.",
        "Trading fees keep falling."],
       "Asia's Robinhood, but more profitable.",
       "New customers, trading activity, Chinese rules.",
       (4, 5, 4, 4)),

    C("TW", "Tradeweb Markets Inc.", "financials", "New York, New York", 1996,
       "Billy Hult", "Nasdaq", 126.23, 0.23212, -1.25, 2.28,
       [0.13, 0.1175, 0.105, 0.0925, 0.08], 0.5063, 0.44, 0.084, 0.028,
       "Tradeweb runs electronic markets where banks and funds trade government bonds, "
       "swaps and company bonds. It earns a fee on each trade. The London Stock Exchange "
       "Group owns about half of it.",
       [("Rates", 52),
        ("Credit", 24),
        ("Money markets", 11),
        ("Shares", 5),
        ("Market data", 8)],
       ["Bond trading is still moving from telephone to screen.",
        "Many traders in one place attract more traders.",
        "Large profits and no debt."],
       ["Quiet markets mean fewer trades.",
        "MarketAxess and Bloomberg compete.",
        "New rules or new technology could change bond trading."],
       "One of the best market businesses.",
       "Trading volumes, credit market share, new countries.",
       (5, 4, 5, 5)),

    C("LPLA", "LPL Financial Holdings Inc.", "financials", "San Diego, California", 1989,
       "Rich Steinmeier", "Nasdaq", 256.48, 0.07786, 5.4, 20.4,
       [0.13, 0.1175, 0.105, 0.0925, 0.08], 0.0464, 0.068, 0.096, 0.026,
       "LPL gives about 32,000 independent financial advisers the tools, products and "
       "back office they need. It keeps a share of the fees they earn. It bought "
       "Commonwealth, a respected group of advisers, in 2025.",
       [("Advisers' fees and commissions", 80),
        ("Interest on client cash", 10),
        ("Service fees and other", 10)],
       ["Advisers are leaving the big banks for independence.",
        "Every new adviser brings clients along.",
        "Buys back shares."],
       ["Lower interest rates reduce income from client cash.",
        "Advisers from Commonwealth might leave.",
        "Fees fall with the stock market."],
       "The leader in independent advice.",
       "New advisers, interest rates, Commonwealth.",
       (4, 4, 3, 4)),

    C("RYAN", "Ryan Specialty Holdings, Inc.", "financials", "Chicago, Illinois", 2010,
       "Tim Turner", "NYSE", 46.91, 0.25155, 4.0, 3.26,
       [0.09, 0.0875, 0.085, 0.0825, 0.08], 0.1531, 0.23, 0.094, 0.026,
       "Ryan Specialty finds insurance for unusual or dangerous risks, such as homes in "
       "hurricane areas or large building sites. Ordinary brokers turn to it when no "
       "normal insurer wants the risk. Pat Ryan, who built Aon, founded it.",
       [("Wholesale broking", 53),
        ("Writing policies for insurers", 34),
        ("Small risks", 13)],
       ["Difficult risks are growing faster than normal insurance.",
        "Little capital needed, as it takes no risk itself.",
        "Buys small specialists."],
       ["Property insurance prices are falling.",
        "Growth has slowed.",
        "Carries about $4 billion of debt."],
       "A growth company going through a pause.",
       "Property prices, new hires, acquisitions.",
       (4, 4, 3, 4)),

    C("EVR", "Evercore Inc.", "financials", "New York, New York", 1995,
       "John Weinberg", "NYSE", 279.25, 0.03799, -0.8, 4.87,
       [0.08, 0.0725, 0.065, 0.0575, 0.05], 0.3497, 0.26, 0.11, 0.026,
       "Evercore advises companies on mergers, often against the big banks, because it "
       "lends no money and has no conflicts of interest. It has become the largest "
       "independent adviser. Most of its costs are bonuses, so they fall when business is "
       "slow.",
       [("Advice and share trading", 98), ("Wealth management", 2)],
       ["2026 has been a record year for large mergers.",
        "Hires top bankers from big banks.",
        "No debt."],
       ["Fees depend on how many deals are made.",
        "Stars can leave.",
        "Shares fall hard before recessions."],
       "The purest way to own a boom in mergers.",
       "Number of deals, new hires, buybacks.",
       (4, 3, 5, 4)),

    C("BAM", "Brookfield Asset Management Ltd.", "financials", "New York, New York", 1899,
       "Connor Teskey", "NYSE / TSX", 52.35, 1.5979, 3.0, 6.63,
       [0.15, 0.1375, 0.125, 0.1125, 0.1], 0.4096, 0.47, 0.093, 0.028,
       "Brookfield Asset Management runs funds that own power stations, ports, data "
       "centres and buildings. It manages more than $1 trillion and earns fees on it. "
       "Brookfield Corporation owns most of it. Connor Teskey became chief executive in "
       "February 2026, aged 38.",
       [("Credit", 31),
        ("Infrastructure", 25),
        ("Renewable power", 18),
        ("Property", 17),
        ("Private equity", 9)],
       ["Specialist in what AI needs: power and data centres.",
        "Fees come from long contracts.",
        "Pays out almost all of its profit."],
       ["Expensive compared with its rivals.",
        "Property has been weak.",
        "Raising ever larger funds gets harder."],
       "A quality manager with a full price.",
       "Fund-raising, AI infrastructure, private credit.",
       (5, 5, 4, 5)),

    C("WSE", "Wise Group plc", "financials", "London, United Kingdom", 2011,
       "Kristo Käärmann", "Nasdaq / LSE", 12.48, 1.1763, -2.69, 2.45,
       [0.16, 0.1425, 0.125, 0.1075, 0.09], 0.205, 0.22, 0.102, 0.028,
       "Wise sends money abroad at the real exchange rate for a small fee. Two Estonians "
       "started it because banks charged them too much. It has almost 19 million active "
       "customers and also works for banks. It moved its main listing to the United "
       "States in 2026.",
       [("Sending money abroad", 66), ("Cards", 21), ("Other", 13)],
       ["Cheaper and faster than banks.",
        "Most new customers come through friends.",
        "Banks now use its network."],
       ["Keeps cutting its prices on purpose.",
        "Lower interest rates reduce income from balances.",
        "Stablecoins could do the same job."],
       "One of Europe's best financial technology companies.",
       "Number of customers, prices, bank partners.",
       (5, 4, 5, 5)),

    C("CM", "Canadian Imperial Bank of Commerce", "financials", "Toronto, Canada", 1867,
       "Harry Culham", "NYSE / TSX", 105.66, 0.90062, 0.0, 22.8,
       [0.045, 0.045, 0.045, 0.045, 0.045], 0.24, 0.25, 0.09, 0.024,
       "CIBC is the fifth-largest bank in Canada. It is more dependent on Canadian home "
       "loans than its rivals but has performed well in recent years. It also owns a "
       "business bank in Chicago. Harry Culham became chief executive in November 2025.",
       [("Canadian personal banking", 37),
        ("Canadian business banking", 22),
        ("Capital markets", 24),
        ("United States", 11),
        ("Other", 6)],
       ["Canada has only a few large banks.",
        "Growing with wealthy clients.",
        "Reliable dividend."],
       ["Canadian households have a lot of debt.",
        "House prices are weak in Toronto.",
        "The economy depends on trade with the United States."],
       "The best share performance among Canada's large banks for two years.",
       "Home loans, bad debts, interest rates.",
       (4, 2, 4, 4)),

    C("EWBC", "East West Bancorp, Inc.", "financials", "Pasadena, California", 1973,
       "Dominic Ng", "Nasdaq", 114.85, 0.13705, 0.0, 3.1,
       [0.045, 0.045, 0.045, 0.045, 0.045], 0.3, 0.3, 0.1, 0.025,
       "East West is the largest American bank that specialises in trade and business "
       "between the United States and Asia. It began as a savings bank for Chinese "
       "immigrants in Los Angeles. It is one of the most profitable banks of its size.",
       [("Interest income", 87), ("Fees", 13)],
       ["Knows its customers better than any rival.",
        "Spends only 37 cents to earn a dollar.",
        "Plenty of capital."],
       ["Tension between the United States and China.",
        "Many loans on commercial buildings.",
        "Its long-serving chief executive will retire one day."],
       "Among the best regional banks in the country.",
       "Relations with China, loans, interest rates.",
       (5, 3, 5, 4)),

    C("FCNCA", "First Citizens BancShares, Inc.", "financials", "Raleigh, North Carolina", 1898,
       "Frank Holding Jr.", "Nasdaq", 1988.88, 0.01097, 0.0, 9.3,
       [0.045, 0.045, 0.045, 0.045, 0.045], 0.25, 0.26, 0.098, 0.022,
       "First Citizens became one of the 20 largest American banks almost overnight in "
       "2023, when it bought the failed Silicon Valley Bank. The Holding family has run "
       "it for three generations. It is good at buying banks in trouble.",
       [("General bank", 48),
        ("Commercial bank", 22),
        ("Silicon Valley Bank", 27),
        ("Railway wagons", 3)],
       ["Bought Silicon Valley Bank at a huge discount.",
        "Buys back about a tenth of its shares a year.",
        "Start-ups are raising money again."],
       ["Lower interest rates hurt it more than others.",
        "Start-up customers can move their money fast.",
        "The family controls the votes."],
       "Cheap for a bank with such a record.",
       "Interest rates, start-up funding, buybacks.",
       (4, 2, 4, 4)),

    C("ALLY", "Ally Financial Inc.", "financials", "Detroit, Michigan", 1919,
       "Michael Rhodes", "NYSE", 38.25, 0.30013, 0.0, 8.7,
       [0.045, 0.045, 0.045, 0.045, 0.045], 0.17, 0.19, 0.103, 0.022,
       "Ally is the largest online-only bank in the United States and one of the largest "
       "lenders for cars. It used to be the finance arm of General Motors. It has stopped "
       "its credit card and home loan businesses to focus on cars.",
       [("Car loans", 70), ("Insurance", 22), ("Company loans", 8)],
       ["Profit on each loan is rising.",
        "Three million savings customers.",
        "Fewer businesses, clearer plan."],
       ["Buyers of used cars fall behind when jobs are lost.",
        "Must pay high rates to keep savers.",
        "Prices of used cars."],
       "A recovery story that depends on car loans being repaid.",
       "Late payments, interest margin, used car prices.",
       (3, 3, 3, 4)),

    C("MKL", "Markel Group Inc.", "financials", "Glen Allen, Virginia", 1930,
       "Tom Gayner", "NYSE", 1885.89, 0.01223, 0.0, 16.11,
       [0.055, 0.055, 0.055, 0.055, 0.055], 0.11, 0.12, 0.084, 0.026,
       "Markel insures unusual risks, from horses to summer camps, and invests the money "
       "in shares and whole companies. People call it a small Berkshire Hathaway. Tom "
       "Gayner has chosen its investments since 1990.",
       [("Insurance", 60), ("Companies it owns", 34), ("Investment income", 6)],
       ["Long-term approach.",
        "Owns more than $12 billion of shares in good companies.",
        "Now buys back shares."],
       ["Its insurance results have been average.",
        "Falls with the stock market.",
        "Prices of business insurance are falling."],
       "A patient compounder at a fair price.",
       "Insurance margins, share portfolio, buybacks.",
       (5, 2, 5, 4)),

    C("RNR", "RenaissanceRe Holdings Ltd.", "financials", "Pembroke, Bermuda", 1993,
       "Kevin O'Donnell", "NYSE", 330.15, 0.04041, 0.0, 9.54,
       [0.055, 0.055, 0.055, 0.055, 0.055], 0.15, 0.14, 0.09, 0.02,
       "RenaissanceRe insures insurance companies against hurricanes and earthquakes. It "
       "is known for its scientific models of storms. It also manages money for investors "
       "who want to take the same risks.",
       [("Property", 40), ("Casualty and special risks", 60)],
       ["The best storm models in the business.",
        "Earns fees for managing other people's money.",
        "Buys back many shares."],
       ["One terrible storm season can wipe out a year's profit.",
        "Reinsurance prices are falling.",
        "Climate change makes the past a poor guide."],
       "Best in class, but prices have peaked.",
       "Hurricane season, January renewals, buybacks.",
       (5, 2, 5, 4)),

    C("UNM", "Unum Group", "financials", "Chattanooga, Tennessee", 1848,
       "Richard McKenney", "NYSE", 77.69, 0.15497, 0.0, 12.51,
       [0.055, 0.055, 0.055, 0.055, 0.055], 0.09, 0.1, 0.094, 0.02,
       "Unum is the largest seller of disability insurance through employers in the "
       "United States. It pays people's wages when they are too ill to work. It is trying "
       "to get rid of old policies that pay for nursing care and have cost it dearly.",
       [("Unum United States", 65),
        ("Colonial Life", 16),
        ("International", 10),
        ("Old policies", 9)],
       ["Employers rarely change insurer.",
        "Produces much more cash than it needs.",
        "Moved part of the old nursing care policies to another insurer."],
       ["Nursing care policies could cost more again.",
        "Job losses reduce premiums.",
        "More people claim in a recession."],
       "Cheap because of its old nursing care policies.",
       "Disability claims, old policies, buybacks.",
       (4, 2, 4, 4)),

    C("KNSL", "Kinsale Capital Group, Inc.", "financials", "Richmond, Virginia", 2009,
       "Michael Kehoe", "NYSE", 407.71, 0.02252, 0.0, 1.95,
       [0.055, 0.055, 0.055, 0.055, 0.055], 0.26, 0.25, 0.092, 0.028,
       "Kinsale insures small businesses with unusual risks that normal insurers refuse. "
       "It built its own technology, so its costs are about half those of its rivals. The "
       "founder still runs it.",
       [("Liability", 62), ("Property", 31), ("Investment income", 7)],
       ["Lowest costs in its field.",
        "Earns more than 25% on its capital.",
        "Still has less than 2% of its market."],
       ["Large insurers are back and prices are falling.",
        "Growth has slowed sharply.",
        "Past claims may cost more than expected."],
       "The best specialist insurer, now growing more slowly.",
       "Growth in premiums, prices, claims.",
       (5, 3, 5, 5)),
]
