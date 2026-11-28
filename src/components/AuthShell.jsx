import { Link } from 'react-router-dom';
import BackButton from './BackButton.jsx';

export default function AuthShell({ children }) {
  return (
    <div className="min-h-screen bg-[#F7F8FA] px-5 pb-10 pt-5 text-[#191C1F] sm:px-8 sm:pt-8">
      <header className="mx-auto flex w-full max-w-[1180px] items-center justify-between gap-4">
        <BackButton fallbackTo="/" />
        <Link
          to="/"
          className="font-display text-[23px] font-bold tracking-[-0.03em] text-[#191C1F]"
        >
          LifeFlex
        </Link>
        <span className="hidden rounded-full bg-[#E8EEF6] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#0F2942] sm:inline-flex">
          Demo
        </span>
      </header>

      <main className="mx-auto mt-8 grid w-full max-w-[1180px] overflow-hidden rounded-[28px] bg-white shadow-[0_24px_80px_rgba(15,41,66,0.08)] lg:mt-12 lg:grid-cols-[0.85fr_1.15fr]">
        <aside className="hidden flex-col justify-between bg-[#0F2942] p-10 text-white lg:flex xl:p-14">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-200">
              Financial clarity for irregular income
            </p>
            <h1 className="mt-5 max-w-[420px] font-display text-[42px] font-bold leading-[1.05] tracking-[-0.03em]">
              A steadier plan for every payout.
            </h1>
            <p className="mt-5 max-w-[390px] text-[15px] leading-relaxed text-white/75">
              Tell LifeFlex how you earn and what you need to cover. Your demo dashboard will put the essentials first.
            </p>
          </div>

          <div className="mt-10 border-t border-white/15 pt-5 text-[13px] leading-relaxed text-white/70">
            Log income <span className="px-2 text-blue-200">→</span>
            plan bills <span className="px-2 text-blue-200">→</span>
            see what is safe to spend
          </div>
        </aside>

        <section className="min-w-0 p-6 sm:p-10 lg:p-12 xl:p-14">
          {children}
        </section>
      </main>
    </div>
  );
}
