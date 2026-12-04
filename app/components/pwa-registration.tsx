'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Download } from 'lucide-react';
import { toast } from 'sonner';

const PWA_INSTALL_EVENT = 'webcraftr:pwa-install';

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

declare global {
  interface Window {
    __webcraftrInstallPrompt?: InstallPromptEvent | null;
  }
}

export default function PwaRegistration() {
  const pathname = usePathname();
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(
    null,
  );
  const installPromptRef = useRef<InstallPromptEvent | null>(null);

  useEffect(() => {
    const capturedPrompt = window.__webcraftrInstallPrompt || null;
    installPromptRef.current = capturedPrompt;
    setInstallPrompt(capturedPrompt);

    if (process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {
        // The site remains usable if service workers are unavailable.
      });
    }

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      const prompt = event as InstallPromptEvent;
      installPromptRef.current = prompt;
      window.__webcraftrInstallPrompt = prompt;
      setInstallPrompt(prompt);
    };

    const handleInstalled = () => {
      installPromptRef.current = null;
      window.__webcraftrInstallPrompt = null;
      setInstallPrompt(null);
    };
    const handleInstallRequest = async () => {
      const prompt = installPromptRef.current;
      if (!prompt) {
        const isInstalled = window.matchMedia('(display-mode: standalone)').matches;
        toast.info(isInstalled ? 'WEBCRAFTR is already installed.' : 'Direct installation is not available in this browser.');
        return;
      }

      await prompt.prompt();
      await prompt.userChoice;
      installPromptRef.current = null;
      window.__webcraftrInstallPrompt = null;
      setInstallPrompt(null);
    };
    const handleOfflineNavigation = (event: MouseEvent) => {
      if (
        navigator.onLine ||
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target;
      if (!(target instanceof Element)) return;

      const anchor = target.closest<HTMLAnchorElement>('a[href]');
      if (!anchor || anchor.target || anchor.hasAttribute('download')) return;

      const destination = new URL(anchor.href);
      if (destination.origin !== window.location.origin) return;

      // Full document navigation lets the service worker serve a cached page offline.
      event.preventDefault();
      window.location.assign(destination.href);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleInstalled);
    window.addEventListener(PWA_INSTALL_EVENT, handleInstallRequest);
    document.addEventListener('click', handleOfflineNavigation, true);

    return () => {
      window.removeEventListener(
        'beforeinstallprompt',
        handleBeforeInstallPrompt,
      );
      window.removeEventListener('appinstalled', handleInstalled);
      window.removeEventListener(PWA_INSTALL_EVENT, handleInstallRequest);
      document.removeEventListener('click', handleOfflineNavigation, true);
    };
  }, []);

  async function installApp() {
    const prompt = installPromptRef.current;
    if (!prompt) return;
    await prompt.prompt();
    await prompt.userChoice;
    installPromptRef.current = null;
    window.__webcraftrInstallPrompt = null;
    setInstallPrompt(null);
  }

  const isDashboardOrProfile =
    pathname === '/dashboard' ||
    pathname.startsWith('/dashboard/') ||
    pathname === '/profile' ||
    pathname.startsWith('/profile/') ||
    pathname === '/work' ||
    pathname === '/lead-data';

  if (!installPrompt || isDashboardOrProfile) return null;

  return (
    <button
      type="button"
      onClick={installApp}
      className="fixed right-5 bottom-5 z-[60] inline-flex items-center gap-2 rounded-full bg-indigo-600 px-4 py-3 text-sm font-bold text-white shadow-xl shadow-indigo-900/20 transition hover:-translate-y-0.5 hover:bg-indigo-700 focus-visible:ring-4 focus-visible:ring-indigo-300 focus-visible:outline-none"
    >
      <Download size={17} aria-hidden="true" />
      Install WEBCRAFTR
    </button>
  );
}
