'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { siteConfig } from '@/data/siteConfig';
import { SparklesIcon } from '@/components/ui/Icons';

/**
 * Glossy black tab bar pinned to the top, in the style of a 2000s media player. The round icon
 * is the Home button; the other pages are tabs, the current one a lit blue pill with a small arrow.
 */
export function Navbar() {
  const pathname = usePathname();
  const onHome = pathname === '/';

  return (
    <header className="media-bar sticky top-0 z-50 w-full">
      <nav className="max-w-5xl mx-auto h-11 px-2 sm:px-6 lg:px-8 flex items-center gap-1 sm:gap-3" aria-label="Main Navigation">
        <Link
          href="/"
          aria-label="Home"
          aria-current={onHome ? 'page' : undefined}
          className="shrink-0 rounded-full apple-press focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400"
        >
          {/* Lit with a blue ring on Home, like the current tab */}
          <span
            className={`w-7 h-7 rounded-full bg-gradient-to-tr from-sky-400 to-emerald-400 flex items-center justify-center text-white shadow-sm shadow-sky-500/40 ${
              onHome ? 'ring-2 ring-sky-300 ring-offset-2 ring-offset-[#232934]' : ''
            }`}
          >
            <SparklesIcon className="w-4 h-4 text-white" />
          </span>
        </Link>

        {/* Phones: spread evenly across the bar. Wider screens: together on the right. */}
        <ul className="flex flex-1 items-center justify-around sm:justify-end sm:gap-1">
          {siteConfig.navItems
            .filter((item) => item.href !== '/')
            .map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={pathname === item.href ? 'page' : undefined}
                  className="media-tab block px-2.5 sm:px-5 pt-1 pb-1.5 text-[13px] sm:text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400"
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
