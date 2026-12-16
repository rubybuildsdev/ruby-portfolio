import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';

const GREETINGS = [
  'Hey there!',
  'Currently building something new',
  'Scroll down to see my work',
  'Check out my GitHub repos',
  'Thanks for stopping by!',
];

interface ProfileAvatarProps {
  isOptimized?: boolean;
}

export const ProfileAvatar: React.FC<ProfileAvatarProps> = ({ isOptimized = false }) => {
  const reduceMotion = Boolean(useReducedMotion()) || isOptimized;
  const sectionRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const greetingTimeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const [greeting, setGreeting] = useState<string | null>(null);
  const glowOpacity = useMotionValue(0);

  // Scroll-linked parallax
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const parallaxY = useTransform(
    scrollYProgress,
    [0, 1],
    reduceMotion ? [0, 0] : [-24, 24]
  );

  // Ambient glow reacting to cursor distance
  useEffect(() => {
    if (
      reduceMotion ||
      window.matchMedia('(pointer: coarse)').matches ||
      typeof window === 'undefined'
    ) {
      return;
    }

    let rafId: number | null = null;

    const handleMove = (event: MouseEvent) => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        const el = frameRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const dx = event.clientX - centerX;
        const dy = event.clientY - centerY;
        const distance = Math.hypot(dx, dy);
        const maxDistance = 420;
        const proximity = Math.max(0, 1 - distance / maxDistance);
        glowOpacity.set(proximity);

      });
    };

    window.addEventListener('mousemove', handleMove);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [reduceMotion, glowOpacity]);

  useEffect(() => {
    return () => {
      if (greetingTimeout.current) clearTimeout(greetingTimeout.current);
    };
  }, []);

  function handleGreet() {
    const message = GREETINGS[Math.floor(Math.random() * GREETINGS.length)];
    setGreeting(message);
    if (greetingTimeout.current) clearTimeout(greetingTimeout.current);
    greetingTimeout.current = setTimeout(() => setGreeting(null), 1800);
  }

  return (
    <div ref={sectionRef} className="relative w-full flex flex-col items-center select-none">
      <motion.div style={{ y: parallaxY }} className="relative w-full flex flex-col items-center">
        {/* Idle breathing float */}
        <motion.div
          animate={reduceMotion ? undefined : { y: [0, -8, 0] }}
          transition={
            reduceMotion
              ? undefined
              : { duration: 3.6, repeat: Infinity, ease: 'easeInOut' }
          }
          className="relative w-full flex flex-col items-center"
        >
          {/* Cursor-distance reactive glow */}
          <motion.div
            aria-hidden="true"
            style={{ opacity: glowOpacity }}
            className="pointer-events-none absolute -inset-6 sm:-inset-8 rounded-[3rem] blur-2xl bg-[radial-gradient(circle,rgba(0,56,255,0.45),rgba(204,255,0,0.3)_55%,transparent_75%)]"
          />

          {/* Click-to-greet speech bubble */}
          <AnimatePresence>
            {greeting && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.9 }}
                transition={{ duration: 0.2 }}
                className="absolute -top-3 right-2 sm:right-4 z-20 bg-white border-2 border-black rounded-none px-3.5 py-2 shadow-[3px_3px_0px_#0038FF] pointer-events-none"
              >
                <span className="text-xs font-black text-black whitespace-nowrap">{greeting}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Avatar blended into the section: no frame, border or hard
              shadow — the photo edges fade out via mask so Ruby sits in
              the environment instead of inside a box. */}
          <motion.div
            ref={frameRef}
            whileHover={{ y: -6 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 350, damping: 25 }}
            onClick={handleGreet}
            role="button"
            aria-label="Say hi to Ruby"
            tabIndex={0}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                handleGreet();
              }
            }}
            className="group relative w-full aspect-[4/5] max-w-[300px] sm:max-w-[340px] md:max-w-[360px] cursor-pointer"
          >
            {/* Soft ambient wash behind the photo so the fade has
                something to melt into */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-10 bg-[radial-gradient(ellipse_at_center,rgba(0,56,255,0.16),rgba(204,255,0,0.12)_55%,transparent_75%)] blur-xl"
            />
            <img
              src="/images/profile/avatar-optimized.webp"
              alt="Ruby Profile Avatar"
              width={512}
              height={512}
              className="relative z-10 w-full h-full object-cover object-[center_top] group-hover:scale-[1.02] transition-transform duration-500"
              style={{
                maskImage:
                  'linear-gradient(to right, transparent 0%, black 14%, black 86%, transparent 100%), linear-gradient(to bottom, transparent 0%, black 9%, black 78%, transparent 100%)',
                WebkitMaskImage:
                  'linear-gradient(to right, transparent 0%, black 14%, black 86%, transparent 100%), linear-gradient(to bottom, transparent 0%, black 9%, black 78%, transparent 100%)',
                maskComposite: 'intersect',
                WebkitMaskComposite: 'source-in',
              }}
              loading="eager"
              decoding="async"
              fetchPriority="high"
            />
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
};
