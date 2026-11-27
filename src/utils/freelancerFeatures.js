// Ghana Freelancer Utilities: MoMo SMS parsing, Voice-to-Text parsing, and Offline LocalStorage persistence

export const STORAGE_KEY = 'lifeflex_gh_freelancer_v1';

export const MOMO_SAMPLE_ALERTS = [
  {
    network: 'MTN MoMo',
    sms: 'Payment received for GHS 1,500.00 from KOFI MENSAH. Current Balance: GHS 4,200.00. Reference: Website Design Milestone.',
  },
  {
    network: 'Telecel Cash',
    sms: 'You have received GHS 850.00 from ACCRA EATS LTD via Telecel Cash. Ref: Social Media Flyer Pack.',
  },
  {
    network: 'AT Money',
    sms: 'AT Money: Cash In of GHS 500.00 from AMA BOATENG. Reason: Logo & Brand Kit.',
  },
];

export const INITIAL_CLIENTS = [
  { id: 'c1', name: 'Kofi Mensah (TechHub)', totalPaid: 3000, paymentsCount: 2, lastPaid: 'This week' },
  { id: 'c2', name: 'Accra Eats Ltd', totalPaid: 1850, paymentsCount: 3, lastPaid: 'Last week' },
  { id: 'c3', name: 'Ama Boateng Studio', totalPaid: 1200, paymentsCount: 1, lastPaid: '2 weeks ago' },
];

export const INITIAL_GOALS = [
  { id: 'g1', name: 'New Laptop (M3 MacBook)', saved: 4200, target: 9500, category: 'Gear' },
  { id: 'g2', name: 'Shop / Studio Rent', saved: 1800, target: 2400, category: 'Workspace' },
  { id: 'g3', name: 'Detty December Fund', saved: 950, target: 3000, category: 'Lifestyle' },
];

export const INITIAL_TRANSACTIONS = [
  {
    id: 't1',
    type: 'income',
    amount: 1500,
    source: 'MTN MoMo',
    client: 'Kofi Mensah (TechHub)',
    note: 'Client A - Website Design Milestone',
    date: 'Today',
    isBusinessExpense: false,
  },
  {
    id: 't2',
    type: 'expense',
    amount: 120,
    source: 'Telecel Data Bundle',
    client: '',
    note: 'Bought data for client research & Figma upload',
    date: 'Yesterday',
    isBusinessExpense: true,
  },
  {
    id: 't3',
    type: 'income',
    amount: 850,
    source: 'Telecel Cash',
    client: 'Accra Eats Ltd',
    note: 'Menu & Instagram campaign flyers',
    date: '3 days ago',
    isBusinessExpense: false,
  },
];

/**
 * Parses MTN MoMo, Telecel Cash, and AT Money SMS alerts.
 * Extracts amount, sender/client name, network, and reference note.
 */
export function parseMoMoSms(smsText) {
  if (!smsText || !smsText.trim()) return null;
  const text = smsText.trim();

  // Match GHS 1,500.00 or GHS500 or GHc 450
  const amountMatch = text.match(/(?:GHS|GH₵|GHC)\s*([\d,]+(?:\.\d{1,2})?)/i);
  const amount = amountMatch ? parseFloat(amountMatch[1].replace(/,/g, '')) : null;

  // Detect network
  let network = 'MoMo';
  if (/telecel/i.test(text)) network = 'Telecel Cash';
  else if (/at\s*money|airteltigo/i.test(text)) network = 'AT Money';
  else if (/mtn/i.test(text)) network = 'MTN MoMo';

  // Extract sender ("from X." or "from X via")
  const fromMatch = text.match(/from\s+([A-Za-z0-9\s&.-]+?)(?:\s+via|\.|,|Current|Ref|Reason|$)/i);
  const sender = fromMatch ? fromMatch[1].trim() : 'MoMo Sender';

  // Extract reference/reason
  const refMatch = text.match(/(?:Reference|Ref|Reason)\s*:\s*([^.]+)/i);
  const note = refMatch ? refMatch[1].trim() : `${network} payment from ${sender}`;

  if (!amount) return null;

  return {
    amount,
    network,
    sender,
    note,
  };
}

/**
 * Parses natural voice-to-text transcripts like:
 * "Received 500 from John for the flyer" or "Spent 80 on fuel for client shoot"
 */
export function parseVoiceNote(transcript) {
  const clean = (transcript || '').trim();
  if (!clean) return { note: '' };

  const amountMatch = clean.match(/(\d+(?:[.,]\d{1,2})?)/);
  const amount = amountMatch ? parseFloat(amountMatch[1].replace(/,/g, '')) : null;
  const fromMatch = clean.match(/from\s+([A-Za-z\s]+?)(?:\s+for|\s+on|$)/i);
  const client = fromMatch ? fromMatch[1].trim() : null;
  const isExpense = /\b(spent|bought|paid|fuel|data|subscription|transport)\b/i.test(clean);

  return {
    amount,
    client,
    isExpense,
    note: clean,
  };
}

export function loadStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveStore(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore quota errors
  }
}
