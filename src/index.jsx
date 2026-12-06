import React from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';

import { Provider } from 'react-redux';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

import App from './App';
import Auction from './pages/Auction';
import AddPlayer from './pages/AddPlayer';
import DraftResults from './pages/DraftResults';
import configureStores from './stores/configureStores';

// Compatibility for legacy code paths that read process.env.
window.process = window.process || { env: {} };
window.process.env = { ...import.meta.env, ...(window.process.env || {}) };

const store = configureStores();
const container = document.getElementById('root');
const root = createRoot(container);

root.render(
  <Provider store={store}>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/league/:leagueId/auction" element={<Auction />} />
        <Route path="/league/:leagueId/availableplayers" element={<AddPlayer />} />
        <Route path="/league/:leagueId/results" element={<DraftResults />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  </Provider>
);
