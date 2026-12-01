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

/** Sort icon; its options drop down on hover, or on tap/keyboard focus. */
function SortMenu({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const current = SORTS.find((s) => s.id === value);
  return (
    <div className="group relative shrink-0">
      <button
        type="button"
        aria-label={`Sort by: ${current?.label}`}
        aria-haspopup="true"
        className="apple-press flex items-center justify-center w-10 h-10 rounded-full glass-surface border border-white/10 text-slate-300 hover:text-white group-hover:text-white group-focus-within:text-white"
      >
        <SortIcon />
      </button>
      {/* pt instead of a margin, so the pointer can cross the gap without the menu closing */}
      <div className="absolute right-0 top-full z-20 pt-1.5 hidden group-hover:block group-focus-within:block">
        <div role="group" aria-label="Sort memories" className="flex flex-col gap-0.5 p-1.5 rounded-2xl glass-surface border border-white/10 min-w-32">
          <span className="px-3 pt-1 pb-0.5 text-[11px] text-slate-400">Sort by</span>
          {SORTS.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={s.id === value}
              onClick={(e) => {
                onChange(s.id);
                // Close it on phones, where it stays open while focused
                e.currentTarget.blur();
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
    </div>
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
 * Desktop: hovering selects, and the selected name shows top right.
 * Phones have no hover, so every name sits under its memory and one tap opens it.
 */
export function MemoryGrid({ memories }: MemoryGridProps) {
  const [filter, setFilter] = useState<Filter>('all');
  const [sort, setSort] = useState('type');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pressedId, setPressedId] = useState<string | null>(null);
  const [openMemory, setOpenMemory] = useState<Memory | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const openTimer = useRef<number>();

  useEffect(() => () => window.clearTimeout(openTimer.current), []);

  const filtered = filter === 'all' ? memories : memories.filter((m) => m.category === filter);
  const compare = SORTS.find((s) => s.id === sort)?.compare;
  const visible = compare ? [...filtered].sort(compare) : filtered;
  const selected = visible.find((m) => m._id === selectedId) ?? visible[0];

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

  // Where the hovered (or keyboard-focused) memory's name shows; null hides it
  const [tip, setTip] = useState<{ x: number; y: number } | null>(null);
  const followPointer = (e: React.PointerEvent) => {
    // Phones show every name under its memory, so only a mouse or pen gets the tip
    if (e.pointerType !== 'touch') setTip({ x: e.clientX, y: e.clientY });
  };
  const hovered = visible.find((m) => m._id === selectedId);

  return (
    <div>
      <div className="flex items-start justify-between gap-2 mb-6">
        <FilterPills label="Filter memories" filters={filters} value={filter} onChange={setFilter} className="" />
        <SortMenu value={sort} onChange={setSort} />
      </div>

      <div className="relative rounded-2xl glass-surface border border-sky-400/20 p-4 md:p-8">
        <ul className="grid grid-cols-4 md:grid-cols-5 gap-x-3.5 gap-y-5 md:gap-x-14 md:gap-y-10">
          {visible.map((memory) => (
            <li key={memory._id}>
              <button
                type="button"
                onClick={(e) => handleOpen(memory, e.currentTarget)}
                onPointerEnter={() => setSelectedId(memory._id)}
                onPointerMove={followPointer}
                onPointerLeave={() => setTip(null)}
                onFocus={(e) => {
                  setSelectedId(memory._id);
                  // Keyboard: the name shows under the memory instead of at the pointer
                  if (e.currentTarget.matches(':focus-visible')) {
                    const r = e.currentTarget.getBoundingClientRect();
                    setTip({ x: r.left + r.width / 2, y: r.bottom });
                  }
                }}
                onBlur={() => setTip(null)}
                aria-label={`Open ${memory.title} (${memory.subtitle})`}
                className={`memory-item block w-full ${memory._id === selected?._id ? 'memory-selected' : ''} ${
                  memory._id === pressedId ? 'memory-pressed' : ''
                }`}
              >
                <span className="memory-icon">
                  <MemoryArt memory={memory} />
                </span>
                <span className="md:hidden mt-1.5 block text-center text-[11px] leading-tight text-slate-200">{memory.title}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Outside the glass: a blur on a parent would pin this fixed tip to that parent */}
      {tip && hovered && !openMemory && (
        <div
          aria-hidden="true"
          className="memory-tip"
          style={{
            left: tip.x,
            top: tip.y,
            // Near the right or bottom edge it flips to the other side of the pointer, so it stays on screen
            transform: `translate(${tip.x > window.innerWidth - 280 ? 'calc(-100% - 16px)' : '16px'}, ${
              tip.y > window.innerHeight - 100 ? 'calc(-100% - 12px)' : '20px'
            })`,
          }}
        >
          <p className="memory-name text-lg text-amber-200">{hovered.title}</p>
          <p className="text-xs text-slate-300">{hovered.subtitle}</p>
        </div>
      )}

      {openMemory && <MemoryDetail memory={openMemory} onClose={handleClose} />}
    </div>
  );
}
