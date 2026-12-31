'use client';

import React from 'react';
import { Header } from '@/components/Header';
import { TransitionProvider } from '@/context/TransitionContext';

export const ClientShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <TransitionProvider>
      <div className="rails" aria-hidden="true" />
      <Header />
      {children}
    </TransitionProvider>
  );
};
