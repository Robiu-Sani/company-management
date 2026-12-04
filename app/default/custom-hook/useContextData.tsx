'use client';

import { useContext } from 'react';
import { ContextData } from '../context';

export default function useContextData() {
  const context = useContext(ContextData);

  if (!context) {
    throw new Error('useContextData must be used within a Context Provider');
  }

  const {
    appName,
    tagline,
    companyName,
    test,
    handleTest,
    UserData,
    handleUser,
    handleLogout,
    callLogout,
    isLoading,
    handleLoading,
  } = context;

  return {
    appName,
    tagline,
    companyName,
    test,
    handleTest,
    UserData,
    handleUser,
    handleLogout,
    callLogout,
    isLoading,
    handleLoading,
  };
}
