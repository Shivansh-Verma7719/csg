import type {
  AccessLevel,
  AuditEntry,
  Book,
  BookKey,
  Campaign,
  Column,
  ImportRecord,
  Interaction,
  InvestorRow,
  PortalQuery,
  Role,
  SavedView,
  StaffRole,
  Task,
  UploadRights,
  User,
} from "./models";

/* Samara Client Solutions - prototype data. Everything here is invented.
   Column headers follow the two working masters (SCIBD domestic, SCGBD international). */
export function createDemoData() {
  // seeded PRNG so every reload shows the same book
  let seed = 20261020;
  const rnd = () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const pick = <T>(a: readonly T[]) => a[Math.floor(rnd() * a.length)];
  const chance = (p: number) => rnd() < p;
  const TODAY = new Date(2026, 9, 20);
  const fmt = (d: Date) =>
    d
      .toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
      .replace(/ /g, "-");
  const daysAgo = (n: number) => {
    const d = new Date(TODAY);
    d.setDate(d.getDate() - n);
    return d;
  };
  const daysAhead = (n: number) => daysAgo(-n);

  // ---------- people inside Samara ----------
  const USERS: Record<string, User> = {
    sumeet: {
      id: "sumeet",
      name: "Sumeet Narang",
      role: "SUPER",
      title: "Chairman - Super Admin (also Master RM)",
      region: "All",
      email: "sumeet@samara.example",
      login: "sumeet@samara.example",
      initials: "SN",
    },
    mudit: {
      id: "mudit",
      name: "Mudit Verma",
      role: "SUPER",
      title: "Super Admin",
      region: "All",
      email: "mudit@samara.example",
      login: "mudit@samara.example",
      initials: "MV",
    },
    sameer: {
      id: "sameer",
      name: "Sameer Kulkarni",
      role: "ADMIN",
      title: "System Admin - runs the system, data masked",
      region: "All",
      email: "sameer@samara.example",
      login: "sameer@samara.example",
      initials: "SK",
    },
    devika: {
      id: "devika",
      name: "Devika Iyer",
      role: "RH",
      title: "Regional Head - West",
      region: "West",
      email: "devika@samara.example",
      login: "devika@samara.example",
      initials: "DI",
    },
    rohan: {
      id: "rohan",
      name: "Rohan Kapoor",
      role: "RH",
      title: "Regional Head - North",
      region: "North",
      email: "rohan@samara.example",
      login: "rohan@samara.example",
      initials: "RK",
    },
    riya: {
      id: "riya",
      name: "Riya Mehta",
      role: "RM",
      title: "Relationship Manager - West (Mumbai)",
      region: "West",
      email: "riya@samara.example",
      login: "riya@samara.example",
      initials: "RM",
      reportsTo: "devika",
    },
    kabir: {
      id: "kabir",
      name: "Kabir Shah",
      role: "RM",
      title: "Relationship Manager - North (Delhi)",
      region: "North",
      email: "kabir@samara.example",
      login: "kabir@samara.example",
      initials: "KS",
      reportsTo: "rohan",
    },
    ananya: {
      id: "ananya",
      name: "Ananya Krishnan",
      role: "RM",
      title: "Relationship Manager - South (Bengaluru)",
      region: "South",
      email: "ananya@samara.example",
      login: "ananya@samara.example",
      initials: "AK",
    },
    tanvi: {
      id: "tanvi",
      name: "Tanvi Rao",
      role: "RM",
      title: "Relationship Manager - Asia (Hong Kong, Singapore)",
      region: "International",
      email: "tanvi@samara.example",
      login: "tanvi@samara.example",
      initials: "TR",
    },
    neil: {
      id: "neil",
      name: "Neil D'Souza",
      role: "RM",
      title: "Relationship Manager - US and Europe",
      region: "International",
      email: "neil@samara.example",
      login: "neil@samara.example",
      initials: "ND",
    },
    nandini: {
      id: "nandini",
      name: "Nandini Rao",
      role: "INVESTOR",
      title: "CIO, Vasudha Family Trust (investor)",
      region: "West",
      email: "nandini@vasudhatrust.example",
      login: "+91 98XXX 41207",
      initials: "NR",
      mobile: "+91 98XXX 41207",
    },
  };
  const ROLE_NAME: Record<Role, string> = {
    SUPER: "Super Admin",
    ADMIN: "System Admin",
    RH: "Regional Head",
    RM: "Relationship Manager",
    INVESTOR: "Investor",
  };
  const RM_BY_REGION: Record<string, string[]> = {
    West: ["riya"],
    North: ["kabir"],
    South: ["ananya"],
    East: ["ananya"],
    International: ["tanvi", "neil"],
  };
  const CITY_REGION: Record<string, string> = {
    Mumbai: "West",
    Pune: "West",
    Ahmedabad: "West",
    Surat: "West",
    Delhi: "North",
    Gurugram: "North",
    Jaipur: "North",
    Chandigarh: "North",
    Bengaluru: "South",
    Chennai: "South",
    Hyderabad: "South",
    Kochi: "South",
    Kolkata: "East",
    Bhubaneswar: "East",
  };

  const PRODUCTS = [
    {
      code: "SCGTF",
      name: "Samara Capital Global Technology Fund",
      status: "Deployed / live",
      public: true,
    },
    {
      code: "Fund 3B",
      name: "Samara Alternative Investment Fund 3B",
      status: "Deployed",
      public: true,
    },
    {
      code: "Fund 3P",
      name: "Samara Alternative Investment Fund 3P",
      status: "Deployed - first domestic raise",
      public: true,
    },
    {
      code: "Fund IV",
      name: "Samara Fund IV",
      status: "Raising",
      public: true,
    },
    {
      code: "Public Equity",
      name: "Samara Public Equity Fund",
      status: "Raising",
      public: true,
    },
    {
      code: "Emerging Leaders",
      name: "Samara Capital Emerging Leaders Fund",
      status: "Confidential - pre-launch",
      public: false,
    },
  ];

  // ---------- domestic master (SCIBD) ----------
  const CO_PREFIX = [
    "Vasudha",
    "Nirvaan",
    "Taraksha",
    "Brindavan",
    "Dhanvantari",
    "Oakridge",
    "Lotus Edge",
    "Mahavir",
    "Prithvi",
    "Kesari",
    "Anantya",
    "Rudra",
    "Pashmina",
    "Vaayu",
    "Sarthak",
    "Indus Valley",
    "Greenfield",
    "Zenith",
    "Navkar",
    "Himgiri",
    "Bluewater",
    "Chandrika",
    "Riverstone",
    "Saptarishi",
    "Everest",
    "Trimurti",
    "Kaveri",
    "Marigold",
    "Tejas",
    "Samvad",
    "Ojas",
    "Varuna",
    "Ashirwad",
    "Nalanda",
    "Panchvati",
    "Aarambh",
    "Suvarna",
    "Kalpataru",
    "Meghdoot",
    "Shivalik",
    "Arunodaya",
    "Vrindavan",
    "Padmavati",
    "Tulsi",
    "Agastya",
    "Sagarmala",
    "Hridaya",
    "Nakshatra",
    "Yamuna",
    "Ganga",
    "Siddhi",
    "Pranav",
    "Keshav",
    "Ambuja Dairy",
    "Devbhoomi",
    "Rajhans",
    "Neelkanth",
    "Vikramaditya",
    "Mayur",
    "Amrapali",
  ];
  const CO_SUFFIX = [
    "Family Trust",
    "Family Office",
    "Holdings",
    "Capital",
    "Industries",
    "Agro Group",
    "Pharma",
    "Hospitals Group",
    "Realty",
    "Textiles",
    "Steel & Power",
    "Infra Group",
    "Renewables",
    "Logistics",
    "Foods",
    "Auto Components",
    "Jewels",
    "Cement",
    "Shipping",
    "Wealth",
    "Education Group",
    "Media",
    "Chemicals",
    "Packaging",
    "Ports",
    "Ventures",
    "Investments",
    "Enterprises",
  ];
  const FIRST = [
    "Aanchal",
    "Harshad",
    "Karthik",
    "Preetha",
    "Gautam",
    "Devendra",
    "Prashant",
    "Kunal",
    "Afsar",
    "Ajay",
    "Ajaykiran",
    "Meera",
    "Rohit",
    "Sneha",
    "Vikas",
    "Pooja",
    "Nikhil",
    "Radhika",
    "Sanjay",
    "Priya",
    "Amit",
    "Neha",
    "Rajesh",
    "Kavita",
    "Suresh",
    "Anita",
    "Manish",
    "Shalini",
    "Deepak",
    "Ritu",
    "Arvind",
    "Swati",
    "Mukesh",
    "Pallavi",
    "Vivek",
    "Namrata",
    "Girish",
    "Lakshmi",
    "Hemant",
    "Bhavna",
    "Yash",
    "Tara",
    "Siddharth",
    "Ira",
    "Varun",
    "Jyoti",
    "Naveen",
    "Rekha",
    "Alok",
    "Divya",
    "Parth",
    "Ishita",
    "Mohit",
    "Chitra",
    "Sameer",
    "Tanya",
    "Rahul",
    "Aditi",
    "Nitin",
    "Payal",
  ];
  const LAST = [
    "Gupta",
    "Reddy",
    "Sehgal",
    "Singhvi",
    "Pandey",
    "Dandiya",
    "Ahmed",
    "Lavakare",
    "Gudka",
    "Mehra",
    "Iyer",
    "Shah",
    "Kulkarni",
    "Agarwal",
    "Nair",
    "Joshi",
    "Bhatia",
    "Menon",
    "Rao",
    "Desai",
    "Chopra",
    "Saxena",
    "Malhotra",
    "Patel",
    "Bose",
    "Banerjee",
    "Kapoor",
    "Verma",
    "Mishra",
    "Trivedi",
    "Pillai",
    "Chawla",
    "Dutta",
    "Goenka",
    "Jain",
    "Khanna",
    "Lal",
    "Mittal",
    "Oberoi",
    "Rathi",
    "Sarin",
    "Thakur",
    "Venkatesh",
    "Wadhwa",
  ];
  const TITLES = [
    "Promoter",
    "Chairman",
    "Managing Director",
    "CIO",
    "Family Office Head",
    "Director",
    "Trustee",
    "CFO",
    "Head - Investments",
    "Founder",
    "Executive Director",
    "Principal",
  ];
  const CITIES_IN = Object.keys(CITY_REGION);
  const STATUS = [
    "Existing Investor",
    "Existing Investor",
    "Existing Investor",
    "Prospect",
    "Prospect",
    "Prospect",
    "Lapsed",
    "Declined",
  ];
  const SOURCE = [
    "Direct",
    "Direct",
    "Direct",
    "Avendus",
    "IIFL Wealth",
    "Referral",
    "Bank RM",
    "Conference",
  ];
  const GROUPS = [
    "ANANTYA GROUP",
    "MAHAVIR GROUP / HIMGIRI CEMENT",
    "KESARI GROUP",
    "PRITHVI INFRA GROUP",
    "VASUDHA GROUP",
    "NAVKAR GROUP",
    "TRIMURTI GROUP",
    "SAMVAD GROUP",
    "",
  ];

  const dom: InvestorRow[] = [];
  let sno = 0;
  const usedCo = new Set();
  while (dom.length < 142) {
    const co = pick(CO_PREFIX) + " " + pick(CO_SUFFIX);
    if (usedCo.has(co)) continue;
    usedCo.add(co);
    const n = 1 + (chance(0.35) ? 1 : 0) + (chance(0.15) ? 1 : 0);
    const city = pick(CITIES_IN);
    const region = CITY_REGION[city];
    const status = pick(STATUS);
    const group = chance(0.3) ? pick(GROUPS) : "";
    const rm1 = chance(0.18) ? "sumeet" : pick(RM_BY_REGION[region]);
    const rm2 = rm1 === "sumeet" ? pick(RM_BY_REGION[region]) : chance(0.12) ? "sumeet" : "";
    const source =
      status === "Existing Investor"
        ? pick(SOURCE)
        : pick(["Direct", "Referral", "Conference", "Avendus"]);
    const held: string[] =
      status === "Existing Investor" ? [pick(["SCGTF", "Fund 3P", "Fund 3B"])] : [];
    if (held.length && chance(0.3)) held.push(held[0] === "SCGTF" ? "Fund 3B" : "SCGTF");
    const commit = held.length ? Math.round((2 + rnd() * 23) * 2) / 2 : 0;
    for (let i = 0; i < n; i++) {
      sno++;
      const name = pick(FIRST) + " " + pick(LAST);
      const last = daysAgo(Math.floor(rnd() * 160));
      dom.push({
        id: "D" + sno,
        sno,
        company: co,
        name,
        title: pick(TITLES),
        location: city,
        region,
        group,
        status,
        products: held.join(", "),
        commitment: i === 0 ? commit : 0,
        source,
        reachout: chance(0.55) ? "Y" : "N",
        snfocus: chance(0.22) ? "Y" : "",
        rm1,
        rm2,
        lastUpdate: fmt(last),
        lastUpdateDays: Math.round((TODAY.getTime() - last.getTime()) / 864e5),
        nextStep: chance(0.4) ? fmt(daysAhead(Math.floor(rnd() * 60))) : "",
        aim27: chance(0.3) ? "Y" : "",
        fund4: pick(["H", "M", "L", "", ""]),
        elf: chance(0.2) ? "Y" : "",
        email:
          name.toLowerCase().replace(/[^a-z]+/g, ".") +
          "@" +
          co.toLowerCase().replace(/[^a-z]+/g, "") +
          ".example",
        mobile: "+91 9" + Math.floor(1000 + rnd() * 9000) + "X XX" + Math.floor(100 + rnd() * 900),
        note: pick([
          "Keen on Fund IV once first close is announced",
          "Asked for SCGTF quarterly letter",
          "Family office reviewing allocation in Jan",
          "Met at AIM 2026, warm",
          "Wants a call with the investment team",
          "Prefers WhatsApp over email",
          "Top-up discussed, decision after Diwali",
          "Referred by existing investor",
          "",
          "",
        ]),
      });
    }
  }
  // the investor persona lives in the domestic book
  const nand = dom[3];
  Object.assign(nand, {
    company: "Vasudha Family Trust",
    name: "Nandini Rao",
    title: "CIO",
    location: "Mumbai",
    region: "West",
    group: "VASUDHA GROUP",
    status: "Existing Investor",
    products: "SCGTF, Fund 3B",
    commitment: 7.5,
    source: "Avendus",
    reachout: "Y",
    snfocus: "Y",
    rm1: "sumeet",
    rm2: "riya",
    lastUpdate: fmt(daysAgo(6)),
    lastUpdateDays: 6,
    nextStep: fmt(daysAhead(12)),
    aim27: "Y",
    fund4: "H",
    elf: "Y",
    email: "nandini@vasudhatrust.example",
    mobile: "+91 98XXX 41207",
    note: "Came in via Avendus for SCGTF. Relationship now direct - Fund IV and Public Equity to be taken up by RM.",
  });
  // a directive target
  const dir = dom[10];
  Object.assign(dir, {
    company: "Saptarishi Family Trust",
    name: "Gaurav Sethi",
    title: "CIO",
    location: "Mumbai",
    region: "West",
    group: "SAPTARISHI GROUP",
    status: "Existing Investor",
    products: "Fund 3B",
    commitment: 5,
    source: "Direct",
    rm1: "sumeet",
    rm2: "riya",
    lastUpdate: fmt(daysAgo(41)),
    lastUpdateDays: 41,
    nextStep: "20-Dec-2026",
    aim27: "Y",
    fund4: "M",
    elf: "",
  });

  // distributor RM and Riya's personal follow-up column - filled without touching the random sequence
  const DIST_RM: Record<string, string[]> = {
    Avendus: ["Rhea Sanghvi", "Arjun Bedi"],
    "IIFL Wealth": ["Nisha Kothari", "Farhan Qureshi"],
    "Bank RM": ["Sudha Raman", "Vinay Tandon"],
  };
  dom.forEach((r, i) => {
    r.distRm = DIST_RM[r.source ?? ""] ? DIST_RM[r.source ?? ""][i % 2] : "";
    r.p_riya_nov26 = "";
  });
  dom
    .filter((r) => r.rm1 === "riya" || r.rm2 === "riya")
    .forEach((r, i) => {
      if (i % 2 === 0) r.p_riya_nov26 = "Y";
    });

  // ---------- international master (SCGBD) ----------
  const INTL_FIRMS = [
    "Northbridge Partners (Asia)",
    "Larkspur Endowment",
    "Halcyon Capital Advisors",
    "Meridian Lane Advisors",
    "Castlereagh Family Office",
    "Pacific Crest Pension Trust",
    "Silverfern Fund of Funds",
    "Orion Sovereign Holdings",
    "Beacon Hill University Endowment",
    "Kestrel Capital",
    "Albright Insurance Group",
    "Tidewater Partners",
    "Whitlock & Rowe",
    "Greystone Multi-Family Office",
    "Harrowgate Investment Office",
    "Lumen Pension Scheme",
    "Aurelia Capital (HK)",
    "Nakamura Family Office",
    "Lion Rock Partners",
    "Victoria Peak Advisors",
    "Marina Bay Capital",
    "Clearwater Foundation",
    "Stonebridge Alternatives",
    "Redwood State Retirement",
    "Ashcombe & Partners",
    "Vantage Point FoF",
    "Helios Family Holdings",
    "Brightwater Endowment",
    "Caledonia Pension Fund",
    "Oakmont Advisors (Asia) Ltd",
    "Summit Ridge Capital",
    "Elmhurst University Endowment",
    "Pinnacle Sovereign Fund",
    "Westbrook Family Office",
    "Falcon Crest Insurance",
    "Riverbend Alternatives",
    "Thornfield Partners",
    "Blue Harbour FoF",
    "Granite Peak Pension",
    "Ironwood Capital Advisors",
    "Maplewood Family Office",
    "Seabright Endowment",
    "Highgate Partners",
    "Evergreen Sovereign",
    "Crescent Bay Advisors",
    "Wexford Capital",
    "Copperfield Pension Trust",
    "Sandpiper FoF",
    "Ardent Family Office",
    "Lakeshore Alternatives",
    "Hawthorne Insurance",
    "Kingsway Partners (HK)",
    "Harbourfront Capital (SG)",
    "Nordlys Pension",
    "Cedar Hill Endowment",
    "Atlas Multi-Family Office",
    "Bayview Alternatives",
    "Fairmont Partners",
    "Glenmore FoF",
    "Oriel Capital",
  ];
  const INTL_TYPE = [
    "FoF",
    "Endowment",
    "Pension",
    "Family Office",
    "SWF",
    "Insurance",
    "VC",
    "Consultant",
  ];
  const INTL_CITY = [
    ["Hong Kong", "Hong Kong"],
    ["Hong Kong", "Hong Kong"],
    ["Hong Kong", "Hong Kong"],
    ["Singapore", "Singapore"],
    ["Singapore", "Singapore"],
    ["London", "UK"],
    ["London", "UK"],
    ["New York", "USA"],
    ["Boston", "USA"],
    ["San Francisco", "USA"],
    ["Chicago", "USA"],
    ["Zurich", "Switzerland"],
    ["Geneva", "Switzerland"],
    ["Dubai", "UAE"],
    ["Abu Dhabi", "UAE"],
    ["Tokyo", "Japan"],
    ["Sydney", "Australia"],
    ["Toronto", "Canada"],
    ["Amsterdam", "Netherlands"],
    ["Stockholm", "Sweden"],
  ];
  const IFIRST = [
    "Andy",
    "Mingchen",
    "Amanda",
    "Joseph",
    "Minjun",
    "Tim",
    "Alex",
    "Jaganath",
    "Kathy",
    "Maggie",
    "Saket",
    "Martin",
    "Samson",
    "Carol",
    "Brooke",
    "Daniel",
    "Florian",
    "Thomas",
    "David",
    "Maureen",
    "Christina",
    "Mike",
    "Maurice",
    "Serge",
    "Paul",
    "Ming",
    "Paddy",
    "Pierre",
    "Lorraine",
    "Ishan",
    "Christopher",
    "Gene",
    "Patricia",
    "Jorge",
    "Abhay",
    "Prasun",
    "Kaushik",
    "Hiroshi",
    "Yuki",
    "Elena",
    "Sofia",
    "Lars",
    "Ingrid",
    "Omar",
    "Layla",
    "Wei",
    "Li",
    "Hannah",
    "Oliver",
    "Grace",
  ];
  const ILAST = [
    "Chu",
    "Xia",
    "Chen",
    "Li",
    "Chung",
    "Flower",
    "Rogers",
    "Swamy",
    "Cheung",
    "Cheng",
    "Puri",
    "Yung",
    "Wong",
    "Raschle",
    "Harper",
    "Keller",
    "Baumann",
    "Mueller",
    "Okafor",
    "Monchak",
    "Sakrane",
    "Chandra",
    "Zachary",
    "Pohren",
    "Liu",
    "Ackerman",
    "Cantonnet",
    "Mago",
    "Anand",
    "Agarwal",
    "Tanaka",
    "Sato",
    "Petrova",
    "Rossi",
    "Nilsson",
    "Berg",
    "Haddad",
    "Mansour",
    "Zhang",
    "Wang",
    "Schmidt",
    "Brown",
    "Taylor",
    "Nguyen",
    "Kim",
  ];
  const ITITLE = [
    "Managing Director",
    "Partner",
    "Head of Private Equity",
    "Investment Director",
    "Principal",
    "Senior Associate",
    "CIO",
    "Portfolio Manager",
    "Head of Asia",
    "Vice President",
    "Director - Emerging Markets",
  ];
  const intl: InvestorRow[] = [];
  let isno = 0;
  INTL_FIRMS.forEach((firm) => {
    const n = 2 + Math.floor(rnd() * 4);
    const [city, country] = pick(INTL_CITY);
    const type = pick(INTL_TYPE);
    const rm1 = ["Hong Kong", "Singapore", "Tokyo", "Sydney"].includes(city)
      ? chance(0.08)
        ? "sumeet"
        : "tanvi"
      : chance(0.08)
        ? "sumeet"
        : "neil";
    for (let i = 0; i < n; i++) {
      isno++;
      const fn = pick(IFIRST),
        ln = pick(ILAST);
      const last = daysAgo(Math.floor(rnd() * 400));
      const pot = pick(["H", "M", "M", "L", "L", "L", "NR", "Bounced", "", ""]);
      intl.push({
        id: "I" + isno,
        sno: isno,
        gt: chance(0.35) ? "Y" : "",
        ip: chance(0.25) ? "Y" : "",
        company: firm,
        type,
        first: fn,
        middle: chance(0.1) ? pick(["A.", "J.", "M."]) : "",
        last: ln,
        name: fn + " " + ln,
        title: pick(ITITLE),
        city,
        country,
        region: "International",
        potential: pot,
        hk26:
          city === "Hong Kong" && (pot === "H" || pot === "M") && chance(0.7)
            ? pick(["Y", "YY"])
            : "",
        hka: "",
        aim26: chance(0.2) ? "Y" : "",
        aim27: chance(0.15) ? "Y" : "",
        sr26: chance(0.18) ? "Y" : "",
        aim22: chance(0.25) ? "Y" : "",
        rm1,
        rm2: "",
        lastUpdate: fmt(last),
        lastUpdateDays: Math.round((TODAY.getTime() - last.getTime()) / 864e5),
        status: pot === "H" ? "Prospect" : chance(0.1) ? "Existing Investor" : "Prospect",
        email:
          (fn + "." + ln).toLowerCase() +
          "@" +
          firm.toLowerCase().replace(/[^a-z]+/g, "") +
          ".example",
        note: pick([
          "Met at SuperReturn Asia",
          "Asked for SCGTF track record",
          "Wants India macro view first",
          "Allocating to EM in 2027",
          "Prefers co-invest",
          "",
          "",
          "",
        ]),
      });
    }
  });

  // ---------- column definitions (headers kept from the working masters) ----------
  // access levels per role: edit | view | masked | hidden
  const A = (SUPER: AccessLevel, RH: AccessLevel, RM: AccessLevel, ADMIN: AccessLevel) => ({
    SUPER,
    RH,
    RM,
    ADMIN,
  });
  const COLS: Record<BookKey, Column[]> = {
    domestic: [
      {
        key: "sno",
        label: "S.No.",
        w: 58,
        type: "num",
        access: A("view", "view", "view", "view"),
        sticky: true,
      },
      {
        key: "company",
        label: "Company",
        w: 220,
        type: "text",
        access: A("edit", "view", "view", "masked"),
        sticky: true,
      },
      {
        key: "name",
        label: "Name",
        w: 160,
        type: "text",
        access: A("edit", "view", "view", "masked"),
        sticky: true,
        link: true,
      },
      {
        key: "title",
        label: "Job Title",
        w: 150,
        type: "text",
        access: A("edit", "edit", "edit", "view"),
      },
      {
        key: "location",
        label: "Location",
        w: 110,
        type: "select",
        options: CITIES_IN,
        access: A("edit", "edit", "edit", "view"),
      },
      {
        key: "group",
        label: "Family Group",
        w: 200,
        type: "text",
        access: A("edit", "edit", "view", "view"),
      },
      {
        key: "status",
        label: "Relationship Status",
        w: 150,
        type: "select",
        options: ["Existing Investor", "Prospect", "Lapsed", "Declined"],
        access: A("edit", "edit", "view", "view"),
      },
      {
        key: "products",
        label: "Products Held",
        w: 150,
        type: "text",
        access: A("edit", "view", "view", "view"),
      },
      {
        key: "commitment",
        label: "Commitment (INR Cr)",
        w: 130,
        type: "num",
        access: A("edit", "view", "view", "hidden"),
      },
      {
        key: "source",
        label: "Acquisition Source",
        w: 130,
        type: "select",
        options: SOURCE,
        access: A("edit", "edit", "view", "view"),
      },
      {
        key: "distRm",
        label: "Distributor RM",
        w: 150,
        type: "text",
        access: A("edit", "view", "view", "masked"),
        note: "The RM at the distributor who brought the investor in. Blank for direct investors.",
      },
      {
        key: "reachout",
        label: "Reachout (Y/N)",
        w: 110,
        type: "yn",
        access: A("edit", "edit", "edit", "view"),
      },
      {
        key: "snfocus",
        label: "SN Focus",
        w: 90,
        type: "yn",
        access: A("edit", "hidden", "hidden", "hidden"),
        confidential: true,
        note: "Focus flag kept by Sumeet Narang. Only the two Super Admins see this column.",
      },
      {
        key: "rm1",
        label: "Samara RM1",
        w: 140,
        type: "user",
        access: A("edit", "edit", "view", "view"),
      },
      {
        key: "rm2",
        label: "Samara RM2",
        w: 140,
        type: "user",
        access: A("edit", "edit", "view", "view"),
      },
      {
        key: "lastUpdate",
        label: "Last Update",
        w: 110,
        type: "date",
        access: A("view", "view", "view", "view"),
        system: true,
      },
      {
        key: "nextStep",
        label: "Next Step Date",
        w: 120,
        type: "date",
        access: A("edit", "edit", "edit", "view"),
      },
      {
        key: "aim27",
        label: "AIM'27",
        w: 80,
        type: "yn",
        access: A("edit", "edit", "view", "view"),
        campaign: "Annual Investor Meet 2027",
      },
      {
        key: "fund4",
        label: "Fund IV Interest",
        w: 120,
        type: "select",
        options: ["H", "M", "L", ""],
        access: A("edit", "edit", "edit", "view"),
      },
      {
        key: "elf",
        label: "Emerging Leaders Fund",
        w: 170,
        type: "yn",
        access: A("edit", "hidden", "hidden", "hidden"),
        confidential: true,
        note: "Pre-launch product. Column is switched off for every role until a Super Admin activates it.",
      },
      {
        key: "p_riya_nov26",
        label: "Nov 26 follow-up",
        w: 150,
        type: "yn",
        owner: "riya",
        scope: "me",
        created: "02-Oct-2026",
        access: A("view", "hidden", "hidden", "hidden"),
        note: "Personal working column of Riya Mehta. Exists only for her, on the rows in her book. Super Admins can see it.",
      },
      {
        key: "email",
        label: "Email",
        w: 240,
        type: "text",
        access: A("edit", "view", "edit", "masked"),
      },
      {
        key: "mobile",
        label: "Mobile",
        w: 140,
        type: "text",
        access: A("edit", "view", "edit", "masked"),
      },
      {
        key: "note",
        label: "Latest Note",
        w: 320,
        type: "text",
        access: A("edit", "edit", "edit", "masked"),
      },
    ],
    intl: [
      {
        key: "sno",
        label: "S.No.",
        w: 58,
        type: "num",
        access: A("view", "view", "view", "view"),
        sticky: true,
      },
      {
        key: "gt",
        label: "GT",
        w: 50,
        type: "yn",
        access: A("edit", "edit", "view", "view"),
        note: "Global Tech fund investor",
      },
      {
        key: "ip",
        label: "IP",
        w: 50,
        type: "yn",
        access: A("edit", "edit", "view", "view"),
      },
      {
        key: "company",
        label: "Company",
        w: 230,
        type: "text",
        access: A("edit", "view", "view", "masked"),
        sticky: true,
      },
      {
        key: "type",
        label: "SC Rep",
        w: 100,
        type: "select",
        options: INTL_TYPE,
        access: A("edit", "edit", "edit", "view"),
      },
      {
        key: "first",
        label: "First Name",
        w: 110,
        type: "text",
        access: A("edit", "view", "view", "masked"),
        link: true,
      },
      {
        key: "middle",
        label: "Middle",
        w: 60,
        type: "text",
        access: A("edit", "view", "view", "masked"),
      },
      {
        key: "last",
        label: "Last Name",
        w: 110,
        type: "text",
        access: A("edit", "view", "view", "masked"),
      },
      {
        key: "title",
        label: "Job Title",
        w: 170,
        type: "text",
        access: A("edit", "edit", "edit", "view"),
      },
      {
        key: "city",
        label: "City",
        w: 110,
        type: "select",
        options: INTL_CITY.map((c) => c[0]).filter((v, i, a) => a.indexOf(v) === i),
        access: A("edit", "edit", "edit", "view"),
      },
      {
        key: "country",
        label: "Country",
        w: 100,
        type: "text",
        access: A("edit", "edit", "edit", "view"),
      },
      {
        key: "potential",
        label: "POTENTIAL (H, M, L)",
        w: 130,
        type: "select",
        options: ["H", "M", "L", "NR", "Bounced", ""],
        access: A("edit", "edit", "edit", "view"),
      },
      {
        key: "hk26",
        label: "HK NOV'26",
        w: 90,
        type: "select",
        options: ["Y", "YY", ""],
        access: A("edit", "edit", "view", "view"),
        campaign: "Hong Kong trip - Nov 2026",
      },
      {
        key: "aim26",
        label: "AIM'26",
        w: 70,
        type: "yn",
        access: A("edit", "edit", "view", "view"),
      },
      {
        key: "aim27",
        label: "AIM'27",
        w: 70,
        type: "yn",
        access: A("edit", "edit", "view", "view"),
        campaign: "Annual Investor Meet 2027",
      },
      {
        key: "sr26",
        label: "SuperReturn'26",
        w: 110,
        type: "yn",
        access: A("edit", "edit", "view", "view"),
      },
      {
        key: "aim22",
        label: "AIM 2022 Prospective",
        w: 140,
        type: "yn",
        access: A("edit", "edit", "view", "view"),
      },
      {
        key: "rm1",
        label: "Samara RM1",
        w: 140,
        type: "user",
        access: A("edit", "edit", "view", "view"),
      },
      {
        key: "lastUpdate",
        label: "Last Update",
        w: 110,
        type: "date",
        access: A("view", "view", "view", "view"),
        system: true,
      },
      {
        key: "email",
        label: "Email",
        w: 260,
        type: "text",
        access: A("edit", "view", "edit", "masked"),
      },
      {
        key: "note",
        label: "Latest Note",
        w: 300,
        type: "text",
        access: A("edit", "edit", "edit", "masked"),
      },
    ],
  };

  const DATASETS: Record<BookKey, Book> = {
    domestic: {
      key: "domestic",
      label: "India - Investors & Prospects",
      short: "India (SCIBD)",
      file: "SCIBD_Master Data File",
      rows: dom,
      cols: COLS.domestic,
    },
    intl: {
      key: "intl",
      label: "International - Fund Raising Master",
      short: "International (SCGBD)",
      file: "2026_Fund Raising_Master template",
      rows: intl,
      cols: COLS.intl,
    },
  };

  const VIEWS: SavedView[] = [
    {
      id: "v_all",
      ds: "domestic",
      name: "All India - full book",
      filters: {},
      owner: "sumeet",
    },
    {
      id: "v_exist",
      ds: "domestic",
      name: "Existing investors - Fund 3P / SCGTF",
      filters: { status: ["Existing Investor"] },
      owner: "sumeet",
    },
    {
      id: "v_aim27",
      ds: "domestic",
      name: "AIM'27 invite list",
      filters: { aim27: ["Y"] },
      owner: "sumeet",
    },
    {
      id: "v_stale",
      ds: "domestic",
      name: "No update in 90 days",
      filters: {},
      special: "stale",
      owner: "sumeet",
    },
    {
      id: "v_f4",
      ds: "domestic",
      name: "Fund IV - High / Medium interest",
      filters: { fund4: ["H", "M"] },
      owner: "sumeet",
    },
    {
      id: "v_hk",
      ds: "intl",
      name: "Hong Kong trip Nov 26 - H/M potential",
      filters: { city: ["Hong Kong"], potential: ["H", "M"] },
      owner: "sumeet",
    },
    {
      id: "v_hkY",
      ds: "intl",
      name: "HK NOV'26 = Y / YY (meeting list)",
      filters: { hk26: ["Y", "YY"] },
      owner: "sumeet",
    },
    {
      id: "v_bounce",
      ds: "intl",
      name: "Bounced emails - fix contacts",
      filters: { potential: ["Bounced"] },
      owner: "tanvi",
    },
  ];

  // ---------- tasks / directives ----------
  const TASKS: Task[] = [
    {
      id: "T1",
      ds: "domestic",
      rowId: dir.id,
      title: "Meet before 20 Dec - Fund 3B update and update on other Samara products",
      by: "sumeet",
      to: "riya",
      due: "20-Dec-2026",
      status: "Open",
      product: "Fund 3B",
      created: fmt(daysAgo(2)),
    },
    {
      id: "T2",
      ds: "domestic",
      rowId: nand.id,
      title: "Take over relationship from Avendus - introduce Fund IV and Public Equity",
      by: "sumeet",
      to: "riya",
      due: "15-Nov-2026",
      status: "In progress",
      product: "Fund IV",
      created: fmt(daysAgo(9)),
    },
    {
      id: "T3",
      ds: "domestic",
      rowId: dom[21].id,
      title: "Send SCGTF quarterly letter (watermarked) and confirm receipt",
      by: "devika",
      to: "riya",
      due: "25-Oct-2026",
      status: "Open",
      product: "SCGTF",
      created: fmt(daysAgo(4)),
    },
    {
      id: "T4",
      ds: "domestic",
      rowId: dom[33].id,
      title: "KYC refresh - trust deed copy pending",
      by: "sameer",
      to: "kabir",
      due: "31-Oct-2026",
      status: "Overdue",
      product: "Fund 3P",
      created: fmt(daysAgo(30)),
    },
    {
      id: "T5",
      ds: "intl",
      rowId: intl[4].id,
      title: "HK trip - confirm 30 min slot on 12 Nov",
      by: "sumeet",
      to: "tanvi",
      due: "05-Nov-2026",
      status: "Open",
      product: "Fund IV",
      created: fmt(daysAgo(1)),
    },
    {
      id: "T6",
      ds: "domestic",
      rowId: dom[47].id,
      title: "Top-up conversation - INR 3 Cr discussed at AIM, close before Dec",
      by: "sumeet",
      to: "ananya",
      due: "10-Dec-2026",
      status: "Open",
      product: "Fund 3P",
      created: fmt(daysAgo(12)),
    },
    {
      id: "T7",
      ds: "domestic",
      rowId: dom[52].id,
      title: "Call - bounced email, get new address",
      by: "riya",
      to: "riya",
      due: "22-Oct-2026",
      status: "Open",
      product: "",
      created: fmt(daysAgo(3)),
    },
  ];

  // ---------- interactions ----------
  const INTERACTIONS: Record<string, Interaction[]> = {};
  const addI = (rowId: string, obj: Interaction) =>
    (INTERACTIONS[rowId] = INTERACTIONS[rowId] || []).push(obj);
  addI(nand.id, {
    date: fmt(daysAgo(6)),
    by: "sumeet",
    type: "Meeting",
    text: "Met Nandini at her office with Riya. Happy with SCGTF Q2 letter. Wants Fund IV teaser once first close date is fixed. Public Equity - will decide with family in Jan.",
    attendees: ["Nandini Rao", "Sumeet Narang", "Riya Mehta"],
    voice: true,
  });
  addI(nand.id, {
    date: fmt(daysAgo(19)),
    by: "riya",
    type: "Document",
    text: "SCGTF Q2 FY27 quarterly letter opened on the portal (watermarked copy, 4 min).",
    system: true,
  });
  addI(nand.id, {
    date: fmt(daysAgo(41)),
    by: "riya",
    type: "Call",
    text: "Intro call after Avendus handover. Confirmed Riya as day-to-day contact; Sumeet remains RM1.",
  });
  addI(nand.id, {
    date: fmt(daysAgo(96)),
    by: "sumeet",
    type: "Email",
    text: "Welcome note sent after SCGTF subscription via Avendus.",
  });
  addI(dir.id, {
    date: fmt(daysAgo(2)),
    by: "sumeet",
    type: "Directive",
    text: "Riya to meet before 20 Dec. Give Fund 3B update and update on other Samara products.",
  });
  addI(dir.id, {
    date: fmt(daysAgo(41)),
    by: "riya",
    type: "Call",
    text: "Courtesy call. Travelling till mid-Nov.",
  });
  dom.slice(0, 60).forEach((r, i) => {
    if (!INTERACTIONS[r.id] && i % 2 === 0)
      addI(r.id, {
        date: r.lastUpdate,
        by: r.rm1 || "sumeet",
        type: pick(["Meeting", "Call", "Email"]),
        text: r.note || "Touch-base. No change.",
      });
  });

  // ---------- campaigns ----------
  const CAMPAIGNS: Campaign[] = [
    {
      id: "C1",
      name: "Hong Kong trip - Nov 2026",
      ds: "intl",
      col: "hk26",
      owner: "sumeet",
      criteria: "City = Hong Kong, POTENTIAL in (H, M)",
      window: "11-13 Nov 2026",
      status: "Live",
      email: {
        subject: "Sumeet Narang in Hong Kong 11-13 Nov - request for a meeting",
        sent: 23,
        opened: 15,
        replied: 7,
        bounced: 2,
        rsvp: 6,
      },
    },
    {
      id: "C2",
      name: "Annual Investor Meet 2027",
      ds: "domestic",
      col: "aim27",
      owner: "sumeet",
      criteria: "Relationship Status = Existing Investor or Fund IV Interest in (H, M)",
      window: "Jan 2027, Mumbai",
      status: "Draft list",
      email: {
        subject: "Save the date - Samara Annual Investor Meet 2027",
        sent: 0,
        opened: 0,
        replied: 0,
        bounced: 0,
        rsvp: 0,
      },
    },
    {
      id: "C3",
      name: "SCGTF Q2 FY27 quarterly letter",
      ds: "domestic",
      col: null,
      owner: "devika",
      criteria: "Products Held contains SCGTF",
      window: "Sent 01-Oct-2026",
      status: "Sent",
      email: {
        subject: "SCGTF - Quarterly letter Q2 FY27",
        sent: 48,
        opened: 31,
        replied: 4,
        bounced: 1,
        rsvp: 0,
      },
      watermark: true,
    },
    {
      id: "C4",
      name: "SuperReturn Asia 2026",
      ds: "intl",
      col: "sr26",
      owner: "tanvi",
      criteria: "SuperReturn'26 = Y",
      window: "Sep 2026, Singapore",
      status: "Closed",
      email: {
        subject: "Meeting at SuperReturn Asia",
        sent: 31,
        opened: 22,
        replied: 9,
        bounced: 0,
        rsvp: 8,
      },
    },
  ];

  const TEMPLATES = [
    {
      id: "E1",
      name: "Trip - request for a meeting",
      subject: "{{sender_name}} in {{city}} {{dates}} - request for a meeting",
      body: "Dear {{first_name}},\n\nI will be in {{city}} from {{dates}} and would value 30 minutes with you to share an update on Samara and our current fund.\n\nWould any slot on these dates work?\n\nWarm regards,\n{{sender_name}}\nSamara Capital",
    },
    {
      id: "E2",
      name: "Event - save the date",
      subject: "Save the date - {{event_name}}",
      body: "Dear {{first_name}},\n\nWe would be delighted to host you at the {{event_name}} on {{event_date}} in {{city}}. A formal invitation follows.\n\nWarm regards,\n{{sender_name}}",
    },
    {
      id: "E3",
      name: "Quarterly letter (watermarked)",
      subject: "{{fund}} - Quarterly letter {{quarter}}",
      body: "Dear {{first_name}},\n\nPlease find the {{fund}} letter for {{quarter}} attached. The copy is prepared for {{company}} and is not for onward circulation.\n\nWarm regards,\n{{sender_name}}",
    },
  ];

  // agreed follow-up scripts: wording is fixed by a Super Admin, the sender adds one personal line per investor
  const SCRIPTS = [
    {
      id: "S1",
      name: "Follow-up after the quarterly letter",
      by: "sumeet",
      on: "01-Oct-2026",
      subject: "Following up on the {{fund}} letter for {{quarter}}",
      body: "Dear {{first_name}},\n\n{{personal_line}}\n\nI wanted to check that the {{fund}} letter for {{quarter}} reached you, and whether a call with the investment team on the portfolio would be useful.\n\nWarm regards,\n{{sender_name}}\nSamara Capital",
    },
    {
      id: "S2",
      name: "Fund IV - after the first close",
      by: "sumeet",
      on: "14-Oct-2026",
      subject: "Samara Fund IV - a short update",
      body: "Dear {{first_name}},\n\n{{personal_line}}\n\nSamara Fund IV has held its first close. I would be glad to walk {{company}} through the terms and the pipeline at a time that suits you.\n\nWarm regards,\n{{sender_name}}\nSamara Capital",
    },
    {
      id: "S3",
      name: "Annual Investor Meet 2027 - reminder",
      by: "mudit",
      on: "16-Oct-2026",
      subject: "Samara Annual Investor Meet 2027 - will you join us?",
      body: "Dear {{first_name}},\n\n{{personal_line}}\n\nA short note to check if you will be able to join us in Mumbai on 16 January 2027. A reply to this mail is enough for me to hold your place.\n\nWarm regards,\n{{sender_name}}\nSamara Capital",
    },
  ];

  // who may upload a file, on which rows and which columns. Set by a Super Admin on the Access screen.
  const UPLOAD: Record<StaffRole, UploadRights> = {
    SUPER: {
      on: true,
      add: true,
      cols: "all",
      rows: "Every row",
      colText: "Every column, including restricted ones",
      max: 1000000,
      fixed: true,
    },
    ADMIN: {
      on: true,
      add: true,
      cols: "nonconf",
      rows: "Every row (values stay masked on screen)",
      colText: "Every column except restricted ones",
      max: 1000000,
    },
    RH: {
      on: true,
      add: false,
      cols: "edit",
      rows: "Rows of their region and their RMs",
      colText: "Only columns they may edit",
      max: 5000,
    },
    RM: {
      on: true,
      add: false,
      cols: "edit",
      rows: "Rows of their own book",
      colText: "Only columns they may edit",
      max: 1000,
    },
  };
  const SETTINGS: { personalCols: Partial<Record<Role, boolean>> } = {
    personalCols: { RH: true, RM: true },
  };
  const IMPORTS: ImportRecord[] = [
    {
      id: "IMP-0003",
      when: "08-Oct-2026 09:20",
      by: "sameer",
      ds: "intl",
      file: "International book - October.xlsx",
      read: 211,
      changed: 0,
      added: 200,
      rejected: 11,
      note: "11 rows without a company left out",
    },
    {
      id: "IMP-0002",
      when: "08-Oct-2026 09:00",
      by: "sameer",
      ds: "domestic",
      file: "India book - October.xlsx",
      read: 142,
      changed: 0,
      added: 142,
      rejected: 0,
      note: "3 duplicate emails flagged",
    },
    {
      id: "IMP-0001",
      when: "28-Aug-2026 16:40",
      by: "sameer",
      ds: "intl",
      file: "Singapore conference - delegates.csv",
      read: 42,
      changed: 38,
      added: 0,
      rejected: 4,
      note: "trip column filled for people already in the book",
    },
  ];

  const DOCUMENTS = [
    {
      id: "DOC1",
      name: "SCGTF - Quarterly Letter Q2 FY27",
      type: "Quarterly letter",
      date: "01-Oct-2026",
      audience: "All SCGTF investors (48)",
      watermark: true,
      confidential: false,
      views: 31,
      downloads: 0,
      owner: "devika",
    },
    {
      id: "DOC2",
      name: "Samara Fund IV - Teaser (draft 3)",
      type: "Fund document",
      date: "14-Oct-2026",
      audience: "Super Admins only - not released",
      watermark: true,
      confidential: true,
      views: 2,
      downloads: 0,
      owner: "sumeet",
    },
    {
      id: "DOC3",
      name: "Emerging Leaders Fund - concept note",
      type: "Fund document",
      date: "09-Oct-2026",
      audience: "Super Admins only",
      watermark: true,
      confidential: true,
      views: 1,
      downloads: 0,
      owner: "sumeet",
    },
    {
      id: "DOC4",
      name: "Fund 3B - Capital Call Notice #7",
      type: "Capital call",
      date: "05-Oct-2026",
      audience: "Fund 3B investors (62)",
      watermark: true,
      confidential: false,
      views: 55,
      downloads: 41,
      owner: "sameer",
    },
    {
      id: "DOC5",
      name: "AIM 2027 - Save the date",
      type: "Invitation",
      date: "Draft",
      audience: "AIM'27 = Y",
      watermark: false,
      confidential: false,
      views: 0,
      downloads: 0,
      owner: "sumeet",
    },
    {
      id: "DOC6",
      name: "Draft emails for investor reach-out (templates)",
      type: "Templates",
      date: "30-Jan-2026",
      audience: "Internal - all RMs",
      watermark: false,
      confidential: false,
      views: 19,
      downloads: 0,
      owner: "sumeet",
    },
  ];
  const DOC_VIEWS = [
    {
      doc: "DOC1",
      who: "Nandini Rao - Vasudha Family Trust",
      when: "01-Oct-2026 19:42",
      where: "Investor portal (iPhone)",
      mins: 4,
    },
    {
      doc: "DOC1",
      who: dom[21].name + " - " + dom[21].company,
      when: "02-Oct-2026 09:15",
      where: "Investor portal (web)",
      mins: 2,
    },
    {
      doc: "DOC1",
      who: dom[30].name + " - " + dom[30].company,
      when: "02-Oct-2026 11:03",
      where: "Email link (Android)",
      mins: 7,
    },
    {
      doc: "DOC1",
      who: "Riya Mehta (internal)",
      when: "01-Oct-2026 10:20",
      where: "Office network",
      mins: 3,
    },
    {
      doc: "DOC2",
      who: "Sumeet Narang",
      when: "14-Oct-2026 22:10",
      where: "Office network",
      mins: 12,
    },
    {
      doc: "DOC2",
      who: "Sumeet Narang",
      when: "16-Oct-2026 08:05",
      where: "Mobile",
      mins: 3,
    },
    {
      doc: "DOC4",
      who: "Nandini Rao - Vasudha Family Trust",
      when: "06-Oct-2026 08:30",
      where: "Investor portal (iPhone)",
      mins: 1,
    },
  ];

  // ---------- audit trail (seed) ----------
  const AUDIT: AuditEntry[] = [];
  const audit = (
    daysBack: number,
    hhmm: string,
    user: string,
    action: string,
    target: string,
    detail: string,
    oldv?: string,
    newv?: string,
  ) =>
    AUDIT.push({
      ts: fmt(daysAgo(daysBack)) + " " + hhmm,
      user,
      action,
      target,
      detail: detail || "",
      old: oldv == null ? "" : String(oldv),
      new: newv == null ? "" : String(newv),
      ip:
        user === "nandini" ? "Mobile app" : user === "sumeet" ? "Office / iPad" : "Office network",
    });
  audit(0, "08:12", "sumeet", "Login", "System", "Microsoft 365 sign-in, MFA passed");
  audit(
    0,
    "08:14",
    "sumeet",
    "Export",
    "India (SCIBD)",
    "Excel export - 142 rows, 24 columns. Reason: board pack. Mudit Verma notified.",
  );
  audit(
    1,
    "18:40",
    "riya",
    "Edit cell",
    dir.company + " / " + dir.name,
    "Next Step Date",
    "",
    "20-Dec-2026",
  );
  audit(
    1,
    "18:38",
    "sumeet",
    "Directive",
    dir.company + " / " + dir.name,
    "Task T1 assigned to Riya Mehta, due 20-Dec-2026",
  );
  audit(
    1,
    "09:30",
    "riya",
    "Follow-up sent",
    "India (SCIBD)",
    '9 individual mails from script "Follow-up after the quarterly letter", 6 with a personal line. Column: Nov 26 follow-up',
  );
  audit(
    2,
    "11:02",
    "sumeet",
    "Access change",
    "Column: Emerging Leaders Fund",
    "Visibility set to Hidden for Regional Head, RM, System Admin",
  );
  audit(
    2,
    "11:01",
    "sumeet",
    "Add column",
    "India (SCIBD)",
    'Added column "Emerging Leaders Fund" (Y/N), confidential',
  );
  audit(
    3,
    "16:25",
    "tanvi",
    "Edit cell",
    intl[4].company + " / " + intl[4].name,
    "HK NOV'26",
    "",
    "YY",
  );
  audit(
    3,
    "16:20",
    "tanvi",
    "Bulk edit",
    "International (SCGBD)",
    "HK NOV'26 = Y on 23 selected rows (view: Hong Kong trip Nov 26)",
  );
  audit(
    4,
    "10:05",
    "devika",
    "Email sent",
    "Campaign: SCGTF Q2 FY27 quarterly letter",
    "48 recipients, BCC, watermarked PDF per recipient",
  );
  audit(
    5,
    "09:47",
    "riya",
    "Export blocked",
    "India (SCIBD)",
    "Export attempted by RM - not permitted. Logged.",
  );
  audit(
    6,
    "14:30",
    "sumeet",
    "Voice note",
    nand.company + " / " + nand.name,
    "Meeting logged by voice, 48 s, transcribed",
  );
  audit(
    6,
    "19:42",
    "nandini",
    "Document viewed",
    "SCGTF - Quarterly Letter Q2 FY27",
    "Watermarked copy, 4 min",
  );
  audit(
    7,
    "15:05",
    "mudit",
    "Full export",
    "Whole database",
    "12 sheets, 2 investor books, every column. Reason: quarterly copy for the Samara vault. Sumeet Narang notified.",
  );
  audit(
    8,
    "12:10",
    "sameer",
    "User added",
    "Kabir Shah",
    "Role RM, Region North, reports to Rohan Kapoor",
  );
  audit(
    9,
    "17:55",
    "sumeet",
    "Edit cell",
    nand.company + " / " + nand.name,
    "Samara RM2",
    "",
    "Riya Mehta",
  );
  audit(
    9,
    "17:54",
    "sumeet",
    "Edit cell",
    nand.company + " / " + nand.name,
    "Acquisition Source",
    "Avendus",
    "Avendus (handed over)",
  );
  audit(
    12,
    "09:00",
    "sameer",
    "Import",
    "India book - October.xlsx",
    "142 rows, 0 rejects, 3 duplicate emails flagged",
  );
  audit(
    18,
    "10:12",
    "riya",
    "Add column",
    "India (SCIBD)",
    'Personal column "Nov 26 follow-up" (Y/N). Visible to: only me',
  );
  audit(
    12,
    "09:20",
    "sameer",
    "Import",
    "International book - October.xlsx",
    "211 rows, 11 rejects (blank company)",
  );
  audit(
    15,
    "10:30",
    "kabir",
    "View card",
    dom[33].company + " / " + dom[33].name,
    "Opened investor card",
  );
  audit(
    20,
    "08:00",
    "sumeet",
    "Access change",
    "Row scope: Riya Mehta",
    "Rows where RM1 or RM2 = Riya Mehta",
    "",
    "52 rows",
  );

  // ---------- investor portal data (Nandini) ----------
  const PORTAL = {
    investor: nand,
    holdings: [
      {
        fund: "Samara Capital Global Technology Fund",
        code: "SCGTF",
        vintage: 2025,
        commitment: 5.0,
        called: 3.2,
        distributed: 0.4,
        nav: 3.9,
        tvpi: 1.34,
        dpi: 0.13,
        rvpi: 1.22,
        irr: 18.2,
        unfunded: 1.8,
        nextCall: "Expected Jan 2027 (~INR 0.75 Cr)",
      },
      {
        fund: "Samara Alternative Investment Fund 3B",
        code: "Fund 3B",
        vintage: 2022,
        commitment: 2.5,
        called: 2.5,
        distributed: 1.1,
        nav: 2.9,
        tvpi: 1.6,
        dpi: 0.44,
        rvpi: 1.16,
        irr: 21.4,
        unfunded: 0,
        nextCall: "Fully called",
      },
    ],
    docs: [
      {
        name: "SCGTF - Quarterly Letter Q2 FY27",
        date: "01-Oct-2026",
        type: "Quarterly letter",
        fund: "SCGTF",
        isNew: false,
      },
      {
        name: "Fund 3B - Capital Call Notice #7",
        date: "05-Oct-2026",
        type: "Capital call",
        fund: "Fund 3B",
        isNew: true,
        due: "28-Oct-2026",
        amount: 0,
      },
      {
        name: "Fund 3B - Quarterly Statement Q2 FY27",
        date: "12-Oct-2026",
        type: "Statement",
        fund: "Fund 3B",
        isNew: true,
      },
      {
        name: "SCGTF - Subscription documents",
        date: "18-Jul-2026",
        type: "Subscription",
        fund: "SCGTF",
        isNew: false,
      },
      {
        name: "Form 64C / tax statement FY26",
        date: "30-Jun-2026",
        type: "Tax",
        fund: "All",
        isNew: false,
      },
    ],
    capitalCall: {
      fund: "Samara Alternative Investment Fund 3B",
      notice: "#7",
      amount: 0.0,
      due: "28-Oct-2026",
      note: "Informational - Fund 3B is fully called; this notice covers the Q3 expense true-up of INR 0 for your commitment.",
    },
    updates: [
      {
        title: "Annual Investor Meet 2027 - save the date",
        date: "18-Oct-2026",
        body: "Mumbai, January 2027. Please let your RM know if you plan to attend.",
        rsvp: true,
      },
      {
        title: "Samara Fund IV - first close update",
        date: "14-Oct-2026",
        body: "Fund IV is open to existing investors. Your RM can walk you through the teaser.",
        interest: "Fund IV",
      },
      {
        title: "Samara Public Equity Fund",
        date: "02-Oct-2026",
        body: "A listed-equities strategy run by the Samara team. Express interest to receive the note.",
        interest: "Public Equity",
      },
    ],
    queries: [
      {
        id: "Q-1042",
        date: "03-Oct-2026",
        text: "Why does my SCGTF IRR differ from the fund IRR in the letter?",
        status: "Answered",
        answer:
          "Your IRR is computed on your own cash flows (first call Mar-2025). The fund IRR includes earlier closes. Both are correct - the gap narrows as the fund deploys.",
        by: "Riya Mehta",
      },
    ] as PortalQuery[],
  };

  // Keep the seeded workflow examples and sample both books for the pilot.
  const requiredDomestic = new Set([
    nand.id,
    dir.id,
    dom[30].id,
    ...TASKS.filter((t) => t.ds === "domestic").map((t) => t.rowId),
  ]);
  const requiredInternational = new Set(TASKS.filter((t) => t.ds === "intl").map((t) => t.rowId));
  function pilotRows(rows: InvestorRow[], count: number, groups: (InvestorRow | undefined)[][]) {
    const selected = new Set();
    for (const group of groups) {
      for (const row of group) {
        if (selected.size === count) break;
        if (!row) continue;
        selected.add(row);
      }
    }
    return rows.filter((row) => selected.has(row));
  }
  DATASETS.domestic.rows = pilotRows(
    dom,
    36,
    [
      dom.filter((r) => requiredDomestic.has(r.id)),
      dom.filter((r) => r.p_riya_nov26 === "Y"),
      ["North", "South", "East", "West"].map((region) => dom.find((r) => r.region === region)),
      dom,
    ].map((group) => group.filter(Boolean)),
  );
  DATASETS.intl.rows = pilotRows(intl, 14, [
    intl.filter((r) => requiredInternational.has(r.id)),
    intl.filter((r) => r.hk26).slice(0, 5),
    intl.filter((r) => r.potential === "Bounced").slice(0, 2),
    ["tanvi", "neil", "sumeet"].map((owner) => intl.find((r) => r.rm1 === owner)).filter(Boolean),
    intl,
  ]);
  const pilotIds = new Set(
    Object.values(DATASETS).flatMap((book) => book.rows.map((row) => row.id)),
  );
  for (const rowId of Object.keys(INTERACTIONS)) {
    if (!pilotIds.has(rowId)) delete INTERACTIONS[rowId];
  }
  // Keep directives visible in each assigned RM's book.
  for (const task of TASKS) {
    const row = DATASETS[task.ds].rows.find((r) => r.id === task.rowId);
    if (row && USERS[task.to].role === "RM" && row.rm1 !== task.to) row.rm2 = task.to;
  }

  return {
    USERS,
    ROLE_NAME,
    PRODUCTS,
    DATASETS,
    VIEWS,
    TASKS,
    INTERACTIONS,
    CAMPAIGNS,
    TEMPLATES,
    SCRIPTS,
    UPLOAD,
    SETTINGS,
    IMPORTS,
    DOCUMENTS,
    DOC_VIEWS,
    AUDIT,
    PORTAL,
    TODAY,
    fmt,
    daysAgo,
    daysAhead,
    CITY_REGION,
    RM_BY_REGION,
  };
}

export type DemoData = ReturnType<typeof createDemoData>;
