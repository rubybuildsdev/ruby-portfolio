import React, { useState, useEffect, useRef } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { portfolioConfig } from '../data/portfolioData';
import { Typewriter } from './Typewriter';

interface HeroSectionProps {
  isOptimized?: boolean;
}

// Hero badge lines (module-level so the array identity is stable across
// renders — the Typewriter loop must never restart on parent re-renders).
const HERO_BADGE_PHRASES = [
  "playing with small web tools as I learn",
  "trying out little open source experiments",
  "experimenting with AI while learning",
];

// Kinetic Grid hero background (own implementation, inspired by the Satori UI
// concept on 21st.dev — no 21st source/credits used). A canvas grid whose
// lines bend strongly toward the pointer (the "jaring" web effect Ruby
// likes) with small lime nodes glowing at intersections near the pointer,
// and ripple on click. This is the ONLY hero grid:
// the old CSS .bg-grid-pattern layer in App.tsx was removed because the
// two misaligned grids (64px CSS + 48px canvas) looked duplicated. The canvas itself is
// pointer-events-none and listens on window, so hero text, buttons and the
// draggable glass cards stay fully clickable/draggable and scroll is never
// intercepted. Animation pauses off-viewport / on hidden tabs, stops once
// settled, caps devicePixelRatio, ignores touch pointers, and renders a
// single static frame under prefers-reduced-motion / Lite Mode.
const KineticGrid: React.FC<{ disabled?: boolean }> = ({
  disabled = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reduceMotion = useReducedMotion();
  const staticOnly = disabled || !!reduceMotion;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const SPACING = 48;
    const RADIUS = 190;
    let width = 0;
    let height = 0;
    let raf: number | null = null;
    let visible = true;
    let pointerX = -9999;
    let pointerY = -9999;
    let strength = 0; // eases 0..1 as the pointer enters/leaves
    let pointerInside = false;
    const ripples: { x: number; y: number; start: number }[] = [];

    const lineBase = getComputedStyle(document.documentElement).getPropertyValue('--hero-grid').trim() || 'rgba(255,255,255,0.15)';

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const displace = (x: number, y: number, now: number): [number, number, number] => {
      let dx = 0;
      let dy = 0;
      let glow = 0;
      if (strength > 0.001) {
        const vx = pointerX - x;
        const vy = pointerY - y;
        const dist = Math.hypot(vx, vy);
        if (dist < RADIUS && dist > 0.001) {
          const falloff = (1 - dist / RADIUS) ** 2;
          const pull = falloff * 26 * strength;
          dx += (vx / dist) * pull;
          dy += (vy / dist) * pull;
          glow = Math.max(glow, falloff * strength);
        }
      }
      for (const ripple of ripples) {
        const age = (now - ripple.start) / 1000;
        const ringRadius = age * 420;
        const vx = x - ripple.x;
        const vy = y - ripple.y;
        const dist = Math.hypot(vx, vy);
        const band = Math.abs(dist - ringRadius);
        if (band < 70 && dist > 0.001) {
          const amp = (1 - band / 70) * Math.max(0, 1 - age / 1.1) * 16;
          dx += (vx / dist) * amp;
          dy += (vy / dist) * amp;
          glow = Math.max(glow, (1 - band / 70) * Math.max(0, 1 - age / 1.1));
        }
      }
      return [x + dx, y + dy, glow];
    };

    const draw = (now: number) => {
      ctx.clearRect(0, 0, width, height);
      const cols = Math.ceil(width / SPACING) + 1;
      const rows = Math.ceil(height / SPACING) + 1;
      // Vertical lines, sampled every half-cell so the bend looks smooth.
      for (let c = 0; c < cols; c++) {
        const x = c * SPACING;
        ctx.beginPath();
        for (let y = 0; y <= height + SPACING / 2; y += SPACING / 2) {
          const [px, py] = displace(x, Math.min(y, height), now);
          if (y === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = lineBase;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      for (let r = 0; r < rows; r++) {
        const y = r * SPACING;
        ctx.beginPath();
        for (let x = 0; x <= width + SPACING / 2; x += SPACING / 2) {
          const [px, py] = displace(Math.min(x, width), y, now);
          if (x === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = lineBase;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      // Lime nodes near the pointer / ripple ring — the brutalist accent.
      if (strength > 0.01 || ripples.length > 0) {
        for (let c = 0; c < cols; c++) {
          for (let r = 0; r < rows; r++) {
            const [px, py, glow] = displace(c * SPACING, r * SPACING, now);
            if (glow > 0.12) {
              ctx.beginPath();
              ctx.arc(px, py, 1.6 + glow * 2.2, 0, Math.PI * 2);
              ctx.fillStyle = `rgba(204,255,0,${(glow * 0.85).toFixed(3)})`;
              ctx.fill();
            }
          }
        }
      }
    };

    const frame = (now: number) => {
      raf = null;
      strength += ((pointerInside ? 1 : 0) - strength) * 0.08;
      for (let i = ripples.length - 1; i >= 0; i--) {
        if (now - ripples[i].start > 1150) ripples.splice(i, 1);
      }
      draw(now);
      const settled = !pointerInside && ripples.length === 0 && strength < 0.01;
      if (!settled && visible && !document.hidden) {
        raf = requestAnimationFrame(frame);
      } else if (settled) {
        strength = 0;
        draw(now); // one clean static frame, then stop burning rAF
      }
    };

    const start = () => {
      if (staticOnly || raf !== null || !visible || document.hidden) return;
      raf = requestAnimationFrame(frame);
    };

    const toLocal = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      return { x: clientX - rect.left, y: clientY - rect.top, rect };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return; // touch: no hover bend
      const { x, y, rect } = toLocal(e.clientX, e.clientY);
      pointerInside = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height;
      if (pointerInside) {
        pointerX = x;
        pointerY = y;
      }
      start();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const { x, y, rect } = toLocal(e.clientX, e.clientY);
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;
      ripples.push({ x, y, start: performance.now() });
      if (ripples.length > 4) ripples.shift();
      start();
    };

    const onVisibility = () => {
      if (document.hidden) {
        if (raf !== null) cancelAnimationFrame(raf);
        raf = null;
      } else {
        start();
      }
    };

    resize();
    draw(performance.now());

    const resizeObserver = new ResizeObserver(() => {
      resize();
      draw(performance.now());
      start();
    });
    resizeObserver.observe(canvas);

    if (staticOnly) {
      return () => resizeObserver.disconnect();
    }

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
        if (!visible && raf !== null) {
          cancelAnimationFrame(raf);
          raf = null;
        } else {
          start();
        }
      },
      { threshold: 0.02 }
    );
    intersectionObserver.observe(canvas);
    // Theme toggle changes --hero-grid; redraw so lines recolour at once.
    const themeObserver = new MutationObserver(() => draw(performance.now()));
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      if (raf !== null) cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      themeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [staticOnly]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
    />
  );
};

// Hero badge typing text: the original Typewriter effect, restored at
// Ruby's request. The longest phrase is rendered invisibly underneath to
// reserve width, so the single unified pill never resizes while typing.
// Reduced motion / Lite Mode: phrases swap plainly every 3s, no typing.
const HeroBadgeText: React.FC<{ phrases: string[]; disabled?: boolean }> = ({
  phrases,
  disabled = false,
}) => {
  const reduceMotion = useReducedMotion();
  const still = disabled || !!reduceMotion;
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!still || phrases.length < 2) return;
    const id = setInterval(() => {
      if (!document.hidden) setIndex((prev) => (prev + 1) % phrases.length);
    }, 3000);
    return () => clearInterval(id);
  }, [still, phrases]);

  const longest = phrases.reduce((a, b) => (b.length > a.length ? b : a), '');

  return (
    <span className="relative inline-flex min-w-0 items-center font-mono text-[10px] min-[400px]:text-[11px] sm:text-sm font-bold text-white">
      <span className="sr-only">{phrases.join('. ')}</span>
      <span aria-hidden="true" className="invisible whitespace-nowrap">
        {longest}
        <span className="ml-0.5">▋</span>
      </span>
      <span aria-hidden="true" className="absolute left-0 top-1/2 -translate-y-1/2 whitespace-nowrap">
        {still ? (
          <span>{phrases[index % phrases.length]}</span>
        ) : (
          <Typewriter phrases={phrases} className="text-white" cursorClassName="text-[#CCFF00]" />
        )}
      </span>
    </span>
  );
};

// Hero overhaul (mockup approved by Ruby, 2026-12-17): the Profile
// section is gone — its avatar, bio and stats live here now. Giant white
// RUBY behind a large transparent cutout grounded at the hero base,
// CODE / LEARN / REPEAT top-left, bio bottom-left, stat cards right,
// typing badge overlapping the avatar, tech marquee strip closing the
// hero (rendered by App right after this section). Colours come from
// the theme tokens in index.css: electric blue in classic, dark navy
// in cyber — the grid, lime nodes and white RUBY stay alive in both.
export const HeroSection: React.FC<HeroSectionProps> = ({
  isOptimized = false,
}) => {
  const reduceMotion = useReducedMotion();
  const tiltDisabled = isOptimized || !!reduceMotion;

  // Avatar head/body tilt following the cursor: tiny translate only (rotate resampling blurred the avatar)
  // around a bottom pivot, spring-smoothed so it reads as leaning, not
  // warping. Eyes are never warped. Motion values update outside React
  // state, so pointer movement never re-renders the hero (which would
  // restart the badge Typewriter). Disabled on touch / reduced motion /
  // Lite Mode.
  const tiltX = useMotionValue(0);
  const smoothX = useSpring(tiltX, { stiffness: 60, damping: 18, mass: 0.6 });
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (tiltDisabled) {
      tiltX.set(0);
      return;
    }
    const section = sectionRef.current;
    if (!section) return;

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const rect = section.getBoundingClientRect();
      if (rect.width === 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1; // -1..1
      const clamped = Math.max(-1, Math.min(1, nx));
      tiltX.set(clamped * 6);
    };
    const onPointerLeave = () => {
      tiltX.set(0);
    };

    section.addEventListener('pointermove', onPointerMove, { passive: true });
    section.addEventListener('pointerleave', onPointerLeave);
    return () => {
      section.removeEventListener('pointermove', onPointerMove);
      section.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [tiltDisabled, tiltX]);

  const totalProjects = portfolioConfig.projects.length;
  const deployedProjects = portfolioConfig.projects.filter(
    (project) => project.demoUrl && project.demoUrl.trim() !== ''
  ).length;

  const wordStyle: React.CSSProperties = {
    fontFamily: '"Arial Black", Impact, sans-serif',
    WebkitTextStroke: '2px var(--hero-stroke)',
    textShadow: '4px 4px 0 var(--hero-stroke)',
  };

  return (
    <section
      ref={sectionRef}
      className="relative z-10 w-full overflow-x-clip bg-[var(--hero)] transition-colors duration-500"
      aria-label="Ruby — introduction"
    >
      <KineticGrid disabled={isOptimized} />

      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col items-center px-4 pt-8 sm:px-6 lg:block lg:h-[min(920px,calc(100svh-64px))] lg:min-h-[720px] lg:px-14 lg:pt-0">
        {/* CODE / LEARN / REPEAT — top-left on desktop */}
        <div
          aria-hidden="true"
          className="relative z-20 self-start font-black uppercase leading-[0.95] tracking-tight lg:absolute lg:left-14 lg:top-[25%] xl:left-20"
        >
          <div className="text-4xl text-white sm:text-5xl lg:text-5xl xl:text-6xl" style={wordStyle}>
            CODE
          </div>
          <div className="text-4xl text-[#CCFF00] sm:text-5xl lg:text-5xl xl:text-6xl" style={wordStyle}>
            LEARN
          </div>
          <div className="text-4xl text-white sm:text-5xl lg:text-5xl xl:text-6xl" style={wordStyle}>
            REPEAT
          </div>
        </div>

        {/* Giant RUBY behind the avatar */}
        <h1
          className="relative z-0 mt-2 select-none text-center font-black uppercase leading-[0.82] tracking-tighter text-white lg:absolute lg:inset-x-0 lg:top-[14%] lg:mt-0"
          style={{
            fontFamily: '"Arial Black", Impact, sans-serif',
            fontSize: 'clamp(4.5rem, 19vw, 17rem)',
            WebkitTextStroke: '3px var(--hero-stroke)',
            textShadow: '8px 8px 0 var(--hero-stroke)',
          }}
        >
          RUBY
        </h1>

        {/* Typing badge overlapping the avatar */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.25 }}
          className="relative z-40 order-first mb-4 lg:mb-0 flex max-w-[calc(100vw-2rem)] items-center gap-2 border-2 border-white bg-[#00145C] px-4 py-2.5 shadow-[6px_6px_0_#CCFF00] sm:px-5 sm:py-3 lg:absolute lg:top-8 lg:inset-x-0 lg:mx-auto lg:w-fit lg:mt-0"
        >
          <span aria-hidden="true" className="font-mono text-sm font-black text-[#CCFF00]">
            &gt;
          </span>
          <HeroBadgeText phrases={HERO_BADGE_PHRASES} disabled={isOptimized} />
        </motion.div>


        {/* Avatar cutout, grounded at the hero base, leaning to cursor */}
        <motion.div
          className="relative z-10 -mt-[12vw] w-[min(68vw,300px)] sm:-mt-20 lg:absolute lg:bottom-0 lg:left-[calc(50%-min(15vw,210px))] lg:mt-0 lg:w-[min(30vw,420px)]"
          style={
            tiltDisabled
              ? { transformOrigin: '50% 100%' }
              : { x: smoothX, transformOrigin: '50% 100%', willChange: 'transform' }
          }
        >
          <img
            src="/images/profile/avatar-hero.webp"
            onError={(e) => { e.currentTarget.src = '/images/profile/avatar-cutout.svg'; }}
            alt="Ruby"
            width={1470}
            height={1933}
            className="block h-auto w-full"
            loading="eager"
            decoding="async"
            fetchPriority="high"
            draggable={false}
          />
        </motion.div>

        {/* Bio — bottom-left on desktop, below badge on mobile */}
        <div className="relative z-20 mt-8 w-full max-w-md self-start pb-2 lg:absolute lg:bottom-[12%] lg:left-14 lg:mt-0 lg:max-w-[360px] xl:left-20 lg:pb-0">
          <p className="text-xl font-black leading-snug text-white sm:text-2xl">
            I&rsquo;m Ruby, from Indonesia.
          </p>
          <p className="mt-1.5 text-base leading-relaxed text-white/85 sm:text-lg">
            I learn best by shipping — Ngocehin, CubeSolver 3D, Pink Outdoor.
          </p>
        </div>

        {/* Stat cards — right on desktop, row on mobile */}
        <div className="relative z-20 mt-6 flex w-full max-w-md gap-3 self-start pb-10 sm:gap-4 lg:absolute lg:bottom-[13%] lg:right-14 xl:right-20 lg:mt-0 lg:w-auto lg:flex-col lg:pb-0">
          <div className="flex flex-1 items-center gap-3 border-[3px] border-[var(--stat-line)] bg-[var(--stat-bg)] px-4 py-3 shadow-[6px_6px_0_var(--stat-line)] lg:flex-none lg:px-5">
            <span className="text-4xl font-black leading-none text-[var(--stat-ink)]">{deployedProjects}</span>
            <span className="font-mono text-sm font-black uppercase tracking-wide text-[var(--stat-ink)]">
              Deployed
            </span>
          </div>
          <div className="flex flex-1 items-center gap-3 border-[3px] border-[var(--stat-line)] bg-[var(--stat-bg)] px-4 py-3 shadow-[6px_6px_0_var(--stat-line)] lg:flex-none lg:px-5">
            <span className="text-4xl font-black leading-none text-[var(--stat-ink)]">{totalProjects}</span>
            <span className="font-mono text-sm font-black uppercase tracking-wide text-[var(--stat-ink)]">
              Projects
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
