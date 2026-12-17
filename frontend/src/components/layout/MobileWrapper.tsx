import React from 'react';

interface MobileWrapperProps {
  children: React.ReactNode;
}

/**
 * iPhone 16 Pro flagship viewport frame: full-bleed 100dvh on mobile devices,
 * and a sleek 402×874 (19.5:9) titanium-bezel handset on wider desktop screens.
 */
const MobileWrapper: React.FC<MobileWrapperProps> = ({ children }) => (
  <div className="min-h-[100dvh] w-full sm:bg-studio-stage sm:flex sm:items-center sm:justify-center sm:py-5 sm:px-4">
    <div className="flex flex-col h-[100dvh] sm:h-[min(94dvh,874px)] w-full sm:max-w-[402px] bg-ink-50 sm:rounded-device sm:ring-[7px] sm:ring-ink-900/90 sm:border sm:border-white/60 shadow-floating relative font-cn overflow-hidden">
      <main className="flex-1 overflow-hidden relative z-0 bg-sanctuary">
        {children}
      </main>
    </div>
  </div>
);

export default MobileWrapper;
