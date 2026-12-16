import * as React from 'react';
import { cn } from '@/lib/utils';

/* ──────────────────────────────────────────────────────────────────────────
   Card Fan — adapted from the MouseUI / 21st.dev component Ruby supplied,
   for this Vite + React + Tailwind v4 portfolio (no Next.js, no shadcn
   runtime, no demo data, no watermark, no fake like counter).

   Cards fan out around a focused centre card; the front cards get
   handwritten notes with arrows that draw themselves in. Drag or swipe
   with momentum, click a side card to bring it forward, click the centre
   card to open it (onCenterClick), or use the arrow keys. Back cards
   soften into blur and greyscale. Vertical page scroll is never
   intercepted: cards use touch-action pan-y and there is no wheel
   handler. Autoplay defaults to off.
   ────────────────────────────────────────────────────────────────────────── */

export type FanItem = {
  id: string;
  /** Handwritten note shown next to the card when it's in front. */
  note: string;
  /** Accessible label (defaults to note). */
  label?: string;
  /** Cover image URL. */
  image?: string;
  /** Anything else, rendered inside the card instead of the image. */
  content?: React.ReactNode;
  /** Defaults to true. A non-clickable centre card never activates;
      clicking it while it is a side card still centres it. */
  clickable?: boolean;
};

export type CardFanProps = {
  items: FanItem[];
  initialIndex?: number;
  autoplay?: boolean;
  interval?: number;
  showDots?: boolean;
  /** Snap instantly instead of springing (reduced motion / Lite Mode). */
  reducedMotion?: boolean;
  onChange?: (index: number, item: FanItem) => void;
  /** Clicking the already-centred card (side cards just move to centre). */
  onCenterClick?: (index: number, item: FanItem) => void;
  className?: string;
  style?: React.CSSProperties;
};

/* hand-drawn arrows (normalised to 64×56, tip at the end) */
const ARROWS = {
  side: 'M6 8 C 18 2, 34 6, 30 18 C 26 28, 12 22, 20 14 C 30 6, 46 20, 52 46',
  up: 'M24 50 C 30 40, 40 38, 36 30 C 32 24, 22 30, 28 22 C 34 12, 30 8, 26 4',
};

function Note({
  text,
  place,
  drawKey,
  sc,
}: {
  text: string;
  place: number;
  drawKey: string;
  sc: string;
}) {
  // place: -1 top-left, 0 below, 1 top-right
  const common =
    'pointer-events-none absolute z-10 flex select-none items-center whitespace-nowrap';
  const font: React.CSSProperties = {
    fontFamily: '"Caveat", "Segoe Print", "Bradley Hand", cursive',
    color: 'var(--ink)',
  };
  const arrow = (d: string, flip: boolean, rot: number, delay: number) => (
    <svg
      width="58"
      height="52"
      viewBox="0 0 64 56"
      className="shrink-0 overflow-visible"
      style={{ transform: `${flip ? 'scaleX(-1) ' : ''}rotate(${rot}deg)` }}
      aria-hidden
    >
      <path
        key={drawKey}
        d={d}
        fill="none"
        stroke="var(--ink)"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        style={{
          strokeDasharray: 1,
          strokeDashoffset: 1,
          animation: `${sc}-draw .7s ${delay}s cubic-bezier(.6,.1,.3,1) forwards`,
        }}
      />
      <path
        key={drawKey + 'h'}
        d="M0 0 l-7 -4 M0 0 l-3 -7"
        transform={tip(d)}
        fill="none"
        stroke="var(--ink)"
        strokeWidth="1.7"
        strokeLinecap="round"
        style={{ opacity: 0, animation: `${sc}-fade .2s ${delay + 0.62}s forwards` }}
      />
    </svg>
  );
  const label = (delay: number) => (
    <span
      key={drawKey + 't'}
      className="text-[20px] font-semibold leading-none sm:text-[23px]"
      style={{
        ...font,
        opacity: 0,
        animation: `${sc}-ink .55s ${delay}s cubic-bezier(.2,.8,.2,1) forwards`,
      }}
    >
      {text}
    </span>
  );
  if (place === 0)
    return (
      <div
        className={cn(common, 'left-1/2 top-full -translate-x-1/2 flex-col')}
        style={{ marginTop: 2 }}
        data-note
      >
        <div style={{ marginLeft: 46 }}>{arrow(ARROWS.up, false, 0, 0.05)}</div>
        <div className="-mt-1">{label(0.45)}</div>
      </div>
    );
  const left = place < 0;
  return (
    <div
      className={cn(common, 'bottom-full flex-col')}
      style={
        left
          ? { left: '-4%', marginBottom: 2, alignItems: 'flex-start' }
          : { right: '-4%', marginBottom: 2, alignItems: 'flex-end' }
      }
      data-note
    >
      <div style={left ? { marginLeft: -14 } : { marginRight: -14 }}>{label(0.1)}</div>
      <div style={left ? { marginLeft: 36 } : { marginRight: 36 }}>
        {arrow(ARROWS.side, !left, left ? 4 : -4, 0.35)}
      </div>
    </div>
  );
}

/** compute a transform that puts an arrowhead at the end of a cubic path, pointing along it */
function tip(d: string) {
  const n = d.match(/-?\d+(\.\d+)?/g)!.map(Number);
  const x = n[n.length - 2];
  const y = n[n.length - 1];
  const cx = n[n.length - 4];
  const cy = n[n.length - 3];
  const a = (Math.atan2(y - cy, x - cx) * 180) / Math.PI;
  return `translate(${x} ${y}) rotate(${a + 45})`;
}

export function CardFan({
  items,
  initialIndex = 0,
  autoplay = false,
  interval = 3200,
  showDots = true,
  reducedMotion = false,
  onChange,
  onCenterClick,
  className,
  style,
}: CardFanProps) {
  const sc = 'cf' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const n = items.length;
  const start = Math.min(Math.max(initialIndex, 0), Math.max(n - 1, 0));
  const stageRef = React.useRef<HTMLDivElement | null>(null);
  const cardRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const [active, setActive] = React.useState(start);
  const [W, setW] = React.useState(900);
  const [drawGen, setDrawGen] = React.useState(0);
  const sim = React.useRef({
    pos: start,
    vel: 0,
    target: start,
    dragging: false,
    lastX: 0,
    lastT: 0,
    dragV: 0,
    moved: 0,
    hover: false,
    settled: true,
    // Card pressed on pointerdown, for click-vs-drag resolution on
    // pointerup (see onUp: pointer capture retargets the click event
    // to the stage, so card onClick handlers never fire).
    downIndex: -1,
    suppressClickUntil: 0,
  });
  const activeRef = React.useRef(start);
  const reducedRef = React.useRef(reducedMotion);
  reducedRef.current = reducedMotion;

  const narrow = W < 560;
  const cardW = Math.round(
    narrow
      ? Math.max(150, Math.min(220, W * 0.52))
      : Math.max(190, Math.min(300, W * 0.27))
  );
  const cardH = Math.round(cardW * 1.08);
  const topPad = narrow ? 58 : 84;
  const stageH = topPad + cardH + 118;

  React.useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.getBoundingClientRect().width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const wrap = React.useCallback(
    (o: number) => {
      if (n <= 1) return 0;
      let x = ((o % n) + n) % n;
      if (x > n / 2) x -= n;
      return x;
    },
    [n]
  );
  const layout = React.useCallback(
    (o: number) => {
      const a = Math.abs(o);
      const s = Math.sign(o);
      // Slightly tighter than the source component so the outer cards
      // stay closer to the stage; combined with the fan root being
      // overflow-visible they bleed into the section background
      // instead of being cut off at the container edge.
      const k1 = cardW * (narrow ? 0.78 : 0.9);
      const k2 = cardW * (narrow ? 0.34 : 0.48);
      const x = s * (a <= 1 ? a * k1 : k1 + (a - 1) * k2);
      const y = Math.pow(a, 1.35) * cardW * 0.07;
      const rot = s * Math.min(a, 2.6) * 7.5;
      const scale = 1 - Math.min(a, 3) * 0.085;
      const blur = Math.max(0, a - 1.05) * 3.2;
      const gray = Math.max(0, Math.min(1, (a - 1.08) * 1.25));
      const op = a > 2.55 ? Math.max(0, 1 - (a - 2.55) * 1.5) : 1;
      return { x, y, rot, scale, blur, gray, op, z: 100 - Math.round(a * 10) };
    },
    [cardW, narrow]
  );

  /* render loop: write transforms directly */
  React.useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const step = (t: number) => {
      raf = requestAnimationFrame(step);
      const dt = Math.min(0.033, (t - last) / 1000);
      last = t;
      const s = sim.current;
      if (!s.dragging) {
        if (reducedRef.current) {
          s.pos = s.target;
          s.vel = 0;
        } else {
          let d = s.target - s.pos;
          const f = 190 * d - 24 * s.vel;
          s.vel += f * dt;
          s.pos += s.vel * dt;
          d = s.target - s.pos;
          if (Math.abs(d) < 0.0005 && Math.abs(s.vel) < 0.002) {
            s.pos = s.target;
            s.vel = 0;
          }
        }
      }
      for (let i = 0; i < n; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;
        const o = wrap(i - s.pos);
        const L = layout(o);
        el.style.transform = `translate(-50%,-50%) translate3d(${L.x.toFixed(2)}px,${L.y.toFixed(2)}px,0) rotate(${L.rot.toFixed(3)}deg) scale(${L.scale.toFixed(4)})`;
        el.style.zIndex = String(L.z);
        el.style.opacity = L.op.toFixed(3);
        const inner = el.firstElementChild as HTMLElement | null;
        if (inner)
          inner.style.filter =
            L.blur > 0.05 || L.gray > 0.02
              ? `blur(${L.blur.toFixed(2)}px) grayscale(${L.gray.toFixed(2)}) brightness(${(1 - L.gray * 0.08).toFixed(3)})`
              : 'none';
        const note = el.querySelector('[data-note]') as HTMLElement | null;
        if (note) {
          const slot = Math.round(wrap(i - s.target));
          note.style.opacity = Math.max(0, 1 - Math.abs(o - slot) * 3).toFixed(3);
          (note.style as CSSStyleDeclaration & { rotate: string }).rotate =
            `${(-L.rot * 0.55).toFixed(2)}deg`;
        }
        el.style.pointerEvents = L.op < 0.2 ? 'none' : 'auto';
      }
      const r = n === 0 ? 0 : ((Math.round(s.pos) % n) + n) % n;
      if (r !== activeRef.current && Math.abs(s.pos - Math.round(s.pos)) < 0.25) {
        activeRef.current = r;
        setActive(r);
      }
      const settled = Math.abs(s.pos - s.target) < 0.02 && !s.dragging;
      if (settled !== s.settled) {
        s.settled = settled;
        if (settled) setDrawGen((g) => g + 1);
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [n, layout, wrap]);

  React.useEffect(() => {
    if (items[active]) onChange?.(active, items[active]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  const go = React.useCallback(
    (delta: number) => {
      if (n <= 1) return;
      const s = sim.current;
      s.target = Math.round(s.target) + delta;
    },
    [n]
  );
  const goTo = React.useCallback(
    (i: number) => {
      const s = sim.current;
      const cur = ((Math.round(s.target) % n) + n) % n;
      s.target = Math.round(s.target) + wrap(i - cur);
    },
    [n, wrap]
  );

  /* autoplay (off by default in this portfolio) */
  React.useEffect(() => {
    if (!autoplay || reducedMotion) return;
    let vis = true;
    const io = new IntersectionObserver((es) => (vis = es[0].isIntersecting));
    if (stageRef.current) io.observe(stageRef.current);
    const t = setInterval(() => {
      const s = sim.current;
      if (vis && !s.hover && !s.dragging && !document.hidden) go(1);
    }, interval);
    return () => {
      clearInterval(t);
      io.disconnect();
    };
  }, [autoplay, interval, go, reducedMotion]);

  const activateCard = (i: number) => {
    if (i === activeRef.current) {
      if (items[i]?.clickable !== false) onCenterClick?.(i, items[i]);
    } else {
      goTo(i);
    }
  };

  /* drag — horizontal only; vertical touch scrolls the page (pan-y) */
  const onDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    const s = sim.current;
    s.dragging = true;
    s.lastX = e.clientX;
    s.lastT = performance.now();
    s.dragV = 0;
    s.moved = 0;
    const cardEl = (e.target as Element).closest?.('[data-fan-index]');
    s.downIndex = cardEl
      ? Number((cardEl as HTMLElement).dataset.fanIndex)
      : -1;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    const s = sim.current;
    if (!s.dragging) return;
    const now = performance.now();
    const dx = e.clientX - s.lastX;
    const k = 1 / (cardW * (narrow ? 0.78 : 0.9));
    s.pos -= dx * k;
    s.moved += Math.abs(dx);
    const v = (-dx * k) / Math.max(0.001, (now - s.lastT) / 1000);
    s.dragV = s.dragV * 0.7 + v * 0.3;
    s.lastX = e.clientX;
    s.lastT = now;
  };
  const onUp = (e?: React.PointerEvent) => {
    const s = sim.current;
    if (!s.dragging) return;
    s.dragging = false;
    const proj = s.pos + Math.max(-3, Math.min(3, s.dragV * 0.22));
    s.target = Math.round(proj);
    s.vel = s.dragV * 0.6;
    // Click resolution. setPointerCapture on the stage retargets the
    // subsequent click event to the stage, so the cards' onClick never
    // fires — a press-release with no meaningful drag is therefore
    // resolved here instead: side card centres, centre card activates.
    // A real drag (moved > 6px) never activates, and a pointercancel
    // (e.g. the browser taking over for vertical page scroll) calls
    // onCancel, not this, so scrolling never triggers a card either.
    if (e && s.moved <= 6 && s.downIndex >= 0) {
      const upEl = document
        .elementFromPoint(e.clientX, e.clientY)
        ?.closest?.('[data-fan-index]');
      const upIndex = upEl
        ? Number((upEl as HTMLElement).dataset.fanIndex)
        : s.downIndex;
      if (upIndex === s.downIndex) {
        s.suppressClickUntil = performance.now() + 400;
        activateCard(s.downIndex);
      }
    }
    s.downIndex = -1;
  };
  const onCancel = () => {
    const s = sim.current;
    s.downIndex = -1;
    onUp();
  };
  const onCardClick = (i: number) => {
    // Fallback only (e.g. assistive tech synthesising a click without
    // pointer events); pointer clicks are resolved in onUp above and
    // suppressed here so they cannot double-fire.
    if (sim.current.moved > 6) return;
    if (performance.now() < sim.current.suppressClickUntil) return;
    activateCard(i);
  };

  const css = `
@import url('https://fonts.googleapis.com/css2?family=Caveat:wght@500;600;700&display=swap');
.${sc}{--ink:var(--fan-ink);--tx:var(--fan-ink);--tx3:rgba(0,20,92,.45);--bezel:#00145C;--glass:rgba(0,20,92,.92);--glass-bd:#00145C;color:var(--tx)}
@keyframes ${sc}-draw{to{stroke-dashoffset:0}}
@keyframes ${sc}-fade{to{opacity:1}}
@keyframes ${sc}-ink{from{opacity:0;transform:translateY(4px) rotate(-2deg);filter:blur(3px)}to{opacity:1;transform:none;filter:none}}
.${sc} .cf-card{position:absolute;left:50%;top:50%;will-change:transform;touch-action:pan-y}
@media (prefers-reduced-motion: reduce){.${sc} *{animation-duration:1ms!important;animation-delay:0ms!important;transition-duration:1ms!important}}
`;

  return (
    <div
      className={cn(sc, 'relative w-full select-none overflow-visible', className)}
      style={style}
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured projects"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          go(1);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          go(-1);
        } else if (
          e.key === 'Enter' &&
          items[activeRef.current] &&
          items[activeRef.current].clickable !== false
        ) {
          onCenterClick?.(activeRef.current, items[activeRef.current]);
        }
      }}
    >
      <style>{css}</style>
      <div
        ref={stageRef}
        className="relative w-full cursor-grab active:cursor-grabbing"
        style={{ height: stageH, touchAction: 'pan-y' }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onCancel}
        onPointerEnter={() => (sim.current.hover = true)}
        onPointerLeave={() => {
          sim.current.hover = false;
          onUp();
        }}
      >
        <div className="absolute inset-x-0" style={{ top: topPad, height: cardH }}>
          {items.map((it, i) => {
            const slot = Math.round(wrap(i - active));
            const front = narrow ? slot === 0 : Math.abs(slot) <= 1;
            const isCentre = i === active;
            const isNonClickableCentre = isCentre && it.clickable === false;
            return (
              <div
                key={it.id}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                className="cf-card"
                data-fan-index={i}
                style={{
                  width: cardW,
                  height: cardH,
                  top: '50%',
                  cursor: isNonClickableCentre ? 'default' : undefined,
                }}
                onClick={() => onCardClick(i)}
                role={isNonClickableCentre ? 'img' : 'button'}
                aria-label={
                  isNonClickableCentre
                    ? `${it.label ?? it.note} — you are here`
                    : isCentre
                      ? `Open details for ${it.label ?? it.note}`
                      : `Bring ${it.label ?? it.note} to the centre`
                }
                aria-current={i === active ? 'true' : undefined}
              >
                <div
                  className="relative h-full w-full border-[3px] border-[#00145C] bg-[#00145C] p-[6px] shadow-[8px_8px_0_rgba(0,20,92,0.65)]"
                >
                  <div
                    className="relative h-full w-full overflow-hidden bg-[#00145C]"
                  >
                    {it.content ??
                      (it.image ? (
                        <img
                          src={it.image}
                          alt={it.label ?? it.note}
                          draggable={false}
                          className="absolute inset-0 h-full w-full object-cover object-top"
                        />
                      ) : null)}
                  </div>
                </div>
                {front && (
                  <Note
                    text={it.note}
                    place={slot}
                    drawKey={`${it.id}-${drawGen}-${slot}`}
                    sc={sc}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {showDots && n > 1 && (
        <div
          className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-none px-2.5 py-2 backdrop-blur-md"
          style={{ background: 'var(--glass)', boxShadow: '0 0 0 1px var(--glass-bd)' }}
        >
          {items.map((it, i) => (
            <button
              key={it.id}
              type="button"
              aria-label={`Show ${it.label ?? it.note}`}
              onClick={() => goTo(i)}
              className="h-2 rounded-full outline-none transition-all duration-300 focus-visible:ring-2 focus-visible:ring-white"
              style={{
                width: i === active ? 20 : 8,
                background: i === active ? '#CCFF00' : 'rgba(255,255,255,.55)',
                opacity: i === active ? 1 : 0.6,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default CardFan;
