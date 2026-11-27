import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import traderBgImg from '../assets/trader-bg.jpg';
import commissionBgImg from '../assets/commission-bg.jpg';

const PROTECTION_TIERS = [
  {
    id: 'buffer',
    icon: 'hgi-wallet-01',
    title: 'Emergency Buffer',
    rate: 'Auto-swept on surplus',
    description:
      'Captures extra liquidity during high-earning weeks so lean months never force debt.',
  },
  {
    id: 'medical',
    icon: 'hgi-hospital-01',
    title: 'Everyday Medical',
    rate: 'From 1.5% per event',
    description:
      'Outpatient clinic visits and pharmacy cover funded automatically when income lands.',
  },
  {
    id: 'continuity',
    icon: 'hgi-shield-01',
    title: 'Income Continuity',
    rate: 'From 2.0% per event',
    description:
      'Short-term cash replacement if illness or injury pauses your trade or freelance work.',
  },
  {
    id: 'family',
    icon: 'hgi-user-group',
    title: 'Family Shield',
    rate: 'Tailored micro-cover',
    description:
      'Low-barrier Old Mutual life & household protection with zero rigid monthly debit orders.',
  },
];

export default function ProtectionPage() {
  return (
    <div className="min-h-screen w-full bg-white text-[#191C1F] flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 w-full">
        {/* Section 1: Asymmetric Editorial Split (Revolut Image 4 Rhythm) */}
        <section className="mx-auto max-w-[1360px] px-6 sm:px-10 lg:px-16 py-14 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            <div className="lg:col-span-6">
              <h1 className="mt-3 font-display text-[40px] sm:text-[54px] lg:text-[62px] font-bold leading-[1.03] tracking-[-0.03em] text-[#191C1F]">
                Everyday protection built for irregular income.
              </h1>
              <p className="mt-5 font-sans text-[16px] sm:text-[18px] leading-[1.55] text-[#5A6068] max-w-[520px]">
                Traditional insurance fails freelancers and market traders because it demands fixed monthly debit orders. LifeFlex deducts micro-premiums only when you earn — turning volatile cash flows into lasting resilience.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href="#coverage-tiers"
                  className="rounded-full bg-[#191C1F] px-7 py-3.5 font-sans text-[14px] font-semibold text-white hover:bg-[#2E3338] transition-colors"
                >
                  Explore Coverage Tiers
                </a>
                <Link
                  to="/dashboard"
                  className="rounded-full border border-[#191C1F]/25 px-7 py-3.5 font-sans text-[14px] font-semibold text-[#191C1F] hover:bg-[#F7F8FA] transition-colors"
                >
                  Simulate in Engine
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-[28px] aspect-[4/4.5] max-h-[560px] w-full bg-[#F7F8FA]">
                <img
                  src={traderBgImg}
                  alt="Accra market entrepreneur protected by LifeFlex and Old Mutual"
                  className="h-full w-full object-cover object-center"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: 4-Column Protection Tiers (Revolut Image 6 Rhythm) */}
        <section
          id="coverage-tiers"
          className="mx-auto max-w-[1360px] px-6 sm:px-10 lg:px-16 py-14 sm:py-20"
        >
          <div className="text-center max-w-[680px] mx-auto mb-12">
            <h2 className="font-display text-[34px] sm:text-[46px] font-bold tracking-[-0.03em] leading-[1.06] text-[#191C1F]">
              Find your everyday shield
            </h2>
            <p className="mt-3 text-[15px] sm:text-[17px] text-[#5A6068]">
              Pay-as-you-earn protection layers that scale up in strong weeks and pause gently when work slows down.
            </p>
            <div className="mt-6 flex items-center justify-center gap-3">
              <Link
                to="/dashboard"
                className="rounded-full bg-[#191C1F] px-6 py-2.5 text-[13px] font-semibold text-white hover:bg-[#2E3338] transition-colors"
              >
                Activate Buffer
              </Link>
              <Link
                to="/commitments"
                className="rounded-full border border-[#191C1F]/25 px-6 py-2.5 text-[13px] font-semibold text-[#191C1F] hover:bg-[#F7F8FA] transition-colors"
              >
                View Commitments
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {PROTECTION_TIERS.map((tier) => (
              <div
                key={tier.id}
                className="rounded-[24px] bg-[#F7F8FA] p-7 flex flex-col justify-between min-h-[250px] hover:bg-[#F0F4FA] transition-colors"
              >
                <div>
                  <i className={`hgi-stroke ${tier.icon} text-2xl text-[#191C1F]`}></i>
                  <h3 className="mt-6 font-display text-[22px] font-bold tracking-[-0.02em] text-[#191C1F]">
                    {tier.title}
                  </h3>
                  <div className="mt-1.5 text-[13px] font-semibold text-[#1D4ED8]">
                    {tier.rate}
                  </div>
                </div>
                <p className="mt-4 text-[13.5px] leading-relaxed text-[#5A6068]">
                  {tier.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Section 3: Soft Periwinkle Governance & Accra Pilot Split (Revolut Image 5 Exact Pattern) */}
        <section className="w-full bg-[#F0F4FA] overflow-hidden">
          <div className="mx-auto max-w-[1360px] px-6 sm:px-10 lg:px-16 pt-14 sm:pt-20 pb-0">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
              <div className="lg:col-span-6 pb-14 sm:pb-20">
                <h2 className="mt-3 font-display text-[32px] sm:text-[42px] font-bold tracking-[-0.03em] leading-[1.08] text-[#191C1F]">
                  Anchored on Accra market traders and freelance creatives
                </h2>
                <p className="mt-4 font-sans text-[15px] sm:text-[16px] leading-[1.6] text-[#4E5358] max-w-[520px]">
                  Rather than building for everyone, the LifeFlex pilot focuses on Ghana’s thriving non-salaried workforce — validating how event-based allocation and Old Mutual micro-protection improve real financial stability compared with informal cash practices.
                </p>
                <div className="mt-7">
                  <Link
                    to="/dashboard"
                    className="inline-flex items-center gap-2 rounded-full bg-[#191C1F] px-7 py-3 font-sans text-[14px] font-semibold text-white hover:bg-[#2E3338] transition-colors"
                  >
                    <span>Try the Prototype</span>
                    <i className="hgi-stroke hgi-arrow-right-01 text-base leading-none"></i>
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="overflow-hidden rounded-t-[28px] aspect-[16/11] w-full bg-white">
                  <img
                    src={commissionBgImg}
                    alt="Modern Accra skyline and enterprise district"
                    className="h-full w-full object-cover object-center"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
