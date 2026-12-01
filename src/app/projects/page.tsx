import React from 'react';
import type { Metadata } from 'next';
import { projectsData } from '@/data/projects';
import { Section } from '@/components/ui/Section';
import { ProjectShelf } from '@/components/projects/ProjectShelf';

export const metadata: Metadata = {
  title: 'Projects | Zahrin',
  description:
    'Projects portfolio of Zahrin - Shuttle Tracker, MillGPT, Workload Tracker, Expired (Pygame), and JavaScript Canvas Game.',
};

export default function ProjectsPage() {
  return (
    <div className="pb-10">
      {/* No visible title, so the cases show straight away. The heading stays for screen readers. */}
      <h1 className="sr-only">Projects</h1>

      {/* Same top gap the page title used to leave under the nav */}
      <Section id="projects-list" className="pt-3 sm:pt-5 md:pt-5">
        <ProjectShelf projects={projectsData} />
      </Section>
    </div>
  );
}
