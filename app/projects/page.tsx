import type { Metadata } from 'next';
import ProjectCatalog from './project-catalog';

export const metadata: Metadata = {
  title: 'Projects | Our Work',
  description:
    'Explore our published web, mobile, and digital projects. Search by technology or category and open each project for the full story.',
  alternates: { canonical: '/projects' },
  openGraph: {
    title: 'Projects | Our Work',
    description:
      'Explore selected digital projects and the technologies behind them.',
    type: 'website',
  },
};

export default function ProjectsPage() {
  return <ProjectCatalog />;
}
