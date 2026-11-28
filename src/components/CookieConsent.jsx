import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';

const CONSENT_KEY = 'lifeflex-cookie-consent-v1';

export default function CookieConsent() {
  const [accepted, setAccepted] = useState(
    () => window.localStorage.getItem(CONSENT_KEY) === 'accepted'
  );
  const [accepting, setAccepting] = useState(false);
  const bannerRef = useRef(null);

  useLayoutEffect(() => {
    if (accepted || !bannerRef.current) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tween = gsap.fromTo(
      bannerRef.current,
      { autoAlpha: 0, y: 18 },
      { autoAlpha: 1, y: 0, duration: reducedMotion ? 0 : 0.3, ease: 'power2.out' }
    );

    return () => tween.kill();
  }, [accepted]);

  const handleAccept = () => {
    if (accepting) return;
    window.localStorage.setItem(CONSENT_KEY, 'accepted');
    setAccepting(true);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    gsap.to(bannerRef.current, {
      autoAlpha: 0,
      y: 18,
      duration: reducedMotion ? 0 : 0.18,
      ease: 'power2.in',
      onComplete: () => setAccepted(true),
    });
  };

  if (accepted) return null;

  return (
    <aside
      ref={bannerRef}
      aria-label="Cookie notice"
      className="fixed bottom-4 left-4 right-4 z-[40] mx-auto flex max-w-[420px] flex-col gap-4 rounded-2xl border border-[#191C1F]/10 bg-white p-5 shadow-[0_12px_40px_rgba(15,41,66,0.18)] sm:bottom-6 sm:left-auto sm:right-6"
    >
      <div>
        <h2 className="font-display text-[18px] font-bold text-[#191C1F]">
          Cookies
        </h2>
        <p className="mt-1 font-sans text-[13px] leading-relaxed text-[#5A6068]">
          We use cookies to support essential features and improve your experience.
        </p>
      </div>
      <button
        type="button"
        onClick={handleAccept}
        disabled={accepting}
        className="rounded-full bg-[#191C1F] px-5 py-2.5 font-sans text-[13px] font-semibold text-white transition-colors hover:bg-[#2E3338] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#191C1F]"
      >
        Accept cookies
      </button>
    </aside>
  );
}
