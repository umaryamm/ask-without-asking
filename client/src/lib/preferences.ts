import { useEffect, useState } from 'react';

type TextSize = 'standard' | 'large';
const KEY = 'awa:text-size';

function read(): TextSize {
  try {
    return localStorage.getItem(KEY) === 'large' ? 'large' : 'standard';
  } catch {
    return 'standard';
  }
}

/** "Larger text" display preference, remembered on this device only. */
export function useTextSize() {
  const [size, setSize] = useState<TextSize>(read);
  useEffect(() => {
    document.documentElement.dataset.textSize = size;
    try {
      localStorage.setItem(KEY, size);
    } catch {
      /* storage unavailable — preference lasts for this visit */
    }
  }, [size]);
  return { size, toggle: () => setSize((s) => (s === 'large' ? 'standard' : 'large')) };
}
