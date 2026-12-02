/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { AppShell } from './components/AppShell';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppProvider } from './context/AppContext';
import { AuthProvider } from './context/AuthContext';

export default function App() {
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const handler = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handler);
    return () => window.removeEventListener('gmp-quota-exceeded', handler);
  }, []);

  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppProvider>
          {mapsQuotaExceeded && (
            <div
              role="alert"
              className="sticky top-0 z-50 w-full bg-amber-50 border-b border-amber-300 text-amber-950 px-4 py-2.5 flex items-center justify-between gap-3 text-xs font-medium shadow-sm"
            >
              <span>
                <strong>Google Maps demo quota reached.</strong> You have exceeded the free usage
                limit for the AI Studio Google Maps demo key. To continue using full interactive map
                features, connect your own Google Cloud project with billing enabled or try again
                later.
              </span>
              <button
                type="button"
                onClick={() => setMapsQuotaExceeded(false)}
                className="px-2.5 py-1 rounded-lg bg-amber-200 hover:bg-amber-300 text-amber-950 font-bold shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}
          <AppShell />
        </AppProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
