import React, { useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { portfolioConfig } from '../data/portfolioData';
import { Compass, Milestone } from 'lucide-react';

const ALL_TAB = 'All';

export const JourneySection: React.FC = () => {
  const reduceMotion = useReducedMotion();
  // Tabs come straight from the data: each entry's `period` is a phase
  // (Foundation / Expansion / Current Work / Looking Ahead), plus All.
  const tabs = [ALL_TAB, ...portfolioConfig.journey.map((step) => step.period)];
  const [activeTab, setActiveTab] = useState<string>(ALL_TAB);
  const visibleSteps = portfolioConfig.journey
    .map((step, idx) => ({ step, idx }))
    .filter(({ step }) => activeTab === ALL_TAB || step.period === activeTab);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const onTabKeyDown = (event: React.KeyboardEvent, index: number) => {
    let next: number | null = null;
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
    if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = tabs.length - 1;
    if (next === null) return;
    event.preventDefault();
    setActiveTab(tabs[next]);
    tabRefs.current[next]?.focus();
  };
  const timelineRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 75%', 'end 65%'],
  });
  const lineScaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section
      id="journey"
      className="bg-[var(--surface)] text-[var(--surface-ink)] py-24 px-6 md:px-10 relative z-20 w-full overflow-hidden scroll-mt-20 md:scroll-mt-24 transition-colors duration-500"
    >
      {/* Background Grid Pattern — same token as Projects, so classic is
          thin navy lines on white and cyber is thin light lines on dark. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(to right, var(--surface-grid) 1px, transparent 1px), linear-gradient(to bottom, var(--surface-grid) 1px, transparent 1px)',
          backgroundSize: '4rem 4rem',
        }}
      ></div>

      <div className="max-w-4xl mx-auto relative z-10">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-10"
        >
          <div className="inline-flex items-center gap-2 bg-[#0038FF] text-white font-black text-xs px-4 py-1.5 rounded-none uppercase tracking-wider mb-3 shadow-md hover:scale-105 transition-transform cursor-default">
            <Compass className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '10s' }} aria-hidden="true" />
            <span>Learning Timeline</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight text-[var(--surface-ink)]">
            MY JOURNEY SO FAR
          </h2>
          <p className="text-[var(--surface-soft)] font-semibold text-sm md:text-base max-w-lg mx-auto mt-2">
            I build small things daily, break them, and figure out why.
          </p>
        </motion.div>

        {/* Phase tabs — same square navy/lime language as the Projects
            category tabs; counts come from the journey data. */}
        <div
          role="tablist"
          aria-label="Filter journey by phase"
          className="flex gap-3 mb-12 overflow-x-auto pb-2 -mx-1 px-1 sm:flex-wrap sm:justify-center sm:overflow-visible"
        >
          {tabs.map((tab, tabIndex) => {
            const count =
              tab === ALL_TAB
                ? portfolioConfig.journey.length
                : portfolioConfig.journey.filter((step) => step.period === tab).length;
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                ref={(el) => { tabRefs.current[tabIndex] = el; }}
                type="button"
                role="tab"
                aria-selected={isActive}
                tabIndex={isActive ? 0 : -1}
                onClick={() => setActiveTab(tab)}
                onKeyDown={(event) => onTabKeyDown(event, tabIndex)}
                className={`shrink-0 inline-flex items-center gap-2 border-2 border-[#00145C] px-4 py-2.5 font-black text-xs sm:text-sm uppercase tracking-wider cursor-pointer transition-all duration-300 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#0038FF]/70 ${
                  isActive
                    ? 'bg-[#CCFF00] text-[#00145C] shadow-[5px_5px_0_#00145C]'
                    : 'bg-[var(--cat-fill)] text-white shadow-[5px_5px_0_#CCFF00] hover:bg-[var(--cat-hover)] hover:-translate-y-0.5'
                }`}
              >
                <span>{tab}</span>
                <span
                  className={`text-[11px] font-black px-1.5 py-0.5 border-2 border-[#00145C] tabular-nums ${
                    isActive ? 'bg-[#00145C] text-[#CCFF00]' : 'bg-[var(--chip-bg)] text-[var(--chip-ink)]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Timeline List with Scroll-Linked Animated Progress Line */}
        <div
          ref={timelineRef}
          className="relative pl-6 md:pl-10 border-l-4 border-[var(--surface-line)]/30 space-y-8 sm:space-y-10 ml-3 sm:ml-4 md:ml-6"
        >
          {/* Animated Scroll Progress Line */}
          <motion.div
            aria-hidden="true"
            style={{ scaleY: lineScaleY, transformOrigin: 'top' }}
            className="absolute -left-[4px] top-0 bottom-0 w-1 bg-[#0038FF] rounded-none pointer-events-none"
          />

          <AnimatePresence initial={false} mode="popLayout">
          {visibleSteps.map(({ step, idx }) => (
            <motion.div
              key={step.title}
              layout={!reduceMotion}
              initial={{ opacity: 0, x: reduceMotion ? 0 : -30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: reduceMotion ? 0 : 30 }}
              transition={{ duration: reduceMotion ? 0 : 0.35 }}
              whileHover={reduceMotion ? undefined : { x: 6 }}
              className="relative group"
            >
              {/* Timeline marker with scroll reveal glow */}
              <motion.div
                initial={{ scale: 0.85, backgroundColor: '#0038FF' }}
                whileInView={{ scale: 1, backgroundColor: '#0038FF' }}
                viewport={{ once: false, amount: 0.8 }}
                className="absolute -left-[38px] md:-left-[54px] top-1.5 w-6 h-6 rounded-full bg-[#0038FF] border-4 border-[var(--surface)] shadow-[0_0_0_3px_rgba(204,255,0,0.75)] flex items-center justify-center text-[#CCFF00] group-hover:scale-125 group-hover:bg-[#CCFF00] group-hover:text-black transition-all duration-300 z-10"
              >
                <div className="w-2 h-2 rounded-full bg-[#CCFF00] group-hover:bg-black"></div>
              </motion.div>

              {/* Card */}
              <div className="bg-[var(--card)] border-2 border-[var(--card-line)] rounded-none p-4 sm:p-6 shadow-sm hover:shadow-[5px_5px_0px_#0038FF] sm:hover:shadow-[8px_8px_0px_#0038FF] hover:border-[var(--surface-line)] transition-all duration-300">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-2">
                  <span className="text-xs font-black uppercase tracking-wider text-[#0038FF] group-hover:text-[var(--surface-ink)] transition-colors">
                    {step.period}
                  </span>
                  <div className="inline-flex items-center gap-1 text-xs font-bold text-[var(--surface-soft)] bg-[var(--surface)] px-2.5 py-0.5 rounded-none border border-[var(--card-line)] self-start sm:self-auto">
                    <Milestone className="w-3.5 h-3.5 text-[#0038FF]" aria-hidden="true" />
                    <span>Stage 0{idx + 1}</span>
                  </div>
                </div>
                <h3 className="text-base sm:text-lg md:text-xl font-black text-[var(--surface-ink)] mb-1.5 sm:mb-2 group-hover:text-[#0038FF] transition-colors">
                  {step.title}
                </h3>
                <p className="text-[var(--surface-soft)] text-sm leading-relaxed font-medium">
                  {step.description}
                </p>
              </div>
            </motion.div>
          ))}
          </AnimatePresence>
        </div>

      </div>
    </section>
  );
};
