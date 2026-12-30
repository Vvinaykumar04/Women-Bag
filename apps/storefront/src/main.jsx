import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

// SEO pages include optional initial data from the gateway's server renderer.
let bootstrap = null;
try {
  bootstrap = JSON.parse(document.getElementById('store-bootstrap')?.textContent || 'null');
} catch {
  // The application can fetch its initial data when no bootstrap is present.
}
createRoot(document.getElementById('root')).render(<App bootstrap={bootstrap} />);
