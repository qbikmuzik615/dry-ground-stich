import React, { useState } from 'react';
import { ASSETS } from '../data/mockData';

export const IOSStatusBar: React.FC<{ variant?: 'light' | 'dark' | 'sand' | 'parchment' }> = ({
  variant = 'light',
}) => {
  const bgClass =
    variant === 'dark'
      ? 'bg-transparent text-white'
      : variant === 'sand'
        ? 'bg-[#FAF8F5] text-slate-800'
        : variant === 'parchment'
          ? 'bg-[#F7F5EE]/90 text-[#244238]/80'
          : 'bg-white/90 text-slate-900';

  const islandClass =
    variant === 'dark'
      ? 'bg-black border border-slate-800/60'
      : variant === 'sand'
        ? 'bg-slate-900/10'
        : 'bg-slate-900';

  return (
    <div
      className={`w-full pt-3 px-7 pb-2 flex justify-between items-center text-xs font-semibold tracking-tight select-none shrink-0 z-30 ${bgClass}`}
      data-purpose="status-bar"
    >
      <span className="text-[13px] font-bold">9:41</span>
      <div className={`w-24 h-4 rounded-full hidden sm:block ${islandClass}`} />
      <div className="flex items-center space-x-1.5">
        <svg className="w-3.5 h-3 fill-current" viewBox="0 0 17 12">
          <rect height="4" rx="0.5" width="2.5" x="0" y="8" />
          <rect height="6.5" rx="0.5" width="2.5" x="4.5" y="5.5" />
          <rect height="9" rx="0.5" width="2.5" x="9" y="3" />
          <rect height="11.5" rx="0.5" width="2.5" x="13.5" y="0.5" />
        </svg>
        <svg className="w-3.5 h-3 fill-current" viewBox="0 0 16 12">
          <path d="M8 2.5C10.8 2.5 13.3 3.6 15.1 5.4L16 4.5C13.9 2.4 11.1 1 8 1C4.9 1 2.1 2.4 0 4.5L0.9 5.4C2.7 3.6 5.2 2.5 8 2.5ZM8 6C9.9 6 11.6 6.8 12.8 8.1L13.7 7.2C12.2 5.7 10.2 4.7 8 4.7C5.8 4.7 3.8 5.7 2.3 7.2L3.2 8.1C4.4 6.8 6.1 6 8 6ZM8 9.5C9 9.5 9.8 9.9 10.5 10.6L8 13.1L5.5 10.6C6.2 9.9 7 9.5 8 9.5Z" />
        </svg>
        <div
          className={`w-5 h-2.5 rounded-[3px] p-[1px] flex items-center border ${
            variant === 'dark' ? 'border-white/80' : 'border-current'
          }`}
        >
          <div className="h-full w-4 bg-current rounded-[1px]" />
        </div>
      </div>
    </div>
  );
};

export const SafeAvatar: React.FC<{
  src?: string;
  alt: string;
  initials?: string;
  className?: string;
}> = ({ src, alt, initials = 'DG', className = 'w-10 h-10 rounded-full' }) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`${className} bg-brand-100 text-brand-800 flex items-center justify-center font-bold text-xs shrink-0`}
        aria-label={alt}
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} object-cover shrink-0`}
    />
  );
};

export const DryGroundLogo: React.FC<{ className?: string }> = ({
  className = 'w-9 h-9 rounded-xl',
}) => {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div
        className={`${className} bg-brand-700 text-white flex items-center justify-center shrink-0`}
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
          <path d="M3 12l9-8 9 8M5 10v9h14v-9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    );
  }
  return (
    <img
      src={ASSETS.logo}
      alt="Dry Ground Recovery Logo"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} object-contain shrink-0`}
    />
  );
};
