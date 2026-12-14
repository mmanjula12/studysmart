import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Fonts are bundled with the site, so no request ever goes to a font service.
import '@fontsource-variable/fredoka';
import '@fontsource-variable/nunito-sans';
import './styles/tokens.css';
import './styles/global.css';
import { App } from './App';
import { StoreProvider } from './state/store';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StoreProvider>
      <App />
    </StoreProvider>
  </StrictMode>,
);
