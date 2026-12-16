import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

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

export const ProfileAvatar: React.FC<ProfileAvatarProps> = () => {
  const greetingTimeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [greeting, setGreeting] = useState<string | null>(null);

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
    <div className="relative w-full flex flex-col items-center select-none lg:-mb-14">
      <div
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
        className="group relative w-full max-w-[300px] sm:max-w-[330px] md:max-w-[345px] cursor-pointer"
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

        {/* Transparent cutout (background removed offline at 2x display
            resolution, alpha baked into the asset). No CSS mask and no
            idle float/parallax/hover-scale transforms: constant transform
            resampling was making the photo look blurry. The torso base
            sits flush with the card's bottom edge on desktop. */}
        <img
          src="/images/profile/avatar-cutout.svg"
          alt="Ruby Profile Avatar"
          width={826}
          height={970}
          className="relative z-10 block w-full h-auto"
          loading="eager"
          decoding="async"
          fetchPriority="high"
          draggable={false}
        />
      </div>
    </div>
  );
};
