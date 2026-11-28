import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import creativeBgImg from '../assets/creative-bg.jpg';
import traderBgImg from '../assets/trader-bg.jpg';
import commissionBgImg from '../assets/commission-bg.jpg';

gsap.registerPlugin(ScrollTrigger);

const ALLOCATION_PERSONAS = [
  {
    id: 'creative',
    tab: 'Remote Developer',
    image: creativeBgImg,
    incomeAmount: 'GH₵ 5,400',
    source: 'International Client Retainer',
    date: 'Received Today',
    label: 'Good-Month Inflow',
    split: {
      commitments: 'GH₵ 1,800 (Rent & Fiber)',
      essentials: 'GH₵ 1,400 (Living & Desk)',
      savings: 'GH₵ 1,300 (Dry Season)',
      flexibility: 'GH₵ 900 (Flexibility)',
    },
    status: 'High earning period: Savings & buffer weighted up automatically.',
  },
  {
    id: 'trader',
    tab: 'Remote Consultant',
    image: traderBgImg,
    incomeAmount: 'GH₵ 3,600',
    source: 'Strategy & UX Advisory',
    date: 'Logged 2h ago',
    label: 'Irregular Milestone Inflow',
    split: {
      commitments: 'GH₵ 1,200 (Taxes & Tools)',
      essentials: 'GH₵ 1,100 (Living & Travel)',
      savings: 'GH₵ 800 (Protection Cover)',
      flexibility: 'GH₵ 500 (Buffer)',
    },
    status: 'Commitments due before next client invoice covered first.',
  },
  {
    id: 'commission',
    tab: 'Content Creator',
    image: commissionBgImg,
    incomeAmount: 'GH₵ 6,400',
    source: 'Brand & Ad Revenue',
    date: 'Received Yesterday',
    label: 'Spike Inflow Period',
    split: {
      commitments: 'GH₵ 2,000 (Studio & Gear)',
      essentials: 'GH₵ 1,800 (Essentials)',
      savings: 'GH₵ 1,800 (Old Mutual)',
      flexibility: 'GH₵ 800 (Flexibility)',
    },
    status: 'Buffering future lean periods with dedicated protection.',
  },
];

export default function SavingsSection() {
  const [activePersonaId, setActivePersonaId] = useState('trader');
  const sectionRef = useRef(null);
  const contentRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    const content = contentRef.current;
    if (!section || !content) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        content,
        { y: -90 },
        {
          y: 130,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'top top',
            scrub: 0.9,
            invalidateOnRefresh: true,
          },
        },
      );
    }, section);

    return () => ctx.revert();
  }, []);

  const persona =
    ALLOCATION_PERSONAS.find((p) => p.id === activePersonaId) ||
    ALLOCATION_PERSONAS[0];

  return (
    <section
      ref={sectionRef}
      id="income-allocation"
      className="relative z-[5] min-h-screen w-full overflow-hidden bg-[#060a12] text-white flex flex-col justify-between pt-20 pb-40 md:pt-24 md:pb-44 px-4 sm:px-6 md:px-10"
    >
      {/* Background landscapes with smooth cross-fade for each tab */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        {ALLOCATION_PERSONAS.map((p) => (
          <img
            key={p.id}
            src={p.image}
            alt={p.tab}
            className={`absolute inset-0 h-full w-full object-cover object-center select-none transition-opacity duration-700 ease-in-out ${
              p.id === activePersonaId ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          />
        ))}
        {/* Dark Translucent Overlay to Dim Background */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(6,10,18,0.82) 0%, rgba(6,10,18,0.72) 48%, rgba(4,8,15,0.88) 100%)',
          }}
        />
      </div>

      {/* Scroll-driven downward-moving content wrapper */}
      <div
        ref={contentRef}
        className="relative z-10 flex flex-1 flex-col justify-between will-change-transform"
      >
      {/* Top Header */}
      <div className="relative z-10 mx-auto flex w-full max-w-[960px] flex-col items-center text-center">
        <h2 className="font-display text-[36px] sm:text-[50px] lg:text-[58px] font-bold leading-[1.05] tracking-[-0.03em] text-white">
          Event-based allocation whenever income arrives
        </h2>

        <p className="mt-4 max-w-[700px] font-sans text-[16px] sm:text-[18px] font-medium text-white/90">
          Rather than forcing a rigid monthly salary budget, LifeFlex calculates an instant allocation split across commitments, essentials, savings, and flexibility.
        </p>

        <p className="mt-2 max-w-[620px] font-sans text-[13px] sm:text-[14px] text-white/75">
          Old Mutual partnership opportunity: supporting financial wellness and low-barrier everyday protection for non-salaried earners.
        </p>
      </div>

      {/* Center Interactive Allocation Card — Fixed-Shape Horizontal Rectangle */}
      <div className="relative z-10 my-6 sm:my-8 flex justify-center px-2 sm:px-0">
        <div className="w-full max-w-[900px] md:h-[310px] flex flex-col justify-center rounded-xl bg-white text-[#191C1F] p-5 sm:p-7 md:p-10 shadow-[0_24px_60px_rgba(0,0,0,0.28)]">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10 md:items-center">
            {/* Left: Inflow Summary */}
            <div className="md:col-span-5 flex flex-col justify-between md:border-r md:border-neutral-200 md:pr-8 pb-6 md:pb-0 border-b border-neutral-200 md:border-b-0">
              <div>
                <div className="mt-2 font-display text-[36px] sm:text-[42px] md:text-[46px] font-bold leading-none tracking-[-0.03em] text-[#191C1F] tabular-nums md:whitespace-nowrap">
                  {persona.incomeAmount}
                </div>
                <div className="mt-2 font-sans text-[13px] font-semibold text-[#191C1F] md:whitespace-nowrap">
                  {persona.source}
                </div>
              </div>

              <div className="mt-5 pt-5 border-t border-neutral-200">
                <p className="font-sans text-[13px] leading-relaxed text-[#5A6068] min-h-[42px]">
                  {persona.status}
                </p>
                <div className="mt-3">
                  <Link
                    to="/dashboard"
                    className="inline-flex items-center gap-2 rounded-full bg-[#191C1F] px-5 py-2.5 font-sans text-[12.5px] font-semibold text-white hover:bg-[#2E3338] transition-colors"
                  >
                    <span>Adjust in Engine</span>
                    <i className="hgi-stroke hgi-arrow-right-01 text-sm leading-none"></i>
                  </Link>
                </div>
              </div>
            </div>

            {/* Right: 4-Step Waterfall */}
            <div className="md:col-span-7 divide-y divide-neutral-200/80 font-sans text-[13px] sm:text-[14px]">
              <div className="flex items-center justify-between gap-2 py-3 first:pt-0">
                <span className="text-[#5A6068] font-medium">1. Commitments due</span>
                <span className="font-semibold text-[#191C1F] tabular-nums text-right text-[12px] sm:text-[13.5px]">{persona.split.commitments}</span>
              </div>
              <div className="flex items-center justify-between gap-2 py-3">
                <span className="text-[#5A6068] font-medium">2. Essentials</span>
                <span className="font-semibold text-[#191C1F] tabular-nums text-right text-[12px] sm:text-[13.5px]">{persona.split.essentials}</span>
              </div>
              <div className="flex items-center justify-between gap-2 py-3">
                <span className="font-semibold text-[#1D4ED8]">3. Savings &amp; Cover</span>
                <span className="font-bold text-[#1D4ED8] tabular-nums text-right text-[12px] sm:text-[13.5px]">{persona.split.savings}</span>
              </div>
              <div className="flex items-center justify-between gap-2 py-3 last:pb-0">
                <span className="text-[#5A6068] font-medium">4. Flexibility</span>
                <span className="font-semibold text-[#191C1F] tabular-nums text-right text-[12px] sm:text-[13.5px]">{persona.split.flexibility}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Segment Tabs - Equal Size Uniform Width & Height */}
      <div className="relative z-10 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
        {ALLOCATION_PERSONAS.map((p) => {
          const isActive = p.id === activePersonaId;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setActivePersonaId(p.id)}
              className={`w-[195px] sm:w-[220px] h-[46px] sm:h-[48px] flex items-center justify-center text-center rounded-full font-sans text-[13.5px] sm:text-[14.5px] font-bold tracking-tight transition-all shrink-0 cursor-pointer select-none ${
                isActive
                  ? 'bg-white text-zinc-950 shadow-[0_8px_20px_rgba(0,0,0,0.35)]'
                  : 'border border-white bg-black/40 text-white hover:bg-white/15 backdrop-blur-md'
              }`}
            >
              <span>{p.tab}</span>
            </button>
          );
        })}
      </div>
      </div>
    </section>
  );
}
