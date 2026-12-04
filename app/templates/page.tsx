import type { Metadata } from 'next';
import { TemplateCatalog } from './template-catalog';

export const metadata: Metadata = {
  title: 'Website Templates',
  description:
    'Browse responsive website templates for businesses, creators, and growing teams. Search the collection and filter by category.',
  alternates: { canonical: '/templates' },
  openGraph: {
    title: 'Website Templates',
    description: 'Explore the latest website templates in our collection.',
    url: '/templates',
    type: 'website',
  },
};

export default function Page() {
  return <TemplateCatalog />;
}
