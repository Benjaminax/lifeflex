import { Link, useNavigate } from 'react-router-dom';
import AuthShell from '../components/AuthShell.jsx';
import SocialAuthButtons from '../components/SocialAuthButtons.jsx';

export default function SignInPage() {
  const navigate = useNavigate();

  const continueDemo = (method) => {
    navigate('/dashboard', { state: { demoMode: true, demoAuthMethod: method } });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    continueDemo('email');
  };

  return (
    <AuthShell>
      <div className="mx-auto w-full max-w-[500px]">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1D4ED8]">
          Welcome back
        </p>
        <h2 className="mt-2 font-display text-[32px] font-bold tracking-[-0.03em] text-[#191C1F] sm:text-[38px]">
          Sign in to LifeFlex
        </h2>
        <p className="mt-2 text-[14px] leading-relaxed text-[#5A6068]">
          This demo accepts any email and password. No account is created.
        </p>

        <div className="mt-7">
          <SocialAuthButtons onSelect={continueDemo} />
        </div>

        <div className="my-6 flex items-center gap-4 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#7A8189]">
          <span className="h-px flex-1 bg-neutral-200" />
          or continue with email
          <span className="h-px flex-1 bg-neutral-200" />
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label htmlFor="sign-in-email" className="mb-1.5 block text-[13px] font-semibold text-[#191C1F]">
              Email address
            </label>
            <input
              id="sign-in-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              required
              className="w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 text-[14px] text-[#191C1F] outline-none transition focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15"
            />
          </div>
          <div>
            <label htmlFor="sign-in-password" className="mb-1.5 block text-[13px] font-semibold text-[#191C1F]">
              Password
            </label>
            <input
              id="sign-in-password"
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter any password"
              required
              className="w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 text-[14px] text-[#191C1F] outline-none transition focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15"
            />
          </div>
          <button
            type="submit"
            className="mt-2 inline-flex min-h-12 items-center justify-center rounded-full bg-[#191C1F] px-6 text-[14px] font-semibold text-white transition-colors hover:bg-[#2E3338] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
          >
            Sign in
          </button>
        </form>

        <p className="mt-6 text-center text-[14px] text-[#5A6068]">
          New to LifeFlex?{' '}
          <Link to="/sign-up" className="font-semibold text-[#1D4ED8] hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
