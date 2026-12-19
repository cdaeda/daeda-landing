import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import {Theme} from '@astryxdesign/core/theme';
import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import {daedaTheme} from './theme/daeda';
import './theme/daeda.css';
import './index.css';
import App from './App.tsx';
import {startTracking} from './track';

// Visit beacon: logs the hit and alerts on new visitors (api/visit.ts).
if (import.meta.env.PROD) {
  fetch('/api/visit', {
    method: 'POST',
    keepalive: true,
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({
      path: location.pathname + location.search,
      referrer: document.referrer,
      lang: navigator.language,
      screen: `${screen.width}x${screen.height}`,
      tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
    }),
  }).catch(() => {});
  // Session summary (time on site, sections, clicks) sent when the visitor leaves.
  startTracking();
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Theme theme={daedaTheme} mode="dark">
      <App />
    </Theme>
  </StrictMode>,
);
