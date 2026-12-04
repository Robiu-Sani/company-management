'use client';

import { useEffect } from 'react';

export function ThemeSync() {
  useEffect(() => {
    let theme: string | null = null;
    try {
      theme = window.localStorage.getItem('webcraftr-theme');
    } catch {
      // Keep the light theme if browser storage is unavailable.
    }
    document.documentElement.classList.toggle('dark', theme === 'dark');
    window.dispatchEvent(new Event('webcraftr:theme-change'));
  }, []);

  return null;
}
