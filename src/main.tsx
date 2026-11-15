import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/inter/latin-700.css';
import './index.css';
import App from './App';
import { AppearanceProvider } from './features/appearance/AppearanceProvider';
import './features/appearance/appearance.css';
const root = document.getElementById('root');
if (!root) throw new Error('Yubu root is missing');
createRoot(root).render(
  <StrictMode>
    <AppearanceProvider>
      <App />
    </AppearanceProvider>
  </StrictMode>,
);
