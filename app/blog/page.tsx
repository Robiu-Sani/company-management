import type { Metadata } from 'next';
import BlogCatalog from './blog-catalog';

export const metadata: Metadata = {
  title: 'Journal | Ideas, Guides & Updates',
  description: 'Read practical guides, ideas, and updates from our team. Find articles by topic and explore the latest posts.',
  alternates: { canonical: '/blog' },
  openGraph: { title: 'Journal | Ideas, Guides & Updates', description: 'Practical ideas, guides, and updates from our team.', url: '/blog', type: 'website' },
};

export default function BlogPage() {
  return <BlogCatalog />;
}
