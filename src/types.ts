export type ScreenName =
  | 'home'
  | 'scanner'
  | 'check_balance'
  | 'balance_loader'
  | 'balance_result'
  | 'amount_entry'
  | 'upi_pin'
  | 'paying_loader'
  | 'paid_success'
  | 'receipt'
  | 'tx_details'
  | 'transactions'
  | 'pay_anyone'
  | 'bank_transfer'
  | 'mobile_recharge'
  | 'google_sheets';

export type BottomTab = 'home' | 'money' | 'you';

export interface UserProfile {
  name: string;
  phone: string;
  upiId: string;
  photoDataUrl?: string;
}

export function formatIndianPhone(digits: string): string {
  const clean = digits.replace(/\D/g, '').slice(-10);
  if (clean.length === 10) {
    return `+91 ${clean.slice(0, 5)} ${clean.slice(5)}`;
  }
  return clean ? `+91 ${clean}` : '+91 90000 00000';
}

export function buildUserUpiSlug(name: string, phone: string): string {
  const cleanName = name.toLowerCase().replace(/[^a-z0-9]/g, '');
  const cleanDigits = phone.replace(/\D/g, '').slice(-10);
  const tail = cleanDigits.slice(-4) || '1001';
  if (cleanName.length >= 3) {
    return `${cleanName.slice(0, 14)}${tail}`;
  }
  if (cleanDigits.length >= 6) {
    return cleanDigits;
  }
  return `user${tail}`;
}

export function buildPrimaryUpiId(name: string, phone: string, suffix = 'okhdfcbank'): string {
  return `${buildUserUpiSlug(name, phone)}@${suffix}`;
}

export type BankBrand =
  | 'slice'
  | 'jio'
  | 'sbi'
  | 'hdfc'
  | 'icici'
  | 'axis'
  | 'pnb'
  | 'kotak'
  | 'custom';

export interface BankAccount {
  id: string;
  name: string;
  shortName: string;
  accountHolderName: string;
  last4: string;
  brand: BankBrand;
  customLogoDataUrl?: string;
  accountType: string;
  balance: number;
  upiHandle: string;
}

export interface Contact {
  id: string;
  name: string;
  bankingName: string;
  upiId: string;
  provider: string;
  phone?: string;
  avatarLetter: string;
  avatarBg: string;
  avatarText?: string;
  isSelf?: boolean;
}

export interface Transaction {
  id: string;
  recipientName: string;
  bankingName: string;
  upiId: string;
  provider: string;
  amount: number;
  type: 'sent' | 'received';
  status: 'Completed' | 'Failed';
  timestamp: string; // ISO string
  bankId: string;
  bankName: string;
  bankLast4: string;
  bankBrand?: BankBrand;
  bankCustomLogo?: string;
  senderName?: string;
  senderUpiHandle?: string;
  note?: string;
  upiTxnId: string;
  googleTxnId: string;
  avatarLetter: string;
  avatarBg: string;
}

export const UNLIMITED_BALANCE = 999999999;

export function buildBanksForUser(name: string, phone: string, customPrimaryUpi?: string): BankAccount[] {
  const holder = name.trim() || 'Account Holder';
  const slug = buildUserUpiSlug(holder, phone);
  const primaryUpi = customPrimaryUpi?.trim() || `${slug}@okhdfcbank`;

  return [
    {
      id: 'slice-3100',
      name: 'Slice Small Finance Bank',
      shortName: 'Slice Small Finance Bank',
      accountHolderName: holder,
      last4: '3100',
      brand: 'slice',
      accountType: 'Savings account',
      balance: UNLIMITED_BALANCE,
      upiHandle: primaryUpi,
    },
    {
      id: 'jio-7736',
      name: 'Jio Payments Bank',
      shortName: 'Jio Payments Bank',
      accountHolderName: holder,
      last4: '7736',
      brand: 'jio',
      accountType: 'Savings account',
      balance: UNLIMITED_BALANCE,
      upiHandle: `${slug}@okicici`,
    },
    {
      id: 'sbi-4521',
      name: 'State Bank of India',
      shortName: 'State Bank of India',
      accountHolderName: holder,
      last4: '4521',
      brand: 'sbi',
      accountType: 'Savings account',
      balance: UNLIMITED_BALANCE,
      upiHandle: `${slug}@oksbi`,
    },
    {
      id: 'hdfc-8892',
      name: 'HDFC Bank',
      shortName: 'HDFC Bank',
      accountHolderName: holder,
      last4: '8892',
      brand: 'hdfc',
      accountType: 'Savings account',
      balance: UNLIMITED_BALANCE,
      upiHandle: `${slug}@okaxis`,
    },
  ];
}

export const INITIAL_BANKS: BankAccount[] = buildBanksForUser('User', '9000000000');

export const DEFAULT_RECIPIENT: Contact = {
  id: 'priya-verma',
  name: 'Priya Verma',
  bankingName: 'Priya Verma',
  upiId: 'priyaverma@okaxis',
  provider: 'Google Pay',
  phone: '+91 98112 34098',
  avatarLetter: 'P',
  avatarBg: '#7a6c65',
};

export const QUICK_CONTACTS: Contact[] = [
  DEFAULT_RECIPIENT,
  {
    id: 'aarav-sharma',
    name: 'Aarav Sharma',
    bankingName: 'Aarav Sharma',
    upiId: 'aarav.sharma@okhdfcbank',
    provider: 'Google Pay',
    phone: '+91 99104 88211',
    avatarLetter: 'A',
    avatarBg: '#00897b',
  },
  {
    id: 'rohan-patel',
    name: 'Rohan Patel',
    bankingName: 'Rohan Kumar Patel',
    upiId: 'rohanpatel@ybl',
    provider: 'PhonePe',
    phone: '+91 97250 11904',
    avatarLetter: 'R',
    avatarBg: '#d81b60',
  },
  {
    id: 'neha-gupta',
    name: 'Neha Gupta',
    bankingName: 'Neha Gupta',
    upiId: 'nehagupta@okicici',
    provider: 'Google Pay',
    phone: '+91 98991 65432',
    avatarLetter: 'N',
    avatarBg: '#ef6c00',
  },
  {
    id: 'chai-point',
    name: 'Chai Point',
    bankingName: 'Chai Point Retail Pvt Ltd',
    upiId: 'chaipoint@paytm',
    provider: 'Paytm Merchant',
    avatarLetter: 'C',
    avatarBg: '#2e7d32',
  },
];

export function buildInitialTransactionsForUser(
  senderName: string,
  banks: BankAccount[]
): Transaction[] {
  const b0 = banks[0] || INITIAL_BANKS[0];
  const b1 = banks[1] || INITIAL_BANKS[1];
  const b2 = banks[2] || INITIAL_BANKS[2];
  const b3 = banks[3] || INITIAL_BANKS[3];

  return [
    {
      id: 'tx-init-1',
      recipientName: 'Priya Verma',
      bankingName: 'Priya Verma',
      upiId: 'priyaverma@okaxis',
      provider: 'Google Pay',
      amount: 250,
      type: 'sent',
      status: 'Completed',
      timestamp: '2026-12-08T18:24:00',
      bankId: b0.id,
      bankName: b0.name,
      bankLast4: b0.last4,
      bankBrand: b0.brand,
      senderName,
      senderUpiHandle: b0.upiHandle,
      note: 'Snacks & coffee',
      upiTxnId: '634218493021',
      googleTxnId: 'CICAgNDh7qG2LQ',
      avatarLetter: 'P',
      avatarBg: '#7a6c65',
    },
    {
      id: 'tx-init-2',
      recipientName: 'Jio Prepaid',
      bankingName: 'Reliance Jio Infocomm Ltd',
      upiId: 'jiorecharge@icici',
      provider: 'BBPS Bill Pay',
      amount: 299,
      type: 'sent',
      status: 'Completed',
      timestamp: '2026-12-06T11:15:00',
      bankId: b1.id,
      bankName: b1.name,
      bankLast4: b1.last4,
      bankBrand: b1.brand,
      senderName,
      senderUpiHandle: b1.upiHandle,
      note: '28 days 1.5GB/day pack',
      upiTxnId: '634092841105',
      googleTxnId: 'CICAgNCx2pL9MA',
      avatarLetter: 'J',
      avatarBg: '#0f4c81',
    },
    {
      id: 'tx-init-3',
      recipientName: 'Aarav Sharma',
      bankingName: 'Aarav Sharma',
      upiId: 'aarav.sharma@okhdfcbank',
      provider: 'Google Pay',
      amount: 850,
      type: 'received',
      status: 'Completed',
      timestamp: '2026-12-04T20:42:00',
      bankId: b2.id,
      bankName: b2.name,
      bankLast4: b2.last4,
      bankBrand: b2.brand,
      senderName,
      senderUpiHandle: b2.upiHandle,
      note: 'Dinner split',
      upiTxnId: '633849201442',
      googleTxnId: 'CICAgNBo9rK4XZ',
      avatarLetter: 'A',
      avatarBg: '#00897b',
    },
    {
      id: 'tx-init-4',
      recipientName: 'Chai Point',
      bankingName: 'Chai Point Retail Pvt Ltd',
      upiId: 'chaipoint@paytm',
      provider: 'Paytm Merchant',
      amount: 145,
      type: 'sent',
      status: 'Completed',
      timestamp: '2026-12-02T09:30:00',
      bankId: b3.id,
      bankName: b3.name,
      bankLast4: b3.last4,
      bankBrand: b3.brand,
      senderName,
      senderUpiHandle: b3.upiHandle,
      upiTxnId: '633611904823',
      googleTxnId: 'CICAgNAp4mW7TQ',
      avatarLetter: 'C',
      avatarBg: '#2e7d32',
    },
  ];
}

export const INITIAL_TRANSACTIONS: Transaction[] = buildInitialTransactionsForUser('User', INITIAL_BANKS);

export function formatINR(amount: number, showDecimals = false): string {
  return new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 2,
  }).format(amount);
}

export function formatReceiptDate(iso: string): string {
  const date = new Date(iso);
  const day = date.getDate();
  const month = date.toLocaleString('en-IN', { month: 'long' });
  const year = date.getFullYear();
  let hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'pm' : 'am';
  hours = hours % 12 || 12;
  return `${day} ${month} ${year}, ${hours}:${minutes} ${ampm}`;
}

export function formatShortTxDate(iso: string): string {
  const date = new Date(iso);
  const day = date.getDate();
  const month = date.toLocaleString('en-IN', { month: 'short' });
  let hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'pm' : 'am';
  hours = hours % 12 || 12;
  return `${day} ${month}, ${hours}:${minutes} ${ampm}`;
}

export function generateUpiTxnId(): string {
  let id = '6343';
  for (let i = 0; i < 8; i++) {
    id += Math.floor(Math.random() * 10).toString();
  }
  return id;
}

export function generateGoogleTxnId(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let suffix = '';
  for (let i = 0; i < 9; i++) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `CICAg${suffix}`;
}

/**
 * Parses a decoded UPI QR string (e.g. upi://pay?pa=name@bank&pn=Full+Name&am=50&tn=Tea)
 * into a Contact + optional preset amount and note.
 */
export function parseUpiQrPayload(raw: string): {
  contact: Contact;
  presetAmount?: string;
  presetNote?: string;
} | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const avatarPalette = ['#7a6c65', '#1a73e8', '#00897b', '#7e57c2', '#e65100', '#2e7d32'];

  const detectProvider = (upi: string): string => {
    const lower = upi.toLowerCase();
    if (lower.endsWith('@fam')) return 'FamApp by Trio';
    if (lower.endsWith('@ybl') || lower.endsWith('@ibl') || lower.endsWith('@axl')) return 'PhonePe UPI';
    if (lower.endsWith('@paytm') || lower.endsWith('@ptsbi') || lower.endsWith('@pthdfc')) return 'Paytm UPI';
    if (lower.endsWith('@oksbi')) return 'Google Pay • SBI';
    if (lower.endsWith('@okhdfcbank')) return 'Google Pay • HDFC';
    if (lower.endsWith('@okicici')) return 'Google Pay • ICICI';
    if (lower.endsWith('@okaxis')) return 'Google Pay • Axis';
    return 'Verified UPI';
  };

  try {
    if (trimmed.toLowerCase().startsWith('upi://')) {
      const normalized = trimmed.replace(/^upi:\/\//i, 'https://upi.local/');
      const url = new URL(normalized);
      const pa = (url.searchParams.get('pa') || '').trim();
      if (!pa) return null;
      const rawPn = (url.searchParams.get('pn') || '').trim();
      const pn = rawPn ? decodeURIComponent(rawPn.replace(/\+/g, ' ')) : pa.split('@')[0];
      const am = (url.searchParams.get('am') || '').trim();
      const tn = (url.searchParams.get('tn') || '').trim();
      const color = avatarPalette[pn.length % avatarPalette.length];

      return {
        contact: {
          id: `qr-${Date.now()}`,
          name: pn,
          bankingName: pn,
          upiId: pa,
          provider: detectProvider(pa),
          avatarLetter: pn.charAt(0).toUpperCase() || 'U',
          avatarBg: color,
        },
        presetAmount: am && parseFloat(am) > 0 ? am : '1',
        presetNote: tn || '',
      };
    }

    // Plain UPI ID text inside QR
    if (/^[a-zA-Z0-9._-]+@[a-zA-Z0-9]+$/.test(trimmed)) {
      const namePart = trimmed.split('@')[0].replace(/[._-]+/g, ' ');
      const displayName = namePart
        .split(' ')
        .filter(Boolean)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
      return {
        contact: {
          id: `qr-${Date.now()}`,
          name: displayName || trimmed,
          bankingName: displayName || trimmed,
          upiId: trimmed,
          provider: detectProvider(trimmed),
          avatarLetter: (displayName || trimmed).charAt(0).toUpperCase(),
          avatarBg: avatarPalette[trimmed.length % avatarPalette.length],
        },
        presetAmount: '1',
        presetNote: '',
      };
    }
  } catch {
    return null;
  }

  return null;
}
