/* eslint-disable react-hooks/set-state-in-effect */

/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { createContext, useRef, useState, ReactNode, useEffect } from 'react';
import { useRouter } from 'next/navigation';

type ContextValue = {
  // Application information
  appName: string;
  tagline: string;
  companyName: string;

  // General state
  test: string;
  handleTest: (data: string) => void;

  // Authentication
  UserData: any;
  handleUser: (data: any) => void;

  // Logout
  handleLogout: (data: boolean) => void;
  callLogout: boolean;

  // Loading
  isLoading: boolean;
  handleLoading: (data: boolean) => void;
};

export const ContextData = createContext<ContextValue | undefined>(undefined);

type ContextProviderProps = {
  children: ReactNode;
};

export default function Context({ children }: ContextProviderProps) {
  const router = useRouter();
  const [test, setTest] = useState<string>('WEBCRAFTR');
  const [UserData, setUserData] = useState<any>(null);
  const [callLogout, setCallLogout] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const authBootstrap = useRef<AbortController | null>(null);

  // User data handler
  const handleUser = (data: any) => {
    authBootstrap.current?.abort();
    setUserData(data);
    setIsLoading(false);
  };

  // Logout handler
  const handleLogout = (data: boolean) => {
    setCallLogout(data);
  };

  // Test handler
  const handleTest = (data: string) => {
    setTest(data);
  };

  // Loading handler
  const handleLoading = (data: boolean) => {
    setIsLoading(data);
  };

  // Reset authentication state
  useEffect(() => {
    const controller = new AbortController();
    authBootstrap.current = controller;

    const loadCurrentUser = async () => {
      try {
        const response = await fetch('/api/auth', {
          cache: 'no-store',
          signal: controller.signal,
        });

        if (!response.ok) {
          setUserData(null);
          const currentPath = window.location.pathname;
          if (
            response.status === 401 &&
            (currentPath.startsWith('/dashboard') ||
              currentPath.startsWith('/profile'))
          ) {
            router.replace(
              `/login?next=${encodeURIComponent(currentPath + window.location.search)}`,
            );
          }
          return;
        }

        const result = await response.json();
        setUserData(result.success ? result.data : null);
        if (result.success && result.data) {
          const currentPath = window.location.pathname;
          if (currentPath === '/login') {
            router.replace(
              result.data.role === 'admin' ? '/dashboard' : '/profile',
            );
          } else if (
            currentPath.startsWith('/dashboard') &&
            result.data.role !== 'admin'
          ) {
            router.replace('/profile');
          } else if (
            currentPath.startsWith('/profile') &&
            result.data.role !== 'user'
          ) {
            router.replace('/dashboard');
          }
        }
      } catch {
        if (!controller.signal.aborted) setUserData(null);
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    };

    void loadCurrentUser();

    return () => {
      controller.abort();
      if (authBootstrap.current === controller) authBootstrap.current = null;
    };
  }, [router]);

  // Keep active tabs in sync when an administrator blocks an account.
  useEffect(() => {
    if (!UserData?._id) return;

    let checking = false;
    const checkSession = async () => {
      if (checking) return;
      checking = true;
      try {
        const response = await fetch('/api/auth', { cache: 'no-store' });
        if (response.status === 401) {
          setUserData(null);
          router.replace('/login');
          router.refresh();
          return;
        }
        if (response.ok) {
          const result = await response.json();
          if (result.success && result.data) setUserData(result.data);
        }
      } catch {
        // Keep the current session when a temporary network issue interrupts a check.
      } finally {
        checking = false;
      }
    };

    const interval = window.setInterval(() => void checkSession(), 10_000);
    const onFocus = () => void checkSession();
    window.addEventListener('focus', onFocus);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('focus', onFocus);
    };
  }, [UserData?._id, router]);

  useEffect(() => {
    if (callLogout) {
      setUserData(null);
      setCallLogout(false);
    }
  }, [callLogout]);

  const value: ContextValue = {
    // Application information
    appName: 'WEBCRAFTR',
    tagline: 'Your Vision. Our Web.',
    companyName: 'CODE BIRUNI',

    // General state
    test,
    handleTest,

    // Authentication
    UserData,
    handleUser,

    // Logout
    handleLogout,
    callLogout,

    // Loading
    isLoading,
    handleLoading,
  };

  return <ContextData.Provider value={value}>{children}</ContextData.Provider>;
}
