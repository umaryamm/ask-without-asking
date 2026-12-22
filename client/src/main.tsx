import '@fontsource-variable/inter';
import '@fontsource-variable/manrope';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './index.css';

// Apply the saved text-size preference before first paint to avoid a jump.
try {
  if (localStorage.getItem('awa:text-size') === 'large') document.documentElement.dataset.textSize = 'large';
} catch {
  /* ignore */
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
