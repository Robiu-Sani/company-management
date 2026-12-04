import type { Metadata } from 'next';
import { getPolicy, PolicyDocument } from '@/app/policies/policy-document';

export async function generateMetadata(): Promise<Metadata> {
  const policy = await getPolicy('privacy');
  return {
    title: policy.title,
    description: policy.description,
    keywords: policy.keywords
      .split(',')
      .map((value) => value.trim())
      .filter(Boolean),
    alternates: { canonical: '/privacy-policy' },
    openGraph: {
      title: policy.title,
      description: policy.description,
      url: '/privacy-policy',
      type: 'article',
    },
  };
}

export default function Page() {
  return <PolicyDocument policyKey="privacy" />;
}
