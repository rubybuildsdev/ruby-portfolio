import React, { useState, useEffect, useRef } from 'react';

interface TypewriterProps {
  phrases: string[];
  typingSpeed?: number;
  deletingSpeed?: number;
  delayBetween?: number;
  className?: string;
  cursorClassName?: string;
}

export const Typewriter: React.FC<TypewriterProps> = ({
  phrases,
  typingSpeed = 90,
  deletingSpeed = 45,
  delayBetween = 1800,
  className = '',
  cursorClassName = 'text-[#CCFF00]'
}) => {
  const [currentText, setCurrentText] = useState('');

  // The loop state lives in refs, and the effect below runs only when the
  // actual phrase list (or the speeds) change. Parent re-renders must never
  // restart the loop: previously this effect depended on the `phrases` array
  // itself, and HeroSection passed a fresh inline array on every render, so
  // each parent re-render ran the effect cleanup, which cleared the pause
  // timer between phrases and the typewriter never left the first phrase.
  const textRef = useRef('');
  const indexRef = useRef(0);
  const deletingRef = useRef(false);
  const phrasesRef = useRef(phrases);

  // Content key, not array identity: re-runs only if the phrases change.
  const phrasesKey = phrases.join('\n');

  useEffect(() => {
    phrasesRef.current = phrases;
    indexRef.current = 0;
    deletingRef.current = false;
    textRef.current = '';
    setCurrentText('');

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const tick = () => {
      if (cancelled) return;
      const list = phrasesRef.current;
      if (list.length === 0) return;
      const target = list[indexRef.current % list.length];

      if (!deletingRef.current) {
        const next = target.substring(0, textRef.current.length + 1);
        textRef.current = next;
        setCurrentText(next);
        if (next.length === target.length) {
          // Fully typed: hold, then start deleting. This timer is owned by
          // this effect run only; nothing outside it can clear it.
          timer = setTimeout(() => {
            if (cancelled) return;
            deletingRef.current = true;
            tick();
          }, delayBetween);
        } else {
          timer = setTimeout(tick, typingSpeed);
        }
      } else {
        const next = target.substring(0, textRef.current.length - 1);
        textRef.current = next;
        setCurrentText(next);
        if (next.length === 0) {
          deletingRef.current = false;
          indexRef.current = (indexRef.current + 1) % list.length;
          timer = setTimeout(tick, typingSpeed);
        } else {
          timer = setTimeout(tick, deletingSpeed);
        }
      }
    };

    timer = setTimeout(tick, typingSpeed);
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phrasesKey, typingSpeed, deletingSpeed, delayBetween]);

  return (
    <span className={`inline-flex items-center font-mono ${className}`}>
      <span>{currentText}</span>
      <span className={`ml-0.5 inline-block animate-pulse font-black ${cursorClassName}`}>
        ▋
      </span>
    </span>
  );
};
