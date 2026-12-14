import React from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

import App from './App';
import AdminTools from './pages/AdminTools';
import Auction from './pages/Auction';
import AddPlayer from './pages/AddPlayer';
import CommissionerTools from './pages/CommissionerTools';
import DraftResults from './pages/DraftResults';
import Keepers from './pages/Keepers';
import LeagueKeepers from './pages/LeagueKeepers';
import MyLeagues from './pages/MyLeagues';
import { queryClient } from './queryClient';

const container = document.getElementById('root');
const root = createRoot(container);

root.render(
  <QueryClientProvider client={queryClient}>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/admin" element={<AdminTools />} />
        <Route path="/leagues" element={<MyLeagues />} />
        <Route path="/league/:leagueId/auction" element={<Auction />} />
        <Route path="/league/:leagueId/availableplayers" element={<AddPlayer />} />
        <Route path="/league/:leagueId/commissioner" element={<CommissionerTools />} />
        <Route path="/league/:leagueId/keepers" element={<Keepers />} />
        <Route path="/league/:leagueId/keepers/league" element={<LeagueKeepers />} />
        <Route path="/league/:leagueId/results" element={<DraftResults />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  </QueryClientProvider>
);
