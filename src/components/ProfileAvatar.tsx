import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { AVATAR_CUTOUT_MASK } from './avatarCutoutMask';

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
  const greetingTimeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const [greeting, setGreeting] = useState<string | null>(null);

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

          {/* Avatar cutout: the studio background is removed via an
              alpha silhouette mask (see avatarCutoutMask.ts), so Ruby
              stands directly on the section background — sharp photo,
              no frame, no blur, no halo. */}
          <motion.div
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
            <img
              src="/images/profile/avatar-optimized.webp"
              alt="Ruby Profile Avatar"
              width={512}
              height={512}
              className="relative z-10 w-full h-full object-cover object-[center_top] group-hover:scale-[1.02] transition-transform duration-500"
              style={{
                maskImage: `url("${AVATAR_CUTOUT_MASK}")`,
                WebkitMaskImage: `url("${AVATAR_CUTOUT_MASK}")`,
                maskMode: 'luminance',
                maskSize: 'cover',
                WebkitMaskSize: 'cover',
                maskPosition: 'center top',
                WebkitMaskPosition: 'center top',
                maskRepeat: 'no-repeat',
                WebkitMaskRepeat: 'no-repeat',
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
