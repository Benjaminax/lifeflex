import { useEffect, useId, useRef } from 'react';

/**
 * ScrollCurveDivider
 * Ported from project-zip. Renders an SVG curve that animates from curved → straight
 * as the divider scrolls into view. Place between two sections.
 *
 * Props:
 *   fromColor  – fill color of the section above (default white)
 *   toColor    – background color of the section below (default white)
 */

const EDGE_HEIGHT = 180;
const REVEAL_DISTANCE = 320;
const CURVE_AMPLITUDE_RATIO = 0.08;
const MIN_CURVE_DEPTH = 36;
const MAX_CURVE_DEPTH = 120;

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

    let frame = 0;

    const updateTransition = () => {
      frame = 0;
      const width = transition.getBoundingClientRect().width || 1600;
      const curveDepth = Math.min(
        Math.max(width * CURVE_AMPLITUDE_RATIO, MIN_CURVE_DEPTH),
        MAX_CURVE_DEPTH,
      );
      const transitionTop = transition.getBoundingClientRect().top - EDGE_HEIGHT;
      const progress = Math.min(
        Math.max((window.innerHeight - transitionTop) / window.innerHeight, 0),
        1,
      );
      const currentDepth = curveDepth * (1 - progress);
      const curvePath = `M0 0 Q${width / 2} ${currentDepth} ${width} 0`;
      const fillPathData = `M0 ${-REVEAL_DISTANCE} H${width} V0 Q${width / 2} ${currentDepth} 0 0 Z`;

      svg.setAttribute('viewBox', `0 ${-REVEAL_DISTANCE} ${width} ${REVEAL_DISTANCE + EDGE_HEIGHT}`);
      fillPath.setAttribute('d', fillPathData);
      edgePath.setAttribute('d', curvePath);
      transition.style.transform = `translateY(${progress * EDGE_HEIGHT}px)`;
    };

    const scheduleUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(updateTransition);
    };

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    scheduleUpdate();

    return () => {
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      if (frame) window.cancelAnimationFrame(frame);
      if (transition) transition.style.transform = '';
    };
  }, []);

  // If both sides are the same color, use a hairline stroke; otherwise match fromColor
  const sameColor = fromColor.toLowerCase() === toColor.toLowerCase();
  const strokeColor = sameColor ? '#e5e7eb' : fromColor; // neutral-200 hairline when same
  const strokeOpacity = sameColor ? '1' : '1';

  return (
    <div
      ref={transitionRef}
      aria-hidden="true"
      className="hidden md:block pointer-events-none relative z-10 w-full"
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
        {/* Fill — same color as section above */}
        <path
          ref={fillPathRef}
          fill={fromColor}
          d={`M0 ${-REVEAL_DISTANCE} H1600 V0 Q800 ${MAX_CURVE_DEPTH} 0 0 Z`}
        />
        {/* Animated edge stroke */}
        <path
          ref={edgePathRef}
          d={`M0 0 Q800 ${MAX_CURVE_DEPTH} 1600 0`}
          fill="none"
          stroke={strokeColor}
          strokeOpacity={strokeOpacity}
          strokeWidth="2"
          filter={`url(#${filterId})`}
        />
      </svg>
    </div>
  );
}
