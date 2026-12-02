import React, { useState } from 'react';
import { ASSETS } from '../data/mockData';

export const IOSStatusBar: React.FC<{ variant?: 'light' | 'dark' | 'sand' | 'parchment' }> = () => {
  return null;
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
