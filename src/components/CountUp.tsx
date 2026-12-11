import { useEffect, useRef, useState } from "react";

/**
 * cubic-bezier(0.22, 1, 0.36, 1), the site's easing curve, solved for y at a
 * given x by Newton's method. Written out so this component does not pull the
 * animation library's engine into the main bundle for one tween.
 */
function easeOutCurve(t: number): number {
  const [x1, y1, x2, y2] = [0.22, 1, 0.36, 1];
  const bez = (u: number, a: number, b: number) =>
    3 * (1 - u) * (1 - u) * u * a + 3 * (1 - u) * u * u * b + u * u * u;
  const dBez = (u: number, a: number, b: number) =>
    3 * (1 - u) * (1 - u) * a + 6 * (1 - u) * u * (b - a) + 3 * u * u * (1 - b);
  let u = t;
  for (let i = 0; i < 8; i++) {
    const d = dBez(u, x1, x2);
    if (Math.abs(d) < 1e-6) break;
    u -= (bez(u, x1, x2) - t) / d;
    u = Math.min(1, Math.max(0, u));
  }
  return bez(u, y1, y2);
}

/** True once the element has scrolled within 10% of the viewport. */
function useInViewOnce(ref: React.RefObject<HTMLElement | null>): boolean {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || inView) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: "-10% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, inView]);
  return inView;
}

interface CountUpProps {
  to: number;
  from?: number;
  duration?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  /** Format the numeric value. Receives the current number, returns a string. */
  format?: (n: number) => string;
  className?: string;
}

/**
 * Animates a number from `from` to `to`.
 *
 * SSR safety: the server-rendered HTML AND the first client render both
 * commit the FINAL formatted value (`to`). Crawlers, social preview
 * scrapers, and no-JS users always see the real resting number — never 0
 * and never a mid-animation frame.
 *
 * The count-up animation is a purely client-side visual effect that starts
 * only after hydration + first paint (deferred via requestAnimationFrame,
 * gated by IntersectionObserver). If the user prefers reduced motion, we
 * skip the animation entirely and leave the final value on screen.
 */
export function CountUp({
  to,
  from = 0,
  duration = 1.6,
  decimals = 0,
  prefix = "",
  suffix = "",
  format,
  className,
}: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInViewOnce(ref);
  // Latest displayed value, read when a new `to` arrives mid-animation.
  const currentRef = useRef(to);
  // First render (server + client hydration) always shows the final value.
  const [display, setDisplay] = useState(to);
  const startedRef = useRef(false);

  useEffect(() => {
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Before the count-up runs (not in view yet) or when reduced-motion is on,
    // always show the current final value. This keeps late/updated `to` values
    // (e.g. a live-quote refresh changing a KPI) in sync instead of leaving the
    // first-paint number frozen on screen.
    if (!inView || reduce) {
      currentRef.current = to;
      setDisplay(to);
      return;
    }

    // Defer to the next animation frame so the first paint keeps the
    // final value; only then do we jump back to the start and animate up.
    // First time in view we count up from `from`; on subsequent `to` changes
    // we animate from the current value so the headline tracks the new data.
    const start = startedRef.current ? currentRef.current : from;
    startedRef.current = true;

    let raf = 0;
    let t0: number | null = null;
    const step = (now: number) => {
      if (t0 === null) t0 = now;
      const p = Math.min(1, (now - t0) / (duration * 1000));
      const v = p >= 1 ? to : start + (to - start) * easeOutCurve(p);
      currentRef.current = v;
      setDisplay(v);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);

    return () => cancelAnimationFrame(raf);
  }, [inView, to, from, duration]);

  const formatted = format
    ? format(display)
    : `${prefix}${display.toLocaleString("en-US", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })}${suffix}`;

  return (
    <span ref={ref} className={className}>
      {formatted}
    </span>
  );
}
