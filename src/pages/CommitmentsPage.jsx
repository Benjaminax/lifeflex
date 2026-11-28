import { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import SearchInput from '../components/SearchInput.jsx';
import commissionBgImg from '../assets/commission-bg.jpg';

const ALL_COMMITMENTS = [
  { id: 1, name: 'Studio & Apartment Rent', category: 'Housing', amount: 1200, dueDate: '3rd of next month', priority: 'Critical', status: 'Covered', recurrence: 'Monthly' },
  { id: 2, name: 'High-Speed Internet & WiFi', category: 'Utilities', amount: 400, dueDate: '6th of next month', priority: 'High', status: 'Covered', recurrence: 'Monthly' },
  { id: 3, name: 'Tuition & School Fees', category: 'Education', amount: 950, dueDate: '18th of next month', priority: 'Medium', status: '75% Funded', recurrence: 'Termly' },
  { id: 4, name: 'Camera & Laptop Loan Repayment', category: 'Debt / Loan', amount: 500, dueDate: '24th of next month', priority: 'Medium', status: 'Pending', recurrence: 'Monthly' },
  { id: 5, name: 'Market Stall License / Transit', category: 'Business / Commute', amount: 250, dueDate: 'End of month', priority: 'Low', status: 'Pending', recurrence: 'Monthly' },
];

export default function CommitmentsPage() {
  const [commitments, setCommitments] = useState(ALL_COMMITMENTS);
  const [filter, setFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [newCategory, setNewCategory] = useState('Utilities');

  const filtered = commitments.filter((c) => {
    const matchesTab = filter === 'All' || c.status === filter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q);
    return matchesTab && matchesSearch;
  });
  const totalAmount = commitments.reduce((acc, c) => acc + c.amount, 0);
  const coveredAmount = commitments
    .filter((c) => c.status === 'Covered')
    .reduce((acc, c) => acc + c.amount, 0);

  const toggleStatus = (id) => {
    setCommitments((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status: item.status === 'Covered' ? 'Pending' : 'Covered' }
          : item
      )
    );
  };

  const handleAddObligation = (e) => {
    e.preventDefault();
    const parsed = parseFloat(newAmount);
    if (!newTitle.trim() || !parsed) return;
    setCommitments((prev) => [
      {
        id: Date.now(),
        name: newTitle.trim(),
        category: newCategory,
        amount: parsed,
        dueDate: '14th of next month',
        priority: 'Medium',
        status: 'Pending',
        recurrence: 'Monthly',
      },
      ...prev,
    ]);
    setNewTitle('');
    setNewAmount('');
    setShowAddForm(false);
  };

  return (
    <div className="min-h-screen w-full bg-white text-[#191C1F] flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 w-full">
        {/* Section 1: Soft Periwinkle Editorial Split (Revolut Image 5 Rhythm) */}
        <section className="w-full bg-[#F0F4FA]">
          <div className="mx-auto max-w-[1360px] px-6 sm:px-10 lg:px-16 py-14 sm:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7">
                <h1 className="mt-3 font-display text-[38px] sm:text-[52px] lg:text-[60px] font-bold leading-[1.04] tracking-[-0.03em] text-[#191C1F]">
                  Commitments due soonest come first.
                </h1>
                <p className="mt-4 font-sans text-[16px] sm:text-[18px] leading-[1.55] text-[#4E5358] max-w-[580px]">
                  Step 1 of the LifeFlex engine reserves cash for rent, utilities, and supplier terms due before your next expected payout — protecting essentials without rigid monthly schedules.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setShowAddForm((prev) => !prev)}
                    className="rounded-full bg-[#191C1F] px-7 py-3.5 font-sans text-[14px] font-semibold text-white hover:bg-[#2E3338] transition-colors cursor-pointer"
                  >
                    {showAddForm ? 'Close Form' : 'Add Obligation'}
                  </button>
                  <Link
                    to="/dashboard"
                    className="rounded-full border border-[#191C1F]/25 bg-white px-7 py-3.5 font-sans text-[14px] font-semibold text-[#191C1F] hover:bg-[#F7F8FA] transition-colors"
                  >
                    Open Volatility Engine
                  </Link>
                </div>
              </div>

              {/* Right 5 Cols: Architectural Visual + Stacked Metrics (Revolut Image 5 Pattern) */}
              <div className="lg:col-span-5 flex flex-col gap-4">
                <div className="overflow-hidden rounded-[24px] aspect-[16/9] w-full bg-white">
                  <img
                    src={commissionBgImg}
                    alt="Modern commercial architecture"
                    className="h-full w-full object-cover object-center"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-[20px] bg-white p-5">
                    <span className="text-[12px] font-medium text-[#5A6068]">Total registered</span>
                    <div className="mt-1 font-display text-[24px] sm:text-[26px] font-bold text-[#191C1F] tabular-nums">
                      GH₵ {totalAmount.toLocaleString()}
                    </div>
                  </div>
                  <div className="rounded-[20px] bg-white p-5">
                    <span className="text-[12px] font-medium text-[#1D4ED8]">Safeguarded today</span>
                    <div className="mt-1 font-display text-[24px] sm:text-[26px] font-bold text-[#0F2942] tabular-nums">
                      GH₵ {coveredAmount.toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Inline Add Obligation Drawer */}
            {showAddForm && (
              <form
                onSubmit={handleAddObligation}
                className="mt-10 rounded-[24px] bg-white p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-4 gap-4 items-end"
              >
                <div className="sm:col-span-2">
                  <label className="text-[12px] font-semibold text-[#5A6068] block mb-1.5">
                    Obligation Title
                  </label>
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g. Makola Stock Restock"
                    className="w-full rounded-2xl bg-[#F7F8FA] px-4 py-3 text-[14px] text-[#191C1F] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                    required
                  />
                </div>
                <div>
                  <label className="text-[12px] font-semibold text-[#5A6068] block mb-1.5">
                    Amount (GH₵)
                  </label>
                  <input
                    type="number"
                    value={newAmount}
                    onChange={(e) => setNewAmount(e.target.value)}
                    placeholder="600"
                    className="w-full rounded-2xl bg-[#F7F8FA] px-4 py-3 text-[14px] text-[#191C1F] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                    required
                  />
                </div>
                <div className="flex gap-2">
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full rounded-2xl bg-[#F7F8FA] px-3 py-3 text-[14px] text-[#191C1F] focus:outline-none"
                  >
                    <option value="Housing">Housing</option>
                    <option value="Utilities">Utilities</option>
                    <option value="Business">Business</option>
                    <option value="Education">Education</option>
                  </select>
                  <button
                    type="submit"
                    className="rounded-2xl bg-[#191C1F] px-5 py-3 text-[14px] font-semibold text-white hover:bg-[#2E3338] shrink-0 cursor-pointer"
                  >
                    Save
                  </button>
                </div>
              </form>
            )}
          </div>
        </section>

        {/* Section 2: 3-Column Top-Ruled Priority Timeline (Revolut Image 3 Exact Pattern) */}
        <section className="mx-auto max-w-[1360px] px-6 sm:px-10 lg:px-16 py-16 sm:py-20">
          <h2 className="text-center font-display text-[32px] sm:text-[44px] font-bold tracking-[-0.03em] text-[#191C1F] mb-14">
            Protected across every earning window
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <div className="border-t border-neutral-300 pt-5">
              <h3 className="font-display text-[22px] font-bold text-[#191C1F]">
                Days 1 – 7
              </h3>
              <ul className="mt-4 flex flex-col gap-2.5 text-[14px] leading-relaxed text-[#5A6068] list-disc pl-4">
                <li>Automatically locks funds from your very next income event.</li>
                <li>Covers Studio &amp; Apartment Rent (GH₵ 1,200) and Internet (GH₵ 400).</li>
                <li>Prevents late penalties during slow trade weeks.</li>
              </ul>
            </div>

            <div className="border-t border-neutral-300 pt-5">
              <h3 className="font-display text-[22px] font-bold text-[#191C1F]">
                Days 8 – 21
              </h3>
              <ul className="mt-4 flex flex-col gap-2.5 text-[14px] leading-relaxed text-[#5A6068] list-disc pl-4">
                <li>Builds partial reserves across multiple smaller mobile money inflows.</li>
                <li>Tuition &amp; School Fees currently 75% funded ahead of deadline.</li>
                <li>Adjusts reserve speed automatically when surplus income arrives.</li>
              </ul>
            </div>

            <div className="border-t border-neutral-300 pt-5">
              <h3 className="font-display text-[22px] font-bold text-[#191C1F]">
                Days 22 – 30
              </h3>
              <ul className="mt-4 flex flex-col gap-2.5 text-[14px] leading-relaxed text-[#5A6068] list-disc pl-4">
                <li>Queues equipment loan and stall license payments without starving daily cash.</li>
                <li>Sweeps excess above baseline into your Old Mutual emergency buffer.</li>
                <li>Zero rigid monthly debit orders or overdraft fees.</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Section 3: Interactive Ledger */}
        <section className="mx-auto max-w-[1360px] px-6 sm:px-10 lg:px-16 pb-20">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <h2 className="font-display text-[26px] sm:text-[32px] font-bold tracking-[-0.02em] text-[#191C1F]">
              Obligations ledger
            </h2>

            <div className="flex flex-wrap items-center gap-3">
              <SearchInput
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onClear={() => setSearchQuery('')}
                placeholder="Search obligations..."
              />
              <div className="flex flex-wrap items-center gap-2">
                {['All', 'Covered', '75% Funded', 'Pending'].map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setFilter(tab)}
                    className={`rounded-full px-4 py-1.5 text-[13px] font-semibold transition-colors cursor-pointer ${
                      filter === tab
                        ? 'bg-[#191C1F] text-white'
                        : 'bg-[#F7F8FA] text-[#5A6068] hover:text-[#191C1F]'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-[24px] bg-[#F7F8FA] p-6 sm:p-8 overflow-x-auto scrollbar-hidden">
            <table className="w-full text-left text-[14px] font-sans">
              <thead>
                <tr className="border-b border-neutral-200 text-[12px] font-semibold uppercase tracking-wider text-[#7A8189]">
                  <th className="pb-4">Obligation</th>
                  <th className="pb-4">Category</th>
                  <th className="pb-4">Amount</th>
                  <th className="pb-4">Due Timeline</th>
                  <th className="pb-4">Priority</th>
                  <th className="pb-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200/80">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-white/60 transition-colors">
                    <td className="py-4 font-semibold text-[#191C1F]">{item.name}</td>
                    <td className="py-4 text-[#5A6068] text-[13px]">{item.category}</td>
                    <td className="py-4 font-bold text-[#191C1F] tabular-nums">
                      GH₵ {item.amount.toLocaleString()}
                    </td>
                    <td className="py-4 text-[#5A6068] text-[13px]">{item.dueDate}</td>
                    <td className="py-4">
                      <span className="text-[12px] font-semibold text-[#5A6068]">
                        {item.priority}
                      </span>
                    </td>
                    <td className="py-4 text-right">
                      <button
                        type="button"
                        onClick={() => toggleStatus(item.id)}
                        title="Click to toggle status"
                        className={`rounded-full px-3.5 py-1 text-[12px] font-semibold transition-colors cursor-pointer ${
                          item.status === 'Covered'
                            ? 'bg-[#0F2942] text-white'
                            : item.status.includes('Funded')
                            ? 'bg-[#DBEAFE] text-[#1D4ED8]'
                            : 'bg-white text-[#5A6068] border border-neutral-200 hover:border-[#191C1F]'
                        }`}
                      >
                        {item.status}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
