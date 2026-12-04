import type { Metadata } from 'next';
import TechnologyDirectory from './technology-directory';

export const metadata: Metadata = {
  title: 'Web Development Technologies',
  description:
    'Explore the frontend, backend, mobile, database, programming, and cloud technologies used to build modern digital products.',
  alternates: { canonical: '/technologies' },
  openGraph: {
    title: 'Technologies we work with',
    description:
      'Explore the tools and technologies behind modern digital products.',
    url: '/technologies',
    type: 'website',
  },
};

export default function Page() {
  return <TechnologyDirectory />;
}
