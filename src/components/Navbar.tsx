import React, { useState, useEffect, useRef } from 'react';
import { portfolioConfig } from '../data/portfolioData';
import { Menu, X, ArrowUpRight, Settings, Volume2, VolumeOff, Zap, Palette } from 'lucide-react';
import { GithubIcon as Github } from './Icons';

interface NavbarProps {
  theme?: 'classic' | 'cyber';
  onToggleTheme?: () => void;
  isMuted?: boolean;
  onToggleMute?: () => void;
  isOptimized?: boolean;
  onToggleOptimize?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  theme = 'classic',
  onToggleTheme,
  isMuted = false,
  onToggleMute,
  isOptimized = false,
  onToggleOptimize,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');
  const navContainerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let rafId: number | null = null;

    const checkState = () => {
      const sectionIds = ['projects', 'playground', 'journey', 'contact'];
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const docHeight = document.documentElement.scrollHeight || document.body.scrollHeight || 1;
      const winHeight = window.innerHeight || 900;

      let current = '';
      if (scrollY + winHeight >= docHeight - 80) {
        current = 'contact';
      } else {
        for (const id of sectionIds) {
          const el = document.getElementById(id);
          if (el) {
            const rect = el.getBoundingClientRect();
            if (rect.top <= winHeight * 0.4 && rect.bottom >= 100) {
              current = id;
            }
          }
        }
      }
      setActiveSection((prev) => (prev !== current ? current : prev));
    };

    const onScrollOrResize = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(() => {
        checkState();
        rafId = null;
      });
    };

    checkState();
    const timer = setTimeout(checkState, 80);

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onScrollOrResize) : null;
    if (resizeObserver && document.body) {
      resizeObserver.observe(document.body);
    }

    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize);
    window.addEventListener('hashchange', onScrollOrResize);

    return () => {
      clearTimeout(timer);
      resizeObserver?.disconnect();
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
      window.removeEventListener('hashchange', onScrollOrResize);
    };
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen && !settingsOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setSettingsOpen(false);
      }
    };
    const handleClickOutside = (e: Event) => {
      if (navContainerRef.current && !navContainerRef.current.contains(e.target as Node)) {
        setMobileMenuOpen(false);
        setSettingsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handleClickOutside, true);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handleClickOutside, true);
    };
  }, [mobileMenuOpen, settingsOpen]);

  const navLinks = [
    { label: 'Projects', href: '#projects', id: 'projects' },
    { label: 'Playground', href: '#playground', id: 'playground' },
    { label: 'Journey', href: '#journey', id: 'journey' },
    { label: 'Contact', href: '#contact', id: 'contact' },
  ];

  const renderSettingsPanel = () => (
    <div
      className="animate-slide-down absolute top-full right-0 mt-2.5 w-64 border-2 border-white/25 rounded-none p-3.5 shadow-[6px_6px_0_rgba(0,0,0,0.35)] z-50 flex flex-col gap-2 bg-[var(--nav)] text-white"
      style={{
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
      }}
    >
      <div className="flex items-center justify-between px-1 pb-1.5 border-b border-current/10">
        <span className="text-[11px] font-black uppercase tracking-wider opacity-80">
          Quick Settings
        </span>
      </div>

      {onToggleMute && (
        <button
          type="button"
          onClick={onToggleMute}
          aria-pressed={!isMuted}
          className="min-h-[44px] md:min-h-0 w-full flex items-center justify-between px-2.5 py-2 rounded-none text-xs font-bold transition-colors cursor-pointer hover:bg-white/10"
        >
          <span className="flex items-center gap-2">
            {isMuted ? (
              <VolumeOff className="w-4 h-4 opacity-60" aria-hidden="true" />
            ) : (
              <Volume2 className="w-4 h-4 text-[#CCFF00]" aria-hidden="true" />
            )}
            <span>Sound FX</span>
          </span>
          <span
            className={`px-2 py-0.5 rounded-none text-[10px] font-black uppercase ${
              !isMuted
                ? 'bg-[#CCFF00] text-black'
                : 'bg-white/15 text-white/80'
            }`}
          >
            {isMuted ? 'Off' : 'On'}
          </span>
        </button>
      )}

      {onToggleOptimize && (
        <button
          type="button"
          onClick={onToggleOptimize}
          aria-pressed={isOptimized}
          className="min-h-[44px] md:min-h-0 w-full flex items-center justify-between px-2.5 py-2 rounded-none text-xs font-bold transition-colors cursor-pointer hover:bg-white/10"
        >
          <span className="flex items-center gap-2">
            <Zap className={`w-4 h-4 ${isOptimized ? 'text-[#CCFF00]' : 'opacity-70'}`} aria-hidden="true" />
            <span>Lite Mode</span>
          </span>
          <span
            className={`px-2 py-0.5 rounded-none text-[10px] font-black uppercase ${
              isOptimized
                ? 'bg-[#CCFF00] text-black'
                : 'bg-white/15 text-white/80'
            }`}
          >
            {isOptimized ? 'On' : 'Off'}
          </span>
        </button>
      )}

      {onToggleTheme && (
        <button
          type="button"
          onClick={onToggleTheme}
          className="min-h-[44px] md:min-h-0 w-full flex items-center justify-between px-2.5 py-2 rounded-none text-xs font-bold transition-colors cursor-pointer hover:bg-white/10"
        >
          <span className="flex items-center gap-2">
            <Palette className="w-4 h-4 opacity-80" aria-hidden="true" />
            <span>Theme</span>
          </span>
          <span
            className={`px-2 py-0.5 rounded-none text-[10px] font-black uppercase ${
              theme === 'cyber'
                ? 'bg-[#CCFF00] text-black'
                : 'bg-white/20 text-white'
            }`}
          >
            {theme === 'cyber' ? 'Cyber' : 'Classic'}
          </span>
        </button>
      )}
    </div>
  );

  return (
    <header
      ref={navContainerRef}
      className="sticky top-0 z-40 w-full pointer-events-auto"
    >
      <nav aria-label="Primary" className="relative z-30 w-full">
        {/* Navy navbar bar (hero overhaul mockup) */}
        <div className="flex items-center justify-between gap-4 px-4 sm:px-6 lg:px-10 py-3 w-full bg-[var(--nav)] rounded-none">
          {/* Brand Logo */}
          <a href="#" className="font-black tracking-tight text-xl md:text-2xl text-[#CCFF00] uppercase" aria-label="Ruby — back to top">
            {portfolioConfig.name}
          </a>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center space-x-1 lg:space-x-1.5">
            {navLinks.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.label}
                  href={item.href}
                  className={`px-3.5 py-1.5 rounded-none font-mono text-sm font-black uppercase tracking-wide transition-colors duration-200 select-none ${
                      isActive ? 'text-[#CCFF00]' : 'text-white hover:text-[#CCFF00]'
                    }`}
                >
                  {item.label}
                </a>
              );
            })}
          </div>

          {/* Desktop Action Buttons */}
          <div className="hidden md:flex items-center gap-2.5 relative">
            <button
              type="button"
              onClick={() => setSettingsOpen((prev) => !prev)}
              aria-expanded={settingsOpen}
              aria-label="Open quick settings"
              title="Quick settings"
              className={`p-2 rounded-none border-2 transition-colors duration-200 cursor-pointer ${
                  settingsOpen
                    ? 'bg-[#CCFF00] text-[#00145C] border-[#CCFF00]'
                    : 'border-white/35 text-white hover:border-[#CCFF00] hover:text-[#CCFF00]'
                }`}
            >
              <Settings className="w-4 h-4" aria-hidden="true" />
            </button>


            {settingsOpen && renderSettingsPanel()}
          </div>

          {/* Mobile Controls (44x44px minimum touch targets) */}
          <div className="flex md:hidden items-center gap-2 relative">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setSettingsOpen((prev) => !prev);
              }}
              aria-expanded={settingsOpen}
              aria-label="Open quick settings"
              className={`min-w-[44px] min-h-[44px] flex items-center justify-center p-2 rounded-none border-2 transition-colors ${
                  settingsOpen
                    ? 'bg-[#CCFF00] text-[#00145C] border-[#CCFF00]'
                    : 'border-white/35 text-white'
                }`}
            >
              <Settings className="w-5 h-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => {
                setSettingsOpen(false);
                setMobileMenuOpen((prev) => !prev);
              }}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle menu"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center p-2 rounded-none border-2 border-white/35 text-white transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
            </button>

            {settingsOpen && renderSettingsPanel()}
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div
            className="animate-slide-down absolute top-full left-0 right-0 border-t-2 border-white/15 rounded-none p-4 sm:p-5 flex flex-col gap-2 z-50 md:hidden bg-[var(--nav)] text-white"
            style={{
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
            }}
          >
            {navLinks.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`min-h-[44px] font-mono font-black uppercase text-sm py-2 px-3 rounded-none transition-colors flex items-center justify-between ${
                      isActive ? 'text-[#CCFF00]' : 'text-white hover:text-[#CCFF00]'
                    }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-none">
                      Current
                    </span>
                  )}
                </a>
              );
            })}
            <a
              href={portfolioConfig.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-none bg-[#CCFF00] text-black font-black text-sm hover:bg-black hover:text-white transition-colors mt-2"
            >
              <Github className="w-4 h-4" />
              <span>GitHub Profile</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        )}
      </nav>
    </header>
  );
};
