'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowUpRight,
  Code2,
  Globe2,
  Heart,
  Layers3,
  Mail,
  Sparkles,
} from 'lucide-react';
import ThemeToggle from '@/app/components/theme-toggle';
import {
  FaFacebook,
  FaGithub,
  FaInstagram,
  FaYoutube,
  FaXTwitter,
  FaLinkedin,
  FaGooglePlay,
  FaApple,
  FaWindows,
} from 'react-icons/fa6';

type LinkItem = { label: string; href: string };
type Social = LinkItem & { network: string };
type FooterData = {
  ctaEyebrow: string;
  ctaTitle: string;
  ctaDescription: string;
  ctaLabel: string;
  ctaHref: string;
  brandDescription: string;
  exploreTitle: string;
  exploreLinks: LinkItem[];
  servicesTitle: string;
  serviceLinks: LinkItem[];
  accountTitle: string;
  accountLinks: LinkItem[];
  contactTitle: string;
  contactEmailLabel: string;
  contactEmail: string;
  websiteLabel: string;
  websiteUrl: string;
  socials: Social[];
  statusText: string;
  featureOneTitle: string;
  featureOneDescription: string;
  featureTwoTitle: string;
  featureTwoDescription: string;
  featureThreeTitle: string;
  featureThreeDescription: string;
  copyrightBrand: string;
  copyrightNotice: string;
  poweredBy: string;
  poweredByUrl: string;
  closingLine: string;
};
const fallback: FooterData = {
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
const icons: Record<string, typeof FaFacebook> = {
  facebook: FaFacebook,
  instagram: FaInstagram,
  linkedin: FaLinkedin,
  github: FaGithub,
  youtube: FaYoutube,
  x: FaXTwitter,
};

export default function Footer() {
  const [content, setContent] = useState(fallback);
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/site-settings', {
      cache: 'no-store',
      signal: controller.signal,
    })
      .then((response) => response.json())
      .then((result) => {
        if (result.success && result.data?.footer)
          setContent((current) => ({ ...current, ...result.data.footer }));
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);
  const currentYear = new Date().getFullYear();
  const requestInstall = () => {
    window.dispatchEvent(new Event('webcraftr:pwa-install'));
  };
  const linkColumn = (title: string, items: LinkItem[]) => (
    <div>
      <h3 className="text-sm font-bold text-slate-900">{title}</h3>
      <ul className="mt-6 space-y-4">
        {items.map((link, index) => (
          <li key={`${link.label}-${index}`}>
            <Link
              href={link.href || '/'}
              className="group inline-flex items-center gap-2 text-sm text-slate-500 transition-colors hover:text-blue-600"
            >
              <span>{link.label}</span>
              <ArrowUpRight
                size={13}
                className="opacity-0 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
              />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <footer className="relative overflow-hidden border-t border-slate-200 bg-white pt-5">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-20 -left-40 size-80 rounded-full bg-blue-100/40 blur-[100px]" />
        <div className="absolute -right-40 bottom-0 size-96 rounded-full bg-indigo-100/50 blur-[120px]" />
      </div>
      <div className="relative mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-10">
        <div className="relative -mt-1 overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-700 px-6 py-10 shadow-[0_20px_60px_rgba(37,99,235,0.18)] sm:px-10 sm:py-12 lg:px-14">
          <div className="pointer-events-none absolute -top-32 -right-20 size-80 rounded-full border-[45px] border-white/5" />
          <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-blue-50 backdrop-blur-sm">
                <Sparkles size={14} />
                {content.ctaEyebrow}
              </div>
              <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[42px]">
                {content.ctaTitle}
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-7 text-blue-100 sm:text-base">
                {content.ctaDescription}
              </p>
            </div>
            <Link
              href={content.ctaHref || '/request'}
              className="group inline-flex shrink-0 items-center gap-3 rounded-xl bg-white px-6 py-4 text-sm font-bold text-blue-700 shadow-lg transition-all hover:-translate-y-1 hover:bg-blue-50"
            >
              {content.ctaLabel}
              <ArrowUpRight
                size={18}
                className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
              />
            </Link>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-12 py-16 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8 lg:py-20">
          <div className="lg:col-span-4">
            <Link
              href="/"
              aria-label="WEBCRAFTR Home"
              className="inline-flex items-center"
            >
              <Image
                src="/logo.png"
                alt="WEBCRAFTR"
                width={190}
                height={55}
                className="h-11 w-auto object-contain"
              />
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-7 text-slate-500">
              {content.brandDescription}
            </p>
            <div className="mt-7 flex items-center gap-3">
              {content.socials.map((social, index) => {
                const Icon = icons[social.network] || Globe2;
                return (
                  <a
                    key={`${social.label}-${index}`}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="flex size-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 shadow-sm transition-all hover:-translate-y-1 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                  >
                    <Icon size={17} />
                  </a>
                );
              })}
            </div>
            <div className="mt-7 inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
              </span>
              {content.statusText}
            </div>
          </div>
          <div className="lg:col-span-2">
            {linkColumn(content.exploreTitle, content.exploreLinks)}
          </div>
          <div className="lg:col-span-2">
            {linkColumn(content.servicesTitle, content.serviceLinks)}
          </div>
          <div className="lg:col-span-2">
            {linkColumn(content.accountTitle, content.accountLinks)}
          </div>
          <div className="sm:col-span-2 lg:col-span-2">
            <h3 className="text-sm font-bold text-slate-900">
              {content.contactTitle}
            </h3>
            <div className="mt-6 space-y-5">
              <a
                href={`mailto:${content.contactEmail}`}
                className="group flex items-start gap-3"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition-colors group-hover:bg-blue-600 group-hover:text-white">
                  <Mail size={16} />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs text-slate-400">
                    {content.contactEmailLabel}
                  </span>
                  <span className="mt-1 block text-sm font-medium break-all text-slate-700 group-hover:text-blue-600">
                    {content.contactEmail}
                  </span>
                </span>
              </a>
              <div className="flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Globe2 size={16} />
                </span>
                <span>
                  <span className="block text-xs text-slate-400">
                    {content.websiteLabel}
                  </span>
                  <a
                    href={content.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 block text-sm font-medium break-all text-slate-700 hover:text-blue-600"
                  >
                    {content.websiteUrl.replace(/^https?:\/\//, '')}
                  </a>
                </span>
              </div>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 border-t border-slate-200 py-8 sm:grid-cols-3">
          {[
            [
              Layers3,
              content.featureOneTitle,
              content.featureOneDescription,
              'bg-blue-50 text-blue-600',
            ],
            [
              Code2,
              content.featureTwoTitle,
              content.featureTwoDescription,
              'bg-indigo-50 text-indigo-600',
            ],
            [
              Globe2,
              content.featureThreeTitle,
              content.featureThreeDescription,
              'bg-violet-50 text-violet-600',
            ],
          ].map(([Icon, title, description, tone], index) => {
            const FeatureIcon = Icon as typeof Layers3;
            return (
              <div key={index} className="flex items-center gap-3">
                <div
                  className={`flex size-10 items-center justify-center rounded-xl ${tone}`}
                >
                  <FeatureIcon size={19} />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800">
                    {title as string}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {description as string}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
        <div className="flex flex-col gap-5 border-t border-slate-200 py-7 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-center text-xs leading-6 text-slate-500 sm:text-left">
            © {currentYear}{' '}
            <span className="font-bold text-slate-800">
              {content.copyrightBrand}
            </span>
            . {content.copyrightNotice}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-xs text-slate-500">
            <Link href="/privacy-policy" className="hover:text-blue-600">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-blue-600">
              Terms of Service
            </Link>
            <Link href="/cookie-policy" className="hover:text-blue-600">
              Cookie Policy
            </Link>
            <a
              href={content.poweredByUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-semibold text-slate-700 hover:text-blue-600"
            >
              {content.poweredBy}
              <ArrowUpRight size={12} />
            </a>
          </div>
        </div>
        <div className="pb-6 text-center">
          <p className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
            {content.closingLine}{' '}
            <Heart size={12} className="fill-rose-400 text-rose-400" />
          </p>
        </div>
        <div className="flex flex-col items-center justify-between gap-5 border-t border-slate-200 py-7 sm:flex-row">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <span className="w-full text-center text-xs font-semibold text-slate-500 sm:w-auto">
              Install the app
            </span>
            {[
              { label: 'Google Play', Icon: FaGooglePlay },
              { label: 'App Store', Icon: FaApple },
              { label: 'Windows', Icon: FaWindows },
            ].map(({ label, Icon }) => (
              <button
                key={label}
                type="button"
                onClick={requestInstall}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
              >
                <Icon size={16} aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>
          <ThemeToggle />
        </div>
      </div>
    </footer>
  );
}
