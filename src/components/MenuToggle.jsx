import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';

export default function MenuToggle({
  isOpen,
  onClick,
  ariaLabel,
  ariaControls,
  className = '',
}) {
  const buttonRef = useRef(null);

  useLayoutEffect(() => {
    const [topBar, middleBar, bottomBar] = buttonRef.current.children;
    gsap.set([topBar, middleBar, bottomBar], {
      transformOrigin: 'center center',
      y: 0,
      rotation: 0,
      scaleX: 1,
      opacity: 1,
    });
  }, []);

  useLayoutEffect(() => {
    const [topBar, middleBar, bottomBar] = buttonRef.current.children;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = reducedMotion ? 0 : 0.18;
    const timeline = gsap.timeline({
      defaults: { duration, ease: 'power2.inOut', overwrite: 'auto' },
    });

    timeline
      .to(topBar, { y: isOpen ? 10 : 0, rotation: isOpen ? 45 : 0 }, 0)
      .to(middleBar, { scaleX: isOpen ? 0 : 1, opacity: isOpen ? 0 : 1 }, 0)
      .to(bottomBar, { y: isOpen ? -10 : 0, rotation: isOpen ? -45 : 0 }, 0);

    return () => timeline.kill();
  }, [isOpen]);

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={onClick}
      className={`menu-toggle ${className}`}
      aria-label={ariaLabel}
      aria-expanded={isOpen}
      aria-controls={ariaControls}
    >
      <span aria-hidden="true" />
      <span aria-hidden="true" />
      <span aria-hidden="true" />
    </button>
  );
}
