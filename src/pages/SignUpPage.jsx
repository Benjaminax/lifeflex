import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthShell from '../components/AuthShell.jsx';
import BackButton from '../components/BackButton.jsx';
import SocialAuthButtons from '../components/SocialAuthButtons.jsx';

const STEPS = ['Your details', 'Income profile', 'Monthly bills'];
const fieldClassName =
  'w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 text-[14px] text-[#191C1F] outline-none transition focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15';
const labelClassName = 'mb-1.5 block text-[13px] font-semibold text-[#191C1F]';

export default function SignUpPage() {
  const navigate = useNavigate();
  const nextBillId = useRef(0);
  const [step, setStep] = useState(0);
  const [account, setAccount] = useState({ name: '', email: '', password: '' });
  const [income, setIncome] = useState({
    occupation: '',
    averageIncome: '',
    frequency: 'irregular',
    source: '',
  });
  const [monthlyPlan, setMonthlyPlan] = useState({
    essentialsBudget: '',
    savingsTarget: '',
    businessExpenses: '',
    taxReserveRate: '5',
  });
  const [bills, setBills] = useState([]);

  const updateAccount = (field) => (event) =>
    setAccount((previous) => ({ ...previous, [field]: event.target.value }));
  const updateIncome = (field) => (event) =>
    setIncome((previous) => ({ ...previous, [field]: event.target.value }));
  const updateMonthlyPlan = (field) => (event) =>
    setMonthlyPlan((previous) => ({ ...previous, [field]: event.target.value }));

  const addBill = () => {
    setBills((previous) => [
      ...previous,
      { id: nextBillId.current++, name: '', amount: '', dueDay: '' },
    ]);
  };

  const updateBill = (id, field, value) => {
    setBills((previous) =>
      previous.map((bill) => (bill.id === id ? { ...bill, [field]: value } : bill))
    );
  };

  const completeDemoSignup = (method) => {
    navigate('/dashboard', {
      state: {
        demoMode: true,
        demoAuthMethod: method,
        demoProfile: {
          name: account.name.trim(),
          email: account.email.trim(),
          occupation: income.occupation.trim(),
          averageIncome: Number(income.averageIncome),
          frequency: income.frequency,
          source: income.source.trim(),
          essentialsBudget: Number(monthlyPlan.essentialsBudget) || 0,
          savingsTarget: Number(monthlyPlan.savingsTarget) || 0,
          businessExpenses: Number(monthlyPlan.businessExpenses) || 0,
          taxReserveRate: Number(monthlyPlan.taxReserveRate) || 0,
          bills: bills.map(({ name, amount, dueDay }) => ({
            name: name.trim(),
            amount: Number(amount),
            dueDay: dueDay ? Number(dueDay) : null,
          })),
        },
      },
    });
  };

  const handleStepSubmit = (event) => {
    event.preventDefault();
    if (step < STEPS.length - 1) {
      setStep((previous) => previous + 1);
      return;
    }
    completeDemoSignup('email');
  };

  const continueDemo = (method) => {
    navigate('/dashboard', { state: { demoMode: true, demoAuthMethod: method } });
  };

  return (
    <AuthShell>
      <div className="mx-auto w-full max-w-[620px]">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1D4ED8]">
          Set up your demo
        </p>
        <h2 className="mt-2 font-display text-[32px] font-bold tracking-[-0.03em] text-[#191C1F] sm:text-[38px]">
          Create your LifeFlex account
        </h2>
        <p className="mt-2 text-[14px] leading-relaxed text-[#5A6068]">
          Add a few details to see a dashboard shaped around how you earn and what you pay.
        </p>
        <p className="mt-2 text-[12px] leading-relaxed text-[#5A6068]">
          Demo only: phone verification and real account creation are not connected. Type your work in your own words; suggested costs stay editable.
        </p>

        <div className="mt-6 grid grid-cols-3 gap-2" aria-label="Signup progress">
          {STEPS.map((title, index) => (
            <div key={title} aria-current={step === index ? 'step' : undefined}>
              <div className={`h-1.5 rounded-full ${index <= step ? 'bg-[#1D4ED8]' : 'bg-neutral-200'}`} />
              <p className={`mt-2 text-[11px] font-semibold ${index === step ? 'text-[#191C1F]' : 'text-[#7A8189]'}`}>
                {index + 1}. {title}
              </p>
            </div>
          ))}
        </div>

        {step === 0 && (
          <div className="mt-6">
            <SocialAuthButtons onSelect={continueDemo} />
            <div className="my-5 flex items-center gap-4 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#7A8189]">
              <span className="h-px flex-1 bg-neutral-200" />
              or use email
              <span className="h-px flex-1 bg-neutral-200" />
            </div>
          </div>
        )}

        <form onSubmit={handleStepSubmit} className="mt-6 flex flex-col gap-4">
          {step === 0 && (
            <>
              <div>
                <label htmlFor="signup-name" className={labelClassName}>Full name</label>
                <input
                  id="signup-name"
                  name="name"
                  autoComplete="name"
                  value={account.name}
                  onChange={updateAccount('name')}
                  placeholder="Your name"
                  required
                  className={fieldClassName}
                />
              </div>
              <div>
                <label htmlFor="signup-email" className={labelClassName}>Email address</label>
                <input
                  id="signup-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={account.email}
                  onChange={updateAccount('email')}
                  placeholder="you@example.com"
                  required
                  className={fieldClassName}
                />
              </div>
              <div>
                <label htmlFor="signup-password" className={labelClassName}>Password</label>
                <input
                  id="signup-password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  value={account.password}
                  onChange={updateAccount('password')}
                  placeholder="Choose a password"
                  required
                  className={fieldClassName}
                />
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <div>
                <label htmlFor="occupation" className={labelClassName}>What work do you do?</label>
                <input
                  id="occupation"
                  name="occupation"
                  value={income.occupation}
                  onChange={updateIncome('occupation')}
                  placeholder="e.g. Uber driver in Accra, freelance designer"
                  required
                  className={fieldClassName}
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="average-income" className={labelClassName}>Average monthly income (GH₵)</label>
                  <input
                    id="average-income"
                    name="averageIncome"
                    type="number"
                    min="0"
                    step="any"
                    value={income.averageIncome}
                    onChange={updateIncome('averageIncome')}
                    placeholder="e.g. 4500"
                    required
                    className={fieldClassName}
                  />
                </div>
                <div>
                  <label htmlFor="income-frequency" className={labelClassName}>How often are you paid?</label>
                  <select
                    id="income-frequency"
                    name="frequency"
                    value={income.frequency}
                    onChange={updateIncome('frequency')}
                    className={fieldClassName}
                  >
                    <option value="irregular">Irregularly</option>
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="biweekly">Every two weeks</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="income-source" className={labelClassName}>Main income source <span className="font-normal text-[#7A8189]">(optional)</span></label>
                <input
                  id="income-source"
                  name="source"
                  value={income.source}
                  onChange={updateIncome('source')}
                  placeholder="e.g. client projects, stall sales"
                  className={fieldClassName}
                />
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="essentials-budget" className={labelClassName}>Monthly essentials budget (GH₵) <span className="font-normal text-[#7A8189]">(optional)</span></label>
                  <input
                    id="essentials-budget"
                    name="essentialsBudget"
                    type="number"
                    min="0"
                    step="any"
                    value={monthlyPlan.essentialsBudget}
                    onChange={updateMonthlyPlan('essentialsBudget')}
                    placeholder="Food, transport, data"
                    className={fieldClassName}
                  />
                </div>
                <div>
                  <label htmlFor="savings-target" className={labelClassName}>Monthly savings target (GH₵) <span className="font-normal text-[#7A8189]">(optional)</span></label>
                  <input
                    id="savings-target"
                    name="savingsTarget"
                    type="number"
                    min="0"
                    step="any"
                    value={monthlyPlan.savingsTarget}
                    onChange={updateMonthlyPlan('savingsTarget')}
                    placeholder="e.g. 500"
                    className={fieldClassName}
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="business-expenses" className={labelClassName}>Monthly business costs (GH₵) <span className="font-normal text-[#7A8189]">(optional)</span></label>
                  <input
                    id="business-expenses"
                    name="businessExpenses"
                    type="number"
                    min="0"
                    step="any"
                    value={monthlyPlan.businessExpenses}
                    onChange={updateMonthlyPlan('businessExpenses')}
                    placeholder="Data, fuel, software"
                    className={fieldClassName}
                  />
                </div>
                <div>
                  <label htmlFor="tax-reserve-rate" className={labelClassName}>Tax reserve (%) <span className="font-normal text-[#7A8189]">(optional)</span></label>
                  <input
                    id="tax-reserve-rate"
                    name="taxReserveRate"
                    type="number"
                    min="0"
                    max="100"
                    step="any"
                    value={monthlyPlan.taxReserveRate}
                    onChange={updateMonthlyPlan('taxReserveRate')}
                    className={fieldClassName}
                  />
                </div>
              </div>

              <div className="flex items-end justify-between gap-3">
                <div>
                  <h3 className="text-[14px] font-semibold text-[#191C1F]">Monthly bills</h3>
                  <p className="mt-1 text-[12px] leading-relaxed text-[#7A8189]">
                    Add recurring payments such as rent, utilities, school fees, or loans.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addBill}
                  className="shrink-0 rounded-full border border-[#1D4ED8]/25 px-3.5 py-2 text-[12px] font-semibold text-[#1D4ED8] transition-colors hover:bg-[#EFF6FF]"
                >
                  Add a bill
                </button>
              </div>

              {bills.length === 0 ? (
                <p className="rounded-xl bg-[#F7F8FA] px-4 py-3 text-[12px] text-[#5A6068]">
                  No bills added yet. You can skip this and add them later.
                </p>
              ) : (
                <div className="flex flex-col gap-3">
                  {bills.map((bill, index) => (
                    <fieldset key={bill.id} className="grid grid-cols-1 gap-3 rounded-xl border border-neutral-200 p-3 sm:grid-cols-[1.2fr_1fr_0.7fr_auto] sm:items-end">
                      <legend className="px-1 text-[11px] font-semibold text-[#7A8189]">Bill {index + 1}</legend>
                      <div>
                        <label htmlFor={`bill-name-${bill.id}`} className={labelClassName}>Bill name</label>
                        <input
                          id={`bill-name-${bill.id}`}
                          value={bill.name}
                          onChange={(event) => updateBill(bill.id, 'name', event.target.value)}
                          placeholder="e.g. Rent"
                          required
                          className={fieldClassName}
                        />
                      </div>
                      <div>
                        <label htmlFor={`bill-amount-${bill.id}`} className={labelClassName}>Amount (GH₵)</label>
                        <input
                          id={`bill-amount-${bill.id}`}
                          type="number"
                          min="0"
                          step="any"
                          value={bill.amount}
                          onChange={(event) => updateBill(bill.id, 'amount', event.target.value)}
                          placeholder="1200"
                          required
                          className={fieldClassName}
                        />
                      </div>
                      <div>
                        <label htmlFor={`bill-due-${bill.id}`} className={labelClassName}>Due day each month</label>
                        <input
                          id={`bill-due-${bill.id}`}
                          type="number"
                          min="1"
                          max="31"
                          value={bill.dueDay}
                          onChange={(event) => updateBill(bill.id, 'dueDay', event.target.value)}
                          placeholder="1–31"
                          className={fieldClassName}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => setBills((previous) => previous.filter((item) => item.id !== bill.id))}
                        aria-label={`Remove bill ${index + 1}`}
                        className="h-11 rounded-xl px-3 text-[12px] font-semibold text-[#7A8189] transition-colors hover:bg-red-50 hover:text-red-700 sm:mb-0.5"
                      >
                        Remove
                      </button>
                    </fieldset>
                  ))}
                </div>
              )}
            </>
          )}

          <div className="mt-2 flex items-center justify-between gap-3 border-t border-neutral-100 pt-4">
            {step > 0 ? (
              <BackButton onClick={() => setStep((previous) => previous - 1)} />
            ) : (
              <span className="text-[12px] text-[#7A8189]">Step 1 of 3</span>
            )}
            <button
              type="submit"
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#191C1F] px-6 text-[14px] font-semibold text-white transition-colors hover:bg-[#2E3338] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
            >
              {step === STEPS.length - 1 ? 'Finish setup' : 'Continue'}
            </button>
          </div>
        </form>

        <p className="mt-5 text-center text-[11px] leading-relaxed text-[#7A8189]">
          Demo only. No account is created, and your password is not saved.
        </p>
        <p className="mt-3 text-center text-[13px] text-[#5A6068]">
          Already have an account?{' '}
          <Link to="/sign-in" className="font-semibold text-[#1D4ED8] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
