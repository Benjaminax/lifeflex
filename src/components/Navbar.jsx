import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const links = [
    { to: '/', label: 'Overview' },
    { to: '/dashboard', label: 'Volatility Engine' },
    { to: '/commitments', label: 'Commitments' },
    { to: '/protection', label: 'Protection' },
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur-md border-b border-neutral-200/80 px-6 sm:px-10 lg:px-16 py-4">
      <div className="mx-auto max-w-[1360px] flex items-center justify-between">
        {/* Left: Brand + Desktop Nav */}
        <div className="flex items-center gap-10">
          <Link
            to="/"
            className="font-display text-[24px] font-bold tracking-[-0.03em] text-[#191C1F] flex items-center gap-2.5"
          >
            <span>LifeFlex</span>
            <span className="hidden sm:inline-flex text-[10px] uppercase font-sans font-semibold tracking-[0.14em] px-2.5 py-0.5 rounded-full bg-[#F0F4FA] text-[#0F2942]">
              Old Mutual
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {links.map((link) => {
              const isActive = location.pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`rounded-full px-4 py-1.5 font-sans text-[14px] font-medium transition-colors ${
                    isActive
                      ? 'bg-[#F2F4F7] text-[#191C1F] font-semibold'
                      : 'text-[#5A6068] hover:text-[#191C1F] hover:bg-[#F7F8FA]'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right: Pill Actions */}
        <div className="hidden md:flex items-center gap-3">
          <Link
            to="/protection"
            className="rounded-full px-4 py-2 font-sans text-[13px] font-semibold text-[#191C1F] hover:bg-[#F7F8FA] transition-colors"
          >
            Partner Cover
          </Link>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 rounded-full bg-[#191C1F] px-5 py-2 font-sans text-[13px] font-semibold text-white transition-colors hover:bg-[#2E3338]"
          >
            <span>Log Income</span>
          </Link>
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden text-[#191C1F] p-1 cursor-pointer"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? (
            <i className="hgi-stroke hgi-cancel-01 text-2xl leading-none"></i>
          ) : (
            <i className="hgi-stroke hgi-menu-01 text-2xl leading-none"></i>
          )}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden mt-4 pt-4 border-t border-neutral-200 flex flex-col gap-2 font-sans text-sm bg-white pb-2">
          {links.map((link) => {
            const isActive = location.pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className={`px-3 py-2 rounded-xl font-medium ${
                  isActive
                    ? 'bg-[#F2F4F7] text-[#191C1F] font-semibold'
                    : 'text-[#5A6068] hover:text-[#191C1F]'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <Link
            to="/dashboard"
            onClick={() => setMobileOpen(false)}
            className="mt-2 text-center rounded-full bg-[#191C1F] text-white font-semibold py-2.5 text-sm"
          >
            Log Income Event
          </Link>
        </div>
      )}
    </header>
  );
}
