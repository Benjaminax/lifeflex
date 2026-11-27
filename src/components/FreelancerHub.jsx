import { useState } from 'react';
import { ProgressBar } from './tremor/ProgressBar.jsx';

export default function FreelancerHub({
  clients,
  onAddClient,
  goals,
  onFundGoal,
  onAddGoal,
  transactions,
  taxRate,
  onChangeTaxRate,
  businessExpensesTotal,
  taxReserveTotal,
}) {
  const [activeTab, setActiveTab] = useState('clients');
  const [newClientName, setNewClientName] = useState('');
  const [newGoalName, setNewGoalName] = useState('');
  const [newGoalTarget, setNewGoalTarget] = useState('');
  const [txFilter, setTxFilter] = useState('all');

  const handleCreateClient = (e) => {
    e.preventDefault();
    if (!newClientName.trim()) return;
    onAddClient(newClientName.trim());
    setNewClientName('');
  };

  const handleCreateGoal = (e) => {
    e.preventDefault();
    const target = parseFloat(newGoalTarget);
    if (!newGoalName.trim() || !target || target <= 0) return;
    onAddGoal(newGoalName.trim(), target);
    setNewGoalName('');
    setNewGoalTarget('');
  };

  const filteredTx = transactions.filter((t) => {
    if (txFilter === 'business') return t.type === 'expense' && t.isBusinessExpense;
    if (txFilter === 'income') return t.type === 'income';
    return true;
  });

  return (
    <section className="mx-auto w-full max-w-[1360px] px-6 sm:px-10 lg:px-16 pb-16">
      {/* Header + Tab Switcher */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <h2 className="font-display text-[28px] sm:text-[36px] font-bold tracking-[-0.03em] text-[#191C1F]">
            Freelancer Operations
          </h2>
          <p className="text-[15px] text-[#5A6068] mt-1">
            Track client profitability, local goals, business expenses, and transaction notes.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'clients', label: `Clients (${clients.length})` },
            { id: 'goals', label: `Local Goals (${goals.length})` },
            { id: 'ledger', label: `Notes & Tax (${transactions.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-2.5 text-[13px] font-semibold transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#191C1F] text-white'
                  : 'bg-[#F7F8FA] text-[#5A6068] hover:text-[#191C1F]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: Client & Invoice Tracker */}
      {activeTab === 'clients' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {clients.map((client) => (
              <div
                key={client.id}
                className="rounded-none bg-[#F7F8FA] p-6 flex flex-col justify-between border-t-2 border-[#191C1F]"
              >
                <div>
                  <div className="flex items-center justify-between text-[12px] font-semibold text-[#5A6068]">
                    <span>{client.paymentsCount} payments</span>
                    <span>Last: {client.lastPaid}</span>
                  </div>
                  <h3 className="mt-2 font-display text-[20px] font-bold text-[#191C1F]">
                    {client.name}
                  </h3>
                  <p className="mt-2 text-[14px] text-[#5A6068]">
                    <strong className="text-[#191C1F]">{client.name}</strong> has paid you{' '}
                    <span className="font-bold text-[#1D4ED8] tabular-nums">
                      GH₵ {client.totalPaid.toLocaleString()}
                    </span>{' '}
                    this month.
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4 rounded-none bg-[#F0F4FA] p-6 flex flex-col justify-between">
            <div>
              <h3 className="font-display text-[20px] font-bold text-[#191C1F]">
                Add a client
              </h3>
              <p className="mt-1 text-[13px] text-[#5A6068]">
                Tag incoming MoMo or bank payments to see which clients drive your income.
              </p>
              <form onSubmit={handleCreateClient} className="mt-5 flex flex-col gap-3">
                <input
                  type="text"
                  value={newClientName}
                  onChange={(e) => setNewClientName(e.target.value)}
                  placeholder="e.g. Studio X Accra"
                  className="w-full rounded-none bg-white px-4 py-2.5 text-[14px] text-[#191C1F] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                  required
                />
                <button
                  type="submit"
                  className="w-full bg-[#191C1F] text-white font-semibold py-2.5 text-[13px] hover:bg-[#2E3338] transition-colors cursor-pointer"
                >
                  Save Client
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Local Goals (New Laptop, Shop Rent, Detty December) */}
      {activeTab === 'goals' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {goals.map((goal) => {
              const pct = Math.min(100, Math.round((goal.saved / goal.target) * 100));
              return (
                <div
                  key={goal.id}
                  className="rounded-none bg-[#F7F8FA] p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between text-[12px] font-semibold text-[#5A6068]">
                      <span>{goal.category}</span>
                      <span className="text-[#1D4ED8] font-bold">{pct}%</span>
                    </div>
                    <h3 className="mt-2 font-display text-[19px] font-bold text-[#191C1F]">
                      {goal.name}
                    </h3>
                    <div className="mt-3 font-display text-[22px] font-bold text-[#191C1F] tabular-nums">
                      GH₵ {goal.saved.toLocaleString()}
                      <span className="text-[13px] font-normal text-[#7A8189]">
                        {' '}
                        / {goal.target.toLocaleString()}
                      </span>
                    </div>
                    <div className="mt-3">
                      <ProgressBar value={goal.saved} max={goal.target} color="bg-[#1D4ED8]" />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onFundGoal(goal.id, 100)}
                    className="mt-5 w-full bg-white border border-neutral-300 py-2 text-[12.5px] font-semibold text-[#191C1F] hover:bg-[#191C1F] hover:text-white transition-colors cursor-pointer"
                  >
                    + Allocate GH₵ 100
                  </button>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-4 rounded-none bg-[#F0F4FA] p-6">
            <h3 className="font-display text-[20px] font-bold text-[#191C1F]">
              Set a local goal
            </h3>
            <p className="mt-1 text-[13px] text-[#5A6068]">
              Create a target for gear, shop rent, or seasonal funds.
            </p>
            <form onSubmit={handleCreateGoal} className="mt-4 flex flex-col gap-3">
              <input
                type="text"
                value={newGoalName}
                onChange={(e) => setNewGoalName(e.target.value)}
                placeholder="e.g. Ring Light & Mic"
                className="w-full rounded-none bg-white px-4 py-2.5 text-[14px] text-[#191C1F] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                required
              />
              <input
                type="number"
                value={newGoalTarget}
                onChange={(e) => setNewGoalTarget(e.target.value)}
                placeholder="Target (GH₵)"
                className="w-full rounded-none bg-white px-4 py-2.5 text-[14px] text-[#191C1F] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                required
              />
              <button
                type="submit"
                className="w-full bg-[#191C1F] text-white font-semibold py-2.5 text-[13px] hover:bg-[#2E3338] transition-colors cursor-pointer"
              >
                Add Goal
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TAB 3: Transaction Notes & Tax / Business Expense Bucket */}
      {activeTab === 'ledger' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 rounded-none bg-[#F7F8FA] p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <h3 className="font-display text-[20px] font-bold text-[#191C1F]">
                Recent Notes &amp; Activity
              </h3>
              <div className="flex gap-2">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'income', label: 'Income' },
                  { id: 'business', label: 'Business Expenses' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setTxFilter(f.id)}
                    className={`px-3 py-1 text-[12px] font-semibold cursor-pointer ${
                      txFilter === f.id
                        ? 'bg-[#191C1F] text-white'
                        : 'bg-white text-[#5A6068] hover:text-[#191C1F]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="divide-y divide-neutral-200">
              {filteredTx.map((tx) => (
                <div
                  key={tx.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-[14px] text-[#191C1F]">
                        {tx.note || tx.source}
                      </span>
                      {tx.isBusinessExpense && (
                        <span className="bg-[#0F2942] text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5">
                          Business Expense
                        </span>
                      )}
                      {tx.client && (
                        <span className="bg-white text-[#1D4ED8] text-[11px] font-semibold px-2 py-0.5">
                          {tx.client}
                        </span>
                      )}
                    </div>
                    <span className="text-[12px] text-[#7A8189]">
                      {tx.source} · {tx.date}
                    </span>
                  </div>
                  <div
                    className={`font-display text-[17px] font-bold tabular-nums ${
                      tx.type === 'income' ? 'text-[#059669]' : 'text-[#191C1F]'
                    }`}
                  >
                    {tx.type === 'income' ? '+' : '-'} GH₵ {tx.amount.toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Tax & Business Expense Summary */}
          <div className="lg:col-span-4 rounded-none bg-[#F0F4FA] p-6 flex flex-col justify-between">
            <div>
              <h3 className="font-display text-[20px] font-bold text-[#0F2942]">
                Tax &amp; Business Bucket
              </h3>
              <p className="mt-1 text-[13px] text-[#3B5570]">
                Separate business costs (data, fuel, software) from personal spending and auto-reserve for tax.
              </p>

              <div className="mt-5 space-y-3 border-t border-blue-200/70 pt-4">
                <div className="flex justify-between text-[14px]">
                  <span className="text-[#3B5570]">Logged Business Expenses</span>
                  <span className="font-bold text-[#191C1F] tabular-nums">
                    GH₵ {businessExpensesTotal.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-[14px]">
                  <span className="text-[#3B5570]">Tax Set-Aside ({taxRate}%)</span>
                  <span className="font-bold text-[#1D4ED8] tabular-nums">
                    GH₵ {taxReserveTotal.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-blue-200/70">
              <div className="flex justify-between text-[12px] font-semibold text-[#0F2942] mb-1.5">
                <span>Auto Tax Set-Aside Rate</span>
                <span>{taxRate}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="20"
                value={taxRate}
                onChange={(e) => onChangeTaxRate(parseInt(e.target.value, 10))}
                className="w-full accent-[#1D4ED8] cursor-pointer"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
