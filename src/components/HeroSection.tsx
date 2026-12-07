import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'motion/react';
import { portfolioConfig } from '../data/portfolioData';
import { ArrowGreenLeft, ArrowGreenRight, CircularBadge } from './SvgAccents';
import { GithubIcon, ReactIcon, NodeJsIcon } from './Icons';
import { Typewriter } from './Typewriter';

interface HeroSectionProps {
  theme?: 'classic' | 'cyber';
  isOptimized?: boolean;
}

const FOCUS_STACKS = [
  {
    tag: portfolioConfig.hero.card1.tag,
    title: portfolioConfig.hero.card1.title,
    points: portfolioConfig.hero.card1.points,
  },
  {
    tag: '3D & Graphics',
    title: 'Three.js & WebGL',
    points: 'Interactive scenes',
  },
  {
    tag: 'AI & Tooling',
    title: 'AI & Automation',
    points: 'Gemini API & MCP',
  },
];

// Component for typewriter-style heading reveal (renders as span inside unified h1)
const TypingHeading: React.FC<{
  text: string;
  delayMs?: number;
  speedMs?: number;
  className?: string;
  textColorClass?: string;
}> = ({ text, delayMs = 0, speedMs = 110, className = '', textColorClass = 'text-white' }) => {
  const [displayedLength, setDisplayedLength] = useState(0);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;

    const timeout = setTimeout(() => {
      let current = 0;
      interval = setInterval(() => {
        current += 1;
        setDisplayedLength(current);
        if (current >= text.length) {
          clearInterval(interval);
        }
      }, speedMs);
    }, delayMs);

    return () => {
      clearTimeout(timeout);
      clearInterval(interval);
    };
  }, [text, delayMs, speedMs]);

  const isTyping = displayedLength < text.length;

  return (
    <span className="inline-flex items-baseline">
      <span className={`${className} ${textColorClass} hero-heading-shadow`}>
        {text.slice(0, displayedLength)}
      </span>
      {isTyping && (
        <span
          aria-hidden="true"
          className="text-[#CCFF00] font-black text-[clamp(2.5rem,8vw,110px)] leading-none ml-1 animate-pulse hero-heading-shadow"
        >
          _
        </span>
      )}
    </span>
  );
};

// Hook for 3D tilt on hover (Hero glass cards)
function useTilt3D(maxDeg: number = 12) {
  const [tiltStyle, setTiltStyle] = useState<React.CSSProperties>({
    transform: 'perspective(800px) rotateX(0deg) rotateY(0deg)',
    transition: 'transform 0.4s ease-out',
  });
  const [sheenPos, setSheenPos] = useState({ x: 50, y: 50 });

  const onMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) / (rect.width / 2);
    const dy = (e.clientY - cy) / (rect.height / 2);
    const rotateX = -dy * maxDeg;
    const rotateY = dx * maxDeg;
    setTiltStyle({
      transform: `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
      transition: 'transform 0.1s ease-out',
    });
    setSheenPos({ x: 50 - dx * 40, y: 50 - dy * 40 });
  }, [maxDeg]);

  const onMouseLeave = useCallback(() => {
    setTiltStyle({
      transform: 'perspective(800px) rotateX(0deg) rotateY(0deg)',
      transition: 'transform 0.4s ease-out',
    });
    setSheenPos({ x: 50, y: 50 });
  }, []);

  return { tiltStyle, sheenPos, onMouseMove, onMouseLeave };
}

PLACEHOLDER_REST
