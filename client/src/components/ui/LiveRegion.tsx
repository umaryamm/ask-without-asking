import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';

/**
 * One polite live region for the whole app, so status messages
 * ("Copied to clipboard", "Step 2 of 5") are announced to screen readers.
 */
const AnnounceContext = createContext<(msg: string) => void>(() => undefined);

export function AnnouncerProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState('');
  const announce = useCallback((msg: string) => {
    setMessage('');
    // Re-set on the next frame so repeated identical messages are still announced.
    requestAnimationFrame(() => setMessage(msg));
  }, []);
  return (
    <AnnounceContext.Provider value={announce}>
      {children}
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {message}
      </div>
    </AnnounceContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAnnounce = () => useContext(AnnounceContext);
