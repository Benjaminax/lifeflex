import { useEffect, useId, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * ScrollCurveDivider
 * GSAP ScrollTrigger-powered SVG curve that smoothly flattens from curved → straight
 * as the divider scrolls into view.
 */

const EDGE_HEIGHT = 180;
const REVEAL_DISTANCE = 320;
const CURVE_AMPLITUDE_RATIO = 0.16;
const MIN_CURVE_DEPTH = 80;
const MAX_CURVE_DEPTH = 240;

export default function ScrollCurveDivider({ fromColor = '#ffffff', toColor = '#ffffff' }) {
  const transitionRef = useRef(null);
  const svgRef = useRef(null);
  const fillPathRef = useRef(null);
  const edgePathRef = useRef(null);
  const filterId = useId();

  useEffect(() => {
    const transition = transitionRef.current;
    const svg = svgRef.current;
    const fillPath = fillPathRef.current;
    const edgePath = edgePathRef.current;
    if (!transition || !svg || !fillPath || !edgePath) return;

    const applyCurve = (progress) => {
      const width = transition.getBoundingClientRect().width || 1600;
      const curveDepth = Math.min(
        Math.max(width * CURVE_AMPLITUDE_RATIO, MIN_CURVE_DEPTH),
        MAX_CURVE_DEPTH,
      );
      const currentDepth = curveDepth * (1 - progress);
      const curvePath = `M0 0 Q${width / 2} ${currentDepth} ${width} 0`;
      const fillPathData = `M0 ${-REVEAL_DISTANCE} H${width} V0 Q${width / 2} ${currentDepth} 0 0 Z`;

      svg.setAttribute('viewBox', `0 ${-REVEAL_DISTANCE} ${width} ${REVEAL_DISTANCE + EDGE_HEIGHT}`);
      fillPath.setAttribute('d', fillPathData);
      edgePath.setAttribute('d', curvePath);
      gsap.set(transition, { y: progress * EDGE_HEIGHT });
    };

    const ctx = gsap.context(() => {
      const state = { progress: 0 };
      applyCurve(0);

      gsap.to(state, {
        progress: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: transition,
          start: 'top bottom',
          end: 'top top',
          scrub: 0.85,
          invalidateOnRefresh: true,
        },
        onUpdate: () => applyCurve(state.progress),
      });
    }, transition);

    const handleResize = () => ScrollTrigger.refresh();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      ctx.revert();
    };
  }, []);

  const sameColor = fromColor.toLowerCase() === toColor.toLowerCase();
  const strokeColor = sameColor ? '#e5e7eb' : fromColor;

  return (
    <div
      ref={transitionRef}
      aria-hidden="true"
      className="pointer-events-none relative z-10 w-full will-change-transform"
      style={{ height: EDGE_HEIGHT, marginBottom: -EDGE_HEIGHT }}
    >
      <svg
        ref={svgRef}
        className="absolute -top-[320px] left-0 block w-full overflow-visible"
        style={{ height: REVEAL_DISTANCE + EDGE_HEIGHT }}
        viewBox={`0 ${-REVEAL_DISTANCE} 1600 ${REVEAL_DISTANCE + EDGE_HEIGHT}`}
        preserveAspectRatio="none"
      >
        <defs>
          <filter id={filterId} x="-10%" y="-100%" width="120%" height="400%" colorInterpolationFilters="sRGB">
            <feDropShadow
              dx="0"
              dy="12"
              stdDeviation="10"
              floodColor="#000000"
              floodOpacity="0.10"
            />
          </filter>
        </defs>
        <path
          ref={fillPathRef}
          fill={fromColor}
          d={`M0 ${-REVEAL_DISTANCE} H1600 V0 Q800 ${MAX_CURVE_DEPTH} 0 0 Z`}
        />
        <path
          ref={edgePathRef}
          d={`M0 0 Q800 ${MAX_CURVE_DEPTH} 1600 0`}
          fill="none"
          stroke={strokeColor}
          strokeOpacity="1"
          strokeWidth="2"
          filter={`url(#${filterId})`}
        />
      </svg>
    </div>
  );
}
