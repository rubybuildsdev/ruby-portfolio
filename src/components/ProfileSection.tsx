import React from 'react';
import { motion } from 'motion/react';
import { portfolioConfig } from '../data/portfolioData';
import { ProfileAvatar } from './ProfileAvatar';
import { Sparkles, Code2 } from 'lucide-react';

interface ProfileSectionProps {
  isOptimized?: boolean;
}

export const ProfileSection: React.FC<ProfileSectionProps> = ({ isOptimized = false }) => {
  return (
    <section
      id="profile"
      data-brightness="bright"
      className="bg-white text-black rounded-none px-6 pt-16 pb-14 md:px-10 md:pt-24 md:pb-16 relative z-20 shadow-[0_-20px_50px_rgba(0,0,0,0.2)] mt-auto w-full overflow-hidden scroll-mt-20 md:scroll-mt-24"
    >
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 bg-black text-[#CCFF00] font-black text-xs px-4 py-1.5 rounded-none uppercase tracking-wider mb-3 shadow-sm hover:scale-105 transition-transform cursor-default">
            <Code2 className="w-3.5 h-3.5 text-[#CCFF00]" aria-hidden="true" />
            <span>Developer Profile</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight text-black">
            WHO I AM
          </h2>
          <p className="text-neutral-700 font-semibold text-sm md:text-base max-w-xl mx-auto mt-2">
            A quick introduction to what I do, how I learn, and what I like building.
          </p>
        </motion.div>

        {/* Cohesive Neo-Brutalist Profile Showcase Card */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7 }}
          className="bg-[#F8F9FA] rounded-none p-5 sm:p-8 md:p-14 border-2 border-gray-200/90 shadow-[6px_6px_0px_#0038FF] sm:shadow-[10px_10px_0px_#0038FF] hover:border-black transition-all duration-300 relative"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center lg:items-stretch">

            {/* Left Column: Profile Avatar cutout, grounded at card base */}
            <div className="lg:col-span-5 flex flex-col items-center justify-end">
              <ProfileAvatar isOptimized={isOptimized} />
            </div>

            {/* Right Column: Bio */}
            <div className="lg:col-span-7 flex flex-col justify-center">

              <div className="inline-flex items-center gap-1.5 text-[#0038FF] font-black text-xs uppercase tracking-wider mb-2">
                <Sparkles className="w-4 h-4 text-[#0038FF]" aria-hidden="true" />
                <span>Code • Build • Learn</span>
              </div>

              <h3 className="text-2xl sm:text-3xl md:text-4xl font-black uppercase text-black tracking-tight leading-tight mb-4">
                Turning Ideas into Working Apps
              </h3>

              <p className="text-neutral-800 text-sm md:text-base font-medium leading-relaxed mb-4">
                I'm <strong className="text-black">{portfolioConfig.name}</strong>, a web developer from Indonesia. I enjoy building things from scratch: clean, interactive user interfaces, fast backends, and 3D graphics in the browser.
              </p>

              <p className="text-neutral-700 text-sm font-semibold leading-relaxed">
                I learn best by shipping. Some of my favorite builds include an outdoor gear rental platform (Pink Outdoor), a browser-based 3D Rubik's Cube solver (CubeSolver), and an AI faceless video production engine (Voxa Studio).
              </p>
            </div>

          </div>
        </motion.div>

      </div>
    </section>
  );
};
