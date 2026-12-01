import React from 'react';
import type { Metadata } from 'next';
import { memoriesData } from '@/data/memories';
import { Section } from '@/components/ui/Section';
import { AboutIntro } from '@/components/about/AboutIntro';
import { MemoryGrid } from '@/components/about/MemoryGrid';

export const metadata: Metadata = {
  title: 'About | Zahrin',
  description:
    'About Zahrin - Diploma in IT at UniKL MIIT, intern at SD Guthrie Berhad, club founder, and indie game developer.',
};

export default function AboutPage() {
  return (
    <div className="pb-10">
      {/* No visible title: the page opens on the bio. The heading stays for screen readers. */}
      <h1 className="sr-only">About Me</h1>

      {/* Same top gap the page title used to leave under the nav */}
      <Section id="about-bio" className="pt-3 sm:pt-5 md:pt-5">
        <AboutIntro />
      </Section>

      <Section id="about-memories" className="pt-0 sm:pt-0 md:pt-0">
        <MemoryGrid memories={memoriesData} />
      </Section>
    </div>
  );
}
