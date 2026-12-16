import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AnimatePresence, motion, useReducedMotionConfig } from 'motion/react';
import { portfolioConfig, type Project } from '../data/portfolioData';
import { ExternalLink, FolderGit2, Sparkles, X } from 'lucide-react';
import { GithubIcon as Github } from './Icons';
import { playModalOpenSound } from '../lib/soundFx';

interface ProjectsSectionProps {
  theme?: 'classic' | 'cyber';
  isOptimized?: boolean;
}

// Shared chips so the card and the Quick View modal always render the exact
// same look for the same piece of information — no drift between the two.
const CategoryBadge: React.FC<{ category: string }> = ({ category }) => (
  <span className="text-[9px] font-black uppercase tracking-wider bg-[#00145C] text-[#CCFF00] px-2.5 py-1 rounded-[4px] border-2 border-[#00145C] shadow-[3px_3px_0_rgba(0,20,92,0.45)]">
    {category}
  </span>
);

const DeployedBadge: React.FC = () => (
  <span className="text-[9px] font-black uppercase tracking-wider bg-emerald-400 text-[#00145C] px-2 py-0.5 rounded-[4px] border-2 border-[#00145C] shadow-[3px_3px_0_#00145C] flex items-center gap-1 group-hover:scale-105 transition-transform">
    <span className="w-1.5 h-1.5 rounded-full bg-[#00145C] animate-pulse" />
    <span>DEPLOYED</span>
  </span>
);

const TagChip: React.FC<{ tag: string }> = ({ tag }) => (
  <span className="bg-[#00145C]/60 text-white/95 text-[10px] font-bold px-2 py-0.5 rounded-[4px] border border-white/30 hover:border-[#CCFF00] hover:text-[#CCFF00] transition-colors">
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
      className="group/cat relative block w-full text-left cursor-pointer transition-transform duration-300 motion-reduce:transition-none hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/70"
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
            className={`text-[11px] font-black px-2 py-0.5 rounded-[4px] border-2 border-[#00145C] tabular-nums ${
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

interface ProjectCardProps {
  project: Project;
  index: number;
  skipVideo: boolean;
  reduceMotion: boolean;
  // The shared-element layoutId is only armed on pointerdown/focus of the
  // card's title button, right before the modal opens. Keeping layoutId off
  // the grid cards the rest of the time avoids it fighting the filter
  // layout animation and popLayout exits.
  morphArmed: boolean;
  onArmMorph: (project: Project) => void;
  onSelect: (project: Project) => void;
}

// Compact grid card. The Focus/highlight banner lives in the detail modal
// only now — on a small card it just added height; the modal already shows
// it as "Architecture Focus".
const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  index,
  skipVideo,
  reduceMotion,
  morphArmed,
  onArmMorph,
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
        className="w-full h-full object-cover object-top group-hover:scale-110 transition-transform duration-500 ease-out motion-reduce:transition-none"
      />
    ) : project.image ? (
      <img
        src={project.image}
        alt={project.title}
        draggable={false}
        className="w-full h-full object-cover object-top group-hover:scale-110 transition-transform duration-500 ease-out motion-reduce:transition-none"
        loading="lazy"
        decoding="async"
      />
    ) : null;

  // Quick actions slide up from the bottom of the cover on hover/focus.
  // On touch devices (hover: none) they stay visible and tappable.
  const actionButtons =
    isDeployed(project) ? (
      <>
        <a
          href={project.demoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[40px] flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-[4px] border-2 border-[#00145C] bg-[#CCFF00] text-[#00145C] font-black text-xs hover:bg-white transition-all shadow-[3px_3px_0_#00145C] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0_#00145C]"
        >
          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Live Demo</span>
        </a>
        <a
          href={project.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[40px] flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-[4px] border-2 border-[#00145C] bg-[#00145C]/80 backdrop-blur-sm text-white font-black text-xs hover:bg-white hover:text-[#00145C] transition-all shadow-[3px_3px_0_#00145C] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0_#00145C]"
        >
          <Github className="w-3.5 h-3.5" />
          <span>Code</span>
        </a>
      </>
    ) : project.figmaUrl ? (
      <a
        href={project.figmaUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="min-h-[40px] flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-[4px] border-2 border-[#00145C] bg-white text-[#00145C] font-black text-xs hover:bg-[#CCFF00] transition-all shadow-[3px_3px_0_#00145C] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0_#00145C]"
      >
        <ExternalLink className="w-3.5 h-3.5" />
        <span>View in Figma</span>
      </a>
    ) : (
      <a
        href={project.githubUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="min-h-[40px] flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-[4px] border-2 border-[#00145C] bg-white text-[#00145C] font-black text-xs hover:bg-[#CCFF00] transition-all shadow-[3px_3px_0_#00145C] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0_#00145C]"
      >
        <Github className="w-3.5 h-3.5" />
        <span>Source Code</span>
      </a>
    );

  return (
    <motion.div
      layout={!reduceMotion}
      initial={reduceMotion ? false : { opacity: 0, y: 28, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.96 }}
      transition={{
        duration: 0.35,
        ease: 'easeOut',
        delay: reduceMotion ? 0 : Math.min(index, 6) * 0.06,
        layout: { type: 'spring', stiffness: 320, damping: 30 },
      }}
      className="h-full"
    >
      {/* Hover lift lives on this plain wrapper: Motion owns the transform
          of the morphing article inside, so a Tailwind translate there
          would be overridden by its inline transform. */}
      <div className="group h-full transition-transform duration-300 motion-reduce:transition-none hover:-translate-y-1">
        <motion.article
          layoutId={
            morphArmed && !reduceMotion
              ? `project-card-${project.id}`
              : undefined
          }
          transition={{
            layout: { type: 'spring', stiffness: 300, damping: 32 },
          }}
          className="relative h-full"
        >
          <NotchedLayers
            size={26}
            shadowClassName="bg-[#00145C] translate-x-2 translate-y-2 group-hover:translate-x-1 group-hover:translate-y-1 transition-transform duration-300 motion-reduce:transition-none"
            fillClassName="glass-fallback-card bg-white/10 backdrop-blur-md transition-colors duration-300 group-hover:bg-white/15"
          />
          <div className="relative z-10 h-full p-4 flex flex-col">
        <div className="flex items-center justify-between gap-2 mb-3">
          <CategoryBadge category={project.category} />
          {isDeployed(project) ? (
            <DeployedBadge />
          ) : project.badge ? (
            <span className="text-[9px] font-extrabold uppercase bg-[#CCFF00] text-[#00145C] px-2 py-0.5 rounded-[4px] border-2 border-[#00145C] shadow-[3px_3px_0_#00145C] group-hover:scale-105 transition-transform">
              {project.badge}
            </span>
          ) : null}
        </div>

        {mediaContent && (
          <div className="w-full aspect-[16/9] overflow-hidden mb-3.5 border-2 border-[#00145C] bg-[#00145C]/50 relative shadow-[4px_4px_0_rgba(0,20,92,0.55)]">
            {mediaContent}
            <div className="absolute inset-0 bg-gradient-to-t from-[#00145C]/60 via-transparent to-transparent pointer-events-none"></div>
            <div className="absolute inset-x-2 bottom-2 z-20 flex items-center gap-2 translate-y-[130%] opacity-0 pointer-events-none transition-all duration-300 ease-out motion-reduce:transition-none group-hover:translate-y-0 group-hover:opacity-100 group-hover:pointer-events-auto group-focus-within:translate-y-0 group-focus-within:opacity-100 group-focus-within:pointer-events-auto [@media(hover:none)]:translate-y-0 [@media(hover:none)]:opacity-100 [@media(hover:none)]:pointer-events-auto">
              {actionButtons}
            </div>
          </div>
        )}

        <h3 className="text-lg font-black text-white group-hover:text-[#CCFF00] transition-colors leading-snug">
          <button
            type="button"
            onPointerDown={() => onArmMorph(project)}
            onFocus={() => onArmMorph(project)}
            onClick={() => onSelect(project)}
            aria-label={`Open details for ${project.title}`}
            className="text-left cursor-pointer after:content-[''] after:absolute after:inset-0 after:z-10"
          >
            {project.title}
          </button>
        </h3>
        {project.tagline && (
          <p className="text-[#CCFF00] text-xs font-bold mt-0.5 mb-2 line-clamp-1">
            {project.tagline}
          </p>
        )}
        <p className="text-white/90 text-[13px] leading-relaxed font-medium line-clamp-2">
          {project.description}
        </p>

        <div className="mt-auto pt-3.5">
          <div className="flex flex-wrap gap-1.5">
            {project.tags.map((tag) => (
              <TagChip key={tag} tag={tag} />
            ))}
          </div>

          {!mediaContent && (
            <div className="relative z-20 flex items-center gap-2 pt-3 border-t-2 border-[#00145C]/60">
              {actionButtons}
            </div>
          )}
        </div>
          </div>
        </motion.article>
      </div>
    </motion.div>
  );
};

export const ProjectsSection: React.FC<ProjectsSectionProps> = ({
  theme = 'classic',
  isOptimized = false,
}) => {
  const reduceMotion = Boolean(useReducedMotionConfig()) || isOptimized;
  const skipVideo = reduceMotion;

  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  // Which card's shared-element layoutId is armed for the morphing dialog.
  // Armed on pointerdown/focus (before the click opens the modal) and
  // cleared shortly after close, once the morph-back has finished — so
  // layoutId never sits on grid cards during filter animations.
  const [morphId, setMorphId] = useState<string | null>(null);
  const morphClearTimer = useRef<number | null>(null);
  const modalPanelRef = useRef<HTMLDivElement>(null);
  const triggerElRef = useRef<HTMLElement | null>(null);

  const armMorph = useCallback(
    (project: Project) => {
      if (reduceMotion) return;
      if (morphClearTimer.current) {
        window.clearTimeout(morphClearTimer.current);
        morphClearTimer.current = null;
      }
      setMorphId(project.id);
    },
    [reduceMotion]
  );

  const openModal = useCallback((project: Project) => {
    // Remember what had focus so it can be restored when the modal closes
    triggerElRef.current = document.activeElement as HTMLElement | null;
    playModalOpenSound();
    setSelectedProject(project);
  }, []);

  const closeModal = useCallback(() => {
    setSelectedProject(null);
    // Keep the layoutId armed until the panel has morphed back into the
    // card, then disarm so filter animations stay layoutId-free.
    if (morphClearTimer.current) window.clearTimeout(morphClearTimer.current);
    morphClearTimer.current = window.setTimeout(
      () => setMorphId(null),
      reduceMotion ? 0 : 550
    );
  }, [reduceMotion]);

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

  // --- Category cards + compact project grid (carousel removed) ---
  // No carousel, drag, auto-advance, or wheel handling: the grid is plain
  // page flow, so scrolling over the cards is always native page scroll.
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
          className="flex flex-col md:flex-row md:items-end justify-between mb-10 border-b-2 border-[#00145C]/60 pb-8 gap-4"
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
                onSelect={() => setActiveFilter(filter.id)}
              />
            );
          })}
        </div>

        {/* Compact project grid for the active category */}
        <motion.div
          layout={!reduceMotion}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project, index) => (
              <ProjectCard
                key={project.id}
                project={project}
                index={index}
                skipVideo={skipVideo}
                reduceMotion={reduceMotion}
                morphArmed={morphId === project.id}
                onArmMorph={armMorph}
                onSelect={openModal}
              />
            ))}
          </AnimatePresence>
        </motion.div>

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
            className="min-h-[44px] inline-flex items-center justify-center gap-2 sm:gap-2.5 px-4 sm:px-8 py-3 sm:py-4 rounded-[4px] border-2 border-[#00145C] bg-[#CCFF00] text-[#00145C] font-black text-xs sm:text-sm md:text-base hover:bg-white transition-all shadow-[6px_6px_0_#00145C] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[4px_4px_0_#00145C] max-w-full"
          >
            <Github className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
            <span className="sm:hidden">Inspect Repositories (@{portfolioConfig.githubUsername})</span>
            <span className="hidden sm:inline">Inspect All Repositories on GitHub (@{portfolioConfig.githubUsername})</span>
          </motion.a>
        </motion.div>

      </div>

      {/* Morphing project dialog: the panel shares the clicked card's
          layoutId, so the card itself grows into the dialog and morphs
          back on close. Backdrop and panel are siblings so the backdrop
          fade never drags the morphing panel with it. Reduced motion /
          Lite Mode (or an unarmed open) falls back to a plain fade. */}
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
              layoutId={
                morphId === selectedProject.id && !reduceMotion
                  ? `project-card-${selectedProject.id}`
                  : undefined
              }
              initial={
                morphId === selectedProject.id && !reduceMotion
                  ? false
                  : { opacity: 0, scale: 0.96, y: 16 }
              }
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.25 } }}
              transition={{
                layout: { type: 'spring', stiffness: 300, damping: 32 },
                default: { type: 'spring', stiffness: 320, damping: 26 },
              }}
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
                className="min-w-[44px] min-h-[44px] absolute top-6 right-7 z-30 flex items-center justify-center rounded-[4px] bg-[#00145C] border-2 border-[#00145C] shadow-[3px_3px_0_rgba(0,20,92,0.55)] hover:bg-[#CCFF00] hover:text-[#00145C] text-white transition-colors cursor-pointer"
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
                <div className="bg-[#00145C]/45 border-2 border-[#00145C] shadow-[4px_4px_0_rgba(0,20,92,0.55)] rounded-[4px] p-3.5 mb-5 text-sm font-semibold text-[#CCFF00] flex items-center gap-2.5">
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
                    className="min-h-[44px] flex-1 flex items-center justify-center gap-2 py-3 px-5 rounded-[4px] border-2 border-[#00145C] shadow-[4px_4px_0_#00145C] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[3px_3px_0_#00145C] bg-[#CCFF00] text-[#00145C] font-black text-sm hover:bg-white transition-all"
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
                    className="min-h-[44px] flex-1 flex items-center justify-center gap-2 py-3 px-5 rounded-[4px] border-2 border-[#00145C] shadow-[4px_4px_0_#00145C] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[3px_3px_0_#00145C] bg-white text-[#00145C] font-black text-sm hover:bg-[#CCFF00] transition-all"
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
                    className="min-h-[44px] flex-1 flex items-center justify-center gap-2 py-3 px-5 rounded-[4px] border-2 border-[#00145C] shadow-[4px_4px_0_#00145C] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[3px_3px_0_#00145C] bg-white text-[#00145C] font-black text-sm hover:bg-[#CCFF00] transition-all"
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
