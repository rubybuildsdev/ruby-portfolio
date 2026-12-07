import React, { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { portfolioConfig, type Project } from '../data/portfolioData';
import { ChevronLeft, ChevronRight, ExternalLink, FolderGit2, Sparkles, X } from 'lucide-react';
import { GithubIcon as Github } from './Icons';
import { playModalOpenSound } from '../lib/soundFx';

interface ProjectsSectionProps {
  theme?: 'classic' | 'cyber';
  isOptimized?: boolean;
}

// Shared chips so the card and the Quick View modal always render the exact
// same look for the same piece of information — no drift between the two.
const CategoryBadge: React.FC<{ category: string }> = ({ category }) => (
  <span className="text-[10px] font-black uppercase tracking-wider bg-black/60 text-[#CCFF00] px-3 py-1 rounded-full border border-white/10 group-hover:border-[#CCFF00]/40 transition-colors">
    {category}
  </span>
);

const DeployedBadge: React.FC = () => (
  <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-400 text-black px-2.5 py-0.5 rounded-full shadow-sm flex items-center gap-1.5 group-hover:scale-105 transition-transform">
    <span className="w-1.5 h-1.5 rounded-full bg-black animate-pulse" />
    <span>DEPLOYED</span>
  </span>
);

const TagChip: React.FC<{ tag: string }> = ({ tag }) => (
  <span className="bg-black/45 text-white/95 text-[11px] font-bold px-2.5 py-1 rounded-full border border-white/15 hover:border-[#CCFF00] hover:text-[#CCFF00] transition-colors">
    {tag}
  </span>
);

interface ProjectCardProps {
  project: Project;
  index: number;
  skipVideo: boolean;
  onSelect: (project: Project) => void;
}

const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  index,
  skipVideo,
  onSelect,
}) => {
  const mediaContent =
    project.video && !skipVideo ? (
      <video
        src={project.video}
        poster={project.image}
        autoPlay
        loop
        muted
        playsInline
        draggable={false}
        preload="metadata"
        aria-label={project.title}
        className="w-full h-full object-cover object-top group-hover/img:scale-108 transition-transform duration-700 ease-out"
      />
    ) : project.image ? (
      <img
        src={project.image}
        alt={project.title}
        draggable={false}
        className="w-full h-full object-cover object-top group-hover/img:scale-108 transition-transform duration-700 ease-out"
        loading="lazy"
        decoding="async"
      />
    ) : null;

  return (
    <motion.div
      className="h-full"
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6, delay: index * 0.15 }}
    >
      <div
        role="button"
        tabIndex={0}
        onClick={() => onSelect(project)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect(project);
          }
        }}
        aria-label={`Open details for ${project.title}`}
        className="glass-fallback-card h-full bg-white/10 backdrop-blur-md border-2 border-white/20 rounded-[2.2rem] p-5 md:p-6 flex flex-col justify-between hover:bg-white/15 hover:border-[#CCFF00] hover:-translate-y-1 hover:shadow-[0_20px_45px_rgba(204,255,0,0.22)] transition-all duration-300 shadow-2xl group relative overflow-hidden cursor-pointer"
      >
        <div>
          {/* Header Category & Badge — Depth Layer 20px */}
          <div
            className="flex items-center justify-between mb-4"

          >
            <CategoryBadge category={project.category} />
            {project.demoUrl ? (
              <DeployedBadge />
            ) : project.badge ? (
              <span className="text-[10px] font-extrabold uppercase bg-[#CCFF00] text-black px-2.5 py-0.5 rounded-full shadow-sm group-hover:scale-105 transition-transform">
                {project.badge}
              </span>
            ) : null}
          </div>

          {/* Project Media Preview Cover — Depth Layer 35px */}
          {mediaContent && (
            <div
              className="w-full aspect-[16/10] rounded-2xl overflow-hidden mb-5 border border-white/20 bg-black/50 relative shadow-inner group/img"

            >
              {mediaContent}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none"></div>
            </div>
          )}

          {/* Project Title & Tagline — Depth Layer 42px */}
          <div>
            <h3 className="text-xl md:text-2xl font-black text-white group-hover:text-[#CCFF00] transition-colors mb-1.5 leading-snug">
              {project.title}
            </h3>
            {project.tagline && (
              <p className="text-[#CCFF00] text-xs sm:text-sm font-bold mb-3">
                {project.tagline}
              </p>
            )}
          </div>

          {/* Description */}
          <p
            className="text-white/90 text-sm leading-relaxed mb-5 font-medium line-clamp-3"

          >
            {project.description}
          </p>

          {/* Highlight banner — Depth Layer 24px */}
          {project.highlight && (
            <div
              className="bg-black/25 border border-white/15 rounded-xl p-2.5 mb-5 text-xs font-semibold text-[#CCFF00] flex items-center gap-2 group-hover:border-[#CCFF00]/30 group-hover:bg-[#CCFF00]/5 transition-all"

            >
              <FolderGit2 className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
              <span>Focus: {project.highlight}</span>
            </div>
          )}
        </div>

        <div>
          {/* Tech Tags — Depth Layer 22px */}
          <div
            className="flex flex-wrap gap-1.5 mb-6"

          >
            {project.tags.map((tag) => (
              <TagChip key={tag} tag={tag} />
            ))}
          </div>

          {/* Action Links — Depth Layer 30px */}
          <div
            className="flex items-center gap-2 pt-4 border-t border-white/15"

          >
            {project.demoUrl && project.demoUrl !== '#' ? (
              <>
                <a
                  href={project.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="min-h-[44px] flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#CCFF00] text-black font-black text-xs sm:text-sm hover:bg-white transition-colors shadow-md"
                >
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  <span>Live Demo</span>
                </a>
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="min-h-[44px] flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-white/15 border border-white/25 text-white font-black text-xs sm:text-sm hover:bg-white hover:text-black transition-colors"
                >
                  <Github className="w-4 h-4" />
                  <span>Code</span>
                </a>
              </>
            ) : project.figmaUrl ? (
              <a
                href={project.figmaUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="min-h-[44px] flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-white text-black font-black text-xs sm:text-sm hover:bg-[#CCFF00] transition-colors shadow-md"
              >
                <ExternalLink className="w-4 h-4" />
                <span>View in Figma</span>
              </a>
            ) : (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="min-h-[44px] flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-white text-black font-black text-xs sm:text-sm hover:bg-[#CCFF00] transition-colors shadow-md"
              >
                <Github className="w-4 h-4" />
                <span>Source Code</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export const ProjectsSection: React.FC<ProjectsSectionProps> = ({
  theme = 'classic',
  isOptimized = false,
}) => {
  const reduceMotion = Boolean(useReducedMotion());
  const skipVideo = reduceMotion || isOptimized;

  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const modalPanelRef = useRef<HTMLDivElement>(null);
  const triggerElRef = useRef<HTMLElement | null>(null);

  const openModal = useCallback((project: Project) => {
    // Remember what had focus so it can be restored when the modal closes
    triggerElRef.current = document.activeElement as HTMLElement | null;
    playModalOpenSound();
    setSelectedProject(project);
  }, []);

  const closeModal = useCallback(() => {
    setSelectedProject(null);
  }, []);

  // Lock body scroll, trap Tab focus inside the dialog, and handle Escape
  // while the modal is open — restoring focus to the trigger on close.
  useEffect(() => {
    if (!selectedProject) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      modalPanelRef.current?.focus();
    }, 0);

    const getFocusable = (): HTMLElement[] => {
      const panel = modalPanelRef.current;
      if (!panel) return [];
      return Array.from(
        panel.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeModal();
        return;
      }
      if (e.key === 'Tab') {
        const focusable = getFocusable();
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      triggerElRef.current?.focus();
    };
  }, [selectedProject, closeModal]);

  // --- Category filter + manual carousel (replaces the auto marquee) ---
  type ProjectGroup = 'web' | 'android' | 'design';
  const FILTERS: { id: 'all' | ProjectGroup; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'web', label: 'Web' },
    { id: 'android', label: 'Android' },
    { id: 'design', label: 'Design' },
  ];
  const [activeFilter, setActiveFilter] = useState<'all' | ProjectGroup>('all');
  const filteredProjects = portfolioConfig.projects.filter((project) =>
    activeFilter === 'all' ? true : project.group === activeFilter
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const [autoPaused, setAutoPaused] = useState(reduceMotion);
  const resumeTimerRef = useRef<number | null>(null);
  // Transform-based carousel: the track is NOT a scroll container
  // (overflow-hidden), so a wheel over the cards can never be captured by
  // it — the page always scrolls natively. See the drag handlers below.
  const [cardStep, setCardStep] = useState(420);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef({
    down: false,
    startX: 0,
    startY: 0,
    dx: 0,
    moved: false,
    locked: false,
  });
  const draggedRef = useRef(false);

  const clearResumeTimer = useCallback(() => {
    if (resumeTimerRef.current !== null) {
      window.clearTimeout(resumeTimerRef.current);
      resumeTimerRef.current = null;
    }
  }, []);

  // Hold auto-advance while the user is hovering / focused on the carousel.
  const holdAuto = useCallback(() => {
    clearResumeTimer();
    setAutoPaused(true);
  }, [clearResumeTimer]);

  // Pause auto-advance, then resume after a clear idle gap.
  const pauseAuto = useCallback(
    (resumeAfterMs = 10000) => {
      clearResumeTimer();
      setAutoPaused(true);
      if (reduceMotion) return;
      resumeTimerRef.current = window.setTimeout(() => {
        setAutoPaused(false);
      }, resumeAfterMs);
    },
    [clearResumeTimer, reduceMotion]
  );

  useEffect(() => clearResumeTimer, [clearResumeTimer]);

  // One card's width + the flex gap: the distance the track translates per card.
  const measureStep = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const first = track.querySelector<HTMLElement>('[data-carousel-card]');
    if (first) setCardStep(first.offsetWidth + 24);
  }, []);

  // Re-measure after mount, on viewport resize, and when the filter swaps
  // the cards (card width is responsive: 85vw / 400px / 420px).
  useLayoutEffect(() => {
    measureStep();
    window.addEventListener('resize', measureStep);
    return () => window.removeEventListener('resize', measureStep);
  }, [measureStep, activeFilter, filteredProjects.length]);

  // Navigation is a pure index change; the track's translateX follows it
  // with a CSS transition. No scrollLeft, no scroll-snap, no wheel handler.
  const goToIndex = useCallback(
    (index: number) => {
      const count = filteredProjects.length;
      if (count === 0) return;
      const target = ((index % count) + count) % count;
      setActiveIndex(target);
    },
    [filteredProjects.length]
  );

  const goNext = useCallback(() => {
    pauseAuto();
    goToIndex(activeIndex + 1);
  }, [activeIndex, pauseAuto, goToIndex]);

  const goPrev = useCallback(() => {
    pauseAuto();
    goToIndex(activeIndex - 1);
  }, [activeIndex, pauseAuto, goToIndex]);

  const selectFilter = useCallback(
    (id: 'all' | ProjectGroup) => {
      setActiveFilter(id);
      setActiveIndex(0);
      setDragOffset(0);
      pauseAuto();
    },
    [pauseAuto]
  );

  // Gentle auto-advance, only while idle and never under reduced motion.
  useEffect(() => {
    if (autoPaused || reduceMotion || filteredProjects.length <= 1) return;
    const timer = window.setInterval(() => {
      goToIndex(activeIndex + 1);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [autoPaused, reduceMotion, activeIndex, filteredProjects.length, goToIndex]);

  // Mouse wheel: there is deliberately NO wheel handling here. The track
  // is overflow-hidden, not a scroll container, so a vertical wheel over
  // the cards goes straight to the page — native momentum, nothing to
  // intercept. History, so nobody re-adds a "fix" here:
  // - d5d9a64 intercepted the wheel (preventDefault + manual
  //   window.scrollBy), which killed the browser's momentum/smoothing.
  // - fa9327f then toggled overflow-x to 'clip' inside a passive wheel
  //   listener, but Chrome latches a wheel gesture to the element under
  //   the cursor before JS runs, and 'clip' makes the latched target
  //   unscrollable, so the deltas were dropped and the page never moved
  //   ("macet") — and scrollLeft was reset to 0 each time. Never
  //   intercept the wheel or mutate overflow mid-gesture again.

  // While the PAGE is scrolling, auto-advance stays off completely — the
  // carousel must not steal a card out from under someone who is reading
  // past it. It only resumes after 10s with no page scroll at all, and
  // never while the pointer or focus is still on the carousel.
  const carouselActiveRef = useRef(false);
  useEffect(() => {
    let idleTimer: number | null = null;
    const onPageScroll = () => {
      holdAuto();
      if (idleTimer !== null) window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => {
        if (!carouselActiveRef.current && !reduceMotion) setAutoPaused(false);
      }, 10000);
    };
    window.addEventListener('scroll', onPageScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onPageScroll);
      if (idleTimer !== null) window.clearTimeout(idleTimer);
    };
  }, [holdAuto, reduceMotion]);

  // Drag-to-change-card for mouse AND touch, driven by pointer events.
  // The track is not scrollable, so dragging only moves the transform.
  // Direction lock: a gesture only becomes a drag once it is clearly
  // horizontal (|dx| > |dy| and > 10px). Until then nothing is prevented
  // — with touchAction 'pan-y' a vertical gesture is taken over by the
  // browser as a native page scroll (pointercancel fires and we reset).
  // A drag suppresses the card click that would otherwise fire on release.
  const onTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Mouse only: stop native image drag / text selection. Touch must NOT
    // be prevented here, or the browser cannot take over a vertical
    // page scroll.
    if (e.pointerType === 'mouse') e.preventDefault();
    holdAuto();
    dragRef.current = {
      down: true,
      startX: e.clientX,
      startY: e.clientY,
      dx: 0,
      moved: false,
      locked: false,
    };
    draggedRef.current = false;
  };

  const onTrackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const track = trackRef.current;
    if (!drag.down || !track) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (!drag.locked) {
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
        drag.locked = true;
        setIsDragging(true);
        try {
          track.setPointerCapture(e.pointerId);
        } catch {
          // Pointer capture is best-effort; dragging still works without it.
        }
      } else if (Math.abs(dy) > 10) {
        // Clearly vertical: hand the gesture to the browser's page scroll.
        drag.down = false;
        return;
      } else {
        return;
      }
    }
    drag.dx = dx;
    if (Math.abs(dx) > 6) {
      drag.moved = true;
      draggedRef.current = true;
    }
    setDragOffset(dx);
  };

  // Settle on the nearest card from wherever the drag stopped.
  const finishDrag = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current;
      const wasDown = drag.down;
      const wasLocked = drag.locked;
      const wasMoved = drag.moved;
      const dx = drag.dx;
      drag.down = false;
      drag.locked = false;
      const track = trackRef.current;
      if (track) {
        try {
          track.releasePointerCapture(e.pointerId);
        } catch {
          // Already released; ignore.
        }
      }
      if (!wasDown || !wasLocked) return;
      setIsDragging(false);
      setDragOffset(0);
      // A drag past ~60px moves that many cards; otherwise spring back.
      const steps = Math.abs(dx) > 60 ? Math.round(-dx / cardStep) : 0;
      if (steps !== 0) goToIndex(activeIndex + steps);
      if (wasMoved) {
        pauseAuto();
        // Keep the flag up through the click event that follows pointerup.
        // It is cleared by onTrackClickCapture (or, if no click follows,
        // by this fallback timer) so the next real click works again.
        window.setTimeout(() => {
          draggedRef.current = false;
        }, 150);
      }
    },
    [activeIndex, cardStep, goToIndex, pauseAuto]
  );

  const onTrackPointerEnd = finishDrag;

  const onTrackClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (draggedRef.current) {
      e.preventDefault();
      e.stopPropagation();
      // The click that follows a drag has now been swallowed; clear the
      // flag so the next genuine click opens the modal.
      window.setTimeout(() => {
        draggedRef.current = false;
      }, 0);
    }
  };

  return (
    <section
      id="projects"
      className={`text-white pt-20 pb-8 md:pt-24 md:pb-10 px-6 md:px-10 relative z-20 w-full transition-colors duration-500 overflow-hidden scroll-mt-20 md:scroll-mt-24 ${
        theme === 'cyber' ? 'bg-[#08090E]' : 'bg-[#0038FF]'
      }`}
    >
      {/* Background Grid Pattern */}
      <div className="absolute inset-0 bg-grid-pattern pointer-events-none"></div>

      {/* Ambient Cyber Theme Glow (Normal Mode only) */}
      {theme === 'cyber' && !isOptimized && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          <div className="absolute top-1/3 -left-24 w-[420px] h-[420px] rounded-full bg-[#0038FF]/18 blur-[120px]" />
          <div className="absolute bottom-10 right-0 w-[340px] h-[340px] rounded-full bg-[#CCFF00]/10 blur-[110px]" />
        </div>
      )}

      <div className="max-w-6xl mx-auto relative z-10">

        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col md:flex-row md:items-end justify-between mb-16 border-b border-white/20 pb-8 gap-4"
        >
          <div>
            <div className="inline-flex items-center gap-1.5 text-[#CCFF00] font-black text-xs uppercase tracking-wider mb-2">
              <Sparkles className="w-4 h-4 animate-spin" style={{ animationDuration: '6s' }} aria-hidden="true" />
              <span>Projects & Explorations</span>
            </div>
            <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight text-white">
              FEATURED PROJECTS
            </h2>
          </div>
          <p className="text-white/85 max-w-md text-sm md:text-base font-medium">
            Browse by category, then click any card for the details — or go straight to the repo or Figma file.
          </p>
        </motion.div>

        {/* Category filters */}
        <div
          className="flex flex-wrap items-center gap-2 mb-8"
          role="tablist"
          aria-label="Filter projects by category"
        >
          {FILTERS.map((filter) => {
            const count =
              filter.id === 'all'
                ? portfolioConfig.projects.length
                : portfolioConfig.projects.filter((project) => project.group === filter.id).length;
            const isActive = activeFilter === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => selectFilter(filter.id)}
                className={`min-h-[44px] px-4 py-2 rounded-full text-xs sm:text-sm font-black uppercase tracking-wider border-2 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#CCFF00] text-black border-[#CCFF00]'
                    : 'bg-white/10 text-white border-white/25 hover:border-[#CCFF00] hover:text-[#CCFF00]'
                }`}
              >
                {filter.label} ({count})
              </button>
            );
          })}
        </div>

        {/* Projects carousel — manual controls; gentle auto-advance only while idle */}
        <div
          className="relative"
          onMouseEnter={() => {
            carouselActiveRef.current = true;
            holdAuto();
          }}
          onMouseLeave={() => {
            carouselActiveRef.current = false;
            pauseAuto(5000);
          }}
          onFocusCapture={() => {
            carouselActiveRef.current = true;
            holdAuto();
          }}
          onBlurCapture={() => {
            carouselActiveRef.current = false;
            pauseAuto(5000);
          }}
        >
          {/* Viewport and track are SEPARATE elements on purpose. In
              3a5af09 they were one element: translating it moved the
              overflow-hidden clipping window along with the cards, so
              after the first step the active card was cut mid-word and
              the right side of the section went empty. The viewport
              stays put; only the inner track moves. */}
          <div
            className="project-carousel overflow-hidden select-none pb-2 -mx-6 md:-mx-10 px-6 md:px-10"
            style={{
              maskImage:
                "linear-gradient(to right, transparent 0, #000 4%, #000 96%, transparent 100%)",
              WebkitMaskImage:
                "linear-gradient(to right, transparent 0, #000 4%, #000 96%, transparent 100%)",
              // pan-y: the browser owns vertical touch scrolling (page
              // scroll); horizontal pointer moves come to us for the drag.
              // No wheel handling anywhere: the track is not scrollable,
              // so a wheel over the cards always scrolls the page natively.
              touchAction: 'pan-y',
            }}
            role="region"
            aria-roledescription="carousel"
            aria-label="Featured projects"
          >
            <div
              ref={trackRef}
              onPointerDown={onTrackPointerDown}
              onPointerMove={onTrackPointerMove}
              onPointerUp={onTrackPointerEnd}
              onPointerCancel={onTrackPointerEnd}
              onClickCapture={onTrackClickCapture}
              className="flex gap-6 select-none"
              style={{
                transform: `translateX(${-activeIndex * cardStep + dragOffset}px)`,
                transition:
                  isDragging || reduceMotion
                    ? 'none'
                    : 'transform 500ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              {filteredProjects.map((project, index) => (
                <div
                  key={project.id}
                  data-carousel-card
                  className="w-[85vw] sm:w-[400px] lg:w-[420px] shrink-0"
                >
                  <ProjectCard
                    project={project}
                    index={index}
                    skipVideo={skipVideo}
                    onSelect={openModal}
                  />
                </div>
              ))}
            </div>
          </div>

          {filteredProjects.length > 1 && (
            <div className="flex items-center justify-between mt-6 gap-4">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous project"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-white/10 border-2 border-white/25 text-white hover:bg-[#CCFF00] hover:text-black hover:border-[#CCFF00] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              </button>
              <div className="flex items-center gap-2" role="tablist" aria-label="Choose project">
                {filteredProjects.map((project, index) => (
                  <button
                    key={project.id}
                    type="button"
                    role="tab"
                    aria-selected={index === activeIndex}
                    aria-label={`Go to ${project.title}`}
                    onClick={() => {
                      pauseAuto();
                      goToIndex(index);
                    }}
                    className={`min-w-[12px] min-h-[12px] rounded-full transition-all cursor-pointer ${
                      index === activeIndex
                        ? 'bg-[#CCFF00] w-7'
                        : 'bg-white/30 hover:bg-white/60 w-3'
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next project"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-white/10 border-2 border-white/25 text-white hover:bg-[#CCFF00] hover:text-black hover:border-[#CCFF00] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        {/* View All on GitHub Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-12 sm:mt-16 text-center px-2"
        >
          <motion.a
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            href={portfolioConfig.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] inline-flex items-center justify-center gap-2 sm:gap-2.5 px-4 sm:px-8 py-3 sm:py-4 rounded-full bg-[#CCFF00] text-black font-black text-xs sm:text-sm md:text-base hover:bg-white transition-all shadow-xl hover:shadow-[0_0_25px_rgba(204,255,0,0.6)] max-w-full"
          >
            <Github className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
            <span className="sm:hidden">Inspect Repositories (@{portfolioConfig.githubUsername})</span>
            <span className="hidden sm:inline">Inspect All Repositories on GitHub (@{portfolioConfig.githubUsername})</span>
          </motion.a>
        </motion.div>

      </div>

      {/* Project Quick-View Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeModal}
            className={`fixed inset-0 z-50 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 ${
              theme === 'cyber' ? 'bg-black/75' : 'bg-[#00145C]/70'
            }`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-project-title"
          >
            <motion.div
              ref={modalPanelRef}
              tabIndex={-1}
              initial={{ opacity: 0, scale: 0.92, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              transition={{ type: 'spring', stiffness: 320, damping: 26 }}
              onClick={(e) => e.stopPropagation()}
              className={`relative w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden rounded-[2rem] border-2 border-[#CCFF00] text-white backdrop-blur-xl shadow-[0_24px_70px_rgba(0,0,0,0.65)] ${
                theme === 'cyber'
                  ? 'glass-fallback-dark bg-[#0B1020]/95'
                  : 'glass-fallback-card bg-[#00229E]/95'
              }`}
            >
              {/* Close Button (pinned outside scroll flow so it stays crisp) */}
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close project details"
                className="min-w-[44px] min-h-[44px] absolute top-4 right-4 z-20 flex items-center justify-center rounded-full bg-black/35 border border-white/15 hover:bg-[#CCFF00] hover:text-black hover:border-[#CCFF00] text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>

              <div className="overflow-y-auto modal-scrollbar p-6 sm:p-8">
              <div className="pr-12 mb-4 flex flex-wrap items-center gap-2">
                <CategoryBadge category={selectedProject.category} />
                {selectedProject.demoUrl && <DeployedBadge />}
              </div>

              {/* Media Preview — same aspect ratio as the card so the image doesn't jump-crop on open */}
              {(selectedProject.video || selectedProject.image) && (
                <div className="w-full aspect-[16/10] rounded-2xl overflow-hidden mb-6 border border-white/20 bg-black/60">
                  {selectedProject.video && !skipVideo ? (
                    <video
                      src={selectedProject.video}
                      poster={selectedProject.image}
                      autoPlay
                      loop
                      muted
                      playsInline
                      preload="metadata"
                      aria-label={selectedProject.title}
                      className="w-full h-full object-cover object-top"
                    />
                  ) : selectedProject.image ? (
                    <img
                      src={selectedProject.image}
                      alt={selectedProject.title}
                      className="w-full h-full object-cover object-top"
                    />
                  ) : null}
                </div>
              )}

              <h3 id="modal-project-title" className="text-2xl sm:text-3xl font-black text-white mb-1">
                {selectedProject.title}
              </h3>
              {selectedProject.tagline && (
                <p className="text-[#CCFF00] text-sm font-bold mb-4">
                  {selectedProject.tagline}
                </p>
              )}

              <p className="text-white/90 text-sm sm:text-base leading-relaxed font-medium mb-5">
                {selectedProject.description}
              </p>

              {selectedProject.highlight && (
                <div className="bg-white/5 border border-[#CCFF00]/30 rounded-xl p-3.5 mb-5 text-sm font-semibold text-[#CCFF00] flex items-center gap-2.5">
                  <FolderGit2 className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                  <span>Architecture Focus: {selectedProject.highlight}</span>
                </div>
              )}

              <div className="flex flex-wrap gap-2 mb-6">
                {selectedProject.tags.map((tag) => (
                  <TagChip key={tag} tag={tag} />
                ))}
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-4 border-t border-white/15">
                {selectedProject.demoUrl && selectedProject.demoUrl !== '#' && (
                  <a
                    href={selectedProject.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] flex-1 flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-[#CCFF00] text-black font-black text-sm hover:bg-white transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                    <span>Open Live Demo</span>
                  </a>
                )}
                {selectedProject.figmaUrl && (
                  <a
                    href={selectedProject.figmaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] flex-1 flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-white text-black font-black text-sm hover:bg-[#CCFF00] transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>View in Figma</span>
                  </a>
                )}
                {selectedProject.githubUrl && (
                  <a
                    href={selectedProject.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] flex-1 flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-white text-black font-black text-sm hover:bg-[#CCFF00] transition-colors"
                  >
                    <Github className="w-4 h-4" />
                    <span>View Source Code</span>
                  </a>
                )}
              </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
