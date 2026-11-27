import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="w-full bg-white text-[#191C1F] border-t border-neutral-200 pt-16 pb-12 px-6 sm:px-10 lg:px-16">
      <div className="mx-auto max-w-[1480px]">
        {/* Top CTA Row */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 pb-14 border-b border-neutral-200">
          <div className="max-w-[620px]">
            <h3 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#191C1F]">
              Ready to take control of your irregular income?
            </h3>
            <p className="mt-2.5 font-sans text-sm sm:text-base text-neutral-600">
              Start logging your income events today. Experience event-based financial planning designed for freelancers, creatives, and traders.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 rounded-full bg-[#191C1F] px-7 py-3.5 font-sans text-sm sm:text-base font-semibold text-white shadow-sm transition-colors hover:bg-neutral-800"
            >
              <span>Open Volatility Dashboard</span>
              <i className="hgi-stroke hgi-arrow-right-01 text-base leading-none"></i>
            </Link>
            <Link
              to="/protection"
              className="inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-neutral-50 px-7 py-3.5 font-sans text-sm sm:text-base font-semibold text-[#191C1F] transition-colors hover:bg-neutral-100"
            >
              <span>Explore Protection</span>
            </Link>
          </div>
        </div>

        {/* Links Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 py-14 border-b border-neutral-200 text-sm">
          {/* Brand Info */}
          <div className="col-span-2 md:col-span-4 lg:col-span-1 flex flex-col gap-3">
            <Link to="/" className="font-display text-2xl font-bold tracking-tight text-[#191C1F]">
              LifeFlex
            </Link>
            <p className="font-sans text-xs text-neutral-600 leading-relaxed max-w-[240px]">
              Your income isn’t fixed. Your financial plan shouldn’t be either.
            </p>
            <div className="flex items-center gap-3 mt-2 text-neutral-500">
              <a href="https://twitter.com" target="_blank" rel="noreferrer" aria-label="Twitter" className="hover:text-black transition-colors">
                <i className="hgi-stroke hgi-new-twitter text-lg leading-none"></i>
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noreferrer" aria-label="LinkedIn" className="hover:text-black transition-colors">
                <i className="hgi-stroke hgi-linkedin-01 text-lg leading-none"></i>
              </a>
              <a href="https://github.com" target="_blank" rel="noreferrer" aria-label="GitHub" className="hover:text-black transition-colors">
                <i className="hgi-stroke hgi-github text-lg leading-none"></i>
              </a>
              <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram" className="hover:text-black transition-colors">
                <i className="hgi-stroke hgi-instagram text-lg leading-none"></i>
              </a>
            </div>
          </div>

          {/* Column 1: Product */}
          <div>
            <h4 className="font-sans text-xs font-bold uppercase tracking-wider text-neutral-400 mb-4">
              Product
            </h4>
            <ul className="flex flex-col gap-2.5 font-sans text-neutral-600">
              <li>
                <Link to="/dashboard" className="hover:text-black transition-colors">
                  Income Logging
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-black transition-colors">
                  Allocation Sliders
                </Link>
              </li>
              <li>
                <Link to="/commitments" className="hover:text-black transition-colors">
                  Commitments Tracker
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-black transition-colors">
                  Volatility Dashboard
                </Link>
              </li>
              <li>
                <Link to="/protection" className="hover:text-black transition-colors">
                  Savings Goals
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 2: Who It's For */}
          <div>
            <h4 className="font-sans text-xs font-bold uppercase tracking-wider text-neutral-400 mb-4">
              Who It’s For
            </h4>
            <ul className="flex flex-col gap-2.5 font-sans text-neutral-600">
              <li>
                <Link to="/#income-allocation" className="hover:text-black transition-colors">
                  Freelance Creatives
                </Link>
              </li>
              <li>
                <Link to="/#income-allocation" className="hover:text-black transition-colors">
                  Accra Market Traders
                </Link>
              </li>
              <li>
                <Link to="/#income-allocation" className="hover:text-black transition-colors">
                  Independent Contractors
                </Link>
              </li>
              <li>
                <Link to="/#income-allocation" className="hover:text-black transition-colors">
                  Commission Earners
                </Link>
              </li>
              <li>
                <Link to="/#income-allocation" className="hover:text-black transition-colors">
                  Informal Sector Earners
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Protection & Partners */}
          <div>
            <h4 className="font-sans text-xs font-bold uppercase tracking-wider text-neutral-400 mb-4">
              Protection
            </h4>
            <ul className="flex flex-col gap-2.5 font-sans text-neutral-600">
              <li>
                <Link to="/protection" className="hover:text-black transition-colors">
                  Everyday Cover
                </Link>
              </li>
              <li>
                <Link to="/protection" className="hover:text-black transition-colors">
                  Emergency Buffer Vault
                </Link>
              </li>
              <li>
                <Link to="/protection" className="hover:text-black transition-colors">
                  Old Mutual Opportunity
                </Link>
              </li>
              <li>
                <Link to="/protection" className="hover:text-black transition-colors">
                  Financial Wellness Habits
                </Link>
              </li>
              <li>
                <Link to="/protection" className="hover:text-black transition-colors">
                  Lean-Month Defense
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Platform */}
          <div>
            <h4 className="font-sans text-xs font-bold uppercase tracking-wider text-neutral-400 mb-4">
              Company
            </h4>
            <ul className="flex flex-col gap-2.5 font-sans text-neutral-600">
              <li>
                <Link to="/#white-overview" className="hover:text-black transition-colors">
                  About LifeFlex
                </Link>
              </li>
              <li>
                <span className="text-neutral-500">Accra Pilot Segment</span>
              </li>
              <li>
                <span className="text-neutral-500">FastAPI &amp; Motor Architecture</span>
              </li>
              <li>
                <span className="text-neutral-500">Rules-Based Engine</span>
              </li>
              <li>
                <span className="text-neutral-500">Privacy &amp; Security</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Disclaimer & Copyright */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-neutral-500 font-sans">
          <p>
            © {new Date().getFullYear()} LifeFlex. Unconventional financial habits and everyday protection for non-salaried earners.
          </p>
          <div className="flex items-center gap-6">
            <span className="hover:text-black cursor-pointer transition-colors">Privacy Policy</span>
            <span className="hover:text-black cursor-pointer transition-colors">Terms of Service</span>
            <span className="hover:text-black cursor-pointer transition-colors">Old Mutual Pilot</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
