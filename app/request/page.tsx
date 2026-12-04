import type { Metadata } from 'next';
import RequestWorkspace from './request-workspace';

export const metadata: Metadata = {
  title: 'Request a Website',
  description:
    'Tell us what you want to build. Share your website goals, preferred contact method, and budget to start a custom project conversation.',
  alternates: { canonical: '/request' },
  openGraph: {
    title: 'Request a Website',
    description:
      'Share your idea and start a conversation about your next website project.',
    url: '/request',
    type: 'website',
  },
};

export default function Page() {
  return <RequestWorkspace />;
}
