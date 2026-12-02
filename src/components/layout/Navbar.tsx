'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { siteConfig } from '@/data/siteConfig';
import { SparklesIcon } from '@/components/ui/Icons';

/**
 * Glossy black tab bar pinned to the top, in the style of a 2000s media player. The round icon
 * (laptops) and name together are the Home button; the other pages are tabs, the current one a lit blue pill with a small arrow.
 */
export function Navbar() {
  const pathname = usePathname();
  const onHome = pathname === '/';

  return (
    <header className="media-bar sticky top-0 z-50 w-full">
      <nav className="max-w-5xl mx-auto h-11 px-2 sm:px-6 lg:px-8" aria-label="Main Navigation">
        {/* Home and the tabs share one row with equal gaps between them, edge to edge */}
        <ul className="h-full flex items-center justify-between">
          <li>
            <Link
              href="/"
              aria-label={`${siteConfig.name}, Home`}
              aria-current={onHome ? 'page' : undefined}
              className="flex items-center gap-2 px-1.5 sm:pl-1 sm:pr-2 py-1.5 sm:py-1 rounded-full apple-press hover:bg-white/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              {/* Laptops only, to leave phones room for the tabs. Lit with a blue ring on Home, like the current tab. */}
              <span
                className={`hidden sm:flex w-7 h-7 rounded-full bg-gradient-to-tr from-sky-400 to-emerald-400 items-center justify-center text-white shadow-sm shadow-sky-500/40 ${
                  onHome ? 'ring-2 ring-sky-300 ring-offset-2 ring-offset-[#232934]' : ''
                }`}
              >
                <SparklesIcon className="w-4 h-4 text-white" />
              </span>
              {/* Same Emotion Engine font as my name on Home */}
              <span className="[font-family:var(--font-emotion-engine)] font-bold text-sm text-white">{siteConfig.name}</span>
            </Link>
          </li>
          {siteConfig.navItems
            .filter((item) => item.href !== '/')
            .map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={pathname === item.href ? 'page' : undefined}
                  className="media-tab block px-1.5 sm:px-5 pt-1 pb-1.5 text-[13px] sm:text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400"
                >
                  {item.label}
                </Link>
              </li>
            ))}
        </ul>
      </nav>
    </header>
  );
}
