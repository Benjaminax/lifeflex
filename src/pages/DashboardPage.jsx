import { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import Loader from '../components/Loader.jsx';
import { AreaChart } from '../components/tremor/AreaChart.jsx';
import { ProgressBar } from '../components/tremor/ProgressBar.jsx';
import { CategoryBar } from '../components/tremor/CategoryBar.jsx';
import creativeBgImg from '../assets/creative-bg.jpg';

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
  { label: 'Makola Trade Day', amount: '1850', source: 'Weekly Trade Sales' },
  { label: 'Brand Campaign', amount: '4800', source: 'Creative Retainer' },
  { label: 'Quarterly Bonus', amount: '6400', source: 'Commission Payout' },
];

export default function DashboardPage() {
  const [incomes, setIncomes] = useState(INITIAL_INCOMES);
  const [commitments] = useState(INITIAL_COMMITMENTS);

  // Form State
  const [newAmount, setNewAmount] = useState('4800');
  const [newSource, setNewSource] = useState('Freelance Project');
  const [newDate, setNewDate] = useState('Today');

  // Sliders (% weights)
  const [commitmentsWeight, setCommitmentsWeight] = useState(30);
  const [essentialsWeight, setEssentialsWeight] = useState(30);
  const [savingsWeight, setSavingsWeight] = useState(25);
  const [flexibilityWeight, setFlexibilityWeight] = useState(15);
  const [isCalculating, setIsCalculating] = useState(false);

  const parsedAmount = Math.max(0, parseFloat(newAmount) || 0);

  // Calculations based on 3-step allocation engine
  const allocatedCommitments = Math.round(parsedAmount * (commitmentsWeight / 100));
  const allocatedEssentials = Math.round(parsedAmount * (essentialsWeight / 100));
  const allocatedSavings = Math.round(parsedAmount * (savingsWeight / 100));
  const allocatedFlexibility = Math.round(parsedAmount * (flexibilityWeight / 100));

  // Volatility metrics
  const totalAmount = incomes.reduce((acc, curr) => acc + curr.amount, 0);
  const averageMonth = Math.round(totalAmount / incomes.length);
  const lowestMonth = Math.min(...incomes.map((i) => i.amount));
  const highestMonth = Math.max(...incomes.map((i) => i.amount));
  const currentInflow = incomes[incomes.length - 1].amount;
  const isGoodMonth = currentInflow >= averageMonth;

  const handleLogIncome = (e) => {
    e.preventDefault();
    if (!parsedAmount) return;
    setIsCalculating(true);

    setTimeout(() => {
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
      setIsCalculating(false);
    }, 550);
  };

  return (
    <div className="min-h-screen w-full bg-white text-[#191C1F] flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 w-full">
        {/* Section 1: Editorial Header & 4 Tonal KPI Cards */}
        <section className="mx-auto w-full max-w-[1360px] px-6 sm:px-10 lg:px-16 pt-12 sm:pt-16 pb-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-10">
            <div className="max-w-[740px]">
              <h1 className="mt-3 font-display text-[38px] sm:text-[52px] lg:text-[60px] font-bold leading-[1.04] tracking-[-0.03em] text-[#191C1F]">
                Your income arrives in waves. Your plan adapts instantly.
              </h1>
              <p className="mt-4 font-sans text-[16px] sm:text-[18px] leading-[1.55] text-[#5A6068] max-w-[600px]">
                Log every cash-flow event as it lands. LifeFlex weighs obligations due soonest, baseline living, and your Old Mutual protection buffer automatically.
              </p>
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

          {/* 4 Minimal Tonal KPI Cards (Revolut Reference Style) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            <div className="rounded-[24px] bg-[#F7F8FA] p-6 sm:p-7 flex flex-col justify-between min-h-[156px]">
              <span className="text-[13px] font-medium text-[#5A6068]">
                6-month average inflow
              </span>
              <div>
                <div className="font-display text-[32px] font-bold tracking-[-0.02em] text-[#191C1F] tabular-nums">
                  GH₵ {averageMonth.toLocaleString()}
                </div>
                <span className="text-[12px] text-[#7A8189] mt-1 block">
                  Rolling baseline reference
                </span>
              </div>
            </div>

            <div className="rounded-[24px] bg-[#F7F8FA] p-6 sm:p-7 flex flex-col justify-between min-h-[156px]">
              <span className="text-[13px] font-medium text-[#5A6068]">
                Lowest lean month
              </span>
              <div>
                <div className="font-display text-[32px] font-bold tracking-[-0.02em] text-[#191C1F] tabular-nums">
                  GH₵ {lowestMonth.toLocaleString()}
                </div>
                <span className="text-[12px] text-[#7A8189] mt-1 block">
                  Survival floor benchmark
                </span>
              </div>
            </div>

            <div className="rounded-[24px] bg-[#F7F8FA] p-6 sm:p-7 flex flex-col justify-between min-h-[156px]">
              <span className="text-[13px] font-medium text-[#5A6068]">
                Peak surplus period
              </span>
              <div>
                <div className="font-display text-[32px] font-bold tracking-[-0.02em] text-[#1D4ED8] tabular-nums">
                  GH₵ {highestMonth.toLocaleString()}
                </div>
                <span className="text-[12px] text-[#7A8189] mt-1 block">
                  Buffer-weighted month
                </span>
              </div>
            </div>

            <div className="rounded-[24px] bg-[#F0F4FA] p-6 sm:p-7 flex flex-col justify-between min-h-[156px]">
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-medium text-[#0F2942]">
                  Old Mutual buffer vault
                </span>
                <span className="text-[12px] font-bold text-[#1D4ED8]">69%</span>
              </div>
              <div>
                <div className="font-display text-[32px] font-bold tracking-[-0.02em] text-[#0F2942] tabular-nums mb-2">
                  GH₵ 3,450
                </div>
                <ProgressBar value={3450} max={5000} color="bg-[#1D4ED8]" />
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Asymmetric Split — Volatility Chart + Event Logger */}
        <section className="mx-auto w-full max-w-[1360px] px-6 sm:px-10 lg:px-16 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            {/* Left 7 Cols: 6-Month Income History Chart */}
            <div className="lg:col-span-7 rounded-[28px] bg-[#F7F8FA] p-7 sm:p-9 flex flex-col justify-between">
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

            {/* Right 5 Cols: Log Income Event */}
            <div className="lg:col-span-5 rounded-[28px] bg-[#F0F4FA] p-7 sm:p-9 flex flex-col justify-between">
              <div>
                <h2 className="font-display text-[24px] sm:text-[28px] font-bold tracking-[-0.02em] text-[#191C1F]">
                  Log an income event
                </h2>
                <p className="text-[14px] text-[#5A6068] mt-1.5 mb-5">
                  Try a preset or enter a custom payout to recalculate your split.
                </p>

                {/* Quick Presets */}
                <div className="flex flex-wrap gap-2 mb-5">
                  {QUICK_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setNewAmount(preset.amount);
                        setNewSource(preset.source);
                      }}
                      className="rounded-full bg-white px-3 py-1.5 text-[12px] font-medium text-[#191C1F] hover:bg-[#191C1F] hover:text-white transition-colors cursor-pointer"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <form onSubmit={handleLogIncome} className="flex flex-col gap-4">
                  <div>
                    <label className="text-[12px] font-semibold text-[#5A6068] block mb-1.5">
                      Amount Received (GH₵)
                    </label>
                    <input
                      type="number"
                      value={newAmount}
                      onChange={(e) => setNewAmount(e.target.value)}
                      className="w-full rounded-2xl bg-white px-4 py-3 text-[#191C1F] font-display font-bold text-[20px] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                      placeholder="4800"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[12px] font-semibold text-[#5A6068] block mb-1.5">
                        Source
                      </label>
                      <input
                        type="text"
                        value={newSource}
                        onChange={(e) => setNewSource(e.target.value)}
                        className="w-full rounded-2xl bg-white px-4 py-2.5 text-[14px] text-[#191C1F] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-[12px] font-semibold text-[#5A6068] block mb-1.5">
                        Date
                      </label>
                      <input
                        type="text"
                        value={newDate}
                        onChange={(e) => setNewDate(e.target.value)}
                        className="w-full rounded-2xl bg-white px-4 py-2.5 text-[14px] text-[#191C1F] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isCalculating}
                    className="mt-2 w-full rounded-full bg-[#191C1F] text-white font-semibold py-3.5 text-[14px] transition-colors hover:bg-[#2E3338] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isCalculating ? (
                      <>
                        <Loader size={18} color="#ffffff" speed="0.7s" />
                        <span>Recalculating Waterfall...</span>
                      </>
                    ) : (
                      <span>Calculate Event Plan</span>
                    )}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Centered Editorial Waterfall Sliders (Revolut Image 6 Rhythm) */}
        <section className="mx-auto w-full max-w-[1360px] px-6 sm:px-10 lg:px-16 py-14 sm:py-20">
          <div className="text-center max-w-[700px] mx-auto mb-10">
            <h2 className="font-display text-[32px] sm:text-[44px] font-bold tracking-[-0.03em] leading-[1.08] text-[#191C1F]">
              Where your GH₵ {parsedAmount.toLocaleString()} goes
            </h2>
            <p className="mt-3 text-[15px] sm:text-[17px] text-[#5A6068]">
              Adjust priorities transparently. Commitments due soonest are always protected before discretionary room.
            </p>
            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setCommitmentsWeight(30);
                  setEssentialsWeight(30);
                  setSavingsWeight(25);
                  setFlexibilityWeight(15);
                }}
                className="rounded-full bg-[#191C1F] px-6 py-2.5 text-[13px] font-semibold text-white hover:bg-[#2E3338] transition-colors cursor-pointer"
              >
                Reset to Smart Split
              </button>
              <Link
                to="/commitments"
                className="rounded-full border border-[#191C1F]/25 px-6 py-2.5 text-[13px] font-semibold text-[#191C1F] hover:bg-[#F7F8FA] transition-colors"
              >
                Manage Commitments
              </Link>
            </div>
          </div>

          <div className="max-w-[960px] mx-auto mb-8">
            <CategoryBar
              values={[commitmentsWeight, essentialsWeight, savingsWeight, flexibilityWeight]}
              labels={['Commitments', 'Essentials', 'Savings & Cover', 'Flexibility']}
              colors={['bg-[#0F2942]', 'bg-[#1D4ED8]', 'bg-[#60A5FA]', 'bg-[#CBD5E1]']}
            />
          </div>

          {/* 4 Minimal Allocation Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            <div className="rounded-[24px] bg-[#F7F8FA] p-6 flex flex-col justify-between">
              <div>
                <i className="hgi-stroke hgi-calendar-03 text-xl text-[#191C1F]"></i>
                <h3 className="mt-4 font-display text-[19px] font-bold text-[#191C1F]">
                  Commitments
                </h3>
                <div className="mt-1 font-display text-[26px] font-bold text-[#191C1F] tabular-nums">
                  GH₵ {allocatedCommitments.toLocaleString()}
                </div>
                <p className="mt-1 text-[13px] text-[#5A6068]">
                  {commitmentsWeight}% reserved for rent &amp; obligations due soonest.
                </p>
              </div>
              <input
                type="range"
                min="10"
                max="60"
                value={commitmentsWeight}
                onChange={(e) => setCommitmentsWeight(parseInt(e.target.value, 10))}
                className="mt-5 w-full accent-[#191C1F] cursor-pointer"
              />
            </div>

            <div className="rounded-[24px] bg-[#F7F8FA] p-6 flex flex-col justify-between">
              <div>
                <i className="hgi-stroke hgi-home-01 text-xl text-[#191C1F]"></i>
                <h3 className="mt-4 font-display text-[19px] font-bold text-[#191C1F]">
                  Essentials
                </h3>
                <div className="mt-1 font-display text-[26px] font-bold text-[#191C1F] tabular-nums">
                  GH₵ {allocatedEssentials.toLocaleString()}
                </div>
                <p className="mt-1 text-[13px] text-[#5A6068]">
                  {essentialsWeight}% for daily food, transport, and utilities.
                </p>
              </div>
              <input
                type="range"
                min="10"
                max="60"
                value={essentialsWeight}
                onChange={(e) => setEssentialsWeight(parseInt(e.target.value, 10))}
                className="mt-5 w-full accent-[#191C1F] cursor-pointer"
              />
            </div>

            <div className="rounded-[24px] bg-[#F0F4FA] p-6 flex flex-col justify-between">
              <div>
                <i className="hgi-stroke hgi-shield-01 text-xl text-[#1D4ED8]"></i>
                <h3 className="mt-4 font-display text-[19px] font-bold text-[#0F2942]">
                  Savings &amp; Cover
                </h3>
                <div className="mt-1 font-display text-[26px] font-bold text-[#1D4ED8] tabular-nums">
                  GH₵ {allocatedSavings.toLocaleString()}
                </div>
                <p className="mt-1 text-[13px] text-[#3B5570]">
                  {savingsWeight}% into buffer vault + Old Mutual micro-cover.
                </p>
              </div>
              <input
                type="range"
                min="5"
                max="50"
                value={savingsWeight}
                onChange={(e) => setSavingsWeight(parseInt(e.target.value, 10))}
                className="mt-5 w-full accent-[#1D4ED8] cursor-pointer"
              />
            </div>

            <div className="rounded-[24px] bg-[#F7F8FA] p-6 flex flex-col justify-between">
              <div>
                <i className="hgi-stroke hgi-sparkles text-xl text-[#191C1F]"></i>
                <h3 className="mt-4 font-display text-[19px] font-bold text-[#191C1F]">
                  Flexibility
                </h3>
                <div className="mt-1 font-display text-[26px] font-bold text-[#191C1F] tabular-nums">
                  GH₵ {allocatedFlexibility.toLocaleString()}
                </div>
                <p className="mt-1 text-[13px] text-[#5A6068]">
                  {flexibilityWeight}% guilt-free discretionary spending room.
                </p>
              </div>
              <input
                type="range"
                min="5"
                max="40"
                value={flexibilityWeight}
                onChange={(e) => setFlexibilityWeight(parseInt(e.target.value, 10))}
                className="mt-5 w-full accent-[#191C1F] cursor-pointer"
              />
            </div>
          </div>
        </section>

        {/* Section 4: Top-Ruled Editorial Commitments Preview (Revolut Image 3 Rhythm) */}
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

        {/* Section 5: Asymmetric Editorial Photo Split (Revolut Image 4 Pattern) */}
        <section className="mx-auto w-full max-w-[1360px] px-6 sm:px-10 lg:px-16 pb-20">
          <div className="rounded-[28px] bg-[#F7F8FA] p-8 sm:p-12 lg:p-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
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
              <div className="overflow-hidden rounded-[22px] aspect-[16/10] w-full bg-white">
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
