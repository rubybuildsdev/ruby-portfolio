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
  "building stuff people actually find useful",
  "making ideas that actually solve something",
  "turning everyday problems into simple tools",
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
// bio mid-left, stat cards right,
// typing badge overlapping the avatar, tech marquee strip closing the
// hero (rendered by App right after this section). Colours come from
// the theme tokens in index.css: electric blue in classic, dark navy
// in cyber — the grid, lime nodes and white RUBY stay alive in both.
// Cartoon Ruby hero character (approved demo, 2026-12-24): the cartoon is
// the default character, its pupils follow the cursor across the hero and
// it blinks; hovering the character reveals the real photo only in a small
// soft feathered spot around the pointer, with a fading trail (~1.5s) so
// swept areas do not vanish instantly. No ring marker. All per-frame work
// writes styles through refs — React never re-renders on pointer move.
// Reduced motion / Lite Mode: still pupils, no blink, single soft reveal
// spot without the trail.
const PUPILS = [
  {
    src: '/images/profile/pupil-left.webp',
    left: '50.79%',
    top: '32.18%',
    width: '5.39%',
    clip:
      'polygon(45.25% 31.49%, 47.62% 30.01%, 51.9% 29.45%, 55.07% 30.38%, 56.42% 32.11%, 54.36% 34.1%, 50.63% 34.97%, 47.15% 34.1%, 45.8% 32.73%)',
  },
  {
    src: '/images/profile/pupil-right.webp',
    left: '68.07%',
    top: '31.93%',
    width: '4.91%',
    clip:
      'polygon(63.47% 32.11%, 65.77% 30.19%, 69.49% 29.45%, 72.74% 30.13%, 74.33% 31.49%, 72.19% 33.79%, 68.07% 34.59%, 65.06% 33.79%)',
  },
];

const CartoonAvatar: React.FC<{ disabled?: boolean }> = ({ disabled = false }) => {
  const reduceMotion = useReducedMotion();
  const still = disabled || !!reduceMotion;
  const charRef = useRef<HTMLDivElement | null>(null);
  const photoRef = useRef<HTMLImageElement | null>(null);
  const pupilRefs = useRef<(HTMLImageElement | null)[]>([]);

  useEffect(() => {
    const char = charRef.current;
    const photo = photoRef.current;
    if (!char || !photo) return;
    const section = char.closest('section');
    if (!section) return;

    let raf: number | null = null;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let blink = 1;
    let nextBlink = performance.now() + 2600;
    let blinkUntil = 0;
    const points: { x: number; y: number; born: number }[] = [];

    const applyMask = (now: number) => {
      const rect = char.getBoundingClientRect();
      const radius = Math.max(26, rect.width * 0.1);
      if (still) {
        const p = points[points.length - 1];
        if (!p) {
          photo.style.opacity = '0';
          return;
        }
        const mask = `radial-gradient(circle ${radius}px at ${p.x}px ${p.y}px, black 55%, transparent 100%)`;
        photo.style.webkitMaskImage = mask;
        photo.style.maskImage = mask;
        photo.style.opacity = '1';
        return;
      }
      for (let i = points.length - 1; i >= 0; i--) {
        if (now - points[i].born > 1500) points.splice(i, 1);
      }
      if (points.length === 0) {
        photo.style.opacity = '0';
        return;
      }
      const mask = points
        .map((p) => {
          const life = Math.max(0, 1 - (now - p.born) / 1500);
          return `radial-gradient(circle ${radius}px at ${p.x}px ${p.y}px, rgba(0,0,0,${life.toFixed(3)}) 55%, transparent 100%)`;
        })
        .join(',');
      photo.style.webkitMaskImage = mask;
      photo.style.maskImage = mask;
      photo.style.opacity = '1';
    };

    const frame = (now: number) => {
      raf = null;
      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;
      if (!still) {
        if (now >= nextBlink) {
          blinkUntil = now + 130;
          nextBlink = now + 2600 + Math.random() * 2200;
        }
        blink = now < blinkUntil ? 0.08 : 1;
      }
      const rect = char.getBoundingClientRect();
      const moveX = currentX * rect.width * 0.022;
      const moveY = Math.max(-1, Math.min(1, currentY)) * rect.height * 0.012;
      pupilRefs.current.forEach((pupil) => {
        if (pupil) {
          pupil.style.transform = `translate(calc(-50% + ${moveX.toFixed(2)}px), calc(-50% + ${moveY.toFixed(2)}px)) scaleY(${blink})`;
        }
      });
      applyMask(now);
      const settled =
        Math.abs(targetX - currentX) < 0.002 &&
        Math.abs(targetY - currentY) < 0.002 &&
        points.length === 0 &&
        blink === 1;
      if (!settled && !document.hidden) {
        raf = requestAnimationFrame(frame);
      }
    };

    const start = () => {
      if (raf === null && !document.hidden) raf = requestAnimationFrame(frame);
    };

    const onPointerMove = (e: PointerEvent) => {
      const sectionRect = section.getBoundingClientRect();
      if (sectionRect.width > 0) {
        targetX = Math.max(-1, Math.min(1, ((e.clientX - sectionRect.left) / sectionRect.width) * 2 - 1));
        targetY = Math.max(-1, Math.min(1, ((e.clientY - sectionRect.top) / sectionRect.height) * 2 - 1));
      }
      const rect = char.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x >= 0 && x <= rect.width && y >= 0 && y <= rect.height) {
        points.push({ x, y, born: performance.now() });
        if (points.length > 80) points.splice(0, points.length - 80);
      }
      start();
    };

    const onPointerLeave = () => {
      targetX = 0;
      targetY = 0;
      if (still) points.length = 0;
      start();
    };

    const onVisibility = () => {
      if (document.hidden && raf !== null) {
        cancelAnimationFrame(raf);
        raf = null;
      } else {
        start();
      }
    };

    // Wake the loop for blinks even when the pointer is idle.
    let blinkTimer: ReturnType<typeof setTimeout> | null = null;
    const scheduleBlink = () => {
      if (still) return;
      blinkTimer = setTimeout(() => {
        start();
        scheduleBlink();
      }, 2800 + Math.random() * 2200);
    };
    scheduleBlink();

    section.addEventListener('pointermove', onPointerMove, { passive: true });
    section.addEventListener('pointerleave', onPointerLeave);
    document.addEventListener('visibilitychange', onVisibility);
    start();

    return () => {
      if (raf !== null) cancelAnimationFrame(raf);
      if (blinkTimer !== null) clearTimeout(blinkTimer);
      section.removeEventListener('pointermove', onPointerMove);
      section.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [still]);

  return (
    <div ref={charRef} className="relative" style={{ touchAction: 'pan-y' }}>
      <img
        src="/images/profile/avatar-cartoon-v2.webp"
        alt="Ruby"
        width={900}
        height={1150}
        className="block h-auto w-full select-none"
        loading="eager"
        decoding="async"
        fetchPriority="high"
        draggable={false}
      />
      {PUPILS.map((pupil, i) => (
        <span
          key={pupil.src}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ clipPath: pupil.clip }}
        >
          <img
            ref={(el) => {
              pupilRefs.current[i] = el;
            }}
            src={pupil.src}
            alt=""
            draggable={false}
            className="absolute select-none"
            style={{
              left: pupil.left,
              top: pupil.top,
              width: pupil.width,
              height: 'auto',
              transform: 'translate(-50%, -50%)',
            }}
          />
        </span>
      ))}
      <img
        ref={photoRef}
        src="/images/profile/avatar-hero.webp"
        alt=""
        aria-hidden="true"
        width={1470}
        height={1933}
        className="pointer-events-none absolute inset-0 h-full w-full select-none object-contain object-bottom opacity-0"
        loading="eager"
        decoding="async"
        draggable={false}
      />
    </div>
  );
};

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

  return (
    <section
      ref={sectionRef}
      className="relative z-10 w-full overflow-x-clip bg-[var(--hero)] transition-colors duration-500"
      aria-label="Ruby — introduction"
    >
      <KineticGrid disabled={isOptimized} />

      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col items-center px-4 pt-8 sm:px-6 lg:block lg:h-[min(920px,calc(100svh-64px))] lg:min-h-[720px] lg:px-14 lg:pt-0">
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
          <CartoonAvatar disabled={isOptimized} />
        </motion.div>

        {/* Bio — mid-left on desktop, below avatar on mobile */}
        <div className="relative z-20 mt-8 w-full max-w-md self-start pb-2 lg:absolute lg:left-14 lg:top-[46%] lg:mt-0 lg:max-w-[320px] xl:left-20 xl:max-w-[360px] lg:pb-0">
          <p className="text-xl font-black leading-snug text-white sm:text-2xl">
            Hi, I&rsquo;m Ruby.
          </p>
          <p className="mt-1.5 text-base leading-relaxed text-white/85 sm:text-lg">
            I build things, debug the chaos, and somehow end up with apps that actually work!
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
