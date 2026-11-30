import type { ResourceDirectoryEntry } from '../utils/recoveryLogic';

export interface DryGroundHouseInfo {
  id: 'Creekside' | 'Whitaker' | 'Benzing';
  name: string;
  address: string;
  cityStateZip: string;
  lat: number;
  lng: number;
  residentsCount: number;
  capacity: number;
  manager: string;
}

export const DRY_GROUND_HOUSES: DryGroundHouseInfo[] = [
  {
    id: 'Creekside',
    name: 'Creekside House',
    address: '3913 Creekside Dr',
    cityStateZip: 'Nashville, TN 37211',
    lat: 36.0772,
    lng: -86.6974,
    residentsCount: 6,
    capacity: 6,
    manager: 'Dave K.',
  },
  {
    id: 'Whitaker',
    name: 'Whitaker House',
    address: '5169 Whitaker Dr',
    cityStateZip: 'Nashville, TN 37211',
    lat: 36.0906,
    lng: -86.7212,
    residentsCount: 6,
    capacity: 6,
    manager: 'Marcus Vance',
  },
  {
    id: 'Benzing',
    name: 'Benzing House',
    address: '83 Benzing Rd',
    cityStateZip: 'Antioch, TN 37013',
    lat: 36.0548,
    lng: -86.6709,
    residentsCount: 6,
    capacity: 6,
    manager: 'Charley Moore',
  },
];

export interface HowToStep {
  stepNumber: number;
  title: string;
  pages: string;
  summary: string;
  actionItems: string[];
  keyContact?: string;
  officialUrl?: string;
}

export const HANDBOOK_HOW_TO_STEPS: HowToStep[] = [
  {
    stepNumber: 1,
    title: 'Birth Certificate, Social Security Card, Voter Card & TN State ID',
    pages: 'Pages 2–8',
    summary:
      'Start by replacing your Birth Certificate ($15 at Davidson County Vital Records, Lentz Public Health Center, 2500 Charlotte Ave or 710 James Robertson Pkwy), then request a free Social Security card at 120 Athens Way or ssa.gov/myaccount, register to vote for secondary proof of residency, and visit a TN Driver Services Center with your signed Dry Ground residency verification letter.',
    actionItems: [
      'Birth Certificate: Call Lentz Vital Records at 615-340-5611 (Mon–Fri 8 AM–4 PM, $15) or order online via VitalChek.',
      'Social Security Card: Apply online at ssa.gov/myaccount or visit 120 Athens Way, Nashville, TN 37228 (877-808-5461, free).',
      'Voter Registration Card: Pick up forms at Nashville Public Library (Edmondson Pike, Southeast, or Thompson Ln) or hand-deliver to 1281 Murfreesboro Pike.',
      'TN State Photo ID: Bring birth certificate, SSN proof, signed Dry Ground residency letter, and a second residency proof (voter card, W-2, or bank statement).',
    ],
    keyContact: 'Lentz Vital Records: 615-340-5611 • SSA: 877-808-5461',
    officialUrl: 'https://www.tn.gov/safety/driverlicense/idonly.html',
  },
  {
    stepNumber: 2,
    title: 'Apply for SNAP / Food Stamps',
    pages: 'Pages 9–10',
    summary:
      'Even while living in sober living or starting work, you may qualify for monthly EBT food benefits through the Tennessee DHS One DHS Customer Portal.',
    actionItems: [
      'Apply online via the TDHS One DHS Customer Portal or visit 1000 2nd Ave N, Nashville, TN 37243.',
      'Gather photo ID, SSN, proof of address (residency letter), and recent income/rent details.',
      'Watch for your phone interview within 4–10 days (expedited cases receive EBT within 7 days).',
    ],
    keyContact: 'TDHS Contact Center: 1-833-772-8347 • Nashville Office: 615-532-4000',
    officialUrl: 'https://www.tn.gov/humanservices/apply-online-page/one-dhs-customer-portal.html',
  },
  {
    stepNumber: 3,
    title: 'Get a FREE WeGo Bus Pass for 3 Years (Journey Pass)',
    pages: 'Pages 10–13',
    summary:
      'The WeGo Journey Pass provides 3 years of free, unlimited rides on WeGo Local and Regional Buses for Davidson County residents receiving SNAP or partnering Metro department services.',
    actionItems: [
      'Bring valid photo ID showing Davidson County residency + SNAP eligibility notice (or Metro partner verification letter).',
      'Attend a scheduled Journey Pass signup event at WeGo Central (Elizabeth Duff Transit Center) or Southeast/Bellevue/Donelson Library.',
      'Register your QuickTicket card on the spot for 3 years of fare-free transit.',
    ],
    keyContact: 'WeGo Nashville: 615-862-5950',
    officialUrl: 'https://www.wegotransit.com/journey-pass/',
  },
  {
    stepNumber: 4,
    title: 'Find Local Nashville Food Pantries',
    pages: 'Pages 13–14',
    summary:
      'Six trusted food pantry partners serve South Nashville and Antioch residents near Creekside, Whitaker, and Benzing houses.',
    actionItems: [
      'The Branch of Nashville — 41 Tusculm Rd, Antioch, TN 37013 (closest to Southeast Nashville).',
      'Nourish Food Bank Glencliff — 416 E Thompson Ln, Nashville, TN 37211 (615-971-7376, Tue evenings & Sat afternoons).',
      'Helping Hands Organization — 550 Harding Pl Suite E106, Nashville, TN 37211 (615-582-1566).',
      'Second Harvest Food Bank — 331 Great Circle Rd, Nashville, TN 37228 (615-329-3491).',
      'The Store — 2009 12th Ave S, Nashville, TN 37204 (615-460-8331, referral-based grocery model).',
    ],
    keyContact: 'Nourish Glencliff: 615-971-7376 • Second Harvest: 615-329-3491',
    officialUrl: 'https://www.thebranchofnashville.org/',
  },
  {
    stepNumber: 5,
    title: 'Find the Closest Bus Stop (WeGo Trip Planner)',
    pages: 'Page 15',
    summary:
      'Use WeGo Trip Planner from your phone or a Nashville Public Library computer to map walking directions to the closest bus stop from Creekside Dr, Whitaker Dr, or Benzing Rd.',
    actionItems: [
      'Open wegotransit.com Trip Planner and enter your Dry Ground house address as Start From.',
      'Check Route 52 (Nolensville Pike) and Route 55 (Murfreesboro Pike) departures near 37211.',
      'Save offline screenshots of return bus times so you arrive well before curfew.',
    ],
    keyContact: 'WeGo Transit: 615-862-5950',
    officialUrl: 'https://www.wegotransit.com/',
  },
  {
    stepNumber: 6,
    title: 'Get Uber to the Bus Stop (WeGo Link Voucher)',
    pages: 'Pages 16–17',
    summary:
      'WeGo Link partners with Uber so residents in designated zones (including Routes 52 Nolensville Pike and 55 Murfreesboro Pike) can book discounted rides to and from fixed-route stops for just a couple dollars.',
    actionItems: [
      'Download your reusable WeGo Link voucher at t.uber.com/WeGoLink.',
      'Schedule your ride in the Uber app starting or ending at designated WeGo bus stops during bus service hours.',
      'For wheelchair-accessible rides or cash payment, call Mobility Solutions at 615-844-3399.',
    ],
    keyContact: 'WeGo Mobility Solutions: 615-844-3399',
    officialUrl: 'https://www.wegotransit.com/',
  },
  {
    stepNumber: 7,
    title: 'Find Employment & Same-Day Pay Near Your House',
    pages: 'Pages 18–23',
    summary:
      'Residents must secure employment within 7 business days of move-in. Start with day-labor or temp staffing agencies for immediate income while applying to at least 5 full-time roles.',
    actionItems: [
      'Same-Day / Next-Day Pay: Staff Zone (271 Hermitage Ave, 615-242-9663), Epic Labor (571 Murfreesboro Pike, 615-256-7734), PeopleReady (402 Royal Pkwy, 615-781-6111).',
      'Frequent Warehouse Staffing: Luxor Staffing (417 Harding Pl, 615-301-1798), Express Employment (2286 Rosa L Parks Blvd, 615-313-3690), Employbridge (1838 Elm Hill Pike, 615-885-6500).',
      'Near 3913 Creekside Dr: Food Lion (936 Richards Rd, 1.3 mi), Dollar Tree (1305 Antioch Pike, 2.4 mi), Amazon BNA5 (50 Airways Blvd) & STN1 (10 Dell Pkwy), Conklin Metal Industries.',
      'Fastest Path Near 5169 Whitaker Dr: 7-Eleven, Walmart, Wendy’s, FedEx (near BNA), Amazon, and Marriott/Hilton hospitality.',
    ],
    keyContact: 'Staff Zone: 615-242-9663 • Luxor Staffing: 615-301-1798',
    officialUrl: 'https://www.jobs4tn.gov/',
  },
  {
    stepNumber: 8,
    title: 'Find Recovery Meetings Near You (AA / NA / CA)',
    pages: 'Pages 23–24',
    summary:
      'Attend at least 5 meetings weekly during your first 12 months (3/week after 12 months) and get your attendance sheet signed by the meeting chairperson.',
    actionItems: [
      'Narcotics Anonymous Nashville: nanashville.org/meetings/ • 24-Hr Helpline 888-476-2482.',
      'Alcoholics Anonymous Nashville Central Office: 417 Welshwood Dr, Suite 207, 37211 • 615-831-1050.',
      'Last Stop Club (37211): 2122 Utopia Ave, Nashville, TN 37211 (615-454-2914) — Mid-day Break (daily noon), Unity at 6, Woodbine Group, Nashville Midnight Meeting.',
      'Cocaine Anonymous: ca.org/meetings/ — open fellowship meetings across Davidson County.',
    ],
    keyContact: 'NA Helpline: 888-476-2482 • AA Nashville: 615-831-1050',
    officialUrl: 'https://nanashville.org/meetings/',
  },
  {
    stepNumber: 9,
    title: 'Find a Sponsor & Work the 12 Steps',
    pages: 'Pages 25–26',
    summary:
      'Obtain a 12-step sponsor within 14 days of move-in and share their name, phone number, and home group with your House Manager.',
    actionItems: [
      'Attend 3–5 consistent meetings each week and listen for men with solid sobriety whose message resonates.',
      'Introduce yourself before or after the meeting and raise your hand when they ask who is looking for a sponsor.',
      'Exchange numbers with 2–3 potential sponsors and call right away to begin working Step 1.',
    ],
    keyContact: 'Ask your House Manager or open the Sponsors Directory in this app',
  },
  {
    stepNumber: 10,
    title: 'Be a Good Member of a Sober Living House',
    pages: 'Pages 26–27',
    summary:
      'Recovery is about building a stable, honest, and accountable life. Keep your side of the street clean, respect quiet hours, and support newer housemates.',
    actionItems: [
      'Follow house rules, curfew/quiet hours, assigned chores, and mandatory weekly house meetings.',
      'Make your bed and tidy your living area before leaving the house every morning.',
      'Pay weekly rent ($200–$225) every Friday by 8:00 PM and communicate schedule conflicts early with your House Manager.',
      'When facing a tough choice, ask yourself: "Will this help or hurt my recovery?"',
    ],
  },
];

export const WEEKLY_REFLECTION_QUESTIONS: string[] = [
  '1. Are you actively participating in a 12-step program?',
  '2. Did you attend 5 meetings this week?',
  '3. Did you hand in your meeting sheet with signatures?',
  '4. Are you actively working with a sponsor?',
  '5. What is your sponsor’s name?',
  '6. When was the last time you met with your sponsor?',
  '7. What step are you on?',
  '8. If you are not on a disability check, are you currently employed?',
  '9. Did you take a drug test this week?',
  '10. Which question (#) above did you say "NO" to this week that you commit to saying "YES" to next week?',
  '11. What’s one way your life is better today in sobriety than it was in active addiction?',
  '12. What are you grateful for this week?',
  '13. What did you struggle with or what caused stress this week?',
  '14. What’s the next step of action you can take to help get rid of or reduce that stress moving forward?',
  '15. What is your sober date? Are you celebrating any milestones?',
  '16. In what way were you thinking of someone besides yourself this week? How were you of service to others?',
];

export const NASHVILLE_RESOURCE_CATEGORIES = [
  'All',
  'Alcohol & Substance Abuse',
  'Food Pantries',
  'Employment',
  'Clinics & Dental',
  'Mental Health & Counseling',
  'Reentry & Legal',
  'Transit & IDs',
  'Veterans',
] as const;

export const METRO_NASHVILLE_RESOURCES: ResourceDirectoryEntry[] = [
  {
    id: 'res-na',
    name: 'Narcotics Anonymous – Nashville Area',
    category: 'Alcohol & Substance Abuse',
    address: 'Nashville, TN (Area-wide meetings)',
    phone: '888-476-2482',
    website: 'https://nanashville.org/meetings/',
    notes: '24/7 Nashville NA helpline and official NA meeting directory.',
    lat: 36.1627,
    lng: -86.7816,
  },
  {
    id: 'res-aa',
    name: 'Alcoholics Anonymous – Central Office',
    category: 'Alcohol & Substance Abuse',
    address: '417 Welshwood Dr, Suite 207, Nashville, TN 37211',
    phone: '615-831-1050',
    website: 'https://aanashville.org/meetings/',
    notes: 'Official Middle TN AA hotline (615-831-1050) and local literature.',
    lat: 36.0879,
    lng: -86.7263,
  },
  {
    id: 'res-last-stop',
    name: 'Last Stop Club (37211 AA Hub)',
    category: 'Alcohol & Substance Abuse',
    address: '2122 Utopia Ave, Nashville, TN 37211',
    phone: '615-454-2914',
    website: 'https://aanashville.org/meetings/',
    notes: 'Daily noon Mid-day Break, Unity at 6, Woodbine Group, Midnight Meeting.',
    lat: 36.1157,
    lng: -86.7376,
  },
  {
    id: 'res-friendship',
    name: 'Friendship House (202 Club)',
    category: 'Alcohol & Substance Abuse',
    address: '202 23rd Ave N, Nashville, TN 37203',
    phone: '615-327-3909',
    website: 'https://www.202friendshiphouse.org',
    notes: 'Multiple daily AA meetings in Midtown Nashville.',
    lat: 36.1536,
    lng: -86.8054,
  },
  {
    id: 'res-centerstone',
    name: 'Centerstone Mobile Crisis & Behavioral Health',
    category: 'Mental Health & Counseling',
    address: '1101 6th Ave N, Nashville, TN 37208',
    phone: '1-800-681-7444',
    website: 'https://centerstone.org',
    notes: '24/7 Mobile Crisis line (1-800-681-7444) and Ella Hayes outpatient center (615-460-4357).',
    lat: 36.1743,
    lng: -86.7918,
  },
  {
    id: 'res-mhc',
    name: 'Mental Health Cooperative',
    category: 'Mental Health & Counseling',
    address: '275 Cumberland Bend, Nashville, TN 37228',
    phone: '615-743-1555',
    website: 'https://www.mhc-tn.org',
    notes: 'Emergency psychiatric services, intensive case management, and counseling.',
    lat: 36.1912,
    lng: -86.7924,
  },
  {
    id: 'res-branch',
    name: 'The Branch of Nashville',
    category: 'Food Pantries',
    address: '41 Tusculm Rd, Antioch, TN 37013',
    phone: '615-712-9004',
    website: 'https://www.thebranchofnashville.org/',
    notes: 'Closest active Southeast Nashville food pantry; emergency boxes available.',
    lat: 36.0644,
    lng: -86.6788,
  },
  {
    id: 'res-nourish',
    name: 'Nourish Food Bank – Glencliff',
    category: 'Food Pantries',
    address: '416 E Thompson Ln, Nashville, TN 37211',
    phone: '615-971-7376',
    website: 'https://www.nourishfoodbanks.org/get-help',
    notes: 'Serves 37211 residents; Tuesday evenings and Saturday afternoons.',
    lat: 36.1121,
    lng: -86.7327,
  },
  {
    id: 'res-second-harvest',
    name: 'Second Harvest Food Bank of Middle TN',
    category: 'Food Pantries',
    address: '331 Great Circle Rd, Nashville, TN 37228',
    phone: '615-329-3491',
    website: 'https://www.secondharvestmidtn.org',
    notes: 'Emergency Food Box program and regional pantry locator.',
    lat: 36.1919,
    lng: -86.8017,
  },
  {
    id: 'res-staffzone',
    name: 'Staff Zone (Same-Day Pay)',
    category: 'Employment',
    address: '271 Hermitage Ave, Nashville, TN 37210',
    phone: '615-242-9663',
    notes: 'Construction, light industrial, and flagger staffing; arrive early before 7 AM.',
    lat: 36.1565,
    lng: -86.7681,
  },
  {
    id: 'res-luxor',
    name: 'Luxor Staffing (37211 Warehouse)',
    category: 'Employment',
    address: '417 Harding Pl, Nashville, TN 37211',
    phone: '615-301-1798',
    notes: 'Immediate openings in warehouse, manufacturing, forklift, and general labor.',
    lat: 36.0853,
    lng: -86.7279,
  },
  {
    id: 'res-career-center',
    name: 'Tennessee Career Center (American Job Center)',
    category: 'Employment',
    address: '665 Mainstream Dr, Nashville, TN 37228',
    phone: '615-253-8920',
    website: 'https://www.jobs4tn.gov',
    notes: 'Job placement, resume coaching, and workforce training grants.',
    lat: 36.1932,
    lng: -86.7989,
  },
  {
    id: 'res-goodwill',
    name: 'Goodwill Career Solutions',
    category: 'Employment',
    address: '1015 Herman St, Nashville, TN 37208',
    phone: '800-545-9231',
    website: 'https://www.goodwillcareersolutions.org',
    notes: 'Free job training, computer access, and reentry-friendly employer leads.',
    lat: 36.1653,
    lng: -86.7966,
  },
  {
    id: 'res-neighborhood-health',
    name: 'Neighborhood Health Downtown Clinic',
    category: 'Clinics & Dental',
    address: '526 8th Ave S, Nashville, TN 37203',
    phone: '615-227-3000',
    website: 'https://www.neighborhoodhealthtn.org',
    notes: 'Sliding-scale medical & dental care regardless of insurance status.',
    lat: 36.1528,
    lng: -86.7797,
  },
  {
    id: 'res-interfaith-dental',
    name: 'Interfaith Dental Clinic of Greater Nashville',
    category: 'Clinics & Dental',
    address: '1721 Patterson St, Nashville, TN 37203',
    phone: '615-329-4790',
    website: 'https://www.interfaithdentalclinic.com',
    notes: 'Affordable dental care for uninsured working adults.',
    lat: 36.1567,
    lng: -86.7999,
  },
  {
    id: 'res-project-return',
    name: 'Project Return (Reentry Support)',
    category: 'Reentry & Legal',
    address: '806 4th Ave S, Nashville, TN 37210',
    phone: '615-327-9654',
    website: 'https://www.projectreturninc.org',
    notes: 'Employment, housing navigation, and reentry support for formerly incarcerated men.',
    lat: 36.1506,
    lng: -86.7717,
  },
  {
    id: 'res-legal-aid',
    name: 'Legal Aid Society of Middle Tennessee',
    category: 'Reentry & Legal',
    address: '300 Deaderick St, Nashville, TN 37201',
    phone: '615-244-6610',
    website: 'https://www.las.org',
    notes: 'Free civil legal representation for low-income Nashville residents.',
    lat: 36.1658,
    lng: -86.7782,
  },
  {
    id: 'res-wego',
    name: 'WeGo Central (Journey Pass & Bus Routes)',
    category: 'Transit & IDs',
    address: '400 Dr. M.L.K. Jr Blvd, Nashville, TN 37219',
    phone: '615-862-5950',
    website: 'https://www.wegotransit.com/journey-pass/',
    notes: 'Main transit hub & Journey Pass registration events.',
    lat: 36.1665,
    lng: -86.7819,
  },
  {
    id: 'res-vital-records',
    name: 'Lentz Public Health Center – Vital Records',
    category: 'Transit & IDs',
    address: '2500 Charlotte Ave, Nashville, TN 37209',
    phone: '615-340-5611',
    website: 'https://www.nashville.gov/departments/health',
    notes: 'Same-day TN birth certificates ($15) and behavioral health access.',
    lat: 36.1552,
    lng: -86.8141,
  },
  {
    id: 'res-osd',
    name: 'Operation Stand Down Tennessee (Veterans)',
    category: 'Veterans',
    address: '1125 12th Ave S, Nashville, TN 37203',
    phone: '615-248-1981',
    website: 'https://www.osdtn.org',
    notes: 'Veteran career coaching, transitional support, and VA benefit navigation.',
    lat: 36.1436,
    lng: -86.7867,
  },
];

export const ADMIN_DEMO_RESIDENTS = [
  { id: 'r1', initials: 'J.D.', name: 'Jordan Davis', house: 'Creekside', cleanDate: 'Oct 18, 2026', meetingsWeek: '4 / 5', status: 'Active', rulesSigned: true },
  { id: 'r2', initials: 'M.K.', name: 'Marcus K.', house: 'Whitaker', cleanDate: 'Sep 12, 2026', meetingsWeek: '5 / 5', status: 'Active', rulesSigned: true },
  { id: 'r3', initials: 'R.S.', name: 'Ryan S.', house: 'Benzing', cleanDate: 'Aug 27, 2026', meetingsWeek: '5 / 5', status: 'Active', rulesSigned: true },
  { id: 'r4', initials: 'T.W.', name: 'Tyler W.', house: 'Creekside', cleanDate: 'Jul 14, 2026', meetingsWeek: '3 / 5', status: 'Active', rulesSigned: true },
  { id: 'r5', initials: 'M.B.', name: 'Michael B.', house: 'Whitaker', cleanDate: 'Nov 24, 2026', meetingsWeek: '2 / 5', status: 'Intake', rulesSigned: false },
  { id: 'r6', initials: 'A.L.', name: 'Alex L.', house: 'Benzing', cleanDate: 'Jun 30, 2026', meetingsWeek: '5 / 5', status: 'Active', rulesSigned: true },
];
