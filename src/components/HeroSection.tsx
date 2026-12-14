import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'motion/react';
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
// renders — an inline array here used to reset the Typewriter on every
// HeroSection re-render, pinning it on the first phrase).
const HERO_BADGE_PHRASES = [
  "playing with small web tools as I learn",
  "trying out little open source experiments",
  "experimenting with AI while learning",
];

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
      ref={heroAreaRef}
      className="relative z-10 pt-16 sm:pt-20 md:pt-24 lg:pt-28 pb-20 md:pb-32 px-4 flex flex-col items-center justify-center w-full max-w-[1440px] mx-auto overflow-hidden"
    >
      {/* Ambient Cyber Theme Glow (Normal Mode only) */}
      {theme === 'cyber' && !isOptimized && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          <div className="absolute -top-24 left-1/4 w-[460px] h-[460px] rounded-full bg-[#0038FF]/20 blur-[120px]" />
          <div className="absolute bottom-0 right-1/5 w-[380px] h-[380px] rounded-full bg-[#CCFF00]/10 blur-[110px]" />
        </div>
      )}

      {/* Subtitle / Status Pill with Live Looping Typewriter */}
      <motion.div
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="glass-fallback-dark relative z-10 flex items-center gap-2 sm:gap-2.5 bg-black/40 backdrop-blur-md border border-white/30 px-3.5 sm:px-5 py-1.5 sm:py-2 rounded-full mb-6 sm:mb-8 md:mb-12 text-white text-xs md:text-sm font-semibold shadow-xl max-w-[calc(100vw-2rem)]"
      >
        <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[#CCFF00] animate-ping shrink-0"></span>
        <Typewriter
          phrases={HERO_BADGE_PHRASES}
          typingSpeed={75}
          deletingSpeed={40}
          delayBetween={2200}
          className="text-white font-medium min-w-[170px] sm:min-w-[340px] truncate sm:overflow-visible"
          cursorClassName="text-[#CCFF00]"
        />
        <span className="hidden sm:inline text-white/40">•</span>
        <span className="hidden sm:inline text-[#CCFF00] font-bold text-xs uppercase tracking-wider">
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
              dragElastic={0.12}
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
              dragElastic={0.12}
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
              dragElastic={0.12}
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
              dragElastic={0.12}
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
                className="glass-fallback-bright w-40 sm:w-48 md:w-56 aspect-[3/3.6] bg-white/20 backdrop-blur-xl border border-white/40 rounded-[1.6rem] sm:rounded-[2rem] p-4 sm:p-5 flex flex-col items-center justify-center rotate-[-8deg] sm:rotate-[-10deg] shadow-2xl hover:rotate-0 hover:bg-white/30 transition-all duration-500 group hover:shadow-[0_20px_40px_rgba(204,255,0,0.25)] relative overflow-hidden"
                style={{
                  transform: 'perspective(800px) rotateX(0deg) rotateY(0deg)',
                  transition: 'transform 0.4s ease-out',
                  backdropFilter: 'blur(16px)',
                  WebkitBackdropFilter: 'blur(16px)',
                }}
              >
                <div
                  className="absolute inset-0 rounded-[1.6rem] sm:rounded-[2rem] opacity-15 pointer-events-none"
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
                  <div className="inline-block bg-white text-black text-[8px] sm:text-[9px] md:text-[10px] font-black uppercase tracking-wider px-2 sm:px-2.5 py-0.5 rounded-full mb-1 shadow-sm group-hover:bg-[#CCFF00] transition-colors">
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
              dragElastic={0.12}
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
                className="w-40 sm:w-48 md:w-56 aspect-[3/3.6] rounded-[1.6rem] sm:rounded-[2rem] rotate-[8deg] sm:rotate-[10deg] shadow-2xl hover:rotate-0 transition-all duration-500 group hover:shadow-[0_20px_40px_rgba(204,255,0,0.25)] relative overflow-hidden"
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
                  className="glass-fallback-bright w-full h-full bg-white/20 backdrop-blur-xl border border-white/40 rounded-[1.6rem] sm:rounded-[2rem] p-4 sm:p-5 flex flex-col items-center justify-center hover:bg-white/30 transition-colors relative overflow-hidden"
                  style={{
                    backdropFilter: 'blur(16px)',
                    WebkitBackdropFilter: 'blur(16px)',
                  }}
                >
                  <div
                    className="absolute inset-0 rounded-[1.6rem] sm:rounded-[2rem] opacity-15 pointer-events-none"
                    style={{
                      background: 'radial-gradient(circle at var(--sheen-x, 50%) var(--sheen-y, 50%), rgba(255,255,255,0.8) 0%, transparent 60%)',
                    }}
                  />
                <div className="w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 bg-black rounded-full flex items-center justify-center mb-2 sm:mb-3 shadow-inner border-2 sm:border-[3px] border-white/50 overflow-hidden text-white group-hover:scale-110 group-hover:bg-[#CCFF00] group-hover:text-black transition-all duration-300">
                  <GithubIcon className="w-8 h-8 sm:w-9 sm:h-9 md:w-11 md:h-11 transition-colors" />
                </div>

                <div className="text-center w-full">
                  <div className="inline-block bg-black text-[#CCFF00] text-[8px] sm:text-[9px] md:text-[10px] font-black uppercase tracking-wider px-2 sm:px-2.5 py-0.5 rounded-full mb-1 shadow-sm group-hover:bg-white group-hover:text-black transition-colors">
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
