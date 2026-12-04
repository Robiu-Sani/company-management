import type { Metadata } from 'next';
import { PricingCatalog } from './pricing-catalog';

export const metadata: Metadata = {
  title: 'Website Pricing & Plans',
  description:
    'Compare published website, application, and development plans. Explore included features and request a custom quote.',
  alternates: { canonical: '/priceing' },
  openGraph: {
    title: 'Website Pricing & Plans',
    description:
      'Compare current plans and find the right fit for your next project.',
    url: '/priceing',
    type: 'website',
  },
};

export default function Page() {
  return <PricingCatalog />;
}
