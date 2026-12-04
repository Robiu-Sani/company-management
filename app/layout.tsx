import type { Metadata, Viewport } from 'next';
import { Suspense } from 'react';
import { Geist_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import Script from 'next/script';

import { Toaster } from 'sonner';

import './globals.css';

import Context from './default/context';
import { SiteChrome } from './components/site-chrome';
import PwaRegistration from './components/pwa-registration';
import { ThemeSync } from './components/theme-sync';

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: '--font-plus-jakarta',
  subsets: ['latin'],
  display: 'swap',
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'WEBCRAFTR | Your Vision. Our Web.',
    template: '%s | WEBCRAFTR',
  },

  description:
    'Discover premium website templates and professional custom website development services with WEBCRAFTR. Build your digital presence with modern, responsive, and business-ready websites.',

  applicationName: 'WEBCRAFTR',

  keywords: [
    'WEBCRAFTR',
    'CODE BIRUNI',
    'Website Templates',
    'Premium Website Templates',
    'Website Marketplace',
    'Custom Website Development',
    'Web Development Services',
    'Next.js Templates',
    'React Templates',
    'Business Website Templates',
    'Ecommerce Website Templates',
    'Portfolio Website Templates',
    'Landing Page Templates',
    'Professional Web Design',
    'Responsive Website Design',
    'Website Development Bangladesh',
    'Web Development Company Bangladesh',
    'International Web Development',
  ],

  authors: [
    {
      name: 'CODE BIRUNI',
    },
  ],

  creator: 'CODE BIRUNI',
  publisher: 'CODE BIRUNI',

  category: 'Technology',

  metadataBase: new URL('https://webcraftr.com'),

  alternates: {
    canonical: '/',
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },

  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: 'WEBCRAFTR',
    url: 'https://webcraftr.com',

    title: 'WEBCRAFTR | Your Vision. Our Web.',

    description:
      'Explore premium website templates and professional custom website development services. Your vision, our web.',
  },

  twitter: {
    card: 'summary_large_image',

    title: 'WEBCRAFTR | Your Vision. Our Web.',

    description:
      'Discover premium website templates and custom website development services by WEBCRAFTR.',
  },

  icons: {
    icon: '/app-logo.png',
    apple: '/pwa-192.png',
  },
};

export const viewport: Viewport = {
  themeColor: '#4f46e5',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <Script src="/pwa-install-capture.js" strategy="beforeInteractive" />
        <Context>
          <Suspense fallback={<main className="flex-1" aria-busy="true" />}>
            <SiteChrome>{children}</SiteChrome>
          </Suspense>
          <PwaRegistration />
          <ThemeSync />

          <Toaster
            position="top-right"
            richColors
            closeButton
            expand={false}
            duration={4000}
            visibleToasts={4}
          />
        </Context>
      </body>
    </html>
  );
}
