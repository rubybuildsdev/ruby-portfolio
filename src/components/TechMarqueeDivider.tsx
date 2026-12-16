import React from 'react';
import { coreTechnologies } from '../data/portfolioData';
import {
  PhpIcon,
  JavaScriptIcon,
  TypeScriptIcon,
  MySqlIcon,
  PostgresIcon,
  NodeJsIcon,
  GitIcon,
  ReactIcon,
  ThreeJsIcon,
  TailwindIcon,
  ViteIcon,
  GeminiIcon,
} from './Icons';
import { ToolchainMarquee, type ToolchainItem } from './ui/toolchain-marquee';

const TECH_ICONS: Record<string, React.FC<{ className?: string }>> = {
  PHP: PhpIcon,
  JavaScript: JavaScriptIcon,
  TypeScript: TypeScriptIcon,
  MySQL: MySqlIcon,
  PostgreSQL: PostgresIcon,
  'Node.js': NodeJsIcon,
  Git: GitIcon,
  React: ReactIcon,
  'Three.js': ThreeJsIcon,
  Tailwind: TailwindIcon,
  Vite: ViteIcon,
  'Gemini API': GeminiIcon,
};

const TOOLCHAIN_STACKS: ToolchainItem[][] = [
  coreTechnologies.slice(0, 6),
  coreTechnologies.slice(6),
].map((row) =>
  row.map((tech) => {
    const Icon = TECH_ICONS[tech.name];
    return {
      label: tech.name,
      role: tech.role,
      icon: <Icon className="w-4 h-4 sm:w-[1.1rem] sm:h-[1.1rem]" />,
      accent: tech.accent,
    };
  })
);

/**
 * Full-width divider strip between Profile (white) and Featured Projects
 * (electric blue). The tech marquee lives here now instead of inside the
 * profile card; behaviour is unchanged (auto-scroll, pause on hover,
 * static wrapped rows under reduced motion / Lite Mode).
 */
export const TechMarqueeDivider: React.FC = () => {
  return (
    <div className="relative z-20 w-full bg-[#00145C] text-white border-y-4 border-[#CCFF00] px-6 md:px-10 py-5 md:py-6 overflow-hidden">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-black uppercase tracking-widest text-[#CCFF00]">
            Core Technologies &amp; Tooling
          </span>
          <span className="text-[10px] font-black uppercase tracking-wider bg-[#CCFF00] text-[#00145C] px-2.5 py-0.5 rounded-none shrink-0">
            {coreTechnologies.length} Technologies
          </span>
        </div>

        <ToolchainMarquee stacks={TOOLCHAIN_STACKS} duration={24} rows={2} />
      </div>
    </div>
  );
};
