import React from 'react';
import Link from 'next/link';
import { siteConfig } from '@/data/siteConfig';
import { GithubIcon, LinkedinIcon, YoutubeIcon, MailIcon, GamepadIcon } from '@/components/ui/Icons';

const SOCIALS = [
  { label: 'Email', href: siteConfig.socials.email, Icon: MailIcon },
  { label: 'LinkedIn', href: siteConfig.socials.linkedin, Icon: LinkedinIcon },
  { label: 'GitHub', href: siteConfig.socials.github, Icon: GithubIcon },
  { label: 'YouTube', href: siteConfig.socials.youtube, Icon: YoutubeIcon },
  { label: 'itch.io', href: siteConfig.socials.itch, Icon: GamepadIcon },
];

/**
 * The header's glossy black bar again, along the bottom of the page and flush with the screen's edge:
 * the pages, every way to reach me, then the copyright and version.
 */
export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="media-bar media-bar-bottom w-full mt-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-center md:text-left">
            <p className="font-bold text-white tracking-tight [text-shadow:0_1px_1px_rgba(0,0,0,0.8)]">{siteConfig.name}</p>
            <p className="text-xs text-slate-400 mt-0.5">{siteConfig.tagline}</p>
          </div>

          <nav aria-label="Footer" className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs font-medium text-slate-300">
            {siteConfig.navItems.map((item) => (
              <Link key={item.href} href={item.href} className="hover:text-sky-300 transition-colors">
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex flex-col items-center md:items-end gap-1.5">
            <div className="flex items-center gap-2">
              {SOCIALS.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="apple-press w-8 h-8 rounded-full border border-white/15 bg-white/5 flex items-center justify-center text-slate-200 hover:text-sky-300 hover:border-sky-300/40 transition-colors"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
            <a href={siteConfig.socials.email} className="text-[11px] text-slate-400 hover:text-sky-300 transition-colors">
              {siteConfig.contactEmail}
            </a>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <p className="text-[11px] text-slate-500">
            © {currentYear} {siteConfig.name}. All project names and descriptions are template placeholders.
          </p>
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-wider px-2.5 py-0.5 rounded-full bg-sky-950/30 border border-sky-400/20 text-sky-400/90 select-none">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            v0.1.67
          </span>
        </div>
      </div>
    </footer>
  );
}
