"use client";

/**
 * The Reach: the first ten seconds (docs/04 section 3.2).
 * Near-black, grain, a faint star field and one brighter star. The cursor becomes a small
 * warm glow that trails like a reaching hand. Click, tap, Enter or Space: the hand closes,
 * the star travels into it and becomes the lantern, and the view draws back into the Threshold.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { TIMING } from "@/config/archive";
import { audio } from "@/lib/audio";
import { lantern } from "@/lib/lantern";
import { ScriptText } from "@/components/script/ScriptText";
import { Starfield } from "./Starfield";

interface Props {
  /** Returning visitors: plays by itself in about two seconds. */
  quick: boolean;
  /** Called as the view begins to draw back, so the Threshold can rise beneath. */
  onDrawBack: () => void;
  onDone: () => void;
}

const FINGERS = [-58, -30, -6, 18, 44];

export function Reach({ quick, onDrawBack, onDone }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const star = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  const fingers = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: 0, y: 0, tx: 0, ty: 0, seen: false });
  const fired = useRef(false);
  const [idleHint, setIdleHint] = useState(false);

  const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const finish = useCallback(
    (x: number, y: number, fast: boolean) => {
      if (fired.current) return;
      fired.current = true;
      setIdleHint(false);
      audio.unlock();
      lantern.jumpTo(x, y);

      if (reduce) {
        onDrawBack();
        gsap.to(root.current, { opacity: 0, duration: 0.6, onComplete: onDone });
        audio.play("reach", { force: true });
        return;
      }

      const s = star.current!.getBoundingClientRect();
      const dx = x - (s.left + s.width / 2);
      const dy = y - (s.top + s.height / 2);
      const tl = gsap.timeline({ onComplete: onDone });
      tl.timeScale(fast ? 2.3 : 1);
      // The hand closes.
      tl.to(fingers.current!.children, { scaleY: 0.05, rotate: 0, opacity: 0, duration: 0.5, ease: "power2.in", stagger: 0.03 }, 0)
        .to(glow.current, { scale: 0.22, duration: 0.45, ease: "power3.in" }, 0.08)
        .call(() => audio.play("reach", { force: true }), [], 0.42)
        // The star comes to the hand.
        .to(star.current, { x: dx, y: dy, scale: 0.55, duration: 1.15, ease: "power3.inOut" }, 0.45)
        // It becomes the lantern.
        .to(glow.current, { scale: 1.9, opacity: 1, duration: 0.5, ease: "power2.out" }, 1.45)
        .to(star.current, { opacity: 0, duration: 0.35 }, 1.5)
        // The view draws back.
        .call(onDrawBack, [], 1.75)
        .to(
          scene.current,
          { scale: 0.62, filter: "blur(7px)", opacity: 0, duration: 1.7, ease: "power2.inOut", transformOrigin: `${x}px ${y}px` },
          1.75,
        )
        .to(glow.current, { scale: 0.6, opacity: 0, duration: 1.2, ease: "power2.in" }, 2.2)
        .to(root.current, { opacity: 0, duration: 0.6 }, 3.1);
    },
    [onDone, onDrawBack, reduce],
  );

  // Pointer trail, nearness, idle hint and the quick return.
  useEffect(() => {
    const el = root.current!;
    el.focus({ preventScroll: true });
    const p = pos.current;
    p.x = p.tx = window.innerWidth / 2;
    p.y = p.ty = window.innerHeight * 0.72;

    const onMove = (e: PointerEvent) => {
      p.tx = e.clientX;
      p.ty = e.clientY;
      if (!p.seen) {
        p.seen = true;
        p.x = e.clientX;
        p.y = e.clientY + 30;
        gsap.to(glow.current, { opacity: 1, duration: 0.8 });
      }
      resetIdle();
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    let idle = 0;
    const resetIdle = () => {
      window.clearTimeout(idle);
      setIdleHint(false);
      idle = window.setTimeout(() => setIdleHint(true), TIMING.reachIdleHintSeconds * 1000);
    };
    resetIdle();

    // Star twinkle, very slow.
    const tw = gsap.to(star.current!.querySelector(".star-core"), {
      scale: 1.12,
      opacity: 0.85,
      duration: 3.4,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut",
    });

    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (fired.current) return;
      p.x += (p.tx - p.x) * 0.085;
      p.y += (p.ty - p.y) * 0.085;
      const g = glow.current;
      const s = star.current;
      if (!g || !s) return;
      g.style.transform = `translate(${p.x}px, ${p.y}px)`;
      // Fingers lean toward the star.
      const r = s.getBoundingClientRect();
      const sx = r.left + r.width / 2;
      const sy = r.top + r.height / 2;
      const ang = (Math.atan2(sy - p.y, sx - p.x) * 180) / Math.PI + 90;
      if (fingers.current) fingers.current.style.rotate = `${Math.max(-50, Math.min(50, ang))}deg`;
      const d = Math.hypot(sx - p.x, sy - p.y);
      const near = Math.max(0, 1 - d / 360);
      s.style.setProperty("--near", near.toFixed(3));
    };
    raf = requestAnimationFrame(tick);

    let auto = 0;
    if (quick) {
      gsap.set(glow.current, { opacity: 1 });
      auto = window.setTimeout(() => finish(window.innerWidth / 2, window.innerHeight * 0.6, true), 380);
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        fired.current = true;
        onDrawBack();
        gsap.to(root.current, { opacity: 0, duration: 0.4, onComplete: onDone });
      }
    };
    window.addEventListener("keydown", onKey);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(idle);
      window.clearTimeout(auto);
      tw.kill();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("keydown", onKey);
    };
  }, [quick, finish, onDone, onDrawBack]);

  useEffect(() => {
    if (!idleHint) return;
    const t = gsap.to(star.current, { scale: 1.25, duration: 1.6, repeat: 3, yoyo: true, ease: "sine.inOut" });
    return () => {
      t.kill();
    };
  }, [idleHint]);

  return (
    <div
      ref={root}
      role="button"
      tabIndex={0}
      aria-label="Reach for the light to enter the Archive. Press Enter."
      className="fixed inset-0 z-[70] cursor-none touch-none select-none overflow-hidden bg-night outline-none"
      onPointerUp={(e) => finish(e.clientX, e.clientY, false)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          const p = pos.current;
          finish(p.seen ? p.x : window.innerWidth / 2, p.seen ? p.y : window.innerHeight * 0.6, false);
        }
      }}
    >
      <div ref={scene} className="absolute inset-0 will-change-transform">
        <Starfield />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_120%,rgba(27,42,48,0.55),transparent_60%)]" />

        {/* The bright star, off-centre, with a four-point flare */}
        <div
          ref={star}
          className="reach-star pointer-events-none absolute left-[63%] top-[34%] h-0 w-0 sm:left-[64%] sm:top-[31%]"
          style={{ ["--near" as string]: 0 }}
        >
          <div className="star-core absolute -translate-x-1/2 -translate-y-1/2">
            <svg width="120" height="120" viewBox="-60 -60 120 120" className="overflow-visible">
              <defs>
                <radialGradient id="star-halo">
                  <stop offset="0" stopColor="#fff8e6" stopOpacity="0.95" />
                  <stop offset="0.18" stopColor="#f3e2b8" stopOpacity="0.45" />
                  <stop offset="1" stopColor="#e6b566" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="spike" x1="0" x2="1">
                  <stop offset="0" stopColor="#fff" stopOpacity="0" />
                  <stop offset="0.5" stopColor="#fff" stopOpacity="0.95" />
                  <stop offset="1" stopColor="#fff" stopOpacity="0" />
                </linearGradient>
              </defs>
              <circle r="34" fill="url(#star-halo)" className="star-halo" />
              <rect x="-56" y="-0.7" width="112" height="1.4" fill="url(#spike)" />
              <rect x="-0.7" y="-46" width="1.4" height="92" fill="url(#spike)" transform="rotate(90) scale(1 1.2) rotate(-90)" />
              <rect x="-24" y="-0.5" width="48" height="1" fill="url(#spike)" transform="rotate(45)" opacity="0.5" />
              <rect x="-24" y="-0.5" width="48" height="1" fill="url(#spike)" transform="rotate(-45)" opacity="0.5" />
              <circle r="2.6" fill="#fffdf6" />
            </svg>
          </div>
        </div>
      </div>

      {/* The reaching hand: a warm glow with five faint fingers */}
      <div
        ref={glow}
        aria-hidden
        className="pointer-events-none absolute left-0 top-0 h-0 w-0 opacity-0 will-change-transform"
      >
        <div className="absolute -left-[46px] -top-[46px] h-[92px] w-[92px] rounded-full bg-[radial-gradient(circle,rgba(255,236,196,0.95)_0%,rgba(230,181,102,0.55)_14%,rgba(230,181,102,0.12)_42%,transparent_70%)]" />
        <div ref={fingers} className="absolute left-0 top-0 h-0 w-0">
          {FINGERS.map((deg, i) => (
            <span
              key={deg}
              className="absolute bottom-0 left-[-1px] block w-[2px] origin-bottom rounded-full bg-gradient-to-t from-[rgba(230,181,102,0.5)] to-transparent"
              style={{ height: `${30 + (i === 2 ? 10 : i === 1 || i === 3 ? 6 : 0)}px`, rotate: `${deg}deg`, translate: "0 -8px" }}
            />
          ))}
        </div>
      </div>

      <div
        aria-hidden
        className={`pointer-events-none absolute inset-x-0 bottom-[16vh] flex justify-center transition-all duration-[1400ms] ease-out ${
          idleHint ? "translate-y-0 opacity-100 blur-0" : "translate-y-1 opacity-0 blur-[3px]"
        }`}
      >
        <ScriptText label="reach" className="text-xl text-glow-blue/80" />
      </div>
    </div>
  );
}
