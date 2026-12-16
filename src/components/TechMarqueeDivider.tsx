import React from 'react';
import { coreTechnologies } from '../data/portfolioData';
import {
  NextJsIcon,
  ReactIcon,
  TypeScriptIcon,
  ThreeJsIcon,
  GeminiIcon,
  FirebaseIcon,
  PhpIcon,
  MySqlIcon,
} from './Icons';
import { ToolchainMarquee, type ToolchainItem } from './ui/toolchain-marquee';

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

const TOOLCHAIN_STACKS: ToolchainItem[][] = [
  coreTechnologies.slice(0, 4),
  coreTechnologies.slice(4),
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
    <div className="relative z-20 w-full bg-[#00145C] text-white border-y-4 border-[#CCFF00] py-5 md:py-6 overflow-hidden">
      <div className="max-w-6xl mx-auto px-6 md:px-10">
        <span className="text-xs font-black uppercase tracking-widest text-[#CCFF00]">
          Core Technologies &amp; Tooling
        </span>
      </div>

      {/* Full-bleed edge to edge, with a soft fade at both ends (like
          the CardFan edges) so chips dissolve in and out instead of
          being cut by a hard line at the screen edge. */}
      <ToolchainMarquee stacks={TOOLCHAIN_STACKS} duration={18} rows={2} />
    </div>
  );
};
