import Hero from '../components/Hero.jsx';
import SavingsSection from '../components/SavingsSection.jsx';
import Footer from '../components/Footer.jsx';
import ScrollCurveDivider from '../components/ScrollCurveDivider.jsx';
import { Link } from 'react-router-dom';
import creativeBg from '../assets/creative-bg.jpg';
import traderBg from '../assets/trader-bg.jpg';
import commissionBg from '../assets/commission-bg.jpg';
import protectionBg from '../assets/protection-bg.jpg';

export default function LandingPage() {
  return (
    <div className="min-h-screen w-full flex flex-col bg-white">
      {/* 1. Hero */}
      <Hero />

      {/* 2. White Section */}
      <section
        id="white-overview"
        className="relative z-20 w-full bg-white text-[#191C1F] px-6 sm:px-10 lg:px-16 py-20 sm:py-28"
      >
        <div className="mx-auto max-w-[1360px] w-full">

          {/* Heading */}
          <div className="max-w-[820px]">
            <h2 className="font-display text-[36px] sm:text-[52px] font-bold leading-[1.05] tracking-[-0.03em] text-[#191C1F]">
              Traditional budgeting assumes a monthly salary. LifeFlex does not.
            </h2>
            <p className="mt-4 font-sans text-[16px] sm:text-[18px] leading-[1.55] text-[#5A6068] max-w-[660px]">
              Freelancers, creatives, traders, and informal earners receive irregular income at inconsistent times. When money arrives, LifeFlex instantly works out how to balance essentials, bills, savings, and everyday protection.
            </p>
          </div>

          {/* Problem vs Solution cards */}
          <div className="mt-14 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-[24px] bg-[#F7F8FA] p-8 sm:p-10 flex flex-col justify-between">
              <div>
                <span className="font-sans text-[12px] font-semibold uppercase tracking-[0.12em] text-[#7A8189]">
                  Traditional Budgeting
                </span>
                <h3 className="mt-3 font-display text-[24px] sm:text-[30px] font-bold leading-[1.15] tracking-[-0.02em] text-[#191C1F]">
                  "How will you manage your monthly salary?"
                </h3>
                <ul className="mt-6 flex flex-col gap-3 font-sans text-[15px] text-[#5A6068] list-disc pl-4">
                  <li>Assumes a predictable fixed paycheck on the 28th.</li>
                  <li>Rigid monthly contributions that break in lean months.</li>
                  <li>No clear way to prioritize when irregular money arrives.</li>
                </ul>
              </div>
              <div className="mt-8 pt-5 border-t border-neutral-200 text-[13px] font-medium text-[#7A8189]">
                Breaks during volatile or seasonal earning cycles.
              </div>
            </div>

            <div className="rounded-[24px] bg-[#F0F4FA] p-8 sm:p-10 flex flex-col justify-between">
              <div>
                <span className="font-sans text-[12px] font-semibold uppercase tracking-[0.12em] text-[#1D4ED8]">
                  LifeFlex Allocation
                </span>
                <h3 className="mt-3 font-display text-[24px] sm:text-[30px] font-bold leading-[1.15] tracking-[-0.02em] text-[#191C1F]">
                  "Given what you just received, how can you support today and tomorrow?"
                </h3>
                <ul className="mt-6 flex flex-col gap-3 font-sans text-[15px] text-[#191C1F] list-disc pl-4">
                  <li>Works around real income events as they occur.</li>
                  <li>Reserves commitments due soonest before covering essentials.</li>
                  <li>Weights savings up in good months to buffer future lean ones.</li>
                </ul>
              </div>
              <div className="mt-8 pt-5 border-t border-blue-200/70 text-[13px] font-semibold text-[#0F2942]">
                Old Mutual partnership: everyday financial wellness &amp; protection.
              </div>
            </div>
          </div>

          {/* ── WHO IT'S FOR: Editorial Persona Cards ── */}
          <div className="mt-16">
            <p className="font-sans text-[13px] font-semibold tracking-[0.14em] uppercase text-[#5A6068] mb-6">
              Built for how you actually earn
            </p>

            {/* Large asymmetric grid: 1 tall left + 3 stacked right */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 h-auto lg:h-[560px]">

              {/* Card 1 — Freelance Creative (tall left) */}
              <Link
                to="/dashboard"
                className="group relative overflow-hidden rounded-none lg:col-span-5 h-[320px] lg:h-full"
              >
                <img
                  src={creativeBg}
                  alt="Freelance Creative"
                  className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                <div className="absolute bottom-0 left-0 p-6 sm:p-8">
                  <h3 className="font-display text-[26px] sm:text-[32px] font-bold leading-[1.1] tracking-[-0.02em] text-white">
                    Freelance<br />Creative
                  </h3>
                  <p className="mt-2 font-sans text-[13px] text-white/75 max-w-[220px]">
                    Designers, editors & contractors with lumpy project payments.
                  </p>
                </div>
                <div className="absolute top-5 right-5 w-9 h-9 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <i className="hgi-stroke hgi-arrow-right-01 text-white text-sm"></i>
                </div>
              </Link>

              {/* Right column — 3 cards stacked */}
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3 lg:grid-cols-2">

                {/* Card 2 — Accra Market Trader (wide top-right) */}
                <Link
                  to="/dashboard"
                  className="group relative overflow-hidden rounded-none sm:col-span-2 h-[280px] lg:h-auto"
                >
                  <img
                    src={traderBg}
                    alt="Accra Market Trader"
                    className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                  <div className="absolute bottom-0 left-0 p-6">
                    <h3 className="font-display text-[24px] sm:text-[28px] font-bold leading-[1.1] tracking-[-0.02em] text-white">
                      Accra Market Trader
                    </h3>
                    <p className="mt-1.5 font-sans text-[13px] text-white/75">
                      Daily & weekly cash inflow from stall & retail sales.
                    </p>
                  </div>
                  <div className="absolute top-5 right-5 w-9 h-9 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <i className="hgi-stroke hgi-arrow-right-01 text-white text-sm"></i>
                  </div>
                </Link>

                {/* Card 3 — Commission Worker */}
                <Link
                  to="/dashboard"
                  className="group relative overflow-hidden rounded-none h-[240px] lg:h-auto"
                >
                  <img
                    src={commissionBg}
                    alt="Commission Worker"
                    className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                  <div className="absolute bottom-0 left-0 p-5">
                    <h3 className="font-display text-[20px] font-bold leading-[1.15] tracking-[-0.02em] text-white">
                      Commission<br />Worker
                    </h3>
                  </div>
                </Link>

                {/* Card 4 — Everyday Protection */}
                <Link
                  to="/protection"
                  className="group relative overflow-hidden rounded-none h-[240px] lg:h-auto bg-[#0F2942] flex flex-col justify-between p-5"
                >
                  <img
                    src={protectionBg}
                    alt="Everyday Protection"
                    className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/20" />
                  <div className="relative z-10 flex items-center justify-end">
                    <i className="hgi-stroke hgi-shield-01 text-white/70 text-xl"></i>
                  </div>
                  <div className="relative z-10">
                    <h3 className="font-display text-[20px] font-bold leading-[1.15] tracking-[-0.02em] text-white">
                      Everyday<br />Protection
                    </h3>
                    <p className="mt-1.5 font-sans text-[12px] text-white/80">
                      Old Mutual micro-cover for irregular earners.
                    </p>
                    <div className="mt-3 inline-flex items-center gap-1 font-sans text-[12px] font-semibold text-blue-300 group-hover:text-blue-200 transition-colors">
                      <span>Learn more</span>
                      <i className="hgi-stroke hgi-arrow-right-01 text-xs"></i>
                    </div>
                  </div>
                </Link>

              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Scroll-curve divider: white → SavingsSection */}
      <ScrollCurveDivider fromColor="#ffffff" toColor="#ffffff" />

      {/* 3. Allocation Engine */}
      <SavingsSection />

      {/* 4. Footer */}
      <Footer />
    </div>
  );
}
