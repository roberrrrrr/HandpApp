import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from '@/App';
import '@/assets/index.css';

const container = document.getElementById('app');
if (!container) {
  throw new Error('Root mount point "#app" not found in document');
}

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>
);
