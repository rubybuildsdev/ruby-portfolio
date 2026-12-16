import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AnimatePresence, motion, useReducedMotionConfig } from 'motion/react';
import { portfolioConfig, type Project } from '../data/portfolioData';
import { ExternalLink, FolderGit2, Sparkles, X } from 'lucide-react';
import { GithubIcon as Github } from './Icons';
import { playModalOpenSound } from '../lib/soundFx';
import { CardFan } from './ui/card-fan';

interface ProjectsSectionProps {
  theme?: 'classic' | 'cyber';
  isOptimized?: boolean;
}

// Shared chips so the card and the Quick View modal always render the exact
// same look for the same piece of information — no drift between the two.
const CategoryBadge: React.FC<{ category: string }> = ({ category }) => (
  <span className="text-[9px] font-black uppercase tracking-wider bg-[#00145C] text-[#CCFF00] px-2.5 py-1 rounded-none border-2 border-[#00145C] shadow-[3px_3px_0_rgba(0,20,92,0.45)]">
    {category}
  </span>
);

const DeployedBadge: React.FC = () => (
  <span className="text-[9px] font-black uppercase tracking-wider bg-emerald-400 text-[#00145C] px-2 py-0.5 rounded-none border-2 border-[#00145C] shadow-[3px_3px_0_#00145C] flex items-center gap-1 group-hover:scale-105 transition-transform">
    <span className="w-1.5 h-1.5 rounded-full bg-[#00145C] animate-pulse" />
    <span>DEPLOYED</span>
  </span>
);

const TagChip: React.FC<{ tag: string }> = ({ tag }) => (
  <span className="bg-[#00145C]/60 text-white/95 text-[10px] font-bold px-2 py-0.5 rounded-none border border-white/30 hover:border-[#CCFF00] hover:text-[#CCFF00] transition-colors">
    {tag}
  </span>
);

const isDeployed = (project: Project) =>
  Boolean(project.demoUrl && project.demoUrl !== '#');

// --- Notched neo-brutalist shell -------------------------------------------
// A clip-path on a single element would clip its own border and box-shadow,
// so the shell is three stacked clipped layers: a solid offset shadow, a
// dark-navy border layer, and the fill inset by the border width with a
// slightly smaller notch so the diagonal cut keeps an even dark-navy edge.
// Top-right and bottom-left corners are cut; content padding keeps badges,
// tags, and buttons clear of both diagonals.
const notchClip = (size: number) =>
  `polygon(0 0, calc(100% - ${size}px) 0, 100% ${size}px, 100% 100%, ${size}px 100%, 0 calc(100% - ${size}px))`;

const NotchedLayers: React.FC<{
  size: number;
  shadowClassName: string;
  fillClassName: string;
}> = ({ size, shadowClassName, fillClassName }) => (
  <>
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 ${shadowClassName}`}
      style={{ clipPath: notchClip(size) }}
    />
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 bg-[#00145C]"
      style={{ clipPath: notchClip(size) }}
    />
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute inset-[3px] ${fillClassName}`}
      style={{ clipPath: notchClip(size - 2) }}
    />
  </>
);

// Count-up for the category badge, replayed on hover. Reduced motion (or
// Lite Mode via reduceMotion) just shows the final number.
const AnimatedCount: React.FC<{ value: number; active: boolean; reduceMotion: boolean }> = ({
  value,
  active,
  reduceMotion,
}) => {
  const [display, setDisplay] = useState(value);
  useEffect(() => {
    if (!active || reduceMotion) return;
    let raf = 0;
    const start = performance.now();
    const duration = 450;
    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      setDisplay(Math.round(progress * value));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, value, reduceMotion]);
  return <>{!active || reduceMotion ? value : display}</>;
};

interface CategoryCardProps {
  label: string;
  count: number;
  thumbs: string[];
  isActive: boolean;
  reduceMotion: boolean;
  onSelect: () => void;
}

// Slim category card: on hover its cover thumbnails grow one after another
// (staggered transition-delay) and the count counts up.
const CategoryCard: React.FC<CategoryCardProps> = ({
  label,
  count,
  thumbs,
  isActive,
  reduceMotion,
  onSelect,
}) => {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      type="button"
      role="tab"
      aria-selected={isActive}
      onClick={onSelect}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      className="group/cat relative block w-full text-left cursor-pointer transition-transform duration-300 motion-reduce:transition-none hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#0038FF]/70"
    >
      <NotchedLayers
        size={18}
        shadowClassName={`${
          isActive ? 'bg-[#00145C]' : 'bg-[#CCFF00]'
        } translate-x-[5px] translate-y-[5px] group-hover/cat:translate-x-[3px] group-hover/cat:translate-y-[3px] transition-transform duration-300 motion-reduce:transition-none`}
        fillClassName={`transition-colors duration-300 ${
          isActive
            ? 'bg-[#CCFF00]'
            : 'bg-[#00145C] group-hover/cat:bg-[#00229E]'
        }`}
      />
      <span
        className={`relative z-10 block p-3.5 ${
          isActive ? 'text-[#00145C]' : 'text-white'
        }`}
      >
        <span className="flex items-baseline justify-between gap-2">
          <span className="text-sm sm:text-base font-black uppercase tracking-wider">
            {label}
          </span>
          <span
            className={`text-[11px] font-black px-2 py-0.5 rounded-none border-2 border-[#00145C] tabular-nums ${
              isActive ? 'bg-[#00145C] text-[#CCFF00]' : 'bg-white text-[#00145C]'
            }`}
          >
            <AnimatedCount value={count} active={hovered} reduceMotion={reduceMotion} />
          </span>
        </span>
        {thumbs.length > 0 && (
          <span className="flex gap-1.5 mt-3" aria-hidden="true">
            {thumbs.map((image, index) => (
              <img
                key={image}
                src={image}
                alt=""
                draggable={false}
                loading="lazy"
                decoding="async"
                style={{ transitionDelay: reduceMotion ? '0ms' : `${index * 80}ms` }}
                className="h-9 min-w-0 flex-1 object-cover object-top border-2 border-[#00145C] origin-bottom transition-transform duration-300 motion-reduce:transition-none group-hover/cat:-translate-y-1 group-hover/cat:scale-110"
              />
            ))}
          </span>
        )}
      </span>
    </button>
  );
};

// Content rendered inside each CardFan card: the real project cover with
// its category / deployed badges and a title bar. Pointer events are off
// so drag and click belong to the fan itself.
const FanCardContent: React.FC<{ project: Project }> = ({ project }) => (
  <div className="pointer-events-none relative h-full w-full select-none">
    {project.image && (
      <img
        src={project.image}
        alt={project.title}
        draggable={false}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover object-top"
      />
    )}
    <div className="absolute inset-0 bg-gradient-to-t from-[#00145C]/95 via-[#00145C]/25 to-transparent" />
    <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
      <CategoryBadge category={project.category} />
      {isDeployed(project) ? (
        <DeployedBadge />
      ) : project.badge ? (
        <span className="text-[9px] font-extrabold uppercase bg-[#CCFF00] text-[#00145C] px-2 py-0.5 rounded-none border-2 border-[#00145C] shadow-[3px_3px_0_#00145C]">
          {project.badge}
        </span>
      ) : null}
    </div>
    <div className="absolute inset-x-3 bottom-3">
      <p className="text-base sm:text-lg font-black leading-tight text-white">
        {project.title}
      </p>
      {project.tagline && (
        <p className="mt-0.5 line-clamp-1 text-[11px] sm:text-xs font-bold text-[#CCFF00]">
          {project.tagline}
        </p>
      )}
    </div>
  </div>
);

export const ProjectsSection: React.FC<ProjectsSectionProps> = ({
  theme = 'classic',
  isOptimized = false,
}) => {
  const reduceMotion = Boolean(useReducedMotionConfig()) || isOptimized;
  const skipVideo = reduceMotion;

  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const triggerElRef = useRef<HTMLElement | null>(null);
  const modalPanelRef = useRef<HTMLDivElement | null>(null);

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
        // Focus starts on the panel itself (tabIndex -1, not in the
        // focusable list), so wrap from there too — otherwise a first
        // Shift+Tab would escape behind the modal.
        const onPanel =
          document.activeElement === modalPanelRef.current ||
          !modalPanelRef.current?.contains(document.activeElement);
        if (e.shiftKey && (document.activeElement === first || onPanel)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && (document.activeElement === last || onPanel)) {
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

  // --- Category cards + card fan deck ---
  // The fan drags horizontally with momentum but never intercepts the
  // mouse wheel or vertical touch, so page scroll stays native.
  type ProjectGroup = 'web' | 'android' | 'design';
  const FILTERS: { id: 'all' | ProjectGroup; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'web', label: 'Web' },
    { id: 'android', label: 'Android' },
    { id: 'design', label: 'Design' },
  ];
  const [activeFilter, setActiveFilter] = useState<'all' | ProjectGroup>('all');
  // Deployed projects first (real demoUrl in the data), then the rest;
  // the sort is stable, so impact order is kept inside each group.
  const projectsFor = (id: 'all' | ProjectGroup) =>
    (id === 'all'
      ? [...portfolioConfig.projects]
      : portfolioConfig.projects.filter((project) => project.group === id)
    ).sort((a, b) => Number(isDeployed(b)) - Number(isDeployed(a)));
  const filteredProjects = projectsFor(activeFilter);
  // Which fan card is centred; the fan remounts per category (key below),
  // so this resets with the filter.
  const [fanIndex, setFanIndex] = useState(0);
  const fanProject =
    filteredProjects[Math.min(fanIndex, filteredProjects.length - 1)];

  return (
    <section
      id="projects"
      className={`pt-20 pb-8 md:pt-24 md:pb-10 px-6 md:px-10 relative z-20 w-full transition-colors duration-500 overflow-x-clip scroll-mt-20 md:scroll-mt-24 ${
        theme === 'cyber' ? 'bg-[#08090E] text-white' : 'bg-white text-[#00145C]'
      }`}
    >
      {/* Background Grid Pattern */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            theme === 'cyber'
              ? 'linear-gradient(to right, #ffffff15 1px, transparent 1px), linear-gradient(to bottom, #ffffff15 1px, transparent 1px)'
              : 'linear-gradient(to right, rgba(0,20,92,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,20,92,0.07) 1px, transparent 1px)',
          backgroundSize: '4rem 4rem',
        }}
      ></div>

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
          className="flex flex-col md:flex-row md:items-end justify-between mb-10 border-b-2 border-[#00145C] pb-8 gap-4"
        >
          <div>
            <div className={`inline-flex items-center gap-1.5 font-black text-xs uppercase tracking-wider mb-2 px-2 py-1 border-2 border-[#00145C] shadow-[3px_3px_0_#00145C] ${theme === 'cyber' ? 'bg-[#00145C] text-[#CCFF00]' : 'bg-[#CCFF00] text-[#00145C]'}`}>
              <Sparkles className="w-4 h-4 animate-spin" style={{ animationDuration: '6s' }} aria-hidden="true" />
              <span>Projects & Explorations</span>
            </div>
            <h2 className={`text-3xl md:text-5xl font-black uppercase tracking-tight ${theme === 'cyber' ? 'text-white' : 'text-[#00145C]'}`}>
              FEATURED PROJECTS
            </h2>
          </div>
          <p className={`max-w-md text-sm md:text-base font-medium ${theme === 'cyber' ? 'text-white/85' : 'text-[#00145C]/75'}`}>
            Browse by category, drag the deck, then click the centre card for the details.
          </p>
        </motion.div>

        {/* Category cards — slim; clicking one filters the grid below */}
        <div
          className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-9"
          role="tablist"
          aria-label="Filter projects by category"
        >
          {FILTERS.map((filter) => {
            const categoryProjects = projectsFor(filter.id);
            const thumbs = categoryProjects
              .map((project) => project.image)
              .filter((image): image is string => Boolean(image))
              .slice(0, 3);
            return (
              <CategoryCard
                key={filter.id}
                label={filter.label}
                count={categoryProjects.length}
                thumbs={thumbs}
                isActive={activeFilter === filter.id}
                reduceMotion={reduceMotion}
                onSelect={() => { setActiveFilter(filter.id); setFanIndex(0); }}
              />
            );
          })}
        </div>

        {/* Card fan deck for the active category: drag/swipe or click a
            side card to centre it, click the centre card to open the
            project dialog. No autoplay, and vertical page scroll stays
            native. The fan itself is overflow-visible so the outer
            cards bleed into the section background instead of being
            cut at the container edge; the section clips horizontally
            so the page never scrolls sideways. */}
        <CardFan
          key={activeFilter}
          items={filteredProjects.map((project) => ({
            id: project.id,
            note: project.title,
            label: project.title,
            image: project.image,
            content: <FanCardContent project={project} />,
          }))}
          initialIndex={0}
          autoplay={false}
          reducedMotion={reduceMotion}
          onChange={(index) => setFanIndex(index)}
          onCenterClick={(index) => openModal(filteredProjects[index])}
        />

        {fanProject && (
          <div className="mt-2 text-center">
            <p className={`mx-auto max-w-xl text-sm font-medium ${theme === 'cyber' ? 'text-white/85' : 'text-[#00145C]/75'}`}>
              <span className={`font-black ${theme === 'cyber' ? 'text-white' : 'text-[#00145C]'}`}>{fanProject.title}</span>
              {fanProject.tagline ? ` — ${fanProject.tagline}` : ''}
            </p>
          </div>
        )}

        {/* View All on GitHub Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-12 sm:mt-16 text-center px-2"
        >
          <motion.a
            whileTap={{ scale: 0.97 }}
            href={portfolioConfig.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] inline-flex items-center justify-center gap-2 sm:gap-2.5 px-4 sm:px-8 py-3 sm:py-4 rounded-none border-2 border-[#00145C] bg-[#CCFF00] text-[#00145C] font-black text-xs sm:text-sm md:text-base hover:bg-[#0038FF] hover:text-white transition-all shadow-[6px_6px_0_#00145C] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[4px_4px_0_#00145C] max-w-full"
          >
            <Github className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
            <span className="sm:hidden">Inspect Repositories (@{portfolioConfig.githubUsername})</span>
            <span className="hidden sm:inline">Inspect All Repositories on GitHub (@{portfolioConfig.githubUsername})</span>
          </motion.a>
        </motion.div>

      </div>

      {/* Project detail dialog (fade/scale in; the fan card itself is
          transform-driven, so no shared-element morph). */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            key="project-dialog-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeModal}
            aria-hidden="true"
            className={`fixed inset-0 z-50 backdrop-blur-md ${
              theme === 'cyber' ? 'bg-[#00145C]/75' : 'bg-[#00145C]/70'
            }`}
          />
        )}
        {selectedProject && (
          <div
            key="project-dialog"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 pointer-events-none"
          >
            <motion.div
              ref={modalPanelRef}
              tabIndex={-1}
              role="dialog"
              aria-modal="true"
              aria-labelledby="modal-project-title"
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.25 } }}
              transition={{ type: 'spring', stiffness: 320, damping: 26 }}
              className="pointer-events-auto relative w-full max-w-2xl max-h-[90vh] flex flex-col text-white outline-none"
            >
              <NotchedLayers
                size={34}
                shadowClassName="bg-[#00145C] translate-x-3 translate-y-3"
                fillClassName={`backdrop-blur-xl ${
                  theme === 'cyber'
                    ? 'glass-fallback-dark bg-[#0B1020]/95'
                    : 'glass-fallback-card bg-[#00229E]/95'
                }`}
              />
              {/* Close Button — inset far enough to clear the top-right
                  notch diagonal, pinned outside the scroll flow */}
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close project details"
                className="min-w-[44px] min-h-[44px] absolute top-6 right-7 z-30 flex items-center justify-center rounded-none bg-[#00145C] border-2 border-[#00145C] shadow-[3px_3px_0_rgba(0,20,92,0.55)] hover:bg-[#CCFF00] hover:text-[#00145C] text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>

              <div className="relative z-10 min-h-0 overflow-y-auto modal-scrollbar p-6 sm:p-8">
              <div className="pr-16 mb-4 flex flex-wrap items-center gap-2">
                <CategoryBadge category={selectedProject.category} />
                {isDeployed(selectedProject) && <DeployedBadge />}
              </div>

              {/* Media Preview — same aspect ratio as the card so the image doesn't jump-crop on open */}
              {(selectedProject.video || selectedProject.image) && (
                <div className="w-full aspect-[16/10] overflow-hidden mb-6 border-2 border-[#00145C] bg-[#00145C]/60 shadow-[5px_5px_0_rgba(0,20,92,0.55)]">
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
                <div className="bg-[#00145C]/45 border-2 border-[#00145C] shadow-[4px_4px_0_rgba(0,20,92,0.55)] rounded-none p-3.5 mb-5 text-sm font-semibold text-[#CCFF00] flex items-center gap-2.5">
                  <FolderGit2 className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                  <span>Architecture Focus: {selectedProject.highlight}</span>
                </div>
              )}

              <div className="flex flex-wrap gap-2 mb-6">
                {selectedProject.tags.map((tag) => (
                  <TagChip key={tag} tag={tag} />
                ))}
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-4 border-t-2 border-[#00145C]/60">
                {selectedProject.demoUrl && selectedProject.demoUrl !== '#' && (
                  <a
                    href={selectedProject.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] flex-1 flex items-center justify-center gap-2 py-3 px-5 rounded-none border-2 border-[#00145C] shadow-[4px_4px_0_#00145C] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[3px_3px_0_#00145C] bg-[#CCFF00] text-[#00145C] font-black text-sm hover:bg-white transition-all"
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
                    className="min-h-[44px] flex-1 flex items-center justify-center gap-2 py-3 px-5 rounded-none border-2 border-[#00145C] shadow-[4px_4px_0_#00145C] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[3px_3px_0_#00145C] bg-white text-[#00145C] font-black text-sm hover:bg-[#CCFF00] transition-all"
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
                    className="min-h-[44px] flex-1 flex items-center justify-center gap-2 py-3 px-5 rounded-none border-2 border-[#00145C] shadow-[4px_4px_0_#00145C] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[3px_3px_0_#00145C] bg-white text-[#00145C] font-black text-sm hover:bg-[#CCFF00] transition-all"
                  >
                    <Github className="w-4 h-4" />
                    <span>View Source Code</span>
                  </a>
                )}
              </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
};
