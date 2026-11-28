import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import Loader from '../components/Loader.jsx';
import FreelancerHub from '../components/FreelancerHub.jsx';
import { AreaChart } from '../components/tremor/AreaChart.jsx';
import { ProgressBar } from '../components/tremor/ProgressBar.jsx';
import { CategoryBar } from '../components/tremor/CategoryBar.jsx';
import creativeBgImg from '../assets/creative-bg.jpg';
import {
  INITIAL_CLIENTS,
  INITIAL_GOALS,
  INITIAL_TRANSACTIONS,
  MOMO_SAMPLE_ALERTS,
  loadStore,
  parseMoMoSms,
  parseVoiceNote,
  saveStore,
} from '../utils/freelancerFeatures.js';

const INITIAL_INCOMES = [
  { id: 1, month: 'Jun', amount: 3200, source: 'Creative Project', type: 'lean' },
  { id: 2, month: 'Jul', amount: 5400, source: 'Brand Campaign', type: 'good' },
  { id: 3, month: 'Aug', amount: 2800, source: 'Market Retainer', type: 'lean' },
  { id: 4, month: 'Sep', amount: 6200, source: 'Design Milestones', type: 'good' },
  { id: 5, month: 'Oct', amount: 3900, source: 'Consulting Retainer', type: 'average' },
  { id: 6, month: 'Nov', amount: 4800, source: 'Current Period Inflow', type: 'good' },
];

const INITIAL_COMMITMENTS = [
  { id: 1, name: 'Studio & Apartment Rent', amount: 1200, dueDate: 'Due in 3 days', priority: 'High', status: 'Covered' },
  { id: 2, name: 'Internet & Work Utilities', amount: 400, dueDate: 'Due in 6 days', priority: 'High', status: 'Covered' },
  { id: 3, name: 'School Fees / Tuition', amount: 950, dueDate: 'Due in 18 days', priority: 'Medium', status: 'Pending' },
  { id: 4, name: 'Equipment Loan Repayment', amount: 500, dueDate: 'Due in 24 days', priority: 'Medium', status: 'Pending' },
];

const QUICK_PRESETS = [
  { label: 'MTN MoMo (1,500)', amount: '1500', source: 'MTN MoMo', note: 'Website design deposit' },
  { label: 'Brand Campaign', amount: '4800', source: 'Creative Retainer', note: 'Monthly retainer payout' },
  { label: 'Quarterly Bonus', amount: '6400', source: 'Commission Payout', note: 'Q4 sales milestone' },
];

function getNextMonthlyDueLabel(day) {
  if (!Number.isInteger(day) || day < 1 || day > 31) {
    return 'Add a due day to schedule a reminder';
  }

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const getDueDate = (monthOffset) => {
    const month = now.getMonth() + monthOffset;
    const year = now.getFullYear() + Math.floor(month / 12);
    const normalizedMonth = ((month % 12) + 12) % 12;
    const lastDay = new Date(year, normalizedMonth + 1, 0).getDate();
    return new Date(year, normalizedMonth, Math.min(day, lastDay));
  };

  let dueDate = getDueDate(0);
  if (dueDate < today) dueDate = getDueDate(1);

  const daysUntilDue = Math.round((dueDate - today) / 86400000);
  if (daysUntilDue === 0) return 'Due today';
  if (daysUntilDue === 1) return 'Due tomorrow';
  return `Due in ${daysUntilDue} days`;
}

export default function DashboardPage() {
  const location = useLocation();
  const demoProfile = location.state?.demoProfile;
  const demoAuthMethod = location.state?.demoAuthMethod;
  const demoBills = demoProfile?.bills ?? [];
  const demoBillsTotal = demoBills.reduce((total, bill) => total + bill.amount, 0);
  const saved = loadStore();

  const [incomes, setIncomes] = useState(saved?.incomes || INITIAL_INCOMES);
  const [commitments] = useState(INITIAL_COMMITMENTS);
  const reminderBills = demoProfile
    ? demoBills.map((bill, index) => ({
        id: `profile-bill-${index}`,
        name: bill.name,
        amount: bill.amount,
        dueLabel: getNextMonthlyDueLabel(bill.dueDay),
      }))
    : commitments.map((bill) => ({
        id: bill.id,
        name: bill.name,
        amount: bill.amount,
        dueLabel: bill.dueDate,
      }));
  const [clients, setClients] = useState(saved?.clients || INITIAL_CLIENTS);
  const [goals, setGoals] = useState(saved?.goals || INITIAL_GOALS);
  const [transactions, setTransactions] = useState(saved?.transactions || INITIAL_TRANSACTIONS);

  // Offline / Lite Mode & Sync Queue
  const [isOfflineMode, setIsOfflineMode] = useState(!navigator.onLine);
  const [pendingSyncCount, setPendingSyncCount] = useState(saved?.pendingSyncCount || 0);
  const [showLiteModal, setShowLiteModal] = useState(false);

  // Weekly Check-In System
  const [checkInChannel, setCheckInChannel] = useState(saved?.checkInChannel || 'WhatsApp');
  const [checkInStatus, setCheckInStatus] = useState('pending'); // 'pending' | 'answered'

  // Logger Mode & Form State
  const [logMode, setLogMode] = useState('income'); // 'income' | 'expense'
  const [newAmount, setNewAmount] = useState('4800');
  const [newSource, setNewSource] = useState('MTN MoMo');
  const [newClient, setNewClient] = useState(INITIAL_CLIENTS[0].name);
  const [newNote, setNewNote] = useState('');
  const [isBusinessExpense, setIsBusinessExpense] = useState(true);
  const [newDate, setNewDate] = useState('Today');
  const [isCalculating, setIsCalculating] = useState(false);

  // MoMo SMS Parser State
  const [showSmsParser, setShowSmsParser] = useState(false);
  const [smsInput, setSmsInput] = useState('');
  const [detectedMomo, setDetectedMomo] = useState(null);

  // Voice-to-Text State
  const [isListening, setIsListening] = useState(false);
  const [voiceFeedback, setVoiceFeedback] = useState('');
  const amountInputRef = useRef(null);

  // Dual-Mode Allocations: 'flexible' (%) vs 'fixed' (locked GH₵)
  const [allocationMode, setAllocationMode] = useState(saved?.allocationMode || 'flexible');
  const [commitmentsWeight, setCommitmentsWeight] = useState(30);
  const [essentialsWeight, setEssentialsWeight] = useState(30);
  const [savingsWeight, setSavingsWeight] = useState(25);
  const [flexibilityWeight, setFlexibilityWeight] = useState(15);

  const [fixedAmounts, setFixedAmounts] = useState(
    saved?.fixedAmounts || {
      commitments: 500,
      essentials: 650,
      savings: 400,
    }
  );
  const [fixedPaidStatus, setFixedPaidStatus] = useState(
    saved?.fixedPaidStatus || {
      commitments: false,
      essentials: false,
      savings: false,
    }
  );

  // Feast or Famine ("Dry Season") Buffer Rule
  const [drySeasonThreshold, setDrySeasonThreshold] = useState(saved?.drySeasonThreshold ?? 2500);
  const [drySeasonPercent, setDrySeasonPercent] = useState(saved?.drySeasonPercent ?? 15);
  const [drySeasonFund, setDrySeasonFund] = useState(saved?.drySeasonFund ?? 3450);
  const [showDrySeasonEditor, setShowDrySeasonEditor] = useState(false);

  // Tax Rate
  const [taxRate, setTaxRate] = useState(saved?.taxRate ?? 5);

  // Persist to localStorage (Offline-first)
  useEffect(() => {
    saveStore({
      incomes,
      clients,
      goals,
      transactions,
      pendingSyncCount,
      checkInChannel,
      allocationMode,
      fixedAmounts,
      fixedPaidStatus,
      drySeasonThreshold,
      drySeasonPercent,
      drySeasonFund,
      taxRate,
    });
  }, [
    incomes,
    clients,
    goals,
    transactions,
    pendingSyncCount,
    checkInChannel,
    allocationMode,
    fixedAmounts,
    fixedPaidStatus,
    drySeasonThreshold,
    drySeasonPercent,
    drySeasonFund,
    taxRate,
  ]);

  // Listen to browser online/offline events
  useEffect(() => {
    const goOnline = () => {
      setIsOfflineMode(false);
      setPendingSyncCount(0);
    };
    const goOffline = () => setIsOfflineMode(true);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  const parsedAmount = Math.max(0, parseFloat(newAmount) || 0);

  // Dual-Mode Allocation Calculations
  const allocatedCommitments =
    allocationMode === 'flexible'
      ? Math.round(parsedAmount * (commitmentsWeight / 100))
      : fixedAmounts.commitments;
  const allocatedEssentials =
    allocationMode === 'flexible'
      ? Math.round(parsedAmount * (essentialsWeight / 100))
      : fixedAmounts.essentials;
  const allocatedSavings =
    allocationMode === 'flexible'
      ? Math.round(parsedAmount * (savingsWeight / 100))
      : fixedAmounts.savings;

  const fixedLockedTotal =
    allocationMode === 'fixed'
      ? (fixedPaidStatus.commitments ? 0 : fixedAmounts.commitments) +
        (fixedPaidStatus.essentials ? 0 : fixedAmounts.essentials) +
        (fixedPaidStatus.savings ? 0 : fixedAmounts.savings)
      : allocatedCommitments + allocatedEssentials + allocatedSavings;

  const allocatedFlexibility =
    allocationMode === 'flexible'
      ? Math.round(parsedAmount * (flexibilityWeight / 100))
      : Math.max(0, parsedAmount - fixedLockedTotal);

  // Tax & Business Expenses
  const businessExpensesTotal = transactions
    .filter((t) => t.type === 'expense' && t.isBusinessExpense)
    .reduce((acc, t) => acc + t.amount, 0);
  const taxReserveTotal = Math.round(parsedAmount * (taxRate / 100));

  // Dry Season Auto-Sweep Preview
  const drySeasonSweep =
    parsedAmount > drySeasonThreshold
      ? Math.round(parsedAmount * (drySeasonPercent / 100))
      : 0;

  // "Safe to Spend" Number = Current inflow/balance minus locked fixed allocations, dry season sweep, and tax reserve
  const safeToSpend = Math.max(
    0,
    parsedAmount - fixedLockedTotal - drySeasonSweep - taxReserveTotal
  );

  // Volatility metrics
  const totalAmount = incomes.reduce((acc, curr) => acc + curr.amount, 0);
  const averageMonth = Math.round(totalAmount / incomes.length);
  const lowestMonth = Math.min(...incomes.map((i) => i.amount));
  const currentInflow = incomes[incomes.length - 1].amount;
  const isGoodMonth = currentInflow >= averageMonth;

  const handleLogEvent = (e) => {
    e.preventDefault();
    if (!parsedAmount) return;
    setIsCalculating(true);

    setTimeout(() => {
      if (logMode === 'income') {
        const monthNames = ['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May'];
        const nextMonth = monthNames[incomes.length % monthNames.length];
        const newEntry = {
          id: Date.now(),
          month: nextMonth,
          amount: parsedAmount,
          source: newSource,
          type: parsedAmount >= averageMonth ? 'good' : 'lean',
        };
        setIncomes((prev) => [...prev.slice(1), newEntry]);

        // Update Dry Season Fund if above threshold
        if (parsedAmount > drySeasonThreshold) {
          const sweep = Math.round(parsedAmount * (drySeasonPercent / 100));
          setDrySeasonFund((prev) => prev + sweep);
        }

        // Update Client Tracker
        if (newClient) {
          setClients((prev) =>
            prev.map((c) =>
              c.name === newClient
                ? {
                    ...c,
                    totalPaid: c.totalPaid + parsedAmount,
                    paymentsCount: c.paymentsCount + 1,
                    lastPaid: 'Just now',
                  }
                : c
            )
          );
        }
      }

      // Add Transaction Note Entry
      const tx = {
        id: `tx-${Date.now()}`,
        type: logMode,
        amount: parsedAmount,
        source: newSource,
        client: logMode === 'income' ? newClient : '',
        note: newNote.trim() || (logMode === 'income' ? `${newSource} inflow` : 'Logged expense'),
        date: newDate || 'Today',
        isBusinessExpense: logMode === 'expense' ? isBusinessExpense : false,
      };
      setTransactions((prev) => [tx, ...prev]);

      if (isOfflineMode) {
        setPendingSyncCount((c) => c + 1);
      }

      setNewNote('');
      setDetectedMomo(null);
      setCheckInStatus('answered');
      setIsCalculating(false);
    }, 350);
  };

  // MoMo SMS Detection Handler
  const handleParseSms = (textToParse) => {
    const parsed = parseMoMoSms(textToParse);
    if (parsed) {
      setDetectedMomo(parsed);
      setLogMode('income');
      setNewAmount(String(parsed.amount));
      setNewSource(parsed.network);
      setNewNote(parsed.note);
    }
  };

  // Voice-to-Text Handler (Web Speech API)
  const handleVoiceInput = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      // Graceful demo fallback for unsupported browsers
      const demo = 'Received 500 from John for the flyer';
      const parsed = parseVoiceNote(demo);
      setNewNote(parsed.note);
      if (parsed.amount) setNewAmount(String(parsed.amount));
      setVoiceFeedback('Voice demo filled (Speech API not supported in this browser).');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-GH';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setIsListening(true);
    setVoiceFeedback('Listening... say e.g. "Received 500 from John for the flyer"');

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      const parsed = parseVoiceNote(transcript);
      setNewNote(parsed.note);
      if (parsed.amount) setNewAmount(String(parsed.amount));
      if (parsed.isExpense) setLogMode('expense');
      setVoiceFeedback(`Captured: "${transcript}"`);
      setIsListening(false);
    };

    recognition.onerror = () => {
      setVoiceFeedback('Could not capture audio. Please try again or type your note.');
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  const handleAddClient = (name) => {
    const created = {
      id: `c-${Date.now()}`,
      name,
      totalPaid: 0,
      paymentsCount: 0,
      lastPaid: 'New',
    };
    setClients((prev) => [created, ...prev]);
    setNewClient(name);
  };

  const handleFundGoal = (goalId, amount) => {
    setGoals((prev) =>
      prev.map((g) => (g.id === goalId ? { ...g, saved: g.saved + amount } : g))
    );
  };

  const handleAddGoal = (name, target) => {
    setGoals((prev) => [
      ...prev,
      { id: `g-${Date.now()}`, name, saved: 0, target, category: 'Custom' },
    ]);
  };

  return (
    <div className="min-h-screen w-full bg-white text-[#191C1F] flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 w-full">
        {/* Offline / Lite Mode + Weekly Check-In Strip */}
        <section className="w-full bg-[#F7F8FA] border-b border-neutral-200">
          <div className="mx-auto max-w-[1360px] px-6 sm:px-10 lg:px-16 py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            {/* Weekly Check-In System */}
            <div className="flex flex-wrap items-center gap-3 text-[13px]">
              <span className="font-bold text-[#191C1F]">
                Weekly {checkInChannel} Check-In:
              </span>
              <span className="text-[#5A6068]">
                {checkInStatus === 'answered'
                  ? 'Allocation updated for this week.'
                  : '“Did you receive any money this week? Let’s allocate it.”'}
              </span>
              {checkInStatus === 'pending' && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => amountInputRef.current?.focus()}
                    className="bg-[#191C1F] text-white px-3 py-1 text-[12px] font-semibold cursor-pointer hover:bg-[#2E3338]"
                  >
                    Yes, Log Now
                  </button>
                  <button
                    type="button"
                    onClick={() => setCheckInStatus('answered')}
                    className="bg-white border border-neutral-300 text-[#191C1F] px-3 py-1 text-[12px] font-semibold cursor-pointer hover:bg-neutral-100"
                  >
                    Quiet Week
                  </button>
                </div>
              )}
              <button
                type="button"
                onClick={() =>
                  setCheckInChannel((c) => (c === 'WhatsApp' ? 'SMS' : 'WhatsApp'))
                }
                className="text-[12px] font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
              >
                Switch to {checkInChannel === 'WhatsApp' ? 'SMS' : 'WhatsApp'}
              </button>
            </div>

            {/* Offline Mode & USSD Lite Controls */}
            <div className="flex flex-wrap items-center gap-3 text-[12px]">
              <button
                type="button"
                onClick={() => {
                  const next = !isOfflineMode;
                  setIsOfflineMode(next);
                  if (!next) setPendingSyncCount(0);
                }}
                className={`inline-flex items-center gap-2 px-3 py-1 font-semibold cursor-pointer ${
                  isOfflineMode
                    ? 'bg-amber-100 text-amber-900'
                    : 'bg-white border border-neutral-200 text-[#191C1F]'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    isOfflineMode ? 'bg-amber-600' : 'bg-[#059669]'
                  }`}
                />
                <span>
                  {isOfflineMode
                    ? `Offline Mode (${pendingSyncCount} queued locally)`
                    : 'Online · Auto-Synced'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setShowLiteModal((v) => !v)}
                className="bg-white border border-neutral-200 px-3 py-1 font-semibold text-[#191C1F] hover:bg-neutral-100 cursor-pointer"
              >
                USSD / WhatsApp Lite
              </button>
            </div>
          </div>

          {/* Expandable USSD & WhatsApp Lite Info */}
          {showLiteModal && (
            <div className="mx-auto max-w-[1360px] px-6 sm:px-10 lg:px-16 pb-4">
              <div className="bg-white border border-neutral-200 p-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-[13px]">
                <div>
                  <span className="font-bold text-[#191C1F] block">
                    Zero-Data USSD Mode: Dial *714*22#
                  </span>
                  <span className="text-[#5A6068]">
                    Log MoMo inflows, check your Safe-to-Spend balance, or lock rent without mobile data.
                  </span>
                </div>
                <div>
                  <span className="font-bold text-[#191C1F] block">
                    WhatsApp Bot (+233 50 000 4411)
                  </span>
                  <span className="text-[#5A6068]">
                    Forward any MTN, Telecel, or AT MoMo alert or send a voice note to auto-allocate.
                  </span>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Section 1: Editorial Header & 4 Tonal KPI Cards */}
        <section className="mx-auto w-full max-w-[1360px] px-6 sm:px-10 lg:px-16 pt-10 sm:pt-14 pb-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-8">
            <div className="max-w-[740px]">
              <h1 className="font-display text-[36px] sm:text-[50px] lg:text-[58px] font-bold leading-[1.04] tracking-[-0.03em] text-[#191C1F]">
                {demoProfile?.name
                  ? `Welcome, ${demoProfile.name.trim().split(/\s+/)[0] || 'there'}`
                  : 'Your money at a glance'}
              </h1>
              <p className="mt-4 font-sans text-[16px] sm:text-[18px] leading-[1.55] text-[#5A6068] max-w-[620px]">
                Log income or spending, review how your money is split, and check which bills are due next. “Safe to Spend” is what remains after planned bills, savings, and tax.
              </p>
              <p className="mt-3 text-[12px] leading-relaxed text-[#7A8189]">
                Demo dashboard: balances and activity below are sample figures; no real account or provider sign-in is connected.
              </p>
              {demoProfile && (
                <div className="mt-4 rounded-xl border border-[#DCE7F4] bg-[#F0F4FA] px-4 py-3 text-[13px] text-[#0F2942]">
                  <span className="font-semibold">Your setup:</span>{' '}
                  {demoProfile.occupation} · Average income GH₵{' '}
                  {demoProfile.averageIncome.toLocaleString()} per month ·{' '}
                  {demoBills.length} monthly {demoBills.length === 1 ? 'bill' : 'bills'} added
                  {' '}({`GH₵ ${demoBillsTotal.toLocaleString()}`}) · Business costs GH₵{' '}
                  {demoProfile.businessExpenses.toLocaleString()} · Tax reserve{' '}
                  {demoProfile.taxReserveRate}%
                </div>
              )}
              {demoAuthMethod && demoAuthMethod !== 'email' && (
                <p className="mt-2 text-[12px] text-[#7A8189]">
                  {demoAuthMethod} sign-in is a visual mock and has not authenticated you.
                </p>
              )}
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div
                className={`inline-flex items-center gap-2.5 rounded-full px-4 py-2 text-[13px] font-semibold ${
                  isGoodMonth
                    ? 'bg-[#F0F4FA] text-[#0F2942]'
                    : 'bg-amber-50 text-amber-900'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    isGoodMonth ? 'bg-[#1D4ED8]' : 'bg-amber-500'
                  }`}
                />
                <span>{isGoodMonth ? 'Above 6-Mo Average (Good Month)' : 'Lean Cycle Mode'}</span>
              </div>
            </div>
          </div>

          {/* 4 Minimal Tonal KPI Cards (Sharp Rectangles) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {/* E. Safe to Spend — Big Green Number */}
            <div className="rounded-none bg-[#ECFDF5] border-t-4 border-[#059669] p-6 sm:p-7 flex flex-col justify-between min-h-[168px]">
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-semibold text-[#065F46]">
                  Safe to Spend
                </span>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#059669]">
                  Guilt-Free
                </span>
              </div>
              <div>
                <div className="font-display text-[34px] font-bold tracking-[-0.02em] text-[#059669] tabular-nums">
                  GH₵ {safeToSpend.toLocaleString()}
                </div>
                <span className="text-[12px] text-[#065F46]/80 mt-1 block">
                  After fixed bills, Dry Season &amp; tax
                </span>
              </div>
            </div>

            {/* 6-Month Avg */}
            <div className="rounded-none bg-[#F7F8FA] p-6 sm:p-7 flex flex-col justify-between min-h-[168px]">
              <span className="text-[13px] font-medium text-[#5A6068]">
                6-month average inflow
              </span>
              <div>
                <div className="font-display text-[32px] font-bold tracking-[-0.02em] text-[#191C1F] tabular-nums">
                  GH₵ {averageMonth.toLocaleString()}
                </div>
                <span className="text-[12px] text-[#7A8189] mt-1 block">
                  Lowest lean month: GH₵ {lowestMonth.toLocaleString()}
                </span>
              </div>
            </div>

            {/* A. Feast or Famine "Dry Season" Buffer */}
            <div className="rounded-none bg-[#F0F4FA] p-6 sm:p-7 flex flex-col justify-between min-h-[168px]">
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-medium text-[#0F2942]">
                  Dry Season Buffer
                </span>
                <button
                  type="button"
                  onClick={() => setShowDrySeasonEditor((v) => !v)}
                  className="text-[11px] font-bold text-[#1D4ED8] hover:underline cursor-pointer"
                >
                  {showDrySeasonEditor ? 'Done' : 'Edit Rule'}
                </button>
              </div>
              <div>
                <div className="font-display text-[32px] font-bold tracking-[-0.02em] text-[#0F2942] tabular-nums mb-1.5">
                  GH₵ {drySeasonFund.toLocaleString()}
                </div>
                <span className="text-[11.5px] text-[#3B5570] block mb-2">
                  Rule: &gt; GH₵ {drySeasonThreshold.toLocaleString()} → sweep {drySeasonPercent}%
                </span>
                <ProgressBar value={drySeasonFund} max={6000} color="bg-[#1D4ED8]" />
              </div>
            </div>

            {/* D. Tax & Business Expense Bucket */}
            <div className="rounded-none bg-[#F7F8FA] p-6 sm:p-7 flex flex-col justify-between min-h-[168px]">
              <span className="text-[13px] font-medium text-[#5A6068]">
                Tax &amp; Business Bucket
              </span>
              <div>
                <div className="font-display text-[32px] font-bold tracking-[-0.02em] text-[#191C1F] tabular-nums">
                  GH₵ {taxReserveTotal.toLocaleString()}
                </div>
                <span className="text-[12px] text-[#7A8189] mt-1 block">
                  {taxRate}% tax reserve · GH₵ {businessExpensesTotal.toLocaleString()} biz costs
                </span>
              </div>
            </div>
          </div>

          <div className="mt-5 rounded-2xl border border-[#DCE7F4] bg-[#F0F4FA] p-5 sm:p-6">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="font-display text-[20px] font-bold text-[#0F2942]">
                  Upcoming bill reminders
                </h2>
                <p className="mt-1 text-[12px] leading-relaxed text-[#3B5570]">
                  Track monthly due dates here. This demo shows in-app reminders only; it does not send SMS or push alerts.
                </p>
              </div>
              <span className="text-[11px] font-semibold text-[#1D4ED8]">
                {reminderBills.length} {reminderBills.length === 1 ? 'bill' : 'bills'}
              </span>
            </div>

            {reminderBills.length > 0 ? (
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {reminderBills.map((bill) => (
                  <div key={bill.id} className="rounded-xl bg-white p-4">
                    <p className="truncate text-[13px] font-semibold text-[#191C1F]">
                      {bill.name}
                    </p>
                    <p className="mt-1 font-display text-[20px] font-bold tabular-nums text-[#0F2942]">
                      GH₵ {bill.amount.toLocaleString()}
                    </p>
                    <p className="mt-2 text-[12px] font-semibold text-[#1D4ED8]">
                      {bill.dueLabel}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 rounded-xl bg-white px-4 py-3 text-[13px] text-[#5A6068]">
                Add monthly bills and due days during setup to see payment reminders here.
              </p>
            )}
          </div>

          {/* Inline Dry Season Rule Editor */}
          {showDrySeasonEditor && (
            <div className="mt-4 bg-[#F0F4FA] p-5 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
              <div>
                <label className="text-[12px] font-semibold text-[#0F2942] block mb-1">
                  When inflow exceeds (GH₵)
                </label>
                <input
                  type="number"
                  value={drySeasonThreshold}
                  onChange={(e) => setDrySeasonThreshold(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-none bg-white px-3 py-2 text-[14px] font-bold tabular-nums"
                />
              </div>
              <div>
                <label className="text-[12px] font-semibold text-[#0F2942] block mb-1">
                  Sweep % into Dry Season Fund
                </label>
                <input
                  type="number"
                  min="5"
                  max="40"
                  value={drySeasonPercent}
                  onChange={(e) => setDrySeasonPercent(Math.min(40, Math.max(0, Number(e.target.value) || 0)))}
                  className="w-full rounded-none bg-white px-3 py-2 text-[14px] font-bold tabular-nums"
                />
              </div>
              <div className="text-[13px] text-[#0F2942]">
                On your current GH₵ {parsedAmount.toLocaleString()} inflow,{' '}
                <strong>GH₵ {drySeasonSweep.toLocaleString()}</strong> auto-sweeps to your Dry Season buffer.
              </div>
            </div>
          )}
        </section>

        {/* Section 2: Asymmetric Split — Volatility Chart + Smart Logger (MoMo SMS, Voice, Notes, Client, Biz Expense) */}
        <section className="mx-auto w-full max-w-[1360px] px-6 sm:px-10 lg:px-16 py-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            {/* Left 7 Cols: 6-Month Income History Chart */}
            <div className="lg:col-span-7 rounded-none bg-[#F7F8FA] p-7 sm:p-9 flex flex-col justify-between">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="font-display text-[24px] sm:text-[28px] font-bold tracking-[-0.02em] text-[#191C1F]">
                    6-Month Cash-Flow Rhythm
                  </h2>
                  <p className="text-[14px] text-[#5A6068] mt-1">
                    Visualizing irregular inflows against your rolling baseline
                  </p>
                </div>
                <span className="inline-flex items-center self-start sm:self-auto rounded-full bg-white px-3.5 py-1.5 text-[12px] font-semibold text-[#191C1F]">
                  Avg: GH₵ {averageMonth.toLocaleString()}
                </span>
              </div>

              <AreaChart
                data={incomes}
                index="month"
                categories={['amount']}
                colors={['#1D4ED8']}
                referenceValue={averageMonth}
                referenceLabel="Avg"
                className="h-64 sm:h-72 w-full"
              />
            </div>

            {/* Right 5 Cols: Smart Log Income / Expense Event */}
            <div className="lg:col-span-5 rounded-none bg-[#F0F4FA] p-7 sm:p-9 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h2 className="font-display text-[22px] sm:text-[26px] font-bold tracking-[-0.02em] text-[#191C1F]">
                    Log money in or out
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowSmsParser((v) => !v)}
                    className="bg-white px-3 py-1.5 text-[11.5px] font-bold text-[#1D4ED8] hover:bg-[#1D4ED8] hover:text-white transition-colors cursor-pointer"
                  >
                    {showSmsParser ? 'Close MoMo SMS' : 'MoMo SMS Parser'}
                  </button>
                </div>

                {/* Log Mode Toggle: Income vs Expense */}
                <div className="grid grid-cols-2 gap-2 mb-4">
                  <button
                    type="button"
                    onClick={() => setLogMode('income')}
                    className={`py-2 text-[13px] font-semibold cursor-pointer ${
                      logMode === 'income'
                        ? 'bg-[#191C1F] text-white'
                        : 'bg-white text-[#5A6068]'
                    }`}
                  >
                    + Log Income
                  </button>
                  <button
                    type="button"
                    onClick={() => setLogMode('expense')}
                    className={`py-2 text-[13px] font-semibold cursor-pointer ${
                      logMode === 'expense'
                        ? 'bg-[#191C1F] text-white'
                        : 'bg-white text-[#5A6068]'
                    }`}
                  >
                    - Log Expense
                  </button>
                </div>

                {/* C. MoMo SMS Parser Drawer */}
                {showSmsParser && (
                  <div className="mb-4 bg-white p-4 border-l-4 border-[#1D4ED8]">
                    <div className="text-[12px] font-bold text-[#191C1F] mb-2">
                      Simulate or paste MTN / Telecel / AT MoMo SMS:
                    </div>
                    <div className="flex flex-wrap gap-1.5 mb-2.5">
                      {MOMO_SAMPLE_ALERTS.map((sample) => (
                        <button
                          key={sample.network}
                          type="button"
                          onClick={() => {
                            setSmsInput(sample.sms);
                            handleParseSms(sample.sms);
                          }}
                          className="bg-[#F0F4FA] px-2.5 py-1 text-[11px] font-semibold text-[#0F2942] hover:bg-[#1D4ED8] hover:text-white cursor-pointer"
                        >
                          {sample.network}
                        </button>
                      ))}
                    </div>
                    <textarea
                      rows={2}
                      value={smsInput}
                      onChange={(e) => {
                        setSmsInput(e.target.value);
                        handleParseSms(e.target.value);
                      }}
                      placeholder="Paste MoMo alert SMS here..."
                      className="w-full rounded-none bg-[#F7F8FA] p-2.5 text-[12px] text-[#191C1F] focus:outline-none"
                    />
                    {detectedMomo && (
                      <div className="mt-2 bg-[#ECFDF5] p-2.5 text-[12px] text-[#065F46] font-semibold">
                        Payment detected! GH₵ {detectedMomo.amount.toLocaleString()} ({detectedMomo.network}) — Ready to allocate below.
                      </div>
                    )}
                  </div>
                )}

                {/* Quick Presets (when logging income) */}
                {logMode === 'income' && (
                  <div className="flex flex-wrap gap-2 mb-4">
                    {QUICK_PRESETS.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          setNewAmount(preset.amount);
                          setNewSource(preset.source);
                          setNewNote(preset.note);
                        }}
                        className="rounded-full bg-white px-3 py-1 text-[11.5px] font-medium text-[#191C1F] hover:bg-[#191C1F] hover:text-white transition-colors cursor-pointer"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                )}

                <form onSubmit={handleLogEvent} className="flex flex-col gap-3.5">
                  <div>
                    <label className="text-[12px] font-semibold text-[#5A6068] block mb-1">
                      Amount (GH₵)
                    </label>
                    <input
                      ref={amountInputRef}
                      type="number"
                      value={newAmount}
                      onChange={(e) => setNewAmount(e.target.value)}
                      className="w-full rounded-none bg-white px-4 py-2.5 text-[#191C1F] font-display font-bold text-[20px] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                      placeholder="1500"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[12px] font-semibold text-[#5A6068] block mb-1">
                        {logMode === 'income' ? 'Channel / Source' : 'Vendor / Category'}
                      </label>
                      <input
                        type="text"
                        value={newSource}
                        onChange={(e) => setNewSource(e.target.value)}
                        className="w-full rounded-none bg-white px-3.5 py-2 text-[13.5px] text-[#191C1F] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                        required
                      />
                    </div>

                    {logMode === 'income' ? (
                      <div>
                        <label className="text-[12px] font-semibold text-[#5A6068] block mb-1">
                          Tag Client
                        </label>
                        <select
                          value={newClient}
                          onChange={(e) => setNewClient(e.target.value)}
                          className="w-full rounded-none bg-white px-3.5 py-2 text-[13.5px] text-[#191C1F] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                        >
                          {clients.map((c) => (
                            <option key={c.id} value={c.name}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <div>
                        <label className="text-[12px] font-semibold text-[#5A6068] block mb-1">
                          Date
                        </label>
                        <input
                          type="text"
                          value={newDate}
                          onChange={(e) => setNewDate(e.target.value)}
                          className="w-full rounded-none bg-white px-3.5 py-2 text-[13.5px] text-[#191C1F] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                        />
                      </div>
                    )}
                  </div>

                  {/* Transaction Note + Voice-to-Text Mic */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[12px] font-semibold text-[#5A6068]">
                        Transaction Note
                      </label>
                      <button
                        type="button"
                        onClick={handleVoiceInput}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[11px] font-bold cursor-pointer ${
                          isListening
                            ? 'bg-red-600 text-white animate-pulse'
                            : 'bg-white text-[#1D4ED8] hover:bg-[#1D4ED8] hover:text-white'
                        }`}
                      >
                        <i className="hgi-stroke hgi-mic-01 text-xs"></i>
                        <span>{isListening ? 'Listening...' : 'Voice Note'}</span>
                      </button>
                    </div>
                    <input
                      type="text"
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      placeholder={
                        logMode === 'income'
                          ? 'e.g. Client A - Website Design'
                          : 'e.g. Bought data for research'
                      }
                      className="w-full rounded-none bg-white px-3.5 py-2 text-[13.5px] text-[#191C1F] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                    />
                    {voiceFeedback && (
                      <span className="text-[11px] text-[#0F2942] mt-1 block">
                        {voiceFeedback}
                      </span>
                    )}
                  </div>

                  {/* Business Expense Checkbox when logging Expense */}
                  {logMode === 'expense' && (
                    <label className="flex items-center gap-2.5 text-[13px] font-medium text-[#191C1F] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isBusinessExpense}
                        onChange={(e) => setIsBusinessExpense(e.target.checked)}
                        className="h-4 w-4 accent-[#1D4ED8]"
                      />
                      <span>Mark as Business Expense (data, fuel, software)</span>
                    </label>
                  )}

                  <button
                    type="submit"
                    disabled={isCalculating}
                    className="mt-1 w-full rounded-full bg-[#191C1F] text-white font-semibold py-3.5 text-[14px] transition-colors hover:bg-[#2E3338] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isCalculating ? (
                      <>
                        <Loader size={18} color="#ffffff" speed="0.7s" />
                        <span>Updating Plan...</span>
                      </>
                    ) : (
                      <span>
                        {logMode === 'income'
                          ? 'Allocate Inflow & Save Note'
                          : 'Log Expense'}
                      </span>
                    )}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Dual-Mode Allocation Engine (Flexible % vs Fixed Locked GH₵) */}
        <section className="mx-auto w-full max-w-[1360px] px-6 sm:px-10 lg:px-16 py-14 sm:py-18">
          <div className="text-center max-w-[740px] mx-auto mb-10">
            <h2 className="font-display text-[32px] sm:text-[44px] font-bold tracking-[-0.03em] leading-[1.08] text-[#191C1F]">
              Where your GH₵ {parsedAmount.toLocaleString()} goes
            </h2>
            <p className="mt-3 text-[15px] sm:text-[17px] text-[#5A6068]">
              Switch between <strong>Flexible Mode (%)</strong> for random MoMo inflows or <strong>Fixed Mode (GH₵)</strong> to lock rent &amp; bills until paid.
            </p>

            {/* Dual-Mode Toggle Switch */}
            <div className="mt-6 inline-flex bg-[#F7F8FA] p-1 border border-neutral-200">
              <button
                type="button"
                onClick={() => setAllocationMode('flexible')}
                className={`px-5 py-2 text-[13px] font-semibold transition-colors cursor-pointer ${
                  allocationMode === 'flexible'
                    ? 'bg-[#191C1F] text-white'
                    : 'text-[#5A6068] hover:text-[#191C1F]'
                }`}
              >
                Flexible Mode (%)
              </button>
              <button
                type="button"
                onClick={() => setAllocationMode('fixed')}
                className={`px-5 py-2 text-[13px] font-semibold transition-colors cursor-pointer ${
                  allocationMode === 'fixed'
                    ? 'bg-[#191C1F] text-white'
                    : 'text-[#5A6068] hover:text-[#191C1F]'
                }`}
              >
                Fixed Mode (Locked GH₵)
              </button>
            </div>

            <div className="mt-5 flex items-center justify-center gap-3">
              {allocationMode === 'flexible' && (
                <button
                  type="button"
                  onClick={() => {
                    setCommitmentsWeight(30);
                    setEssentialsWeight(30);
                    setSavingsWeight(25);
                    setFlexibilityWeight(15);
                  }}
                  className="rounded-full bg-[#191C1F] px-6 py-2 text-[12.5px] font-semibold text-white hover:bg-[#2E3338] transition-colors cursor-pointer"
                >
                  Reset to Smart Split
                </button>
              )}
              <Link
                to="/commitments"
                className="rounded-full border border-[#191C1F]/25 px-6 py-2 text-[12.5px] font-semibold text-[#191C1F] hover:bg-[#F7F8FA] transition-colors"
              >
                Manage Commitments
              </Link>
            </div>
          </div>

          <div className="max-w-[960px] mx-auto mb-8">
            <CategoryBar
              values={
                allocationMode === 'flexible'
                  ? [commitmentsWeight, essentialsWeight, savingsWeight, flexibilityWeight]
                  : [
                      Math.round((allocatedCommitments / Math.max(1, parsedAmount)) * 100),
                      Math.round((allocatedEssentials / Math.max(1, parsedAmount)) * 100),
                      Math.round((allocatedSavings / Math.max(1, parsedAmount)) * 100),
                      Math.round((allocatedFlexibility / Math.max(1, parsedAmount)) * 100),
                    ]
              }
              labels={['Commitments', 'Essentials', 'Dry Season & Cover', 'Safe to Spend']}
              colors={['bg-[#0F2942]', 'bg-[#1D4ED8]', 'bg-[#60A5FA]', 'bg-[#059669]']}
            />
          </div>

          {/* 4 Minimal Allocation Cards (Sharp Rectangles) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {/* 1. Commitments */}
            <div className="rounded-none bg-[#F7F8FA] p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <i className="hgi-stroke hgi-calendar-03 text-xl text-[#191C1F]"></i>
                  {allocationMode === 'fixed' && (
                    <button
                      type="button"
                      onClick={() =>
                        setFixedPaidStatus((s) => ({ ...s, commitments: !s.commitments }))
                      }
                      className={`px-2.5 py-0.5 text-[11px] font-bold cursor-pointer ${
                        fixedPaidStatus.commitments
                          ? 'bg-[#ECFDF5] text-[#059669]'
                          : 'bg-[#191C1F] text-white'
                      }`}
                    >
                      {fixedPaidStatus.commitments ? 'Paid' : 'Locked'}
                    </button>
                  )}
                </div>
                <h3 className="mt-4 font-display text-[19px] font-bold text-[#191C1F]">
                  Rent &amp; Commitments
                </h3>
                <div className="mt-1 font-display text-[26px] font-bold text-[#191C1F] tabular-nums">
                  GH₵ {allocatedCommitments.toLocaleString()}
                </div>
                <p className="mt-1 text-[13px] text-[#5A6068]">
                  {allocationMode === 'flexible'
                    ? `${commitmentsWeight}% reserved for rent & obligations.`
                    : 'Fixed amount locked until bill is paid.'}
                </p>
              </div>

              {allocationMode === 'flexible' ? (
                <input
                  type="range"
                  min="10"
                  max="60"
                  value={commitmentsWeight}
                  onChange={(e) => setCommitmentsWeight(parseInt(e.target.value, 10))}
                  className="mt-5 w-full accent-[#191C1F] cursor-pointer"
                />
              ) : (
                <input
                  type="number"
                  value={fixedAmounts.commitments}
                  onChange={(e) =>
                    setFixedAmounts((f) => ({
                      ...f,
                      commitments: Math.max(0, Number(e.target.value) || 0),
                    }))
                  }
                  className="mt-5 w-full rounded-none bg-white px-3 py-2 text-[14px] font-bold tabular-nums"
                />
              )}
            </div>

            {/* 2. Essentials */}
            <div className="rounded-none bg-[#F7F8FA] p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <i className="hgi-stroke hgi-home-01 text-xl text-[#191C1F]"></i>
                  {allocationMode === 'fixed' && (
                    <button
                      type="button"
                      onClick={() =>
                        setFixedPaidStatus((s) => ({ ...s, essentials: !s.essentials }))
                      }
                      className={`px-2.5 py-0.5 text-[11px] font-bold cursor-pointer ${
                        fixedPaidStatus.essentials
                          ? 'bg-[#ECFDF5] text-[#059669]'
                          : 'bg-[#191C1F] text-white'
                      }`}
                    >
                      {fixedPaidStatus.essentials ? 'Paid' : 'Locked'}
                    </button>
                  )}
                </div>
                <h3 className="mt-4 font-display text-[19px] font-bold text-[#191C1F]">
                  Food &amp; Transport
                </h3>
                <div className="mt-1 font-display text-[26px] font-bold text-[#191C1F] tabular-nums">
                  GH₵ {allocatedEssentials.toLocaleString()}
                </div>
                <p className="mt-1 text-[13px] text-[#5A6068]">
                  {allocationMode === 'flexible'
                    ? `${essentialsWeight}% for daily food, trotro/fuel & data.`
                    : 'Fixed living allowance locked.'}
                </p>
              </div>

              {allocationMode === 'flexible' ? (
                <input
                  type="range"
                  min="10"
                  max="60"
                  value={essentialsWeight}
                  onChange={(e) => setEssentialsWeight(parseInt(e.target.value, 10))}
                  className="mt-5 w-full accent-[#191C1F] cursor-pointer"
                />
              ) : (
                <input
                  type="number"
                  value={fixedAmounts.essentials}
                  onChange={(e) =>
                    setFixedAmounts((f) => ({
                      ...f,
                      essentials: Math.max(0, Number(e.target.value) || 0),
                    }))
                  }
                  className="mt-5 w-full rounded-none bg-white px-3 py-2 text-[14px] font-bold tabular-nums"
                />
              )}
            </div>

            {/* 3. Dry Season & Old Mutual Cover */}
            <div className="rounded-none bg-[#F0F4FA] p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <i className="hgi-stroke hgi-shield-01 text-xl text-[#1D4ED8]"></i>
                  {allocationMode === 'fixed' && (
                    <button
                      type="button"
                      onClick={() =>
                        setFixedPaidStatus((s) => ({ ...s, savings: !s.savings }))
                      }
                      className={`px-2.5 py-0.5 text-[11px] font-bold cursor-pointer ${
                        fixedPaidStatus.savings
                          ? 'bg-[#ECFDF5] text-[#059669]'
                          : 'bg-[#1D4ED8] text-white'
                      }`}
                    >
                      {fixedPaidStatus.savings ? 'Saved' : 'Locked'}
                    </button>
                  )}
                </div>
                <h3 className="mt-4 font-display text-[19px] font-bold text-[#0F2942]">
                  Dry Season &amp; Cover
                </h3>
                <div className="mt-1 font-display text-[26px] font-bold text-[#1D4ED8] tabular-nums">
                  GH₵ {allocatedSavings.toLocaleString()}
                </div>
                <p className="mt-1 text-[13px] text-[#3B5570]">
                  {allocationMode === 'flexible'
                    ? `${savingsWeight}% into Dry Season vault + Old Mutual cover.`
                    : 'Fixed savings & micro-cover transfer.'}
                </p>
              </div>

              {allocationMode === 'flexible' ? (
                <input
                  type="range"
                  min="5"
                  max="50"
                  value={savingsWeight}
                  onChange={(e) => setSavingsWeight(parseInt(e.target.value, 10))}
                  className="mt-5 w-full accent-[#1D4ED8] cursor-pointer"
                />
              ) : (
                <input
                  type="number"
                  value={fixedAmounts.savings}
                  onChange={(e) =>
                    setFixedAmounts((f) => ({
                      ...f,
                      savings: Math.max(0, Number(e.target.value) || 0),
                    }))
                  }
                  className="mt-5 w-full rounded-none bg-white px-3 py-2 text-[14px] font-bold tabular-nums"
                />
              )}
            </div>

            {/* 4. Safe-to-Spend / Flexibility */}
            <div className="rounded-none bg-[#ECFDF5] p-6 flex flex-col justify-between">
              <div>
                <i className="hgi-stroke hgi-sparkles text-xl text-[#059669]"></i>
                <h3 className="mt-4 font-display text-[19px] font-bold text-[#065F46]">
                  Discretionary Room
                </h3>
                <div className="mt-1 font-display text-[26px] font-bold text-[#059669] tabular-nums">
                  GH₵ {allocatedFlexibility.toLocaleString()}
                </div>
                <p className="mt-1 text-[13px] text-[#065F46]/80">
                  {allocationMode === 'flexible'
                    ? `${flexibilityWeight}% guilt-free spending room.`
                    : 'Remaining balance after all fixed locks.'}
                </p>
              </div>
              {allocationMode === 'flexible' ? (
                <input
                  type="range"
                  min="5"
                  max="40"
                  value={flexibilityWeight}
                  onChange={(e) => setFlexibilityWeight(parseInt(e.target.value, 10))}
                  className="mt-5 w-full accent-[#059669] cursor-pointer"
                />
              ) : (
                <div className="mt-5 text-[12px] font-semibold text-[#059669]">
                  Auto-calculated remainder
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Section 4: Freelancer Hub (Clients, Local Goals, Notes & Tax Bucket) */}
        <FreelancerHub
          clients={clients}
          onAddClient={handleAddClient}
          goals={goals}
          onFundGoal={handleFundGoal}
          onAddGoal={handleAddGoal}
          transactions={transactions}
          taxRate={taxRate}
          onChangeTaxRate={setTaxRate}
          businessExpensesTotal={businessExpensesTotal}
          taxReserveTotal={taxReserveTotal}
        />

        {/* Section 5: Top-Ruled Editorial Commitments Preview */}
        <section className="mx-auto w-full max-w-[1360px] px-6 sm:px-10 lg:px-16 pb-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="font-display text-[28px] sm:text-[36px] font-bold tracking-[-0.03em] text-[#191C1F]">
                Priority obligations queue
              </h2>
              <p className="text-[15px] text-[#5A6068] mt-1">
                Commitments ordered strictly by nearest due date.
              </p>
            </div>
            <Link
              to="/commitments"
              className="inline-flex items-center gap-2 text-[14px] font-semibold text-[#1D4ED8] hover:underline"
            >
              <span>View full obligations ledger</span>
              <i className="hgi-stroke hgi-arrow-right-01 text-base leading-none"></i>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {commitments.map((c) => (
              <div key={c.id} className="border-t border-neutral-300 pt-5">
                <div className="flex items-center justify-between text-[12px] font-semibold text-[#5A6068]">
                  <span>{c.dueDate}</span>
                  <span
                    className={
                      c.status === 'Covered' ? 'text-[#1D4ED8]' : 'text-[#5A6068]'
                    }
                  >
                    {c.status}
                  </span>
                </div>
                <h3 className="mt-3 font-display text-[20px] font-bold text-[#191C1F]">
                  {c.name}
                </h3>
                <div className="mt-2 font-sans text-[15px] font-semibold text-[#191C1F] tabular-nums">
                  GH₵ {c.amount.toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Section 6: Asymmetric Editorial Photo Split */}
        <section className="mx-auto w-full max-w-[1360px] px-6 sm:px-10 lg:px-16 pb-20">
          <div className="rounded-none bg-[#F7F8FA] p-8 sm:p-12 lg:p-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6">
              <h2 className="mt-3 font-display text-[32px] sm:text-[42px] font-bold leading-[1.06] tracking-[-0.03em] text-[#191C1F]">
                Built for creatives, traders, and independent earners.
              </h2>
              <p className="mt-4 font-sans text-[15px] sm:text-[16px] leading-[1.6] text-[#5A6068] max-w-[480px]">
                When your earnings fluctuate week to week, your protection should flex with you. Explore how Old Mutual micro-cover pairs with your allocation engine.
              </p>
              <div className="mt-7">
                <Link
                  to="/protection"
                  className="inline-flex items-center gap-2 rounded-full bg-[#191C1F] px-7 py-3 font-sans text-[14px] font-semibold text-white hover:bg-[#2E3338] transition-colors"
                >
                  <span>Explore Everyday Protection</span>
                  <i className="hgi-stroke hgi-arrow-right-01 text-base leading-none"></i>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-none aspect-[16/10] w-full bg-white">
                <img
                  src={creativeBgImg}
                  alt="Creative studio workspace"
                  className="h-full w-full object-cover object-center"
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
