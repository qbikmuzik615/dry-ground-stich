import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Tier 1: Google Maps Platform Demo Key quota & auth defense
declare global {
  interface Window {
    gm_authFailure?: () => void;
  }
}

window.gm_authFailure = () => {
  window.dispatchEvent(
    new CustomEvent('gmp-quota-exceeded', { detail: { source: 'gm_authFailure' } })
  );
};

const originalConsoleError = console.error;
console.error = (...args: unknown[]) => {
  originalConsoleError.apply(console, args);
  const text = args.map((a) => String(a ?? '')).join(' ');
  if (
    text.includes('OverQuotaMapError') ||
    text.includes('OVER_QUERY_LIMIT') ||
    text.includes('RESOURCE_EXHAUSTED')
  ) {
    window.dispatchEvent(
      new CustomEvent('gmp-quota-exceeded', { detail: { source: 'console' } })
    );
  }
};

createRoot(document.getElementById('root')!).render(<App />);
