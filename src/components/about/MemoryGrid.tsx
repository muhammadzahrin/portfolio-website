'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Memory, MemoryCategory } from '@/data/types';
import { FilterPills } from '@/components/ui/FilterPills';
import { BriefcaseIcon, GamepadIcon, GraduationCapIcon, SparklesIcon } from '@/components/ui/Icons';
import { DetailPanel } from './DetailPanel';

type Filter = 'all' | MemoryCategory;

const CATEGORY_LABELS: Record<MemoryCategory, string> = {
  education: 'Education',
  'hard-skill': 'Hard Skills',
  'soft-skill': 'Soft Skills',
  event: 'Events',
};

const TILES: Record<MemoryCategory, { color: string; Icon: typeof SparklesIcon }> = {
  education: { color: '#2f7fd6', Icon: GraduationCapIcon },
  'hard-skill': { color: '#1f9d8b', Icon: GamepadIcon },
  'soft-skill': { color: '#a0529e', Icon: SparklesIcon },
  event: { color: '#c8782a', Icon: BriefcaseIcon },
};

// Undated memories go last, whichever way the dates run
const byDate = (direction: 1 | -1) => (a: Memory, b: Memory) =>
  a.date && b.date ? direction * a.date.localeCompare(b.date) : Number(!a.date) - Number(!b.date);

// Type is the data's own order: education, skills, events
const SORTS: { id: string; label: string; compare?: (a: Memory, b: Memory) => number }[] = [
  { id: 'type', label: 'Type' },
  { id: 'name', label: 'Name', compare: (a, b) => a.title.localeCompare(b.title) },
  { id: 'newest', label: 'Newest', compare: byDate(-1) },
  { id: 'oldest', label: 'Oldest', compare: byDate(1) },
];

// How long the pressed memory shows before the detail panel starts fading in
const PRESS_MS = 180;

const SortIcon = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4" />
  </svg>
);

const FilterIcon = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 mx-1.5 shrink-0 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 5h18l-7 8v6l-4 2v-8z" />
  </svg>
);

/** Sort icon; its options drop down when a mouse hovers it, and pressing it opens or closes them. */
function SortMenu({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement | null>(null);
  const current = SORTS.find((s) => s.id === value);

  // Pressing anywhere else, or Escape, closes it
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const escape = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  return (
    <div
      ref={boxRef}
      className="relative shrink-0"
      // Only a mouse: a tap also fires these, and would open the menu just before the press toggles it shut
      onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setOpen(false)}
    >
      <button
        type="button"
        aria-label={`Sort by: ${current?.label}`}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`apple-press flex items-center justify-center w-10 h-10 rounded-full glass-surface border border-white/10 hover:text-white ${
          open ? 'text-white' : 'text-slate-300'
        }`}
      >
        <SortIcon />
      </button>
      {open && (
        // pt instead of a margin, so the pointer can cross the gap without the menu closing.
        // Phones: the filters wrap and push the button to the right edge, so the menu opens leftwards.
        <div className="absolute right-0 sm:right-auto sm:left-0 top-full z-20 pt-1.5">
          <div role="group" aria-label="Sort memories" className="flex flex-col gap-0.5 p-1.5 rounded-2xl glass-surface border border-white/10 min-w-32">
            <span className="px-3 pt-1 pb-0.5 text-[11px] text-slate-400">Sort by</span>
            {SORTS.map((s) => (
              <button
                key={s.id}
                type="button"
                aria-pressed={s.id === value}
                onClick={() => {
                  onChange(s.id);
                  setOpen(false);
                }}
                className={`apple-press px-3 py-1.5 rounded-full text-left text-xs font-semibold border ${
                  s.id === value ? 'bg-sky-500/20 text-sky-200 border-sky-400/30' : 'text-slate-300 border-transparent hover:text-white hover:bg-white/5'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// Space between the end of a scrolling name and its repeat, and how fast it moves
const MARQUEE_GAP = 24;
const MARQUEE_PX_PER_S = 30;

/**
 * A name on one line. One too long for it scrolls left in a loop: its repeat follows it in, so it
 * runs straight on to the start again, then pauses there before the next loop (.memory-marquee).
 */
function MarqueeName({ text, className }: { text: string; className: string }) {
  const boxRef = useRef<HTMLSpanElement | null>(null);
  const textRef = useRef<HTMLSpanElement | null>(null);
  // How far the text travels per loop; 0 when it fits
  const [shift, setShift] = useState(0);

  useEffect(() => {
    const box = boxRef.current;
    const name = textRef.current;
    if (!box || !name) return;
    const check = () => setShift(name.offsetWidth > box.clientWidth ? name.offsetWidth + MARQUEE_GAP : 0);
    check();
    // Re-check when the column resizes or the font loads
    const observer = new ResizeObserver(check);
    observer.observe(box);
    observer.observe(name);
    return () => observer.disconnect();
  }, [text]);

  const style = shift
    ? // The first quarter of each loop is the pause (see the keyframes), so moving takes the other three
      ({ '--shift': `-${shift}px`, '--loop': `${shift / MARQUEE_PX_PER_S / 0.75}s` } as React.CSSProperties)
    : undefined;

  return (
    <span ref={boxRef} className={`memory-marquee ${shift ? 'memory-marquee-on' : ''} ${className}`} style={style}>
      <span className="memory-marquee-track">
        <span ref={textRef}>{text}</span>
        {shift > 0 && (
          <span aria-hidden="true" style={{ paddingLeft: MARQUEE_GAP }}>
            {text}
          </span>
        )}
      </span>
    </span>
  );
}

/** The memory's 2D image, or a generated tile until there is one. */
function MemoryArt({ memory }: { memory: Memory }) {
  if (memory.image) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={memory.image} alt="" className="memory-art w-full h-full object-contain" />;
  }
  const { color, Icon } = TILES[memory.category];
  return (
    <span className="memory-art memory-tile" style={{ '--tile': color } as React.CSSProperties}>
      <Icon className="w-[42%] h-[42%] text-white drop-shadow" />
    </span>
  );
}

function MemoryDetail({ memory, onClose }: { memory: Memory; onClose: () => void }) {
  return (
    <DetailPanel
      art={<MemoryArt memory={memory} />}
      eyebrow={CATEGORY_LABELS[memory.category]}
      title={memory.title}
      subtitle={memory.subtitle}
      onClose={onClose}
    >
      {memory.facts && (
        <dl className="space-y-2 text-sm">
          {memory.facts.map((fact) => (
            <div key={fact.label}>
              <dt className="text-xs text-slate-400">{fact.label}</dt>
              <dd className="text-slate-100">{fact.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {memory.body.map((para) => (
        <p key={para} className="text-sm leading-relaxed text-slate-300">
          {para}
        </p>
      ))}

      {memory.photos && (
        <div className="memory-photos flex gap-2 overflow-x-auto snap-x">
          {memory.photos.map((photo, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={photo}
              src={photo}
              alt={`${memory.title}, photo ${i + 1}`}
              loading="lazy"
              className="h-36 w-auto rounded-lg snap-start"
            />
          ))}
        </div>
      )}
    </DetailPanel>
  );
}

interface MemoryGridProps {
  memories: Memory[];
}

/**
 * Grid of tilted memories on a glass panel, after the PS2 memory card screen.
 * Every name sits under its memory. Desktop: hovering lights a memory up. Phones: one tap opens it.
 */
export function MemoryGrid({ memories }: MemoryGridProps) {
  const [filter, setFilter] = useState<Filter>('all');
  const [sort, setSort] = useState('type');
  // The memory under the pointer (or keyboard focus); none lights up otherwise
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pressedId, setPressedId] = useState<string | null>(null);
  const [openMemory, setOpenMemory] = useState<Memory | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const openTimer = useRef<number>();

  useEffect(() => () => window.clearTimeout(openTimer.current), []);

  const filtered = filter === 'all' ? memories : memories.filter((m) => m.category === filter);
  const compare = SORTS.find((s) => s.id === sort)?.compare;
  const visible = compare ? [...filtered].sort(compare) : filtered;

  const handleOpen = (memory: Memory, trigger: HTMLButtonElement) => {
    if (pressedId) return;
    triggerRef.current = trigger;
    setPressedId(memory._id);
    const delay = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : PRESS_MS;
    openTimer.current = window.setTimeout(() => setOpenMemory(memory), delay);
  };

  const handleClose = useCallback(() => {
    setOpenMemory(null);
    setPressedId(null);
    // Return focus to the memory that was opened
    triggerRef.current?.focus();
  }, []);

  const filters: { id: Filter; label: string }[] = [
    { id: 'all', label: 'All' },
    ...(Object.keys(CATEGORY_LABELS) as MemoryCategory[]).map((id) => ({ id, label: CATEGORY_LABELS[id] })),
  ];

  return (
    <div>
      {/* Filters, a thin divider, then sort, all from the left */}
      <div className="flex items-center gap-2.5 mb-6">
        <FilterPills label="Filter memories" filters={filters} value={filter} onChange={setFilter} className="" icon={<FilterIcon />} />
        <span aria-hidden="true" className="self-stretch w-px my-1.5 bg-white/20 shrink-0" />
        <SortMenu value={sort} onChange={setSort} />
      </div>

      <div className="relative rounded-2xl glass-surface border border-sky-400/20 p-4 md:p-8 md:pt-6">
        {/* Desktop: five columns across the whole panel, each memory a fixed 100px in the middle of its
            column, sized so a 1280x590 laptop window shows five by four rows */}
        <ul className="grid grid-cols-4 gap-x-3.5 gap-y-4 md:grid-cols-5 md:gap-x-6 md:gap-y-3">
          {visible.map((memory) => (
            <li key={memory._id}>
              <button
                type="button"
                onClick={(e) => handleOpen(memory, e.currentTarget)}
                onPointerEnter={() => setSelectedId(memory._id)}
                onPointerLeave={() => setSelectedId(null)}
                onFocus={() => setSelectedId(memory._id)}
                onBlur={() => setSelectedId(null)}
                aria-label={`Open ${memory.title} (${memory.subtitle})`}
                className={`memory-item block w-full ${memory._id === selectedId ? 'memory-selected' : ''} ${
                  memory._id === pressedId ? 'memory-pressed' : ''
                }`}
              >
                <span className="memory-icon md:w-[100px] md:mx-auto">
                  <MemoryArt memory={memory} />
                </span>
                {/* Pulled up into the space the tilt leaves under the picture, so it reads as this row's
                    name. relative: drawn over the glow. */}
                <MarqueeName text={memory.title} className="relative -mt-1.5 text-[11px] md:text-xs leading-tight text-slate-200" />
              </button>
            </li>
          ))}
        </ul>
      </div>

      {openMemory && <MemoryDetail memory={openMemory} onClose={handleClose} />}
    </div>
  );
}
