"use client";

// A delivery drawn the way ball tracking sees it: release, a trail of tracked points, the bounce, and the stumps.
// The hero's divider line underneath is the pitch. Decorative only, so it is hidden from assistive tech,
// pauses when off screen, and shows a still frame when the user prefers reduced motion.

import { useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";

type Pt = { x: number; y: number };

const BALL_R = 7;
const STUMP_GAP = 8;
const DOT_SPACING = 16;

// One loop, in milliseconds.
const T_FLIGHT = 1150; // release to bounce
const T_RISE = 420; // bounce to stumps
const T_HOLD = 1700; // admire the result
const T_FADE = 650; // clear and reset
const T_REST = 500;
const LOOP = T_FLIGHT + T_RISE + T_HOLD + T_FADE + T_REST;

const quad = (a: Pt, c: Pt, b: Pt, t: number): Pt => ({
  x: (1 - t) ** 2 * a.x + 2 * (1 - t) * t * c.x + t ** 2 * b.x,
  y: (1 - t) ** 2 * a.y + 2 * (1 - t) * t * c.y + t ** 2 * b.y,
});

function geometry(w: number, h: number) {
  const ground = h - 1;
  const stumpsX = w - Math.max(18, w * 0.05);
  const stumpH = Math.min(68, h * 0.56);
  const release: Pt = { x: Math.max(10, w * 0.03), y: BALL_R + 4 };
  const bounce: Pt = { x: w * 0.7, y: ground - BALL_R };
  const hit: Pt = { x: stumpsX - STUMP_GAP - BALL_R - 1, y: ground - stumpH * 0.62 };
  // Control points: a gentle dip through the air, then a sharp rise off the pitch.
  const c1: Pt = { x: w * 0.36, y: release.y - 2 };
  const c2: Pt = { x: bounce.x + (hit.x - bounce.x) * 0.45, y: hit.y + (bounce.y - hit.y) * 0.15 };
  const at = (u: number): Pt => (u <= 1 ? quad(release, c1, bounce, u) : quad(bounce, c2, hit, u - 1));

  // Sample the whole path finely, then keep a point every DOT_SPACING px so the trail reads evenly.
  const dots: { p: Pt; u: number }[] = [];
  let last = at(0);
  let run = DOT_SPACING;
  for (let i = 0; i <= 400; i++) {
    const u = (i / 400) * 2;
    const p = at(u);
    run += Math.hypot(p.x - last.x, p.y - last.y);
    last = p;
    if (run >= DOT_SPACING) {
      dots.push({ p, u });
      run = 0;
    }
  }
  return { ground, stumpsX, stumpH, bounce, at, dots };
}

const easeIn = (t: number) => t * t * (0.4 + 0.6 * t);
const easeOut = (t: number) => 1 - (1 - t) ** 2;

export function DeliveryTracker({ className = "" }: { className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const reduce = useReducedMotion();

  const ball = useRef<SVGGElement>(null);
  const seam = useRef<SVGPathElement>(null);
  const dotsRef = useRef<SVGGElement>(null);
  const ring = useRef<SVGEllipseElement>(null);
  const bailL = useRef<SVGRectElement>(null);
  const bailR = useRef<SVGRectElement>(null);
  const stumps = useRef<SVGGElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      setSize((s) => (s && Math.round(s.w) === Math.round(width) && Math.round(s.h) === Math.round(height) ? s : { w: width, h: height }));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const geo = useMemo(() => (size ? geometry(size.w, size.h) : null), [size]);

  useEffect(() => {
    if (!geo || !ball.current || !dotsRef.current) return;
    const dotEls = Array.from(dotsRef.current.children) as SVGCircleElement[];

    const draw = (t: number) => {
      // u runs 0..1 through the air and 1..2 off the pitch.
      let u: number;
      let fade = 1;
      if (t < T_FLIGHT) u = easeIn(t / T_FLIGHT);
      else if (t < T_FLIGHT + T_RISE) u = 1 + easeOut((t - T_FLIGHT) / T_RISE);
      else u = 2;
      const after = t - T_FLIGHT - T_RISE - T_HOLD;
      if (after > 0) fade = Math.max(0, 1 - after / T_FADE);

      const p = geo.at(u);
      const roll = (u * 900) % 360;
      ball.current!.setAttribute("transform", `translate(${p.x} ${p.y})`);
      ball.current!.style.opacity = String(fade);
      seam.current?.setAttribute("transform", `rotate(${roll})`);

      for (let i = 0; i < dotEls.length; i++) {
        dotEls[i].style.opacity = String(geo.dots[i].u <= u ? 0.55 * fade : 0);
      }

      // Bounce mark: a quick squash ring where the ball meets the pitch.
      const sinceBounce = t - T_FLIGHT;
      if (ring.current) {
        // 0 before the bounce, then grows to 1 over 700ms.
        const k = Math.min(1, Math.max(0, sinceBounce / 700));
        ring.current.style.opacity = sinceBounce < 0 ? "0" : String((1 - k) * 0.7 * fade);
        ring.current.setAttribute("rx", String(BALL_R + k * 22));
        ring.current.setAttribute("ry", String(2 + k * 4));
      }

      // Bails fly when the ball arrives, then drop back in during the reset.
      const sinceHit = t - T_FLIGHT - T_RISE;
      const hitK = sinceHit < 0 ? 0 : Math.min(1, sinceHit / 600);
      const fly = after > 0 ? hitK * fade : hitK;
      const lift = easeOut(fly) * 30 - fly * fly * 8;
      bailL.current?.setAttribute("transform", `translate(${8 * fly} ${-lift}) rotate(${fly * 55})`);
      bailR.current?.setAttribute("transform", `translate(${18 * fly} ${-lift * 0.8}) rotate(${fly * -70})`);
      const wobble = sinceHit > 0 && sinceHit < 450 ? Math.sin(sinceHit / 38) * (1 - sinceHit / 450) * 3 : 0;
      stumps.current?.setAttribute("transform", `rotate(${wobble} ${geo.stumpsX} ${geo.ground})`);
    };

    if (reduce) {
      // A still frame: the full tracked path with the ball at the stumps.
      draw(T_FLIGHT + T_RISE + 650);
      return;
    }

    let raf = 0;
    let start = 0;
    let visible = true;
    const tick = (now: number) => {
      if (!start) start = now;
      draw((now - start) % LOOP);
      raf = requestAnimationFrame(tick);
    };
    const play = () => {
      if (!raf && visible && !document.hidden) raf = requestAnimationFrame(tick);
    };
    const pause = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      start = 0;
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) play();
      else pause();
    });
    io.observe(box.current!);
    const onVis = () => (document.hidden ? pause() : play());
    document.addEventListener("visibilitychange", onVis);
    draw(0);
    play();
    return () => {
      pause();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [geo, reduce]);

  return (
    <div ref={box} aria-hidden className={`pointer-events-none relative ${className}`}>
      {geo && size && (
        <svg width={size.w} height={size.h} className="absolute inset-0 overflow-visible text-ink">
          <g ref={dotsRef}>
            {geo.dots.map((d, i) => (
              <circle key={i} cx={d.p.x} cy={d.p.y} r={2.2} fill="currentColor" style={{ opacity: 0 }} />
            ))}
          </g>

          <ellipse ref={ring} cx={geo.bounce.x} cy={geo.ground} rx={BALL_R} ry={2} fill="none" stroke="currentColor" strokeWidth={1.5} style={{ opacity: 0 }} />

          <g ref={stumps}>
            {[-STUMP_GAP, 0, STUMP_GAP].map((dx) => (
              <rect
                key={dx}
                x={geo.stumpsX + dx - 1.75}
                y={geo.ground - geo.stumpH}
                width={3.5}
                height={geo.stumpH}
                rx={1.2}
                fill="currentColor"
              />
            ))}
            <rect ref={bailL} x={geo.stumpsX - STUMP_GAP - 2} y={geo.ground - geo.stumpH - 4} width={STUMP_GAP + 2} height={3} rx={1.5} fill="currentColor" style={{ transformBox: "fill-box", transformOrigin: "center" }} />
            <rect ref={bailR} x={geo.stumpsX} y={geo.ground - geo.stumpH - 4} width={STUMP_GAP + 2} height={3} rx={1.5} fill="currentColor" style={{ transformBox: "fill-box", transformOrigin: "center" }} />
          </g>

          <g ref={ball} style={{ opacity: 0 }}>
            <circle r={BALL_R} fill="currentColor" />
            <path ref={seam} d={`M ${-BALL_R + 1.5} 0 H ${BALL_R - 1.5}`} stroke="var(--color-lilac)" strokeWidth={1.4} strokeDasharray="1.6 1.4" />
          </g>
        </svg>
      )}
    </div>
  );
}
