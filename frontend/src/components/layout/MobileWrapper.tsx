import React from 'react';

interface MobileWrapperProps {
  children: React.ReactNode;
}

/**
 * Phone-sized frame: full-bleed 100dvh on mobile devices, and an elevated
 * warm-bezel handset resting on a studio backdrop on wider desktop screens.
 */
const MobileWrapper: React.FC<MobileWrapperProps> = ({ children }) => (
  <div className="min-h-[100dvh] w-full sm:bg-studio-stage sm:flex sm:items-center sm:justify-center sm:py-5 sm:px-4">
    <div className="flex flex-col h-[100dvh] sm:h-[min(92dvh,860px)] w-full sm:max-w-[420px] bg-ink-50 sm:rounded-device sm:ring-1 sm:ring-ink-900/10 shadow-floating relative font-cn overflow-hidden">
      <main className="flex-1 overflow-hidden relative z-0 bg-sanctuary">
        {children}
      </main>
    </div>
  </div>
);

export default MobileWrapper;
