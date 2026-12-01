'use client';

import React, { useState } from 'react';
import { siteConfig } from '@/data/siteConfig';
import { Bubble } from '@/components/home/Bubble';
import { MailIcon, LinkedinIcon, GithubIcon, YoutubeIcon, GamepadIcon } from '@/components/ui/Icons';

// Same size as the hand in the Home bubble
const ICON = 'w-8 h-8';

const CopyIcon = () => (
  <svg viewBox="0 0 24 24" className={ICON} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="9" y="9" width="12" height="12" rx="2" />
    <path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" />
  </svg>
);

const DownloadIcon = () => (
  <svg viewBox="0 0 24 24" className={ICON} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 3v12M7 10l5 5 5-5M4 20h16" />
  </svg>
);

/**
 * The Home page's soap bubbles, in staggered rows. Positions are grid columns (each bubble spans
 * two): 8 columns on wider screens, 6 on phones, so the rows interlock either way.
 */
export function ContactBubbles() {
  const [copied, setCopied] = useState<'yes' | 'failed' | null>(null);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(siteConfig.contactEmail);
      setCopied('yes');
    } catch {
      setCopied('failed');
    }
    setTimeout(() => setCopied(null), 2000);
  };

  const items = [
    { id: 'email', label: 'Email me', at: [1, 2], phoneAt: [1, 2], icon: <MailIcon className={ICON} />, href: siteConfig.socials.email },
    {
      id: 'copy',
      label: copied === 'yes' ? 'Copied!' : copied === 'failed' ? "Couldn't copy" : 'Copy email',
      sub: siteConfig.contactEmail,
      at: [1, 4],
      phoneAt: [1, 4],
      icon: <CopyIcon />,
      onClick: copyEmail,
    },
    // Placeholder until the public CV is ready
    { id: 'cv', label: 'Download CV', sub: 'Coming soon', at: [1, 6], phoneAt: [3, 4], icon: <DownloadIcon />, onClick: () => {} },
    { id: 'linkedin', label: 'LinkedIn', at: [2, 1], phoneAt: [2, 1], icon: <LinkedinIcon className={ICON} />, href: siteConfig.socials.linkedin },
    { id: 'github', label: 'GitHub', at: [2, 3], phoneAt: [2, 3], icon: <GithubIcon className={ICON} />, href: siteConfig.socials.github },
    { id: 'youtube', label: 'YouTube', at: [2, 5], phoneAt: [2, 5], icon: <YoutubeIcon className={ICON} />, href: siteConfig.socials.youtube },
    { id: 'itch', label: 'itch.io', sub: 'My games', at: [2, 7], phoneAt: [3, 2], icon: <GamepadIcon className={ICON} />, href: siteConfig.socials.itch },
  ];

  return (
    <>
      <div className="orb-grid max-w-3xl mx-auto px-4 sm:px-6">
        {items.map((item) => (
          <Bubble
            key={item.id}
            id={`ring-${item.id}`}
            href={item.href}
            onClick={item.onClick}
            label={item.sub ? `${item.label}, ${item.sub}` : item.label}
            ringText={item.label}
            ringBottom={item.sub}
            iconClassName="bubble-spin text-white"
            style={{ '--row': item.at[0], '--col': item.at[1], '--phone-row': item.phoneAt[0], '--phone-col': item.phoneAt[1] } as React.CSSProperties}
          >
            {item.icon}
          </Bubble>
        ))}
      </div>
      {/* The ring text is hidden from screen readers, so they hear the copy result here */}
      <span className="sr-only" aria-live="polite">
        {copied === 'yes' ? 'Email copied' : copied === 'failed' ? "Couldn't copy the email" : ''}
      </span>
    </>
  );
}
