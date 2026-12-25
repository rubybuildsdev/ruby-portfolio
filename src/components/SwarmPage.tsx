import {
  ArrowUp,
  Compass,
  CornerDownLeft,
  Copy,
  Heart,
  Mail,
  Milestone,
  Palette,
  Settings,
  Sparkles,
  Terminal,
  Volume2,
} from 'lucide-react';
import { coreTechnologies, portfolioConfig, type Project } from '../data/portfolioData';
import {
  FirebaseIcon,
  GeminiIcon,
  GithubIcon,
  MySqlIcon,
  NextJsIcon,
  PhpIcon,
  ReactIcon,
  ThreeJsIcon,
  TypeScriptIcon,
} from './Icons';

const CURRENT_YEAR = new Date().getFullYear();
const isDeployed = (project: Project) =>
  Boolean(project.demoUrl && project.demoUrl !== '#');

const sortedProjects = [...portfolioConfig.projects].sort(
  (a, b) => Number(isDeployed(b)) - Number(isDeployed(a))
);
const deployedCount = sortedProjects.filter(isDeployed).length;
const centreProject = sortedProjects[0];

const fanSlots = [-2, -1, 0, 1, 2].map((slot) => {
  const index =
    (sortedProjects.indexOf(centreProject) + slot + sortedProjects.length) %
    sortedProjects.length;
  return { slot, project: sortedProjects[index] };
});

const categories = [
  { label: 'All', projects: sortedProjects },
  { label: 'Web', projects: sortedProjects.filter((p) => p.group === 'web') },
  { label: 'Android', projects: sortedProjects.filter((p) => p.group === 'android') },
  { label: 'Design', projects: sortedProjects.filter((p) => p.group === 'design') },
];

const TECH_ICONS: Record<string, React.FC<{ className?: string }>> = {
  'Next.js': NextJsIcon,
  React: ReactIcon,
  TypeScript: TypeScriptIcon,
  'Three.js': ThreeJsIcon,
  'Gemini API': GeminiIcon,
  Firebase: FirebaseIcon,
  PHP: PhpIcon,
  MySQL: MySqlIcon,
};

const marqueeRows = [coreTechnologies.slice(0, 4), coreTechnologies.slice(4)];

function FanCard({ project, slot }: { project: Project; slot: number }) {
  const offsets: Record<number, { x: number; y: number; z: number }> = {
    [-2]: { x: -414, y: 55, z: 80 },
    [-1]: { x: -270, y: 21, z: 90 },
    0: { x: 0, y: 0, z: 100 },
    1: { x: 270, y: 21, z: 90 },
    2: { x: 414, y: 55, z: 80 },
  };
  const offset = offsets[slot];
  return (
    <div
      className="absolute"
      style={{
        left: `calc(50% + ${offset.x}px)`,
        top: 84 + offset.y,
        width: 300,
        height: 324,
        marginLeft: -150,
        zIndex: offset.z,
      }}
    >
      <div className="relative h-full w-full border-[3px] border-[#00145C] bg-[#00145C] p-[6px] shadow-[8px_8px_0_rgba(0,20,92,0.65)]">
        <div className="relative h-full w-full overflow-hidden bg-[#00145C]">
          {project.image ? (
            <img
              src={project.image}
              alt={project.title}
              draggable={false}
              className="absolute inset-0 h-full w-full object-cover object-top"
            />
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-t from-[#00145C]/95 via-[#00145C]/25 to-transparent" />
          <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
            <span className="border-2 border-[#00145C] bg-[#00145C] px-2.5 py-1 text-[9px] font-black uppercase tracking-wider text-[#CCFF00] shadow-[3px_3px_0_rgba(0,20,92,0.45)]">
              {project.category}
            </span>
            {isDeployed(project) && project.clickable !== false ? (
              <span className="flex items-center gap-1 border-2 border-[#00145C] bg-emerald-400 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-[#00145C] shadow-[3px_3px_0_#00145C]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#00145C]" />
                <span>DEPLOYED</span>
              </span>
            ) : project.badge ? (
              <span className="border-2 border-[#00145C] bg-[#CCFF00] px-2 py-0.5 text-[9px] font-extrabold uppercase text-[#00145C] shadow-[3px_3px_0_#00145C]">
                {project.badge}
              </span>
            ) : null}
          </div>
          <div className="absolute inset-x-3 bottom-3">
            <p className="text-base font-black leading-tight text-white sm:text-lg">
              {project.title}
            </p>
            {project.tagline ? (
              <p className="mt-0.5 line-clamp-1 text-[11px] font-bold text-[#CCFF00] sm:text-xs">
                {project.tagline}
              </p>
            ) : null}
          </div>
        </div>
      </div>
      {Math.abs(slot) <= 1 ? (
        <p
          className="absolute whitespace-nowrap text-[23px] font-semibold leading-none text-[var(--fan-ink)]"
          style={{
            fontFamily: '"Caveat", "Segoe Print", "Bradley Hand", cursive',
            ...(slot === 0
              ? { left: 0, right: 0, top: '100%', marginTop: 34, textAlign: 'center' as const }
              : slot < 0
                ? { left: '-4%', bottom: '100%', marginBottom: 30 }
                : { right: '-4%', bottom: '100%', marginBottom: 30 }),
          }}
        >
          {project.title}
        </p>
      ) : null}
    </div>
  );
}

export function SwarmPage() {
  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-x-clip bg-[var(--page)] font-sans">
      <header className="relative z-40 w-full">
        <div className="flex w-full items-center justify-between gap-4 bg-[var(--nav)] px-4 py-3 sm:px-6 lg:px-10">
          <span className="text-xl font-black uppercase tracking-tight text-[#CCFF00] md:text-2xl">
            {portfolioConfig.name}
          </span>
          <nav className="hidden items-center space-x-1 md:flex lg:space-x-1.5">
            {['Projects', 'Playground', 'Journey', 'Contact'].map((label) => (
              <span
                key={label}
                className="select-none px-3.5 py-1.5 font-mono text-sm font-black uppercase tracking-wide text-white"
              >
                {label}
              </span>
            ))}
          </nav>
          <span className="hidden border-2 border-white/35 p-2 text-white md:block">
            <Settings className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
      </header>

      <main className="relative z-10 flex w-full flex-1 flex-col">
        <section className="relative z-10 w-full overflow-x-clip bg-[var(--hero)]" aria-label="Ruby — introduction">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                'linear-gradient(to right, var(--hero-grid) 1px, transparent 1px), linear-gradient(to bottom, var(--hero-grid) 1px, transparent 1px)',
              backgroundSize: '48px 48px',
            }}
          />
          <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col items-center px-4 pt-8 sm:px-6 lg:block lg:h-[min(920px,calc(100svh-64px))] lg:min-h-[720px] lg:px-14 lg:pt-0">
            <h1
              className="relative z-0 mt-2 select-none text-center font-black uppercase leading-[0.82] tracking-tighter text-white lg:absolute lg:inset-x-0 lg:top-[14%] lg:mt-0"
              style={{
                fontFamily: '"Arial Black", Impact, sans-serif',
                fontSize: 'clamp(4.5rem, 19vw, 17rem)',
                WebkitTextStroke: '3px var(--hero-stroke)',
                textShadow: '8px 8px 0 var(--hero-stroke)',
              }}
            >
              RUBY
            </h1>
            <div className="relative z-40 order-first mb-4 flex max-w-[calc(100vw-2rem)] items-center gap-2 border-2 border-white bg-[#00145C] px-4 py-2.5 shadow-[6px_6px_0_#CCFF00] sm:px-5 sm:py-3 lg:absolute lg:inset-x-0 lg:top-8 lg:mx-auto lg:mb-0 lg:w-fit">
              <span aria-hidden="true" className="font-mono text-sm font-black text-[#CCFF00]">
                &gt;
              </span>
              <span className="font-mono text-sm font-bold text-white">
                building stuff people actually find useful
              </span>
              <span aria-hidden="true" className="inline-block h-4 w-2 bg-[#CCFF00]" />
            </div>
            <div className="relative z-10 -mt-[12vw] w-[min(68vw,300px)] sm:-mt-20 lg:absolute lg:bottom-0 lg:left-[calc(50%-min(15vw,210px))] lg:mt-0 lg:w-[min(30vw,420px)]">
              <div className="relative">
                <img
                  src="/images/profile/avatar-cartoon-v2.webp"
                  alt="Ruby"
                  width={900}
                  height={1150}
                  className="block h-auto w-full select-none"
                  draggable={false}
                />
                <img
                  src="/images/profile/pupil-left.webp"
                  alt=""
                  draggable={false}
                  className="absolute select-none"
                  style={{ left: '48.1%', top: '29.8%', width: '5.4%' }}
                />
                <img
                  src="/images/profile/pupil-right.webp"
                  alt=""
                  draggable={false}
                  className="absolute select-none"
                  style={{ left: '65.6%', top: '29.7%', width: '4.9%' }}
                />
              </div>
            </div>
            <div className="relative z-20 mt-8 w-full max-w-md self-start pb-2 lg:absolute lg:left-14 lg:top-[46%] lg:mt-0 lg:max-w-[320px] lg:pb-0 xl:left-20 xl:max-w-[360px]">
              <p className="text-xl font-black leading-snug text-white sm:text-2xl">
                Hi, I&rsquo;m Ruby.
              </p>
              <p className="mt-1.5 text-base leading-relaxed text-white/85 sm:text-lg">
                I build things, debug the chaos, and somehow end up with apps that actually work!
              </p>
            </div>
            <div className="relative z-20 mt-6 flex w-full max-w-md gap-3 self-start pb-10 sm:gap-4 lg:absolute lg:bottom-[13%] lg:right-14 lg:mt-0 lg:w-auto lg:flex-col lg:pb-0 xl:right-20">
              <div className="flex flex-1 items-center gap-3 border-[3px] border-[var(--stat-line)] bg-[var(--stat-bg)] px-4 py-3 shadow-[6px_6px_0_var(--stat-line)] lg:flex-none lg:px-5">
                <span className="text-4xl font-black leading-none text-[var(--stat-ink)]">
                  {deployedCount}
                </span>
                <span className="font-mono text-sm font-black uppercase tracking-wide text-[var(--stat-ink)]">
                  Deployed
                </span>
              </div>
              <div className="flex flex-1 items-center gap-3 border-[3px] border-[var(--stat-line)] bg-[var(--stat-bg)] px-4 py-3 shadow-[6px_6px_0_var(--stat-line)] lg:flex-none lg:px-5">
                <span className="text-4xl font-black leading-none text-[var(--stat-ink)]">
                  {sortedProjects.length}
                </span>
                <span className="font-mono text-sm font-black uppercase tracking-wide text-[var(--stat-ink)]">
                  Projects
                </span>
              </div>
            </div>
          </div>
        </section>

        <div className="relative z-20 w-full overflow-hidden border-y-4 border-[#CCFF00] bg-[var(--marquee)] py-5 text-white md:py-6">
          <div className="mx-auto max-w-6xl px-6 md:px-10">
            <span className="text-xs font-black uppercase tracking-widest text-[#CCFF00]">
              Core Technologies &amp; Tooling
            </span>
          </div>
          <div className="mt-2 flex flex-col gap-1">
            {marqueeRows.map((row, rowIndex) => (
              <div key={rowIndex} className="flex w-full overflow-hidden py-1">
                {[0, 1, 2].map((copy) => (
                  <div key={copy} className="flex shrink-0 items-center" aria-hidden={copy > 0}>
                    {row.map((tech) => {
                      const Icon = TECH_ICONS[tech.name];
                      return (
                        <span
                          key={`${copy}-${tech.name}`}
                          className="mr-[0.65rem] inline-flex items-center gap-2 whitespace-nowrap border border-black/10 bg-[var(--chip-bg)] px-4 py-2 text-[0.72rem] font-extrabold uppercase tracking-[0.02em] text-[var(--chip-ink)]"
                        >
                          <Icon className="h-[1.1rem] w-[1.1rem]" />
                          <span>{tech.name}</span>
                        </span>
                      );
                    })}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        <section className="relative z-20 w-full overflow-x-clip bg-[var(--surface)] px-6 pb-8 pt-20 text-[var(--surface-ink)] md:px-10 md:pb-10 md:pt-24">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                'linear-gradient(to right, var(--surface-grid) 1px, transparent 1px), linear-gradient(to bottom, var(--surface-grid) 1px, transparent 1px)',
              backgroundSize: '4rem 4rem',
            }}
          />
          <div className="relative z-10 mx-auto max-w-6xl">
            <div className="mb-10 flex flex-col justify-between gap-4 border-b-2 border-[var(--surface-line)] pb-8 md:flex-row md:items-end">
              <div>
                <div className="mb-2 inline-flex items-center gap-1.5 border-2 border-[#00145C] bg-[#CCFF00] px-2 py-1 text-xs font-black uppercase tracking-wider text-[#00145C] shadow-[3px_3px_0_#00145C]">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>Projects &amp; Explorations</span>
                </div>
                <h2 className="text-3xl font-black uppercase tracking-tight text-[var(--surface-ink)] md:text-5xl">
                  FEATURED PROJECTS
                </h2>
              </div>
              <p className="max-w-md text-sm font-medium text-[var(--surface-soft)] md:text-base">
                Browse by category, drag the deck, then click the centre card for the details.
              </p>
            </div>

            <div className="mb-9 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {categories.map((cat, catIndex) => (
                <div
                  key={cat.label}
                  className={
                    catIndex === 0
                      ? 'border-[3px] border-[#00145C] bg-[#CCFF00] p-3.5 text-[#00145C] shadow-[5px_5px_0_#00145C]'
                      : 'border-[3px] border-[#00145C] bg-[var(--cat-fill)] p-3.5 text-white shadow-[5px_5px_0_#CCFF00]'
                  }
                >
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-black uppercase tracking-wider sm:text-base">
                      {cat.label}
                    </span>
                    <span
                      className={
                        catIndex === 0
                          ? 'border-2 border-[#00145C] bg-[#00145C] px-2 py-0.5 text-[11px] font-black tabular-nums text-[#CCFF00]'
                          : 'border-2 border-[#00145C] bg-[var(--chip-bg)] px-2 py-0.5 text-[11px] font-black tabular-nums text-[var(--chip-ink)]'
                      }
                    >
                      {cat.projects.length}
                    </span>
                  </span>
                  <span className="mt-3 flex gap-1.5" aria-hidden="true">
                    {cat.projects
                      .map((project) => project.image)
                      .filter((image): image is string => Boolean(image))
                      .slice(0, 3)
                      .map((image) => (
                        <img
                          key={image}
                          src={image}
                          alt=""
                          draggable={false}
                          className="h-9 min-w-0 flex-1 border-2 border-[#00145C] object-cover object-top"
                        />
                      ))}
                  </span>
                </div>
              ))}
            </div>

            <div className="relative w-full" style={{ height: 526 }}>
              {fanSlots.map(({ slot, project }) => (
                <FanCard key={project.id} project={project} slot={slot} />
              ))}
              <div className="absolute bottom-4 left-1/2 z-[110] flex items-center gap-1.5 bg-[var(--glass)] px-2.5 py-2" style={{ marginLeft: -72 }}>
                {sortedProjects.map((project, index) => (
                  <span
                    key={project.id}
                    className="h-2 rounded-full"
                    style={{
                      width: index === 0 ? 20 : 8,
                      background: index === 0 ? '#CCFF00' : 'rgba(120,120,120,.55)',
                      opacity: index === 0 ? 1 : 0.6,
                    }}
                  />
                ))}
              </div>
            </div>

            <div className="mt-2 text-center">
              <p className="mx-auto max-w-xl text-sm font-medium text-[var(--surface-soft)]">
                <span className="font-black text-[var(--surface-ink)]">{centreProject.title}</span>
                {centreProject.tagline ? ` — ${centreProject.tagline}` : ''}
              </p>
            </div>

            <div className="mt-12 px-2 text-center sm:mt-16">
              <span className="inline-flex min-h-[44px] max-w-full items-center justify-center gap-2 border-2 border-[#00145C] bg-[#CCFF00] px-4 py-3 text-xs font-black text-[#00145C] shadow-[6px_6px_0_#00145C] sm:gap-2.5 sm:px-8 sm:py-4 sm:text-sm md:text-base">
                <GithubIcon className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
                <span>Inspect All Repositories on GitHub (@{portfolioConfig.githubUsername})</span>
              </span>
            </div>
          </div>
        </section>

        <section className="relative z-20 w-full overflow-hidden bg-[var(--playground)] px-4 pb-10 pt-2 text-white sm:px-6 md:px-10 md:pb-14 md:pt-3">
          <div className="bg-grid-pattern pointer-events-none absolute inset-0" />
          <div className="relative z-10 mx-auto mb-5 max-w-6xl pt-2">
            <div className="w-full border-t border-white/20" />
          </div>
          <div className="relative z-10 mx-auto max-w-6xl">
            <div className="mb-6 flex flex-col justify-between gap-3 border-b border-white/15 pb-4 md:flex-row md:items-end">
              <div>
                <div className="mb-2 inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#CCFF00]">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>Interactive Console</span>
                </div>
                <h2 className="text-2xl font-black uppercase tracking-tight text-white md:text-4xl">
                  LIVE DEV PLAYGROUND
                </h2>
              </div>
              <p className="max-w-sm text-sm font-medium text-white/70">
                A small interactive console. Run a command, or tap a chip.
              </p>
            </div>

            <div className="mx-auto flex w-full max-w-3xl flex-col overflow-hidden border border-white/20 bg-black/60 shadow-[0_25px_60px_rgba(0,0,0,0.5)]">
              <div className="flex items-center justify-between border-b border-white/15 bg-white/10 px-4 py-2.5 md:px-5">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full border border-black/20 bg-[#FF5F56]" />
                  <div className="h-3 w-3 rounded-full border border-black/20 bg-[#FFBD2E]" />
                  <div className="h-3 w-3 rounded-full border border-black/20 bg-[#27C93F]" />
                  <span className="ml-3 hidden font-mono text-xs font-semibold text-white/60 sm:inline-block">
                    ruby@dev-box: ~ (zsh)
                  </span>
                </div>
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="flex items-center gap-1.5 border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-1 font-mono text-[10px] font-bold text-emerald-400 md:text-xs">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    <span>INTERACTIVE</span>
                  </div>
                  <span className="flex items-center gap-1 border border-white/20 bg-white/10 px-2.5 py-1 font-mono text-[10px] font-semibold text-white md:text-xs">
                    <Volume2 className="h-3 w-3" aria-hidden="true" />
                    <span className="hidden sm:inline">Sound</span>
                  </span>
                  <span className="flex items-center gap-1 border border-white/20 bg-white/10 px-2.5 py-1 font-mono text-[10px] font-semibold text-white md:text-xs">
                    <Palette className="h-3 w-3" aria-hidden="true" />
                    <span className="hidden sm:inline">Theme</span>
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 overflow-hidden border-b border-white/10 bg-white/5 px-4 py-2 text-xs md:px-5">
                <span className="mr-1 hidden shrink-0 font-mono text-[11px] text-white/40 sm:inline">
                  Quick commands:
                </span>
                {['help', 'projects', 'run test', 'joke'].map((chip) => (
                  <span
                    key={chip}
                    className="shrink-0 border border-white/10 bg-white/10 px-2.5 py-1 font-mono text-xs font-semibold text-white"
                  >
                    {chip}
                  </span>
                ))}
              </div>
              <div className="min-h-[180px] space-y-3 p-4 font-mono sm:min-h-[200px]">
                <div className="space-y-1">
                  <div className="text-xs font-black tracking-wider text-[#CCFF00] md:text-sm">
                    RUBY LIVE DEV SHELL v2.4.0 (x86_64-rubyos)
                  </div>
                  <div className="text-xs text-white/60">
                    Type <span className="font-bold text-[#CCFF00]">help</span> for all commands,
                    or tap a chip below.
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs md:text-sm">
                  <span className="font-bold text-[#CCFF00]">ruby@terminal:~$</span>
                  <span className="text-white">whoami</span>
                </div>
                <div className="space-y-1.5 py-1 font-mono text-xs text-white/90 md:text-sm">
                  <div className="font-bold text-[#CCFF00]">
                    {portfolioConfig.name}: learning in public
                  </div>
                  <div className="text-white/70">
                    Web developer from Indonesia. Building clean web apps, 3D simulations in
                    Three.js, and practical AI tools.
                  </div>
                  <div className="text-[11px] text-white/50">
                    Location: {portfolioConfig.location} | GitHub: @{portfolioConfig.githubUsername}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 border-t border-white/15 bg-black/60 px-4 py-2.5 md:px-5">
                <div className="flex shrink-0 items-center gap-1.5 font-mono text-xs font-bold text-[#CCFF00] md:text-sm">
                  <Terminal className="h-4 w-4 text-[#CCFF00]" aria-hidden="true" />
                  <span className="hidden sm:inline">ruby@terminal:~$</span>
                  <span className="sm:hidden">$</span>
                </div>
                <span className="flex-1 font-mono text-xs text-white/30 md:text-sm">
                  type &apos;help&apos;, &apos;run test&apos;, or &apos;projects&apos;...
                </span>
                <span className="flex items-center gap-1 bg-[#CCFF00] px-3 py-1.5 text-xs font-bold text-black">
                  <span className="hidden sm:inline">Enter</span>
                  <CornerDownLeft className="h-3 w-3" aria-hidden="true" />
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="relative z-20 w-full overflow-hidden bg-[var(--surface)] px-6 py-24 text-[var(--surface-ink)] md:px-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                'linear-gradient(to right, var(--surface-grid) 1px, transparent 1px), linear-gradient(to bottom, var(--surface-grid) 1px, transparent 1px)',
              backgroundSize: '4rem 4rem',
            }}
          />
          <div className="relative z-10 mx-auto max-w-4xl">
            <div className="mb-12 text-center">
              <div className="mb-3 inline-flex items-center gap-2 bg-[#0038FF] px-4 py-1.5 text-xs font-black uppercase tracking-wider text-white shadow-md">
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Learning Timeline</span>
              </div>
              <h2 className="text-3xl font-black uppercase tracking-tight text-[var(--surface-ink)] md:text-5xl">
                MY JOURNEY SO FAR
              </h2>
              <p className="mx-auto mt-2 max-w-lg text-sm font-semibold text-[var(--surface-soft)] md:text-base">
                I build small things daily, break them, and figure out why.
              </p>
            </div>
            <div className="relative ml-3 space-y-8 border-l-4 border-[var(--surface-line)]/30 pl-6 sm:ml-4 sm:space-y-10 md:ml-6 md:pl-10">
              {portfolioConfig.journey.map((step, idx) => (
                <div key={step.title} className="relative">
                  <div className="absolute -left-[38px] top-1.5 z-10 flex h-6 w-6 items-center justify-center rounded-full border-4 border-[var(--surface)] bg-[#0038FF] shadow-[0_0_0_3px_rgba(204,255,0,0.75)] md:-left-[54px]">
                    <div className="h-2 w-2 rounded-full bg-[#CCFF00]" />
                  </div>
                  <div className="border-2 border-[var(--card-line)] bg-[var(--card)] p-4 shadow-sm sm:p-6">
                    <div className="mb-2 flex flex-col justify-between gap-1 sm:flex-row sm:items-center">
                      <span className="text-xs font-black uppercase tracking-wider text-[#0038FF]">
                        {step.period}
                      </span>
                      <div className="inline-flex items-center gap-1 self-start border border-[var(--card-line)] bg-[var(--surface)] px-2.5 py-0.5 text-xs font-bold text-[var(--surface-soft)] sm:self-auto">
                        <Milestone className="h-3.5 w-3.5 text-[#0038FF]" aria-hidden="true" />
                        <span>Stage 0{idx + 1}</span>
                      </div>
                    </div>
                    <h3 className="mb-1.5 text-base font-black text-[var(--surface-ink)] sm:mb-2 sm:text-lg md:text-xl">
                      {step.title}
                    </h3>
                    <p className="text-sm font-medium leading-relaxed text-[var(--surface-soft)]">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-20 w-full overflow-hidden bg-[var(--footer)] px-6 pb-12 pt-20 text-white md:px-10">
        <div className="bg-grid-pattern pointer-events-none absolute inset-0" />
        <div className="relative z-10 mx-auto flex max-w-5xl flex-col items-center text-center">
          <div className="mb-6 inline-flex max-w-[calc(100vw-2rem)] items-center gap-2 bg-[#CCFF00] px-3.5 py-1.5 text-center text-[11px] font-black uppercase tracking-wider text-black shadow-lg sm:px-4 sm:py-2 sm:text-xs">
            <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Learning in public, open to feedback and small collaborations</span>
          </div>
          <h2 className="mb-4 text-3xl font-black uppercase tracking-tight text-white md:text-6xl">
            Let&apos;s build something together
          </h2>
          <p className="mx-auto mb-10 max-w-xl text-sm font-medium text-white/90 md:text-lg">
            Got feedback on my code, advice on what to learn next, or want to debate tabs vs.
            spaces? My inbox is always open. Let&apos;s talk tech.
          </p>
          <div className="mb-14 flex w-full max-w-sm flex-col items-stretch justify-center gap-3 sm:mb-16 sm:max-w-none sm:flex-row sm:items-center sm:gap-4">
            <span className="flex min-h-[44px] items-center justify-center gap-2.5 bg-white px-6 py-3.5 text-sm font-black text-black shadow-xl md:text-base">
              <GithubIcon className="h-5 w-5" />
              <span>GitHub Profile</span>
            </span>
            <span className="flex min-h-[44px] items-center justify-center gap-2.5 border-2 border-white bg-transparent px-6 py-3.5 text-sm font-black text-white shadow-xl md:text-base">
              <Mail className="h-5 w-5" aria-hidden="true" />
              <span>Send Email</span>
            </span>
            <span className="flex min-h-[44px] items-center justify-center gap-2 border-2 border-white/30 bg-black/35 px-5 py-3.5 text-sm font-black text-white shadow-xl md:text-base">
              <Copy className="h-4 w-4" aria-hidden="true" />
              <span>Copy Email</span>
            </span>
          </div>
          <div className="flex w-full flex-col items-center justify-between gap-4 border-t border-white/15 pt-8 text-xs font-semibold text-white/85 md:flex-row">
            <div className="flex items-center gap-1.5">
              <span>Crafted with</span>
              <Heart className="h-3.5 w-3.5 fill-[#CCFF00] text-[#CCFF00]" aria-hidden="true" />
              <span>and plenty of coffee by {portfolioConfig.name}</span>
              <span>• {CURRENT_YEAR}</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="py-1">Projects</span>
              <span className="py-1">Journey</span>
              <span className="ml-2 flex min-h-[44px] min-w-[44px] items-center justify-center bg-white/15 p-2 text-white sm:min-h-0 sm:min-w-0">
                <ArrowUp className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
