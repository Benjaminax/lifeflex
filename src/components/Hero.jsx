import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import MenuToggle from './MenuToggle.jsx';

const NAV_ITEMS = [
  { label: 'Product', hasDropdown: true },
  { label: 'How it Works', hasDropdown: true },
  { label: 'Who it’s For', hasDropdown: true },
  { label: 'Protection', hasDropdown: false },
];

const MENU_CONTENT = {
  Product: {
    cta: 'Discover LifeFlex Features',
    ctaTo: '/dashboard',
    columns: [
      [
        {
          heading: 'Core Flow',
          to: '/dashboard',
          links: [
            'Log Income (Amount, Source, Date)',
            'Event-based Allocation Engine',
            'Live Priority Sliders',
            'Cash-flow & Income Calendar',
          ],
        },
      ],
      [
        {
          heading: 'Financial Commitments',
          to: '/commitments',
          links: [
            'Rent & Transport Due Dates',
            'School Fees & Obligations',
            'Loan Repayments Tracking',
            'Priority-first Allocation',
          ],
        },
      ],
      [
        {
          heading: 'Volatility Insights',
          to: '/dashboard',
          links: [
            'Income Volatility Dashboard',
            'Average vs. Lowest Month',
            'Good-Month / Lean-Month Labels',
            'Adaptive Buffer Suggestions',
          ],
        },
      ],
      [
        {
          heading: 'Everyday Protection',
          to: '/protection',
          links: [
            'Emergency Buffer Vault',
            'Old Mutual Protection Products',
            'Savings Goal Progress Bars',
          ],
        },
      ],
    ],
  },
  'How it Works': {
    cta: 'Explore the 3-Step Allocation Engine',
    ctaTo: '#income-allocation',
    columns: [
      [
        {
          heading: 'Step 1: Commitments',
          to: '/commitments',
          links: [
            'Scan Upcoming Due Dates',
            'Reserve Money Due Soonest',
            'Prevent Missed Critical Bills',
          ],
        },
      ],
      [
        {
          heading: 'Step 2: Essentials',
          to: '#income-allocation',
          links: [
            'Cover Day-to-Day Essentials',
            'Food, Utilities & Fuel',
            'Baseline Living Security',
          ],
        },
      ],
      [
        {
          heading: 'Step 3: Future & Flexibility',
          to: '/dashboard',
          links: [
            'Split Remaining Capital',
            'Weight Savings in Good Months',
            'Build Buffer Before Lean Months',
            'Unallocated Discretionary Fund',
          ],
        },
      ],
      [
        {
          heading: 'Transparent Logic',
          to: '#white-overview',
          links: [
            'Rules-based & Explainable',
            'No Black-box Predictions',
            'User Controlled & Adjustable',
          ],
        },
      ],
    ],
  },
  'Who it’s For': {
    cta: 'Made for Non-Salaried Earners',
    ctaTo: '#income-allocation',
    columns: [
      [
        {
          heading: 'Freelancers & Creatives',
          to: '#income-allocation',
          links: [
            'Designers & Video Editors',
            'Writers & Software Contractors',
            'Lumpy Project Milestones',
          ],
        },
      ],
      [
        {
          heading: 'Independent Traders',
          to: '#income-allocation',
          links: [
            'Market Stall & Retail Traders',
            'Daily & Weekly Cash Inflow',
            'Inventory Turnover Management',
          ],
        },
      ],
      [
        {
          heading: 'Service Providers',
          to: '/dashboard',
          links: [
            'Artisans & Technicians',
            'Gig & Transport Drivers',
            'Consultants & Agents',
          ],
        },
      ],
      [
        {
          heading: 'Commission Earners',
          to: '/dashboard',
          links: [
            'Sales Executives & Brokers',
            'Seasonal Spikes Management',
            'Off-Peak Survival Buffers',
          ],
        },
      ],
    ],
  },
  Protection: {
    cta: 'Old Mutual Partnership',
    ctaTo: '/protection',
    columns: [
      [
        {
          heading: 'Financial Wellness',
          to: '/protection',
          links: [
            'Everyday Protection Shield',
            'Low-Barrier Emergency Cover',
            'Micro-Protection Entry Points',
          ],
        },
      ],
      [
        {
          heading: 'Targeted Pilot',
          to: '/protection',
          links: [
            'Accra Creative & Trader Pilot',
            'Behavioral Financial Habits',
            'Credible Customer Research',
          ],
        },
      ],
      [
        {
          heading: 'Partnership Impact',
          to: '/protection',
          links: [
            'Unconventional Banking Bridge',
            'Financial Inclusion at Scale',
            'Formal Protection for Informal Earners',
          ],
        },
      ],
      [
        {
          heading: 'Security',
          to: '/protection',
          links: [
            'Bank-Grade Encryption',
            'Private & Confidential Data',
            'User-Owned Records',
          ],
        },
      ],
    ],
  },
};

export default function Hero() {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileMenuClosing, setMobileMenuClosing] = useState(false);
  const [activeDesktopMenu, setActiveDesktopMenu] = useState(null);
  const [activeMobileTab, setActiveMobileTab] = useState('Product');
  const [expandedMobileGroup, setExpandedMobileGroup] = useState(null);
  const closeTimerRef = useRef(null);

  const closeMobileMenu = () => {
    if (mobileMenuOpen && !mobileMenuClosing) {
      setMobileMenuClosing(true);
    }
  };

  const handleNavAction = (to) => {
    setActiveDesktopMenu(null);
    setMobileMenuClosing(false);
    setMobileMenuOpen(false);
    if (!to) return;
    if (to.startsWith('#')) {
      const target = document.getElementById(to.slice(1));
      if (target) {
        window.scrollTo({ top: target.offsetTop, behavior: 'smooth' });
      }
      return;
    }
    navigate(to);
  };

  const openDesktopMenu = (label) => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setActiveDesktopMenu(label);
  };

  const scheduleCloseDesktopMenu = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => {
      setActiveDesktopMenu(null);
    }, 140);
  };

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (!mobileMenuClosing) return undefined;
    const timer = window.setTimeout(() => {
      setMobileMenuOpen(false);
      setMobileMenuClosing(false);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [mobileMenuClosing]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setActiveDesktopMenu(null);
        closeMobileMenu();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen, mobileMenuClosing]);

  const currentDesktopMenu = activeDesktopMenu ? MENU_CONTENT[activeDesktopMenu] : null;
  const currentMobileMenu = MENU_CONTENT[activeMobileTab] || MENU_CONTENT.Product;

  return (
    <section className="relative min-h-screen w-full bg-gradient-to-b from-[#2c7fe0] via-[#4a97e8] to-[#87bdf0] flex flex-col">
      {/* Full-bleed sky & portrait background */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <img
          src="/images/hero-portrait.jpg"
          alt="LifeFlex financial freedom against clear sky"
          className="h-full w-full object-cover object-top select-none"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(35,112,212,0.42) 0%, rgba(45,124,220,0.12) 45%, rgba(25,75,145,0.22) 100%)',
          }}
        />
      </div>

      {/* ── NAVBAR: fully transparent, white text on sky background ── */}
      <div
        className="relative z-50 w-full bg-transparent"
        onMouseLeave={scheduleCloseDesktopMenu}
        onMouseEnter={() => {
          if (closeTimerRef.current) {
            clearTimeout(closeTimerRef.current);
            closeTimerRef.current = null;
          }
        }}
      >
        <div className="mx-auto w-full max-w-[1480px] px-6 sm:px-10 lg:px-16">
          <header>
            <nav className="flex items-center justify-between py-5 lg:py-4">
              <div className="flex items-center gap-8 lg:gap-12">
                <a
                  href="#"
                  className="font-display text-[24px] sm:text-[26px] font-bold tracking-[-0.03em] text-white flex items-center gap-2.5"
                >
                  <span>LifeFlex</span>
                  <span className="hidden lg:inline-flex text-[10px] uppercase font-sans font-semibold tracking-[0.14em] px-2.5 py-0.5 rounded-full bg-white/20 text-white/90">
                    Old Mutual
                  </span>
                </a>

                <ul className="hidden lg:flex items-center gap-1">
                  {NAV_ITEMS.map((item) => {
                    const isActive = activeDesktopMenu === item.label;
                    return (
                      <li key={item.label}>
                        <button
                          type="button"
                          onMouseEnter={() => openDesktopMenu(item.label)}
                          onClick={() => {
                            if (item.label === 'Protection') {
                              handleNavAction('/protection');
                              return;
                            }
                            setActiveDesktopMenu((prev) =>
                              prev === item.label ? null : item.label
                            );
                          }}
                          className={`rounded-full px-4 py-1.5 font-sans text-[14px] lg:text-[15px] font-medium transition-all cursor-pointer ${isActive
                            ? 'bg-white/20 text-white font-semibold backdrop-blur-sm'
                            : 'text-white/90 hover:text-white hover:bg-white/15'
                            }`}
                        >
                          {item.label}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="hidden lg:flex items-center gap-2">
                <Link
                  to="/dashboard"
                  className="whitespace-nowrap rounded-full px-3 py-1.5 font-sans text-[12px] font-semibold text-white/90 hover:text-white hover:bg-white/15 transition-colors"
                >
                  Dashboard
                </Link>
                <Link
                  to="/sign-in"
                  className="whitespace-nowrap rounded-full px-3 py-1.5 font-sans text-[12px] font-semibold text-white/90 hover:text-white hover:bg-white/15 transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  to="/sign-up"
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-white px-4 py-2 font-sans text-[12px] font-semibold text-[#191C1F] transition-colors hover:bg-white/90"
                >
                  Create account
                </Link>
              </div>

              <MenuToggle
                isOpen={mobileMenuOpen}
                ariaLabel={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                ariaControls="hero-mobile-menu"
                onClick={() => {
                  if (mobileMenuOpen) {
                    closeMobileMenu();
                  } else {
                    setMobileMenuClosing(false);
                    setMobileMenuOpen(true);
                  }
                }}
                className="lg:hidden text-white transition-opacity hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              />
            </nav>
          </header>

        </div>{/* end max-w inner */}

        {/* Desktop Liquid Glass Mega Menu — drops below white nav bar */}
        {currentDesktopMenu && (
          <div
            onMouseEnter={() => {
              if (closeTimerRef.current) {
                clearTimeout(closeTimerRef.current);
                closeTimerRef.current = null;
              }
            }}
            className="hidden lg:block absolute left-0 right-0 top-full z-50 px-6 sm:px-10 lg:px-16 pt-2"
          >
            <div
              className="rounded-[24px] border border-white/15 p-8 xl:p-10 shadow-[0_30px_80px_rgba(8,24,48,0.35)]"
              style={{
                background:
                  'linear-gradient(155deg, rgba(16, 46, 82, 0.72) 0%, rgba(28, 38, 52, 0.78) 50%, rgba(16, 42, 74, 0.82) 100%)',
                backdropFilter: 'blur(46px) saturate(160%)',
                WebkitBackdropFilter: 'blur(46px) saturate(160%)',
              }}
            >
              <button
                type="button"
                onClick={() => handleNavAction(currentDesktopMenu.ctaTo)}
                className="inline-flex items-center gap-2 font-display text-[17px] font-semibold text-white transition-opacity hover:opacity-85 cursor-pointer"
              >
                <span>{currentDesktopMenu.cta}</span>
                <i className="hgi-stroke hgi-arrow-right-01 text-base leading-none"></i>
              </button>

              <div className="mt-7 grid grid-cols-4 gap-x-8 gap-y-6">
                {currentDesktopMenu.columns.map((col, colIdx) => (
                  <div key={colIdx} className="flex flex-col gap-7">
                    {col.map((group) => (
                      <div key={group.heading}>
                        <h3 className="font-sans text-[13px] font-semibold tracking-wide text-white/55">
                          {group.heading}
                        </h3>
                        <ul className="mt-3 flex flex-col gap-2.5">
                          {group.links.map((link) => (
                            <li key={link}>
                              <button
                                type="button"
                                onClick={() => handleNavAction(group.to)}
                                className="text-left font-sans text-[14px] xl:text-[15px] font-medium text-white/95 transition-colors hover:text-white hover:underline cursor-pointer"
                              >
                                {link}
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>{/* end white nav bar */}

      {/* Liquid Glass Full-Screen Overlay Menu (Mobile & Half-Window Desktop) */}
      {mobileMenuOpen && (
        <div
          id="hero-mobile-menu"
          className={`fixed inset-0 z-50 flex flex-col overflow-y-auto lg:hidden ${
            mobileMenuClosing ? 'pointer-events-none' : ''
          }`}
          style={{
            background:
              'linear-gradient(155deg, rgba(16, 46, 82, 0.72) 0%, rgba(28, 38, 52, 0.78) 50%, rgba(16, 42, 74, 0.82) 100%)',
            backdropFilter: 'blur(46px) saturate(160%)',
            WebkitBackdropFilter: 'blur(46px) saturate(160%)',
          }}
        >
          <div className="mx-auto flex w-full max-w-[1000px] flex-1 flex-col px-6 sm:px-10 pt-6 pb-8">
            <div className="flex items-center justify-between">
              <a
                href="#"
                onClick={closeMobileMenu}
                className="font-display text-[26px] sm:text-[30px] font-bold tracking-[-0.03em] text-white"
              >
                LifeFlex
              </a>
              <MenuToggle
                isOpen={!mobileMenuClosing}
                ariaLabel="Close navigation menu"
                ariaControls="hero-mobile-menu"
                onClick={closeMobileMenu}
                className="text-white transition-opacity hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              />
            </div>

            <div className="mt-7 -mr-6 flex items-center gap-1 overflow-x-auto whitespace-nowrap pb-1 scrollbar-hidden sm:-mr-10">
              {NAV_ITEMS.map((item) => {
                const isActive = activeMobileTab === item.label;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      setActiveMobileTab(item.label);
                      setExpandedMobileGroup(null);
                    }}
                    className={`rounded-full px-2.5 py-1.5 font-sans text-[14px] font-semibold transition-all shrink-0 cursor-pointer ${isActive
                      ? 'border border-white/15 bg-white/15 text-white'
                      : 'text-white/80 hover:text-white'
                      }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-7">
              <button
                type="button"
                onClick={() => handleNavAction(currentMobileMenu.ctaTo)}
                className="inline-flex items-center gap-2 font-display text-[17px] font-semibold text-white transition-opacity hover:opacity-85 cursor-pointer"
              >
                <span>{currentMobileMenu.cta}</span>
                <i className="hgi-stroke hgi-arrow-right-01 text-base leading-none"></i>
              </button>
            </div>

            {/* Revolut-style Accordion Rows */}
            <div className="mt-5 flex flex-col flex-1">
              {currentMobileMenu.columns.flat().map((group) => {
                const isExpanded = expandedMobileGroup === group.heading;
                return (
                  <div key={group.heading} className="border-b border-white/10 last:border-b-0">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedMobileGroup((prev) =>
                          prev === group.heading ? null : group.heading
                        )
                      }
                      className="w-full py-4 flex items-center justify-between text-left font-sans text-[16px] font-semibold text-white hover:text-white/90 transition-colors cursor-pointer"
                    >
                      <span>{group.heading}</span>
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className={`text-white/75 transition-transform duration-200 ${
                          isExpanded ? 'rotate-180' : ''
                        }`}
                      >
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    </button>

                    {isExpanded && (
                      <ul className="pb-4 pl-1 flex flex-col gap-2.5">
                        {group.links.map((link) => (
                          <li key={link}>
                            <button
                              type="button"
                              onClick={() => handleNavAction(group.to)}
                              className="text-left font-sans text-[14px] font-medium text-white/80 hover:text-white transition-colors cursor-pointer"
                            >
                              {link}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="sticky bottom-4 mt-10 flex flex-wrap items-center justify-center gap-2 pt-4">
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="whitespace-nowrap rounded-full bg-black px-2.5 py-2 font-sans text-[12px] font-semibold text-white shadow-lg transition-colors hover:bg-neutral-900"
              >
                Dashboard
              </Link>
              <Link
                to="/sign-in"
                onClick={() => setMobileMenuOpen(false)}
                className="whitespace-nowrap rounded-full bg-white px-2.5 py-2 font-sans text-[12px] font-semibold text-[#191C1F] shadow-lg transition-colors hover:bg-white/90"
              >
                Sign in
              </Link>
              <Link
                to="/sign-up"
                onClick={() => setMobileMenuOpen(false)}
                className="whitespace-nowrap rounded-full bg-[#1D4ED8] px-2.5 py-2 font-sans text-[12px] font-semibold text-white shadow-lg transition-colors hover:bg-blue-700"
              >
                Create account
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Main Hero Content */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1480px] flex-1 flex-col px-6 sm:px-10 lg:px-16 pt-10 sm:pt-16 pb-28 sm:pb-36">
        <div className="w-full max-w-[640px]">
          <h1 className="font-display text-[clamp(2.6rem,8vw,76px)] font-bold leading-[1.05] tracking-[-0.03em] text-white max-w-[1100px]">
            Your income isn't fixed.<br />
            Your plan shouldn't be either.
          </h1>

          <p className="mt-5 font-sans text-[16px] sm:text-[18px] lg:text-[20px] font-normal leading-[1.5] text-white/90 max-w-[480px]">
            Personalised, event-based allocation for freelancers, traders, and non-salaried earners.
          </p>

          <div className="mt-24 sm:mt-8 flex flex-wrap items-center gap-3">
            <Link
              to="/sign-up"
              className="inline-flex items-center justify-center rounded-full bg-[#191C1F] px-8 py-4 font-sans text-[15px] sm:text-[16px] font-semibold text-white transition-colors hover:bg-[#272b30]"
            >
              Create your account
            </Link>
            <Link
              to="/protection"
              className="hidden sm:inline-flex items-center justify-center rounded-full border border-white/30 bg-white/10 px-7 py-4 font-sans text-[15px] font-semibold text-white transition-colors hover:bg-white/20 backdrop-blur-md"
            >
              Everyday Protection
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}