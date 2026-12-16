import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { portfolioConfig } from '../data/portfolioData';
import { ArrowGreenLeft, ArrowGreenRight, CircularBadge } from './SvgAccents';
import { GithubIcon, ReactIcon, NodeJsIcon } from './Icons';
import { Typewriter } from './Typewriter';

interface HeroSectionProps {
  theme?: 'classic' | 'cyber';
  isOptimized?: boolean;
}

const FOCUS_STACKS = [
  {
    tag: portfolioConfig.hero.card1.tag,
    title: portfolioConfig.hero.card1.title,
    points: portfolioConfig.hero.card1.points,
  },
  {
    tag: '3D & Graphics',
    title: 'Three.js & WebGL',
    points: 'Interactive scenes',
  },
  {
    tag: 'AI & Tooling',
    title: 'AI & Automation',
    points: 'Gemini API & MCP',
  },
];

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
const KineticGrid: React.FC<{ theme?: 'classic' | 'cyber'; disabled?: boolean }> = ({
  theme = 'classic',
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

    const lineBase = theme === 'cyber' ? 'rgba(90,140,255,0.16)' : 'rgba(255,255,255,0.15)';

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
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      if (raf !== null) cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [theme, staticOnly]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
      style={{
        maskImage: 'linear-gradient(to bottom, black 72%, transparent 100%)',
        WebkitMaskImage: 'linear-gradient(to bottom, black 72%, transparent 100%)',
      }}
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

// Component for typewriter-style heading reveal (renders as span inside unified h1)
const TypingHeading: React.FC<{
  text: string;
  delayMs?: number;
  speedMs?: number;
  className?: string;
  textColorClass?: string;
}> = ({ text, delayMs = 0, speedMs = 110, className = '', textColorClass = 'text-white' }) => {
  const [displayedLength, setDisplayedLength] = useState(0);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;

    const timeout = setTimeout(() => {
      let current = 0;
      interval = setInterval(() => {
        current += 1;
        setDisplayedLength(current);
        if (current >= text.length) {
          clearInterval(interval);
        }
      }, speedMs);
    }, delayMs);

    return () => {
      clearTimeout(timeout);
      clearInterval(interval);
    };
  }, [text, delayMs, speedMs]);

  const isTyping = displayedLength < text.length;

  return (
    <span className="inline-flex items-baseline">
      <span className={`${className} ${textColorClass} hero-heading-shadow`}>
        {text.slice(0, displayedLength)}
      </span>
      {isTyping && (
        <span
          aria-hidden="true"
          className="text-[#CCFF00] font-black text-[clamp(2.5rem,8vw,110px)] leading-none ml-1 animate-pulse hero-heading-shadow"
        >
          _
        </span>
      )}
    </span>
  );
};

// Hook for 3D tilt on hover (Hero glass cards) — updates CSS transform and
// sheen CSS variables directly via rAF so mouse movement never triggers re-renders.
function useTilt3D(maxDeg: number = 12, disabled: boolean = false) {
  const targetRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);

  const resetEl = useCallback((el: HTMLDivElement | null) => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (!el) return;
    el.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg)';
    el.style.transition = 'transform 0.4s ease-out';
    el.style.setProperty('--sheen-x', '50%');
    el.style.setProperty('--sheen-y', '50%');
  }, []);

  useEffect(() => {
    if (disabled) resetEl(targetRef.current);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [disabled, resetEl]);

  const onMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (disabled) return;
      const el = e.currentTarget;
      targetRef.current = el;
      const clientX = e.clientX;
      const clientY = e.clientY;
      if (rafRef.current !== null) return;
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        const dx = (clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
        const dy = (clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
        el.style.transform = `perspective(800px) rotateX(${-dy * maxDeg}deg) rotateY(${dx * maxDeg}deg)`;
        el.style.transition = 'transform 0.1s ease-out';
        el.style.setProperty('--sheen-x', `${50 - dx * 40}%`);
        el.style.setProperty('--sheen-y', `${50 - dy * 40}%`);
      });
    },
    [maxDeg, disabled]
  );

  const onMouseLeave = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      resetEl(e.currentTarget);
    },
    [resetEl]
  );

  return { onMouseMove, onMouseLeave };
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  theme = 'classic',
  isOptimized = false,
}) => {
  const [hasInteracted, setHasInteracted] = useState(false);
  const [stackIndex, setStackIndex] = useState(0);

  const heroAreaRef = useRef<HTMLDivElement>(null);
  const isDraggingCard1Ref = useRef(false);
  const isDraggingCard2Ref = useRef(false);
  const dragResetTimer1Ref = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const dragResetTimer2Ref = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const onFirstDrag = useCallback(() => {
    setHasInteracted(true);
  }, []);

  useEffect(() => {
    return () => {
      if (dragResetTimer1Ref.current) clearTimeout(dragResetTimer1Ref.current);
      if (dragResetTimer2Ref.current) clearTimeout(dragResetTimer2Ref.current);
    };
  }, []);

  const card1Tilt = useTilt3D(12, isOptimized);
  const card2Tilt = useTilt3D(12, isOptimized);
  const activeStack = FOCUS_STACKS[stackIndex];

  return (
    <section
      // Full-bleed: no max-width cap on the section itself, so the KineticGrid
      // canvas (absolute inset-0) covers the hero edge to edge on wide
      // screens instead of stopping at a 1440px container with plain empty
      // bands on both sides. Content stays centred via its own max-w wrappers.
      // overflow-x-clip (not overflow-hidden) so dragged objects are never
      // hard-clipped vertically at the hero boundary; horizontal clipping at
      // the viewport edge plus the App root's overflow-x-clip keeps the page
      // from ever shifting sideways.
      className="relative z-10 pt-16 sm:pt-20 md:pt-24 lg:pt-28 pb-20 md:pb-32 px-4 flex flex-col items-center justify-center w-full overflow-x-clip"
    >
      {/* Drag bounds for the words/glass cards: inset from the hero edges so a
          dragged object (rotated/scaled while dragging, so its visual box is
          bigger than its layout box) always stays fully visible inside the
          hero instead of being cut off at the edge. Combined with
          dragElastic={0} there is no overshoot past these bounds. */}
      <div
        ref={heroAreaRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-2 inset-y-6 sm:inset-10"
      />
      <KineticGrid theme={theme} disabled={isOptimized} />

      {/* Ambient Cyber Theme Glow (Normal Mode only) */}
      {theme === 'cyber' && !isOptimized && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          <div className="absolute -top-24 left-1/4 w-[460px] h-[460px] rounded-full bg-[#0038FF]/20 blur-[120px]" />
          <div className="absolute bottom-0 right-1/5 w-[380px] h-[380px] rounded-full bg-[#CCFF00]/10 blur-[110px]" />
        </div>
      )}

      {/* Status badge: one unified pill — typing phrase + Always Curious */}
      <motion.div
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 flex items-center gap-2 sm:gap-2.5 rounded-none border-2 border-[#00145C] bg-[#00145C] px-3.5 sm:px-5 py-2 sm:py-2.5 shadow-[4px_4px_0_#CCFF00] mb-6 sm:mb-8 md:mb-12 max-w-[calc(100vw-2rem)]"
      >
        <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[#CCFF00] animate-ping shrink-0"></span>
        <HeroBadgeText phrases={HERO_BADGE_PHRASES} disabled={isOptimized} />
        <span className="hidden sm:inline text-white/40">•</span>
        <span className="hidden sm:inline text-[#CCFF00] font-bold text-xs uppercase tracking-wider whitespace-nowrap">
          Always Curious
        </span>
      </motion.div>

      {/* Massive Typography & Elements Container */}
      <div className="relative w-full max-w-5xl mx-auto flex flex-col items-center justify-center text-center z-10 mt-4 md:mt-8 mb-12 md:mb-16">

        {/* Unified Single H1 with Individually Draggable Words (Free Placement) */}
        <h1 className="w-full flex flex-col items-center relative z-10 space-y-1 md:space-y-3 m-0 p-0">

          {/* CODE */}
          <div className="w-full flex justify-start pl-[4%] sm:pl-[8%] md:pl-[22%] relative z-30">
            <motion.div
              drag
              dragConstraints={heroAreaRef}
              dragElastic={0}
              dragMomentum={false}
              whileHover={{ scale: 1.03 }}
              whileDrag={{
                scale: 1.08,
                rotate: 3,
                zIndex: 50,
                filter: 'drop-shadow(0 12px 30px rgba(204,255,0,0.4))',
                cursor: 'grabbing',
              }}
              onDragStart={onFirstDrag}
              className="w-fit cursor-grab"
              style={{ touchAction: 'none' }}
            >
              <TypingHeading
                text={portfolioConfig.hero.heading1}
                delayMs={150}
                speedMs={120}
                textColorClass="text-[#CCFF00]"
                className="text-[clamp(3.2rem,11vw,165px)] font-black leading-[0.85] tracking-tighter m-0 p-0 uppercase select-none transition-transform hover:scale-[1.02]"
              />
            </motion.div>
          </div>

          {/* LEARN */}
          <div className="w-full flex justify-center relative z-20">
            <motion.div
              drag
              dragConstraints={heroAreaRef}
              dragElastic={0}
              dragMomentum={false}
              whileHover={{ scale: 1.03 }}
              whileDrag={{
                scale: 1.08,
                rotate: 3,
                zIndex: 50,
                filter: 'drop-shadow(0 12px 30px rgba(204,255,0,0.4))',
                cursor: 'grabbing',
              }}
              onDragStart={onFirstDrag}
              className="w-fit cursor-grab"
              style={{ touchAction: 'none' }}
            >
              <TypingHeading
                text={portfolioConfig.hero.heading2}
                delayMs={700}
                speedMs={110}
                textColorClass="text-white"
                className="text-[clamp(3.8rem,14vw,220px)] font-black leading-[0.85] tracking-tighter m-0 p-0 uppercase select-none transition-transform hover:scale-[1.02]"
              />
            </motion.div>
          </div>

          {/* REPEAT */}
          <div className="w-full flex justify-start pl-[8%] sm:pl-[14%] md:pl-[28%] relative z-10">
            <motion.div
              drag
              dragConstraints={heroAreaRef}
              dragElastic={0}
              dragMomentum={false}
              whileHover={{ scale: 1.03 }}
              whileDrag={{
                scale: 1.08,
                rotate: 3,
                zIndex: 50,
                filter: 'drop-shadow(0 12px 30px rgba(204,255,0,0.4))',
                cursor: 'grabbing',
              }}
              onDragStart={onFirstDrag}
              className="w-fit cursor-grab"
              style={{ touchAction: 'none' }}
            >
              <TypingHeading
                text={portfolioConfig.hero.heading3}
                delayMs={1350}
                speedMs={100}
                textColorClass="text-white"
                className="text-[clamp(3.2rem,11vw,165px)] font-black leading-[0.85] tracking-tighter m-0 p-0 uppercase select-none transition-transform hover:scale-[1.02]"
              />
            </motion.div>
          </div>

        </h1>

        {/* Interaction Hint Badge */}
        <motion.p
          initial={{ opacity: 0.7 }}
          animate={{ opacity: hasInteracted ? 0 : 0.75 }}
          className="text-white/75 text-xs font-medium mt-6 tracking-wide"
        >
          Drag words and cards anywhere in the hero. Refresh to reset
        </motion.p>

        {/* Absolute Overlays (Cards, Arrows, Badge) */}
        <div className="absolute inset-0 w-full h-full pointer-events-none">

          {/* Floating Glass Card 1 (Bottom Left) — Free Placement + Click to Cycle Focus Stack */}
          <motion.div
            animate={{ y: [0, -15, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            className="absolute bottom-[-4%] sm:bottom-[1%] md:bottom-[4%] left-[-2%] sm:left-[4%] md:left-[16%] z-30 pointer-events-auto scale-80 sm:scale-90 md:scale-100 origin-bottom-left"
          >
            <motion.div
              drag
              dragConstraints={heroAreaRef}
              dragElastic={0}
              dragMomentum={false}
              whileHover={{ scale: 1.05 }}
              whileDrag={{
                scale: 1.08,
                rotate: 3,
                zIndex: 50,
                // No `filter` here on purpose: a filter on this wrapper breaks the
                // glass card's backdrop-blur in Chromium while dragging (the frosted
                // background turns transparent until release). boxShadow is safe.
                boxShadow: '0 24px 48px rgba(204,255,0,0.35)',
                cursor: 'grabbing',
              }}
              onDragStart={() => {
                if (dragResetTimer1Ref.current) clearTimeout(dragResetTimer1Ref.current);
                isDraggingCard1Ref.current = true;
                onFirstDrag();
              }}
              onDragEnd={() => {
                dragResetTimer1Ref.current = setTimeout(() => {
                  isDraggingCard1Ref.current = false;
                }, 50);
              }}
              onClick={() => {
                if (isDraggingCard1Ref.current) return;
                setStackIndex((prev) => (prev + 1) % FOCUS_STACKS.length);
              }}
              role="button"
              tabIndex={0}
              aria-label={`Focus stack: ${activeStack.title}. Click to switch focus stack.`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setStackIndex((prev) => (prev + 1) % FOCUS_STACKS.length);
                }
              }}
              className="cursor-grab"
              style={{ touchAction: 'none' }}
            >
              <div
                onMouseMove={card1Tilt.onMouseMove}
                onMouseLeave={card1Tilt.onMouseLeave}
                className="glass-fallback-bright w-40 sm:w-48 md:w-56 aspect-[3/3.6] bg-white/20 backdrop-blur-xl border border-white/40 rounded-none p-4 sm:p-5 flex flex-col items-center justify-center rotate-[-8deg] sm:rotate-[-10deg] shadow-2xl hover:rotate-0 hover:bg-white/30 transition-all duration-500 group hover:shadow-[0_20px_40px_rgba(204,255,0,0.25)] relative overflow-hidden"
                style={{
                  transform: 'perspective(800px) rotateX(0deg) rotateY(0deg)',
                  transition: 'transform 0.4s ease-out',
                  backdropFilter: 'blur(16px)',
                  WebkitBackdropFilter: 'blur(16px)',
                }}
              >
                <div
                  className="absolute inset-0 rounded-none opacity-15 pointer-events-none"
                  style={{
                    background: 'radial-gradient(circle at var(--sheen-x, 50%) var(--sheen-y, 50%), rgba(255,255,255,0.8) 0%, transparent 60%)',
                  }}
                />
                <div className="w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 bg-black/85 rounded-full flex items-center justify-center mb-2 sm:mb-3 shadow-inner border-2 sm:border-[3px] border-white/50 overflow-hidden gap-1 sm:gap-1.5 p-1.5 sm:p-2 group-hover:scale-110 transition-transform">
                  <div className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 flex items-center justify-center text-[#61DAFB] group-hover:rotate-45 transition-transform duration-500">
                    <ReactIcon className="w-full h-full" />
                  </div>
                  <div className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 flex items-center justify-center text-[#5FA04E] group-hover:-rotate-45 transition-transform duration-500">
                    <NodeJsIcon className="w-full h-full" />
                  </div>
                </div>

                <div className="text-center">
                  <div className="inline-block bg-white text-black text-[8px] sm:text-[9px] md:text-[10px] font-black uppercase tracking-wider px-2 sm:px-2.5 py-0.5 rounded-none mb-1 shadow-sm group-hover:bg-[#CCFF00] transition-colors">
                    {activeStack.tag}
                  </div>
                  <p className="font-black text-xs sm:text-sm md:text-base text-black leading-tight drop-shadow-xs">
                    {activeStack.title}
                  </p>
                  <p className="text-[9px] sm:text-[10px] md:text-xs text-black/80 font-bold mt-0.5 sm:mt-1">
                    {activeStack.points}
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* Floating Glass Card 2 (Top Right) — Free Placement */}
          <motion.div
            animate={{ y: [0, -20, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            className="absolute top-[-3%] sm:top-[2%] md:top-[8%] right-[-2%] sm:right-[4%] md:right-[18%] z-30 pointer-events-auto scale-80 sm:scale-90 md:scale-100 origin-top-right"
          >
            <motion.div
              drag
              dragConstraints={heroAreaRef}
              dragElastic={0}
              dragMomentum={false}
              whileHover={{ scale: 1.05 }}
              whileDrag={{
                scale: 1.08,
                rotate: 3,
                zIndex: 50,
                // No `filter` here on purpose: a filter on this wrapper breaks the
                // glass card's backdrop-blur in Chromium while dragging (the frosted
                // background turns transparent until release). boxShadow is safe.
                boxShadow: '0 24px 48px rgba(204,255,0,0.35)',
                cursor: 'grabbing',
              }}
              onDragStart={() => {
                if (dragResetTimer2Ref.current) clearTimeout(dragResetTimer2Ref.current);
                isDraggingCard2Ref.current = true;
                onFirstDrag();
              }}
              onDragEnd={() => {
                dragResetTimer2Ref.current = setTimeout(() => {
                  isDraggingCard2Ref.current = false;
                }, 50);
              }}
              className="cursor-grab"
              style={{ touchAction: 'none' }}
            >
              <div
                onMouseMove={card2Tilt.onMouseMove}
                onMouseLeave={card2Tilt.onMouseLeave}
                className="w-40 sm:w-48 md:w-56 aspect-[3/3.6] rounded-none rotate-[8deg] sm:rotate-[10deg] shadow-2xl hover:rotate-0 transition-all duration-500 group hover:shadow-[0_20px_40px_rgba(204,255,0,0.25)] relative overflow-hidden"
                style={{
                  transform: 'perspective(800px) rotateX(0deg) rotateY(0deg)',
                  transition: 'transform 0.4s ease-out',
                }}
              >
                <a
                  href={portfolioConfig.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  draggable={false}
                  onClick={(e) => {
                    if (isDraggingCard2Ref.current) {
                      e.preventDefault();
                    }
                  }}
                  className="glass-fallback-bright w-full h-full bg-white/20 backdrop-blur-xl border border-white/40 rounded-none p-4 sm:p-5 flex flex-col items-center justify-center hover:bg-white/30 transition-colors relative overflow-hidden"
                  style={{
                    backdropFilter: 'blur(16px)',
                    WebkitBackdropFilter: 'blur(16px)',
                  }}
                >
                  <div
                    className="absolute inset-0 rounded-none opacity-15 pointer-events-none"
                    style={{
                      background: 'radial-gradient(circle at var(--sheen-x, 50%) var(--sheen-y, 50%), rgba(255,255,255,0.8) 0%, transparent 60%)',
                    }}
                  />
                <div className="w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 bg-black rounded-full flex items-center justify-center mb-2 sm:mb-3 shadow-inner border-2 sm:border-[3px] border-white/50 overflow-hidden text-white group-hover:scale-110 group-hover:bg-[#CCFF00] group-hover:text-black transition-all duration-300">
                  <GithubIcon className="w-8 h-8 sm:w-9 sm:h-9 md:w-11 md:h-11 transition-colors" />
                </div>

                <div className="text-center w-full">
                  <div className="inline-block bg-black text-[#CCFF00] text-[8px] sm:text-[9px] md:text-[10px] font-black uppercase tracking-wider px-2 sm:px-2.5 py-0.5 rounded-none mb-1 shadow-sm group-hover:bg-white group-hover:text-black transition-colors">
                    GITHUB
                  </div>

                  <p className="font-black text-xs sm:text-sm md:text-base text-black group-hover:text-[#0038FF] transition-colors leading-tight drop-shadow-xs">
                    @{portfolioConfig.hero.card2.handle}
                  </p>

                  <p className="text-[9px] sm:text-[10px] md:text-xs text-black/80 font-bold mt-0.5 sm:mt-1">
                    {portfolioConfig.hero.card2.status}
                  </p>
                </div>
                </a>
              </div>
            </motion.div>
          </motion.div>

          {/* Decorative Arrow Left */}
          <div className="hidden sm:block absolute bottom-[0%] left-[-2%] md:left-[6%] w-20 h-20 sm:w-24 sm:h-24 md:w-32 md:h-32 z-20 pointer-events-none">
            <ArrowGreenLeft />
          </div>

          {/* Decorative Arrow Right */}
          <div className="hidden sm:block absolute top-[0%] right-[-2%] md:right-[6%] w-20 h-20 sm:w-24 sm:h-24 md:w-32 md:h-32 z-20 pointer-events-none">
            <ArrowGreenRight />
          </div>

          {/* Circular Spinning Badge */}
          <div className="absolute bottom-[-16%] sm:bottom-[-14%] right-[0%] sm:right-[2%] md:right-[12%] z-40 pointer-events-auto">
            <CircularBadge text={portfolioConfig.hero.badgeText} />
          </div>
        </div>
      </div>
    </section>
  );
};
