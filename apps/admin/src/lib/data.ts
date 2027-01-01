import { TENANT_MODULES, type TenantModule } from '@ops/contracts';

/**
 * Dummy data for the pages that aren't connected yet. Every person and tenant
 * here is made up.
 */

export interface Owner {
  name: string;
  email: string;
  /** Null until they accept the invitation. */
  joinedAt: number | null;
  invitedAt: number;
}

export interface DummyTenant {
  /** Short name used in the address. Never changes. */
  slug: string;
  name: string;
  timezone: string;
  createdAt: number;
  members: number;
  modules: TenantModule[];
  owners: Owner[];
  /** Why it is suspended, or null. */
  suspended: string | null;
}

export interface Admin {
  name: string;
  email: string;
  status: 'active' | 'invited' | 'disabled';
  twoFactor: boolean;
  lastLogin: number | null;
}

export interface SupportAccess {
  id: string;
  slug: string;
  admin: string;
  reason: string;
  startedAt: number;
  /** One hour after the start, or earlier if it was ended by hand. */
  endsAt: number;
}

export const EVENT_TYPES = {
  tenant: 'Tenants',
  module: 'Modules',
  support: 'Support access',
  admin: 'Admins',
  login: 'Logins',
} as const;
export type EventType = keyof typeof EVENT_TYPES;

export interface ActivityEvent {
  id: string;
  at: number;
  admin: string;
  type: EventType;
  text: string;
  slug?: string;
  /** Value before and after, when something changed. */
  change?: [before: string, after: string];
}

export interface Data {
  tenants: DummyTenant[];
  admins: Admin[];
  support: SupportAccess[];
  events: ActivityEvent[];
}

export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;

/** The admin this prototype is logged in as. */
export const ME = 'Aarav Mehta';

const start = Date.now();
const ago = (days: number, hours = 0) => start - days * DAY - hours * HOUR;

const all = [...TENANT_MODULES];
// name, slug, timezone, created days ago, members, modules, owner, suspended
const TENANTS: [
  string,
  string,
  string,
  number,
  number,
  TenantModule[],
  string,
  string?,
][] = [
  [
    'Northwind Software',
    'northwind',
    'Asia/Kolkata',
    412,
    248,
    all,
    'Priya Nair',
  ],
  [
    'Bluepeak Logistics',
    'bluepeak',
    'Asia/Kolkata',
    388,
    132,
    ['hrms', 'assets', 'crm'],
    'Rohan Gupta',
  ],
  [
    'Cedar & Co',
    'cedar',
    'Europe/London',
    351,
    46,
    ['hrms', 'projects'],
    'Emily Carter',
  ],
  [
    'Zenith Labs',
    'zenith',
    'Asia/Singapore',
    322,
    87,
    ['hrms', 'projects', 'assets'],
    'Wei Lin',
  ],
  [
    'Sunrise Foods',
    'sunrise',
    'Asia/Kolkata',
    297,
    510,
    ['hrms', 'crm'],
    'Kavita Rao',
  ],
  [
    'Orbit Media',
    'orbit',
    'America/New_York',
    280,
    24,
    ['projects', 'crm', 'cms'],
    'Jordan Blake',
  ],
  [
    'Granite Builders',
    'granite',
    'Asia/Dubai',
    254,
    176,
    ['hrms', 'projects', 'assets'],
    'Omar Haddad',
  ],
  [
    'Lotus Clinics',
    'lotus',
    'Asia/Kolkata',
    231,
    93,
    ['hrms'],
    'Sneha Iyer',
    'Asked us to pause the account',
  ],
  [
    'Pixel Foundry',
    'pixel',
    'Europe/Berlin',
    209,
    18,
    ['projects', 'crm', 'cms'],
    'Lena Vogel',
  ],
  [
    'Harbor Finance',
    'harbor',
    'America/New_York',
    188,
    64,
    ['hrms', 'crm'],
    'Marcus Reed',
  ],
  [
    'Evergreen Schools',
    'evergreen',
    'Asia/Kolkata',
    171,
    320,
    ['hrms', 'cms'],
    'Anil Deshmukh',
  ],
  [
    'Swift Couriers',
    'swift',
    'Asia/Kolkata',
    156,
    205,
    ['hrms', 'assets'],
    'Farhan Ali',
  ],
  [
    'Maple Legal',
    'maple',
    'America/Los_Angeles',
    139,
    31,
    ['crm', 'projects'],
    'Dana Kim',
  ],
  [
    'Atlas Motors',
    'atlas',
    'Asia/Dubai',
    121,
    142,
    ['hrms', 'crm', 'assets'],
    'Yusuf Karim',
    'Invoices unpaid for 60 days',
  ],
  [
    'Bright Minds',
    'brightminds',
    'Asia/Kolkata',
    104,
    12,
    ['projects'],
    'Ishita Sen',
  ],
  [
    'Coral Travel',
    'coral',
    'Australia/Sydney',
    90,
    39,
    ['crm', 'cms'],
    'Olivia Hart',
  ],
  [
    'Quantum Retail',
    'quantum',
    'Europe/London',
    74,
    267,
    ['hrms', 'crm', 'assets'],
    'James Whitfield',
  ],
  [
    'Saffron Studio',
    'saffron',
    'Asia/Kolkata',
    61,
    9,
    ['projects', 'cms'],
    'Nikhil Verma',
  ],
  [
    'Delta Pharma',
    'delta',
    'Asia/Kolkata',
    45,
    118,
    ['hrms', 'assets'],
    'Meera Joshi',
  ],
  [
    'Ironwood Mfg',
    'ironwood',
    'Europe/Berlin',
    33,
    73,
    ['hrms', 'assets'],
    'Karl Brandt',
  ],
  [
    'Nimbus Cloud',
    'nimbus',
    'Asia/Singapore',
    21,
    28,
    ['projects', 'crm'],
    'Aisha Tan',
  ],
  ['Terra Farms', 'terra', 'Asia/Kolkata', 11, 0, ['hrms'], 'Suresh Patil'],
  [
    'Vista Hotels',
    'vista',
    'Asia/Dubai',
    4,
    0,
    ['hrms', 'crm', 'cms'],
    'Layla Mansour',
  ],
  [
    'Kite Robotics',
    'kite',
    'Asia/Kolkata',
    1,
    0,
    ['projects', 'assets'],
    'Dev Malhotra',
  ],
];

const tenants = TENANTS.map(
  ([
    name,
    slug,
    timezone,
    days,
    members,
    modules,
    owner,
    suspended,
  ]): DummyTenant => ({
    name,
    slug,
    timezone,
    createdAt: ago(days),
    members,
    modules: [...modules],
    suspended: suspended ?? null,
    owners: [
      {
        name: owner,
        email: `${owner.split(' ')[0]!.toLowerCase()}@${slug}.example`,
        invitedAt: ago(days),
        joinedAt: members ? ago(days - 1, -3) : null,
      },
      ...(slug === 'northwind'
        ? [
            {
              name: 'Arjun Pillai',
              email: 'arjun@northwind.example',
              invitedAt: ago(300),
              joinedAt: ago(299),
            },
          ]
        : []),
    ],
  }),
);

const admins: Admin[] = [
  {
    name: ME,
    email: 'aarav@ops.example',
    status: 'active',
    twoFactor: true,
    lastLogin: ago(0, 1),
  },
  {
    name: 'Neha Kulkarni',
    email: 'neha@ops.example',
    status: 'active',
    twoFactor: true,
    lastLogin: ago(0, 5),
  },
  {
    name: 'Sam Oduya',
    email: 'sam@ops.example',
    status: 'active',
    twoFactor: true,
    lastLogin: ago(3),
  },
  {
    name: 'Ritika Bose',
    email: 'ritika@ops.example',
    status: 'invited',
    twoFactor: false,
    lastLogin: null,
  },
  {
    name: 'Tom Fischer',
    email: 'tom@ops.example',
    status: 'disabled',
    twoFactor: true,
    lastLogin: ago(96),
  },
];

const access = (
  id: number,
  slug: string,
  admin: string,
  reason: string,
  startedAt: number,
  minutes: number,
): SupportAccess => ({
  id: `s${id}`,
  slug,
  admin,
  reason,
  startedAt,
  endsAt: startedAt + minutes * MINUTE,
});
const support = [
  access(
    1,
    'quantum',
    'Neha Kulkarni',
    'Attendance import shows the wrong location',
    start - 18 * MINUTE,
    60,
  ),
  access(
    2,
    'northwind',
    ME,
    'Owner can’t find the leave policy for interns',
    ago(1, 4),
    35,
  ),
  access(
    3,
    'sunrise',
    'Sam Oduya',
    'Two employees share one email address',
    ago(3, 2),
    60,
  ),
  access(4, 'granite', ME, 'Checking why a project has no members', ago(6), 12),
  access(
    5,
    'harbor',
    'Neha Kulkarni',
    'Deal totals don’t match their report',
    ago(12, 7),
    48,
  ),
  access(
    6,
    'zenith',
    'Sam Oduya',
    'Laptop shown as assigned to two people',
    ago(19),
    60,
  ),
  access(7, 'atlas', ME, 'Confirming data before suspending', ago(27, 3), 22),
  access(
    8,
    'evergreen',
    'Tom Fischer',
    'Holiday list missing for one location',
    ago(98),
    30,
  ),
];

const event = (
  at: number,
  admin: string,
  type: EventType,
  text: string,
  slug?: string,
  change?: [string, string],
) => ({ at, admin, type, text, slug, change });

const nameOf = (slug: string) => tenants.find((c) => c.slug === slug)!.name;
const staff = [ME, 'Neha Kulkarni', 'Sam Oduya'];

const events: ActivityEvent[] = [
  ...tenants.flatMap((c, i) => [
    event(c.createdAt, staff[i % 3]!, 'tenant', `Created ${c.name}`, c.slug),
    event(
      c.createdAt + MINUTE,
      staff[i % 3]!,
      'tenant',
      `Invited ${c.owners[0]!.name} as Owner`,
      c.slug,
    ),
  ]),
  ...support.map((s) =>
    event(
      s.startedAt,
      s.admin,
      'support',
      `Opened support access: ${s.reason}`,
      s.slug,
    ),
  ),
  ...Array.from({ length: 14 }, (_, i) =>
    event(ago(i, 1 + (i % 5)), staff[i % 3]!, 'login', 'Logged in'),
  ),
  event(
    ago(26),
    ME,
    'tenant',
    `Suspended ${nameOf('atlas')}: invoices unpaid for 60 days`,
    'atlas',
    ['Active', 'Suspended'],
  ),
  event(
    ago(40),
    'Neha Kulkarni',
    'tenant',
    `Suspended ${nameOf('lotus')}: asked us to pause the account`,
    'lotus',
    ['Active', 'Suspended'],
  ),
  event(ago(8), 'Sam Oduya', 'module', 'Changed the Assets module', 'quantum', [
    'Off',
    'On',
  ]),
  event(ago(15), ME, 'module', 'Changed the CMS module', 'harbor', [
    'On',
    'Off',
  ]),
  event(
    ago(52),
    'Neha Kulkarni',
    'module',
    'Changed the CRM module',
    'sunrise',
    ['Off', 'On'],
  ),
  event(ago(2), ME, 'admin', 'Invited Ritika Bose as admin'),
  event(ago(95), ME, 'admin', 'Disabled Tom Fischer', undefined, [
    'Active',
    'Disabled',
  ]),
  event(ago(0, 2), 'Unknown', 'login', 'Wrong password for sam@ops.example'),
]
  .sort((a, b) => b.at - a.at)
  .map((e, i) => ({ ...e, id: `e${i}` }));

export const seed: Data = { tenants, admins, support, events };
