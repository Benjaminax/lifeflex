import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  ArrowDown, ArrowDownLeft, ArrowRight, ArrowUp, Banknote, Bell, Bike,
  BriefcaseBusiness, Building2, Check, CheckCircle2, CircleHelp,
  CreditCard, Download, Eye, EyeOff, FileText, Flame, Heart, Home,
  Landmark, LockKeyhole, Plus, ReceiptText, ShieldCheck, Smartphone,
  Sparkles, Target, TrendingUp, Wallet, X,
} from 'lucide-react';
import './DashboardPage.css';

const STORAGE_KEY = 'lifeflex-budget-v1';
const PROFILES = [
  { id: 'driver', label: 'Driver', occupation: 'Ride-hailing driver', icon: Bike, tax: 5 },
  { id: 'freelancer', label: 'Freelancer', occupation: 'Independent freelancer', icon: BriefcaseBusiness, tax: 5 },
  { id: 'student', label: 'Student', occupation: 'Tertiary student', icon: Target, tax: 0 },
  { id: 'salaried', label: 'Salaried', occupation: 'Salaried worker', icon: Building2, tax: 5 },
  { id: 'trader', label: 'Trader', occupation: 'Market trader', icon: TrendingUp, tax: 5 },
  { id: 'family', label: 'Family', occupation: 'Family household', icon: Home, tax: 0 },
];

const daysAgo = (days) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString().slice(0, 10);
};

function getNextFriday() {
  const date = new Date();
  const daysUntilFriday = (5 - date.getDay() + 7) % 7 || 7;
  date.setDate(date.getDate() + daysUntilFriday);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function daysUntil(dateValue) {
  if (!dateValue) return 1;
  const [year, month, day] = dateValue.split('-').map(Number);
  const target = new Date(year, month - 1, day);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.max(0, Math.ceil((target - today) / 86400000));
}

function parseCsvRow(row) {
  const values = [];
  let value = '';
  let quoted = false;
  for (let index = 0; index < row.length; index += 1) {
    const character = row[index];
    if (character === '"' && row[index + 1] === '"' && quoted) {
      value += '"';
      index += 1;
    } else if (character === '"') {
      quoted = !quoted;
    } else if (character === ',' && !quoted) {
      values.push(value.trim());
      value = '';
    } else {
      value += character;
    }
  }
  values.push(value.trim());
  return values;
}

function parseStatementCsv(contents) {
  const rows = contents.replace(/^\uFEFF/, '').split(/\r?\n/).filter((row) => row.trim());
  if (rows.length < 2) throw new Error('The CSV needs a header row and at least one payment.');

  const headers = parseCsvRow(rows[0]).map((header) => header.toLocaleLowerCase().replace(/[^a-z]/g, ''));
  const payeeIndex = headers.findIndex((header) => ['payee', 'recipient', 'description', 'details', 'name'].includes(header));
  const amountIndex = headers.findIndex((header) => ['amount', 'value', 'transactionamount'].includes(header));
  const dateIndex = headers.findIndex((header) => ['date', 'transactiondate', 'paymentdate'].includes(header));
  const channelIndex = headers.findIndex((header) => ['channel', 'source', 'provider'].includes(header));
  if (payeeIndex < 0 || amountIndex < 0 || dateIndex < 0) {
    throw new Error('CSV headers must include Recipient (or Description), Amount, and Date.');
  }

  let skipped = 0;
  const payments = rows.slice(1).flatMap((row, index) => {
    const columns = parseCsvRow(row);
    const amount = Number(columns[amountIndex]?.replace(/[^\d.-]/g, ''));
    const rawDate = columns[dateIndex]?.trim();
    const isoDate = /^(\d{4})-(\d{2})-(\d{2})$/.exec(rawDate || '');
    const ghanaDate = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(rawDate || '');
    const expectedDateParts = isoDate
      ? [Number(isoDate[1]), Number(isoDate[2]) - 1, Number(isoDate[3])]
      : ghanaDate
        ? [Number(ghanaDate[3]), Number(ghanaDate[2]) - 1, Number(ghanaDate[1])]
        : null;
    const date = isoDate
      ? new Date(...expectedDateParts)
      : ghanaDate
        ? new Date(...expectedDateParts)
        : new Date(rawDate);
    const payee = columns[payeeIndex]?.trim();
    const dateIsValid = !Number.isNaN(date.getTime()) &&
      (!expectedDateParts || (
        date.getFullYear() === expectedDateParts[0] &&
        date.getMonth() === expectedDateParts[1] &&
        date.getDate() === expectedDateParts[2]
      ));
    if (!payee || !Number.isFinite(amount) || amount <= 0 || !dateIsValid) {
      skipped += 1;
      return [];
    }
    return [{
      id: `statement-${Date.now()}-${index}`,
      payee,
      amount,
      channel: columns[channelIndex]?.trim() || 'MoMo statement',
      date: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`,
    }];
  });
  if (!payments.length) throw new Error('No valid payment rows were found in this CSV.');
  return { payments, skipped };
}

function createDemoPaymentHistory() {
  return [
    { id: 'demo-week-1', payee: 'Kofi Mensah', amount: 40, channel: 'MTN MoMo', date: daysAgo(14) },
    { id: 'demo-week-2', payee: 'Kofi Mensah', amount: 40, channel: 'MTN MoMo', date: daysAgo(7) },
    { id: 'demo-week-3', payee: 'Kofi Mensah', amount: 40, channel: 'MTN MoMo', date: daysAgo(0) },
    { id: 'demo-month-1', payee: 'Ama Serwaa', amount: 100, channel: 'Bank transfer', date: daysAgo(60) },
    { id: 'demo-month-2', payee: 'Ama Serwaa', amount: 100, channel: 'Bank transfer', date: daysAgo(30) },
    { id: 'demo-month-3', payee: 'Ama Serwaa', amount: 100, channel: 'Bank transfer', date: daysAgo(0) },
    { id: 'demo-day-1', payee: 'Yaw Boateng', amount: 15, channel: 'Telecel Cash', date: daysAgo(2) },
    { id: 'demo-day-2', payee: 'Yaw Boateng', amount: 15, channel: 'Telecel Cash', date: daysAgo(1) },
    { id: 'demo-day-3', payee: 'Yaw Boateng', amount: 15, channel: 'Telecel Cash', date: daysAgo(0) },
  ];
}

function getCadenceFromIntervals(intervals) {
  const cadenceOptions = [
    { name: 'Daily', target: 1, tolerance: 0.6 },
    { name: 'Weekly', target: 7, tolerance: 1.5 },
    { name: 'Monthly', target: 30, tolerance: 3 },
  ];
  const average = intervals.reduce((sum, value) => sum + value, 0) / intervals.length;
  return cadenceOptions.find(({ target, tolerance }) =>
    Math.abs(average - target) <= tolerance &&
    intervals.every((value) => Math.abs(value - target) <= tolerance)
  )?.name || null;
}

function findRecurringPatterns(payments) {
  const groups = payments.reduce((result, payment) => {
    const key = payment.payee.trim().toLocaleLowerCase();
    if (!key) return result;
    result[key] = [...(result[key] || []), payment];
    return result;
  }, {});

  return Object.values(groups).flatMap((items) => {
    const ordered = [...items].sort((a, b) => new Date(a.date) - new Date(b.date));
    if (ordered.length < 3) return [];
    const intervals = ordered.slice(1).map((payment, index) =>
      Math.round((new Date(payment.date) - new Date(ordered[index].date)) / 86400000)
    );
    const cadence = getCadenceFromIntervals(intervals);
    if (!cadence) return [];
    const averageAmount = ordered.reduce((sum, payment) => sum + Number(payment.amount), 0) / ordered.length;
    const amountsAreSimilar = ordered.every((payment) =>
      Math.abs(Number(payment.amount) - averageAmount) <= Math.max(2, averageAmount * 0.2)
    );
    if (!amountsAreSimilar) return [];
    return [{
      id: `${ordered[0].payee}-${cadence}`.toLocaleLowerCase().replace(/[^a-z0-9]+/g, '-'),
      name: ordered[0].payee,
      amount: Math.round(averageAmount * 100) / 100,
      cadence,
      channel: ordered[ordered.length - 1].channel,
      occurrences: ordered.length,
      latestDate: ordered[ordered.length - 1].date,
    }];
  });
}

function CompanyLogo({ name, domain }) {
  const [unavailable, setUnavailable] = useState(false);
  const publishableKey = import.meta.env.VITE_LOGO_DEV_PUBLISHABLE_KEY;
  const initials = name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase();
  if ((!domain && !publishableKey) || unavailable) {
    return <span className="lf-company-logo-fallback" role="img" aria-label={`${name} logo`}>{initials}</span>;
  }
  const identifier = domain || `name/${encodeURIComponent(name)}`;
  const logoUrl = publishableKey
    ? `https://img.logo.dev/${identifier}?token=${encodeURIComponent(publishableKey)}&size=80&format=png`
    : `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`;
  return <img
    className="lf-company-logo"
    src={logoUrl}
    alt={`${name} logo`}
    loading="lazy"
    referrerPolicy="no-referrer"
    onError={() => setUnavailable(true)}
  />;
}

const STOCKS = [
  { name: 'MTN Ghana', ticker: 'MTNGH', domain: 'mtn.com' },
  { name: 'GCB Bank', ticker: 'GCB', domain: 'gcbbank.com' },
  { name: 'Ecobank Ghana', ticker: 'EGH', domain: 'ecobank.com' },
];

function getCompanyDomain(name) {
  const value = String(name || '').toLocaleLowerCase();
  if (value.includes('mtn')) return 'mtn.com';
  if (value.includes('telecel') || value.includes('vodafone')) return 'telecel.com.gh';
  if (value.includes('ecobank')) return 'ecobank.com';
  if (value.includes('gcb')) return 'gcbbank.com';
  if (value.includes('youtube')) return 'youtube.com';
  return '';
}

const PROFILE_ESSENTIALS = {
  driver: [
    { id: 'food', name: 'Food', type: 'Essential', target: 400, priority: 1, due: 'Today' },
    { id: 'transport', name: 'Transport', type: 'Essential', target: 200, priority: 2, due: 'Today' },
    { id: 'rent', name: 'Rent', type: 'Essential', target: 800, priority: 3, due: 'Nov 30' },
  ],
  freelancer: [
    { id: 'rent', name: 'Rent', type: 'Essential', target: 800, priority: 1, due: 'Nov 30' },
    { id: 'internet', name: 'Internet & data', type: 'Essential', target: 150, priority: 2, due: 'Nov 28' },
    { id: 'food', name: 'Food', type: 'Essential', target: 400, priority: 3, due: 'Today' },
  ],
  student: [
    { id: 'school', name: 'School fees', type: 'Essential', target: 900, priority: 1, due: 'Semester' },
    { id: 'transport', name: 'Transport', type: 'Essential', target: 200, priority: 2, due: 'Today' },
    { id: 'food', name: 'Food', type: 'Essential', target: 300, priority: 3, due: 'Today' },
  ],
  salaried: [
    { id: 'rent', name: 'Rent', type: 'Essential', target: 1200, priority: 1, due: 'Nov 30' },
    { id: 'utilities', name: 'Utilities', type: 'Essential', target: 250, priority: 2, due: 'Nov 28' },
    { id: 'food', name: 'Food', type: 'Essential', target: 500, priority: 3, due: 'Today' },
  ],
  trader: [
    { id: 'stock', name: 'Business stock', type: 'Essential', target: 500, priority: 1, due: 'Today' },
    { id: 'stall', name: 'Stall & transport', type: 'Essential', target: 250, priority: 2, due: 'Nov 30' },
    { id: 'food', name: 'Food', type: 'Essential', target: 400, priority: 3, due: 'Today' },
  ],
  family: [
    { id: 'food', name: 'Household food', type: 'Essential', target: 800, priority: 1, due: 'Today' },
    { id: 'rent', name: 'Rent', type: 'Essential', target: 1000, priority: 2, due: 'Nov 30' },
    { id: 'utilities', name: 'Utilities', type: 'Essential', target: 250, priority: 3, due: 'Nov 28' },
  ],
};

function getJobCostSuggestions(jobTitle) {
  const job = jobTitle.toLocaleLowerCase();
  let profileId = 'freelancer';
  let costs = [
    { id: 'data-tools', name: 'Internet and data', amount: 120 },
    { id: 'software-tools', name: 'Tools or software', amount: 100 },
    { id: 'transport-tools', name: 'Transport to work', amount: 80 },
  ];

  if (/driver|taxi|uber|bolt|delivery|courier|rider/.test(job)) {
    profileId = 'driver';
    costs = [
      { id: 'fuel', name: 'Fuel', amount: 600 },
      { id: 'data', name: 'Data', amount: 100 },
      { id: 'installment', name: 'Vehicle installment', amount: 200 },
      { id: 'upkeep', name: 'Vehicle upkeep reserve', amount: 100 },
    ];
  } else if (/student|university|college|tertiary/.test(job)) {
    profileId = 'student';
    costs = [
      { id: 'school', name: 'School fees', amount: 300 },
      { id: 'student-transport', name: 'Transport', amount: 100 },
      { id: 'student-data', name: 'Phone and data', amount: 60 },
    ];
  } else if (/trader|market|shop|vendor/.test(job)) {
    profileId = 'trader';
    costs = [
      { id: 'stock', name: 'Business stock', amount: 300 },
      { id: 'stall', name: 'Stall and transport', amount: 100 },
      { id: 'packaging', name: 'Packaging', amount: 50 },
    ];
  } else if (/salary|salaried|office|employee/.test(job)) {
    profileId = 'salaried';
    costs = [
      { id: 'commute', name: 'Commute', amount: 120 },
      { id: 'work-meals', name: 'Work meals', amount: 80 },
      { id: 'work-data', name: 'Work phone and data', amount: 50 },
    ];
  } else if (/family|household|caregiver/.test(job)) {
    profileId = 'family';
    costs = [
      { id: 'household-food', name: 'Household food', amount: 500 },
      { id: 'household-transport', name: 'Household transport', amount: 100 },
      { id: 'household-utilities', name: 'Work-related utilities', amount: 80 },
    ];
  }

  return { profileId, costs: costs.map((cost) => ({ ...cost, selected: true })) };
}

const INITIAL = {
  profile: 'driver',
  jobTitle: 'Ride-hailing driver',
  month: 'November',
  paydayAmount: 1500,
  workCosts: 1000,
  workCostItems: [
    { id: 'fuel', name: 'Fuel', amount: 600 },
    { id: 'data', name: 'Data', amount: 100 },
    { id: 'installment', name: 'Vehicle installment', amount: 200 },
    { id: 'upkeep', name: 'Vehicle upkeep reserve', amount: 100 },
  ],
  categories: [
    { id: 'food', name: 'Food', type: 'Essential', target: 400, allocated: 400, priority: 1, due: 'Today' },
    { id: 'transport', name: 'Transport', type: 'Essential', target: 200, allocated: 100, priority: 2, due: 'Today' },
    { id: 'rent', name: 'Rent', type: 'Essential', target: 800, allocated: 0, priority: 3, due: 'Nov 30' },
  ],
  carryForward: 900,
  allocationMode: 'essentials-first',
  taxRate: 5,
  savingsRate: 10,
  investingRate: 5,
  savingsPaused: true,
  goals: [
    { id: 'buffer', name: 'Rainy day fund', target: 3000, balance: 680, kind: 'Savings', locked: true },
    { id: 'license', name: 'Vehicle licence', target: 1200, balance: 360, kind: 'Savings', locked: false },
  ],
  subscriptions: [
    { id: 'sub-1', name: 'YouTube Premium', amount: 41.99, cadence: 'Monthly', nextDate: 'Dec 4', status: 'Active', reminder: true, domain: 'youtube.com' },
    { id: 'sub-2', name: 'MTN Data bundle', amount: 50, cadence: 'Monthly', nextDate: 'Dec 8', status: 'Active', reminder: true, domain: 'mtn.com' },
  ],
  transactions: [],
  paymentHistory: createDemoPaymentHistory(),
  incomingAlerts: [
    { id: 'income-demo-1', source: 'MTN MoMo', amount: 1500, date: 'Today', status: 'New' },
  ],
  lastSplit: { tax: 0, savings: 0, investing: 0, safeToSpend: 0 },
  nextPaydayDate: getNextFriday(),
  allowance: { amount: 0, date: '' },
  roundUpSavings: 0,
  joinedChallenges: [],
  streak: 2,
  lastCheckin: '',
  consent: false,
  consentLog: [],
  supportTickets: [],
};

function readSaved() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    return saved ? { ...INITIAL, ...saved } : INITIAL;
  } catch {
    return INITIAL;
  }
}

const money = (value) => `GH₵ ${Number(value || 0).toLocaleString('en-GH', { maximumFractionDigits: 2 })}`;
const todayLabel = () => new Date().toLocaleDateString('en-GH', { day: 'numeric', month: 'short', year: 'numeric' });
const getCoverageStatus = (item) => item.allocated >= item.target
  ? 'Covered'
  : item.allocated > 0
    ? 'Partly covered'
    : 'Still needed';

function IconButton({ label, onClick, children, className = '' }) {
  return <button aria-label={label} title={label} className={`lf-icon-button ${className}`} onClick={onClick}>{children}</button>;
}

function Meter({ value, max, tone = 'blue' }) {
  return <div className={`lf-meter lf-meter-${tone}`} role="progressbar" aria-valuenow={value} aria-valuemin="0" aria-valuemax={max}>
    <span style={{ width: `${Math.min(100, max ? (value / max) * 100 : 0)}%` }} />
  </div>;
}

export default function DashboardPage() {
  const location = useLocation();
  const [data, setData] = useState(readSaved);
  const [tab, setTab] = useState('Home');
  const [online, setOnline] = useState(navigator.onLine);
  const [paydayOpen, setPaydayOpen] = useState(false);
  const [paydayAmount, setPaydayAmount] = useState(String(data.paydayAmount));
  const [workCosts, setWorkCosts] = useState(String(data.workCosts));
  const [driverCosts, setDriverCosts] = useState(data.workCostItems || INITIAL.workCostItems);
  const [jobSetupOpen, setJobSetupOpen] = useState(false);
  const [jobInput, setJobInput] = useState(data.jobTitle || '');
  const [suggestedCosts, setSuggestedCosts] = useState([]);
  const [detectedProfile, setDetectedProfile] = useState(data.profile);
  const [manualCostName, setManualCostName] = useState('');
  const [manualCostAmount, setManualCostAmount] = useState('');
  const [showBalances, setShowBalances] = useState(true);
  const [goalLocked, setGoalLocked] = useState(false);
  const [spendOpen, setSpendOpen] = useState(false);
  const [spendAmount, setSpendAmount] = useState('');
  const [roundUpPurchase, setRoundUpPurchase] = useState('');
  const [statementBusy, setStatementBusy] = useState(false);
  const [payment, setPayment] = useState(null);
  const [notice, setNotice] = useState('');
  const [newGoal, setNewGoal] = useState(false);
  const [goalName, setGoalName] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalAmount, setGoalAmount] = useState({});
  const [investProduct, setInvestProduct] = useState('Treasury bills');
  const [selectedStock, setSelectedStock] = useState(STOCKS[0]);
  const [investmentAmount, setInvestmentAmount] = useState('10');
  const [addPlanItem, setAddPlanItem] = useState(false);
  const [planName, setPlanName] = useState('');
  const [planAmount, setPlanAmount] = useState('');
  const [planType, setPlanType] = useState('Essential');
  const [planDueDate, setPlanDueDate] = useState('');
  const [planInterestRate, setPlanInterestRate] = useState('');
  const [newSubscription, setNewSubscription] = useState(false);
  const [subscriptionName, setSubscriptionName] = useState('');
  const [subscriptionAmount, setSubscriptionAmount] = useState('');
  const [subscriptionDate, setSubscriptionDate] = useState('');
  const [subscriptionCadence, setSubscriptionCadence] = useState('Monthly');
  const [paymentRecordOpen, setPaymentRecordOpen] = useState(false);
  const [paymentPayee, setPaymentPayee] = useState('');
  const [paymentRecordAmount, setPaymentRecordAmount] = useState('');
  const [paymentRecordChannel, setPaymentRecordChannel] = useState('MTN MoMo');
  const [paymentRecordDate, setPaymentRecordDate] = useState(daysAgo(0));
  const [connectionOpen, setConnectionOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [supportMessage, setSupportMessage] = useState('');
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [showConsentLog, setShowConsentLog] = useState(false);
  const [checkedPayment, setCheckedPayment] = useState(false);

  const profile = PROFILES.find((item) => item.id === data.profile) || PROFILES[0];
  const Icon = profile.icon;
  const supportPhoneNumber = String(import.meta.env.VITE_SUPPORT_WHATSAPP_NUMBER || '').replace(/\D/g, '');
  const supportWhatsAppLink = supportPhoneNumber
    ? `https://wa.me/${supportPhoneNumber}?text=${encodeURIComponent(data.supportTickets[0] ? `LifeFlex ticket ${data.supportTickets[0].id}` : 'LifeFlex support request')}`
    : '';
  const appliedWorkCosts = Number(workCosts) || 0;
  const netProfit = Math.max(0, (Number(paydayAmount) || 0) - appliedWorkCosts);
  const essentialGap = Math.max(0, Number(data.carryForward) || 0);
  const investingPaused = essentialGap > 0;
  const availableToday = Math.max(0, Number(data.lastSplit?.safeToSpend) || 0);
  const daysToPayday = daysUntil(data.nextPaydayDate);
  const safePerDay = Math.floor(availableToday / Math.max(1, daysToPayday));
  const startingSafeToSpend = Number(data.lastSplit?.startingSafeToSpend) || 0;
  const safeIsLow = startingSafeToSpend > 0 && availableToday <= startingSafeToSpend * 0.25;
  const investmentRoom = Math.max(0, Number(data.lastSplit?.investing) || 0) + availableToday;
  const currentTransactions = data.transactions.slice(0, 4);
  const recurringPatterns = useMemo(() => findRecurringPatterns(data.paymentHistory || []), [data.paymentHistory]);
  const totalSubscriptions = data.subscriptions
    .filter((item) => item.status !== 'Cancelled')
    .reduce((sum, item) => {
      const monthlyFactor = item.cadence === 'Daily' ? 30 : item.cadence === 'Weekly' ? 52 / 12 : 1;
      return sum + Number(item.amount) * monthlyFactor;
    }, 0);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch { setNotice('Storage is unavailable. Changes may not persist.'); }
  }, [data]);

  useEffect(() => {
    const setStatus = () => setOnline(navigator.onLine);
    window.addEventListener('online', setStatus);
    window.addEventListener('offline', setStatus);
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        setNotice('Offline support could not start. You can keep using the app while online.');
      });
    }
    return () => {
      window.removeEventListener('online', setStatus);
      window.removeEventListener('offline', setStatus);
    };
  }, []);

  useEffect(() => {
    if (location.state?.demoProfile) {
      const demo = location.state.demoProfile;
      const jobTitle = String(demo.occupation || '').trim();
      if (jobTitle) {
        const suggestions = getJobCostSuggestions(jobTitle);
        const nextProfile = PROFILES.find((item) => item.id === suggestions.profileId) || PROFILES[1];
        const suggestedTotal = suggestions.costs.reduce((sum, item) => sum + item.amount, 0);
        const signupBills = (demo.bills || [])
          .filter((bill) => bill.name && Number(bill.amount) > 0)
          .map((bill, index) => ({
            id: `signup-bill-${index}`,
            name: bill.name,
            type: 'Essential',
            target: Number(bill.amount),
            allocated: 0,
            priority: index + 1,
            due: bill.dueDay ? `Day ${bill.dueDay}` : 'Set a date',
          }));
        setDriverCosts(suggestions.costs);
        setWorkCosts(String(suggestedTotal));
        setData((current) => ({
          ...current,
          profile: nextProfile.id,
          jobTitle,
          taxRate: nextProfile.id === 'student' ? 0 : Number(demo.taxReserveRate ?? nextProfile.tax),
          workCostItems: suggestions.costs,
          workCosts: suggestedTotal,
          categories: signupBills.length ? signupBills : PROFILE_ESSENTIALS[nextProfile.id].map((item) => ({ ...item, allocated: 0 })),
          carryForward: 0,
          savingsPaused: false,
          lastSplit: { tax: 0, savings: 0, investing: 0, safeToSpend: 0, startingSafeToSpend: 0 },
        }));
      }
    }
  }, [location.state]);

  const updateData = (changes) => setData((current) => ({ ...current, ...changes }));
  const updateCategory = (id, changes) => updateData({
    categories: data.categories.map((item) => item.id === id ? { ...item, ...changes } : item),
  });
  const pushTransaction = (entry) => updateData({ transactions: [{ id: `${Date.now()}`, date: todayLabel(), ...entry }, ...data.transactions] });

  const loadLeanMonth = () => {
    setPaydayAmount('500');
    setWorkCosts('0');
    setDriverCosts(INITIAL.workCostItems);
    setData((current) => ({
      ...current,
      profile: 'driver',
      jobTitle: 'Ride-hailing driver',
      month: 'Lean month',
      paydayAmount: 500,
      workCosts: 0,
      workCostItems: INITIAL.workCostItems,
      categories: PROFILE_ESSENTIALS.driver.map((item) => ({
        ...item,
        allocated: item.id === 'food' ? 400 : item.id === 'transport' ? 100 : 0,
      })),
      carryForward: 900,
      taxRate: 5,
      savingsPaused: true,
      lastSplit: { tax: 0, savings: 0, investing: 0, safeToSpend: 0 },
    }));
    setNotice('Lean-month plan loaded. GH₵ 900 in essential costs carries forward.');
  };

  const runPayday = (event) => {
    event.preventDefault();
    const wasLeanMonth = data.month === 'Lean month';
    const profit = netProfit;
    const saveFirst = data.allocationMode === 'save-first';
    let remaining = profit;
    let savings = saveFirst ? Math.min(remaining, Math.round(profit * (data.savingsRate / 100))) : 0;
    remaining -= savings;
    const priorities = [...data.categories].sort((a, b) => a.priority - b.priority);
    const allocatedById = {};
    let gaps = 0;
    priorities.forEach((item) => {
      const alreadyCovered = data.month === 'Lean month' ? 0 : Number(item.allocated) || 0;
      const amount = Math.min(Math.max(0, item.target - alreadyCovered), remaining);
      allocatedById[item.id] = alreadyCovered + amount;
      remaining -= amount;
      gaps += Math.max(0, item.target - allocatedById[item.id]);
    });
    const tax = gaps > 0 || profile.id === 'student' ? 0 : Math.min(remaining, Math.round(profit * (data.taxRate / 100)));
    remaining -= tax;
    if (!saveFirst) {
      savings = gaps ? 0 : Math.min(remaining, Math.round(profit * (data.savingsRate / 100)));
      remaining -= savings;
    }
    const investing = gaps ? 0 : Math.min(remaining, Math.round(profit * (data.investingRate / 100)));
    remaining -= investing;
    const split = {
      tax,
      savings,
      investing,
      safeToSpend: gaps ? 0 : Math.max(0, remaining),
      startingSafeToSpend: gaps ? 0 : Math.max(0, remaining),
      allocationMode: saveFirst ? 'save-first' : 'essentials-first',
    };
    setData((current) => ({
      ...current,
      month: 'November',
      paydayAmount: Number(paydayAmount) || 0,
      workCosts: appliedWorkCosts,
      workCostItems: driverCosts,
      categories: current.categories.map((item) => ({ ...item, allocated: allocatedById[item.id] ?? item.allocated ?? 0 })),
      carryForward: gaps,
      savingsPaused: gaps > 0 && !saveFirst,
      lastSplit: split,
    }));
    if (wasLeanMonth) {
      const savedWorkCosts = (data.workCostItems || INITIAL.workCostItems).reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
      setPaydayAmount(String(INITIAL.paydayAmount));
      setWorkCosts(String(savedWorkCosts));
    }
    pushTransaction({ label: `${profile.label} payout`, amount: Number(paydayAmount) || 0, detail: `${money(Number(paydayAmount) || 0)} payout · ${money(appliedWorkCosts)} work costs · ${money(profit)} profit`, status: 'Recorded' });
    setPaydayOpen(false);
    const approvalAmount = savings + investing;
    if (approvalAmount >= 5 && (!gaps || saveFirst)) {
      openPayment({
        id: `split-${Date.now()}`,
        name: 'Savings and investment allocation · simulated',
        amount: approvalAmount,
        kind: 'Savings and investment allocation',
      });
    }
    setNotice(gaps
      ? saveFirst
        ? `Save-first planned ${money(savings)} for savings before essentials. ${money(gaps)} in essentials carries forward; investing is paused.`
        : `Plan updated. ${money(gaps)} in essentials carries forward; saving and investing are paused.`
      : approvalAmount >= 5
        ? 'Split calculated. Review the simulated savings and investment approval.'
        : `Payday planned: ${money(profit)} allocated by priority.`);
  };

  const moveCategory = (id, direction) => {
    const items = [...data.categories].sort((a, b) => a.priority - b.priority);
    const index = items.findIndex((item) => item.id === id);
    const next = index + direction;
    if (next < 0 || next >= items.length) return;
    [items[index], items[next]] = [items[next], items[index]];
    updateData({ categories: items.map((item, order) => ({ ...item, priority: order + 1 })) });
  };

  const addCategory = (event) => {
    event.preventDefault();
    if (!planName.trim() || !Number(planAmount)) return;
    updateData({ categories: [...data.categories, {
      id: `plan-${Date.now()}`,
      name: planName.trim(),
      type: planType,
      target: Number(planAmount),
      allocated: 0,
      priority: data.categories.length + 1,
      due: planDueDate || 'Set a date',
      dueDate: planDueDate,
      ...(planType === 'High-interest debt' ? { interestRate: Number(planInterestRate) || 0 } : {}),
    }] });
    setPlanName('');
    setPlanAmount('');
    setPlanType('Essential');
    setPlanDueDate('');
    setPlanInterestRate('');
    setAddPlanItem(false);
    setNotice('Priority added to your plan.');
  };

  const createGoal = (event) => {
    event.preventDefault();
    if (!goalName.trim() || !Number(goalTarget)) return;
    updateData({ goals: [...data.goals, { id: `goal-${Date.now()}`, name: goalName.trim(), target: Number(goalTarget), balance: 0, kind: 'Savings', locked: goalLocked }] });
    setGoalName('');
    setGoalTarget('');
    setGoalLocked(false);
    setNewGoal(false);
  };

  const addRoundUp = () => {
    const purchase = Number(roundUpPurchase);
    if (!Number.isFinite(purchase) || purchase <= 0) {
      setNotice('Enter a purchase amount greater than zero.');
      return;
    }
    const amount = Math.round((Math.ceil(purchase) - purchase) * 100) / 100;
    if (!amount) {
      setNotice('This purchase is already a whole cedi, so there is nothing to round up.');
      return;
    }
    const goal = data.goals.find((item) => item.kind === 'Savings');
    if (!goal) {
      setNotice('Create a savings goal before adding round-up savings.');
      return;
    }
    updateData({
      goals: data.goals.map((item) => item.id === goal.id ? { ...item, balance: item.balance + amount } : item),
      roundUpSavings: Number(data.roundUpSavings || 0) + amount,
    });
    setRoundUpPurchase('');
    setNotice(`${money(amount)} round-up added to ${goal.name}. No purchase was recorded.`);
  };

  const importStatement = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setNotice('This demo accepts statement CSV files up to 2 MB.');
      return;
    }
    setStatementBusy(true);
    try {
      const result = parseStatementCsv(await file.text());
      updateData({ paymentHistory: [...(data.paymentHistory || []), ...result.payments] });
      const paymentLabel = result.payments.length === 1 ? 'statement payment' : 'statement payments';
      setNotice(`${result.payments.length} ${paymentLabel} added on this device.${result.skipped ? ` ${result.skipped} invalid rows skipped.` : ''}`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'The statement could not be read.');
    } finally {
      setStatementBusy(false);
    }
  };

  const updateAllowance = (field, value) => updateData({
    allowance: { ...data.allowance, [field]: field === 'amount' ? Number(value) || 0 : value },
  });

  const joinChallenge = (challenge) => {
    if ((data.joinedChallenges || []).includes(challenge)) return;
    updateData({ joinedChallenges: [...(data.joinedChallenges || []), challenge] });
    setNotice(`${challenge} challenge added to your student plan on this device.`);
  };

  const fundGoal = (goal) => {
    const amount = Number(goalAmount[goal.id]) || 0;
    if (!amount || amount < 1) return;
    updateData({ goals: data.goals.map((item) => item.id === goal.id ? { ...item, balance: item.balance + amount } : item) });
    pushTransaction({ label: `Goal contribution · ${goal.name}`, amount, detail: 'Manual contribution recorded', status: 'Recorded' });
    setGoalAmount((current) => ({ ...current, [goal.id]: '' }));
    setNotice(`${money(amount)} added to ${goal.name}.`);
  };

  const addSubscription = (event) => {
    event.preventDefault();
    if (!subscriptionName.trim() || !Number(subscriptionAmount)) return;
    updateData({ subscriptions: [...data.subscriptions, { id: `sub-${Date.now()}`, name: subscriptionName.trim(), amount: Number(subscriptionAmount), cadence: subscriptionCadence, nextDate: subscriptionDate || 'Set a date', status: 'Active', reminder: true, domain: getCompanyDomain(subscriptionName) }] });
    setSubscriptionName('');
    setSubscriptionAmount('');
    setSubscriptionDate('');
    setSubscriptionCadence('Monthly');
    setNewSubscription(false);
  };

  const addPaymentRecord = (event) => {
    event.preventDefault();
    if (!paymentPayee.trim() || !Number(paymentRecordAmount) || !paymentRecordDate) return;
    const record = {
      id: `manual-${Date.now()}`,
      payee: paymentPayee.trim(),
      amount: Number(paymentRecordAmount),
      channel: paymentRecordChannel,
      date: paymentRecordDate,
    };
    updateData({ paymentHistory: [...(data.paymentHistory || []), record] });
    setPaymentPayee('');
    setPaymentRecordAmount('');
    setPaymentRecordOpen(false);
    setNotice('Payment record saved on this device. We’ll check for a repeat pattern.');
  };

  const addPatternToSubscriptions = (pattern) => {
    const alreadyAdded = data.subscriptions.some((item) =>
      item.name.toLocaleLowerCase() === pattern.name.toLocaleLowerCase() &&
      item.cadence === pattern.cadence
    );
    if (alreadyAdded) {
      setNotice('This payment pattern is already in your review list.');
      return;
    }
    updateData({
      subscriptions: [
        ...data.subscriptions,
        {
          id: `pattern-${Date.now()}`,
          name: pattern.name,
          amount: pattern.amount,
          cadence: pattern.cadence,
          nextDate: 'Check with recipient',
          status: 'Needs action',
          reminder: false,
          source: pattern.channel,
          domain: getCompanyDomain(pattern.channel),
        },
      ],
    });
    setNotice(`${pattern.name} added to review and cancel. Please confirm it’s a subscription.`);
  };

  const openIncomeAlert = (alert) => {
    setPaydayAmount(String(alert.amount));
    const suggestedTotal = driverCosts.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    setWorkCosts(String(suggestedTotal));
    updateData({
      incomingAlerts: data.incomingAlerts.map((item) =>
        item.id === alert.id ? { ...item, status: 'Opened' } : item
      ),
    });
    setPaydayOpen(true);
  };

  const updateDriverCost = (name, value) => {
    const updated = driverCosts.map((item) => item.id === name ? { ...item, amount: Number(value) || 0 } : item);
    setDriverCosts(updated);
    setWorkCosts(String(updated.reduce((sum, item) => sum + (Number(item.amount) || 0), 0)));
  };

  const analyzeJob = () => {
    if (!jobInput.trim()) {
      setNotice('Enter the work you do to get cost suggestions.');
      return;
    }
    const result = getJobCostSuggestions(jobInput);
    setDetectedProfile(result.profileId);
    setSuggestedCosts(result.costs);
  };

  const updateSuggestedCost = (id, changes) => {
    setSuggestedCosts((current) => current.map((item) => item.id === id ? { ...item, ...changes } : item));
  };

  const addManualJobCost = (event) => {
    event.preventDefault();
    if (!manualCostName.trim() || !Number(manualCostAmount)) return;
    setSuggestedCosts((current) => [
      ...current,
      { id: `manual-${Date.now()}`, name: manualCostName.trim(), amount: Number(manualCostAmount), selected: true },
    ]);
    setManualCostName('');
    setManualCostAmount('');
  };

  const openJobSetup = () => {
    setJobInput(data.jobTitle || profile.occupation);
    setDetectedProfile(data.profile);
    setSuggestedCosts((data.workCostItems || []).map((item) => ({ ...item, selected: true })));
    setJobSetupOpen(true);
  };

  const acceptJobSetup = (event) => {
    event.preventDefault();
    if (!jobInput.trim()) {
      setNotice('Add your job or work type before saving.');
      return;
    }
    const acceptedCosts = suggestedCosts
      .filter((item) => item.selected && item.name.trim() && Number(item.amount) >= 0)
      .map((item) => ({ id: item.id, name: item.name.trim(), amount: Number(item.amount) || 0 }));
    const total = acceptedCosts.reduce((sum, item) => sum + item.amount, 0);
    const nextProfile = PROFILES.find((item) => item.id === detectedProfile) || PROFILES[1];
    const profileChanged = data.profile !== nextProfile.id;

    setDriverCosts(acceptedCosts);
    setWorkCosts(String(total));
    updateData({
      profile: nextProfile.id,
      jobTitle: jobInput.trim(),
      taxRate: nextProfile.tax,
      workCostItems: acceptedCosts,
      workCosts: total,
      ...(profileChanged ? {
        categories: PROFILE_ESSENTIALS[nextProfile.id].map((item) => ({ ...item, allocated: 0 })),
        carryForward: 0,
        savingsPaused: false,
        lastSplit: { tax: 0, savings: 0, investing: 0, safeToSpend: 0 },
      } : {}),
    });
    setJobSetupOpen(false);
    setNotice(`${jobInput.trim()} saved. Review these cost estimates before your next payday.`);
  };

  const openPaydayForm = () => {
    setPaydayOpen(true);
  };

  const recordSpending = (event) => {
    event.preventDefault();
    const amount = Number(spendAmount);
    if (!Number.isFinite(amount) || amount <= 0) return;
    if (amount > availableToday) {
      setNotice('That amount is more than the remaining safe-to-spend balance.');
      return;
    }
    updateData({ lastSplit: { ...data.lastSplit, safeToSpend: availableToday - amount } });
    setSpendAmount('');
    setSpendOpen(false);
    setNotice(`${money(amount)} counted against safe-to-spend. No transaction was made.`);
  };

  const startInvestmentApproval = () => {
    const amount = Number(investmentAmount);
    if (investingPaused) {
      setNotice('Investing is paused while essential costs remain uncovered.');
      return;
    }
    if (!Number.isFinite(amount) || amount < 5) {
      setNotice('Enter at least GH₵ 5 to continue.');
      return;
    }
    if (amount > investmentRoom) {
      setNotice(`Only ${money(investmentRoom)} is available in this demo allocation.`);
      return;
    }
    const product = investProduct === 'Ghana stocks' ? selectedStock.name : 'Ghana Treasury Bills';
    openPayment({
      id: `investment-${Date.now()}`,
      name: `${product} via Black Star (simulated)`,
      amount,
      fee: 0,
      kind: 'Investment allocation',
    });
  };

  const openPayment = (item) => {
    setCheckedPayment(false);
    setPayment({ id: item.id, name: item.name, amount: item.amount, fee: 0, kind: item.kind || 'Planned payment' });
  };

  const confirmPayment = () => {
    if (!payment || !checkedPayment) return;
    const reference = `LF-${Date.now().toString().slice(-8)}`;
    pushTransaction({ label: payment.name, amount: payment.amount, fee: payment.fee, reference, detail: `${payment.kind} · Simulated payment`, status: 'Processing' });
    setTimeout(() => {
      setData((current) => ({ ...current, transactions: current.transactions.map((item) => item.reference === reference ? { ...item, status: 'Successful' } : item) }));
      setNotice('Simulated payment completed. Your proof is ready to download.');
    }, 850);
    setPayment(null);
  };

  const downloadProof = (transaction) => {
    const content = [
      'LIFEFLEX · SIMULATED TRANSACTION PROOF',
      `Reference: ${transaction.reference || transaction.id}`,
      `Description: ${transaction.label}`,
      `Amount: ${money(transaction.amount)}`,
      `Fee: ${money(transaction.fee || 0)}`,
      `Status: ${transaction.status}`,
      `Date: ${transaction.date}`,
      'Demo only · No real payment was sent.',
    ].join('\n');
    const url = URL.createObjectURL(new Blob([content], { type: 'text/plain' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `lifeflex-proof-${transaction.reference || transaction.id}.txt`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const markCheckin = () => {
    const week = new Date();
    const stamp = `${week.getFullYear()}-${week.getMonth()}-${Math.ceil(week.getDate() / 7)}`;
    if (data.lastCheckin !== stamp) updateData({ lastCheckin: stamp, streak: data.streak + 1 });
    setNotice('Weekly check-in saved. Your plan is up to date.');
  };

  const requestSupport = (event) => {
    event.preventDefault();
    if (!supportMessage.trim()) return;
    updateData({ supportTickets: [{ id: `LF-${Date.now().toString().slice(-6)}`, message: supportMessage.trim(), status: 'Demo only', reply: 'No human reply channel is connected in this demo.' }, ...data.supportTickets] });
    setSupportMessage('');
    setSupportOpen(false);
    setNotice('Demo ticket created. No support request was sent.');
  };

  const setConsent = () => {
    const accepted = !data.consent;
    updateData({ consent: accepted, consentLog: [...data.consentLog, { action: accepted ? 'Privacy notice acknowledged' : 'Privacy consent withdrawn', date: new Date().toLocaleString() }] });
  };

  const totalNeeds = data.categories.reduce((sum, item) => sum + item.target, 0);
  const totalAllocated = data.categories.reduce((sum, item) => sum + item.allocated, 0);
  const uncoveredNeeds = data.categories.reduce((sum, item) => sum + Math.max(0, item.target - item.allocated), 0);
  const taxRoom = Math.max(0, netProfit - uncoveredNeeds);
  const taxReserve = profile.id === 'student' || uncoveredNeeds > netProfit
    ? 0
    : Math.min(taxRoom, Math.round(netProfit * (data.taxRate / 100)));
  const tabs = [
    { name: 'Home', icon: Home },
    { name: 'Plan', icon: ReceiptText },
    { name: 'Goals', icon: Target },
    { name: 'Invest', icon: TrendingUp },
    { name: 'Subscriptions', icon: CreditCard },
  ];

  const switchTab = (name) => {
    setTab(name);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderHome = () => <div className="lf-layout">
    <section className="lf-welcome">
      <div>
        <p className="lf-eyebrow">{data.month} · YOUR MONEY, YOUR PACE</p>
        <h1>Make every payday<br className="lf-desktop-break" /> work for <span>real life.</span></h1>
        <p className="lf-subtitle">A flexible plan for income that doesn’t arrive on a fixed schedule.</p>
      </div>
      <button className="lf-button lf-button-primary" onClick={openPaydayForm}><Plus size={18} /> I got paid</button>
    </section>

    <section className="lf-partner-disclosure"><ShieldCheck size={17} /><span><b>No licensed partner is connected.</b> This is a local demo; deposits, payment prompts and investment debits are not sent.</span></section>

    {data.profile === 'student' && <>
      <section className="lf-card lf-semester">
        <div className="lf-icon-tile"><Target size={19} /></div>
        <div><p className="lf-eyebrow">STUDENT VIEW · NO TAX RESERVE</p><h2>Semester overview</h2><p>Keep fees, transport and living costs in view across the semester. Tax is set to 0% for this profile.</p></div>
        <div className="lf-semester-stat"><strong>{money(data.categories.find((item) => item.name.toLowerCase().includes('school'))?.target || 0)}</strong><span>Fees planned</span></div>
      </section>
      <section className="lf-student-extras">
        <article className="lf-card lf-student-allowance">
          <div className="lf-section-heading"><div><p className="lf-eyebrow">EXPECTED INCOME</p><h2>Allowance</h2></div><Bell size={18} /></div>
          <p>Keep an expected date and amount. This is a reminder, not a connected payment alert.</p>
          <div className="lf-student-fields">
            <label>Expected amount (GH₵)<input type="number" min="0" value={data.allowance?.amount || ''} onChange={(event) => updateAllowance('amount', event.target.value)} placeholder="e.g. 500" /></label>
            <label>Expected date<input type="date" value={data.allowance?.date || ''} onChange={(event) => updateAllowance('date', event.target.value)} /></label>
          </div>
          <span className="lf-student-demo-note">Saved on this device · notification delivery is not connected.</span>
        </article>
        <article className="lf-card lf-student-roundup">
          <div className="lf-section-heading"><div><p className="lf-eyebrow">OPTIONAL SAVING</p><h2>Round up a purchase</h2></div><Target size={18} /></div>
          <p>Enter a purchase amount to preview the change to the next cedi. The purchase itself is not recorded.</p>
          <div className="lf-roundup-controls"><label>Purchase amount (GH₵)<input type="number" min="0.01" step="0.01" value={roundUpPurchase} onChange={(event) => setRoundUpPurchase(event.target.value)} placeholder="e.g. 12.40" /></label><button className="lf-button lf-button-secondary" onClick={addRoundUp}>Add round-up</button></div>
          <span className="lf-student-demo-note">{money(data.roundUpSavings || 0)} round-up savings recorded in this demo.</span>
        </article>
        <article className="lf-card lf-student-challenges">
          <div><p className="lf-eyebrow">STUDENT COMMUNITY · DEMO</p><h2>Small savings challenges</h2><p>Join a sample challenge locally. No group, transfers, or other students are connected.</p></div>
          {['Save for semester fees', 'Build an emergency buffer'].map((challenge) => {
            const joined = (data.joinedChallenges || []).includes(challenge);
            return <button key={challenge} className="lf-challenge-option" onClick={() => joinChallenge(challenge)} disabled={joined}>
              <span>{challenge}</span><b>{joined ? 'Joined · demo' : 'Join sample'}</b>
            </button>;
          })}
          <details className="lf-student-lesson"><summary>2-minute lesson: set a small target</summary><p>Choose an amount that still leaves room for food, transport, and fees. A savings target is optional; pause it when essentials are short.</p></details>
        </article>
      </section>
    </>}

    <section className="lf-top-grid">
      <article className={`lf-card lf-safe-card ${safeIsLow ? 'lf-safe-low' : ''}`}>
        <div className="lf-card-label"><span>Safe to spend</span><span className={`lf-soft-pill ${safeIsLow ? 'lf-soft-pill-warning' : ''}`}><ShieldCheck size={14} /> {safeIsLow ? 'Running low' : 'Planned'}</span></div>
        <strong className="lf-hero-number">{money(availableToday)}</strong>
        <p>Available after priorities and planned buckets</p>
        <div className="lf-safe-footer"><div><span>About</span><b>{money(safePerDay)} / day</b></div><div className="lf-safe-icon"><Wallet size={19} /></div></div>
        <div className="lf-safe-countdown">
          <span>Daily guide until {data.nextPaydayDate ? new Date(`${data.nextPaydayDate}T12:00:00`).toLocaleDateString('en-GH', { weekday: 'long' }) : 'your next payday'}</span>
          <button type="button" className="lf-text-button" onClick={() => setSpendOpen((open) => !open)}>I spent GHS X</button>
        </div>
        <label className="lf-next-payday">Next payday <input type="date" min={daysAgo(0)} value={data.nextPaydayDate || ''} onChange={(event) => updateData({ nextPaydayDate: event.target.value })} /></label>
        {spendOpen && <form className="lf-spend-form" onSubmit={recordSpending}>
          <label htmlFor="spend-amount">Amount to count down (GH₵)</label>
          <input id="spend-amount" type="number" min="0.01" step="0.01" max={availableToday} value={spendAmount} onChange={(event) => setSpendAmount(event.target.value)} required />
          <button className="lf-button lf-button-small">Update</button>
        </form>}
      </article>
      <article className="lf-card lf-income-card">
        <div className="lf-card-label"><span>Latest payday</span><span className="lf-soft-pill lf-status-pill"><span /> {essentialGap > 0 ? 'Lean month' : 'On track'}</span></div>
        <strong className="lf-hero-number">{money(Math.max(0, data.paydayAmount - data.workCosts))}</strong>
        <p>Profit after work costs</p>
        <div className="lf-income-row"><span>Payout {money(data.paydayAmount)}</span><ArrowRight size={14} /><span>Work costs {money(data.workCosts)}</span></div>
        <button className="lf-text-button" onClick={openPaydayForm}>Update payday <ArrowRight size={14} /></button>
      </article>
    </section>

    <section className="lf-home-alerts">
      <article className="lf-card lf-income-alert-card">
        <div className="lf-income-alert-copy">
          <div className="lf-icon-tile"><CompanyLogo name="MTN MoMo" domain="mtn.com" /></div>
          <div><p className="lf-eyebrow">PAYDAY ALERT · SIMULATED</p><h2>Money received?</h2><p>Demo alert from MTN MoMo. No account is connected.</p></div>
        </div>
        <button className="lf-button lf-button-primary" onClick={() => openIncomeAlert({ id: 'income-demo-1', amount: 1500 })}>I got paid <ArrowRight size={16} /></button>
      </article>
      <article className="lf-card lf-connect-card">
        <div><p className="lf-eyebrow">ACCOUNT CONNECTIONS</p><h2>Bank · MoMo · telecom</h2><p>Live connections are not enabled in this demo.</p></div>
        <button className="lf-button lf-button-secondary" onClick={() => setConnectionOpen(true)}>View options</button>
      </article>
    </section>

    <section className="lf-company-strip" aria-label="Companies shown in the demo">
      <span>Provider examples · simulated only</span>
      <div><CompanyLogo name="MTN MoMo" domain="mtn.com" /><b>MTN MoMo</b></div>
      <div><CompanyLogo name="Telecel Cash" domain="telecel.com.gh" /><b>Telecel Cash</b></div>
      <div><CompanyLogo name="GCB Bank" domain="gcbbank.com" /><b>GCB Bank</b></div>
      <div><CompanyLogo name="Black Star" domain="" /><b>Black Star · simulated</b></div>
    </section>

    <section className="lf-card lf-plan-preview">
      <div className="lf-section-heading">
        <div><p className="lf-eyebrow">PRIORITY PLAN</p><h2>Your essentials, in order</h2></div>
        <button className="lf-text-button" onClick={() => switchTab('Plan')}>Edit plan <ArrowRight size={15} /></button>
      </div>
      <div className="lf-allocation-list">
        {[...data.categories].sort((a, b) => a.priority - b.priority).map((item) => <div className="lf-allocation" key={item.id}>
          <div className="lf-allocation-title"><span className="lf-priority-number">{item.priority}</span><div><b>{item.name}</b><small>{item.type} · {getCoverageStatus(item)}</small></div></div>
          <div className="lf-allocation-amount"><strong>{money(item.allocated)}</strong><span>of {money(item.target)}</span></div>
          <Meter value={item.allocated} max={item.target} tone={item.allocated >= item.target ? 'green' : 'blue'} />
        </div>)}
      </div>
      {data.carryForward > 0 && <div className="lf-carry-note"><ArrowDownLeft size={17} /><div><b>{money(data.carryForward)} carries forward</b><span>Uncovered essentials stay visible for your next payday.</span></div><button onClick={() => switchTab('Plan')}>Review</button></div>}
      {essentialGap > 0 && <div className="lf-pause-note"><LockKeyhole size={16} /><span>{data.savingsPaused ? 'Savings and investing are paused this lean month to protect essentials.' : `Save-first planned ${money(data.lastSplit?.savings)} for savings before essentials. Investing is paused while this gap remains.`}</span></div>}
    </section>

    <section className="lf-card lf-split-summary">
      <div><span>Tax reserve</span><b>{money(data.lastSplit?.tax)}</b></div>
      <div><span>Savings</span><b>{money(data.lastSplit?.savings)}</b></div>
      <div><span>Investing</span><b>{money(data.lastSplit?.investing)}</b></div>
      <div><span>Safe to spend</span><b>{money(availableToday)}</b></div>
    </section>

    <section className="lf-home-lower">
      <article className="lf-card lf-checkin-card">
        <div className="lf-inline-heading"><div className="lf-icon-tile lf-icon-warm"><Flame size={18} /></div><div><p className="lf-eyebrow">YOUR WEEKLY CHECK-IN</p><h2>{data.streak} week streak</h2></div></div>
        <p>A small check-in helps your plan follow the way your income moves.</p>
        <button className="lf-button lf-button-secondary lf-full-button" onClick={markCheckin}><Check size={17} /> Check in for this week</button>
      </article>
      <article className="lf-card lf-commitment-card">
        <div className="lf-section-heading"><div><p className="lf-eyebrow">UP NEXT</p><h2>Subscriptions & reminders</h2></div><Bell size={18} /></div>
        {data.subscriptions.slice(0, 2).map((item) => <div className="lf-mini-row" key={item.id}><div><b>{item.name}</b><span>{item.reminder ? `Reminder · ${item.nextDate}` : `Next · ${item.nextDate}`}</span></div><strong>{money(item.amount)}</strong></div>)}
        <button className="lf-text-button" onClick={() => switchTab('Subscriptions')}>Manage subscriptions <ArrowRight size={15} /></button>
      </article>
    </section>

    <section className="lf-card lf-history">
      <div className="lf-section-heading"><div><p className="lf-eyebrow">RECENT ACTIVITY</p><h2>Your activity, at a glance</h2></div><button className="lf-text-button" onClick={() => setPrivacyOpen(true)}>Privacy <ArrowRight size={15} /></button></div>
      {currentTransactions.length ? currentTransactions.map((transaction) => <div className="lf-activity-row" key={transaction.id}><div className="lf-activity-icon"><ArrowDownLeft size={16} /></div><div><b>{transaction.label}</b><span>{transaction.date} · {transaction.status}</span></div><strong>{money(transaction.amount)}</strong>{transaction.reference && <IconButton label="Download payment proof" onClick={() => downloadProof(transaction)}><Download size={16} /></IconButton>}</div>) : <div className="lf-empty">Your payday and approved actions will appear here.</div>}
    </section>
  </div>;

  const renderPlan = () => <div className="lf-layout lf-page-layout">
    <section className="lf-page-heading"><p className="lf-eyebrow">FLEXIBLE BY DESIGN</p><h1>Your plan, in <span>your order.</span></h1><p>Choose what gets covered first. When a month is tight, we’ll keep the gap visible—not hide it.</p></section>
    <section className="lf-partner-disclosure"><ShieldCheck size={17} /><span><b>Partner and licence verification required · not connected.</b> This demo only records your plan; no licensed partner holds or moves funds.</span></section>
    <section className="lf-card lf-plan-summary">
      <div className="lf-summary-pair"><span>Monthly priorities</span><b>{money(totalNeeds)}</b></div><div className="lf-summary-pair"><span>Covered so far</span><b>{money(totalAllocated)}</b></div><div className="lf-summary-pair"><span>Carry-forward gap</span><b className={data.carryForward ? 'lf-warning-text' : ''}>{money(data.carryForward)}</b></div>
      <button className="lf-button lf-button-primary" onClick={openPaydayForm}><Plus size={17} /> I got paid</button>
    </section>
    <section className="lf-card">
      <div className="lf-section-heading"><div><p className="lf-eyebrow">ALLOCATION ORDER</p><h2>Choose what comes first</h2></div><span className="lf-plan-tag">{data.allocationMode === 'save-first' ? 'Savings first' : 'Essentials first'}</span></div>
      <p className="lf-card-description">Choose your payday strategy, then rank essentials and debts. Only confirmed payments leave your account.</p>
      <fieldset className="lf-allocation-mode">
        <legend>Allocate each payday</legend>
        <label className={data.allocationMode === 'essentials-first' ? 'is-selected' : ''}>
          <input type="radio" name="allocationMode" value="essentials-first" checked={data.allocationMode === 'essentials-first'} onChange={(event) => updateData({ allocationMode: event.target.value })} />
          <span><b>Essentials first</b><small>Cover ranked essentials and debts first. Savings pauses if anything is still uncovered.</small></span>
        </label>
        <label className={data.allocationMode === 'save-first' ? 'is-selected' : ''}>
          <input type="radio" name="allocationMode" value="save-first" checked={data.allocationMode === 'save-first'} onChange={(event) => updateData({ allocationMode: event.target.value })} />
          <span><b>Save first</b><small>Reserve your savings rate from profit before bills. Essentials may be left uncovered in a short month.</small></span>
        </label>
      </fieldset>
      <p className="lf-allocation-mode-note">This choice applies the next time you calculate a payday; it won’t change a split already recorded.</p>
      <div className="lf-plan-items">{[...data.categories].sort((a, b) => a.priority - b.priority).map((item, index) => <div className="lf-plan-item" key={item.id}>
        <div className="lf-plan-item-main"><div className="lf-priority-controls"><button aria-label={`Move ${item.name} up`} disabled={index === 0} onClick={() => moveCategory(item.id, -1)}><ArrowUp size={15} /></button><strong>{item.priority}</strong><button aria-label={`Move ${item.name} down`} disabled={index === data.categories.length - 1} onClick={() => moveCategory(item.id, 1)}><ArrowDown size={15} /></button></div><div className="lf-plan-item-info"><b>{item.name}</b><span>{item.type}{item.interestRate ? ` · ${item.interestRate}% interest` : ''} · {getCoverageStatus(item)} · Due {item.dueDate || item.due}</span><label className="lf-due-date-edit">Update due date<input type="date" value={item.dueDate || ''} onChange={(event) => updateCategory(item.id, { dueDate: event.target.value, due: event.target.value || 'Set a date' })} /></label></div></div>
        <div className="lf-plan-item-edit"><label className="lf-sr-only" htmlFor={`target-${item.id}`}>Monthly target for {item.name}</label><span>GH₵</span><input id={`target-${item.id}`} type="number" min="0" value={item.target} onChange={(event) => updateCategory(item.id, { target: Math.max(0, Number(event.target.value) || 0) })} /></div>
        <div className="lf-plan-item-progress"><Meter value={item.allocated} max={item.target} tone={item.allocated >= item.target ? 'green' : 'blue'} /><small>{money(item.allocated)} covered · {money(Math.max(0, item.target - item.allocated))} left</small></div>
        <button className="lf-button lf-button-small" onClick={() => openPayment({ ...item, amount: item.target, kind: 'Essential payment' })} disabled={item.target === 0}><CheckCircle2 size={15} /> Pay</button>
      </div>)}</div>
      <button className="lf-button lf-button-secondary" onClick={() => setAddPlanItem(true)}><Plus size={17} /> Add an essential or debt</button>
      {addPlanItem && <form className="lf-inline-form" onSubmit={addCategory}><label>What needs planning?<input autoFocus value={planName} onChange={(event) => setPlanName(event.target.value)} placeholder="e.g. Loan repayment" required /></label><label>Type<select value={planType} onChange={(event) => setPlanType(event.target.value)}><option>Essential</option><option>High-interest debt</option><option>Other debt</option></select></label>{planType === 'High-interest debt' && <label>Interest rate (%)<input type="number" min="0" step="0.1" value={planInterestRate} onChange={(event) => setPlanInterestRate(event.target.value)} placeholder="e.g. 18" /></label>}<label>Amount needed (GH₵)<input type="number" min="1" value={planAmount} onChange={(event) => setPlanAmount(event.target.value)} placeholder="0" required /></label><label>Due date<input type="date" value={planDueDate} onChange={(event) => setPlanDueDate(event.target.value)} /></label><button className="lf-button lf-button-primary">Add to plan</button><button type="button" className="lf-text-button" onClick={() => setAddPlanItem(false)}>Cancel</button></form>}
    </section>
    <section className="lf-card lf-tax-card"><div className="lf-icon-tile"><FileText size={18} /></div><div className="lf-tax-content"><p className="lf-eyebrow">INCOME BUFFER</p><h2>Tax reserve</h2><p>Set aside a portion of your payout as a reminder—not tax advice. Adjust to fit your situation.</p>{profile.id === 'student' ? <div className="lf-student-tax"><Check size={16} /> Student profile · no tax reserve</div> : <label className="lf-tax-slider">Reserve rate <strong>{data.taxRate}%</strong><input type="range" min="0" max="25" step="1" value={data.taxRate} onChange={(event) => updateData({ taxRate: Number(event.target.value) })} /><span>{money(taxReserve)} from this payout</span></label>}</div></section>
    <section className="lf-card lf-split-rules">
      <div><p className="lf-eyebrow">SPLIT RULES</p><h2>Choose your starting percentages</h2><p>{data.allocationMode === 'save-first' ? 'Savings is reserved from profit before essentials. Tax follows covered needs; investing pauses if essentials remain uncovered.' : 'Essentials and tax come first. Savings and investing pause if essentials remain uncovered.'}</p></div>
      <label>Savings <strong>{data.savingsRate}%</strong><input type="range" min="0" max="50" step="1" value={data.savingsRate} onChange={(event) => updateData({ savingsRate: Number(event.target.value) })} /><span>{money(Math.round(netProfit * (data.savingsRate / 100)))} planned</span></label>
      <label>Investing <strong>{data.investingRate}%</strong><input type="range" min="0" max="50" step="1" value={data.investingRate} onChange={(event) => updateData({ investingRate: Number(event.target.value) })} /><span>{money(Math.round(netProfit * (data.investingRate / 100)))} planned</span></label>
    </section>
    <section className="lf-demo-prompt"><div><p className="lf-eyebrow">TRY A SCENARIO</p><b>See how your priorities handle a smaller month</b><span>Loads the GH₵ 500 payout: Food 400 / 400, Transport 100 / 200, Rent 0 / 800.</span></div><button className="lf-button lf-button-secondary" onClick={loadLeanMonth}>Preview lean month <ArrowRight size={15} /></button></section>
  </div>;

  const renderGoals = () => <div className="lf-layout lf-page-layout">
    <section className="lf-page-heading lf-heading-inline"><div><p className="lf-eyebrow">LITTLE BY LITTLE</p><h1>Make room for <span>your goals.</span></h1><p>Set aside what you can, when you can. Your goal balances are private to this device.</p></div><div className="lf-heading-actions"><IconButton label={showBalances ? 'Hide goal balances' : 'Show goal balances'} onClick={() => setShowBalances(!showBalances)}>{showBalances ? <Eye size={18} /> : <EyeOff size={18} />}</IconButton><button className="lf-button lf-button-primary" onClick={() => setNewGoal(true)}><Plus size={17} /> New goal</button></div></section>
    <section className="lf-private-banner"><LockKeyhole size={17} /><span><b>Private by default.</b> Balances are stored on this device and aren’t connected to a bank.</span><button onClick={() => setPrivacyOpen(true)}>How privacy works</button></section>
    <section className="lf-goal-grid">{data.goals.map((goal) => <article className="lf-card lf-goal-card" key={goal.id}>
      <div className="lf-goal-top"><div className="lf-icon-tile"><Target size={19} /></div>{goal.locked && <span className="lf-locked-tag"><LockKeyhole size={13} /> Locked</span>}</div>
      <p className="lf-eyebrow">{goal.kind.toUpperCase()} GOAL</p><h2>{goal.name}</h2><div className="lf-goal-balances"><strong>{showBalances ? money(goal.balance) : '••••••'}</strong><span>of {showBalances ? money(goal.target) : '••••••'}</span></div>
      <Meter value={goal.balance} max={goal.target} tone="green" />
      <p className="lf-goal-progress">{Math.min(100, Math.round((goal.balance / Math.max(1, goal.target)) * 100))}% towards your goal</p>
      <div className="lf-goal-contribute"><label className="lf-sr-only" htmlFor={`contribution-${goal.id}`}>Amount to add to {goal.name}</label><div><span>GH₵</span><input id={`contribution-${goal.id}`} inputMode="decimal" type="number" min="1" placeholder="Amount" value={goalAmount[goal.id] || ''} onChange={(event) => setGoalAmount((current) => ({ ...current, [goal.id]: event.target.value }))} /></div><button className="lf-button lf-button-secondary" onClick={() => fundGoal(goal)}>Add</button></div>
      {goal.locked && <button className="lf-emergency-link" onClick={() => { if (window.confirm('Emergency release unlocks this goal. Continue?')) updateData({ goals: data.goals.map((item) => item.id === goal.id ? { ...item, locked: false } : item) }); }}>Emergency release</button>}
    </article>)}
      <button className="lf-add-goal-card" onClick={() => setNewGoal(true)}><span><Plus size={21} /></span><b>Start a new goal</b><small>Give something you care about a place in your plan.</small></button>
    </section>
    <section className="lf-invest-card">
      <div className="lf-invest-icon"><TrendingUp size={20} /></div><div className="lf-invest-copy"><p className="lf-eyebrow">INVESTMENT OPTIONS</p><h2>Explore investing</h2><p>Compare Ghana Treasury Bills and local stocks in a simulated Black Star partner experience.</p><span className="lf-simulated-label"><ShieldCheck size={14} /> Simulated · No money is invested</span></div><button className="lf-button lf-button-secondary" onClick={() => switchTab('Invest')}>Open investment page <ArrowRight size={15} /></button>
    </section>
    {investingPaused && <div className="lf-pause-note lf-pause-large"><LockKeyhole size={16} /><span>Investing is paused while this month’s essentials have a carry-forward gap.</span></div>}
  </div>;

  const renderInvest = () => <div className="lf-layout lf-page-layout">
    <section className="lf-page-heading">
      <p className="lf-eyebrow">INVESTING · DEMO ONLY</p>
      <h1>Small steps toward <span>tomorrow.</span></h1>
      <p>Explore Ghana Treasury Bills and local stocks. This preview does not open an account or place a real order.</p>
    </section>
    <section className="lf-partner-disclosure">
      <ShieldCheck size={17} />
      <span><b>Black Star partner experience · simulated.</b> No live partner or licence is connected in this demo. Every future investment debit requires your approval.</span>
    </section>
    <section className="lf-investment-options">
      <button className={`lf-investment-option ${investProduct === 'Treasury bills' ? 'selected' : ''}`} onClick={() => setInvestProduct('Treasury bills')}>
        <span className="lf-investment-option-icon"><Landmark size={20} /></span>
        <span><b>Ghana Treasury Bills</b><small>Explore short-term government securities. Terms and returns are not quoted here.</small></span>
        <span className="lf-choice-check">{investProduct === 'Treasury bills' && <Check size={14} />}</span>
      </button>
      <button className={`lf-investment-option ${investProduct === 'Ghana stocks' ? 'selected' : ''}`} onClick={() => setInvestProduct('Ghana stocks')}>
        <span className="lf-investment-option-icon"><TrendingUp size={20} /></span>
        <span><b>Ghana stocks</b><small>Browse example companies listed in Ghana. Learn first; there are no live quotes.</small></span>
        <span className="lf-choice-check">{investProduct === 'Ghana stocks' && <Check size={14} />}</span>
      </button>
    </section>
    {investProduct === 'Ghana stocks' && <section className="lf-stock-grid" aria-label="Example Ghana stocks">
      {STOCKS.map((stock) => <button key={stock.ticker} className={`lf-stock-card ${selectedStock.ticker === stock.ticker ? 'selected' : ''}`} onClick={() => setSelectedStock(stock)}>
        <CompanyLogo name={stock.name} domain={stock.domain} />
        <span><b>{stock.name}</b><small>{stock.ticker} · example only</small></span>
        {selectedStock.ticker === stock.ticker && <CheckCircle2 size={17} />}
      </button>)}
      {!import.meta.env.VITE_LOGO_DEV_PUBLISHABLE_KEY && <p className="lf-logo-note">Company marks use public favicons. Add a Logo.dev publishable key for higher-quality logos; never use a secret key here.</p>}
    </section>}
    <section className="lf-card lf-investment-approval">
      <div className="lf-section-heading"><div><p className="lf-eyebrow">YOUR CHOICE, YOUR APPROVAL</p><h2>Set a small demo amount</h2></div><span className="lf-simulated-label"><ShieldCheck size={14} /> Simulated</span></div>
      <p className="lf-card-description">Start from GH₵ 5. LifeFlex fee: GH₵ 0. No money moves in this demo.</p>
      <label className="lf-investment-amount">Amount to review (GH₵)<input type="number" min="5" step="1" value={investmentAmount} onChange={(event) => setInvestmentAmount(event.target.value)} /></label>
      {investingPaused && <p className="lf-investment-paused"><LockKeyhole size={15} /> Investing is paused until this month’s essentials are covered.</p>}
      <button className="lf-button lf-button-primary" disabled={investingPaused || Number(investmentAmount) < 5} onClick={startInvestmentApproval}>Review and approve <ArrowRight size={16} /></button>
    </section>
    <section className="lf-card lf-investment-partner">
      <div className="lf-investment-partner-logo">BS</div><div><p className="lf-eyebrow">POTENTIAL PARTNER</p><h2>Black Star</h2><p>This is a product mockup only. A real investment account, provider licence checks and payment integration are still required.</p></div><span className="lf-coming-tag">Coming soon</span>
    </section>
  </div>;

  const renderSubscriptions = () => <div className="lf-layout lf-page-layout">
    <section className="lf-page-heading lf-heading-inline"><div><p className="lf-eyebrow">REVIEW AND CANCEL</p><h1>See what repeats. <span>Choose what stays.</span></h1><p>We look for the same recipient and similar amount at a daily, weekly or monthly cadence after at least three recorded payments.</p></div><button className="lf-button lf-button-primary" onClick={() => setNewSubscription(true)}><Plus size={17} /> Add subscription</button></section>
    <section className="lf-card lf-subscription-total"><div className="lf-icon-tile"><CreditCard size={19} /></div><div><p className="lf-eyebrow">ESTIMATED MONTHLY TOTAL</p><strong>{money(totalSubscriptions)}</strong></div><p>Daily and weekly amounts are estimated monthly. Cancelled items are excluded.</p></section>
    <section className="lf-card lf-pattern-card">
      <div className="lf-section-heading"><div><p className="lf-eyebrow">REPEAT PATTERNS</p><h2>Possible recurring payments</h2></div><span className="lf-plan-tag">{recurringPatterns.length} pattern{recurringPatterns.length === 1 ? '' : 's'} found</span></div>
      <p className="lf-card-description">Demo records only. Nothing is imported from SMS. Confirm each pattern before adding it to your review list.</p>
      {recurringPatterns.length ? recurringPatterns.map((pattern) => {
        const alreadyAdded = data.subscriptions.some((item) =>
          item.name.toLocaleLowerCase() === pattern.name.toLocaleLowerCase() &&
          item.cadence === pattern.cadence
        );
        return <article className="lf-pattern-row" key={pattern.id}>
          <div className="lf-subscription-logo"><CompanyLogo name={pattern.channel} domain={getCompanyDomain(pattern.channel)} /></div>
          <div className="lf-subscription-info"><b>{pattern.name}</b><span>{pattern.channel} · {pattern.occurrences} payments · {pattern.cadence.toLowerCase()} pattern</span></div>
          <strong>{money(pattern.amount)}<small> / {pattern.cadence.toLowerCase()}</small></strong>
          <button className="lf-button lf-button-small" disabled={alreadyAdded} onClick={() => addPatternToSubscriptions(pattern)}>{alreadyAdded ? 'In review list' : 'Review this'}</button>
        </article>;
      }) : <p className="lf-empty">No repeat pattern yet. Add three payments to the same person to check.</p>}
      <div className="lf-statement-actions">
        <button className="lf-button lf-button-secondary lf-record-button" onClick={() => setPaymentRecordOpen(true)}><Plus size={16} /> Add a payment record</button>
        <label className={`lf-button lf-button-secondary lf-statement-upload ${statementBusy ? 'is-busy' : ''}`}>
          {statementBusy ? 'Reading statement…' : 'Upload MoMo CSV'}
          <input type="file" accept=".csv,text/csv" disabled={statementBusy} onChange={importStatement} />
        </label>
        <span>CSV only · up to 2 MB · read and saved on this device. Needs Recipient/Description, Amount, and Date columns.</span>
      </div>
    </section>
    <section className="lf-card lf-connect-card lf-connect-wide">
      <div><p className="lf-eyebrow">OPTIONAL CONNECTIONS</p><h2>Bank · MoMo · telecom</h2><p>Live feeds are not connected in this demo. The sample records above are local and editable.</p></div>
      <button className="lf-button lf-button-secondary" onClick={() => setConnectionOpen(true)}>Connection options</button>
    </section>
    <section className="lf-card lf-subscription-list"><div className="lf-section-heading"><div><p className="lf-eyebrow">YOUR LIST</p><h2>Recurring commitments</h2></div><span className="lf-plan-tag">{data.subscriptions.filter((item) => item.status === 'Active').length} active</span></div>
      {data.subscriptions.length ? data.subscriptions.map((item) => <article className="lf-subscription-row" key={item.id}>
        <div className="lf-subscription-logo">{item.domain ? <CompanyLogo name={item.name} domain={item.domain} /> : <CreditCard size={18} />}</div>
        <div className="lf-subscription-info"><b>{item.name}</b><span>{item.cadence} · Next {item.nextDate}{item.source ? ` · ${item.source}` : ''}</span><em className={`lf-sub-status lf-sub-${item.status.toLowerCase().replaceAll(' ', '-')}`}>{item.status}</em></div>
        <strong>{money(item.amount)}<small> / {item.cadence.toLowerCase()}</small></strong>
        <label className="lf-reminder-switch"><input type="checkbox" checked={item.reminder} onChange={(event) => updateData({ subscriptions: data.subscriptions.map((sub) => sub.id === item.id ? { ...sub, reminder: event.target.checked } : sub) })} /><span></span><i>Reminder</i></label>
        <div className="lf-sub-actions">
          {item.status === 'Active' && <button className="lf-button lf-button-small" onClick={() => updateData({ subscriptions: data.subscriptions.map((sub) => sub.id === item.id ? { ...sub, status: 'Cancellation guide' } : sub) })}>Guide me to cancel</button>}
          {item.status === 'Needs action' && <button className="lf-button lf-button-small" onClick={() => updateData({ subscriptions: data.subscriptions.map((sub) => sub.id === item.id ? { ...sub, status: 'Active' } : sub) })}>I checked this</button>}
          {item.status === 'Cancellation guide' && <button className="lf-button lf-button-small" onClick={() => updateData({ subscriptions: data.subscriptions.map((sub) => sub.id === item.id ? { ...sub, status: 'Cancellation requested' } : sub) })}>I requested cancellation</button>}
          {item.status === 'Cancellation requested' && <button className="lf-button lf-button-small" onClick={() => updateData({ subscriptions: data.subscriptions.map((sub) => sub.id === item.id ? { ...sub, status: 'Cancelled' } : sub) })}>Mark cancelled</button>}
          {item.status === 'Cancelled' && <button className="lf-text-button" onClick={() => updateData({ subscriptions: data.subscriptions.map((sub) => sub.id === item.id ? { ...sub, status: 'Active' } : sub) })}>Undo</button>}
        </div>
        {item.status === 'Cancellation guide' && <div className="lf-cancel-guide"><CircleHelp size={15} /><span>Generic steps: open {item.name}’s app or website → Account / Settings → Membership or Billing → Cancel. Provider-specific codes and direct links are not configured; verify with the provider before dialing. LifeFlex can’t cancel on your behalf.</span></div>}
      </article>) : <div className="lf-empty">No subscriptions yet. Add one to keep its next date in view.</div>}
      <p className="lf-disclaimer">We don’t cancel anything automatically. Your review list can include payments, not just subscriptions. Statement upload is a local CSV demo; it does not connect to MoMo.</p>
    </section>
    <section className="lf-card lf-reminder-card"><div className="lf-icon-tile lf-icon-warm"><Bell size={18} /></div><div><p className="lf-eyebrow">IN-APP REMINDERS</p><h2>Gentle, not noisy.</h2><p>Turn reminders on for the commitments you want to check. Reminders are shown inside LifeFlex only; notification delivery isn’t connected in this demo.</p></div></section>
  </div>;

  const renderContent = () => {
    if (tab === 'Plan') return renderPlan();
    if (tab === 'Goals') return renderGoals();
    if (tab === 'Invest') return renderInvest();
    if (tab === 'Subscriptions') return renderSubscriptions();
    return renderHome();
  };

  return <div className="lf-app">
    <header className="lf-header">
      <a className="lf-brand" href="/dashboard" aria-label="LifeFlex dashboard"><b>LifeFlex</b></a>
      <div className="lf-header-center"><span className={`lf-connection ${online ? 'is-online' : 'is-offline'}`}><span></span>{online ? 'Online' : 'Offline · saved on this device'}</span><span className="lf-local-label"><LockKeyhole size={13} /> Demo · no partner connected</span></div>
      <div className="lf-header-actions">
        <button className="lf-profile-menu" onClick={openJobSetup} aria-haspopup="dialog"><span className="lf-avatar"><Icon size={17} /></span><span>{data.jobTitle || profile.label}</span><BriefcaseBusiness size={15} /></button>
        <button className="lf-menu-toggle" aria-label="Edit your work and costs" onClick={openJobSetup}><BriefcaseBusiness size={19} /></button>
      </div>
    </header>
    <div className="lf-nav-wrap"><nav className="lf-desktop-nav" aria-label="Dashboard sections">{tabs.map(({ name, icon: TabIcon }) => <button key={name} onClick={() => switchTab(name)} className={tab === name ? 'active' : ''}><TabIcon size={17} />{name}</button>)}</nav></div>
    <main className="lf-main">{renderContent()}
      <section className="lf-bottom-support">
        <div className="lf-support-mark"><Heart size={17} /></div><div><b>Built for real-life income.</b><span>Need a hand? Support is a local demo ticket; WhatsApp is not connected.</span>{data.supportTickets[0] && <span>Latest ticket {data.supportTickets[0].id} · {data.supportTickets[0].status}</span>}</div>{supportWhatsAppLink && <a className="lf-text-button" href={supportWhatsAppLink} target="_blank" rel="noreferrer">Continue in WhatsApp <ArrowRight size={15} /></a>}<button className="lf-text-button" onClick={() => setSupportOpen(true)}>Get support <ArrowRight size={15} /></button>
      </section>
      <section className="lf-later-card"><span className="lf-later-icon"><Sparkles size={16} /></span><div><p className="lf-eyebrow">ON OUR ROADMAP</p><b>Income reports & bank-embedded mode</b><span>Coming soon: self-declared, documented and verified report tiers shared with consent; bank mode keeps funds in the bank. No bank connection is active in this demo.</span></div><span className="lf-coming-tag">Coming soon</span></section>
      <div className="lf-legal-row"><button onClick={() => setPrivacyOpen(true)}>Privacy notice</button><span>·</span><button onClick={() => setShowConsentLog(!showConsentLog)}>Consent log</button><span>·</span><span>LifeFlex demo · Ghana cedi</span></div>
      {showConsentLog && <div className="lf-consent-log"><b>Consent activity on this device</b>{data.consentLog.length ? data.consentLog.map((entry, index) => <span key={`${entry.date}-${index}`}>{entry.action} · {entry.date}</span>) : <span>No consent actions recorded yet.</span>}</div>}
    </main>
    <nav className="lf-mobile-tabs" aria-label="Dashboard sections">{tabs.map(({ name, icon: TabIcon }) => <button key={name} onClick={() => switchTab(name)} className={tab === name ? 'active' : ''} aria-current={tab === name ? 'page' : undefined}><TabIcon size={19} /><span>{name}</span></button>)}</nav>
    {notice && <div className="lf-toast" role="status"><CheckCircle2 size={17} />{notice}<button aria-label="Dismiss message" onClick={() => setNotice('')}><X size={15} /></button></div>}

    {jobSetupOpen && <div className="lf-modal-backdrop"><section className="lf-modal lf-job-modal" role="dialog" aria-modal="true" aria-labelledby="job-title">
      <button className="lf-modal-close" aria-label="Close" onClick={() => setJobSetupOpen(false)}><X size={19} /></button>
      <p className="lf-eyebrow">YOUR WORK, YOUR COSTS</p>
      <h2 id="job-title">What work do you do?</h2>
      <p className="lf-modal-intro">Describe your job in your own words. We’ll suggest common costs to do that work; you can edit, remove or add each one.</p>
      <label className="lf-job-input">Job or work type<input autoFocus value={jobInput} onChange={(event) => setJobInput(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); analyzeJob(); } }} placeholder="e.g. Ride-hailing driver in Accra" /></label>
      <button type="button" className="lf-button lf-button-secondary lf-full-button" onClick={analyzeJob}>Suggest work costs <Sparkles size={16} /></button>
      <p className="lf-job-ai-note">Demo suggestions use local examples, not a live AI service. Your job description stays on this device.</p>
      {suggestedCosts.length > 0 && <form onSubmit={acceptJobSetup} className="lf-job-review">
        <div className="lf-section-heading"><div><p className="lf-eyebrow">REVIEW BEFORE SAVING</p><h2>Costs to do your job</h2></div><span className="lf-plan-tag">{profile.id === detectedProfile ? profile.label : PROFILES.find((item) => item.id === detectedProfile)?.label || 'Work profile'}</span></div>
        {suggestedCosts.map((item) => <div className="lf-job-cost-row" key={item.id}>
          <label className="lf-job-cost-check"><input type="checkbox" checked={item.selected} onChange={(event) => updateSuggestedCost(item.id, { selected: event.target.checked })} /><span>{item.name}</span></label>
          <label className="lf-job-cost-name"><span className="lf-sr-only">Expense name</span><input value={item.name} onChange={(event) => updateSuggestedCost(item.id, { name: event.target.value })} /></label>
          <label className="lf-job-cost-amount"><span>GH₵</span><input aria-label={`Amount for ${item.name}`} type="number" min="0" value={item.amount} onChange={(event) => updateSuggestedCost(item.id, { amount: Number(event.target.value) || 0 })} /></label>
          <button type="button" className="lf-icon-button" aria-label={`Remove ${item.name}`} onClick={() => setSuggestedCosts((current) => current.filter((cost) => cost.id !== item.id))}><X size={15} /></button>
        </div>)}
        <div className="lf-job-manual">
          <p className="lf-eyebrow">ADD AN EXPENSE YOURSELF</p>
          <div className="lf-job-manual-fields"><label>Expense name<input value={manualCostName} onChange={(event) => setManualCostName(event.target.value)} placeholder="e.g. Parking" /></label><label>Amount (GH₵)<input type="number" min="0.01" value={manualCostAmount} onChange={(event) => setManualCostAmount(event.target.value)} placeholder="0" /></label><button type="button" className="lf-button lf-button-secondary" onClick={addManualJobCost}><Plus size={15} /> Add</button></div>
        </div>
        <div className="lf-profit-preview"><span>Selected work costs</span><strong>{money(suggestedCosts.filter((item) => item.selected).reduce((sum, item) => sum + (Number(item.amount) || 0), 0))}</strong></div>
        {detectedProfile === 'student' && <div className="lf-student-tax"><Check size={16} /> Student preset · no tax reserve</div>}
        <button className="lf-button lf-button-primary lf-full-button">Accept selected costs</button>
      </form>}
    </section></div>}

    {paydayOpen && <div className="lf-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setPaydayOpen(false); }}><section className="lf-modal" role="dialog" aria-modal="true" aria-labelledby="payday-title"><button className="lf-modal-close" aria-label="Close" onClick={() => setPaydayOpen(false)}><X size={19} /></button><p className="lf-eyebrow">A PAYDAY, HOWEVER IT ARRIVES</p><h2 id="payday-title">Let’s make a plan.</h2><p className="lf-modal-intro">Start with what came in, subtract work costs, then cover priorities in order.</p><form onSubmit={runPayday}>
      <label>Payout received (GH₵)<input autoFocus type="number" min="0" value={paydayAmount} onChange={(event) => setPaydayAmount(event.target.value)} /></label>
      {data.month !== 'Lean month' && driverCosts.length > 0 && <fieldset className="lf-driver-costs"><legend>Costs to do your job</legend>{driverCosts.map((item) => <label key={item.id}>{item.name}<input aria-label={`Cost for ${item.name}`} type="number" min="0" value={item.amount} onChange={(event) => updateDriverCost(item.id, event.target.value)} /></label>)}</fieldset>}
      <div className="lf-profit-preview"><span>Profit after costs</span><strong>{money(netProfit)}</strong></div><div className="lf-modal-note"><ShieldCheck size={16} />This creates a plan only. No account is connected and nothing moves.</div><button className="lf-button lf-button-primary lf-full-button">Allocate this payday <ArrowRight size={16} /></button></form><button className="lf-modal-demo-link" onClick={loadLeanMonth}>Try the GH₵ 500 lean-month example instead</button></section></div>}

    {payment && <div className="lf-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setPayment(null); }}><section className="lf-modal" role="dialog" aria-modal="true" aria-labelledby="payment-title"><button className="lf-modal-close" aria-label="Close" onClick={() => setPayment(null)}><X size={19} /></button><p className="lf-eyebrow">SIMULATED PAYMENT · DEMO ONLY</p><h2 id="payment-title">Review before approving</h2><p className="lf-modal-intro">You are in control. No payment will be sent in this demo.</p><div className="lf-payment-breakdown"><div><span>To</span><b>{payment.name}</b></div><div><span>Amount</span><b>{money(payment.amount)}</b></div><div><span>LifeFlex fee</span><b>{money(payment.fee)} · No deposit fee</b></div><div className="lf-payment-total"><span>Total to approve</span><b>{money(payment.amount + payment.fee)}</b></div></div><label className="lf-confirm-check"><input type="checkbox" checked={checkedPayment} onChange={(event) => setCheckedPayment(event.target.checked)} /><span>I reviewed the amount and costs. I want to approve this simulated payment.</span></label><button className="lf-button lf-button-primary lf-full-button" disabled={!checkedPayment} onClick={confirmPayment}>Approve {money(payment.amount + payment.fee)} <ArrowRight size={16} /></button><p className="lf-modal-note"><ShieldCheck size={16} />No licensed partner is connected. This approval is simulated and recorded on this device.</p></section></div>}

    {newGoal && <div className="lf-modal-backdrop"><section className="lf-modal" role="dialog" aria-modal="true" aria-labelledby="goal-title"><button className="lf-modal-close" aria-label="Close" onClick={() => setNewGoal(false)}><X size={19} /></button><p className="lf-eyebrow">A GOAL OF YOUR OWN</p><h2 id="goal-title">What are you saving for?</h2><form onSubmit={createGoal}><label>Goal name<input autoFocus value={goalName} onChange={(event) => setGoalName(event.target.value)} placeholder="e.g. Car repairs" required /></label><label>Target amount (GH₵)<input type="number" min="1" value={goalTarget} onChange={(event) => setGoalTarget(event.target.value)} placeholder="0" required /></label><label className="lf-confirm-check"><input type="checkbox" checked={goalLocked} onChange={(event) => setGoalLocked(event.target.checked)} /><span>Lock this bucket (emergency release available)</span></label><button className="lf-button lf-button-primary lf-full-button">Create private goal <ArrowRight size={16} /></button></form><p className="lf-modal-note"><LockKeyhole size={15} />Your balance stays private on this device; a lock is a demo control, not a financial restriction.</p></section></div>}

    {newSubscription && <div className="lf-modal-backdrop"><section className="lf-modal" role="dialog" aria-modal="true" aria-labelledby="subscription-title"><button className="lf-modal-close" aria-label="Close" onClick={() => setNewSubscription(false)}><X size={19} /></button><p className="lf-eyebrow">MANUAL ONLY</p><h2 id="subscription-title">Add a recurring payment.</h2><p className="lf-modal-intro">LifeFlex won’t scan messages or connect to a provider. You can review or cancel this item later.</p><form onSubmit={addSubscription}><label>Service or recipient<input autoFocus value={subscriptionName} onChange={(event) => setSubscriptionName(event.target.value)} placeholder="e.g. Internet or Ama" required /></label><label>Payment amount (GH₵)<input type="number" min="0.01" step="0.01" value={subscriptionAmount} onChange={(event) => setSubscriptionAmount(event.target.value)} placeholder="0.00" required /></label><label>How often<select value={subscriptionCadence} onChange={(event) => setSubscriptionCadence(event.target.value)}><option>Daily</option><option>Weekly</option><option>Monthly</option></select></label><label>Next payment date<input type="date" value={subscriptionDate} onChange={(event) => setSubscriptionDate(event.target.value)} /></label><button className="lf-button lf-button-primary lf-full-button">Save for review <ArrowRight size={16} /></button></form></section></div>}

    {paymentRecordOpen && <div className="lf-modal-backdrop"><section className="lf-modal" role="dialog" aria-modal="true" aria-labelledby="payment-record-title"><button className="lf-modal-close" aria-label="Close" onClick={() => setPaymentRecordOpen(false)}><X size={19} /></button><p className="lf-eyebrow">LOCAL DEMO RECORD</p><h2 id="payment-record-title">Add a past payment.</h2><p className="lf-modal-intro">Use the same recipient name for each payment you want checked. Nothing is imported automatically.</p><form onSubmit={addPaymentRecord}><label>Recipient or service<input autoFocus value={paymentPayee} onChange={(event) => setPaymentPayee(event.target.value)} placeholder="e.g. Kofi Mensah" required /></label><label>Amount paid (GH₵)<input type="number" min="0.01" step="0.01" value={paymentRecordAmount} onChange={(event) => setPaymentRecordAmount(event.target.value)} required /></label><label>Payment channel<select value={paymentRecordChannel} onChange={(event) => setPaymentRecordChannel(event.target.value)}><option>MTN MoMo</option><option>Telecel Cash</option><option>Bank transfer</option></select></label><label>Payment date<input type="date" value={paymentRecordDate} onChange={(event) => setPaymentRecordDate(event.target.value)} required /></label><button className="lf-button lf-button-primary lf-full-button">Save payment record</button></form></section></div>}

    {connectionOpen && <div className="lf-modal-backdrop"><section className="lf-modal" role="dialog" aria-modal="true" aria-labelledby="connection-title"><button className="lf-modal-close" aria-label="Close" onClick={() => setConnectionOpen(false)}><X size={19} /></button><p className="lf-eyebrow">ACCOUNT CONNECTIONS</p><h2 id="connection-title">Connections are coming soon.</h2><p className="lf-modal-intro">This demo does not connect to a bank, mobile-money account or telecom provider. No credentials or account data are requested.</p><div className="lf-connection-options"><div><Banknote size={19} /><span><b>Bank account</b><small>Coming soon · no live connection</small></span></div><div><Smartphone size={19} /><span><b>Mobile money</b><small>Coming soon · no live connection</small></span></div><div><Building2 size={19} /><span><b>Telecom account</b><small>Coming soon · no live connection</small></span></div></div><button className="lf-button lf-button-secondary lf-full-button" onClick={() => setConnectionOpen(false)}>Close</button></section></div>}

    {supportOpen && <div className="lf-modal-backdrop"><section className="lf-modal" role="dialog" aria-modal="true" aria-labelledby="support-title"><button className="lf-modal-close" aria-label="Close" onClick={() => setSupportOpen(false)}><X size={19} /></button><p className="lf-eyebrow">HERE TO HELP</p><h2 id="support-title">Create a support ticket.</h2><p className="lf-modal-intro">This demo stores a ticket on this device. A human reply is not connected.</p><form onSubmit={requestSupport}><label>Your message<textarea autoFocus value={supportMessage} onChange={(event) => setSupportMessage(event.target.value)} placeholder="How can we help?" rows="4" required /></label><button className="lf-button lf-button-primary lf-full-button">Create demo support ticket <ArrowRight size={16} /></button></form><p className="lf-support-contact">Email preview: <a href="mailto:support@lifeflex.app">support@lifeflex.app</a>{supportWhatsAppLink ? <> · <a href={supportWhatsAppLink} target="_blank" rel="noreferrer">Open WhatsApp support</a></> : ' · WhatsApp support is coming soon.'}</p>{data.supportTickets[0] && <div className="lf-ticket-preview"><b>Ticket {data.supportTickets[0].id} · {data.supportTickets[0].status}</b><span>{data.supportTickets[0].reply}</span></div>}</section></div>}

    {privacyOpen && <div className="lf-modal-backdrop"><section className="lf-modal lf-privacy-modal" role="dialog" aria-modal="true" aria-labelledby="privacy-title"><button className="lf-modal-close" aria-label="Close" onClick={() => setPrivacyOpen(false)}><X size={19} /></button><p className="lf-eyebrow">YOUR DATA, YOUR CHOICE</p><h2 id="privacy-title">Privacy notice</h2><p className="lf-modal-intro">This is a local demo. Your plan, goals, subscriptions and activity are saved in this browser on this device.</p><ul><li>No bank or mobile-money account is connected.</li><li>LifeFlex does not read SMS, monitor expenses, or contact providers.</li><li>Payments and investing are simulated; no money moves.</li><li>Clearing this browser’s site data removes your saved demo information.</li></ul><div className="lf-consent-state"><span>{data.consent ? 'You acknowledged this notice.' : 'You have not acknowledged this notice.'}</span><button className="lf-button lf-button-secondary" onClick={setConsent}>{data.consent ? 'Withdraw acknowledgement' : 'Acknowledge notice'}</button></div><button className="lf-legal-inline" onClick={() => { setPrivacyOpen(false); setShowConsentLog(true); }}>View consent log <ArrowRight size={14} /></button></section></div>}
  </div>;
}
