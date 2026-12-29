import type { OfferTier } from '../types';

export const formatINR = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number.isFinite(amount) ? amount : 0);
};

export const formatDate = (dateStr?: string): string => {
  if (!dateStr) return '—';
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export const todayISO = (): string => {
  return new Date().toISOString().split('T')[0];
};

export const PRICING_OFFERS: Array<{
  tier: OfferTier;
  price: string;
  numericValue: number;
  cadence: string;
  summary: string;
  features: string[];
  highlighted?: boolean;
}> = [
  {
    tier: 'Market Snapshot',
    price: '₹1,499',
    numericValue: 1499,
    cadence: 'one-time',
    summary: 'Short competitor and market overview with key dated observations.',
    features: [
      'Local competitor price comparison table',
      '3–5 public source observations logged',
      'Clear assumptions & limitations note',
      'Exportable PDF-ready snapshot',
    ],
  },
  {
    tier: 'Detailed Intelligence Report',
    price: '₹3,499',
    numericValue: 3499,
    cadence: 'one-time',
    summary: 'Broader competitor comparison, customer signals and prioritised actions.',
    features: [
      'Expanded category & channel benchmarking',
      'Theme summary from customer feedback',
      'Human-reviewed priority recommendations',
      'Source log + follow-up discussion brief',
    ],
  },
  {
    tier: 'Monthly Essentials',
    price: '₹3,999',
    numericValue: 3999,
    cadence: '/ month',
    summary: 'Recurring monthly intelligence brief and review call for growing owners.',
    features: [
      'Monthly competitor & market pulse update',
      'Sales & margin trend tracking workspace',
      'Evidence-backed action review session',
      'Secure Supabase workspace & exports',
    ],
    highlighted: true,
  },
  {
    tier: 'Monthly Growth',
    price: '₹7,999',
    numericValue: 7999,
    cadence: '/ month',
    summary: 'Expanded monitoring, action tracker and monthly executive review.',
    features: [
      'Continuous watchlist & pricing alerts',
      'CRM client pipeline & pilot tracking',
      'Experiment outcome measurement logs',
      'Custom analyst review & retention briefs',
    ],
  },
  {
    tier: 'Custom Project',
    price: 'Quoted',
    numericValue: 0,
    cadence: 'separately',
    summary: 'Research scope, timeline and deliverables agreed in writing.',
    features: [
      'Dedicated digital implementation setup',
      'Inventory & reporting templates',
      'Multi-location or bespoke sector studies',
      'Written scope, hours & milestone plan',
    ],
  },
];

export const SECTORS = [
  'Apparel & Textiles',
  'Restaurants & Cafés',
  'Independent Retail',
  'Growing SMEs',
] as const;

export const CRM_STAGES = [
  'Discover',
  'Demonstrate',
  'Pilot',
  'Deliver',
  'Retain',
] as const;

export function downloadCSV(filename: string, headers: string[], rows: Array<Array<string | number | boolean>>): void {
  const escapeCell = (value: string | number | boolean): string => {
    const str = String(value ?? '');
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(',')),
  ].join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadJSON(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
