import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
} from 'node:crypto';
import { cacheLife, cacheTag, revalidateTag } from 'next/cache';
import connectDB from '@/app/lib/connectDB';
import SiteSettings from '@/app/models/SiteSettings';
import type {
  FooterContent,
  IntegrationContent,
  PolicyContent,
  PolicySet,
} from '@/app/models/SiteSettings';

export const defaultFooter: FooterContent = {
  ctaEyebrow: 'Let’s build something great',
  ctaTitle: 'Ready to bring your vision to the web?',
  ctaDescription:
    'Find the perfect website template or let our team build a custom website tailored to your ideas.',
  ctaLabel: 'Start Your Project',
  ctaHref: '/request',
  brandDescription:
    'Your Vision. Our Web. Discover professionally crafted website templates and digital experiences from WEBCRAFTR.',
  exploreTitle: 'Explore',
  exploreLinks: [
    { label: 'Home', href: '/' },
    { label: 'Browse Templates', href: '/templates' },
    { label: 'Technologies', href: '/technologies' },
    { label: 'Request a Website', href: '/request' },
  ],
  servicesTitle: 'Our Services',
  serviceLinks: [
    { label: 'Custom Website', href: '/request' },
    { label: 'Business Website', href: '/request' },
    { label: 'E-commerce Website', href: '/request' },
    { label: 'Portfolio Website', href: '/request' },
  ],
  accountTitle: 'Your Account',
  accountLinks: [
    { label: 'Sign In', href: '/login' },
    { label: 'Create Account', href: '/signup' },
    { label: 'My Profile', href: '/profile' },
    { label: 'Dashboard', href: '/dashboard' },
  ],
  contactTitle: 'Get in Touch',
  contactEmailLabel: 'Email us',
  contactEmail: 'contact@codebiruni.com',
  websiteLabel: 'Website',
  websiteUrl: 'https://www.codebiruni.com',
  socials: [
    { label: 'Facebook', href: 'https://facebook.com/', network: 'facebook' },
    {
      label: 'Instagram',
      href: 'https://instagram.com/',
      network: 'instagram',
    },
    { label: 'LinkedIn', href: 'https://linkedin.com/', network: 'linkedin' },
    { label: 'GitHub', href: 'https://github.com/', network: 'github' },
  ],
  statusText: 'Building digital experiences',
  featureOneTitle: 'Ready-made Templates',
  featureOneDescription: 'Explore website designs',
  featureTwoTitle: 'Custom Development',
  featureTwoDescription: 'Websites made for your needs',
  featureThreeTitle: 'Global Vision',
  featureThreeDescription: 'Digital solutions without borders',
  copyrightBrand: 'WEBCRAFTR',
  copyrightNotice: 'All rights reserved.',
  poweredBy: 'Powered by CODE BIRUNI',
  poweredByUrl: 'https://www.codebiruni.com',
  closingLine: 'Crafted with care for the digital world',
};

export const defaultPolicies = {
  privacy: {
    title: 'Privacy Policy',
    description:
      'Learn how WEBCRAFTR handles information shared through this website.',
    keywords: 'privacy, data, WEBCRAFTR',
    markdown:
      '# Privacy Policy\n\n_Last updated: [Add date]_\n\n> This editable starting draft needs to be reviewed and tailored to your actual services, data practices, and locations before publication.\n\n## Information you provide\n\nDescribe the information people may submit through account forms, project requests, or messages. Explain which fields are optional.\n\n## How information is used\n\nDescribe how you use submitted information to provide requested services, respond to questions, and maintain accounts.\n\n## Sharing and service providers\n\nList the service providers that process information for hosting, authentication, analytics, or communications, and describe why they receive it.\n\n## Retention and security\n\nExplain how long records are kept and the safeguards used to protect them.\n\n## Your choices and contact\n\nAdd the choices available to visitors and a contact method for privacy questions.\n\n## Updates\n\nDescribe how updates to this policy will be posted.',
  },
  terms: {
    title: 'Terms of Service',
    description: 'Read the terms for using WEBCRAFTR websites and services.',
    keywords: 'terms, service, WEBCRAFTR',
    markdown:
      '# Terms of Service\n\n_Last updated: [Add date]_\n\n> This editable starting draft needs review against your services and applicable requirements before publication.\n\n## Using this website\n\nDescribe who may use the website and the basic rules for acceptable use.\n\n## Accounts and submitted content\n\nExplain account responsibilities and how submitted requests or content may be handled.\n\n## Services, pricing, and changes\n\nDescribe the scope of services, how pricing is confirmed, and how changes are communicated.\n\n## Intellectual property\n\nExplain ownership and permitted use of website materials and customer deliverables.\n\n## Availability and liability\n\nDescribe service availability and the limits that apply to your services.\n\n## Contact and updates\n\nAdd a contact method and explain how you will post revisions.',
  },
  cookies: {
    title: 'Cookie Policy',
    description:
      'Find out how cookies and similar technologies are used on WEBCRAFTR.',
    keywords: 'cookies, browser storage, WEBCRAFTR',
    markdown:
      '# Cookie Policy\n\n_Last updated: [Add date]_\n\n> This editable starting draft needs to match the cookies and browser storage actually used by your site before publication.\n\n## What cookies are used\n\nList essential, preference, analytics, and advertising cookies only if the site actually uses them. Include their purpose and duration.\n\n## Browser storage\n\nExplain any local browser storage used for features such as notes and calendar entries, and how a visitor can clear it.\n\n## Managing preferences\n\nExplain how visitors can manage cookies through the site or browser settings.\n\n## Contact and updates\n\nAdd a contact method and explain how policy updates will be posted.',
  },
};

export const defaultIntegrations: IntegrationContent = {
  whatsapp: { businessName: '', phoneNumberId: '', accessToken: '' },
  smtp: {
    host: '',
    port: 465,
    secure: true,
    user: '',
    password: '',
    fromName: 'WEBCRAFTR',
    fromEmail: '',
  },
};

export function encryptSecret(value: string) {
  if (!value) return '';
  const key = createHash('sha256')
    .update(process.env.JWT_SECRET || '')
    .digest();
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const ciphertext = Buffer.concat([
    cipher.update(value, 'utf8'),
    cipher.final(),
  ]);
  return `v1:${iv.toString('base64url')}:${cipher.getAuthTag().toString('base64url')}:${ciphertext.toString('base64url')}`;
}

export function decryptSecret(value: string) {
  if (!value) return '';
  try {
    const [version, ivText, tagText, cipherText] = value.split(':');
    if (version !== 'v1' || !ivText || !tagText || !cipherText) return '';
    const key = createHash('sha256')
      .update(process.env.JWT_SECRET || '')
      .digest();
    const decipher = createDecipheriv(
      'aes-256-gcm',
      key,
      Buffer.from(ivText, 'base64url'),
    );
    decipher.setAuthTag(Buffer.from(tagText, 'base64url'));
    return Buffer.concat([
      decipher.update(Buffer.from(cipherText, 'base64url')),
      decipher.final(),
    ]).toString('utf8');
  } catch {
    return '';
  }
}

export async function getSiteSettings(): Promise<{
  footer: FooterContent;
  policies: PolicySet;
  integrations: IntegrationContent;
}> {
  'use cache';
  cacheLife('hours');
  cacheTag('site-settings');
  await connectDB();
  const record = await SiteSettings.findOne({ key: 'main' }).lean();
  if (!record)
    return {
      footer: defaultFooter,
      policies: defaultPolicies,
      integrations: defaultIntegrations,
    };
  const savedPolicies = record.policies as
    | Partial<Record<'privacy' | 'terms' | 'cookies', Partial<PolicyContent>>>
    | undefined;
  const savedIntegrations = record.integrations as
    Partial<IntegrationContent> | undefined;
  return {
    footer: { ...defaultFooter, ...(record.footer as Partial<FooterContent>) },
    policies: {
      privacy: { ...defaultPolicies.privacy, ...savedPolicies?.privacy },
      terms: { ...defaultPolicies.terms, ...savedPolicies?.terms },
      cookies: { ...defaultPolicies.cookies, ...savedPolicies?.cookies },
    },
    integrations: {
      whatsapp: {
        ...defaultIntegrations.whatsapp,
        ...savedIntegrations?.whatsapp,
      },
      smtp: { ...defaultIntegrations.smtp, ...savedIntegrations?.smtp },
    },
  };
}

export async function saveSiteSettings(update: {
  footer?: FooterContent;
  policies?: PolicySet;
  integrations?: IntegrationContent;
}) {
  const current = await getSiteSettings();
  const next = {
    footer: update.footer || current.footer,
    policies: update.policies || current.policies,
    integrations: update.integrations || current.integrations,
  };
  await SiteSettings.findOneAndUpdate(
    { key: 'main' },
    { $set: next },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true },
  );
  revalidateTag('site-settings', { expire: 0 });
  return next;
}
